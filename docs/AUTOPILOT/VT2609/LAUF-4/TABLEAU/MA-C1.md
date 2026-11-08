# MA-C1 — Profil (app Mitarbeiter, maquette ma-mitarbeiter-app.html)

Branche `claude/ma-design-c1`, base `coord/hotfix-accueil` d74040e7a0 (= prod).
Méthode : `scripts/maquette/extraire.mjs` + `scripts/maquette/ecrans/ma-c1-profil.json` (conversion brute
par script, CSS à l'octet préfixé `mc1-`, portée `.mc1`), puis branchements à la main.

| Paquet | État |
|---|---|
| 1 · Foto, Folgen, Lohn, Daten, Nachweise, Unterweisungen, Anzeige, Geburtstag/Notfall, Verfügbarkeit, Push, Passwort, pied | branché ; App.jsx (2 lignes) en attente du jeton de A — patch RAPPORTS/MA-C1/profil-app-jsx.patch |
| 2 · Fahrzeug, Unterkunft, Fahrgemeinschaft | à faire (aujourd'hui : panneaux de la prod, rendus par l'hôte sous le Profil) |

Dernier état : 2026-11-08 — paquet 1 livré côté module, jeton App.jsx demandé (bus yi31).
