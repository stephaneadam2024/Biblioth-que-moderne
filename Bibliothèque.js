document.getElementById("Start").addEventListener("click", function() {

  document.getElementById("Accueil").style.display = "none";

  document.getElementById("Bibliotheque").style.display = "block";

});
document.getElementById("Retour").addEventListener("click", function() {
alert("Le bouton fonctionne !");
  document.getElementById("Accueil").style.display = "block";

  document.getElementById("Bibliotheque").style.display = "none";

});

document.getElementById("Ajouter").addEventListener("click", function() {

  let fichier = document.getElementById("Fichier").files[0];

  if (fichier === undefined) {
    alert("Veuillez sélectionner un fichier !");
  }
  else {
    alert("Fichier sélectionné !");
  }

});
