# Outils de Z1 (26.12.2026)

Les scripts viennent d'un dossier de travail qui n'existe plus. Avant de s'en servir, copier ce dossier dans un dossier à soi et y remplacer l'ancien chemin :

    grep -rl '/tmp/claude-0/s/687327223214/scratchpad' . | xargs sed -i "s#/tmp/claude-0/s/687327223214/scratchpad#$PWD#g"

Les scripts appellent aussi des arbres git de l'époque (`w15`, `w16`, `w22`, `w27`, `w28`) : les remplacer par son propre arbre. `z1spiel.mjs` se copie dans `scripts/wily-fehlt-1225/` ; il importe `scripts/planspiel-abnahme-1222/bank.mjs`.

- `schalter-1225.tsv` : carte des clés du 25.12., pour le banc. Plus neuve : `docs/plan-1217/compte4/reprise-1224/PROD-CLES-1226-1105.tsv`.
- `bus.sh` : remplacer `<lignes d attribution>` par ses propres lignes de fin de commit.
- `phrases/` attend `klassen.json` et les anciennes phrases de `scripts/wily-trainiert-1225/`.
- `banc-serveur/` : requêtes jetables gardées telles quelles ; les données sont inventées. Principaux fichiers : `q.sh`, `saat.sql`, `stunde.mjs`, `echt.mjs`, `aufnahme.mjs`.
- `test-en-ligne/` : le mot de passe des comptes d'essai vient de la variable `JOSAN_V10_KAMPAGNE_PASSWORT`. Il n'est écrit nulle part ici.

Aucune clé, aucun jeton, aucun vrai nom dans ce dossier.
