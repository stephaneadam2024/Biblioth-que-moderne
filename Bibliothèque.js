
/* =========================================================
   1. CONNEXION À SUPABASE
========================================================= */



/* =========================================================
   2. GESTION DU COMPTE UTILISATEUR
========================================================= */

// Met à jour l'affichage selon l'état de connexion.

function mettreAJourInterfaceCompte(session) {
    const ficheProfil = document.getElementById("FicheProfil");
    const zoneConnexion = document.getElementById("ZoneConnexion");
    const zoneInscription = document.getElementById("ZoneInscription");
    const etatCompte = document.getElementById("EtatCompte");
    const emailProfil = document.getElementById("EmailProfil");
    const pseudoProfil = document.getElementById("PseudoProfil");
    const boutonDeconnexion = document.getElementById("BoutonDeconnexion");

    if (session) {
        const utilisateur = session.user;
        const pseudo = utilisateur.user_metadata?.pseudo || "Lecteur";

        ficheProfil.style.display = "block";
        zoneConnexion.style.display = "none";
        zoneInscription.style.display = "none";

        pseudoProfil.textContent = pseudo;
        emailProfil.textContent = utilisateur.email;

        etatCompte.textContent = "Connecté";
        boutonDeconnexion.style.display = "inline-block";

    } else {
        ficheProfil.style.display = "none";
        zoneConnexion.style.display = "block";
        zoneInscription.style.display = "block";

        etatCompte.textContent = "Non connecté";
        boutonDeconnexion.style.display = "none";
    }
}


// Vérifie la session actuelle.


function mettreAJourInterfaceCompte(session) {
    const ficheProfil = document.getElementById("FicheProfil");
    const zoneConnexion = document.getElementById("ZoneConnexion");
    const zoneInscription = document.getElementById("ZoneInscription");
    const etatCompte = document.getElementById("EtatCompte");
    const emailProfil = document.getElementById("EmailProfil");
    const pseudoProfil = document.getElementById("PseudoProfil");
    const boutonDeconnexion = document.getElementById("BoutonDeconnexion");

    if (session) {
        const utilisateur = session.user;
        const pseudo = utilisateur.user_metadata?.pseudo || "Lecteur";

        ficheProfil.style.display = "block";
        zoneConnexion.style.display = "none";
        zoneInscription.style.display = "none";

        pseudoProfil.textContent = pseudo;
        emailProfil.textContent = utilisateur.email;

        etatCompte.textContent = "Connecté";
        boutonDeconnexion.style.display = "inline-block";

    } else {
        ficheProfil.style.display = "none";
        zoneConnexion.style.display = "block";
        zoneInscription.style.display = "block";

        etatCompte.textContent = "Non connecté";
        boutonDeconnexion.style.display = "none";
    }

    // Actualiser le menu Administration
    verifierAccesAdministration();
}

async function verifierAccesAdministration() {

    const boutonAdmin = document.getElementById("NavAdministration");

    if (!boutonAdmin) return;

    boutonAdmin.hidden = true;

    const { data: sessionData, error: sessionError } =
        await clientSupabase.auth.getSession();

    if (sessionError || !sessionData.session) return;

    const { data: estAdmin, error: adminError } =
        await clientSupabase.rpc("est_admin");

    if (adminError) {
        console.error("Erreur de vérification admin :", adminError.message);
        return;
    }

    boutonAdmin.hidden = !estAdmin;
}

// Supabase signale les changements de session.

clientSupabase.auth.onAuthStateChange((event, session) => {
    mettreAJourInterfaceCompte(session);
});


// Inscription.

document.getElementById("BoutonInscription").addEventListener("click", async () => {
    const pseudo = document.getElementById("PseudoInscription").value.trim();
    const email = document.getElementById("EmailInscription").value.trim();
    const motDePasse = document.getElementById("MotDePasseInscription").value;

    if (!pseudo || !email || !motDePasse) {
        alert("Remplis tous les champs.");
        return;
    }

    if (pseudo.length > 30) {
        alert("Le pseudo ne doit pas dépasser 30 caractères.");
        return;
    }

    if (motDePasse.length < 6) {
        alert("Le mot de passe doit contenir au moins 6 caractères.");
        return;
    }

    const { error } = await clientSupabase.auth.signUp({
        email: email,
        password: motDePasse,
        options: {
            data: {
                pseudo: pseudo
            },
            emailRedirectTo: "https://stephaneadam2024.github.io/Biblioth-que-moderne/"
        }
    });

    if (error) {
        alert("Erreur d'inscription : " + error.message);
    } else {
        alert("Inscription réussie ! Vérifie ta boîte mail pour confirmer ton adresse.");
    }
});


