# PAIE-JSX — les écrans V2 (.jsx) et la paie

C2-PAIE-JSX (compte 2, lot interne I40), 19.12.2026. Branche `reprise/c2-paie-jsx-1219`, partie de `origin/reprise/c2-integration-1219` @ 3fe2e0148c.
Suite de LANGSAM-C1 P6 : `keine-paie.test.js:11` ne prend que `/\.m?js$/` ; les écrans `.jsx` n'étaient gardés par rien.
Décisions de la COORDINATION 2 (19.12, 00:42, 00:45 et 01:00 UTC) appliquées :
- `reinheit.js` n'est pas touché (voisin `_reinheitJsx.js`) ;
- toutes les sorties du compte 2 sont coupées ;
- le banc est en deux parties : A pour le compte 2, B avec un cas par tuyau du compte 1 ;
- ce qui touche `src/lib` ou un fichier du compte 1 part en PATCH ;
- l'extension de keine-paie aux `.jsx` est la DERNIÈRE étape.

**Garde paie.** Aucun fichier de paie n'a été ouvert, lu ni modifié. Les outils (`scripts/c2-paie/graphe.mjs` et
`_reinheitJsx.js`) ne gardent que les lignes d'import des fichiers NON paie, et s'arrêtent au CHEMIN d'un fichier de paie.
Aucune garde n'est relâchée.

Déjà là (non refait) : `keine-paie.test.js`, `reinheit.js`, `graphe.mjs` (I11), P6 de LANGSAM-C1, et le port `lib/akteurKarte.js`
(modèle repris).
Ajouté :
- le relevé sur 3 têtes ;
- `_reinheitJsx.js` et le banc A/B ;
- la coupe de V2Pilot sur la branche ;
- 3 patchs prouvés pour le compte 1 ;
- la description des 2 tuyaux racines.

## 1. Résultat en bref

| tête | .jsx dans v2 (bancs compris) | atteignent la paie | sorties hors v2 utilisées | compte 1 | compte 2 |
|---|---|---|---|---|---|
| pose-1218-m | 82 | 72 | 45 | 45 | 0 |
| c2-integration-1219 | 126 | 113 | 50 | 38 | 12 |
| pose-1218-n-essai | 139 | 123 | 55 | 46 | 9 |

Le trou est bien plus large que V2LageVoll et V2LageKopf. Hors bancs (`__tests__`, même périmètre que keine-paie), il y a
57 écrans sur c2-integration : **49 atteignent la paie, 8 sont sains**. Sur l'union des 3 têtes, 53 écrans distincts.

Pourquoi c'est si large : la règle de reinheit suit aussi les `import()` dynamiques, et l'app commune touche la paie.
- **En import statique** (ce qui entre dans le même paquet), seuls 20 écrans de c2-integration atteignent la paie (13 sur pose-1218-m).
- **Le tronc statique** de l'app ne touche la paie que par 3 arêtes, toutes au compte 1 :
  - `src/lib/roles.js:1` → `lohnKontoProfile.js` ;
  - `src/data/backendFlag.js` → `lohnEntscheide1111.js` ;
  - `src/data/backendFlag.js` → `modules/lohn/lohnGruppeQuelle.js`.

  FaulerBildschirm, verlauf, fixProfileSicht1216, rechteKatalog et fehlerKlartext n'atteignent la paie QUE par elles.
- **En dynamique** : `QuellenBand.jsx:26` (compte 1) → `fahrgemeinschaft|material|fuhrpark/logic.js` → `src/lib/woche.js`,
  partagé par ≈ 50 écrans via `Teile.jsx`. Et `supabase.js` → `backendFlag.js`, ainsi que FaulerBildschirm → `diagnose/errorLog.js`
  → l'app entière (≈ 900 fichiers).


## 2. Sorties du compte 2 : 7 sur 7 coupées
Propriétaire = créateur du fichier v2 qui fait le premier pas hors v2 (`git log --follow --diff-filter=A`). Les 7 fichiers
sont du COMPTE2.

