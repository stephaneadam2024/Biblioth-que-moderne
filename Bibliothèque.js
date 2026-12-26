
// ==========================================
// 1. OUVERTURE DE LA BASE DE DONNÉES
// ==========================================

let db;
let adressesTemporaires = new Map();

let demande = indexedDB.open("BibliothequeDB", 1);

demande.onupgradeneeded = function(event) {
  let base = event.target.result;

  if (!base.objectStoreNames.contains("livres")) {
    base.createObjectStore("livres", { keyPath: "id" });
  }
};

demande.onsuccess = function(event) {
  db = event.target.result;

  console.log("Base de données ouverte !");

  chargerLivres();
};

demande.onerror = function() {
  console.error(demande.error);
  alert("Impossible d'ouvrir la base de données.");
};


// ==========================================
// 2. RÉCUPÉRATION DES BOUTONS
// ==========================================

let boutonAjouter = document.getElementById("Ajouter");
let champFichier = document.getElementById("Fichier");

boutonAjouter.type = "button";


// ==========================================
// 3. NAVIGATION ENTRE LES RUBRIQUES
// ==========================================

function afficherSection(id) {

  document.querySelectorAll("main section").forEach(function(section) {
    section.style.display = "none";
  });

  document.getElementById(id).style.display = "block";

  // Gestion du bouton actif
  document.querySelectorAll(".Menu button").forEach(function(bouton) {
    bouton.classList.remove("actif");
  });

  let nomBouton = id === "Bibliotheque" ? "NavLivres" :
                  id === "Apropos" ? "NavApropos" :
                  "Nav" + id;

  document.getElementById(nomBouton).classList.add("actif");
}

document.getElementById("NavAccueil").addEventListener("click", function() {
  afficherSection("Accueil");
});

document.getElementById("NavLivres").addEventListener("click", function() {
  afficherSection("Bibliotheque");
});

document.getElementById("NavContact").addEventListener("click", function() {
  afficherSection("Contact");
});

document.getElementById("NavApropos").addEventListener("click", function() {
  afficherSection("Apropos");
});
document.getElementById("Decouvrir").addEventListener("click", function() {
  afficherSection("Bibliotheque");
});
document.getElementById("Retour").addEventListener("click", function() {
  afficherSection("Accueil");
});
// ==========================================
// 4. CRÉATION D'UN IDENTIFIANT UNIQUE
// ==========================================

function creerIdentifiant() {

  if (window.crypto && window.crypto.randomUUID) {
    return window.crypto.randomUUID();
  }

  return Date.now().toString() + Math.random().toString(36).slice(2);
}

// ==========================================
// 4.5 PAGINATION
// ==========================================

let livresEnregistres = [];
let pageActuelle = 1;
let livresParPage = 4;
let limiteLivres = 36;
// ==========================================
// 5. AFFICHAGE D'UN LIVRE
// ==========================================

function afficherLivre(livreEnregistre) {

  let element = document.createElement("div");

  let livre = document.createElement("a");
  livre.textContent = livreEnregistre.nom;

  let adresse = URL.createObjectURL(livreEnregistre.fichier);

  adressesTemporaires.set(livreEnregistre.id, adresse);

  livre.href = adresse;
  livre.target = "_blank";
  livre.rel = "noopener";

  let bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = "Supprimer";

  bouton.addEventListener("click", function() {
    supprimerLivre(livreEnregistre.id, element);
  });

  element.appendChild(livre);
  element.appendChild(bouton);

  document.getElementById("MesLivres").appendChild(element);
}


// ==========================================
// 6. CHARGEMENT DES LIVRES
// ==========================================

function chargerLivres() {

  let transaction = db.transaction(["livres"], "readonly");
  let stockage = transaction.objectStore("livres");

  let demandeLivres = stockage.getAll();

  demandeLivres.onsuccess = function() {

    livresEnregistres = demandeLivres.result;

    pageActuelle = 1;

    afficherPage();

  };

  demandeLivres.onerror = function() {
    console.error(demandeLivres.error);
    alert("Impossible de charger les fichiers.");
  };
}
// ==========================================
// AFFICHAGE DES PAGES
// ==========================================


function afficherPage() {

  let zoneLivres = document.getElementById("MesLivres");

  // Calculer le nombre de pages nécessaires
  let nombrePages = Math.ceil(livresEnregistres.length / livresParPage);

  // Éviter de sélectionner une page inexistante
  if (nombrePages === 0) {
    pageActuelle = 1;
  } else if (pageActuelle > nombrePages) {
    pageActuelle = nombrePages;
  }

  // Vider les livres actuellement affichés
  zoneLivres.innerHTML = "";

  // Calculer les limites de la page
  let debut = (pageActuelle - 1) * livresParPage;
  let fin = debut + livresParPage;

  // Sélectionner les livres de cette page
  let livresPage = livresEnregistres.slice(debut, fin);

  // Afficher les livres sélectionnés
  livresPage.forEach(function(livre) {
    afficherLivre(livre);
  });

  // Gérer les boutons de pagination
  document.querySelectorAll(".Page").forEach(function(bouton) {

    let numeroPage = Number(bouton.dataset.page);

    // Afficher uniquement les pages disponibles
    bouton.style.display = numeroPage <= nombrePages ? "" : "none";

    // Mettre en évidence la page actuelle
    bouton.classList.remove("actif");

    if (numeroPage === pageActuelle) {
      bouton.classList.add("actif");
    }

  });

}