// Connexion.

document.getElementById("BoutonConnexion").addEventListener("click", async () => {
    const email = document.getElementById("EmailConnexion").value.trim();
    const motDePasse = document.getElementById("MotDePasseConnexion").value;

    if (!email || !motDePasse) {
        alert("Remplis tous les champs.");
        return;
    }

    const { error } = await clientSupabase.auth.signInWithPassword({
        email: email,
        password: motDePasse
    });

    if (error) {
        alert("Erreur de connexion : " + error.message);
    } else {
        alert("Connexion réussie !");
    }
});


// Modification du pseudo.

document.getElementById("BoutonEnregistrerPseudo").addEventListener("click", async () => {
    const nouveauPseudo = document.getElementById("NouveauPseudo").value.trim();

    if (!nouveauPseudo) {
        alert("Saisis un nouveau pseudo.");
        return;
    }

    if (nouveauPseudo.length > 30) {
        alert("Le pseudo ne doit pas dépasser 30 caractères.");
        return;
    }

    const { data, error } = await clientSupabase.auth.updateUser({
        data: {
            pseudo: nouveauPseudo
        }
    });

    if (error) {
        alert("Erreur : " + error.message);
    } else {
        document.getElementById("PseudoProfil").textContent =
            data.user.user_metadata.pseudo;

        document.getElementById("NouveauPseudo").value = "";

        alert("Pseudo modifié avec succès !");
    }
});


// Déconnexion.

document.getElementById("BoutonDeconnexion").addEventListener("click", async () => {
    const { error } = await clientSupabase.auth.signOut();

    if (error) {
        alert("Erreur de déconnexion : " + error.message);
    } else {
        alert("Déconnexion réussie !");
    }
});


/* =========================================================
   3. NAVIGATION ENTRE LES SECTIONS
========================================================= */

function afficherSection(id) {
    const section = document.getElementById(id);

    if (!section) {
        return;
    }

    // Masquer toutes les sections.

    document.querySelectorAll("main section").forEach(element => {
        element.style.display = "none";
    });

    // Afficher la section demandée.

    section.style.display = "block";

    // Retirer l'état actif de tous les boutons de navigation.

    document.querySelectorAll(".Menu button, #NavMonCompte").forEach(bouton => {
        bouton.classList.remove("actif");
    });

    // Associer chaque section à son bouton.

    const correspondance = {
        Accueil: "NavAccueil",
        Bibliotheque: "NavLivres",
        Contact: "NavContact",
        Apropos: "NavApropos",
        MonCompte: "NavMonCompte"
    };

    const boutonActif = document.getElementById(correspondance[id]);

    if (boutonActif) {
        boutonActif.classList.add("actif");
    }
}


// Boutons de navigation.
async function verifierSession() {
    const { data, error } =
        await clientSupabase.auth.getSession();

    if (error) {
        console.error("Erreur de vérification :", error.message);
        return;
    }

    mettreAJourInterfaceCompte(data.session);
}
document.getElementById("NavAccueil").addEventListener("click", () => {
    afficherSection("Accueil");
});

document.getElementById("NavLivres").addEventListener("click", () => {
    afficherSection("Bibliotheque");
});

document.getElementById("NavContact").addEventListener("click", () => {
    afficherSection("Contact");
});

document.getElementById("NavApropos").addEventListener("click", () => {
    afficherSection("Apropos");
});

document.getElementById("NavMonCompte").addEventListener("click", () => {
    afficherSection("MonCompte");
});

document.getElementById("NavAdministration")
    .addEventListener("click", () => {
        window.location.href = "admin.html";
    });
// Bouton Découvrir.

const boutonDecouvrir = document.getElementById("Decouvrir");

if (boutonDecouvrir) {
    boutonDecouvrir.addEventListener("click", () => {
        afficherSection("Bibliotheque");
    });
}


// Bouton Retour.

document.getElementById("Retour").addEventListener("click", () => {
    afficherSection("Accueil");
});


/* =========================================================
   4. BASE DE DONNÉES LOCALE INDEXEDDB
========================================================= */

