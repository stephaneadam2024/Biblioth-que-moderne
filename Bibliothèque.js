document.getElementById("Start").addEventListener("click", function() {

  document.getElementById("Accueil").style.display = "none";

  document.getElementById("Bibliotheque").style.display = "block";

});

document.getElementById("Retour").addEventListener("click", function() {

  document.getElementById("Accueil").style.display = "block";

  document.getElementById("Bibliotheque").style.display = "none";

});

document.getElementById("Ajouter").addEventListener("click", function() {

  let fichier = document.getElementById("Fichier").files[0];

  if (fichier === undefined) {
    alert("Veuillez sélectionner un fichier !");
  }
  else {
    let adresse = URL.createObjectURL(fichier);

    let livre = document.createElement("a");

    livre.textContent = fichier.name;

    livre.href = adresse;

    livre.target = "_blank";

    document.getElementById("MesLivres").appendChild(livre);
  }

});
