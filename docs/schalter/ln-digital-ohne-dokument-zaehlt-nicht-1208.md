# Interrupteur `ln:digital_ohne_dokument_zaehlt_nicht_1208` (M3, 08.12.2026)

Ordre de la propriétaire (08.12) : « enlève le bouton digital côté Mitarbeiter, et tous les Baustellen dont un LN digital a été
zugeordnet doivent être corrigés » — le mode « digital » n'existe plus : un LN « digital » sans document ne doit plus compter.

- Où : `app_config.read_from["ln:digital_ohne_dokument_zaehlt_nicht_1208"]`. `"an"` seul allume ; absent ou autre valeur : AUS.
- **État livré : AN** (règle de la propriétaire du 08.12 : rien n'est livré éteint). La clé reste le bouton de retour.
- Code : `src/modules/ln/digitalOhneDokument.js` (`lnDigitalOhneDokumentAn`, `lnRecZaehltNicht`), lu par `ln/logic.js`
  (`mapStatus`, `deckenderLn`, `lnRecMitInhalt`), `ln/dossier.js`, `ln/lnTafelStand.js`, `ln/anfrageErfuellt.js`,
  `ln/postfachAdapter.js`, `ln/managementRepository.js` (`neuZuordnen`).
- Cette clé ne couvre QUE les « digital » sans document. Le LNW du plan non signé (`abgeleitet`) n'est PAS touché : ce point
  dépassait l'ordre ; il a été retiré de la branche (décision de la coordinatrice, 08.12) et n'a pas de clé.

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
4. Puis l'allumage (état livré) :
   `update public.app_config set value = value || '{"ln:digital_ohne_dokument_zaehlt_nicht_1208":"an"}'::jsonb where key = 'read_from';`
5. Vérification : `select value->>'ln:digital_ohne_dokument_zaehlt_nicht_1208', value->>'ln_ma_digital' from public.app_config where key = 'read_from';`
   → `an`, `aus`.

## Paie
Sous AN, aucun montant de paie ne change : la paie (`lib/lohn.js`, Lohnabrechnung) ne lit ni `mapStatus`, ni `deckenderLn`,
ni `lnRecMitInhalt`, ni le Postfach ; le banc `agenten-szenario-99` garde Lohn et Abschluss bytegleich autour de « Neu zuordnen ».

## Bancs
`src/__tests__/m3-ln-digital-weg-1208/` (logique AN/AUS, lecture de la carte `read_from`, écran MA, Neu zuordnen, migration PGlite).

## Retour arrière
1. La clé : `update public.app_config set value = value - 'ln:digital_ohne_dokument_zaehlt_nicht_1208' where key = 'read_from';`
2. Si les données doivent revenir aussi : `supabase/rollback/20261208025500_ln_digital_ohne_dokument_korrektur_inverse.sql`
   (rend « digital » aux coquilles intactes ; les cloches sont retirées).
3. `ln_ma_digital` reste `aus` : le bouton n'existe plus côté Mitarbeiter.