// ==========================================
// NAVIGATION ENTRE LES PAGES
// ==========================================

document.querySelectorAll(".Page").forEach(function(bouton) {

  bouton.addEventListener("click", function() {

    pageActuelle = Number(bouton.dataset.page);

    afficherPage();

  });

});
// ==========================================
// DÉFILEMENT DE LA PAGINATION
// ==========================================

let numerotation = document.querySelector(".Numerotation");

document.getElementById("Gauche").addEventListener("click", function() {

  numerotation.scrollBy({
    left: -120,
    behavior: "smooth"
  });

});

document.getElementById("Droite").addEventListener("click", function() {

  numerotation.scrollBy({
    left: 120,
    behavior: "smooth"
  });

});

// ==========================================
// 7. AJOUT D'UN FICHIER
// ==========================================



boutonAjouter.addEventListener("click", function() {

  let fichiers = Array.from(champFichier.files);

  if (fichiers.length === 0) {
    alert("Veuillez sélectionner au moins un fichier !");
    return;
  }

  if (!db) {
    alert("La base de données n'est pas encore prête.");
    return;
  }

  boutonAjouter.disabled = true;

  let transaction = db.transaction(["livres"], "readwrite");
  let stockage = transaction.objectStore("livres");

  let comptage = stockage.count();

  let nouveauxLivres = [];
  let nombreRefuses = 0;

  comptage.onsuccess = function() {

    // Calculer les places encore disponibles
    let placesDisponibles = limiteLivres - comptage.result;

    // Déterminer combien de fichiers peuvent être ajoutés
    let fichiersAcceptes = fichiers.slice(0, placesDisponibles);

    nombreRefuses = fichiers.length - fichiersAcceptes.length;

    // Préparer et enregistrer les fichiers acceptés
    fichiersAcceptes.forEach(function(fichier) {

      let livreEnregistre = {
        id: creerIdentifiant(),
        nom: fichier.name,
        fichier: fichier
      };

      nouveauxLivres.push(livreEnregistre);

      stockage.add(livreEnregistre);

    });

  };

  transaction.oncomplete = function() {

    boutonAjouter.disabled = false;

    // Actualiser la liste des livres
    livresEnregistres.push(...nouveauxLivres);

    if (nouveauxLivres.length > 0) {

      pageActuelle = Math.ceil(
        livresEnregistres.length / livresParPage
      );

      afficherPage();

    }

    champFichier.value = "";

    // Informer l'utilisateur du résultat
    if (nombreRefuses > 0) {

      alert(
        nouveauxLivres.length + " fichier(s) ajouté(s).\n" +
        nombreRefuses + " fichier(s) refusé(s).\n" +
        "La limite de 36 livres est atteinte."
      );

    } else {

      alert(nouveauxLivres.length + " fichier(s) ajouté(s) avec succès !");

    }

  };

  transaction.onerror = function() {

    boutonAjouter.disabled = false;

    console.error(transaction.error);

    alert("Erreur pendant l'enregistrement des fichiers.");

  };

});



// ==========================================
// 8. SUPPRESSION D'UN FICHIER
// ==========================================

function supprimerLivre(id, element) {

  let transaction = db.transaction(["livres"], "readwrite");
  let stockage = transaction.objectStore("livres");

  stockage.delete(id);

  transaction.oncomplete = function() {

    // Retirer le livre de notre liste
    livresEnregistres = livresEnregistres.filter(function(livre) {
      return livre.id !== id;
    });

    // Libérer l'adresse temporaire
    let adresse = adressesTemporaires.get(id);

    if (adresse) {
      URL.revokeObjectURL(adresse);
      adressesTemporaires.delete(id);
    }

    // Calculer le nombre de pages restantes
    let nombrePages = Math.max(1, Math.ceil(livresEnregistres.length / livresParPage));

    // Éviter de rester sur une page vide
    if (pageActuelle > nombrePages) {
      pageActuelle = nombrePages;
    }

    // Actualiser l'affichage
    afficherPage();

  };

  transaction.onerror = function() {
    console.error(transaction.error);
    alert("Impossible de supprimer ce fichier.");
  };

}

// ==========================================
// 9. NETTOYAGE DES ADRESSES TEMPORAIRES
// ==========================================

window.addEventListener("pagehide", function() {

  adressesTemporaires.forEach(function(adresse) {
    URL.revokeObjectURL(adresse);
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
