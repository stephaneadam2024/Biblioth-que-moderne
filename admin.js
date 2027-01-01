
document.addEventListener("DOMContentLoaded", async () => {

    const liste = document.getElementById("liste-propositions");
    let filtreActif = "toutes";
    const boutonsFiltres = document.querySelectorAll(".filtre");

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

    // 3. Événements des filtres
    boutonsFiltres.forEach(bouton => {
        bouton.addEventListener("click", () => {
            filtreActif = bouton.dataset.statut;

            boutonsFiltres.forEach(b => b.classList.remove("actif"));
            bouton.classList.add("actif");

            chargerPropositions();
        });
    });

    await chargerPropositions();


    // 4. Charger les propositions
    async function chargerPropositions() {

        liste.textContent = "Chargement des propositions...";

        let requete = clientSupabase
            .from("propositions_livres")
            .select("*")
            .order("date_proposition", { ascending: false });

        if (filtreActif !== "toutes") {
            requete = requete.eq("statut", filtreActif);
        }

        const { data: propositions, error } = await requete;

        if (error) {
            liste.textContent = "Erreur : " + error.message;
            return;
        }

        liste.innerHTML = "";

        if (!propositions || propositions.length === 0) {
            liste.textContent = "Aucune proposition pour ce filtre.";
            return;
        }

        propositions.forEach(livre => {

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

            // 5. Consulter le PDF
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
                    alert("Erreur PDF : " +
                        (error?.message || "Fichier introuvable."));
                    return;
                }

                nouvelOnglet.location.href = data.signedUrl;
            });

            carte.append(titre, auteur, description, statut, boutonPDF);


            // 6. Modifier les informations du livre
            const boutonModifier = document.createElement("button");
            boutonModifier.textContent = "Modifier les informations";

            boutonModifier.addEventListener("click", async () => {

                const nouveauTitre = prompt("Nouveau titre :", livre.titre);
                if (nouveauTitre === null) return;

                if (!nouveauTitre.trim()) {
                    alert("Le titre ne peut pas être vide.");
                    return;
                }

                const nouvelAuteur = prompt(
                    "Nouvel auteur :",
                    livre.auteur || ""
                );
                if (nouvelAuteur === null) return;

                const nouvelleDescription = prompt(
                    "Nouvelle description :",
                    livre.description
                );
                if (nouvelleDescription === null) return;

                if (!nouvelleDescription.trim()) {
                    alert("La description ne peut pas être vide.");
                    return;
                }

                const { error } = await clientSupabase
                    .from("propositions_livres")
                    .update({
                        titre: nouveauTitre.trim(),
                        auteur: nouvelAuteur.trim() || null,
                        description: nouvelleDescription.trim()
                    })
                    .eq("id", livre.id);

                if (error) {
                    alert("Erreur de modification : " + error.message);
                    return;
                }

                alert("Informations modifiées avec succès !");
                await chargerPropositions();
            });

            carte.appendChild(boutonModifier);


            // 7. Accepter ou refuser une proposition en attente
            if (livre.statut === "en_attente") {

                const boutonAccepter = document.createElement("button");
                boutonAccepter.textContent = "Accepter";
                boutonAccepter.className = "btn-accepter";

                boutonAccepter.addEventListener("click", async () => {

                    if (!confirm("Veux-tu vraiment accepter ce livre ?")) {
                        return;
                    }

                    await modifierStatut(livre.id, "accepte");
                });

                const boutonRefuser = document.createElement("button");
                boutonRefuser.textContent = "Refuser";
                boutonRefuser.className = "btn-refuser";

                boutonRefuser.addEventListener("click", async () => {

                    if (!confirm("Veux-tu vraiment refuser ce livre ?")) {
                        return;
                    }

                    await modifierStatut(livre.id, "refuse");
                });

                carte.append(boutonAccepter, boutonRefuser);
            }


            // 8. Retirer un livre accepté
            if (livre.statut === "accepte") {

                const boutonRetirer = document.createElement("button");
                boutonRetirer.textContent = "Retirer de la bibliothèque";

                boutonRetirer.addEventListener("click", async () => {

                    if (!confirm(
                        "Retirer ce livre de la bibliothèque publique ?"
                    )) {
                        return;
                    }

                    await modifierStatut(livre.id, "retire");
                });

                carte.appendChild(boutonRetirer);
            }


            // 9. Rétablir un livre retiré
            if (livre.statut === "retire") {

                const boutonRetablir = document.createElement("button");
                boutonRetablir.textContent = "Rétablir dans la bibliothèque";

                boutonRetablir.addEventListener("click", async () => {

                    if (!confirm(
                        "Rendre ce livre de nouveau accessible au public ?"
                    )) {
                        return;
                    }

                    await modifierStatut(livre.id, "accepte");
                });

                carte.appendChild(boutonRetablir);
            }

            liste.appendChild(carte);
        });
    }


    // 10. Modifier le statut d'une proposition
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