| sortie c2 | coupée par | où |
|---|---|---|
| `pilot/V2Pilot.jsx:11` → `lib/fixProfileSicht1216.js` (`meineProfile`) | voisin pur `pilot/meineProfileRein.js`, qui lit l'acteur par `lib/akteurKarte.js` | **sur la branche** · banc d'égalité `meine-profile-rein-1219` 3/3 |
| `fristenHost`, `nachweisHost`, `stammHost`, `tafelHost` et `pilotHost` → `components/FaulerBildschirm.jsx` (`faul`) | port `lib/faulKarte.js`, rempli par FaulerBildschirm (1 ligne en fin) | **patch 1** · `faul-karte-gleich-1219` 10/10 |
| `zwilling/ReelModi.jsx:31` → `import("supabase.js")` | port `lib/supabaseKarte.js`, rempli par supabase.js (1 ligne en dernière position) | **patch 1** · `supabase-karte-gleich-1219` 5/5 |

Pourquoi 6 sorties passent par un patch : l'inscription doit vivre dans un fichier du compte 1 (FaulerBildschirm.jsx,
supabase.js). Les hôtes qui montent ces écrans (V2Krise, V2LageKopf, ReglerSeite, V2Zwilling) sont aussi au compte 1. Sans
cette inscription, le changement côté c2 changerait l'app. Le patch est donc livré entier, et prouvé.

Bancs et aides du compte 2, hors périmètre (`__tests__`, comme keine-paie) :
- `audit-10-4` importe exprès l'original `koordination/logic.js`, pour le comparer à sa version pure ;
- `chat-ereignis-1219` teste `zwillingRegler/q2/chatProblem.js` (compte 1) ;
- `strategie-profile-1219` compare à `fixProfileSicht1216` ;
- `_c2-maquette-gemeinsam.js:16` lit `styles.js` (T6 : `styles/refonte/index.js` → `styles/refonte/lohn.js`) pour les captures.

Ce sont des comparaisons voulues, pas des écrans.

## 3. Banc `src/modules/v2/__tests__/keine-paie-jsx-1219.test.js` (aide `_reinheitJsx.js`)
- **Aide `_reinheitJsx.js`** : voisin de `reinheit.js`, qu'il ré-exporte. Il suit la même expression d'import, résout aussi
  `.jsx`, reconnaît la paie par son chemin et ne l'ouvre jamais. Il rend les « sorties » (v2 → hors v2, avec la chaîne jusqu'à
  la paie).
- **Garde (verte)** : chaque sortie vient d'un fichier connu du compte 1 (liste fermée de 16 fichiers) ou de la liste A, et
  tombe dans un tuyau connu. Une sortie nouvelle est rouge tout de suite.
- **A, compte 2** : aucune sortie posée par un fichier du compte 2. 46 écrans verts. 11 `it.fails` « attend le patch
  paie-jsx » : les 5 hôtes, ReelModi, et V2Krise, V2LageKopf, V2Zwilling, stadtHost et V2StadtSchicht, qui les montent.
  Patch 1 appliqué : les 11 deviennent rouges, et le patch les passe en `it` (vérifié : 59 passed, 6 expected fail).
- **B, compte 1** : un `it.fails` par tuyau, avec le nombre d'écrans qu'il entraîne aujourd'hui :

  | tuyau | écrans |
  |---|---|
  | T1 QuellenBand → logic.js → woche.js | 47 |
  | T2 supabase.js / backendFlag → lohnEntscheide1111 | 20 |
  | T3 roles.js → lohnKontoProfile | 8 |
  | T5 AppZwilling, bestaetigung, autres → woche.js | 3 |
  | T4 leitstandPremium/modell → woche.js | 2 |
  | T7 planungsAssistent → lib/lohn.js | 2 |

  T7 n'était pas dans la liste de la coordination. T6 (styles) ne touche aucun écran.

## 4. Patchs pour le compte 1 : `docs/plan-1217/compte2/besoins/paie-jsx/` (voir son README)
1. `1-c2-sorties-faul-supabase.patch` : les 6 sorties c2 restantes, soit **11 écrans libérés** côté A.
2. Tuyaux racines T2 (`backendFlag.js:413`) et T3 (`roles.js:1`, utilisé à `roles.js:1848`) : **pas de patch**. Ce sont des
   inscriptions vers la paie, ou un appel à la paie, qu'aucun voisin pur ne remplace sans lire la paie. La coupe proposée est
   décrite au README §3.
