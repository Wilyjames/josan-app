# Interrupteur `rechnung.register_v5` — Rechnungsausgang « Tracker v5 », fusion, plusieurs factures par Schicht

13.11.2026, M3.rech (hotfix demandé par le propriétaire, express n° 3). Client seul, aucune migration, aucune table neuve.
La valeur que le code lit : `"an"` (`schalterAn("rechnung.register_v5")`, `src/data/backendFlag.js`). Absente ou autre valeur = AUS.

Code : `src/modules/ln/registerV5.js` (lecteur v5, fusion, fiche d'un numéro, propositions par A-Nr.),
`src/modules/ln/registerErsatz.js` (question avant l'écriture), `src/modules/ln/erloesSchicht.js` +
`erloesSchichtRepository.js` (plusieurs numéros par Schicht), `src/lib/geld.js` (`buildGeld` : index des numéros en plus),
`src/modules/ln/components/ErloesSchirm.jsx` + `ErloesMehrfach.jsx` (écran), `src/legacy/App.jsx` `FinanzenView#upReg`
(3 lignes remplacées, jeton M1).
Banc : `src/modules/ln/__tests__/hotfix-1113-register-v5.test.js` (faux classeur construit dans le banc ; EIN et AUS).

## AUS (défaut, état de prod)
Tout comme avant : « Register hochladen » lit avec `parseRegister` et REMPLACE `state:rechnreg` (question « ersetzen ») ;
une seule facture par Schicht ; le toast d'avant mot pour mot.

## EIN (`"an"`)
1. **Lecture du tableau v5** (Tab « Daten » → Register hochladen) : seuls les onglets de mois (Januar … Dezember) et
   d'archive (« 2025 ») sont lus ; Übersicht, Fälligkeit, Hilfsdaten sont ignorés. L'en-tête est la ligne dont la colonne A
   vaut « Nummer » (ligne 7 en 2026, ligne 3 en « 2025 ») ; les colonnes se lisent par leur NOM. Lignes vides et « SUMME »
   ignorées. L'argent passe toujours par `parseRegister` (seul lecteur d'argent). En plus : Leistungszeitraum en texte,
   Monat, Bestellnummer, Kürzung, Skonto, Skonto %, Einheit, Info 1–5, Alarm, Tage.
   Storno : colonne Status (« storniert… »), ou numéro listé dans l'onglet Stornobearbeitung (colonne « Nummer » /
   « Storno-Nr. »), avec le numéro de remplacement lu dans Ersatz-Zuordnung (colonnes « Storno… » et « Ersatz… »).
   Un classeur qui n'est pas un v5 est lu comme avant.
2. **Actualiser = fusionner** par numéro : neuve → ajoutée ; connue et changée → mise à jour, l'ancienne valeur dans
   `historie` de la ligne ; absente du nouveau fichier → GARDÉE (`nichtMehrImRegister`). Les Zuordnungen ne bougent pas.
   La question avant l'écriture et le toast disent le bilan : X neu, Y aktualisiert, Z unverändert,
   W nicht mehr im Register (behalten), et les factures nouvellement stornées.
3. **Zuordnung par numéro** (Statistik › Wirtschaft et LN-Management › Rechnungen, écran « Erlös je Schicht ») : on tape ou
   choisit le numéro, la fiche montre Datum, Objekt, Leistungszeitraum, Netto, Brutto, Eingegangen, Offen, Kunde, Baustelle,
   Bestellnummer, Fälligkeit, Status. Les numéros dont l'Objekt porte l'A-Nr. de la Schicht sont proposés.
4. **Plusieurs factures** par Schicht (liste ; `state:erloeszuordnung[<schicht>] = { nr, nrs:[…] }`, `nr` = le premier pour
   les lecteurs d'avant) et pour toutes les Schichten d'une Baustelle d'un coup. Le retrait vise UN numéro, avec Begründung.
   Le Geldeingang de la Baustelle = la somme de ses factures ; une facture posée sur plusieurs Schichten se répartit UNE fois
   (`buildGeld`, même euro que Statistik et Cockpit). Une facture stornée ne compte plus, elle reste visible « storniert ».

Aucun droit ne change (`schreiben.erloes_zuordnung` comme avant). Aucune donnée n'est effacée.

## Avant d'allumer
- Charger UNE fois le vrai fichier en staging et lire le bilan : les noms d'onglets et la colonne « Nummer » en A doivent
  être reconnus ; vérifier que les colonnes des onglets Stornobearbeitung / Ersatz-Zuordnung sont bien lues (leur format
  exact n'était pas connu au banc : en-têtes supposés « Nummer »/« Storno-Nr. » et « Ersatz-Nr. »).
  Mise à jour 13.11 22:20Z (en-têtes réels donnés par le propriétaire, aucune donnée) : Stornobearbeitung en-tête ligne 10
  « Nr. | Datum | … | Ersatz 1 | Datum | Brutto (€) | Status | Ersatz 2 … » ; Ersatz-Zuordnung en-tête ligne 9
  « Nr. | Storno-Nr. | … | Ersatz-Nr. 1 … Ersatz-Nr. 4 | … ». Lus par le banc (cas « VRAI classeur ») : « Storno-Nr. » passe
  avant « Nr. » (n° de ligne), les quatre « Ersatz » sont gardés (ersatzNrs). Le chargement en staging reste à faire.
- Le premier chargement v5 sur un registre de l'ancien format compte les colonnes nouvelles comme « unverändert ».

## Allumer
```sql
update public.app_config set value = value || '{"rechnung.register_v5": "an"}'::jsonb where key = 'read_from';
select value->>'rechnung.register_v5' from public.app_config where key = 'read_from';   -- attendu : an
```
Le cache client se relit toutes les 5 minutes.

## Retour
```sql
update public.app_config set value = value - 'rechnung.register_v5' where key = 'read_from';
```
Après un retour : les lignes fusionnées restent dans `state:rechnreg` (champs en plus ignorés par les lecteurs d'avant) ;
les numéros en plus d'une Schicht (`nrs`) restent stockés mais ne comptent plus (seul `nr` compte, comme avant).
