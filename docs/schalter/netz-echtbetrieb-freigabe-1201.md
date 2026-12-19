# `netz:echtbetrieb_freigabe` — Schalter `netz:echtbetrieb_freigabe` — Freigabe des echten Betriebs des Netz-Motors (condition 2(d) de M3)

01.12.2026, M9 (Los „netz-steuerung-6“, réserve M3 (2)). Migration `20261201003900_netz_steuerung_6.sql`
(`netz_motor_einstellungen_setzen`), inverse dans `supabase/rollback/`. Standard **AUS** (clé absente). Ne s'allume QUE
sur la **décision écrite de la propriétaire**, puis GO de M3.

## Was der Schalter tut
- **AUS (fehlt)** : `netz_motor_einstellungen_setzen` refuse `{ "testmodus": false }` — 55000 « Echtbetrieb nicht
  freigegeben: testmodus=false erst nach der schriftlichen Entscheidung (netz:echtbetrieb_freigabe) ». Donc aussi
  `netz_steuerung_anwenden` et `netz_steuerung_zurueck` (vers une version en réel). `testmodus: true` reste libre.
- **AN** : le réglage `testmodus=false` redevient possible — toujours par les voies habituelles (sous
  `netz:steuerung_1201` : simulé, motivé, versionné).
- Garde (serveur) : `coalesce((select value->>'netz:echtbetrieb_freigabe' from public.app_config where key='read_from'),'') = 'an'`.
- **Depuis 20261201004100, remettre la clé AUS renvoie IMMÉDIATEMENT en test** : `netz_motor_testmodus()` rend `true`
  dès que la clé n'est plus « an », quel que soit le réglage stocké — le passage suivant du moteur est un passage de test,
  aucun geste réel ni aucune cloche ne part. (Avant 004100, la clé n'éteignait rien d'elle-même ; cette phrase ne vaut
  plus.) Pour que le RÉGLAGE dise aussi « test », remettre `testmodus` à `true` par la Steuerung (une descente, libre).
- `service_role` reste admin (écriture directe de `netz_motor_einstellungen`, hors RPC) : la garde vise les comptes de
  l'application.

## Einschalten (M3, nach schriftlicher Entscheidung)
```sql
update public.app_config set value = value || '{"netz:echtbetrieb_freigabe": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
`value - 'netz:echtbetrieb_freigabe'` : sofort AUS (testmodus=false wieder verweigert). Inverse 003900 (nie automatisch) :
voir `netz-steuerung-1201.md`, « Nachbesserung 6 » (refuse 55000 tant qu'une clé `netz:*` est « an »).

## Bank
`src/lib/zwilling/__tests__/netz-steuerung-6-1201-pglite.test.js` (2) (UTC und Berlin).

## Défense en profondeur (décision M3, 01.12 · migration 20261201004100)

- `netz_motor_testmodus()` rend **true** tant que `netz:echtbetrieb_freigabe` n'est pas « an », **quel que soit le réglage
  stocké**. Un `testmodus: false` déjà présent dans `netz_motor_einstellungen` (écrit directement par la clé de service)
  ne vaut donc rien sans la décision écrite : le moteur reste en test, aucune cloche ne part.
- Le verlauf rend `schalter.echtbetrieb_freigabe` (booléen) ; le jumeau (`reglerSimulation.js`) rejoue en test tant
  qu'elle n'est pas posée (absente = non posée), comme le serveur.
- Banc : `src/lib/zwilling/__tests__/netz-steuerung-6-1201-pglite.test.js` (5) — réglage `testmodus=false` stocké, clé
  AUS, trois passages : tous « test », aucune action réelle, aucune cloche ; rouge sans 004100.
- Retour : inverse `supabase/rollback/20261201004100_netz_testmodus_freigabe_inverse.sql` (55000 tant qu'une clé
  `netz:*` est « an »), à jouer AVANT celui de 003900.

## service_role reste administrateur (accepté par M3, 01.12)

La clé de service (`service_role`) peut écrire directement dans les tables du réseau, hors des portes RPC : c'est la clé
du serveur, elle n'est **jamais** dans le client (navigateur). Les gardes de ce lot visent les comptes `authenticated`
(portes) ; contre une écriture directe de la clé de service, la lecture (`netz_motor_testmodus()`, 004100) et la
pseudonymisation du verlauf (003900) restent en défense.

## Retour arrière de 004100 (relecture M3, 01.12)

L'inverse de 004100 rend `netz_motor_testmodus()` telle que 20261201001000 la pose : le test ne dépend plus que de
`netz:testmodus_1201` et du **réglage**. Un `testmodus=false` stocké redeviendrait donc effectif dès que
`netz:testmodus_1201` est AUS. **Avant cet inverse : remettre d'abord le réglage `testmodus` à `true`** (Steuerung, une
descente) et vérifier `select werte -> 'testmodus' from public.netz_motor_einstellungen where id = 1` = `true` ; toutes
les clés `netz:*` AUS (l'inverse refuse sinon, 55000) ; puis inverse 004100, puis 004000, 003900… (voir la fiche
netz-motor-1201.md, « Nachbesserung 6 » (5)).
