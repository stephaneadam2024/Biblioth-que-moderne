
/* =========================================================
   1. CONNEXION À SUPABASE
========================================================= */

const SUPABASE_URL = "https://tpytukqjjbqmoubgpfkx.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_sDCXrUfN_3-V2jthShFVCQ_-k4T4CvJ";

const clientSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);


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

async function verifierSession() {
    const { data, error } = await clientSupabase.auth.getSession();

    if (error) {
        console.error("Erreur de vérification :", error.message);
        return;
    }

    mettreAJourInterfaceCompte(data.session);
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

    carte.className = "CarteLivre";

    const lien = document.createElement("a");

    lien.href = obtenirAdresseTemporaire(livreEnregistre);

    lien.target = "_blank";

    lien.textContent = livreEnregistre.nom;

    const boutonSupprimer = document.createElement("button");

    boutonSupprimer.type = "button";

    boutonSupprimer.textContent = "Supprimer";

    boutonSupprimer.addEventListener("click", () => {
        supprimerLivre(livreEnregistre.id);
    });

    carte.appendChild(lien);

    carte.appendChild(boutonSupprimer);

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
            "https://tpytukqjjbqmoubgpfkx.supabase.co/functions/v1/proposer-livre",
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
   15. INITIALISATION
========================================================= */

// Afficher la page d'accueil au démarrage.

afficherSection("Accueil");

// Vérifier l'état du compte.

verifierSession();
vres.appendChild(carte);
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
            "https://tpytukqjjbqmoubgpfkx.supabase.co/functions/v1/proposer-livre",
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
   15. INITIALISATION
========================================================= */

// Afficher la page d'accueil au démarrage.

afficherSection("Accueil");

// Vérifier l'état du compte.

verifierSession();
L(adresse);
  });

  adressesTemporaires.clear();

});

let boutonProposition = document.getElementById("AfficherProposition");
let formulaireProposition = document.getElementById("FormulaireProposition");

boutonProposition.addEventListener("click", function() {

  formulaireProposition.hidden = !formulaireProposition.hidden;

  if (formulaireProposition.hidden) {
    boutonProposition.textContent = "📤 Proposer un livre";
    boutonProposition.setAttribute("aria-expanded", "false");
  } else {
    boutonProposition.textContent = "✖ Fermer le formulaire";
    boutonProposition.setAttribute("aria-expanded", "true");
  }

});


let boutonEnvoyer = document.getElementById("EnvoyerProposition");

boutonEnvoyer.addEventListener("click", function() {

  let titre = document.getElementById("TitreLivre").value.trim();

  let auteur = document.getElementById("AuteurLivre").value.trim();

  let description = document.getElementById("DescriptionLivre").value.trim();

  let fichier = document.getElementById("PDFLivre").files[0];

  // Vérifier le titre
  if (titre === "") {
    alert("Veuillez renseigner le titre du livre !");
    return;
  }

  // Vérifier la description
  if (description === "") {
    alert("Veuillez décrire le contenu du livre !");
    return;
  }

  // Vérifier le fichier
  if (!fichier) {
    alert("Veuillez sélectionner un fichier PDF !");
    return;
  }

  // Vérifier le format du fichier
  if (!fichier.name.toLowerCase().endsWith(".pdf")) {
    alert("Seuls les fichiers PDF sont acceptés !");
    return;
  }

  alert(
    "Toutes les informations sont correctement renseignées !\n\n" +
    "Titre : " + titre + "\n" +
    "Auteur : " + (auteur || "Non renseigné") + "\n\n" +
    "La transmission au serveur sera disponible prochainement."
  );

});
