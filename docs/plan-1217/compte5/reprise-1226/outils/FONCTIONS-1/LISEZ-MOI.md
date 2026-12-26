# Outils de FONCTIONS-1 (copiés tels quels le 26.12.2026)
Tout y est inventé : aucun vrai nom, aucun jeton. La clé `VITE_VAPID_PUBLIC_KEY` de `bau4.sh` est une fausse valeur faite de « E ».
**Avant de lancer :** les chemins `/tmp/claude-0/s/690000890703/scratchpad` et `/home/user/josan-app` sont écrits en dur. Les remplacer (`sed -i "s#/tmp/claude-0/s/690000890703/scratchpad#<ton dossier>#g"`). Non rejoué après la copie.

| Fichiers | Sert à | Commande |
|---|---|---|
| `erfahrung/bild.mjs`, `m.jsx`, `index.html`, `welt.js` | Photographier « Aus früheren Fehlern » (Lage) et « Lehren für diese Woche » (Wochenplan) à 1440 et 390 | copier `m.jsx`, `index.html`, `welt.js` dans `<arbre>/_erf/`, puis `node bild.mjs <arbre> vorher` (ou `nachher`) ; enlever `_erf` après |
| `erfahrung/zeit.mjs` | Temps d'affichage, 60 chantiers et 400 leçons, processeur normal et ÷ 4 | même dossier `_erf`, `node zeit.mjs <arbre> <nom>` |
| `erfahrung/geste.mjs`, `geste.jsx`, `geste.html` | Appuyer « Stimmt nicht mehr » puis « Rückgängig » dans le navigateur | même dossier `_erf`, `node geste.mjs <arbre> nachher` |
| `erfahrung/_mess.test.js`, `_p.test.js` | Quelles leçons sortent, dans quel ordre, et le temps en Node | copier dans `src/__tests__/erfahrung-1226/`, `MESS=/chemin/sortie.txt npx vitest run src/__tests__/erfahrung-1226/_mess.test.js`, enlever après |
| `erfahrung/mesure-avant.txt`, `mesure-lot1.txt` | Les résultats bruts avant et après le lot 1 | à lire |
| `ecran/start-bank.sh`, `bau4.sh`, `KARTE-PROD.tsv` | Construire l'app et ouvrir le banc des gestes, avec les clés de la production du 24.12. | voir `scripts/recette-c4-1223/` sur la branche `c4/app-recette-1223` (`bauen.mjs`, `offen.mjs`) |
| `ecran/audit.sh`, `audit-fn.js` | Relevé CSS d'une page : texte coupé, hors écran, contraste clair et sombre | `audit.sh <port> <profil> <largeur> <pages,virgule> <sortie.jsonl>` ; `audit-fn.js` doit être dans `g/` |
| `ecran/blatt.sh` | Ouvrir chaque feuille qu'un bouton ouvre et la mesurer (n'appuie ni sur envoyer, ni effacer) | `blatt.sh <port> <profil> <largeur> <pages> <sortie.jsonl>` |
| `ecran/shot.sh`, `zeig.sh`, `paar.sh`, `teile.py`, `cmp.py` | Images d'une page, d'un morceau, côte à côte avec le 22.12. ; couper une longue image ; comparer deux relevés | l'usage est en tête de chaque script ; `paar.sh` attend deux bancs ouverts, ports 4822 (22.12.) et 4807 (aujourd'hui) |
| `serveur/pg.config.mjs` | Jouer un essai PGlite (vraie base en mémoire) que la suite normale ne prend pas | copier à la racine en `.pg1226.config.mjs`, `PG="fichier1 fichier2" npx vitest run --config .pg1226.config.mjs`, enlever après |
| `serveur/mess4.mjs` | Mesurer le calcul des Lohnkosten avec un monde grossi | `node mess4.mjs 12` (12 = combien de fois plus grand) |
| `phrases/pruef.mjs`, `korr.mjs`, `klassen.json` | Vérifier des phrases d'entraînement (classe inconnue, doublon) ; construire `KORREKTUR-FONCTIONS-1-1226.tsv` | demandent `saetze.tsv` et `s2.tsv` ou `alt.tsv` (les phrases d'entraînement du bus, `wily-examen/`) dans le même dossier |
