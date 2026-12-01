# État cible des interrupteurs serveur — ETAT-CIBLE.json + sonde de dérive (T12)

M2.t-serveur, 12.11.2026. **Aucune bascule ici.** Aucun comportement d'écran ne change, donc pas d'interrupteur propre.

## Ce qu'il y a
- `docs/schalter/ETAT-CIBLE.json` : une entrée par garde serveur (88 sur la 33a ; 106 au train 34 : +18 gardes `read_from` à leur état AUS, avec `valeur_ein`, la valeur exacte qui les allume ; 107 avec p046 : +1 garde `read_from` `verwaltung:pruefung_nach_aenderung`, lue par 20261112431140) avec `quelle`, `cle`, la valeur VOULUE en `prod` et sur le `staging`, la `fiche` qui la cite (première fiche trouvée, `null` si aucune) et la `migration` qui la lit en premier.
  Sources couvertes : portes `app_state_c15_schalter` (11), `read_from[...]` lus par une migration (58 sur la 33a, 76 au train 34, 77 avec p046), `schreib_zeile.<d>` (6), `lies_zeile.<d>` (1), `kv_spiegel.<d>` (5), colonnes de `app_state_ma_schalter` / `app_state_matrix_schalter`.
  Valeur absente de `read_from` ou `kv_spiegel` = `null` = AUS.
- `docs/schalter/sonde-etat-cible.sql` : UN select, en LECTURE SEULE. Il rend `ist` (jsonb).
- `docs/schalter/sonde-etat-cible.mjs` : compare `ist` au fichier. Aucun réseau, aucun secret. Code 0 = aucun écart, 1 = écart(s).
- `src/data/schalterEtatCible.js` : la comparaison, en fonctions pures.
- Banc : `src/__tests__/m2-t12/t12-etat-cible-pglite.test.js`.

## Valeurs de départ
Ce sont celles du dépôt (migrations + seed, monde neuf), avec `confirme_par_A: false`. Aucune trace de l'état réel de la prod n'existe dans le dépôt : le manifeste de prod ne contient que le schéma.
**Premier passage d'A en prod** : chaque écart est soit une bascule déjà faite (la ligne passe à la valeur lue, avec sa preuve), soit une dérive (à corriger par A). A met ensuite `confirme_par_A: true`.

## Contrôle d'A après chaque train (staging, puis prod)
1. Lancer `docs/schalter/sonde-etat-cible.sql` (lecture seule) et enregistrer la valeur `ist` dans un fichier, par exemple `ist.json`.
2. `node docs/schalter/sonde-etat-cible.mjs staging ist.json` (puis `prod`). Il faut lire `0 écart`.
3. Une bascule voulue = la ligne d'ETAT-CIBLE.json changée dans le même train. Sinon la sonde la signale.

## Alarme de dérive du dépôt
Le banc échoue si une migration lit une garde absente du fichier, ou si le fichier garde une entrée qu'aucune migration ne lit. Une nouvelle garde oblige donc à écrire sa ligne. Une porte c15 présente en base mais absente du fichier est signalée par la sonde.