3. `2-lage-port-T4.patch` : T4, 2 écrans. Égalité HTML prouvée sur données réelles.
4. `9-keine-paie-jsx-DERNIER.patch` : keine-paie étendu aux `.jsx`. À appliquer seulement quand B n'a plus de `it.fails`.
   Il donne aujourd'hui 49 rouges, les mêmes écrans.

## 5. BESOIN COMPTE 1
1. Appliquer `1-c2-sorties-faul-supabase.patch`, puis `2-lage-port-T4.patch`.
2. Décider la coupe du tronc : T2 (`backendFlag.js:413`, deux inscriptions vers la paie) et T3 (`roles.js:1` → `lohnKontoProfile.js`).
3. Couper T1 (`QuellenBand.jsx:26` → `fahrgemeinschaft|material|fuhrpark/logic.js` → `woche.js`), puis T5 et T7.
4. Après chaque coupe, passer le cas B correspondant en `it`. En dernier, appliquer `9-keine-paie-jsx-DERNIER.patch`.
5. Rouges déjà présents sur la base c2-integration (pas de ce lot) :
   - `zeit.test.js` (« hors v2, seuls les hôtes nommés importent v2 ») ;
   - `sicht-1218.test.js` (« lecteurs LAUF_LESER ») ;
   - `diagnose/praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js` ;
   - `tafel-1219` (V2LageKopf : 5 lignes changées, 6 avec le patch 2).

## 6. Liste (a) complète, par tête
Colonnes :
- prop. : propriétaire du premier pas hors v2 ;
- nb .jsx touchés : écrans .jsx (bancs compris) dont la clôture interne v2 contient cette sortie ;
- sortie : fichier v2 et numéro de la ligne d'import (« l. N ») sur la tête du tableau ; ces lignes peuvent ne pas exister sur une autre tête ;
- chaîne : le plus court chemin de la cible jusqu'à un fichier de paie (reconnu par son chemin, non ouvert).

### pose-1218-m — 82 fichiers .jsx, 72 atteignent la paie ; 45 sorties hors v2 (compte 1 : 45, compte 2 : 0)

