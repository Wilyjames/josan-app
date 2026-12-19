# BESOIN C1 — I164c (compte 2, 19.12.2026) : le Vergleich réel dit « Alle Schichten bereit. » sans aucune Schicht lue

**Constat** (I158f, réserve R3 ; propriétaire V2 = C1) : mesuré sur la tête `pose-1218-n-essai` 843dd21f65 (patch refait sur cette tête : echt.js y a changé ; gold de la tête inchangé), clés
`concept:v2_echte_daten_1217` + `fix:v2_sans_kopie_1219` + `concept:v2_ecran_vergleich_1217` « an », relais vide
(aucun Wochenplan lu). `echterVergleich` (anschluss/echt.js, `vergleichRechnen` → `varianteZeile` l. 280) rend pour P0 et
P1 : `grund « Alle Schichten bereit. »`, `stunden « 0 Std. »`, `teams/posten « 0 von 0 »` ; V2Vergleich l'affiche tel quel
(EchtVergleich, EchtAnsicht.jsx l. 186). La Krise réelle (patch I158f/01) corrigeait ce repli pour elle seule.

**Pourquoi un patch** : `src/modules/v2/anschluss/**` est zone interdite pour le compte 2 (code C1).

## Ce que le compte 2 livre (branche reprise/c2-besoins-i164c-1219)
- Clé c2 neuve **`fix:v2_vergleich_nicht_gelesen_1219`**, AUS : `src/modules/v2/vergleichng/schalter.js` (`vergleichNgAn`
  = la clé ET echte_daten) ; fiche `docs/schalter/fix-v2-vergleich-nicht-gelesen-1219.md` ; inventaire c2-cles-2bis (+1) ;
  `fichenIndex.json` régénéré par `scripts/zwilling-fichen-index.mjs` (+ la clé seule).
- Relecture PURE `src/modules/v2/vergleichng/texte.js` (`vergleichOhneSchicht`) : Wochenplan non lu → P0/P1
  « zu bestätigen », « Wochenplan nicht gelesen. », Std./Teams/Posten « nicht gelesen » (même texte que la Krise I158f) ;
  Wochenplan lu sans Schicht → « Keine Schicht gelesen. » ; sinon le même objet.
- Bancs `src/__tests__/c2-vergleich-ng-1219/` : vitest + Chromium.

## Le patch à poser (C1)
`vergleich/01-echt-vergleich-nicht-gelesen.patch` — `src/modules/v2/anschluss/echt.js`, +2 lignes, 1 modifiée :
un import, et `vergleichRechnen` rend `vergleichNgAn() ? vergleichOhneSchicht(vg) : vg`. Clé AUS → le même objet qu'hier.
Le chemin Worker (PERF-LAUF, `vergleichMit`) passe par la même fonction. Le Vergleich est mis en cache par lecture
(`einmal`) : basculer la clé agit au calcul suivant (nouvelle lecture), comme les autres clés de echt.js.
Pose : `git apply docs/plan-1217/compte2/besoins/I164c/vergleich/01-echt-vergleich-nicht-gelesen.patch` (vérifié propre
sur 843dd21f65 (patch refait sur cette tête : echt.js y a changé ; gold de la tête inchangé)).

## Preuve (UTC et Europe/Berlin, chaque fichier seul, --maxWorkers=1, sous scripts/paie-garde.wache.mjs : « 0 paie »)
| banc | tête sans patch (mode normal) | patch posé, `VERGLEICH_NG_STRENG=1` | patch posé, mode normal |
|---|---|---|---|
| `vergleich-ng-1219.test.jsx` | 11/11 (écarts = BESOIN_C1) | 11/11 (aucun écart ; AUS = gold de la tête) | ROUGE 2 (contre-épreuve) |
| `vergleich-ng-1219-chromium.test.js` | 6/6 (« Alle Schichten bereit. » mesuré) | 6/6 (« Wochenplan nicht gelesen. », 0 « 0 Std. ») | ROUGE 2 (contre-épreuve) |
- AUS à l'octet : `gold-aus.json` pris sur la tête SANS le patch (Vergleich vide et plein, données + HTML) ; patch posé,
  clé absente / « aus » / « AN » / « true » → identique.
- Semaine lue : 81 Std., 5 von 5, identiques clé AN et AUS (le correctif ne masque rien).
- Autour, patch posé : krise-null-9-5 2/2, krise-echt-9-5 8/8, ecrans-echt-1218 22/22, ecrans-echt-1218-chromium 4/4.
  `c2-aus-octet-global-1219` : 6 rouges IDENTIQUES avec et sans le patch (préexistants sur la tête).

## A61 face à la règle C1 07:44Z — à trancher (C1)
Le banc Chromium ne remplit PAS la porte appTor : mesuré, le vrai `faul` (components/FaulerBildschirm.jsx) fait entrer
28 modules de paie dans le paquet (régions du bundler : lib/lohn*, modules/lohn/**, woche.js, roles.js, backendFlag.js) ;
`hatRecht` (rechte.js → lohnKontoProfile.js) et `meineProfile` (fixProfileSicht1216.js → roles.js) aussi ; `src/styles.js`
importe une feuille de paie (styles/refonte/index.js). Le surveillant `paie-garde.wache.mjs` NE VOIT PAS ces lectures
(le bundler lit en natif) : le banc lit donc les régions du paquet assemblé et exige 0 module de paie. La chaîne
V2Vergleich ne consulte pas la porte (vérifié) : écran monté non vide avec la porte vide. Les autres bancs Chromium qui
remplissent A61 (ex. c2-echt-rouges-1219/selbst-echt-10-6-chromium, c2-allumage-post-pose) embarquent la paie.
