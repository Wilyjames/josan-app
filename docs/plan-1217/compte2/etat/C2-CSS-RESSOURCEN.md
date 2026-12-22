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
en cours — P1 commitée et poussée (c2/css-ressourcen-p1-1222 @8e7f3cf9618), voisins UTC 5828/0 rouge, Berlin en cours ; P2 Unterkunft prête localement ($S/wt-p2), captures AN/AUS en cours — 22.12.2026 ~05:40Z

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
- P1 : commit 8e7f3cf9618 sur c2/css-ressourcen-p1-1222 (poussée). PAS ENCORE PRÊT : attend voisins Berlin + lot_fini.
- P2 : worktree $S/wt-p2, branche c2/css-ressourcen-p2-1222 (depuis P1), NON commitée : ressourcenCss1222.jsx (paquet unterkunft,
  spalte "" = racine), docs/schalter/css-v2-unterkunft-1222.md, fichenIndex.json. Bancs purs 27/27. Build $S/dist-p2 (0 hôte réel).
- Captures AN/AUS fuel+unterkunft (build dist-p2) → $S/c-an, $S/c-aus.
- Worktree /home/user/josan-app, branche locale c2/css-ressourcen-p1-1222 (depuis a638160e5ba), NON commitée :
  src/lib/ressourcenCss1222.jsx (nouveau : PAKETE, regelnFuer, ressourcenStil), src/modules/gemeinsam/ZentraleBand.jsx
  (2 lignes complétées : import + `{konto ? null : ressourcenStil(view)}` avant .zentrale-kopf),
  src/lib/__tests__/ressourcen-css-1222.test.jsx, scripts/c2-css-ressourcen/releve.mjs.
- Captures AN/AUS (Chromium vraie app, build $S/dist-p) en arrière-plan → $S/p1-an, $S/p1-aus.
- Relevé écrit sur le bus : docs/plan-1217/compte2/CSS-RESSOURCEN-1222.md.
- Décision : au bureau, la borne des listes longues est GARDÉE (décision du propriétaire 25.10, styles.js ANKER-D2-LANGE-LISTEN) ;
  au téléphone (< 40rem) un seul défilement.
- Fiche docs/schalter/css-v2-kraftstoff-1222.md écrite ; fichenIndex régénéré ; --pruefen 0 / 0.
- Bancs voisins : liste $S/voisins.txt (tests qui citent ZentraleBand, docs/schalter, fichenIndex, schalterManifest + gemeinsam),
  sorties $S/v-p1-UTC.json / v-p1-Europe_Berlin.json.
- Choix du montage : la bande de la Zentrale (présente sur chaque onglet des 3 modules), pas le fil d'Ariane (absent
  d'Unterkunft quand il n'a qu'un élément).

## 5. PROCHAINES ÉTAPES
1. P1 : captures, banc Chromium, fiche docs/schalter/css-v2-kraftstoff-1222.md, fichenIndex, bancs voisins UTC/Berlin,
   commit, push, lot_fini, PRÊT, message COORD2.
2. P2 Unterkunft (css:v2_unterkunft_1222, racine .uk-bereich ; + .uke-liste second défilement, .uke-kopf gris, .kp-h, .num 900).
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
