# Les 27 colonnes « statut » sans CHECK — qui les écrit, quelles valeurs, liste fermée possible ?

Lot E7, 05.11.2026 · suite d'AUD-BACK-G6-013 (E3 : `supabase/migrations/20261105010000_audit_e3_status_check.sql`
n'a fermé que `schichten.ln_status` et `geo_cache.art`). **Rien n'est appliqué ici** : inventaire, verdict,
liste proposée. Chaque CHECK proposé se pose comme E3 : `NOT VALID`, seulement après (1) un banc qui prouve
que l'app n'écrit que la liste, (2) une mesure lecture seule staging + prod à 0 ligne fautive (ou la liste
élargie aux valeurs mesurées), (3) décision du propriétaire.

## Méthode (et sa limite)

- La liste des 29 colonnes d'E3 vient de `g6 dq-kandidaten.json`, **absent du dépôt**. Elle est reconstruite
  ici depuis `supabase/baseline/manifest-produktion.json` : toutes les colonnes `text` nommées `status`,
  `*_status`, `typ`, `art` **sans CHECK** en production. Résultat : 28 colonnes ; moins
  `audit_q14c_sicherung.art` (copie de sauvegarde ponctuelle, aucun écrivain) = **27**, ce qui retombe sur le
  compte d'E3 et contient les trois textes libres qu'E3 nomme (`schichten.typ`, `mitarbeiter.migration_status`,
  `bericht_anlagen.typ`).
- Écrivains : lecture statique (`status: "…"` / `typ:` / `art:` dans les dépôts `src/modules/*/repository.js`,
  les listes `*_STATUS` des `logic.js`, et les corps de migration qui remplissent la table). Une valeur
  calculée (`status: w.urteil`, `status: args.status`) est suivie jusqu'à sa source. **Pas de mesure prod
  dans ce lot** (aucun accès base) : chaque verdict « possible » exige la mesure lecture seule avant le CHECK.
- Trois familles :
  - **KV4** : colonne générée `daten ->> 'status'` d'une table miroir `*_kv_eintraege` (le miroir copie la
    fiche que le client écrit dans `app_state`) — un CHECK y ferait tomber le miroir d'une fiche hors liste
    dans `kv_spiegel_fehler` (la ligne MANQUE dans la table) : il ne se pose qu'**après** que tous les
    écrivains client respectent la liste (comme le correctif Kraftstoff ci-dessous), et par `teil` ;
  - **Reprise** : table remplie une fois par la migration du 12.09 depuis le KV (`coalesce(…, '?')`), plus
    aucun écrivain client aujourd'hui (le client écrit le KV) — CHECK possible, liste = valeurs mesurées + `'?'` ;
  - **Ouverte par construction** : journal, cloches, MIME, nom de chantier, texte de migration — pas de CHECK
    de liste (au plus un CHECK de forme).

## Le correctif de ce lot (Kraftstoff)

`kraftstoff_kv_eintraege.status` : 7 lignes sur 15 vides en prod. Écrivains d'une Zuordnung **sans statut** :
`src/modules/kraftstoff/repository.js:794` (le dépôt du Mitarbeiter avec Baustellen),
`src/modules/ln/managementRepository.js:1171` (`tankbelegZuordnen`) et `:1222` (`tankbelegMehrfachZuordnen`).
Correctif : `logic.js#zuordnungMitStatus` (liste fermée `ZUORDNUNG_STATUS = vorschlag | freigegeben`) appliqué
dans les deux files d'écriture (`repository.js:3199`, `managementRepository.js:1520`) : `status: "freigegeben"` posé
via la file (le texte de `repository.js:794` reste mot pour mot : banc r34-k2-k3 le lit). Le statut posé = la lecture d'`istZuordnungFreigegeben` (geste humain →
`freigegeben`, proposition → `vorschlag`) : aucun calcul ne change. Banc
`src/modules/kraftstoff/__tests__/e7-g6-013-zuordnung-status.test.js` ; comptage lecture seule
`scripts/kraftstoff-status-leer-trocken.mjs`. Les collections sans statut dans le modèle (transaktionen,
bewegungen, konten, chats, belegverluste, verbrauchRegeln) restent vides **par construction** : elles
expliquent une partie des 7 lignes et ne sont pas des fautes — le script les compte à part.

## Le tableau

