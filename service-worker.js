
const CACHE_NAME = "bibliotheque-moderne-v1";

const FICHIERS = [
    "./",
    "./index.html",
    "./Bibliothèque.css",
    "./Bibliothèque.js",
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png"
];

// Installation et mise en cache
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(FICHIERS))
            .then(() => self.skipWaiting())
    );
});

// Activation et nettoyage des anciens caches
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(noms => {
            return Promise.all(
                noms
                    .filter(nom => nom !== CACHE_NAME)
                    .map(nom => caches.delete(nom))
            );
        }).then(() => self.clients.claim())
    );
});

// Gestion des requêtes
self.addEventListener("fetch", event => {
    const requete = event.request;

    if (requete.method !== "GET") return;

    const url = new URL(requete.url);

    // Ne pas intercepter les requêtes externes
    if (url.origin !== self.location.origin) return;

    // Navigation : réseau d'abord, cache en secours
    if (requete.mode === "navigate") {
        event.respondWith(
            fetch(requete).catch(() => {
                return caches.match("./index.html");
            })
        );
        return;
    }

    // Autres fichiers : cache d'abord
    event.respondWith(
        caches.match(requete).then(reponse => {
            return reponse || fetch(requete).then(resultat => {
                if (resultat.ok) {
                    const copie = resultat.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(requete, copie);
                    });
                }

                return resultat;
            });
        })
    );
});
