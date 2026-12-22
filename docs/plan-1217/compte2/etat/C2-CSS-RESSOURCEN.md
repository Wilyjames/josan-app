# C2-CSS-RESSOURCEN — état (mis à jour et poussé toutes les 10 min)

## 1. Identité
- Nom : C2-CSS-RESSOURCEN, fenêtre fille de COORD2 (session_013TyqLHrk3FbtwnUwvU93ET), compte 2. Ma session : session_013TyqLJCn433xmxD83Lgf1s.
- Mission reçue (texte de COORD2, résumé fidèle) : revoir et aligner le CSS des écrans Kraftstoff et Unterkunft, et des onglets
  Material, Unterkunft et Kraftstoff, sur le style V2 déjà appliqué aux autres pages (même grille, mêmes jetons, cartes,
  typographie, mobile d'abord). Ce qu'ajoute une clé va en bas de page. Chaque paquet derrière une clé `css:<nom>_1222` AUS,
  fiche docs/schalter/<clé>.md avec « Empfehlung: an ». AUS = identique à l'octet. Pas de <select>, pas de px sauf 1px,
  dates TT.MM.JJJJ, « nicht gelesen ». Branches c2/css-ressourcen-pN-1222. Paquet prêt : lot_fini.py → CONTROLE-OK,
  ligne PRÊT dans compte2/PRETS.md, message à COORD2.
- Base de travail : prod h86 = a638160e5ba (reprise/c2-hotfix-h86-1221).

## 2. STATUT
FINI — P1, P2, P3 PRÊT (CONTROLE-OK, lignes PRÊT dans compte2/PRETS.md, COORD2 prévenu). À poser : P3 @8ccb144d8e7 (contient P1+P2) — 22.12.2026 ~05:20Z

## 3. PASSÉ
- Lu EXIGENCES-CHEF-1221.md, 00-COORD2.md, CSS-PAGES-V2-1221.md, REMISE-CSS-V2.md (modèle : src/modules/v2/ansicht/seiten1221.js).

- Build factice $S/dist-prod (FAKE https://bank.supabase.co) de la prod h86 ; liste des clés AN $S/cles-an.txt (CLES-PROD-1330 « an »
  ∪ fiches « Empfehlung: an », 1669 clés).
- Relevé Chromium vraie app (outil scripts/c2-css-ressourcen/releve.mjs, dérivé de scripts/c2-neu-unten/bank.mjs ; non commité) :
  racines `.rf-kraft[data-anker=fuel]`, `.uk-bereich`, `.mat-mod[data-anker=material]`. Écarts V2 : cartes `.sec` (20px, en-tête
  `.sec-h` séparé), `.lnp-gruppe` (rayon 10px, bord gauche 3px), barres internes `.seg2` (rayon 10px, emoji), boîtes `.hint`/`.empty`
  pointillées de rayons divers, titres en majuscules (TEXTE source : « ANFRAGEN — FREIGABE », non corrigeable en CSS), écarts
  12/14px, Unterkunft : liste `.uke-liste` avec 2e défilement (540/853), en-tête `.uke-kopf` sur fond gris, chiffres 900.
- Décision : « écrans » et « onglets » = les modules de bureau Kraftstoff, Unterkunft, Material et leurs onglets (barre sombre).
  L'app MA (Tank, Unterkunft MA) a son propre design premium : hors paquet, signalé.

## 4. EN CE MOMENT
Rien ne tourne. Aucun fichier non commité dans les branches de lot. (Note : les heures « 06:xxZ » plus haut étaient l'heure
locale du conteneur, Berlin ; en UTC, retrancher 1 h.)

## 5. PROCHAINES ÉTAPES
- Attendre la pose par COORD2 (P3 suffit) et l'allumage des 3 clés ; sur demande, captures prod AN/AUS.

## 6. RESTE (signalé, hors CSS, non fait)
- Titres en MAJUSCULES écrits dans le texte des modules (« ANFRAGEN — FREIGABE », « MATERIAL-POSTFACH », « GEMELDETE PROBLEME »…).
- Material · Planung : dates « Mo 21.12.26 » (année sur 2 chiffres, la règle veut TT.MM.JJJJ).
- Emoji dans les barres d'onglets intérieures.
- App MA (Tank, Unterkunft MA) : design premium propre, non traité.
- Rouge préexistant vu sur h86 : src/modules/v2/anschluss/__tests__/perf-lauf-worker-1218.test.js (« gross … », délai 20 s).

## PASSÉ (résumé des lots)
| Paquet | Branche @ sha | Clé | Contenu |
|---|---|---|---|
| P1 | c2/css-ressourcen-p1-1222 @8e7f3cf9618 | css:v2_kraftstoff_1222 | Kraftstoff, 5 onglets |
| P2 | c2/css-ressourcen-p2-1222 @a84df995959 | css:v2_unterkunft_1222 | Unterkunft, 4 onglets ; tél. sans 2e défilement |
| P3 | c2/css-ressourcen-p3-1222 @8ccb144d8e7 | css:v2_material_1222 | Material, 6 onglets ; .seg2 au rayon de carte |
Code : src/lib/ressourcenCss1222.jsx (PAKETE, regelnFuer, ressourcenStil), montage ZentraleBand.jsx (2 lignes complétées).
Bancs : src/lib/__tests__/ressourcen-css-1222.test.jsx, ressourcen-css-1222-chromium.test.js ; outil scripts/c2-css-ressourcen/releve.mjs.

## 7. COMMENT REPRENDRE
- `git fetch origin c2/css-ressourcen-p1-1222` (si poussée) sinon repartir de a638160e5ba.
- Build factice : `F=https://bank.supabase.co; env $(env|grep -oE '^VITE_SUPABASE_[A-Z_]+'|sed "s#\$#=$F#") VITE_SUPABASE_URL=$F VITE_SUPABASE_KEY=$F npx vite build --outDir $S/dist-p`
- Relevé : `node scripts/c2-css-ressourcen/releve.mjs --reiter --dist $S/dist-p --cles $S/cles-an.txt [--an css:v2_kraftstoff_1222] --seiten fuel,material,unterkunft --rollen chefin --breiten 390,1280 --tz Europe/Berlin --aus <dir> --json <f>`
  ($S/cles-an.txt = CLES-PROD-1330 « an » ∪ fiches « Empfehlung: an »).
- Banc pur : `TZ=UTC npx vitest run src/lib/__tests__/ressourcen-css-1222.test.jsx`.
