PROTOCOL=v6
PHASE=P1 → **mode RETEST** (8 lignes `OPEN` comptées dans le fichier : 1×`P1`, 3×`P2`, 4×`P3`)
CURSOR=**RETEST `P1` — le matériel d'un `Ausfallschicht` entre dans l'Ist du PROJET et peut être facturé**
STATUS=✅ **TICK_CLOSED — le volet Material du Postfach est VU REMPLI, et il a livré le n°259, corrigé et prouvé à l'écran.**
  ① **LA MESURE VIDE DU TICK PRÉCÉDENT A SA CAUSE** : le Postfach ouvre sur le **premier**
  dossier — `T11-BAU-NACHTRAG`, sans matériel. Sur `P-TEST17-STORNO · 20.08.26`
  (`17.08-23.08.26|2`) : `MATERIAL 1` = `Mi 19.08.26 · P-TEST17-MATERIAL · 3 · nicht im
  Bestand · —`, **égal au champ de l'Einsatztabelle** (jour `value="2"`→`Mi`, `Mg.="3"`,
  statut `value=""` + `Automatisch: nicht im Bestand`) — charnière aux deux bouts.
  ② **LE DÉFAUT n°259** : même dossier, le volet LN écrivait `Mi 19.08.26 · Storniert` et les
  Ereignisse `⚠ Storniert 19.08.26`, pendant que le volet Material présentait ce matériel
  comme ordinairement planifié. Wortlaut n°116 ; la règle a son nom métier (`niemandVorOrt` →
  `keinMaterialAusgang`) et **quatre** lecteurs l'appliquaient — ce cinquième ne lisait pas
  le jour **du tout** (famille **ii**). Corrigé avec le mot brut du plan, comme le volet LN
  voisin : aucune traduction neuve ; la ligne RESTE (un dossier ne perd pas de données).
  ③ **À L'ÉCRAN sur `index-CUBvK4ZI.js`** (relu au `script[src]` AVANT le geste ; le premier
  chargement servait encore l'ancien chunk — Service Worker, vérifié) : `Mi 19.08.26 ·
  P-TEST17-MATERIAL · 3 · **Storniert** · —`. **CONTRE-ÉPREUVE, même geste** : semis `P-*` sur
  un jour NON annulé (`T12-B`, `Di 16.02.27`, `P-TEST40-Kegel`, `Mg. 2`) → `im Lager · **Lager**` ;
  sol rendu (`📦 4 → 3 Positionen`, dossier `MATERIAL 0`), témoins `T12-A`/`T12-C` immobiles.
  ④ Banc `n259` **11/11** (rouge-avant **8/11**) · `eslint` 0 · suite **au calme 517 fichiers
  / 7 987 tests, 0 échec** · console **0** · réseau **816× `200`, zéro 4xx/5xx**.
LAST_CLOSED=**RETEST `P2` volet Material du Postfach** + **défaut `n259`** · `PASS-JOUE` · `FRESH`
NEXT_DEFECT=**n260** · LAST_COMMIT=`279df96` (poussé)
LAST_BUILD=**`index-CUBvK4ZI.js`** · Version ID `bfcfa3a4-e317-4eae-bcf3-6f0ceb97b15d`
AUTH_STATE=**authentifié**, session retrouvée sur disque, profil Administrator ; un seul
  superviseur vivant (`pid 17552`, worker 4) — aucune autre main sur le navigateur partagé.
OPEN_RESERVES=inchangées (`materialOffen` l. 3238 · `DEFEKT` par le vide · `P0` paie sous compte
  non-Lohn · `RESERVE(donnée)` `state:lohnabschluss` · TEST 8·10·11·12·15·16·23·24·46 ·
  n°240·242·245·247·249·250 · TEST 56 ③·57·58 · `datencenterBadge` · `heuteMonat` · limite
  mensuelle Kraftstoff · `schichtTor` · colonne 🏠) · REOPENED_CHAINS/AXES=aucun (P2/P3 non entamées)
OPEN_RETESTS=**8** (l. 68·69·70·71·73·75·77·79) : `P1` Ausfallschicht dans l'Ist du projet ·
  `P2` bundle `index-CUBvK4ZI.js` · `P2` deux « Storno » à deux portées · `P2` Kasten porteur de
  matériel sans dossier · `P3` `DEFEKT` · `P3` « par Mitarbeiter » · `P3` TEST 46 · `P3` message
  du plan. STALE_PASSES=**aucune** (un seul fichier touché, son unique consommateur re-joué sur
  le chunk neuf) · FLAKY_BLOCKERS=**aucun** (suite 80 s, machine au repos).
NEXT_ACTION=**Jouer la ligne `P1`** : `projekte/logic.js` l. 175 écarte `=== "Storniert"` mais
  pas `Ausfallschicht`. Position `P-*` sur un jour `Ausfallschicht bezahlt` d'un Kasten d'un
  projet, lire l'Ist **et** les candidats Nachtrag avant/après, corriger, banc à deux étages,
  re-mesurer les deux écrans **et** le PDF client. ⚠ **Ne jamais cliquer** `✕ Ausgabe
  stornieren` de l'Übersicht sur `P-TEST40-Kegel` : il vise **7 pièces, sans Prüfung**.
