# Patchs prouvés pour le compte 1 : défauts de la recette pose n (C2-PATCHS-POSE-N, lot I38)

Écrit le 19.12.2026 par la fenêtre C2-PATCHS-POSE-N (COORDINATION 2, compte 2).
Sources : `docs/plan-1217/audit/RECETTE-POSE-N-ESSAI.md` (reprise/c2-recette-pose-n-1219, R2 et R3, design.klassen) et
`docs/plan-1217/audit/F50-403-pose-n.md` (reprise/c2-403-c2-1219, F50).
Aucun fichier de paie ouvert. Cette branche ne contient que des documents. Les bancs sont DANS les patchs, comme fichiers nouveaux.
Le bug echt.js:97 (lundi UTC) est hors lot : il est chez la fenêtre DOSSIER du compte 1 (fix:v2_wochen_montag_1218).

## Ordre d'application

Chaque patch est indépendant des autres : aucun fichier n'est commun à deux patchs. Commande : `git apply <patch>`, depuis la
racine du dépôt.

| ordre | défaut | fichiers touchés | pose visée (vérifiée) | bancs : rouge avant → vert après | voisins verts |
|---|---|---|---|---|---|
| 01 | **R2** : en-tête de la Lage, « Nachweise 0 Std. » sans dénominateur, contraire à la Tafel | `src/modules/v2/ansicht/lagekopf/modell.js` (folgeText) + nouveau banc `lagekopf/__tests__/c2-r2-nachweise-nenner-1219.test.jsx` | pose m @ 253a6cbbc5 et n-essai @ de296ca9b4 (les fichiers sont identiques dans les deux) | c2-r2-nachweise-nenner : 3 rouges /4 → 4/4. Recette c2-recette-pose-n-1219 avec `C2_ROUGE=1` : Lage ×3 profils rouges → verts | lage-kopf-details-1218 6/6, keine-paie |
| 02 | **R3** : « Erste Tranche » du Vergleich, tableaux de 416 et 357 px à 390 px | `src/modules/v2/ansicht/tranchevgl/TrancheVergleich.jsx` (étiquettes `data-label` + `<style>`) + nouveau `tranchevgl/stil.js` + nouveau banc `tranchevgl/__tests__/c2-r3-tranche-telefon-1219-chromium.test.js` | pose m @ 253a6cbbc5 et n-essai @ de296ca9b4 | c2-r3-tranche-telefon : 390 rouge (table 376 > 390 − marges) → 3/3. Recette `C2_ROUGE=1` : Vergleich ×3 profils rouges → verts | vergleich-tranche-1218 5/5, vergleich-tranche-1218-chromium 2/2, design.klassen-existieren, keine-paie |
| 03 | **F50** : 403 latents du dossier pour un Mitarbeiter ou un compte sans profil | `src/modules/v2/dossier/speicher.js` (garde `nichtBuero`) + `src/modules/v2/dossier/zweiter.js` + nouveau banc `dossier/__tests__/c2-f50-buero-garde-1219.test.js` | **n-essai @ de296ca9b4** seulement (zweiter.js n'existe pas dans la pose m ; speicher.js de n contient G7 vorpruefen) | c2-f50-buero-garde : 4 rouges /7 → 7/7 | les 16 autres bancs de `v2/dossier/__tests__` (dont k1-zweiter, speicher-r6, g7-vorpruefung et leurs pglite), `ansicht/ausfuehrung/__tests__` (4), keine-paie, zeit.test (seul rouge connu inchangé, voir plus bas) |
| 04 | (compte 2, facultatif) retirer R2 et R3 des constats `BEKANNT` du banc de recette | `src/modules/v2/ansicht/__tests__/c2-recette-pose-n-1219-chromium.test.jsx` | branche reprise/c2-recette-pose-n-1219 | avec 01 + 02 posés, les tests « constat R2/R3 encore présent » deviennent rouges, et c'est voulu : ils signalent que les défauts sont corrigés. Ce patch les retire. | — |

**design.klassen-existieren (lot P, H6)** : déjà corrigé par le compte 1 dans n-essai @ de296ca9b4 (« P · H6 (18.12) : LISTE_CSS »
lue par le banc, plus un témoin), avec le même correctif que celui préparé ici (`+ lesen("src/modules/planspiel1215/liste/stil.js")`).
Vérifié : 9/9 sur de296ca9b4. **Aucun patch.** Cause, pour mémoire : les 12 classes `.ps-liste*` et `.pl-*` de
`planspiel1215/liste/ListeInhalt.jsx` et `PlanspielListe.jsx` sont définies dans `liste/stil.js` (LISTE_CSS, posée dans `<head>`
par `stilSetzen()`), une feuille que la garde ne lisait pas.

## Ce que fait chaque patch

**01 · R2.** `folgeText` (maillons 4 à 6 de `kette7`) : la valeur des Nachweise (maillon 5) s'affiche toujours avec son
dénominateur, les heures exécutées (maillon 4) : « Nachweise 0 Std. von 96 Std. », avec « (geschätzt) » si l'exécution est
estimée. Si l'exécution n'est pas mesurée, il n'y a pas de dénominateur, donc on affiche « Nachweise nicht gelesen », comme la Tafel
(« Nachweis im Zeitraum · — (Quelle nicht gelesen) »). Nachweise non mesurées : inchangé (« nicht gemessen »).
Clé `concept:v2_lage_kopf_details_1218` AUS : `folgeDazu` rend `null` avant tout calcul, donc l'app est identique (prouvé dans
le banc). Cas de la recette (exécution non mesurée, Nachweise 0) : « Ausführung nicht gemessen · Nachweise nicht gelesen ·
Freigabe nicht gelesen ».

