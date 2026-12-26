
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

    document.getElementById("MesLivres").innerHTML = "";

    demandeLivres.result.forEach(function(livre) {
      afficherLivre(livre);
    });

  };

  demandeLivres.onerror = function() {
    console.error(demandeLivres.error);
    alert("Impossible de charger les fichiers.");
  };
}


// ==========================================
// 7. AJOUT D'UN FICHIER
// ==========================================

boutonAjouter.addEventListener("click", function() {

  let fichier = champFichier.files[0];

  if (!fichier) {
    alert("Veuillez sélectionner un fichier !");
    return;
  }

  if (!db) {
    alert("La base de données n'est pas encore prête.");
    return;
  }

  let livreEnregistre = {
    id: creerIdentifiant(),
    nom: fichier.name,
    fichier: fichier
  };

  let transaction = db.transaction(["livres"], "readwrite");
  let stockage = transaction.objectStore("livres");

  stockage.add(livreEnregistre);

  transaction.oncomplete = function() {

    afficherLivre(livreEnregistre);

    champFichier.value = "";

    alert("Fichier ajouté avec succès !");
  };

  transaction.onerror = function() {
    console.error(transaction.error);
    alert("Erreur pendant l'enregistrement du fichier.");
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

    element.remove();

    let adresse = adressesTemporaires.get(id);

    if (adresse) {
      URL.revokeObjectURL(adresse);
      adressesTemporaires.delete(id);
    }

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
