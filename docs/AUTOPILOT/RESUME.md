PROTOCOL=v6
PHASE=P1 → **mode RETEST** (8 lignes `OPEN` : 1×`P1`, 3×`P2`, 4×`P3` — comptées dans le fichier)
CURSOR=**RETEST `P1` — le matériel d'un `Ausfallschicht` entre dans l'Ist du PROJET et peut être facturé**
STATUS=✅ **TICK_CLOSED — le volet Material du Postfach est VU REMPLI, et il a livré le défaut n°259, corrigé et prouvé à l'écran.**
  ① **LA MESURE VIDE DU TICK PRÉCÉDENT A SA CAUSE, NOMMÉE** : à l'ouverture, le Postfach
  affiche le **premier** dossier de sa liste — `T11-BAU-NACHTRAG · 05.08.26` — qui n'a
  réellement aucun matériel (relu : `MATERIAL 0`). Sur `P-TEST17-STORNO · 20.08.26`
  (clé `17.08-23.08.26|2`) le volet dit `MATERIAL 1` : `Mi 19.08.26 · P-TEST17-MATERIAL ·
  3 · nicht im Bestand · —`, **égal au champ de l'Einsatztabelle** (jour `value="2"` → `Mi`,
  `Material="P-TEST17-MATERIAL"`, `Mg.="3"`, statut `value=""` + `Automatisch: nicht im Bestand`).
  ② **LE DÉFAUT n°259, NÉ DE CETTE LECTURE** : dans le MÊME dossier, le volet LN écrivait
  `Mi 19.08.26 · Storniert` et les Ereignisse `⚠ Storniert 19.08.26`, pendant que le volet
  MATERIAL présentait ce matériel comme ordinairement planifié. Wortlaut n°116 : « tout ce
  qui concerne le schicht doit etre storniert … dans toute l application ». La règle a son
  nom métier (`niemandVorOrt` → `keinMaterialAusgang`) et **quatre** lecteurs l'appliquaient
  déjà ; ce cinquième ne lisait pas le jour **du tout** — famille **(ii)**.
  ③ **CORRIGÉ SANS INVENTER UN MOT** : le jour parle par-dessus la dérivation QR avec le
  mot brut du plan (`Storniert`, `Ausfallschicht …`), comme le volet LN voisin — aucune
  traduction neuve. La ligne RESTE (un dossier ne perd pas de données ; « Kein Material
  geplant » ne saurait pas dire « rien » de « tout annulé »).
  ④ **PROUVÉ À L'ÉCRAN sur `index-CUBvK4ZI.js`** (relu au `script[src]` AVANT le geste ; le
  premier chargement servait encore l'ancien chunk — Service Worker, vérifié, pas supposé) :
  `Mi 19.08.26 · P-TEST17-MATERIAL · 3 · **Storniert** · —`.
  ⑤ **CONTRE-ÉPREUVE DANS LE MÊME GESTE** : semis `P-*` sur un jour NON annulé (`T12-B`,
  `Di 16.02.27`, `P-TEST40-Kegel`, `Mg. 2`) → le dossier rend `im Lager · **Lager**` — les
  cinq colonnes, la promesse « mit Menge, Status und Standort » tenue avec un statut qui
  n'est pas un repli. Puis sol rendu : `📦 4 → 3 Positionen`, dossier de nouveau `MATERIAL 0`,
  témoins `T12-A` et `T12-C` immobiles.
  ⑥ Banc `n259` **11/11** à deux étages (**rouge-avant 8/11**) · `eslint` 0 · suite complète
  **au calme 517 fichiers / 7 987 tests, 0 échec** · console **0 erreur** · réseau
  **816× `200`, zéro 4xx/5xx**.
LAST_CLOSED=**RETEST `P2` volet Material du Postfach** + **défaut `n259`** · `PASS-JOUE` · `FRESH`
NEXT_DEFECT=**n260**
LAST_COMMIT=`7f3465c` puis le commit `n259` de ce tick
LAST_BUILD=**`index-CUBvK4ZI.js`** · Version ID `bfcfa3a4-e317-4eae-bcf3-6f0ceb97b15d`
AUTH_STATE=**authentifié** — session retrouvée sur disque, profil Administrator ; un seul
  superviseur vivant (`pid 17552`, worker 4), aucune autre main sur le navigateur partagé.
OPEN_RESERVES=inchangées (`materialOffen` l. 3238 · `DEFEKT` prouvé par le vide · « par
  Mitarbeiter » un seul porteur · `P0` fermeture de la paie sous un compte non-Lohn ·
  `RESERVE(donnée)` `state:lohnabschluss` · TEST 8·10·11·12·15·16·23·24·46 ·
  n°240·242·245·247·249·250 · TEST 56 ③ · 57 · 58 · `datencenterBadge` · `heuteMonat` ·
  limite mensuelle Kraftstoff · refus de `schichtTor` · `unterkunftImpakt` · colonne 🏠)
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**8 `OPEN`** (l. 68·69·70·71·73·75·77·79) — `P1` matériel d'un `Ausfallschicht`
  dans l'Ist du projet · `P2` revalidation du bundle `index-CUBvK4ZI.js` · `P2` deux boutons
  « Storno » à deux portées · `P2` un Kasten porteur de matériel sans aucun dossier ·
  `P3` `DEFEKT` · `P3` « par Mitarbeiter » · `P3` empreinte du TEST 46 · `P3` message du
  plan et matériel d'un jour annulé
STALE_PASSES=**aucune** — un seul fichier de production touché (`dateien/logic.js`), son
  unique consommateur re-joué dans le même tick sur le chunk neuf.
FLAKY_BLOCKERS=**aucun**. Règle en vigueur : suite complète et mesure d'écran ne partagent
  jamais le même processeur ; plafond `--testTimeout=25000` (80 s ce tick).
NEXT_ACTION=**Jouer la ligne `P1`** : `projekte/logic.js` l. 175 écarte `tagStatus ===
  "Storniert"` mais pas `Ausfallschicht`, là où la maison dit `keinMaterialAusgang`. Poser
  une position `P-*` sur un jour `Ausfallschicht bezahlt` d'un Kasten rattaché à un projet,
  lire l'Ist **et** les candidats Nachtrag avant/après, corriger, banc à deux étages,
  re-mesurer les deux écrans et le PDF client. ⚠ **Ne jamais cliquer** `✕ Ausgabe
  stornieren` de l'Übersicht sur `P-TEST40-Kegel` : il vise **7 pièces, sans Prüfung**.