**02 · R3.** Au téléphone (conteneur `v2e` ≤ 40rem, même seuil que `table[data-tabelle=selbst]` dans `ansicht/stil.js`), les deux
tableaux `tranche-*` s'empilent : une carte par ligne, l'en-tête de colonne écrit devant chaque valeur (`td[data-label]::before`),
et le nom de la Baustelle sur toute la largeur. Au bureau (1440), le tableau reste un tableau, en-têtes visibles. Feuille locale
`tranchevgl/stil.js` (TV_CSS), posée en `<style>` par le bloc, donc seulement sous la clé : `ansicht/stil.js` partagé n'est pas
touché. Pas de px hors 1px, pas de `<select>`, aucune cible tactile dans le bloc (les puces Verdikt sont des `<span>`) : le
banc vérifie qu'aucune cible ne fait moins de 2.75rem. Clé `concept:v2_vergleich_tranche_1218` AUS : bloc non monté, app
identique (banc existant vergleich-tranche-1218).

**03 · F50.** Une garde `nichtBuero(akteur)` dans `speicher.js` (reprise de la méthode de `v2/ansicht/zwilling/bueroTor.js`,
reprise/c2-403-c2-1219 : un compte du bureau = au moins un profil non vide et différent de « mitarbeiter », dans `droles`, à
défaut `drole`). Elle est appelée juste APRÈS la clé et AVANT toute RPC, aux 10 lieux d'appel :
- `zweiter.js` : `zwilling_entscheidung_zweiter_setzen`, `zwilling_entscheidungen_meine`, `zwilling_entscheidung_zweite_lesen` ;
- `speicher.js` : `_speichern`, `_entscheiden` (avant `handeln` et avant la relecture G7 : aucun ordre de la Vernetzung n'est
  créé), `_verwerfen`, `_lesen`, `_vorpruefen`, `_messen`, `_messungen_lesen` (ces RPC sont celles de la contre-épreuve F50).

Pour un Mitarbeiter ou un compte sans profil :
- aucun appel ;
- en lecture, un état vide : `{ lief: true, dossiers: [] }` ou `{ lief: true, je: {} }`, avec `grund: "nicht_buero"` ;
- en écriture, `{ lief: false, grund: "nicht_buero" }` ;
- donc plus de 42501.

Écart voulu avec bueroTor : **sans acteur du tout** (hors app, banc sans acteur), la garde ne juge pas et le serveur décide comme
avant. Dans l'app, un compte connecté a toujours un acteur (App.jsx pose `drole: ""` pour un compte sans profil, et cela compte
comme « hors bureau »). Cet écart garde verts, sans les toucher, les bancs du compte 1 qui appellent sans acteur (k1-zweiter,
speicher-r6, g7-vorpruefung, V2Ausfuehrung). L'acteur est injectable (`akteur`) ; par défaut, c'est `lib/akteurKarte.js`
(aucun import, aucun réseau).
Clés AUS (`concept:v2_dossier_1218`, `v2audit:k1_zweiter_1218`, `v2audit:g3_messung_1218`, `v2audit:g7_vorpruefung_1218`) :
chaque fonction rend `{ lief: false, grund: "aus" }` avant la garde, et l'acteur n'est même pas lu (prouvé). L'app est identique.

## Contrôles faits (arbres jetables, chaque fichier seul, `--maxWorkers=1`, UTC ET Europe/Berlin, grep `failed|skipped|:: *$` vide)

- Pose m @ 253a6cbbc5 (avant : @ ee880c2918, mêmes fichiers cibles) + 01 + 02 : bancs 01/02, lage-kopf-details, vergleich-tranche
  (×2), design.klassen-existieren 8/8, keine-paie 225/225.
- n-essai @ de296ca9b4 + 01 + 02 + 03 : voir le tableau ci-dessus, keine-paie, design.klassen 9/9.
- `zeit.test` sur n-essai : 1 rouge, le même avant et après les patchs (hôtes `useC2Quellen.js → kanal/chatEreignis.js / einmal.js`
  non déclarés). Il est connu, corrigé par c2-recette-an, et ne vient pas de ces patchs.
- Recette `c2-recette-pose-n-1219` (n-essai + 01 + 02) : hôtes Lage et Vergleich, 3 profils × 390/1440 × clair/sombre, VERTS avec
  `C2_ROUGE=1` (UTC et Berlin). Avant les patchs, les mêmes 6 tests étaient rouges (« Nachweise 0 Std. », tables 416/357).
  Banc complet avec le patch 04 (sans `C2_ROUGE`) : 24/24 en UTC et en Berlin. Il a été joué sur n-essai @ a0648d2d71 ; les
  fichiers visés par 01 et 02 sont identiques dans de296ca9b4.
- Build factice (`VITE_SUPABASE_*` = https://faux.supabase.co) sur m + 01 + 02 : 187 assets ; sur n + 01..03 : 191 assets ;
  0 hôte réel (seulement faux.supabase.co et le factice bank.supabase.co, déjà présent).
- Les patchs ne touchent aucune épingle, aucune zone de paie et aucune migration.

## BESOIN COMPTE 1

Appliquer 01, 02 et 03 dans cet ordre : 01 et 02 sur la pose m (ou n), 03 sur la pose n. Puis relancer leurs bancs.
Le patch 04 est pour le compte 2.
