# LOT C — rapport d'avancement (branche a/lot-c-sid-1111)

## DELTA (11.11 ~16:45Z) — fusion de la prod @c600df34a1 (express 31o), ordre de M2
- 087614932c : merge de origin/coord/train-ecrans-5 @c600df34a1. App.jsx : 7 conflits, part de la prod puis correction du lot rejouée (remplacements, 22520 lignes) : setLohn rend le verdict ; `openAEnt` (P015-F3) posé à côté de `sonstigeOffen` (prod) ; `berlinDatum` (C3) et `msgA` à clef dérivée (P095-F2) gardés ; porte `abwesenheitTor.entscheiden` avec `vorher` (P025-F7, prod) + try/catch (P015-F1) ; boîte krank = prod ; `saveInfo` = prod (P060-F4/F5) + contrôle 6–15 chiffres (P070-08). WORTLAUT (version prod) et echtzeitKarte régénérés.
- merge-tree propre ; vite build 0 (133) ; vergleich 0 ; styles.js 21440 ; roles.js 1901 ; eslint App.jsx : 0 erreur.
- Rejeu seul (163 fichiers : rouges précédents + bancs des lignes résolues), tête 087614932c vs prod c600df34a1 : tête 73 rouges, prod 55. ARRÊT (ordre M2) : rouges NEUFS dus à la résolution d'App.jsx, tous des bancs qui exécutent ou épinglent les lignes d'App.jsx :
  - u-app1-1111 (prod) : p025-f7-pr-gf-c-15-vorher (cherche « const tor=await abwesenheitTor.entscheiden( » ; ma ligne garde le try/catch P015-F1 : « let tor;try{tor=await… »), p055-f1-vorschuss-gezaehlt (`antragEntscheidetWirklich` absent du jeu de noms du banc, à cause d'`openAEnt` rejoué sur la ligne de sonstigeOffen), p060-f4-f5-mein-konto (`normTel` absent du jeu de noms, à cause du contrôle 6–15 chiffres rejoué).
  - lot-c-app-1111 (lot C) : p015-antraege-entscheiden (cherche l'ancienne ligne entscheiden), p050-f1 (`stableJson` de la prod absent du jeu de noms), p095-f3 (verdict), p060-f4-konto-toast (syntaxe du bloc extrait) — bancs du lot C écrits pour les anciennes lignes, que la prod a remplacées.
  - p019-f6-unbekannte-adresse : refus « zugriff_verweigert » attendu, à examiner.
  DÉCISION M2 (a) appliquée (fa18662126 et suivant) : lignes de la prod reprises telles quelles — entscheiden, sonstigeOffen, saveInfo, gesendet (13024), message de refus (3 l.), date du refus (13362) ; `antraegeEntscheidbar:openAEnt` retiré de la Lage ; imports devenus inutiles retirés. App.jsx 22520. Bancs u-app1 de la prod : 13/13 verts.
  Rejeux abandonnés, faute par faute :
  | faute | la prod corrige ? | banc |
  |---|---|---|
  | P060-F4 / 050-F1 | oui (saveInfo de la prod) | p050-f1, parcours-060 p060-f4 : visent la prod, verts |
  | P070-08 (3 chiffres) | NON | p070-08-telefon-ziffern.rouge → FAUTE A.u-app1 |
  | P015-F1 (refus de la porte dit) | NON | p015-f1-p095-f2-entscheiden.rouge → FAUTE |
  | P095-F2 (message de refus, clef dérivée) | NON | même banc → FAUTE |
  | P015-F3 (Lage « entscheidbar ») | NON | p015-f3-lage-antraege-entscheidbar.rouge → FAUTE |
  | P077-1 (gesendet sans droit) | NON | p077-1-wa-gesendet-nur-mit-recht.rouge → FAUTE |
  | P095-F3 (genehmigen sans gefahr:false) | NON | p095-f3-genehmigen-ohne-papierkorb.rouge → FAUTE |
  | P019-F6 | oui (ligne `go` = prod) | p019-f6 : texte du témoin = prod, vert |
  FAUTE envoyée : 20261111T170457Z-M1_lot-c-A_u-app1-siku (copies A.chef-train …7r8r, M2 …qpak).
  Anciens .rouge (ordre M2 17:05Z) :
  - P025-F7 → bancs d'A u-app1/p025-f7-pr-gf-c-15-vorher (la ligne passe `vorher` et dit `ueberholt`) + parcours-025/p025-zweites-geraet-ueberschreibt-entscheidung (la porte : rien n'est écrit si décidé ailleurs ; qui a VU l'accord peut le retirer) → même comportement : OUI. RETIRÉ. (Écart de conception noté : chez A, « in Prüfung » vu « eingereicht » est aussi refusé ; ce n'est pas la faute.)
  - P025-F4 → u-app1/p055-f1-vorschuss-gezaehlt (Tausch beantragt / genehmigt non inscrit compte, umgesetzt non ; Vorschuss chez qui le décide) → même comportement : OUI pour la pastille. RETIRÉ. La part Lage est P015-F3 (.rouge ci-dessus).
  - P032-4 → u-app1/p032-4-bilanz-ln-abgeleitet couvre la section 07 seulement → même comportement : NON pour la TUILE « ohne LN » (S.oLN). Banc réécrit sur la prod, GARDÉ en .rouge (tuile rouge, section verte) → FAUTE P032-4 (tuile) à A.u-app1.
  Après coup : abwesenheit s25 et s36 portaient encore l'épingle du try/catch P015-F1 du lot → remises au texte de la prod (s25 = prod ; s36 : seule l'épingle entscheiden, celle d'erfassen P015-F2 reste) : 28/28 verts.
  REJEU FINAL (167 fichiers : rouges précédents + bancs des lignes résolues + lot-c-app + u-app1 + parcours-060), tête vs prod c600df34a1 : tête 68, prod 55 (avant les remises s25/s36 : 2 de plus côté tête, verts depuis). Rouges tête seulement : les 6 .rouge des FAUTES (p015-f1-p095-f2, p015-f3, p032-4 tuile, p070-08, p077-1, p095-f3) ; rollen-inventar-wache (App.jsx:9858, FAUTE …7u1s) ; wache1 (107000, lot G) ; lauf4 leser-anker-poser, liens (générés, non pris) ; rev-dispoteam p085 (bandeau team.push, à rev-dispoteam). Rouge neuf du lot : 0.
  Tête finale : voir le dernier commit de la branche ; vite build 0 (133) ; vergleich 0 ; merge-tree propre sur c600df34a1 ; eslint App.jsx + bancs du lot : 0 erreur.
  Ancienne question à M2 : (a) prendre les lignes de la prod TELLES QUELLES (entscheiden, sonstigeOffen, saveInfo) en abandonnant les rejeux P015-F1 / openAEnt / P070-08, et adapter les bancs lot-c-app-1111 à la prod ; ou (b) garder les rejeux et passer les FAUTES aux bancs u-app1 chez A.

## FIN D'ÉTAPE (11.11 ~16:00Z) — tête dbee836852, base 31g @90577fdbdc — POINT D'ARRÊT
- Base FIXÉE par M2 : origin/coord/train-ecrans-5 @90577fdbdc (express 31g) ; `git merge-tree` propre ; vite build 0 (133 assets) ; db-manifest vergleich 0 ; App.jsx 22520.
- Lot C ne porte AUCUNE migration à lui ; il contient 107000 (lot G) et 208000 (rev-chat) → à fondre APRÈS lot G et rev-chat, et AVEC m1/c-lohn1-1111 @735d19d661 (part écran de PR-lohn-c-04 : KlaerungTab passe le statut vu en 6e argument).
- Après le banc : 7fb0c2690d — Treffpunkt garde l'épingle du train (`readOnly={!treffpunktDarf(drole)}`, nurLesen par spread) ; `fallVerwerfen` garde sa signature à 5 (le statut vu se lit en 6e argument : le Wächter lauf4 des portes est vert). dbee836852 — p077-2 sans `/* global process */` redondant.
- Banc entier sur d33fcddfee (BANK_TMP neuf, 4 cœurs) : 1/1/1/1/1/1 ; 72 fichiers rouges ; rejoués SEULS : tête 70, prod 90577fdbdc 58. Rouges sur la tête SEULEMENT :
  | banc | cause | à qui |
  |---|---|---|
  | hotfix-flotte treffpunkt-schalter, lauf4 waechter-bank-parameter | mes résolutions | CORRIGÉ 7fb0c2690d (verts) |
  | lot-c-app-1111 p025-f4, p025-f7, p032-4 (.rouge) | patches chez A | A (attendus) |
  | design-0311/lage-real, rechte/rollen-inventar-wache, abwesenheit/audit-0911 | lignes App.jsx du lot C d'avant la règle | A (FAUTES …7u1s) |
  | lib/wache1 | 107000 sans classe | lot G (levé par lot G) |
  | lauf4 leser-anker-poser, liens | fichiers générés | non pris |
  | rev-dispoteam p085-komm-push-hinweis | bandeau `team.push` absent du rendu | rev-dispoteam |
  Tous les autres rouges (58) sont rouges aussi en prod 90577fdbdc.
- eslint : 101 problèmes sur la tête, 104 sur la prod ; aucun neuf après dbee836852.
- klaerung.js (PR-gf-c-09, PR-lohn-c-03, PR-lohn-c-04 part dépôt) : banc `lot-c-lohn-1111` vert ; src/modules/lohn vert (r02 rouge aussi en prod).

### POINT D'ARRÊT
Tout est poussé ; arbre propre. Aucune migration écrite. Interrupteur `lohn_grundlage_ausgleich` : AUS. Plus de re-fusion du train sans ordre de M2 (A fond à l'assemblage). Attendus : VERDICTS de A (hdup, …7u1s).

## REPRISE M2 — 2e étape (11.11, ~11:45Z →) : train 31 en prod, re-fusion — en cours
- b82a31e4f5 : fusion de origin/coord/train-ecrans-5 @05b3aff10f (merge). Conflits : AlleMitarbeiterKanal.jsx (setGelesen du lot M + `stehen` de rev-chat), projekte/repository.js (garde `betrag < 0` du train + `nachtragAnfrage` du lot G), manifeste (train + versions du wagon), WORTLAUT-ABDECKUNG régénéré.
- Le train a EXCLU lot D (104000/104100) et retiré 306000/306100 : la fusion les retire aussi ici. « ausstehend » 104000, 306000, 306100 retirés du manifeste ; `vergleich` 0 (66 acceptés).
- MIGRATIONS : lot C n'en porte AUCUNE à lui. Le diff contre le train porte 107000 (lot G, corrigée chez M1.lot-k @d287ab577d) et 208000 (rev-chat @c4373b28ac) → lot C se fond APRÈS lot G et rev-chat. wache1 rouge ici = rouge hérité de 107000, levé par lot G. w4-reihenfolge : vert après la fusion.
- 4b6df4f8a1 : klaerung.js — PR-gf-c-09, PR-lohn-c-03, PR-lohn-c-04 (banc `src/__tests__/lot-c-lohn-1111/klaerung-entschieden-bleibt.test.js` : train 3 rouges / 5 ; tête 0). `fallVerwerfen(…, erwartet)` : la part écran (KlaerungTab passe le statut vu) reste à son propriétaire. src/modules/lohn + bugs947/l12 : verts (k3-sammelfreigabe vert seul, rouge sous charge).
- 08a2360c98 « lot C : retire les restes de lot-d / rev-ln exclus du 31 » : App.jsx:36 (import ../lib/feldMerge.js, readFromKarte) et :1206 (écouteur FELD_MERGE) → lignes du train ; import rechnungDoppelt (lot G) gardé ; banc f5-feld-merge-anzeige retiré. Aucun reste rev-ln trouvé. Cause du build cassé chez chef-profils.
- 0b10892f97 : fusion du train @eadc4e6a19 (express 31d) ; WORTLAUT-ABDECKUNG régénéré ; merge-tree propre, vite build 0 (133), vergleich 0, App.jsx 22520.
- RENDU à A 20261111T131352Z-M1_lot-c-A-egxu (remplace 226c0826b2 et 633035304a). chef-profils prévenu (remesure PR-lohn-c-04).
- 4385faff4c : fusion du train 32a @3ec56f5625 (en prod). Conflits storage.js et supabase.js entre lot G (porté ici) et le train : les deux côtés gardés (lot G : eintrag eg, sensibleKonflikte, meinsGilt/serverGilt, ausstandServerBehalten, gelesenSitzung, schreib_ohne_lesen ; train : nachPruefungGrund, NACH_PRUEFUNGEN, schluesselPraefix) ; manifeste = train + 107000, 208000 ; echtzeitKarte et WORTLAUT régénérés. vergleich 0 ; vite build 0 (133) ; App.jsx 22520. lot-g-1111 + lot-c-sid-1111 + src/lib/__tests__ : 4 rouges, dont 3 rouges aussi en prod 3ec56f5625 (n339, verwaltung-persistenz, wortlaut-477) et wache1 = 107000 (lot G).
- d33fcddfee : fusion du train express 31g @90577fdbdc (BASE FIXÉE par M2 : plus de re-fusion sans ordre). Conflit App.jsx Treffpunkt : readOnly={nurLesen||!treffpunktDarf(drole)} + title du train. vergleich 0 ; build 0 (133) ; App.jsx 22520.
- Banc entier sur d33fcddfee (BANK_TMP neuf, 4 cœurs) : tranche 1 → 1 (10 fichiers rouges, à rejouer seuls contre la prod 90577fdbdc) ; tranches 2–6 → 1 (codes 1/1/1/1/1/1 ; 72 fichiers rouges en tout, sous charge 4 cœurs) ; rejeu seul tête puis prod 90577fdbdc : en cours. (Le banc sur 4385faff4c a été arrêté à l'arrivée du 31g.) Les bancs sur 0b10892f97 (1/1/0 pour les tranches 1–3) ont été arrêtés à l'arrivée du 32a.
- (ancien) Banc entier relancé sur 0b10892f97 (BANK_TMP neuf, 4 cœurs) : tranche 1 → 1 (rouges : p025-f4/f7 .rouge attendus, tl-antraege-schirm rouge aussi en prod) ; tranche 2 → 1 (rouge : lauf4/leser-anker-poser, artefact généré) ; tranche 3 → 0 ; tranches 4–6 en cours. Complément à A 20261111T133453Z-M1_lot-c-A-p2h5 : à fondre AVEC m1/c-lohn1-1111 @735d19d661. Le banc précédent (sur b82a31e4f5) arrêté après les tranches 1–3 (1/1/1).
- (ancien) Banc entier sur b82a31e4f5 (BANK_TMP neuf, 3 cœurs) : tranches 1 / 2 / 3 → 1 / 1 / 1 ; tranches 4–6 en cours. Train avancé à eadc4e6a19 (seul conflit : WORTLAUT-ABDECKUNG, généré) : re-fusion après le banc. Part écran KlaerungTab.jsx:517 envoyée en FAUTE à M1.c-lohn1 (20261111T125708Z-M1_lot-c-M1_c-lohn1-2lh7). Rouges à rejouer seuls contre la prod (express 31d @eadc4e6a19) à la fin.

## REPRISE M2 (11.11, ~10:05Z → 12:45Z) — POINT D'ARRÊT en fin de section
### Fait
- 6262bd56d9 : fusion de origin/coord/train-ecrans-5 @fddbebab1e (merge). Conflits : `src/styles.js` `.wm-zeit` → ligne du train (styles.js identique au train) ; manifeste → côté train + versions en attente du lot (104000, 107000, 208000, 306000, 306100) ; `db-manifest vergleich` → 0 écart (119 acceptés). SchichtDetail : les deux imports gardés. App.jsx 22520 · roles.js 1901 · styles.js 21440. Lot C n'a rien écrit dans App.jsx, styles, lib.
- komm-12 ④ : épingle suivie après rev-dispoteam 10 (0a7da4798d) — vert.
- Banc P060-F4 écrit : `src/__tests__/parcours-060-1111/p060-f4-konto-toast.rouge.test.js` → tête 0 · App.jsx du train 1.
- `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` régénéré (`node scripts/v10/loi/wortlaut-abdeckung.mjs`) → v10.loi vert.
- `_app.js` : deux directives eslint inutiles retirées.

### Bancs joués (codes nus) — tête de cette section
- Tranches 1–3 (avant) : 1/1/1 ; leurs 12 rouges rejoués seuls → 9 verts ; komm-12 corrigé ; restent tl-antraege-schirm (rouge AUSSI en prod → pas à moi) et lauf4/leser-anker-poser ⑬ (artefact lauf4 généré, non pris).
- Tranches 4 / 5 / 6 (`--shard=i/6 --maxWorkers=4`) : 1 / 1 / 1. Rouges rejoués seuls, tête vs prod fddbebab1e (prod : seul rollen-inventar-wache rouge, pour koordination/logic.js:1575) :
  | banc | tête | cause | à qui |
  |---|---|---|---|
  | audit-knopf-ohne-grund | rouge | App.jsx:15291 (5f85edb699), :19303 (9a26aa6b33) sans `title` | A (App.jsx) |
  | design-0311/lage-real ⑤ | rouge | `<LageSchirm` : `erledigen={dispoErledigen(…)}` attendu | A (App.jsx) |
  | abwesenheit/audit-0911 ② | rouge | ligne `const tor=await abwesenheitTor.entscheiden(` absente/changée | A (App.jsx) |
  | rechte/rollen-inventar-wache | rouge (prod aussi) | en plus ici : App.jsx:9858 `drole!=="material"` (d63e61ac0c, P081-1) | A (App.jsx) |
  | lib/wache1-jede-tabelle | rouge | tables sans classe : 104000 (lot D : kv_feld_merge_*), 107000 (lot G : nummern_*) | lots D et G (migrations non réécrites ici) |
  | w4/w4-reihenfolge-31-32 | rouge | `koerper:app_state_ln_ma_inhalt_garde()` diffère selon l'ordre (306000/306100) | propriétaire de 306000 (P002-4, ln) |
  | lauf4/kontrollen ①, liens ⑦⑧⑨, heritage ⑤ | rouge | fichiers générés du lauf4 / ligne d'héritage rev-ln n15 | non pris (règle) |
  | v10.loi ③c | vert après régénération | — | — |
  | mod-rev-ma-design p002-ist-formular, droits-fuites b1-kosten-perf | verts seuls | charge (4 cœurs) | — |
  | lot-c-app-1111 p032-4 .rouge | rouge ATTENDU | patch chez A | A |
- eslint : 1 sur la tête (216 problèmes) comme sur la prod (228) ; aucun problème neuf face à la prod après retrait des deux directives.
- `npm run build` → 0, 133 assets (≤ 140). `db-manifest vergleich` → 0.
- Bancs .rouge en attente, joués sur la tête (copiés le temps du jeu, non commités) : P022-3 → 0 ; P023-F1 → 0 ; P025-F6 → 0 ; P021-F2 cockpit-zahlen → 1, MAIS rouge aussi sur la prod pour la même raison (son build de banc : « assets/ hat 273 Dateien > MAX_ASSETS 140 ») → banc à réparer chez parcours-021 ; P028-1 → 1 (2/4, attend la part lib) ; p083-1 → 1 (3/4, attend a/l-p083) ; P060-F4 → 0.
- Bancs u-app1 (P094-02, P098-2/3, P099-04 : p075-2-p035-1-p094-02, p056-lohnabrechnungen, p059-p099-04-eingaben) : sur a/u-app1-1111 @2d45e51239 → 0 (31 tests) ; contre l'App.jsx du lot C → 1 (lignes chez A, normal).
- Trois .rouge lot-c-app-1111 (P025-F4, P025-F7, P032-4) : rouges sur la tête, comme prévu (patches chez A).

### Reçu, non traité
- src/modules/lohn/klaerung.js (gelé Lot C) : PR-gf-c-09 (:524/:598), PR-lohn-c-04 MAJEUR (:702), PR-lohn-c-03 (:593), de M1.c-lohn1 — paie, à faire avec banc au prochain passage si M2 le confirme.

### POINT D'ARRÊT
Tout est poussé ; arbre propre. Migrations écrites : aucune. Interrupteur `lohn_grundlage_ausgleich` : AUS. Suite : (1) VERDICT de A sur hdup (P025-F7, P032-4, P025-F4) et sur les 4 rouges App.jsx ci-dessus ; (2) klaerung.js si confirmé ; (3) au train 32 : re-fusionner la tête du train si elle a bougé, rejouer les rouges ci-dessus.

## REPRISE (M1.lot-c, 11.11 à partir de 03:43Z) — POINT D'ARRÊT en fin de section
Règle nouvelle : SEUL le compte A écrit dans src/legacy/App.jsx, src/styles.js, src/styles/, src/lib/**. Depuis 13ea8ecf1a, plus aucune ligne de ces fichiers n'est écrite ici ; les lignes d'App.jsx partent en RENDU « FAUTE … » vers A (porteur : A.u-app1, branche a/u-app1-1111, issue de 13ea8ecf1a). a/u-app1-1111 n'est PAS fusionnée ici (ordre du chef : seules les têtes du train se fusionnent).

### Fait
- 37ceba7d0 : fusion de origin/coord/train-ecrans-5 @ac82d59cc9. Un conflit, `supabase/baseline/manifest-abweichungen.json` : côté train + mes cinq versions en attente (104000, 107000, 208000, 306000, 306100). `node scripts/db-manifest.mjs vergleich` → 0 écart (117 acceptés).
- ec52168554 : `SchichtDetail.jsx` — l'import `neueTechnischeId` passe de la ligne 60 à la ligne 72 (même code). Raison : VERDICT de A.file (exclu du train 31 : conflit sur cette ligne avec `berlinZeit` du train 30). `git merge-tree --write-tree HEAD 2a8b95bc09` : restent `src/styles.js` (`.wm-zeit`, à résoudre À LA FUSION par la ligne du train — fichier de A) et le registre du manifeste (union).
- 3e1894c477 : trois bancs `.rouge` (preuves des fautes envoyées à A, voir tableau).
- §7 : le commit 37ceba7d0 porte un nom de modèle dans `Co-Authored-By` (déjà poussé, laissé : pas de force-push). Les commits suivants ne portent que `Claude-Session`.
- Coupure de ~5 h (limite d'usage, 03:57Z → 08:47Z) : les trois préparateurs ont été arrêtés en cours ; leurs fiches écrites ont été relues et rejouées avant envoi.

### Tableau des FAUTES — file du 01:50Z
| Faute | État | Message bus | VERDICT de A |
|---|---|---|---|
| P067-2, P067-3, P057-1, P002-4 (:21081), saveIst | posées par A.u-app1 c82f0b0a41 — non renvoyées | — | — |
| 075-2, P035-1, P094-02, P056-1/3/4/5, P098-2 (part App), P098-3 | posées par A.u-app1 6fd4ad381 — non renvoyées | — | — |
| P059-3, P059-4, P099-04 (part affichage) | posées par A.u-app1 8ea65d97c — non renvoyées | — | — |
| P055-F3, P055-F6, P035-3 / P025-F1 | posées par A.u-app1 0d6154d05 — non renvoyées | — | — |
| F-080-6, P049-F2 | posées par A.u-app1 2d45e5123 — non renvoyées | — | — |
| P025-F7 MAJEUR (:13409) | PATCH PRÊT (1 ligne), banc `p025-f7-zweites-geraet-ueberschreibt-nicht.rouge` : tête 1 · LOTC_APP corrigé 0 · u-app1 1 | 20261111T084953Z-M1_lot-c-A-hdup | en attente |
| P032-4 MAJEUR (:361, :12353, :12360, :12397) | PATCH PRÊT (4 lignes), banc `p032-4-ohne-ln-eine-zahl.rouge` : 1 · 0 · 1 | idem | en attente |
| P025-F4 MAJEUR (:593, :4334) | PATCH PRÊT (2 lignes), banc `p025-f4-tausch-zaehlt-in-antraege.rouge` : 1 · 0 · 1 ; à la pose, `p015-f3-lage-antraege-entscheidbar.test.js` l.16 reçoit `sonstigeOffenN: 0` | idem | en attente |
| P025-F2 (:5216) | COUVERTE par 9ac12b3fd2 (+ d7e0e21db5) ; bancs verts p015-f3…, rev-smart-1111/p095-f6… | idem | — |
| P032-3 (:5726 / :6140) | hors App.jsx d'abord : LnManagementView.jsx:310, :318-319 + lnBereiche.js | 20261111T085029Z-M1_lot-c-M1_r26-use3 (à M1.r26) ; cité à A | en attente |
| P055-F1 / P057-2 | P057-2 COUVERTE par 9ac12b3fd2 ; P055-F1 (Vorschuss) : fermée par le patch P025-F4 (`sonstigeOffenN` compte Tausch ET Vorschuss de qui les décide) | idem hdup | en attente |
| P025-F6 | COUVERTE par d53555c3dc | — | — |
| P028-1 (part App) | COUVERTE par 07ed8e405a (part lib chez A.l-revue-b) | — | — |
| 075-3, 075-4 / F-080-7, P030-1, P036-F1, P053-5, P028-3 | NON préparées ici : annoncées comme prochain pas de A.u-app1 (son POINT D'ARRÊT) ; proposé à A de les préparer s'il le veut | idem hdup | — |
| F1 lot K (:16438) | livrée 7c9b7ca836 derrière `lohn_grundlage_ausgleich` AUS ; banc f1-grundlage-ausgleich-schalter | — | — |

### Bancs joués (codes nus) — tête 37ceba7d0, avant ec52168554
- `npx vitest run src/__tests__ src/lib src/components src/modules --shard=i/6 --maxWorkers=4` : tranche 1 → 1 (9337 tests, 6 rouges) ; tranche 2 → 1 (10135 tests, 2 rouges) ; tranche 3 → 1 (9583 tests, 4 rouges). Trois tranches jouées ensemble sur 4 cœurs : rouges NON encore rejoués seuls, donc non jugés :
  ext21/papierkorb-stufe2-pglite, lauf4/harmonie-auf-akzent, lauf4/konversion-1-7, parcours-015-1111/tl-antraege-schirm, modules/chat/__tests__/komm-12-team-zitate ; lauf4/leser-anker-poser, lauf4/register-spalten, rechte/c15-anon-tuer-zu-pglite (hook 20 s) ; srv-app-state-declencheurs/ausloeser-nur-wenn-noetig-pglite, w4/r34-ma-dokumente-linear-pglite, lib/tutorial/__tests__/tutorial-moteur-monde-chapitres, modules/projekte/__tests__/r35-akte-anlegen-server-pglite.
- Tranches 4–6 : lancées à 08:48Z, INTERROMPUES à 08:52Z par l'ordre de sauvegarde — pas de code.
- Trois bancs `.rouge` : 1 (tête) · 0 (LOTC_APP corrigé) · 1 (App.jsx de u-app1 @2d45e51239). `db-manifest vergleich` → 0.
- eslint, `npm run build` : PAS joués.

### POINT D'ARRÊT (08:52Z, ordre « SAUVEGARDE §8 » du chef-lots de relève)
Tout est poussé ; rien en cours dans l'arbre. Migrations : aucune. Interrupteur `lohn_grundlage_ausgleich` : AUS. À faire par qui reprend, dans l'ordre :
1. Rejouer SEULS les 12 rouges ci-dessus ; jouer les tranches 4–6 (3 par commande) ; rejouer leurs rouges seuls. Rouges dans mes modules → corriger avec banc ; ailleurs → RENDU « FAUTE … » au propriétaire. (A.u-app1 signale sur la base Lot C : lauf4/kontrollen ①, lauf4/liens ⑦⑧⑨ — fichiers générés du lauf4, à ne pas prendre.)
2. `npx eslint .`, `npm run build` (≤ 140 assets), `node scripts/db-manifest.mjs vergleich`.
3. Bancs demandés par les routeurs, à rejouer sur la tête et citer au RENDU (messages bus acquittés) : parcours-021 cockpit-zahlen.rouge (P021-F2), parcours-022 p022-3-nach-plan-zukunft.rouge, parcours-023 f1-kraftstoff-kasten-jede-woche.rouge, parcours-025 p025-ablehnen-iso-datum.rouge (P025-F6), parcours-028 einsatzleitung-assistent-doku-browser.rouge (P028-1, vert seulement avec la part lib), preuves-1111/p083-1 (vert seulement avec a/l-p083) ; ÉCRIRE src/__tests__/parcours-060-1111/p060-f4-konto-toast.rouge.test.js (P060-F4, demandé par M1.r16c) ; bancs de u-app1 pour P094-02 / P098-2 / P098-3 / P099-04 (ils arrivent avec ses lignes).
4. Lire la boîte M1.lot-c : VERDICT de A sur le paquet 20261111T084953Z-M1_lot-c-A-hdup (P025-F7, P032-4, P025-F4) ; réponse de M1.r26 sur P032-3. Reporter dans le tableau.
5. Quand le train bouge (train 30, puis J et L) : `git merge origin/coord/train-ecrans-5` ; conflits attendus : `src/styles.js` `.wm-zeit` → ligne du train ; `manifest-abweichungen.json` → côté train + versions en attente du lot, puis `vergleich` = 0 ; après lot-m : `src/modules/chat/components/AlleMitarbeiterKanal.jsx`. Ne JAMAIS fusionner a/u-app1-1111 ni la candidate. Rejouer, puis RENDU (wagon) au chef et sur le bus avec `git diff --numstat origin/coord/train-ecrans-5 HEAD -- src/legacy/App.jsx src/styles.js src/styles src/lib`.
6. Brouillons non poussés (bancs en double de fautes déjà posées par A.u-app1, fiches P025-F2/P032-3) : scratchpad de cette session seulement, sans valeur à reprendre.

## ARRÊT précédent (ordre relayé, 11.11 ~01:50Z)
- FAIT depuis la passation : P029-3 BLOQUANT **couvert par 477154e540** — son banc navigateur (`src/__tests__/parcours-029-1111/stamm-umbenennen-ohne-recht.test.js`, repris sans .rouge) est VERT sur cette branche. Fusions faites : a/rev-dispoteam-1111 (76320885f4), a/rev-zeitbefund-1111 (c4492d487d), a/rev-ln-1111 (26d9fa1e88) ; manifeste fusionné par union, `db-manifest vergleich` : 0 écart ; `echtzeitKarte.js` régénéré.
- NON VÉRIFIÉ après ces trois fusions : la passe complète des bancs, eslint, build. À faire en premier par qui reprend.
- PAS FAIT (file entière ci-dessous). Prêt mais NON posé (non testé) pour P067-2 / P067-3 / P057-1 :
  - App.jsx:388 ajouter `import { usePostfachUngelesen } from "../modules/dispoteam/komm/postfachZahl.js";` (même ligne) ;
  - App.jsx:4335 `const postUngelesen=usePostfachUngelesen(drole,((dispoIch(props.account?.email,props.dispoProfiles)||{}).id)||(props.account&&props.account.id)||null);` puis `unread` = ancien compte + `postUngelesen` (garder le texte `…!vorStichtag(m.ts)).length;` : épinglé par menue-pastillen-stichtag-0411) ;
  - App.jsx:6139 après `ziel={oeffneZiel}` : `fokusKonvId={chatZiel} onFokusVerbraucht={()=>setChatZiel(null)}`.
- File restante, rien de commencé :
  1. App.jsx:21081 (`lnMaDigitalErlaubt()`, src/modules/ln/maDigital.js) ; `saveIst` (`istRueckfrage`, zeiterfassung.js:744 — l'app demande, ne bloque pas).
  2. MAJEURS : 075-2 (:13146/:13599 « abwesend »), P035-1 (:13637 question avant de rouvrir), P094-02 (:15849/15851/15860 virgule), P098-2 / P056-4 (:13854 type de fichier + lib/files.js), P056-1 / P098-3 (:13880/13926 groupe par maId), P056-3 (double tap Hochladen), P059-3/4 (:14013/14022 négatifs refusés à la saisie), P099-04 (:19021), P032-4 (:12397/12360), P055-F1 / P057-2 (dire si 9ac12b3fd2 couvre).
  3. Mineurs : 075-3 (probablement couvert par 5643109239 — à vérifier avec son banc), 075-4 / F-080-7, F-080-6 (:17774), P049-F2 (:18973), P055-F3 (:13408), P055-F6 (:13505), P035-3 (:13502), P056-5 (:13876), P030-1 (:4986), P036-F1, P053-5 (:5891 prop `wer`), P032-3 (:5726/6140), P028-1 (probablement couvert par 07ed8e405a), P028-3.
  3b. Reçu à 01:20Z (parcours 025, rapport `origin/a/parcours-025-1111:docs/PARCOURS-1111/025.md`), rien de commencé : P025-F7 MAJEUR (:13409), P025-F4 MAJEUR (:4334/:4312), P025-F1 (:13502, même ligne que P035-3), P025-F6 (:13362/:13457), P025-F2 (:5216-5218).
  3c. Bancs joués dans ce dernier segment (codes de sortie) : 81 fichiers (16 épingles + `lot-c-app-1111`) → 0 ; banc navigateur P029-3 → 0 ; `db-manifest vergleich` → 0 (0 écart). Passe complète des 750 bancs : interrompue, pas de code. Migrations écrites par ce lot : aucune.
  4. Puis passe complète, eslint, build (≤ 140 assets), `db-manifest vergleich`. « FINI » n'est PAS atteint.
- Outils : bancs `src/__tests__/lot-c-app-1111/` (`_app.js`) ; preuve rouge `LOTC_APP=<ancienne App.jsx> npx vitest run <banc>`.

Invariants : `src/legacy/App.jsx` 22520 lignes · `src/styles.js` 21440 · `src/lib/roles.js` 1901. Aucune migration écrite. Aucun déploiement.
Bancs des fautes d'App.jsx : `src/__tests__/lot-c-app-1111/` (ils exécutent les vraies lignes d'App.jsx ; `LOTC_APP=<ancienne version>` = preuve rouge).

## 1. Mission d'origine — clé stable `sid`
Livrée (tête d'alors 379f768585) : `src/lib/elementSid.js`, fusion par `sid` dans `lib/storage.js`, modèle `docs/MUSTER-ELEMENT-SID.md`, bancs `src/__tests__/lot-c-sid-1111/`.

## 2. Fautes d'App.jsx relayées — état

| Faute | État |
|---|---|
| F6 (storage.js eslint) | CORRIGÉE 459c750eb4 |
| C1 comptes vidés après relecture ratée | CORRIGÉE edb0579412 + 0492604c1b |
| C2 Stammdaten hors ligne | CORRIGÉE 876a72e0be |
| C3 jour de Berlin | CORRIGÉE 259968a960 |
| C4 mutation en place | REFUSÉE — aucune mutation trouvée (updateWeek copie `d.weeks.slice()`, App.jsx:1525 pousse dans une liste locale) |
| groupe 3 n°1 (ketten H-2) | CORRIGÉE 0926737919 |
| groupe 3 n°2 (ketten H-3) | CORRIGÉE c1ddeae3a5 |
| groupe 3 n°3 (LN `dateien`) | REFUSÉE pour l'instant — préalable hors périmètre, voir §3 |
| groupe 3 n°4 (navigation H1) | CORRIGÉE dcad5b6565 (+635987f8ba) |
| groupe 3 n°5 | CORRIGÉE e2eadb58df |
| groupe 3 n°6 | CORRIGÉE 7cdbc3deb1 |
| groupe 3 n°7 | CORRIGÉE 6e6cd803be |
| groupe 3 n°8 | CORRIGÉE 09bc83c8f8 |
| groupe 3 n°9 (MaC2Antrag retour) | REFUSÉE — hors périmètre, voir §3 |
| groupe 3 n°10 | CORRIGÉE en partie e98709e1e6 + 5ca065a926 : le message se traduit. « Dit deux fois » REFUSÉ : le toast dans la mise à jour est une décision épinglée par 6 bancs. |
| P011-2 / P071-1 | CORRIGÉE d335c6b8e4 |
| P011-3 / P071-4 | CORRIGÉE 5f187e8ae6 (libellé « Leute bestätigt » : à confirmer) |
| P011-4 | CORRIGÉE 7877aa4bcc |
| P011-1 (= P031-F4, P082-2) | CORRIGÉE 76939c4b0e |
| P008-1 (compte) | CORRIGÉE 01475f8811 (+8387ae5d5c) |
| P008-2 (= P001-3) | CORRIGÉE 8e3b613d8a |
| F10a (rev-erfahrung H1) | CORRIGÉE a09e98441c |
| F10b | CORRIGÉE 4ffc49cf3b |
| F10c | CORRIGÉE 019df82165 |
| F10d | CORRIGÉE ae2a592786 (part App ; reste hors périmètre §3) |
| F10e | CORRIGÉE 3cc02a81f6 |
| F10f | REFUSÉE — la mémoire `seit` n'est pas persistée et le non-affichage est délibéré (App.jsx:11607) ; il faut un magasin = décision |
| F10g | CORRIGÉE 8fa5aaafa6 |
| P071-3 | CORRIGÉE 103f4a6a71 (part App ; reste §3) |
| P005-01 (part App) | CORRIGÉE 7620a12836 |
| P005-02 | CORRIGÉE b3190bf470 (+d2a4ee2d95) |
| P007-4 | CORRIGÉE 7d2d9266b9 |
| F1 (lot K, App.jsx:16438 `ausgleichFuer`) | EN COURS — à livrer derrière un interrupteur AUS (DECISIONS-1111) |
| F2 (lot K) | CORRIGÉE 0d40fd1c94 |
| F3 (lot G) | CORRIGÉE c62d0430d7 |
| F4 (lot E) | CORRIGÉE 610fed736c |
| F5 (lot D) | CORRIGÉE a6e93ad66f |

### Relais reçus le 11.11 à partir de 00:17Z

| Faute | État |
|---|---|
| P061-2 / P091-4 / P031-F2 (Uhrzeit impossible, App.jsx:10231) | CORRIGÉE b58cf86fc7 — c'est l'avertissement du champ seulement ; aucune règle de paie touchée (décision n° 8 respectée) |
| P077-1 | CORRIGÉE 083aa148f1 |
| P081-1 | CORRIGÉE d63e61ac0c |
| P020-F10 | CORRIGÉE f05264767b |
| P031-F5 | CORRIGÉE f050b81c67 |
| C5 (zeitbefund H1) | CORRIGÉE d84a0ce070 |
| 050-F2 (= P100-11) | CORRIGÉE 20083c8a36 |
| P031-F6 | CORRIGÉE 3470d9a9ae + 9a26aa6b33 (sans écouteur global : la feuille reste 350 ms) |
| P095-F3 / P015-F9 | CORRIGÉE 9965a220de |
| P095-F4 | CORRIGÉE d53555c3dc |
| F29 (rev-bestaetigung H3) | CORRIGÉE 3afffa7b50 |
| C7 / P076-F3 (part coque) | CORRIGÉE 9844550263 |
| P016-F2 / X1 (rev-koordination) | CORRIGÉE b7dd5a3429 |
| P073-F5 / F6 / F7 | CORRIGÉE 5f85edb699 |
| P079-01 / P079-02 | CORRIGÉE b0569bdd68 + 9a26aa6b33 |
| P078-F3 | CORRIGÉE 0d421d1ae6 |
| P002-7 / P002-9 (part App) | CORRIGÉE 89ecded329 |
| P010-3 (chemin hérité) | CORRIGÉE 532ac8eebb |
| P095-F1 | CORRIGÉE ca80a9bc2a |
| P095-Q2 | CORRIGÉE fbc7b9f6bc |
| C6 (zeitbefund H2) | CORRIGÉE 0d1d59e99f |
| P019-F6 (rev-navigation H4) | CORRIGÉE 85af3ffb6f |
| F22a (rev-audit) | CORRIGÉE 9452756671 |
| P076-F1 / 046-2 / P086-1 (= F33) | CORRIGÉE feb977957b (fichier neuf `src/modules/verwaltung/radarSchale.js`) — coût au démarrage de P086-1 non mesuré ; la lecture ne part que pour les profils qui ont la règle |
| P070-06 / P070-10 (part App) / 050-F8 | CORRIGÉE f103c67cd0 + 9a26aa6b33 |
| P061-3 | CORRIGÉE b9b92af9f9 (libellé seul ; pas d'infobulle : `Kpi` n'en porte pas) |
| P018-D1 / P078-F5 | CORRIGÉE 9d12d2f524 (une seule mention, dans la tuile « Einsätze ») |
| P078-F4 | CORRIGÉE e1ac8141df |
| P001-3 | CORRIGÉE 8e3b613d8a (= P008-2) |
| P008-1 part « heures » (App.jsx:20765) | CORRIGÉE 01475f8811 (déjà dans le même commit) |
| ketten `maIdVon` (App.jsx:12230) | CORRIGÉE c1ddeae3a5 (déjà fait : groupe 3 n°2) |
| P082-2 / P031-F4 | CORRIGÉE 76939c4b0e (= P011-1) |

| P074-F2 | CORRIGÉE ce1f6fef6e |
| rev-ma-profil (App.jsx:20045, mutation par id) | CORRIGÉE ad57ded3a1 |
| P015-F3 / P095-F6 (rev-smart H7, H9) | CORRIGÉE 9ac12b3fd2 |
| P027-6 | CORRIGÉE 010502ae8d |
| P083-F1 (part App) | CORRIGÉE 07ed8e405a |
| P015-F1 / P015-F2 / P095-F2 | CORRIGÉE 5643109239 |
| 050-F1 (= P020-F8) / P070-08 | CORRIGÉE bc80105a44 — part « écrire sa seule ligne sur la valeur fraîche » REFUSÉE : `setDispoProfiles` n'a pas de forme fonctionnelle (nouveau chemin d'écriture) |
| P019-F1 / F1b / F2 | CORRIGÉE 477154e540 |
| P078-F1 / F2 | CORRIGÉE 9acb9cc02e — les textes « Zuordnung gespeichert… » restent (vrais une fois le geste gardé) |
| P061-5 (styles.js 15058/15059) | CORRIGÉE 96bb23347f (numstat 2/2) |
| F1 (paie, App.jsx:16438) | LIVRÉE DERRIÈRE INTERRUPTEUR AUS 7c9b7ca836 — `lohn_grundlage_ausgleich` (docs/schalter/lohn-grundlage-ausgleich.md) ; AUS = rien ne change |
| rev-smart H1 / H2 / H3 | déjà CORRIGÉES d335c6b8e4 / 103f4a6a71 / 5f187e8ae6 |
| épingles de texte (16 bancs d'autres lots) | reprises e956ea8ee6 |
| P067-2 | REFUSÉE alors (TeamChat ne portait pas `fokusKonvId`) — reprise dans la file après fusion de rev-dispoteam 9280631c97 |
| P067-3 / H10 | REFUSÉE alors (`postfachUngelesen` non exporté) — reprise : `usePostfachUngelesen` |
| P087-F6 | REFUSÉE — NotificationBell n'a pas de prop `wochen`, `hinweisMitBaustelle` n'existe pas |
| Verfügbarkeit par id | REFUSÉE — `setVerf` écrit la carte entière ; un nouveau chemin d'écriture est une décision |
| F25 | POUR LE PROPRIÉTAIRE — unifier le compteur du menu sur « décidable » cacherait un chiffre à un profil lecteur |
| F16 | REFUSÉE — sélecteurs d'écran non précisés ; `.edp-del` a déjà 44 px sous 820 px ; la maison borne par contexte |
| P002-2 | hors périmètre (maDesign2) |

## 3. Hors périmètre (fichier:ligne, obtenu → attendu, correction)
- `src/modules/ln/speicherFreigabe.js:34` : les binaires de `dateien[]` d'un LN libéré ne sont pas dans `kandidaten` → ils resteraient orphelins ; ajouter leurs `fileId`. Ensuite seulement App.jsx:14892/14914 `dateien:undefined` (groupe 3 n°3).
- `MaC2Antrag.jsx:28` : ✕, retour et fond appellent tous `onClose` → l'hôte ne distingue pas le retour ; ajouter une prop `onZurueck` (groupe 3 n°9).
- `src/modules/einsatzsteuerung/logic.js:1134` (`planungsKontext`) : ajouter `ukRegeln: r.ukRegeln || null,` (F10d).
- `src/modules/smart/startTag.js:110-133` (`dispoErledigen`) : lire le paramètre `handeln` que l'App passe (P071-3).
- `src/modules/ma-design/Plan.jsx:159` : même règle de compte que l'App (P008-1).

## 4. Décisions pour le propriétaire
- F1 (paie) : App.jsx:16438 devrait passer `ausgleichFuer` — change un montant affiché ; non fait.
- P011-3 : libellé « Leute bestätigt ».
- P005-02 : la cloche Krank sonne maintenant chez tous ceux que la règle nomme ; l'Einsatzleiter reçoit la cloche « sonstige / Gespräch » mais `siehtAltAntrag` ne lui montre pas ces demandes.
- P007-4 : texte « Gespeichert … wird gesendet, sobald wieder Netz da ist » (allemand seul).
- F5 : texte « Gleichzeitig geändert — beide Eingaben wurden zusammengeführt. »
- Fusion lot G + lot K (`klaerung.js`) : le numéro d'un cas neuf passe par les DEUX gardes (serveur lot G, puis RPC paie E3 si sûre) — f29135982c.

## 5. Bancs existants réécrits aussi stricts (épingles de texte)
n5-tasten, k4-einladung-doppelname, w3-bestaetigung ④, design-0311/lage-real, agenten-konf2-s37, agenten-szenario-s37 ⑨, smart-s6-ersatz-kette-host, n2-faden, t2a-e3-antragmodal ⑤ (signature), s6-kette-erfahrung (import de la Lage : deux noms, usage unique vérifié). `src/lib/echtzeitKarte.js` régénéré.
