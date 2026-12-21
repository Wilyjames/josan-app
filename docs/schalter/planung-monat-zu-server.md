# Interrupteur · `read_from["planung:monat_zu_server"]` — le mois clos du planning fermé au serveur

M2.t-urgent, T14, 12.11.2026. Migration `20261112431130_m2_t14_plan_monat_zu_server.sql` (numéro donné par A, NUMEROS.md). **Standard AUS** (clé absente). Seul A bascule : staging d'abord, puis prod.

## Pourquoi
Le mois clos (Abschluss « geschlossen ») n'était fermé que dans l'écran (`App.jsx:7608`, `tagGesperrt`). `plan_woche_schreiben`, `plan_woche_schreiben_zeile` et l'écriture REST de `app_state` `plan:week:*` ne regardaient pas le mois : un appel direct, un client ancien ou un rejeu hors ligne pouvait réécrire des heures déjà payées.

## Ce que fait EIN (sessions de comptes ; service_role et sessions SQL : inchangés)
- `plan_woche_schreiben` (nouvelle enveloppe ; l'ancienne s'appelle `plan_woche_schreiben_monat_vorher`, sans EXECUTE client) : si un jour de la semaine tombe dans un mois clos (`lohnmonat_geschlossen`, la lecture de la paie), l'image de ces jours (heures, Kunde, LN, statut, personnes, matériel, champs du Kasten) doit rester la même. Sinon **rien n'est écrit** et la réponse est `{ ok:false, code:"monat_geschlossen", meldung:"Monat 2026-10 ist abgeschlossen — keine Änderung mehr möglich. Zuerst den Monat wieder öffnen.", monate, woche, gelesen }`. `plan_woche_schreiben_zeile` passe par là (aucune copie KV en cas de refus).
- `app_state` `plan:week:*` (déclencheurs `trg_14_plan_week_monat_zu` et `_weg`) : la même règle pour la copie KV → 42501 avec la même phrase.
- Permis : les jours d'un mois ouvert, un Kasten neuf qui n'a rien un jour clos, la semaine réécrite à l'identique, le changement de sid/stand/gesendet.
- Réouverture officielle (Abschluss « wieder öffnen ») : le mois n'est plus clos → l'écriture passe.
- L'écran (`src/data/repositories/planung.js`) affiche la phrase du serveur, qui nomme le mois, et ne rejoue pas ce refus.

## Droit retiré
Aucun droit nommé ne change. Un geste est retiré à tout compte qui écrit le plan (`plan.write` et les profils « une colonne ») : changer un jour d'un mois clos HORS des chemins de l'app (REST, client ancien, rejeu hors ligne, client resté ouvert sur une semaine archivée). L'écran refusait déjà ce geste. La réouverture officielle du mois le rend.

## Avant de basculer (lecture seule, à faire par A sur la base)
Les semaines du planning qui touchent un mois clos (ce sont celles que la porte gardera) :
```sql
select count(*) as wochen_im_geschlossenen_monat
  from public.plan_wochen w
 where w.deleted_at is null and w.monday is not null
   and cardinality(public.plan_monat_zu_monate(w.monday)) > 0;
```
Les mois clos aujourd'hui (pour le message au propriétaire) :
```sql
select count(*) as geschlossene_monate
  from public.monatsabschluesse where kanal = 'baustelle' and status = 'geschlossen';
```
Vérifier aussi qu'aucune clé `planung:monat_zu_server` n'est déjà posée :
```sql
select value ? 'planung:monat_zu_server' as schon_da from public.app_config where key = 'read_from';
```

## Basculer
```sql
update public.app_config set value = value || '{"planung:monat_zu_server": "ein"}'::jsonb where key = 'read_from';
```
Contrôle juste après (staging), avec un compte Dispo : une semaine d'un mois ouvert s'écrit ; une heure d'un jour d'un mois clos → message « Monat … ist abgeschlossen » et rien d'écrit ; le mois rouvert → l'heure s'écrit.

## Retour
```sql
update public.app_config set value = value - 'planung:monat_zu_server' where key = 'read_from';
```
Effet immédiat (la porte relit l'interrupteur à chaque appel).

## Coût
AUS : une lecture de `app_config` par écriture. EIN : rien de plus pour une semaine sans jour clos ; pour une semaine qui touche un mois clos, deux relectures des tables de cette semaine.

## Banc
`src/__tests__/t14-1112/plan-monat-zu-server-pglite.test.js` (16 verts ; sans la migration, `T14_OHNE=1` : 8 rouges) et `src/data/__tests__/t14-plan-monat-geschlossen-meldung.test.js` (2 verts ; sans le changement de `planung.js` : 2 rouges).
