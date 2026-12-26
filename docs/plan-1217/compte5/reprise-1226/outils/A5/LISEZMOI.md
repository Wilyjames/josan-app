# Outils d'A5

Ils sortent d'un dossier de travail : chaque fichier contient `/tmp/claude-0/s/687637655732/scratchpad` en dur (variable `S`). Remplacer ce chemin par le tien avant de lancer.
Dossiers attendus sous `S` : `w-prod` (arbre où l'on écrit), `w-basis` (second arbre de travail, réservé aux constructions, il est remis à zéro à chaque fois), `bank/` (constructions), `bild/`, `karte.tsv` (copie de `compte4/reprise-1224/PROD-CLES-1226-1105.tsv`).

- `bau.sh <nom>` : construit HEAD + changements non commités de `w-prod` dans `bank/<nom>` (environ 1 min 30). Un fichier neuf doit être annoncé par `git add -N`. Appelle `baunetz.mjs`.
- `netzlauf.sh <construction> <profil> <nom> --kbit 400 --ms 400 --da "<sélecteur>" [...]` : la mesure. Appelle `scripts/netz-schwach-1225/messen.mjs` (dans le dépôt).
- `zeig.mjs <nom>` : gros fichiers demandés autour du premier écran utile.
- `rohbau.sh` + `roh.vite.mjs` : construction lisible et graphe des fichiers. `pl.mjs kanten` (vide = découpage sain), `weg.mjs <fichier> <ensemble>` (par où un fichier est tiré), `huell.mjs <construction> <morceaux>` (poids avec dépendances), `schnitt2.mjs`, `decke.mjs`, `decke-messen.mjs` (quels fichiers servent vraiment, par profil).
- `viel.sh <liste> <arbre> <nom>` : grande série vitest ; `rot.mjs <nom>` : ses rouges.
- `josan-60.mjs`, `lernt-probe.mjs`, `lerntprobe.mjs` : phrases dites à Wily dans l'app montée ; preuve de « Wily lernt ».
- `messungen/` : les résultats du 26.12. (`wy1` = avant ; `ve1` = champ de la coque ; `we1` à `we5` = arrivée du vrai Wily, étape par étape ; `we6` = 4 Mbit/s avec une question envoyée pendant l'attente).
