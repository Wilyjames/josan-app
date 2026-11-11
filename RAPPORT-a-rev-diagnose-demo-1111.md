
## FAUTE S-INDEX-18 (bus 20261111T041605Z-M2_s-index-…-j2yt) — corrigée (M1.c-divers2, 11.11)
- DiagnoseView.jsx:429 lisait toute la table divergenz_marken (levées comprises), sans ordre ni limite (Seq Scan mesuré par M2.s-index).
- Correction : `.is("aufgehoben_am", null).order("gesetzt_am", { ascending: true }).limit(200)`. Écart avec la proposition (ordre décroissant) : l'écran montre le nombre de marques ouvertes et la PLUS ANCIENNE (divergenzFuerDiagnose) ; l'ordre décroissant ferait mentir « seit » au-delà de 200 marques. Filtre au serveur = moins de lignes, même résultat affiché. RLS inchangée (select ouvert au compte connecté, migration du 12.09). Aucune migration.
- Bancs : node fautes-js.rouge.mjs 18 (m2/s-index-1111 @c73efe93d0, joué hors arbre) avant 1, après 0 ; src/modules/diagnose/__tests__/s-index-18-divergenz-begrenzt.test.js avant 1 (2/2 rouges), après 0 ; src/modules/diagnose + t11-divergenz-gezielt-aufheben-pglite 0 (186 tests) ; eslint 0.
- POINT D'ARRÊT : faute corrigée et poussée ; suite F22b eslint gemeinsam + anschlaege.

## REPRISE M1.c-divers2 (11.11) — SAUVEGARDE §8, POINT D'ARRÊT
- Fait : fusion (merge) de origin/coord/train-ecrans-5 @ac82d59cc dans la branche, sans conflit ; a/mod-diagnose-demo-1111 y était déjà contenue. 0 commit derrière le train.
- Bancs rejoués après fusion (codes nus) : 38 fichiers / 314 tests : 0 ; eslint demo+diagnose : 0.
- Migrations : aucune neuve.
- RENDU à A : PAS ENCORE ENVOYÉ (wagon vert, prêt à rendre : tête de cette branche, merge-tree propre avant fusion).
- Fautes reçues non traitées : FAUTE S-INDEX-18 diagnose/DiagnoseView.jsx:429 divergenz_marken sans limite (bus 20261111T041605Z-M2_s-index-…-j2yt) : non traitée, non acquittée. src/diagnose (hors modules) attribué à ce poste par M1 (03:55Z) : revue non commencée.
- POINT D'ARRÊT : arrêté sur ordre de sauvegarde (PROTOCOLE §8). Suite : (1) RENDU de ce wagon à A ; (2) fautes ci-dessus ; (3) revue en profondeur du module (non commencée : fonction, serveur, lenteur, collisions, CSS 390/820/1440).

## FAUTE V-12, V-16 demo (bus 20261111T090102Z-M1_r17b-…-j7x4, Vidéo MA) — corrigée (M1.c-divers2, 11.11)
- V-16 : maB3Palette.js sème le fichier `file:foto-ablage-lkw7` (SVG fictif « LKW 7 · Ladefläche hinten · Demo », forme de material/repository.js demo-mat-rueckgabe-foto) avant la Übergabe « Absperrbake · 6 ». Restent sans fichier : les photos des Rückgaben déjà DÉCIDÉES (foto-gitter8, foto-<n>) — historique, hors V-16, non touchées.
- V-12 (ma part) : paire de repli WELT_START/WELT_BAU → « Depotweg 2, 76131 Karlsruhe » / « Hafenstraße 3, 67059 Ludwigshafen » (exactes, fictives ; adresseGenau n°76) ; exportées pour le banc. Le monde réel passe par weltPaare(plan) : la matrice suit d'elle-même le plan quand M1.c-ma2 sème les mêmes chaînes (proposées sur le bus). Choix (par analogie avec DEMO_START « Lindenallee 8, 67346 Speyer ») : rue + numéro + PLZ + ville.
- Banc src/modules/demo/__tests__/video-v12-v16-palette-saat.test.js : avant 1 (2/2 rouges : fichier null ; adresse refusée), après 0. src/modules/demo + src/modules/maB3 + ma-design heute-wartet-auf-saat / frei-semis-ausrichtung : 0 (295). eslint 0.