| prop. | nb .jsx touchés | sortie (fichier v2:ligne d’import) | chaîne jusqu’à la paie (cible non ouverte) |
|---|---|---|---|
| C1 | 1 | `src/modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx` l. 12 | `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx` l. 18 | `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx` l. 19 | `src/modules/zwillingZustand/zustand.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/ansicht/__tests__/ecrans-172-1217.test.jsx` l. 26 | `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/__tests__/ecrans-172-1217.test.jsx` l. 27 | `src/modules/zwillingRegler/verhalten/AppZwilling.jsx` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-e.test.jsx` l. 21 | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/ansicht/libellen/__tests__/libellen-1218.test.jsx` l. 81 | `src/lib/zwilling/machbarkeit.js` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/libellen/__tests__/libellen-1218.test.jsx` l. 83 | `src/modules/kraftstoff/hooks.js` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/mz/__tests__/mz-1218.test.jsx` l. 26 | `src/modules/zwillingZustand/zustand.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/ansicht/stadt/stadtHost.jsx` l. 8 | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 1 | `src/modules/v2/ansicht/warum/__tests__/warum-kachel-1218.test.jsx` l. 168 | `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/ansicht/warum/__tests__/warum-kachel-1218.test.jsx` l. 175 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 1 | `src/modules/v2/schutz/__tests__/schutz-16-5-1218.test.jsx` l. 13 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 15 | `src/modules/v2/ansicht/V2Krise.jsx` l. 15 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 2 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx` l. 15 | `src/lib/verlauf.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 2 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx` l. 16 | `src/lib/woche.js` |
| C1 | 2 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx` l. 17 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 2 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx` l. 18 | `src/lib/woche.js` |
| C1 | 4 | `src/modules/v2/ansicht/V2Selbst.jsx` l. 11 | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 4 | `src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx` l. 19 | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 4 | `src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx` l. 34 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 4 | `src/modules/v2/ansicht/mz/V2MeinZwilling.jsx` l. 20 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 4 | `src/modules/v2/ansicht/planHost.jsx` l. 6 | `src/lib/woche.js` |
| C1 | 41 | `src/modules/v2/anschluss/SignalMarken.jsx` l. 22 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/anschluss/__tests__/_rechte.js` l. 5 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx` l. 10 | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx` l. 11 | `src/lib/hotfixAbdeckung1214.js` → `src/lib/planungsAssistent.js` → `src/lib/lohn.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx` l. 12 | `src/lib/planungsAssistent.js` → `src/lib/lohn.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx` l. 13 | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx` l. 9 | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/selbst/SelbstFaelle.jsx` l. 13 | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/selbst/SelbstFaelle.jsx` l. 23 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/ueberwachung/V2Ueberwachung.jsx` l. 14 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 6 | `src/modules/v2/ansicht/V2LageKopf.jsx` l. 12 | `src/modules/zwillingRegler/stundenKette.js` → `src/lib/woche.js` |
| C1 | 63 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 26 | `src/lib/woche.js` |
| C1 | 63 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 26 | `src/lib/woche.js` |
| C1 | 63 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 26 | `src/modules/kraftstoff/logic.js` → `src/lib/woche.js` |
| C1 | 63 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 27 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 63 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 27 | `src/lib/woche.js` |
| C1 | 63 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 32 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 63 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 32 | `src/lib/verlauf.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 63 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 32 | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 7 | `src/modules/v2/ansicht/zwilling/BueroEcht.jsx` l. 16 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 8 | `src/modules/v2/ansicht/ergebnis/ergebnisHost.jsx` l. 6 | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 9 | `src/modules/v2/ansicht/lage/V2LageVoll.jsx` l. 12 | `src/modules/zwillingRegler/stundenKette.js` → `src/lib/woche.js` |

### c2-integration-1219 — 126 fichiers .jsx, 113 atteignent la paie ; 50 sorties hors v2 (compte 1 : 38, compte 2 : 12)

| prop. | nb .jsx touchés | sortie (fichier v2:ligne d’import) | chaîne jusqu’à la paie (cible non ouverte) |
|---|---|---|---|
| C1 | 1 | `src/modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx` l. 12 | `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx` l. 18 | `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/__tests__/ecrans-172-1217.test.jsx` l. 26 | `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/__tests__/ecrans-172-1217.test.jsx` l. 27 | `src/modules/zwillingRegler/verhalten/AppZwilling.jsx` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/libellen/__tests__/libellen-1218.test.jsx` l. 81 | `src/lib/zwilling/machbarkeit.js` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/libellen/__tests__/libellen-1218.test.jsx` l. 83 | `src/modules/kraftstoff/hooks.js` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/mz/__tests__/mz-1218.test.jsx` l. 26 | `src/modules/zwillingZustand/zustand.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/ansicht/stadt/stadtHost.jsx` l. 8 | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 10 | `src/modules/v2/ansicht/ergebnis/ergebnisHost.jsx` l. 6 | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 11 | `src/modules/v2/anschluss/__tests__/_rechte.js` l. 5 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 12 | `src/modules/v2/ansicht/lage/V2LageVoll.jsx` l. 12 | `src/modules/zwillingRegler/stundenKette.js` → `src/lib/woche.js` |
| C1 | 20 | `src/modules/v2/ansicht/V2Krise.jsx` l. 15 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 4 | `src/modules/v2/ansicht/V2Selbst.jsx` l. 11 | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 4 | `src/modules/v2/ansicht/mz/V2MeinZwilling.jsx` l. 20 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 4 | `src/modules/v2/ansicht/planHost.jsx` l. 6 | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx` l. 10 | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx` l. 11 | `src/lib/hotfixAbdeckung1214.js` → `src/lib/planungsAssistent.js` → `src/lib/lohn.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx` l. 12 | `src/lib/planungsAssistent.js` → `src/lib/lohn.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx` l. 13 | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx` l. 9 | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/selbst/SelbstFaelle.jsx` l. 13 | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/selbst/SelbstFaelle.jsx` l. 22 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx` l. 15 | `src/lib/verlauf.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 5 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx` l. 16 | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx` l. 17 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx` l. 18 | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/ueberwachung/V2Ueberwachung.jsx` l. 14 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 51 | `src/modules/v2/anschluss/SignalMarken.jsx` l. 22 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 9 | `src/modules/v2/ansicht/V2LageKopf.jsx` l. 12 | `src/modules/zwillingRegler/stundenKette.js` → `src/lib/woche.js` |
| C1 | 9 | `src/modules/v2/ansicht/zwilling/BueroEcht.jsx` l. 18 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 96 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 26 | `src/lib/woche.js` |
| C1 | 96 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 26 | `src/lib/woche.js` |
| C1 | 96 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 26 | `src/modules/kraftstoff/logic.js` → `src/lib/woche.js` |
| C1 | 96 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 27 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 96 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 27 | `src/lib/woche.js` |
| C1 | 96 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 32 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 96 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 32 | `src/lib/verlauf.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 96 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 32 | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C2 | 1 | `src/modules/v2/ansicht/inverse/__tests__/strategie-profile-1219.test.jsx` l. 11 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 1 | `src/modules/v2/audit104/__tests__/audit-10-4.test.jsx` l. 304 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 1 | `src/modules/v2/kanal/__tests__/chat-ereignis-1219.test.jsx` l. 24 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 1 | `src/modules/v2/kanal/__tests__/chat-ereignis-1219.test.jsx` l. 25 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C2 | 10 | `src/modules/v2/ansicht/__tests__/_c2-maquette-gemeinsam.js` l. 16 | `src/styles/qualitaet.js` → `src/styles/refonte/index.js` → `src/styles/refonte/lohn.js` |
| C2 | 10 | `src/modules/v2/ansicht/stammqualitaet/stammHost.jsx` l. 8 | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 10 | `src/modules/v2/ansicht/tafel/tafelHost.jsx` l. 7 | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 2 | `src/modules/v2/ansicht/pilot/pilotHost.jsx` l. 6 | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 21 | `src/modules/v2/ansicht/fristen/fristenHost.jsx` l. 8 | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 21 | `src/modules/v2/ansicht/ressourcen/nachweisHost.jsx` l. 8 | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 7 | `src/modules/v2/ansicht/pilot/V2Pilot.jsx` l. 11 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 9 | `src/modules/v2/ansicht/zwilling/ReelModi.jsx` l. 31 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |

