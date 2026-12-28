
document.addEventListener("DOMContentLoaded", async () => {

    const liste = document.getElementById("liste-propositions");

    liste.textContent = "Vérification de la connexion...";

    // 1. Vérifier la session
    const { data: sessionData, error: sessionError } =
        await clientSupabase.auth.getSession();

    if (sessionError || !sessionData.session) {
        liste.textContent = "Tu dois être connecté pour accéder à cet espace.";
        return;
    }

    // 2. Vérifier le rôle administrateur
    const { data: estAdmin, error: adminError } =
        await clientSupabase.rpc("est_admin");

    if (adminError || !estAdmin) {
        liste.textContent = "Accès refusé : compte administrateur requis.";
        return;
    }

    // 3. Récupérer les propositions
    await chargerPropositions();


    async function chargerPropositions() {

        liste.textContent = "Chargement des propositions...";

        const { data: propositions, error } = await clientSupabase
            .from("propositions_livres")
            .select("*")
            .order("date_proposition", { ascending: false });

        if (error) {
            liste.textContent = "Erreur : " + error.message;
            return;
        }

        liste.innerHTML = "";

        if (!propositions || propositions.length === 0) {
            liste.textContent = "Aucune proposition pour le moment.";
            return;
        }

        propositions.forEach((livre) => {

            const carte = document.createElement("article");
            carte.className = "carte-proposition";

            const titre = document.createElement("h3");
            titre.textContent = livre.titre;

            const auteur = document.createElement("p");
            auteur.textContent =
                "Auteur : " + (livre.auteur || "Non renseigné");

            const description = document.createElement("p");
            description.textContent = livre.description;

            const statut = document.createElement("p");
            statut.textContent = "Statut : " + livre.statut;

            // Bouton PDF
            const boutonPDF = document.createElement("button");
            boutonPDF.textContent = "Consulter le PDF";

            boutonPDF.addEventListener("click", async () => {

                const nouvelOnglet = window.open("about:blank", "_blank");

                if (!nouvelOnglet) {
                    alert("Autorise les fenêtres pop-up.");
                    return;
                }

                const { data, error } = await clientSupabase
                    .storage
                    .from("propositions-pdf")
                    .createSignedUrl(livre.fichier_pdf, 300);

                if (error || !data) {
                    nouvelOnglet.close();
                    alert("Erreur PDF : " + error.message);
                    return;
                }

                nouvelOnglet.location.href = data.signedUrl;
            });

            carte.append(titre, auteur, description, statut, boutonPDF);

            // Boutons de décision seulement pour les propositions en attente
            if (livre.statut === "en_attente") {

                const boutonAccepter = document.createElement("button");
                boutonAccepter.textContent = "Accepter";
                boutonAccepter.className = "btn-accepter";

                boutonAccepter.addEventListener("click", async () => {

                    const confirmation = confirm(
                        "Veux-tu vraiment accepter ce livre ?"
                    );

                    if (!confirmation) return;

                    await modifierStatut(livre.id, "accepte");
                });

                const boutonRefuser = document.createElement("button");
                boutonRefuser.textContent = "Refuser";
                boutonRefuser.className = "btn-refuser";

                boutonRefuser.addEventListener("click", async () => {

                    const confirmation = confirm(
                        "Veux-tu vraiment refuser ce livre ?"
                    );

                    if (!confirmation) return;

                    await modifierStatut(livre.id, "refuse");
                });

                carte.append(boutonAccepter, boutonRefuser);
            }

            liste.appendChild(carte);
        });
    }


    // 4. Modifier le statut d'une proposition
    async function modifierStatut(id, nouveauStatut) {

        const { error } = await clientSupabase
            .from("propositions_livres")
            .update({ statut: nouveauStatut })
            .eq("id", id);

        if (error) {
            alert("Erreur : " + error.message);
            return;
        }

        alert("Statut mis à jour avec succès !");
        await chargerPropositions();
    }

});