## Gardes ajoutées après le train 34
- `read_from` `komm:antraege_ansicht` (AUS, `valeur_ein` = `eigene`), lue par 20261112431180 (Anträge eigene), fiche `docs/schalter/komm-antraege-ansicht.md`.
- `read_from` `antraege:motiv_nur_entscheider` (AUS, `valeur_ein` = `an`), lue par 20261118090000 (le motif d'un Antrag reste à son auteur et à son décideur), fiche `docs/schalter/antraege-motiv-nur-entscheider.md`.
- porte `c15` `e19_01` (AUS : `scharf = false`), posée par 20261117110000 (e19b : chat d'Abteilung, écriture à l'Abteilung ; lecture des boîtes lohn / verwaltung / chefin), fiche `docs/schalter/c15-e19-01-chat-abteilung-schreiben.md`.
- `read_from` `komm:antraege_ansicht` : **prod = `eigene`** (lu par M6 le 17.11.2026 à 12:30Z ; bascule déjà faite, la ligne suit la prod). Staging : non lu, reste `null`.

## Clés client seules (hors fichier, volontairement)
- `read_from` `tagesbericht:schnell` (F1, fiche TB.2 FICHE 3, 25.11.2026) : lue par le **client seul** (`src/modules/tagesbericht/schalter.js`, `tagesberichtSchnellAn`, en plus de `tagesbericht:modul`) ; aucune migration ne la lit, donc **aucune ligne dans `ETAT-CIBLE.json`** (le banc t12 refuse une entrée qu'aucune migration ne lit). État voulu à la livraison : absente (= AUS). Fiche : `docs/schalter/tagesbericht-schnell.md`.
- `read_from` `tagesbericht:design` (Design TB.2, décision n° 4, 25.11.2026, après la prod des étapes 1 et 2) : lue par le **client seul** (`src/modules/tagesbericht/schalter.js`, `tagesberichtDesignAn`, en plus de `tagesbericht:modul`) ; aucune migration ne la lit, donc **aucune ligne dans `ETAT-CIBLE.json`**. État voulu à la livraison : absente (= AUS). Fiche : `docs/schalter/tagesbericht-design.md`.
- `read_from` `tagesbericht:datenschutz_angaben` (A+2b r5, verdict TB.2, concept v7, 25.11.2026) : lue par le **client seul** (`src/modules/tagesbericht/schalter.js`, `tagesberichtDatenschutzAngabenAn`, en plus de `tagesbericht:modul`) : l'éditeur des Angaben Art. 13 au Stamm ; aucune migration ne la lit, donc **aucune ligne dans `ETAT-CIBLE.json`**. Ordre : datenschutz_angaben « an » → la GF saisit → sonde vollstaendig → `tagesbericht:datenschutz` « an ». Fiche `docs/schalter/tagesbericht-datenschutz_angaben.md`.
- `read_from` `tagesbericht:signale` (C1-d, concept v7 §4 C, axe T2 §3/§4.3, 26.11.2026) : lue par le **client seul** (`src/modules/tagesbericht/schalter.js`, `tagesberichtSignaleAn`, en plus de `tagesbericht:modul`) : la section « Signale » du Stamm et la tuile « Signale je Funktion » du Cockpit ; l'écriture passe par l'op `signal` EXISTANTE (20261125210000, gardée par `tagesbericht:vorrat`) ; aucune migration ne la lit, donc **aucune ligne dans `ETAT-CIBLE.json`** (le banc t12 refuse une entrée qu'aucune migration ne lit). État voulu à la livraison : absente (= null = AUS). Fiche : `docs/schalter/tagesbericht-signale.md`.
- `read_from` `tagesbericht:ungedeckt` (D1, audit TB.2 n° 1 ; R1 du k97p konzept-a, décision M8, 26.11.2026) : lue par le **client seul** (`src/modules/tagesbericht/schalter.js`, `tagesberichtUngedecktKachelAn`, en plus de `tagesbericht:modul`, `tagesbericht:vertretung` ET `tagesbericht:design`) : la tuile « Ungedeckte Funktionen » du Cockpit ; aucune migration ne la lit, donc **aucune ligne dans `ETAT-CIBLE.json`** (le banc t12 refuse une entrée qu'aucune migration ne lit). État voulu à la livraison : absente (= null = AUS). Fiche : `docs/schalter/tagesbericht-ungedeckt.md`.
- `read_from` `netz:leitung_bildschirm_1201` (M9, 01.12.2026, lot netz-leitung-entscheid, demande M3) : lue par le **client seul** (`src/modules/tagesbericht/schalter.js`, `netzLeitungAn`, en plus de `tagesbericht:netz`) : le bloc replié « Entscheidungen des Motors » dans « Vorschläge des Netzes » (Leitung seule) ; aucune migration ne la lit, donc **aucune ligne dans `ETAT-CIBLE.json`** (le banc t12 refuse une entrée qu'aucune migration ne lit) ; sa jumelle serveur `netz:leitung_entscheid_1201` y est. Comme toute clé `netz:*`, « an » fait refuser (55000) les inverses du réseau. État voulu à la livraison : absente (= null = AUS). Fiche : `docs/schalter/netz-leitung-entscheid-1201.md`.
- `read_from` `kraftstoff:lexoffice_status_1201` (M9, 01.12.2026, lot lexoffice-tankbeleg, décisions de la propriétaire via M3) : lue par le **client seul** (`src/modules/kraftstoff/lexofficeStatus.js`, `lexofficeStatusAn`) : la pastille « Wartet auf Freigabe » avec le bouton « An Lexoffice freigeben » (Kraftstoff-Manager, GF, Admin ; sans ce bouton rien ne part), puis « an Lexoffice gesendet » / « Fehler, wird wiederholt » / « Fehler — bitte prüfen » / « Testlauf (nicht gesendet) » / « Betrag geändert — in Lexoffice prüfen » sur un Tankbeleg geprüft du Leitstand (Belege) ; lecture de `kraftstoff_lexoffice_belege` (RLS : Kraftstoff-Manager, GF, Admin, Lohnbuchhaltung) ; aucune migration ne la lit, donc **aucune ligne dans `ETAT-CIBLE.json`** (le banc t12 refuse une entrée qu'aucune migration ne lit) ; sa jumelle serveur `kraftstoff:lexoffice_1201` y est. AUS : l'écran d'hier à l'octet, aucune lecture. État voulu à la livraison : absente (= null = AUS). Fiche : `docs/schalter/lexoffice-tankbeleg-1201.md`.
