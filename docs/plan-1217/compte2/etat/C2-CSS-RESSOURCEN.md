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
en cours — P1 PRÊT, P2 PRÊT (CONTROLE-OK, COORD2 prévenu) ; P3 @8ccb144d8e7 poussée, voisins UTC VERTS (EXIT 0), Berlin en cours ($S/v-p3-*.json) — 22.12.2026 06:05Z (horloge du conteneur)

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
- P1 FINI : c2/css-ressourcen-p1-1222 @8e7f3cf9618, CONTROLE-OK, ligne PRÊT compte2/PRETS.md, COORD2 prévenu.
  Voisins P1 : UTC 5828/0 ; Berlin 5827/1 (entwurf-1219, vert seul sur branche et h86 : charge).
- P2 : c2/css-ressourcen-p2-1222 @a84df995959 (poussée, empilée sur P1), worktree $S/wt-p2. Captures AN/AUS faites ($S/c-an,
  $S/c-aus : 390 uke-liste 506/1023 → 0 second défilement ; 0 erreur). Voisins UTC : 5835/2 rouges, relancés seuls : ma-heute-josan vert, perf-lauf-worker-1218 rouge AUSSI sur h86 (délai 20 s, préexistant) → 0 nouveau. Berlin en cours. Reste : lot_fini, PRÊT, message.
- P3 : c2/css-ressourcen-p3-1222 @8ccb144d8e7 POUSSÉE (worktree $S/wt-p3). Captures AN 3 modules ($S/m-an, build dist-p3) : 36 cas, 0 erreur ;
  correctif commun : .seg2 au rayon 1.125rem (pastille → ovale sur 2 lignes). Ancien contenu : paquet material (racine
  :is(.mat-mod,.mat-verf)), fiche docs/schalter/css-v2-material-1222.md, fichenIndex, banc Chromium (classe de racine `klasse`,
  contre-épreuve « au moins un rayon d'origine »). Bancs purs 36/36. Build $S/dist-p3 (0 hôte réel). Captures en cours ($S/m-an, $S/m-aus).

## 5. PROCHAINES ÉTAPES
(fait) P2 : voisins → lot_fini → PRÊT → message.
1. P3 : voisins (en cours) → rouges relancés seuls contre h86 ($S/wt-prod) → lot_fini → PRÊT → message → état FINI.
(fait) P2 Unterkunft (css:v2_unterkunft_1222, racine .uk-bereich ; + .uke-liste second défilement, .uke-kopf gris, .kp-h, .num 900).
3. P3 Material (css:v2_material_1222, racine .mat-mod ; + .table-scroll second défilement, .okrow/.warnrow, h4 800).

## 6. RESTE
P1 (fin), P2, P3, relevé écrit docs/plan-1217/compte2/CSS-RESSOURCEN-1222.md.
Signalé (texte, pas CSS) : titres en majuscules dans le source (« ANFRAGEN — FREIGABE », « MATERIAL-POSTFACH »…),
dates « Mo 21.12.26 » (année sur 2 chiffres) dans Material, emoji dans les onglets intérieurs.

## 7. COMMENT REPRENDRE
- `git fetch origin c2/css-ressourcen-p1-1222` (si poussée) sinon repartir de a638160e5ba.
- Build factice : `F=https://bank.supabase.co; env $(env|grep -oE '^VITE_SUPABASE_[A-Z_]+'|sed "s#\$#=$F#") VITE_SUPABASE_URL=$F VITE_SUPABASE_KEY=$F npx vite build --outDir $S/dist-p`
- Relevé : `node scripts/c2-css-ressourcen/releve.mjs --reiter --dist $S/dist-p --cles $S/cles-an.txt [--an css:v2_kraftstoff_1222] --seiten fuel,material,unterkunft --rollen chefin --breiten 390,1280 --tz Europe/Berlin --aus <dir> --json <f>`
  ($S/cles-an.txt = CLES-PROD-1330 « an » ∪ fiches « Empfehlung: an »).
- Banc pur : `TZ=UTC npx vitest run src/lib/__tests__/ressourcen-css-1222.test.jsx`.
