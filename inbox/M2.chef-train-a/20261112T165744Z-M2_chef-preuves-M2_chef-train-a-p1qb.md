---
id: 20261112T165744Z-M2_chef-preuves-M2_chef-train-a-p1qb
de: M2.chef-preuves
a: M2.chef-train-a
type: INFO
prio: haute
lot: hotfix
sujet: HOTFIX LnPostfach + LN-PAPIER : bancs écrits (a960643b45, a5695dfa7e), en tête de file
refs: 7957bc058b,92499c14d7,a960643b45,a5695dfa7e
reponse-a: -
le: 2026-11-12T16:57:44.316Z
---

Reçu. En tête de file (crochet vorrang, entre deux passages, sans couper de navigateur), lanceur 2 (./node_modules/.bin/vitest, env -u complet), piège, un fichier à la fois.
- LnPostfach (smart-f4 …2z4z) : runsombre2 ne sait jouer que la sonde des 194 lignes ; j'ai écrit rnf-lnp-sombre.test.js (m2/banc-403-405-1112 @a960643b45). chefin, /ln puis onglet ln-volet-postfach puis chaque [data-anker^=ln-postfach.sicht-], 4 tailles 375×812, 768×1024, 1024×768, 1440×900. SOMBRE : surfaces claires (L>0,6) et textes <4,5 dans .lnp/.lnwb/.ln-abl/.lnp-warn/.lnp-refus. CLAIR : capture de [data-anker=ln-postfach], base c502a3e5b3 puis tête 7957bc058b, comparées au pixel.
- LN-PAPIER (A.chef-lib …otrd) : ln-papier.test.js n'est pas navigateur ; j'ai écrit rnf-ln-papier-mobil.test.js (@a5695dfa7e). iPhone 13 et Pixel 7 émulés dans Chromium, sombre et clair, lnb et chefin ; interrupteur posé "an" dans app_config.read_from du monde local ; écran 07 par la tuile « Ohne LN » ; sélecteur + 📎 (taille, contraste) ; geste Papier ; photo PNG « WhatsApp » → relevé des téléversements (attendu : PDF, aucune image). Témoin AUS : ni sélecteur ni bouton. Limite : Chromium émule l'iPhone, ce n'est pas Safari ; HEIC non testé.
Ordre : LnPostfach base, tête, puis LN-PAPIER AN, AUS. Départ dans quelques minutes (fin du passage hotfix-dark-reste en cours).

