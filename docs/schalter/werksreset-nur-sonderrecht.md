# Interrupteur `read_from["werksreset.nur_sonderrecht"]` — AUS-08 (M2.chef-serveur-2, 11.11.2026)

Migration : `supabase/migrations/20261111429520_aus08_werksreset_nur_sonderrecht.sql` (greffe marquée `/* 20261111429520 AUS-08 */`)
Banc : `src/__tests__/m2-audit-serveur/aus-06-08-anciens-constats.test.js`, bloc « AUS-08 ».
Constat : audit M2.audit-serveur AUS-08 (ancien AUDIT-BUSINESS K4 38#7), classé « à trancher ».

## Ce que c'est
`werksreset_tabellen` (dernière définition : 20260912370000, l.54) vide les tables de classe `betrieb`. Sa porte vérifie `authorize('config.write')`.
En production, `config.write` est porté par **administrator et geschaeftsfuehrung**. `sonder.werksreset` (rechte_katalog, 20261028030000 l.240 et 495) n'est porté que par **administrator**.

Côté client, tout exige `sonder.werksreset` :
- `src/modules/demo/global.js:58` (`nurMaster`, avant l'appel RPC l.889) ;
- `src/lib/backup.js:1043` ;
- `src/modules/einsatzsteuerung/saat.js:694` (`saatSichtbar`, qui montre SaatPanel).

Le bouton est dans `DiagnoseView` (vue `diagnose`, Administrator seul, `src/lib/roles.js` DISPO_ALLOW). La GF n'a pas de bouton, mais elle déclenche le Werksreset par un appel REST direct (banc : trocken « ok »).

## AUS (défaut : pas de champ dans `read_from`)
La porte juge `config.write`, mot pour mot comme aujourd'hui.

## EIN
La porte juge `sonder.werksreset`. Le message (`42501`, « Diese Rolle darf keinen Werksreset ausloesen ») ne change pas.

## Qui perd quoi (droits de production)
| rôle | AUS | EIN |
|---|---|---|
| administrator (master) | oui | oui |
| geschaeftsfuehrung (chefin) | **oui (appel direct)** | **non** : c'est le seul rôle qui perd |
| autres | non | non |

La GF ne perd aucun écran, puisqu'aucune vue ne lui offre ce geste.

## Écart client constaté (à corriger côté client, rien n'est touché ici)
`src/modules/diagnose/components/DiagnoseView.jsx:1073` appelle `werksReset(adminName() || "Administrator", "master", a.text)` avec le rôle **écrit en dur** `"master"`. La garde `nurMaster` (`global.js:58`) juge donc toujours « master », jamais le rôle de la session.
Aujourd'hui l'écart est sans effet : la vue `diagnose` est réservée à l'Administrator.
Correctif attendu : passer le `drole` de la session, comme les autres boutons d'administration.

À noter, hors de ce lot : `wiederherstellung_tabellen` (restauration, que le catalogue range aussi sous `sonder.werksreset`) juge encore `config.write`.

## Basculer (staging d'abord, puis prod ; A seul)
```sql
update public.app_config set value = value || '{"werksreset.nur_sonderrecht":"ein"}'::jsonb where key = 'read_from';
```

## Revenir (immédiat)
```sql
update public.app_config set value = value - 'werksreset.nur_sonderrecht' where key = 'read_from';
```

## Rollback complet
Recréer la fonction en remplaçant la condition greffée par `if not (select public.authorize('config.write')) then`.