let db;

let adressesTemporaires = new Map();

const requeteDB = indexedDB.open("BibliothequeDB", 1);

requeteDB.onupgradeneeded = event => {
    const base = event.target.result;

    if (!base.objectStoreNames.contains("livres")) {
        base.createObjectStore("livres", {
            keyPath: "id"
        });
    }
};

requeteDB.onsuccess = event => {
    db = event.target.result;
    chargerLivres();
};

requeteDB.onerror = () => {
    alert("Impossible d'ouvrir la bibliothèque locale.");
};


/* =========================================================
   5. PARAMÈTRES DE LA BIBLIOTHÈQUE PERSONNELLE
========================================================= */

let livresEnregistres = [];

let pageActuelle = 1;

const livresParPage = 4;

const limiteLivres = 36;

const zoneLivres = document.getElementById("MesLivres");

const boutonAjouter = document.getElementById("Ajouter");

const champFichier = document.getElementById("Fichier");

boutonAjouter.type = "button";


/* =========================================================
   6. IDENTIFIANTS DES LIVRES
========================================================= */

function creerIdentifiant() {
    if (crypto.randomUUID) {
        return crypto.randomUUID();
    }

    return Date.now().toString(36) +
        Math.random().toString(36).substring(2);
}


/* =========================================================
   7. ADRESSES TEMPORAIRES DES FICHIERS
========================================================= */

function obtenirAdresseTemporaire(livre) {
    if (!adressesTemporaires.has(livre.id)) {
        const adresse = URL.createObjectURL(livre.fichier);

        adressesTemporaires.set(livre.id, adresse);
    }

    return adressesTemporaires.get(livre.id);
}


/* =========================================================
   8. AFFICHAGE DES LIVRES
========================================================= */

function afficherLivre(livreEnregistre) {
    const carte = document.createElement("div");
    carte.className = "CarteLivre PersonnelLivre";

    // Icône du document
    const icone = document.createElement("div");
    icone.className = "IconePDF";
    icone.textContent = "📄";

    // Nom du fichier
    const nom = document.createElement("p");
    nom.className = "NomFichier";
    nom.textContent = livreEnregistre.nom;
    nom.title = livreEnregistre.nom;

    // Bouton ouvrir
    const lien = document.createElement("a");
    lien.href = obtenirAdresseTemporaire(livreEnregistre);
    lien.target = "_blank";
    lien.rel = "noopener noreferrer";
    lien.textContent = "Ouvrir le PDF";
    lien.className = "BoutonOuvrir";

    // Bouton supprimer
    const boutonSupprimer = document.createElement("button");
    boutonSupprimer.type = "button";
    boutonSupprimer.textContent = "Supprimer";
    boutonSupprimer.className = "BoutonSupprimer";

    boutonSupprimer.addEventListener("click", () => {
        supprimerLivre(livreEnregistre.id);
    });

    carte.append(
        icone,
        nom,
        lien,
        boutonSupprimer
    );

    zoneLivres.appendChild(carte);
}


/* =========================================================
   9. CHARGEMENT DES LIVRES DEPUIS INDEXEDDB
========================================================= */

function chargerLivres() {
    const transaction = db.transaction("livres", "readonly");

    const stockage = transaction.objectStore("livres");

    const requete = stockage.getAll();

    requete.onsuccess = () => {
        livresEnregistres = requete.result;

        pageActuelle = 1;

        afficherPage();
    };

    requete.onerror = () => {
        alert("Impossible de charger les livres.");
    };
}


/* =========================================================
   10. PAGINATION
========================================================= */

function afficherPage() {
    zoneLivres.innerHTML = "";

    const nombreDePages = Math.ceil(
        livresEnregistres.length / livresParPage
    );

    if (pageActuelle > nombreDePages && nombreDePages > 0) {
        pageActuelle = nombreDePages;
    }

    const debut = (pageActuelle - 1) * livresParPage;

    const fin = debut + livresParPage;

    const livresDeLaPage = livresEnregistres.slice(debut, fin);

    livresDeLaPage.forEach(livre => {
        afficherLivre(livre);
    });

    // Actualiser les boutons de pagination.

    document.querySelectorAll(".Page").forEach(bouton => {
        const numeroPage = Number(bouton.dataset.page);

        bouton.style.display =
            numeroPage <= nombreDePages ? "inline-block" : "none";

        bouton.classList.toggle(
            "actif",
            numeroPage === pageActuelle
        );
    });
}


