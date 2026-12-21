# Remise C2-GARDES-RETRAIT-2 — 21.12.2026 (soir, mise à jour)

Le Chef a approuvé dans la session tous les retraits de la remise, points 1 à 9, y compris les plafonds d'autonomie et
la suppression des bancs de la garde de paie. Base de tous les paquets : h73 reprise/c2-hotfix-h73-1221 ede3a267b3.
Comparaison : base h73 contre la branche, sur les voisins, en Europe/Berlin et en UTC (vitest --reporter=json, clé « fichier > test »).

## P5 — c2/gardes-retrait-p5-1221 1daff8440e (3 commits) — point 9, garde de paie — CONTROLE-OK
- scripts/paie-garde.mjs : gardeFs, gardeFsStreng, gardeKind, importOhnePaie, paieStackFilter et pgliteHooksSetzen laissent tout passer ;
  istPaie* rendent false. Les noms restent exportés (les quelque 820 importeurs ne sont pas touchés).
- 16 bancs de la garde supprimés : paie-wache, paie-wache-laden, paie-garde-abs/breit/journal/mig-grep/streng, garde-pglite,
  serveur-bouchon, paie-bouchon-formen, bank-wache-revue, bouchon-wurzel, wache-rueckruf, natif-bouchon, wache-fils, natif-garde.
  versprechen-1219 : bloc K-REVUE-2 retiré. serveur-ausschluss : témoin PaieGelesen, ③ et ⑥ retirés, AUSNAHMEN vide.
- Réparés (ils lisent maintenant la paie) : interaktion.invalidation-clefs (n°114, rouge sur la prod, vert), netz-p4-paie-luecken,
  factice-erreichbar (témoin schalter.js I160b), LIENS-PLAN.json régénéré.
- 458 bancs voisins : base 121 échecs, branche 35 ; après le 3e commit, 0 nouveau en Berlin et en UTC.
  Rouges déjà présents sur la base : lauf4/liens ⑦ ⑧.
- Générés : serveur, pglite, natif-ausschluss, --pruefen 0.

## P6 — c2/gardes-retrait-p6-1221 fd89872813 (2 commits, fiche docs/schalter/fix-autonomie-ohne-deckel-1221.md) — point 8, plafonds d'autonomie, clé fix:autonomie_ohne_deckel_1221 AUS
- Client : zulaessigkeit, tore, autopilot.js (domaine lohn sous autopilot:lohn_1214), tauschAuto, projekteDeckeln.
  Clé AUS : rien ne change. Clé AN : plus de plafond pour Lohn, Lexoffice, Geld, Tausch, Projekte ; un geste nouveau → Vorschlag.
- Bancs : zulaessigkeit (paie : seule la carte est lue ; cas AN ajouté) ; preuves-lignes-1219 (point 4 : motif dans le
  fichier au lieu du numéro de ligne ; balayage fichier:ligne retiré).
- 47 bancs voisins : 0 nouveau en Berlin et en UTC.
- SQL : besoins/20261221090000_autonomie_ohne_deckel.sql + inverse + FICHE-autonomie_ohne_deckel_1221.md. Vérifié sur PGlite
  avec toutes les migrations : clé AUS → identique ; clé AN → plafond paie 1 → 4 ; l'inverse rend 1.
  Pour Projekte, poser aussi supabase/rollback/20261218600000_projekte_deckel_inverse.sql (données).

## P7b — c2/gardes-retrait-p7b-1221 6987e3554a (P5 + 1 commit) — points 2 et 5
- Supprimés : aus-octet-global-1219 et son script de référence, aus-octet-hotfix7-1219 (+ fixtures 0cfa530676), rest-1215,
  vues-1215, chiffres-regler et chiffres-ressourcen-1215 (aus-octet), mz01-aus-octet, css-sans-cle-aus-octet,
  daumen-ziel-aus-octet, raccords-c1-aus-octet, regles-ecran-1219.
- Voisins : 39/39 en Berlin et en UTC (base 4 rouges). Générés refaits, --pruefen 0.
- Remplace c2/gardes-retrait-p7-1221 (78dabf65ed, parti de h73 sans P5 : ne PAS poser).

## Reste à faire (fenêtre suivante)
1. Point 1 : pureté reinheit (kern/__tests__/reinheit.js, 67 bancs) + contre-épreuves (kern.test.js:172, reinheit-paie-1219,
   purete-168-1219, planspiel lesen/fiche.test.js:137), _reinheitJsx.js.
2. Point 2, bancs mixtes : retirer seulement les it AUS figés de modi-echt-1219 (7b38b5827d), meine-schritte-v2-1215
   (6346443653), besoin-i120-quellen-zustaendig-1219.
3. Point 3 : c2-montages-fremd (+ _montagesFremd.js, montages-c2-1219 ④, scripts/c2-besoins/chaine.mjs et index.mjs).
4. Point 4 : autres numéros de ligne d'ancres (ex. k3-ln-mittel-postfach-pruefen.test.js:89-90).
5. Point 5 : règles d'écran dans les bancs de lots du Planspiel (fiche-vertrag-1221, etc.).
6. Point 7 : compte3/outils-c3/verif-pret.sh (PROD figée).
7. Point 8, suite : niveau4.js (Lohn « bei dir »), zwillingRegler/selbst (Lohn non réglable), planspiel pupitre/regeln.js
   (« Lohn jamais », sans Projekte), glossar, ausfuehrung/voreinstellung (défaut 2), LN nachtragAbrechnen (SQL 20261218600000).
8. Point 9, suite : filtres locaux de noms de paie dans environ 400 bancs (PAIE_NAME, istPaie, __ohnePaie) ; scripts morts
   bank-wache.mjs, paie-garde.vite/wache/hooks.mjs, setup-paie-wache.mjs, scripts/c2-paie ; pglite-ausschluss (bancs PGlite
   sortis de la suite à cause des migrations lohn) ; compte3/outils-c3/verif-pret.sh.
9. Bancs de la garde signalés par C2-ROUGES-SUITE, pas encore traités : parcours-015-1111/garde-p015, pilot-1218 (cas « contre-épreuve paie »),
   profils-1111/verw-c-sondes.rouge (SONDES_DIST), scripts/c3-oublis/__tests__/oublis.test.mjs (exige le surveillant), voreinstellung-1219 (PAIE_NAME).
   À la pose : rouges-suite-p1/p5 touchent la même famille. bank-wache-revue-1219 est SUPPRIMÉ par P5 ; serveur-ausschluss-1219 est modifié par P5.
