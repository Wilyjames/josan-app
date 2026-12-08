# Interrupteur `ln:digital_ohne_dokument_zaehlt_nicht_1208` (M3, 08.12.2026)

Ordre de la propriétaire (08.12) : « enlève le bouton digital côté Mitarbeiter, et tous les Baustellen dont un LN digital a été
zugeordnet doivent être corrigés » — le mode « digital » n'existe plus : un LN « digital » sans document ne doit plus compter.

- Où : `app_config.read_from["ln:digital_ohne_dokument_zaehlt_nicht_1208"]`. `"an"` seul allume ; absent ou autre valeur : AUS.
- Code : `src/modules/ln/digitalOhneDokument.js` (`lnDigitalOhneDokumentAn`, `lnRecZaehltNicht`), lu par `ln/logic.js`
  (`mapStatus`, `deckenderLn`, `lnRecMitInhalt`), `ln/dossier.js`, `ln/lnTafelStand.js`, `ln/anfrageErfuellt.js`,
  `ln/postfachAdapter.js`, `ln/managementRepository.js` (`neuZuordnen`).
- Cette clé ne couvre QUE les « digital » sans document. Le LNW du plan non signé (`abgeleitet`) a sa clé à part :
  `ln:abgeleitet_zaehlt_nicht_1208` (docs/schalter/ln-abgeleitet-zaehlt-nicht-1208.md).

## AUS (défaut)
Comme hier : un rec `st: "digital"` sans fichier vaut « eingereicht », couvre, est « reçu ». Seule différence sans clé : la
coquille de la migration 20261208025500 (`st: ""` + `korrektur_1208`, sans fichier) se lit comme l'absence de rec.

## AN
- `st: "digital"` sans `fileId` ni `dateien` : lu comme absent → « angefordert » / « LN fehlt » (KPI, Ohne LN, clôture, Tafel,
  Postfach, Anfrage) ; « Neu zuordnen » accepte cette journée comme cible et n'y recopie pas `st: "digital"`.
- Un « digital » qui porte un fichier reste une pièce.

## Données
Migration `supabase/migrations/20261208025500_ln_digital_ohne_dokument_korrektur.sql` (UPDATE seul, idempotente, trace
`log_event` `ln.digital_korrektur_1208`), inverse `supabase/rollback/20261208025500_ln_digital_ohne_dokument_korrektur_inverse.sql`.
Cloche LN-Management « LN fehlt — digital ohne Dokument zurückgesetzt » par Baustelle et KW (`ln-digital-1208:<semaine>|<bloc>`,
ziel `view: ln`) : c'est la liste des Baustellen corrigées.

## Procédure de pose (dans cet ordre)
1. **Hors des heures de travail** (soir ou week-end : aucun Mitarbeiter ne dépose).
2. Poser d'abord `read_from["ln_ma_digital"] = "aus"` : les PWA encore en cache (ancien bouton) ne peuvent plus écrire de
   « digital » — la porte serveur le refuse.
   `update public.app_config set value = value || '{"ln_ma_digital":"aus"}'::jsonb where key = 'read_from';`
3. Puis la migration 20261208025500 (elle compte, corrige et sonne une cloche par Baustelle/KW au LN-Management).
4. Puis, avec l'accord de la propriétaire, la clé :
   `update public.app_config set value = value || '{"ln:digital_ohne_dokument_zaehlt_nicht_1208":"an"}'::jsonb where key = 'read_from';`

## Bancs
`src/__tests__/m3-ln-digital-weg-1208/` (logique AN/AUS des deux clés, écran MA, Neu zuordnen, migration PGlite).

## Retour arrière
`update public.app_config set value = value - 'ln:digital_ohne_dokument_zaehlt_nicht_1208' where key = 'read_from';`
L'inverse de la migration rend « digital » aux coquilles intactes.
