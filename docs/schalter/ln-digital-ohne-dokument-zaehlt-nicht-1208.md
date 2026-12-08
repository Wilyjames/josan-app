# Interrupteur `ln:digital_ohne_dokument_zaehlt_nicht_1208` (M3, 08.12.2026)

Ordre de la propriétaire (08.12) : « digital n'existe plus » — un LN « digital » sans document ne doit plus compter comme LN.

- Où : `app_config.read_from["ln:digital_ohne_dokument_zaehlt_nicht_1208"]`. `"an"` seul allume ; absent ou autre valeur : AUS.
- Code : `src/modules/ln/digitalOhneDokument.js` (`lnDigitalOhneDokumentAn`, `lnRecZaehltNicht`, `abgeleitetZaehlt`), lu par
  `ln/logic.js` (`mapStatus`, `lnVorhanden`, `deckenderLn`, `lnRecMitInhalt`), `ln/dossier.js`, `ln/lnTafelStand.js`,
  `ln/anfrageErfuellt.js`, `ln/postfachAdapter.js`.

## AUS (défaut)
Comme hier : un rec `st: "digital"` sans fichier vaut « eingereicht », couvre, est « reçu » ; un LNW du plan non signé (`abgeleitet`) vaut LN existant.
Seule différence sans clé : la coquille de la migration 20261208001000 (`st: ""` + `korrektur_1208`, sans fichier) se lit comme l'absence de rec.

## AN
- `st: "digital"` sans `fileId` ni `dateien` : lu comme absent → « angefordert » / « LN fehlt » (KPI, Ohne LN, clôture, Tafel, Postfach, Anfrage).
- LNW du plan non signé (`abgeleitet`) : n'est plus « LN vorhanden ». Signé (`unterschrieben`) ou accepté : inchangé.
- Un « digital » qui porte un fichier reste une pièce.

## Données
Migration `supabase/migrations/20261208001000_ln_digital_ohne_dokument_korrektur.sql` (UPDATE seul, idempotente), inverse
`supabase/rollback/20261208001000_ln_digital_ohne_dokument_korrektur_inverse.sql`. Cloche LN-Management
« LN fehlt — digital ohne Dokument zurückgesetzt » par Baustelle et KW (`ln-digital-1208:<semaine>|<bloc>`).

## Bancs
`src/__tests__/m3-ln-digital-weg-1208/` (logique AN/AUS, écran MA, migration PGlite).

## Retour arrière
Retirer la valeur ; l'inverse de la migration rend « digital » aux coquilles intactes.