| # | Colonne | Famille · source | Écrivains client (fichier:ligne) | Valeurs écrites (code) | Liste fermée ? | CHECK proposé |
|---|---|---|---|---|---|---|
| 1 | `kraftstoff_kv_eintraege.status` | KV4 · `state:fuelreq` (anfragen, belege, rueckzahlungen, lohnabzuege, …), `state:tankbelegzuordnung` | `kraftstoff/repository.js:631` (anfrage `eingereicht`), `:734`/`:872` (beleg `eingereicht`), `:1261` (beleg `fehlt`), `:1265` `:1543` `:1608` `:1771` (anfrage), `:1768` (beleg `geprueft`), `:1826` `:1881` `:1939` `:2001` (lohnabzug), `:2687` `:2725` (rückzahlung), `:193` (zuordnung `vorschlag`), **`:794` (zuordnung, corrigé E7)** ; `ln/managementRepository.js:1118` (`freigegeben`), **`:1171`, `:1222` (corrigés E7)** | anfragen ⊂ `KRAFTSTOFF_STATUS` (logic.js:232) ; belege `fehlt/eingereicht/geprueft` ; rückzahlungen `offen/erledigt` ; lohnabzüge `vorgeschlagen/bestaetigt/abgelehnt/storniert` ; zuordnung `vorschlag/freigegeben` | **Oui, par `teil`** (après E7) ; les autres teile : NULL admis | `status is null and teil not in ('anfragen','belege','rueckzahlungen','lohnabzuege','') or (teil, status) ∈ listes ci-contre` — après mesure (`kraftstoff-status-leer-trocken.mjs` = 0) |
| 2 | `antraege_kv_eintraege.status` | KV4 · `state:antraege` (Abwesenheit/Urlaub), `state:sonstige_antraege` (Tausch, Vorschuss) | `antraege/repository.js:238` `:407` `:476` `:742` `:890` `:985` `:1197` `:1408` (+ `entscheiden` `:513–:653`, statut contrôlé) ; `abwesenheit/repository.js:218` (`storniert`) ; `zeitbefund/repository.js:551` (`genehmigt`) | `ANTRAG_STATUS` (antraege/logic.js:80) : beantragt, kollege, pruefung, rueckfrage, genehmigt, abgelehnt, abgezogen, umgesetzt, entfallen ; + `storniert` (Abwesenheit) ; checkins sans statut | **Oui, par quelle** (deux listes : sonstige = ANTRAG_STATUS ; antraege = liste Abwesenheit à mesurer) | par `quelle` ; mesure d'abord (Abwesenheit plus ancienne, valeurs historiques possibles) |
| 3 | `antraege_kv_eintraege.typ` | KV4 · idem | `antraege/repository.js:1837` `:1841` (démo), création `:395–:418` (`a.typ` de l'écran) ; Abwesenheit : `ABWESENHEIT_TYPEN` | sonstige : `ANTRAG_TYP` = tausch, vorschuss ; antraege : `urlaub`, `krank` (+ `URLAUB_ARTEN` dans un autre champ) | **Oui, par quelle** | `typ in ('tausch','vorschuss')` (sonstige) / `('urlaub','krank')` (antraege) — après mesure |
| 4 | `bestaetigung_kv_rueckmeldungen.status` | KV4 · `state:warueck` (réponses MA aux Zuweisungen) | `bestaetigung/repository.js:405` (`bestaetigt`), `:883` (`entschieden`), `:949` `:973` (`offen`) ; `:368` `args.status` = réponse de l'écran | bestaetigt, entschieden, offen, + réponses de l'écran (`args.status`, à lister depuis le composant) | **Probable** (réponses = boutons) — à confirmer | après inventaire du composant + mesure |
| 5 | `koordination_kv_eintraege.status` | KV4 · `state:koordination` (todos, ziele, berichte, entscheidungen, entscheidungAufschuebe) | `koordination/repository.js:1044` `:1341` `:2050–:2098`, transitions validées par `aufgabeStatusFehler` (`:446`) et `logic.js:163` (« Unbekannter Status ») | todos `TODO_STATUS` (logic.js:83) ; ziele `ZIEL_STATUS` (:471) ; berichte `BERICHT_STATUS` (:880) ; org `ORG_STATUS` (:86) | **Oui, par `teil`** (le client refuse déjà un statut hors liste) | par `teil` ; mesure (fiches d'avant 02.09) |
| 6 | `ln_kv_anfragen.status` | KV4 · `state:lnanfragen` | `ln/anfrageRepository.js:85` (`offen`), `:132` (`erledigt`) | offen, erledigt | **Oui** | `status in ('offen','erledigt')` — après mesure |
| 7 | `notation_kv_eintraege.status` | KV4 · `state:notation` (notenVorschlaege, stellungnahmen, bewertungEreignisse, regeln) | `notation/repository.js:474` (`vorgeschlagen`), `:561`/`:889` (`entscheidung`), `:1189` `:1190`, `:687` (`erledigt`) | `VORSCHLAG_STATUS` (notation/logic.js:67), `STELLUNGNAHME_STATUS` (:280), `SCHULD_STATUS` (:366) ; regeln sans statut | **Oui, par `teil`** | par `teil` ; `entscheidung` à borner (vérifier qu'elle ∈ VORSCHLAG_STATUS au point d'entrée) |
| 8 | `rechnung_register_zeilen.register_status` | Reprise (12.09) · `kv:rechnreg:*` (registre Excel importé) | aucun écrivain client de la table ; la valeur vient du classeur (`ln/registerErsatz.js:43–:94` la lit, `isRegStorno`) | mot du registre : « bez. », « offen », « Storniert » (+ variantes de saisie) | **Non** (texte du fichier client) | aucun ; normaliser à la lecture |
| 9 | `fahrgemeinschaft_vorschlaege.status` | Reprise (12.09) · `state:fahrgemeinschaft_vorschlaege` ; le client écrit `fahrgemeinschaft_kv_eintraege` | aucun écrivain client de la table ; KV : `fahrgemeinschaft/repository.js:708` `:793` `:822` `:853` `:940` `:970` `:1228` `:1364` `:1451` | `FG_STATUS` (fahrgemeinschaft/logic.js:661) ; reprise : `coalesce(…,'Vorschlag')` | **Oui** (même liste que le CHECK `fahrgemeinschaften.fahrgemeinschaft_status`) | `status = any(FG_STATUS)` — après mesure |
| 10 | `fahrgemeinschaft_probleme.typ` | Reprise (12.09) · `state:fahrgemeinschaft_probleme` | aucun écrivain client de la table ; KV : `fahrgemeinschaft/repository.js:1419` (`sonstiges`), `:1457` `:1621` `:1650` (`p.typ` de l'écran) | `sonstiges` + types de l'écran (fahrer_ausgefallen, fahrzeug_problem, passagier…) | **Probable** — inventaire du composant à faire | après inventaire + mesure |
| 11 | `statistik_entscheidung_verlauf.status` | Reprise (12.09) · `state:statistik_entscheidungen` (verlauf[]) | aucun écrivain client de la table ; KV : `statistik/entscheidungen.js:102` `:103` `:234` (`Vorgeschlagen`), `:328–:329` (`w.urteil`) | catalogue du CHECK `statistik_entscheidungen.entscheidung_status_katalog` **+** urteil (`offen`, `kein_defizit`, `defizit_vermutet`, `defizit_bestaetigt`, `unbekannt`) + `'?'` (reprise) | **Oui** (union des deux, mesurée) | union ci-contre + `'?'` |
| 12 | `todo_status_verlauf.von_status` | Reprise (12.09) · `state:koordination` todos[].verlauf | aucun écrivain client de la table ; KV : `koordination/repository.js:457` `:604` `:721` `:1496` | `TODO_STATUS` | **Oui** | `von_status is null or von_status = any(TODO_STATUS)` + `'?'` |
| 13 | `todo_status_verlauf.nach_status` | idem | idem | `TODO_STATUS` + `'?'` (reprise) | **Oui** | `nach_status = any(TODO_STATUS) or nach_status = '?'` |
| 14 | `unterkuenfte.status` | Reprise (12.09) · `state:unterkunft` | aucun écrivain client de la table ; KV : `unterkunft/repository.js:1439` `:1490` (`Aktiv`), `:1471` `:1556` (`Beendet`), `:1630` (`""`, à corriger) | `UNTERKUNFT_STATUS` (unterkunft/logic.js:1090) ; reprise `coalesce(…,'Aktiv')` | **Oui** (après le `""` de `:1630`) | `status = any(UNTERKUNFT_STATUS)` |
| 15 | `unterkuenfte.typ` | Reprise · `state:unterkunft` | saisie libre de l'écran (formulaire Unterkunft) | texte libre (Hotel, Pension, Wohnung…) | **Non** (libre) | aucun |
| 16 | `kaskaden.art` | KV · `state:kaskade_journal` (`kvs_kaskaden`) | `lib/baustelleCascade.js:1046` (`KASKADE_ART_BAUSTELLE` = `baustelle_geloescht`, :54) ; autres cascades (mitarbeiter, fahrzeug : `fuhrpark/logic.js:1216`) | baustelle_geloescht, mitarbeiter_entfernt, arts Fuhrpark | **Probable** (constantes) — inventaire des cascades | après inventaire + mesure |
| 17 | `lohn_exporte.art` | Reprise (12.09, 08.10) · `state:lohnexporte` items | aucun écrivain client de la table ; KV : `dateien/lohnexport.js:226` (`art: clean(art)`, argument de l'appelant) | arts d'export (DATEV, PDF…) passées par les appelants | **Probable** — inventaire des appelants | après inventaire |
| 18 | `steuerfall_antworten.art` | Reprise (12.09) · `state:steuerfaelle` ; INSERT client fermé par la RLS (20261103180340) | aucun écrivain client de la table ; KV : `einsatzsteuerung/repository.js` (`antworten`) | arts de réponse (`FALL_ART`, einsatzsteuerung/logic.js:2048) | **Oui** (objet de constantes) | `art = any(valeurs de FALL_ART)` — après mesure |
| 19 | `dokumentationen.art` | KV · `state:dokumentationen` (`kvs_dokumentationen`) ; reprise `coalesce(…,'?')` | `dokumentation/repository.js:1136` (`spanne.art`), `:888` (`fachdaten`), `:1213` (`monat`), `:1457` (`dokumentation`) | monat, fachdaten, dokumentation, + `spanne.art` (périodes : woche/monat/quartal/jahr…) + `'?'` | **Oui** (périodes fixes) — inventaire de `spanne` | après inventaire + mesure |
| 20 | `fahrzeug_dokumente.art` | Table · Fuhrpark (KV `state:fuhrpark` → reprise 12.09) | `fuhrpark/repository.js:1844` `:1846` (démo `versicherung`), écran Fuhrpark (art choisie) | schein, versicherung, tuev, adac, protokoll, sonstiges (commentaire de la colonne, 20260724130000:116) | **Oui** | `art in ('schein','versicherung','tuev','adac','protokoll','sonstiges')` — après mesure |
| 21 | `finanz_ausgaben.typ` | Reprise (12.09) · journal des dépenses | aucun écrivain client de la table ; KV : saisie Statistik/Büro | `AUSGABE_TYPEN` (lib/geld.js:13) | **Oui** | `typ = any(AUSGABE_TYPEN)` — après mesure |
| 22 | `bericht_anlagen.typ` | Reprise (12.09) · `state:koordination` berichte[].anlagen | aucun écrivain client de la table ; KV : pièces jointes des Berichte | **MIME** (`BERICHT_ANLAGE_TYPEN`, koordination/logic.js:1318, côté écran) | **Non pour une liste** (MIME, l'écran filtre) | au plus `typ ~ '^[a-z]+/[-+.a-z0-9]+$'` |
| 23 | `dokumentregister.typ` | KV · `state:dokumentregister` (zeilen eigen) | `datencenter/registerRepository.js` (typ de la pièce, depuis la source : tb, anf, ln, re…) | catégories du Datencenter (`datencenter/quellenTeil.js:114`) | **Probable** (catégories fixes) | après inventaire des sources + mesure |
| 24 | `event_log.typ` | Journal · triggers serveur + `logEreignis` client | partout (`lib/verlauf.js`, dépôts) | ouvert (`schichten.update`, `schicht.version_erhoeht`, …) | **Non** (journal ouvert par construction) | aucun |
| 25 | `notifications.typ` | Cloches · `melde`/`glocke_*` client et serveur | partout (dépôts, `bestaetigung/repository.js:368`, `antraege`, `kraftstoff`…) | ouvert (`kraftstoff_rueckzahlung`, `schicht_zuweisung`, …) | **Non** (ouvert) | aucun |
| 26 | `schichten.typ` | Table · plan | écriture du plan (nom de chantier) | texte libre = nom de Baustelle (E3) | **Non** | aucun |
| 27 | `mitarbeiter.migration_status` | Miroir · `app:stammdaten` | Stammdaten (marque de migration) | texte libre (E3) | **Non** | aucun |

## Synthèse

- **Fermables, liste prête dans le code** (12) : 1 Kraftstoff (fait côté écrivain, E7), 2–3 Anträge, 5
  Koordination, 6 LN-Anfragen, 7 Notation, 9 FG-Vorschläge, 11 Statistik-Verlauf, 12–13 Todo-Verlauf,
  14 Unterkünfte (après `unterkunft/repository.js:1630`), 18 Steuerfall, 20 Fahrzeug-Dokumente,
  21 Finanz-Ausgaben.
- **Probables, inventaire d'écran à finir** (6) : 4 Bestätigung, 10 FG-Probleme, 16 Kaskaden, 17
  Lohnexporte, 19 Dokumentationen, 23 Dokumentregister.
- **Ouvertes par construction** (7) : 8 Register, 15 Unterkunft-Typ, 22 MIME, 24 Journal, 25 Cloches, 26
  Schicht-Typ, 27 Migration.
- Ordre conseillé : d'abord les tables **reprise** (aucun écrivain client : 9, 11–14, 18, 20, 21 — un CHECK
  n'y casse rien), puis les **KV4** une par une, chacune derrière son correctif d'écrivain et son banc (le
  modèle : Kraftstoff E7), jamais avant — sinon la fiche manque dans la table (`kv_spiegel_fehler`).
- Pour chaque CHECK : un script lecture seule sur le modèle de `scripts/kraftstoff-status-leer-trocken.mjs`
  (compte par famille, valeurs hors liste), staging puis prod, `NOT VALID`, puis `VALIDATE` quand le compte est 0.