// Navigation entre les pages.

document.querySelectorAll(".Page").forEach(bouton => {
    bouton.addEventListener("click", () => {
        pageActuelle = Number(bouton.dataset.page);

        afficherPage();
    });
});


// Défilement vers la gauche et vers la droite.

document.getElementById("Gauche").addEventListener("click", () => {
    document.querySelector(".Numerotation").scrollBy({
        left: -120,
        behavior: "smooth"
    });
});

document.getElementById("Droite").addEventListener("click", () => {
    document.querySelector(".Numerotation").scrollBy({
        left: 120,
        behavior: "smooth"
    });
});


/* =========================================================
   11. AJOUT DE LIVRES
========================================================= */

boutonAjouter.addEventListener("click", () => {
    const fichiers = Array.from(champFichier.files);

    if (fichiers.length === 0) {
        alert("Sélectionne au moins un fichier.");
        return;
    }

    if (!db) {
        alert("La bibliothèque n'est pas encore prête.");
        return;
    }

    boutonAjouter.disabled = true;

    const transaction = db.transaction("livres", "readwrite");

    const stockage = transaction.objectStore("livres");

    const requeteComptage = stockage.count();

    let livresAjoutes = [];

    let nombreRefuses = 0;

    requeteComptage.onsuccess = () => {
        const placesDisponibles = Math.max(
            0,
            limiteLivres - requeteComptage.result
        );

        const fichiersAcceptes = fichiers.slice(
            0,
            placesDisponibles
        );

        nombreRefuses = fichiers.length - fichiersAcceptes.length;

        fichiersAcceptes.forEach(fichier => {
            const nouveauLivre = {
                id: creerIdentifiant(),
                nom: fichier.name,
                fichier: fichier
            };

            stockage.add(nouveauLivre);

            livresAjoutes.push(nouveauLivre);
        });
    };

    requeteComptage.onerror = () => {
        transaction.abort();
    };

    transaction.oncomplete = () => {
        livresEnregistres.push(...livresAjoutes);

        pageActuelle = Math.max(
            1,
            Math.ceil(livresEnregistres.length / livresParPage)
        );

        afficherPage();

        champFichier.value = "";

        boutonAjouter.disabled = false;

        if (nombreRefuses > 0) {
            alert(
                livresAjoutes.length +
                " livre(s) ajouté(s).\n" +
                nombreRefuses +
                " fichier(s) refusé(s) : limite de 36 livres atteinte."
            );
        } else {
            alert(livresAjoutes.length + " livre(s) ajouté(s) !");
        }
    };

    transaction.onerror = () => {
        boutonAjouter.disabled = false;

        alert("Une erreur est survenue pendant l'ajout des livres.");
    };

    transaction.onabort = () => {
        boutonAjouter.disabled = false;

        alert("L'ajout des livres a été annulé.");
    };
});


/* =========================================================
   12. SUPPRESSION DES LIVRES
========================================================= */

function supprimerLivre(id) {
    if (!db) {
        alert("La bibliothèque n'est pas disponible.");
        return;
    }

    const confirmation = confirm(
        "Veux-tu vraiment supprimer ce livre ?"
    );

    if (!confirmation) {
        return;
    }

    const transaction = db.transaction("livres", "readwrite");

    const stockage = transaction.objectStore("livres");

    stockage.delete(id);

    transaction.oncomplete = () => {
        livresEnregistres = livresEnregistres.filter(
            livre => livre.id !== id
        );

        // Libérer l'adresse temporaire du fichier.

        if (adressesTemporaires.has(id)) {
            URL.revokeObjectURL(adressesTemporaires.get(id));

            adressesTemporaires.delete(id);
        }

        if (
            pageActuelle > 1 &&
            (pageActuelle - 1) * livresParPage >= livresEnregistres.length
        ) {
            pageActuelle--;
        }

        afficherPage();
    };

    transaction.onerror = () => {
        alert("Impossible de supprimer ce livre.");
    };
}


/* =========================================================
   13. PROPOSITION DE LIVRES
========================================================= */

// Afficher ou masquer le formulaire.

const boutonProposition = document.getElementById("AfficherProposition");

const formulaireProposition = document.getElementById("FormulaireProposition");

