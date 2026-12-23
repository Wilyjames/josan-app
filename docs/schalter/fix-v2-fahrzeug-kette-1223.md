# fix:v2_fahrzeug_kette_1223 — Fahrzeuge: ein Fahrzeug dient einem Einsatz je Zeitpunkt, nicht einem je Woche

**Clé** : `read_from["fix:v2_fahrzeug_kette_1223"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration, aucun serveur.
Lue par `src/modules/v2/ressourcen/kette1223.js`, appelé par `ressourcen/fahrzeug.js`. Dans la page du Planspiel (`kern.js`) la règle vaut toujours.

**Profil** : kein eigener Bildschirm. Wirkt für Disposition, Einsatzleitung und Geschäftsführung überall, wo die V2 die Fahrzeuge prüft (Lage, Planspiel, « Wenn? », Neue Baustelle). Ein Mitarbeiter-Konto sieht nichts Neues.

**Rückweg** : clé absente, illisible ou ≠ « an » → le calcul d'avant, sortie identique à l'octet. Rien n'est écrit en base : retirer la clé suffit.

**Empfehlung: an** — lecture seule. Corrige des Schichten annoncées « Alle zulässigen Fahrzeuge sind schon vergeben » à tort.

## Pourquoi
Le couplage range les Schichten qui se touchent en groupes, et donne chaque véhicule une seule fois par groupe. Dès qu'une Schicht de nuit
relie les jours, toute la semaine est un seul groupe : une voiture prise le lundi matin manquait encore le dimanche.

## Ce que fait la clé AN
- Qui est resté sans véhicule prend un véhicule libre à son heure.
- Sinon, ceux qui le tiennent à cette heure en changent, tous ou aucun. Un besoin protégé passe, en dernier recours, devant un autre.
- Qui est déjà servi garde un véhicule. Une semaine sans chaîne donne le résultat d'avant.
- Se fait avant `fix:v2_fahrzeug_plaetze_1222` : ce bloc ne cherche plusieurs véhicules que pour qui n'en a toujours pas.
- Quand il manque vraiment beaucoup de véhicules, la recherche oublie ce qu'un essai manqué a déjà écarté : elle reste rapide et peut, rarement,
  laisser ouverte une Schicht qu'une recherche complète aurait servie. Jamais un véhicule n'est donné deux fois au même instant.

## Standardwerte
Aucune valeur à régler.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/ressourcen/__tests__/fahrzeug-kette-1223.test.js`, `src/modules/planspielFassung/direkt/__tests__/kern-seite.test.js`.

Lohn/Projekte : manuell, auf Wunsch des Chefs (ce correctif n'y touche pas).