### pose-1218-n-essai — 139 fichiers .jsx, 123 atteignent la paie ; 55 sorties hors v2 (compte 1 : 46, compte 2 : 9)

| prop. | nb .jsx touchés | sortie (fichier v2:ligne d’import) | chaîne jusqu’à la paie (cible non ouverte) |
|---|---|---|---|
| C1 | 1 | `src/modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx` l. 12 | `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx` l. 18 | `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx` l. 19 | `src/modules/zwillingZustand/zustand.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/ansicht/__tests__/ecrans-172-1217.test.jsx` l. 26 | `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/__tests__/ecrans-172-1217.test.jsx` l. 27 | `src/modules/zwillingRegler/verhalten/AppZwilling.jsx` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-e.test.jsx` l. 21 | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/ansicht/libellen/__tests__/libellen-1218.test.jsx` l. 81 | `src/lib/zwilling/machbarkeit.js` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/libellen/__tests__/libellen-1218.test.jsx` l. 83 | `src/modules/kraftstoff/hooks.js` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/mz/__tests__/mz-1218.test.jsx` l. 26 | `src/modules/zwillingZustand/zustand.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/ansicht/mz/__tests__/mz-e7-1218.test.jsx` l. 22 | `src/modules/material/logic.js` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/stadt/stadtHost.jsx` l. 8 | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 1 | `src/modules/v2/ansicht/warum/__tests__/warum-kachel-1218.test.jsx` l. 168 | `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/ansicht/warum/__tests__/warum-kachel-1218.test.jsx` l. 175 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 1 | `src/modules/v2/schutz/__tests__/schutz-16-5-1218.test.jsx` l. 13 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 10 | `src/modules/v2/anschluss/__tests__/_rechte.js` l. 5 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 10 | `src/modules/v2/ansicht/V2LageKopf.jsx` l. 12 | `src/modules/zwillingRegler/stundenKette.js` → `src/lib/woche.js` |
| C1 | 100 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 26 | `src/lib/woche.js` |
| C1 | 100 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 26 | `src/lib/woche.js` |
| C1 | 100 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 26 | `src/modules/kraftstoff/logic.js` → `src/lib/woche.js` |
| C1 | 100 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 27 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 100 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 27 | `src/lib/woche.js` |
| C1 | 100 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 32 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 100 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 32 | `src/lib/verlauf.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 100 | `src/modules/v2/anschluss/QuellenBand.jsx` l. 32 | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 17 | `src/modules/v2/ansicht/lage/V2LageVoll.jsx` l. 12 | `src/modules/zwillingRegler/stundenKette.js` → `src/lib/woche.js` |
| C1 | 20 | `src/modules/v2/ansicht/V2Krise.jsx` l. 15 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 4 | `src/modules/v2/ansicht/V2Selbst.jsx` l. 11 | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 4 | `src/modules/v2/ansicht/planHost.jsx` l. 6 | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx` l. 19 | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx` l. 39 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx` l. 10 | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx` l. 11 | `src/lib/hotfixAbdeckung1214.js` → `src/lib/planungsAssistent.js` → `src/lib/lohn.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx` l. 12 | `src/lib/planungsAssistent.js` → `src/lib/lohn.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx` l. 13 | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx` l. 9 | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/selbst/SelbstFaelle.jsx` l. 13 | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/selbst/SelbstFaelle.jsx` l. 23 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx` l. 15 | `src/lib/verlauf.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 5 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx` l. 16 | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx` l. 17 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx` l. 18 | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/ueberwachung/V2Ueberwachung.jsx` l. 14 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 58 | `src/modules/v2/anschluss/SignalMarken.jsx` l. 22 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 7 | `src/modules/v2/ansicht/mz/V2MeinZwilling.jsx` l. 20 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 8 | `src/modules/v2/ansicht/zwilling/BueroEcht.jsx` l. 16 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 9 | `src/modules/v2/ansicht/ergebnis/ergebnisHost.jsx` l. 6 | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 1 | `src/modules/v2/ansicht/inverse/__tests__/strategie-profile-1219.test.jsx` l. 11 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 1 | `src/modules/v2/kanal/__tests__/chat-ereignis-1219.test.jsx` l. 24 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 1 | `src/modules/v2/kanal/__tests__/chat-ereignis-1219.test.jsx` l. 25 | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C2 | 10 | `src/modules/v2/ansicht/__tests__/_c2-maquette-gemeinsam.js` l. 16 | `src/styles/qualitaet.js` → `src/styles/refonte/index.js` → `src/styles/refonte/lohn.js` |
| C2 | 11 | `src/modules/v2/ansicht/stammqualitaet/stammHost.jsx` l. 8 | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 11 | `src/modules/v2/ansicht/tafel/tafelHost.jsx` l. 7 | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 2 | `src/modules/v2/ansicht/pilot/pilotHost.jsx` l. 6 | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 21 | `src/modules/v2/ansicht/ressourcen/nachweisHost.jsx` l. 8 | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 6 | `src/modules/v2/ansicht/pilot/V2Pilot.jsx` l. 11 | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |


## 7. Contrôles (chaque fichier lancé seul, `--maxWorkers=1`)
- Sur la branche, en UTC et en Europe/Berlin :
  - `keine-paie-jsx-1219` : 48 passed, 17 expected fail (11 A, 6 B), `grep -E 'failed|skipped|:: *$'` vide ;
  - `keine-paie` : 312/312 ;
  - `meine-profile-rein-1219` : 3/3 ;
  - bancs de V2Pilot verts : rechte-c2-ecrans, c2-maquette-pilot, c2-maquette-nutzen, strategie-profile, pilot-ecran,
    pilot-karte-neu, pilot-branche, pilot-profil et ecran-nutzen.
- Patch 1, sur l'arbre patché, 64 bancs (hôtes, écrans montés, maquettes et Chromium) en UTC. Tous sont verts, sauf 3 rouges
  déjà présents sur la base, au message identique : zeit, praefixliste et tafel-1219. Les bancs d'égalité et keine-paie-jsx
  sont aussi verts en Berlin.
- Patch 2 : bancs Lage avant et après (voir le README). `git apply --check` des patchs 1, 2 et 9 sur la branche : OK. Les
  patchs 1 et 2 appliqués ensemble : OK.
- Lint : aucun message nouveau.
- Build factice : voir le PRÊT.
- Aucune migration, aucune clé, aucun fichier épinglé, aucune zone interdite, aucun fichier de paie.
