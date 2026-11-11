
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
