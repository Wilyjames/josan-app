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
MISSIONS 2 ET 3 LIVRÉES — PRÊTS : P4b @65889f6fc74, P5 @5f911b36a20, P6c @e01a8cefd0c, P7b @e6142b04ce9, P8 @a9c0c70b5c6 (mission 3, base h90). En attente d'ordres de COORD2 — 22.12.2026 08:34Z (UTC vrai)

## 1c. MISSION 3 (COORD2, 22.12 07:50Z)
« les 3 points que tu as signalés : titres en MAJUSCULES de l'app MA (Profil : PROFILFOTO, MEINE DATEN…), badge « EINGEREICHT » dans Anträge, « DATENCENTER (3) ». Même règle que P5, sous clé AUS (ou sous ta clé P5 si elle couvre déjà les majuscules), sans toucher App.jsx si possible. Base h90 5f2a75edf24, voisins UTC et Berlin, puis PRÊT. »

## 1b. MISSION 2 (COORD2, 22.12 05:19Z, texte complet)
« bravo, P3 entre dans h90 (h89 a déjà P2) et j'allume les 3 clés. Suite de ta mission, sur base h88 dbfa2a166c :
(1) dates « Mo 21.12.26 » dans Material : année sur 4 chiffres (TT.MM.JJJJ, règle de la maison), dans tous les écrans où tu la trouves ;
(2) titres en MAJUSCULES dans le texte des modules : style V2 ;
(3) emoji dans les onglets intérieurs : à retirer, style V2 ;
(4) app MA : même revue de style V2, écran par écran.
Un paquet par point, clé AUS et preuves comme avant. État toutes les 10 min. »
Base : h88 dbfa2a166c2 (origin/reprise/c2-hotfix-h88-1221). Branches prévues : c2/css-ressourcen-p4-1222 (dates), p5 (majuscules),
p6 (emoji), p7… (app MA).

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
- P4 PRÊT (06:08Z) : c2/css-ressourcen-p4-1222 @48ba0b1b6b3, clé fix:datum_jjjj_1222 ; voisins 431 fichiers : seuls rouges = ceux de h88.
- P5 c2/css-ressourcen-p5-1222 @5f911b36a20 (css:v2_titel_normal_1222, 65 titres) et P6 c2/css-ressourcen-p6-1222 @207bd4e4836
  (css:v2_reiter_ohne_emoji_1222, 27 onglets) : poussées, captures faites ($S/t5, $S/t6, $S/t0) ; voisins en arrière-plan
  ($S/chain56.sh → $S/v-p5-*.json, $S/v-p6-*.json).
- P7 (worktree $S/wt-p7, base h88, poussée @db58f4d4fda) : clé css:v2_ma_karten_1222, src/lib/maKarten1222.jsx (titres de carte .mx-sec-h
  alignés sur le contenu, Team « Abteilungen » au bord de carte, salut sans césure auto), montage dans App.jsx div.maapp ;
  banc 9/9 ; sonde AN 8 écrans MA 390 : 0 erreur, 0 défilement horizontal.

## 5. PROCHAINES ÉTAPES
1. Attendre COORD2. Signalés, non faits : « PRÜFUNG » (Datencenter) en majuscules ; rouge préexistant sur h90 : tafel-quellen-frische-1219 ⑤ (woche.js).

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

## Mission 4 et 5 (22.12 ~10:30Z)
- R1 PRÊT : c2/css-v2-revue-1222 @42894ace368 (css:v2_lesbar_1222).
- R2 poussé, bancs voisins à faire : c2/css-v2-titres-1222 @9f524114c68 (css:v2_ueberschriften_1222, empilé sur R1 + P8).
- Mission 5 (textes de la ville) : c2/planspiel-woerter-1222 @5d5078d40d1 (planspiel:gruppen_namen_1222, base h92), CONTROLE-OK, voisins en cours.

## 23.12. · ligne 25 (direct)
PRÊT c2/direkt-einstieg-h95-1223 @ ae73c97e2a4 — fiche : planspiel-direkt-1223/prets/C2-CSS-RESSOURCEN.md
