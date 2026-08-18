PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 58 — BELEGVERLUST ET REMBOURSEMENT** (`TEST-ULTIME-COMPLET.md`
  l. 872). ✅ La file RETEST est **VIDE** (aucune ligne `OPEN`) : le mode au
  prochain boot est donc **TESTS**.
STATUS=✅ **TICK_CLOSED — ligne P2 `geld.js` close par RÉFUTATION, défaut
  n°247 corrigé, déployé et re-mesuré à l'écran.**
LAST_CLOSED=**RETEST P2 `geld.js` (estimation du plan vs montant libéré).**
  ① **La prémisse de la ligne est FAUSSE** : le `betragFreigegeben` atteint
  bien la Baustelle — `P-TEST17-STORNO` portait `SONSTIGE 7,00 €` et `T12-A`
  `6,98 €`, exactement les montants libérés. Il n'y passe pas par `fuelBy`
  mais par `sammler.js#kostenAusKraftstoff` (position de coût). ② **Pas deux
  autorités concurrentes, une PRÉCÉDENCE écrite et datée du 25.07** :
  `baustellenBasis` fait taire l'estimation là où le réel existe
  (`echterKraftstoff`). **DÉCISION : deux concepts légitimes documentés, rien
  à unifier** — l'estimation dit « combien cela coûtera », le libéré « combien
  on a versé ». ③ **DÉFAUT n°247** : cette garde correcte VIDAIT la colonne
  KRAFTSTOFF et **personne ne venait la remplir** — le canal des Kosten ne
  connaissait que deux portes (`material`/`sonstige`). L'euro au bon chantier,
  au mauvais poste. Famille **(ii)**, motif du « garde-fou qui cache le
  manque ». Intention **établie, pas interprétée** : trois lecteurs
  attendaient la colonne (colonne, poste de la Defizit-Analyse, drapeau
  `Kraftstoff geschätzt` du Cockpit) et la catégorie se nomme déjà
  `Kraftstoff (tatsächlich ausgezahlt)`. Correctif au **point de passage
  unique** `kostenSpalte`, appelé par les 3 sites de ventilation. Après :
  `KRAFTSTOFF 0,00 → 7,00 €` et `0,00 → 6,98 €`, Summe `0,00 → 13,98 €`
  contre `SONSTIGE 2513,98 → 2500,00 €` (**−13,98 des deux côtés**), **KOSTEN
  20308,36 € et GEWINN −20308,36 € immobiles** ; Defizit-Analyse `Kraftstoff
  7,00 € · Δ +7,00 €` (disait `0,00 €`) ; témoins non-carburant intacts.
NEXT_DEFECT=n248 (nextN = 248)
LAST_COMMIT=`904f2fb` — n°247 (code + banc) ; registres du tick à pousser
LAST_BUILD=**index-DL6I_P48.js**, Version ID `6a51b6b8-b6b1-4e88-a626-7089f78a00f7`
AUTH_STATE=**AUTHENTIFIÉ**, profil Administrator. Session retrouvée sur disque,
  aucun AUTH_BOOTSTRAP. ⚠ Playwright était à `about:blank` : naviguer d'abord.
  ⚠ L'écran « Rentabilität je Baustelle » est rendu par **`modules/statistik`**,
  PAS par `RentabilitaetBereich` du monolithe legacy — viser le mauvais fichier
  fait conclure à l'envers.
  ⚠ Le bouton `Details` d'une ligne de rentabilité **navigue** vers la
  Defizit-Analyse : ce n'est pas un dépliant, la page change.
  ⚠ Le sol `−6,98 € / 81,02 €` vit sous `Lohn (automatisch) → Lohn-Monat` ;
  l'entrée de barre latérale `Lohn-Monat` ouvre la **LOHN-GRUNDLAGE legacy**,
  qui s'arrête au brut (n°241).
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 « brut immobile / versé qui bouge » (banc seul) · n°242 « OCR échoue
  et ne produit AUCUN ticket » (banc seul) · TEST 56 porte ③ `senden` (banc
  seul) · n°245 « le refus de `schichtTor` n'est pas observable depuis un
  écran » · TEST 57 (a) surcharge manuelle km/Start (aucune ligne « mit Auto »
  en base) et (b) refus d'une adresse non *genau* · **NEUVES — n°247** :
  (a) les sites `aufteilung` et `leistungszeitraum` de `kostenSpalte` sont
  **injouables** pour la catégorie `kraftstoff` (absente d'`EIGEN_KATEGORIEN`,
  et les positions dérivées ne portent ni `verteilungsregel` ni `von`/`bis`) —
  couverts par construction et au banc ; (b) la **redistribution pauschale**
  d'une Besondere Fahrt (Wortlaut 64, 1ʳᵉ moitié) est nommée à l'écran mais
  mesurée à **0,00 €** : aucune Anfrage `besonderheit` genehmigt en base ;
  (c) le CSV de la rentabilité n'a pas été **téléchargé** ce tick (colonne
  `Kraftstoff = 7,00` gardée au banc seulement).
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**AUCUN.** Les deux lignes du tick (P2 `geld.js` et la
  revalidation P2 après n°247) sont closes ; la revalidation a été faite dans
  le même tick sur le chunk neuf.
STALE_PASSES=**aucun.** Le n°247 déplace un euro de colonne à l'intérieur du
  même total : `KOSTEN` et `GEWINN` sont immobiles au centime, ligne par ligne
  comme à la somme. Il n'écrit rien, ne touche ni heures, ni jours, ni paie.
  Sol re-mesuré sur le chunk neuf, identique.
FLAKY_BLOCKERS=aucun. **4ᵉ occurrence** de la famille de contention déjà
  documentée : `planung.test.js` (même assertion `SYNC_LOG_KEY`) **et**
  `n170` (horloge simulée) tombés au 1ᵉʳ passage, puis **505/7830 verts** au
  2ᵉ, et **0 échec** en isolé. Les deux fichiers étaient déjà nommés dans
  FLAKY.md ; l'échec n'est pas effacé, il y est inscrit avec sa contre-épreuve.
NEXT_ACTION=**TEST 58 — Belegverlust et remboursement** (`TEST-ULTIME-COMPLET.md`
  l. 872). La file est vide, la progression reprend son cours normal.
