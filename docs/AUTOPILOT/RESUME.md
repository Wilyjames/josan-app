PROTOCOL=v6
PHASE=P1 → **mode RETEST** (3 lignes `OPEN`, toutes `P3` — les deux `P2` de bundle sont fermées)
CURSOR=**RETEST `P3` — `DEFEKT` n'est prouvé que par le vide** (RETEST-QUEUE, 1re `OPEN` en ordre de fichier)
STATUS=✅ **TICK_CLOSED — le bundle vivant rend tout ce qui passait. Quatre écrans, zéro écart.**
  Chunk `index-BMIaj4gX.js` vérifié au `script[src]` **avant le premier geste ET après le dernier** : même
  bundle d'un bout à l'autre (le contraire aurait invalidé la mesure sans le dire).
  ① **Lohn-Monat** rend le sol au centime : **`Summe 3 · 19:00 · 88,00 € · – · 88,00 € · −6,98 € · 81,02 €`**,
  `MONATSABSCHLUSS 16 OFFEN`, puces `🏖 2 URLAUB` du n°235 intactes ; et la porte du BRUT (`LOHN-GRUNDLAGE`)
  dit `Summe 3 · 19:00 · 88,00 €` **sans** colonne Abzüge — les deux portes du n°241 restent distinctes.
  ② **Kraftstoff** : `(0 offen)`, `6,98 € bisher · 11,39 € hochgerechnet`, les quatre demandes avec leurs
  deux montants ; les **quatre comptes** redisent le n°237 — `daniel-hebinger −28,48 €` (le refus n'a
  toujours pris aucun centime), `22zxqsj −0,59 €`, `T14-MA-B 0,00 €`, `T4-MA-STORNO 0,00 €` ; `Belegverlust`
  du n°248 et OCR `7,00 € = 7,00 €` du n°249 tiennent.
  ③ **Projekte** : `P-N260-PROJEKT · 2 Schichten · 15.0 h`, `VERLAUF 7.5 + 7.5`, `KANDIDATEN (0)`,
  `N-001 ERFASST · P-N260-KABEL: 7 geplant, 3 vereinbart · 4 Stück` — la preuve du n°260 entière.
  ④ **Volet MATERIAL d'un dossier rempli** : `T12-C` n'a **aucun** dossier (sélecteur : `|1` et `|3` seuls)
  — c'est la règle du n°262 qui tient, pas un manque ; le dossier rempli est `P-TEST17-STORNO · 20.08.26` :
  `MATERIAL 1 · Mi 19.08.26 · P-TEST17-MATERIAL · 3 · Storniert · —` (n°259 intact), `OHNE LN: 1 · OHNE RE: 2`.
  **Charnière trouvée en passant** : son volet Kraftstoff `7,00 € · 54 km · 4.3 L · 1 TANKBELEG` **égale** le
  Beleg lu à l'écran Kraftstoff du même tick — deux modules, un seul fait, prouvé aux deux bouts.
  ⚠ **PIÈGE ÉVITÉ** : la position de `T12-C` se lit aux **valeurs de champ** (`input.value` = `P-TEST40-Kegel`,
  `Mg. 3`), jamais à l'`innerText` qui ne la contient pas. Et le `6` que ce fichier citait n'était PAS la
  quantité planifiée mais le **`draußen`** de l'inventaire (`Bestand & Radar` : `10 · 6 · – · 4 · 3`, stock rendu
  après le storno du n°258) : **deux faits, deux autorités** — les confondre fabriquait un faux défaut ;
  consigné dans DATA-LINEAGE § « À NE PAS CONFONDRE ». Console **0** · réseau **939× `[GET] => [200]` sur
  `/rest/v1/`, zéro 4xx/5xx, zéro `POST`/`PATCH`/`PUT`/`DELETE`** (relecture pure — contre-mesure indépendante
  par le Resource Timing de la page : 188 entrées, toutes `200`). **Aucun code touché.**
LAST_CLOSED=**RETEST `P2` bundle `index-BMIaj4gX.js`** + **RETEST `P2` bundle `index-Cn_507Rb.js`** (couvert
  par un bundle postérieur : lire le plus récent couvre l'ancien) · `PASS-JOUE` · `FRESH` · aucun défaut à nommer
NEXT_DEFECT=**n263** · LAST_COMMIT=voir `git log` · LAST_BUILD=**`index-BMIaj4gX.js`** · Version ID
  `c65eb804-3aa1-48d9-94f4-15ec46a4a278` · AUTH_STATE=**authentifié** (session disque, Administrator)
OPEN_RESERVES=inchangées (`materialOffen` l. 3238 · `P0` paie sous compte non-Lohn · `RESERVE (donnée)`
  `state:lohnabschluss` · `RESERVE(compte)` écriture d'un rôle · TEST 8·10·11·12·15·16·23·24·46·56③·57·58 ·
  n°240·242·245·247·249·250 · `datencenterBadge` · `heuteMonat` · limite Kraftstoff · `schichtTor` · colonne 🏠) · REOPENED_CHAINS/AXES=aucun
OPEN_RETESTS=**3**, toutes `P3` : `DEFEKT` prouvé par le vide · « par Mitarbeiter » (un seul porteur en base) ·
  `planNachricht` (le message du plan annonce le matériel sans lire le statut du jour). STALE_PASSES=**aucune** · FLAKY_BLOCKERS=**aucun**
NEXT_ACTION=Jouer la 1re `P3` : **`DEFEKT`** — la colonne vaut `–` partout et c'est exact (aucun mouvement
  `zustand: "defekt"`), donc rien ne l'a jamais contredite ; **semer** un refus « Material defekt » (P-\*) et
  vérifier qu'il ne rentre PAS `einsatzbereit`, puis effacer le semis. ⚠ À nettoyer en fin de campagne :
  `P-N260-PROJEKT` + son `N-001` ; rien du tick 19.08 (relecture pure, zéro écriture réseau).
  ⚠ Arbre : `package.json`, `package-lock.json`, `capacitor.config.json` = Capacitor/iOS de Wilfrid — jamais touchés.