boutonProposition.addEventListener("click", () => {
    const formulaireCache = formulaireProposition.hidden;

    formulaireProposition.hidden = !formulaireCache;

    boutonProposition.textContent = formulaireCache
        ? "Fermer le formulaire"
        : "Proposer un livre";

    boutonProposition.setAttribute(
        "aria-expanded",
        String(formulaireCache)
    );
});


// Vérification du formulaire.


document.getElementById("EnvoyerProposition").addEventListener("click", async () => {
    const titre = document.getElementById("TitreLivre").value.trim();
    const auteur = document.getElementById("AuteurLivre").value.trim();
    const description = document.getElementById("DescriptionLivre").value.trim();
    const fichier = document.getElementById("PDFLivre").files[0];

    if (!titre || !description || !fichier) {
        alert("Remplis le titre, la description et ajoute le fichier PDF.");
        return;
    }

    if (!fichier.name.toLowerCase().endsWith(".pdf")) {
        alert("Le fichier doit être au format PDF.");
        return;
    }

    try {
        const { data: sessionData, error: sessionError } =
    await clientSupabase.auth.getSession();

        if (sessionError || !sessionData.session) {
            alert("Connecte-toi avant de proposer un livre.");
            return;
        }

        const formulaire = new FormData();
        formulaire.append("titre", titre);
        formulaire.append("auteur", auteur);
        formulaire.append("description", description);
        formulaire.append("fichier_pdf", fichier);

        const reponse = await fetch(
            "https://tpytukqjjbqmoubgpfkx.supabase.co/functions/v1/proposer-livre-",
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${sessionData.session.access_token}`,
                    "apikey": SUPABASE_ANON_KEY
                },
                body: formulaire
            }
        );

        const resultat = await reponse.json();

        if (!reponse.ok) {
            throw new Error(resultat.error || "Échec de l'envoi.");
        }

        alert("🎉 " + resultat.message);

        document.getElementById("TitreLivre").value = "";
        document.getElementById("AuteurLivre").value = "";
        document.getElementById("DescriptionLivre").value = "";
        document.getElementById("PDFLivre").value = "";

    } catch (erreur) {
        console.error("Erreur de proposition :", erreur);
        alert("Impossible d'envoyer la proposition : " + erreur.message);
    }
});


/* =========================================================
   14. NETTOYAGE DES ADRESSES TEMPORAIRES
========================================================= */

window.addEventListener("pagehide", () => {
    adressesTemporaires.forEach(adresse => {
        URL.revokeObjectURL(adresse);
    });

    adressesTemporaires.clear();
});


/* =========================================================
   15. CHARGEMENT DU CATALOGUE COMMUN
========================================================= */
async function chargerMesEnregistrements() {
    const { data: sessionData, error: sessionError } =
        await clientSupabase.auth.getSession();

    if (sessionError || !sessionData.session) {
        return [];
    }

    const { data, error } = await clientSupabase
        .from("livres_personnels")
        .select("livre_id")
        .eq("user_id", sessionData.session.user.id);

    if (error) {
        console.error("Erreur de chargement des enregistrements :", error);
        return null;
    }

    return data;
}

/* =========================================================
   17. AFFICHER MES ENREGISTREMENTS
========================================================= */

async function afficherMesEnregistrements() {

    const liste = document.getElementById("ListeEnregistrements");
    const compteur = document.getElementById("CompteurEnregistrements");

    liste.innerHTML = "<p>Chargement de vos livres...</p>";

    const { data: sessionData, error: sessionError } =
        await clientSupabase.auth.getSession();

    if (sessionError || !sessionData.session) {
        liste.innerHTML = "<p>Connectez-vous pour voir vos livres.</p>";
        compteur.textContent = "0/15 livres enregistrés";
        return;
    }

    const { data, error } = await clientSupabase
        .from("livres_personnels")
        .select(`
            id,
            livre_id,
            date_enregistrement,
            propositions_livres (
                id,
                titre,
                auteur,
                description,
                fichier_pdf
            )
        `)
        .eq("user_id", sessionData.session.user.id)
        .order("date_enregistrement", { ascending: false });

    if (error) {
        console.error("Erreur :", error);
        liste.innerHTML = "<p>Impossible de charger vos livres.</p>";
        return;
    }

    compteur.textContent = data.length + "/15 livres enregistrés";

    liste.innerHTML = "";

    if (data.length === 0) {
    liste.innerHTML = "<p>Vous n'avez encore enregistré aucun livre.</p>";
    return;
    }

    data.forEach(enregistrement => {

        const livre = enregistrement.propositions_livres;

        if (!livre) return;

        const carte = document.createElement("div");
        carte.className = "CarteLivre";

        const titre = document.createElement("h3");
        titre.textContent = livre.titre;

        const auteur = document.createElement("p");
        auteur.textContent = livre.auteur || "Auteur inconnu";

        const description = document.createElement("p");
description.className = "DescriptionLivre";
description.textContent = livre.description;

const boutonDescription = document.createElement("button");
boutonDescription.className = "BoutonDescription";
boutonDescription.textContent = "Lire la suite";
boutonDescription.type = "button";

boutonDescription.addEventListener("click", () => {

    const developpee =
        description.classList.toggle("developpee");

    boutonDescription.textContent = developpee
        ? "Réduire"
        : "Lire la suite";
});

        const boutonLire = document.createElement("button");
        boutonLire.textContent = "Lire le livre";

        boutonLire.addEventListener("click", async () => {

            const { data, error } = await clientSupabase
                .storage
                .from("propositions-pdf")
                .createSignedUrl(livre.fichier_pdf, 3600);

            if (error || !data) {
                alert("Impossible d'ouvrir le PDF.");
                console.error(error);
                return;
            }

            window.open(data.signedUrl, "_blank");
        });

        const boutonRetirer = document.createElement("button");
boutonRetirer.textContent = "Retirer de mes enregistrements";

boutonRetirer.addEventListener("click", async () => {

    const confirmation = confirm(
        "Veux-tu vraiment retirer ce livre de tes enregistrements ?"
    );

    if (!confirmation) return;

    const { error } = await clientSupabase
        .from("livres_personnels")
        .delete()
        .eq("id", enregistrement.id);

    if (error) {
        console.error(error);
        alert("Impossible de retirer ce livre.");
        return;
    }

    alert("Livre retiré de tes enregistrements.");

    afficherMesEnregistrements();
});

carte.append(
    titre,
    auteur,
    description,
    boutonDescription,
    boutonLire,
    boutonRetirer
);
liste.appendChild(carte);
    });
}


async function afficherMesPropositions() {
    const liste = document.getElementById("ListePropositions");

    liste.innerHTML = "<p>Chargement de vos propositions...</p>";

    const { data: sessionData, error: sessionError } =
        await clientSupabase.auth.getSession();

    if (sessionError || !sessionData.session) {
        liste.innerHTML = "<p>Connectez-vous pour voir vos propositions.</p>";
        return;
    }

    const userId = sessionData.session.user.id;

    const { data, error } = await clientSupabase
        .from("propositions_livres")
        .select("id, titre, auteur, description, statut, date_proposition")
        .eq("user_id", userId)
        .order("date_proposition", { ascending: false });

    if (error) {
        console.error("Erreur de chargement :", error);
        liste.innerHTML = "<p>Impossible de charger vos propositions.</p>";
        return;
    }

    liste.innerHTML = "";

const compteur = document.getElementById("CompteurPropositions");

const total = data.length;
const attente = data.filter(p => p.statut === "en_attente").length;
const accepte = data.filter(p => p.statut === "accepte").length;
const refuse = data.filter(p => p.statut === "refuse").length;

compteur.textContent =
    `${total} proposition(s) · ${attente} en attente · ${accepte} acceptée(s) · ${refuse} refusée(s)`;

if (data.length === 0) {
        liste.innerHTML = "<p>Vous n'avez encore proposé aucun livre.</p>";
        return;
    }

    data.forEach(proposition => {
        const carte = document.createElement("div");
        carte.className = "CarteLivre";

        const titre = document.createElement("h3");
        titre.textContent = proposition.titre;

        const auteur = document.createElement("p");
        auteur.textContent = proposition.auteur || "Auteur inconnu";

        const description = document.createElement("p");
description.className = "DescriptionLivre";
description.textContent = proposition.description;

const boutonDescription = document.createElement("button");
boutonDescription.className = "BoutonDescription";
boutonDescription.textContent = "Lire la suite";
boutonDescription.type = "button";

boutonDescription.addEventListener("click", () => {
    const developpee =
        description.classList.toggle("developpee");

    boutonDescription.textContent = developpee
        ? "Réduire"
        : "Lire la suite";
});

        const date = document.createElement("p");
        date.textContent =
            "Proposé le : " +
            new Date(proposition.date_proposition).toLocaleDateString("fr-FR");

        const statut = document.createElement("p");

        const statuts = {
            en_attente: "🟠 En attente de validation",
            accepte: "🟢 Proposition acceptée",
            refuse: "🔴 Proposition refusée",
            retire: "⚪ Livre retiré du catalogue"
        };

statut.textContent =
    statuts[proposition.statut] || "Statut inconnu";

statut.className = "StatutProposition";

if (proposition.statut === "en_attente") {
    statut.classList.add("en-attente");
} else if (proposition.statut === "accepte") {
    statut.classList.add("accepte");
} else if (proposition.statut === "refuse") {
    statut.classList.add("refuse");
} else if (proposition.statut === "retire") {
    statut.classList.add("retire");
}

        carte.append(
    titre,
    auteur,
    description,
    boutonDescription,
    date,
    statut
);
        liste.appendChild(carte);
    });
}

async function chargerCatalogue() {
    const catalogue = document.getElementById("CatalogueLivres");

    if (!catalogue) {
        console.error("Conteneur du catalogue introuvable.");
        return;
    }

    catalogue.innerHTML = "<p>Chargement des livres...</p>";

    const { data: sessionData } =
        await clientSupabase.auth.getSession();

    const session = sessionData.session;

    let mesLivres = [];

    if (session) {
        mesLivres = await chargerMesEnregistrements();

        if (mesLivres === null) {
            catalogue.innerHTML =
                "<p>Impossible de charger vos enregistrements.</p>";
            return;
        }
    }

    const livresEnregistres = new Set(
        mesLivres.map(livre => livre.livre_id)
    );

    const { data, error } = await clientSupabase
        .from("propositions_livres")
        .select("id, titre, auteur, description, fichier_pdf")
        .eq("statut", "accepte")
        .order("date_proposition", { ascending: false });

    if (error) {
        console.error("Erreur du catalogue :", error);
        catalogue.innerHTML =
            "<p>Erreur : " + error.message + "</p>";
        return;
    }

    if (!data || data.length === 0) {
        catalogue.innerHTML =
            "<p>Aucun livre n'est encore disponible.</p>";
        return;
    }

    catalogue.innerHTML = "";

    data.forEach(livre => {
        const carte = document.createElement("div");
        carte.className = "CarteLivre";

        const titre = document.createElement("h3");
        titre.textContent = livre.titre;

        const auteur = document.createElement("p");
        auteur.textContent = livre.auteur || "Auteur inconnu";

        const description = document.createElement("p");
description.className = "DescriptionLivre";
description.textContent = livre.description;

const boutonDescription = document.createElement("button");
boutonDescription.className = "BoutonDescription";
boutonDescription.textContent = "Lire la suite";
boutonDescription.type = "button";

boutonDescription.addEventListener("click", () => {

    const developpee =
        description.classList.toggle("developpee");

    boutonDescription.textContent = developpee
        ? "Réduire"
        : "Lire la suite";
});

        // Bouton de lecture
        const boutonPDF = document.createElement("button");
        boutonPDF.textContent = "Lire le livre";

        boutonPDF.addEventListener("click", async () => {
            const { data, error } = await clientSupabase
                .storage
                .from("propositions-pdf")
                .createSignedUrl(livre.fichier_pdf, 3600);

            if (error || !data) {
                alert("Impossible d'ouvrir le PDF.");
                console.error(error);
                return;
            }

            window.open(data.signedUrl, "_blank");
        });

        carte.append(
    titre,
    auteur,
    description,
    boutonDescription,
    boutonPDF
);

        // Bouton d'enregistrement
        if (session) {
            const boutonEnregistrer =
                document.createElement("button");

            if (livresEnregistres.has(livre.id)) {
                boutonEnregistrer.textContent = "Déjà enregistré";
                boutonEnregistrer.disabled = true;
            } else {
                boutonEnregistrer.textContent =
                    "Enregistrer dans mes enregistrements";

                boutonEnregistrer.addEventListener(
                    "click",
                    async () => {

                        boutonEnregistrer.disabled = true;

                        const livresActuels =
                            await chargerMesEnregistrements();

                        if (livresActuels === null) {
                            alert("Impossible de vérifier vos enregistrements.");
                            boutonEnregistrer.disabled = false;
                            return;
                        }

                        if (livresActuels.some(
                            item => item.livre_id === livre.id
                        )) {
                            boutonEnregistrer.textContent =
                                "Déjà enregistré";
                            return;
                        }

                        if (livresActuels.length >= 15) {
                            alert(
                                "Vous avez atteint votre limite de 15 livres."
                            );
                            boutonEnregistrer.disabled = false;
                            return;
                        }

                        const { error } = await clientSupabase
                            .from("livres_personnels")
                            .insert({
                                user_id: session.user.id,
                                livre_id: livre.id
                            });

                        if (error) {
                            console.error(error);
                            alert(
                                "Impossible d'enregistrer ce livre : " +
                                error.message
                            );
                            boutonEnregistrer.disabled = false;
                            return;
                        }

                        boutonEnregistrer.textContent =
                            "Déjà enregistré";

                        alert("Livre ajouté à vos enregistrements !");
                    }
                );
            }

            carte.appendChild(boutonEnregistrer);
        }

        catalogue.appendChild(carte);
    });
}

// Afficher la page d'accueil au démarrage.
afficherSection("Accueil");

// Vérifier l'état du compte.
verifierSession();

// Charger les livres acceptés.
chargerCatalogue();

/* =========================================================
   16. NAVIGATION DANS LA BIBLIOTHÈQUE COMMUNE
========================================================= */

function afficherVueCommune(vue) {

    const vues = {
        generale: "VueGenerale",
        enregistrements: "VueEnregistrements",
        propositions: "VuePropositions"
    };

    // Afficher la vue choisie et masquer les autres.

    Object.entries(vues).forEach(([nom, id]) => {
        document.getElementById(id).hidden = nom !== vue;
    });

    // Actualiser l'onglet actif.

    const onglets = {
        generale: "OngletGenerale",
        enregistrements: "OngletEnregistrements",
        propositions: "OngletPropositions"
    };

    Object.entries(onglets).forEach(([nom, id]) => {
        document.getElementById(id).classList.toggle(
            "actif",
            nom === vue
        );
    });
}


// Événements des trois onglets.

document.getElementById("OngletGenerale")
    .addEventListener("click", () => {
        afficherVueCommune("generale");
    });

document.getElementById("OngletEnregistrements")
    .addEventListener("click", () => {
        afficherVueCommune("enregistrements");
        afficherMesEnregistrements();
    });

document.getElementById("OngletPropositions")
    .addEventListener("click", () => {
        afficherVueCommune("propositions");
        afficherMesPropositions();
    })
// ==========================================
// RECHERCHE INTELLIGENTE
// ==========================================

function normaliserRecherche(texte) {
    return texte
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}
// RECHERCHE DANS LE CATALOGUE GÉNÉRAL

const rechercheGenerale = document.getElementById("RechercheGenerale");

rechercheGenerale.addEventListener("input", () => {

    const recherche = normaliserRecherche(rechercheGenerale.value);

    const cartes = document.querySelectorAll(
        "#CatalogueLivres .CarteLivre"
    );

    cartes.forEach(carte => {

        const contenu = normaliserRecherche(carte.textContent);

        carte.style.display = contenu.includes(recherche)
            ? ""
            : "none";

    });

});
// ==========================================
// RECHERCHE DANS MES ENREGISTREMENTS
// ==========================================

const rechercheEnregistrements =
    document.getElementById("RechercheEnregistrements");

rechercheEnregistrements.addEventListener("input", () => {

    const recherche = normaliserRecherche(
        rechercheEnregistrements.value
    );

    const cartes = document.querySelectorAll(
        "#ListeEnregistrements .CarteLivre"
    );

    cartes.forEach(carte => {

        const contenu = normaliserRecherche(carte.textContent);

        carte.style.display = contenu.includes(recherche)
            ? ""
            : "none";

    });

});
// ==========================================
// RECHERCHE DANS MES PROPOSITIONS
// ==========================================

const recherchePropositions =
    document.getElementById("RecherchePropositions");

recherchePropositions.addEventListener("input", () => {

    const recherche = normaliserRecherche(
        recherchePropositions.value
    );

    const cartes = document.querySelectorAll(
        "#ListePropositions .CarteLivre"
    );

    cartes.forEach(carte => {

        const contenu = normaliserRecherche(carte.textContent);

        carte.style.display = contenu.includes(recherche)
            ? ""
            : "none";

    });

});