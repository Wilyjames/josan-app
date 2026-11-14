# Interrupteur `fuhrpark:schaden_nur_eigenes_fahrzeug` (AUS par défaut) — RETRAIT DE DROIT

**T02 ②**, décision M1 du 12.11.2026 08:07Z, porteur M1.ba-05. Ce retrait de droit est fermé derrière un interrupteur AUS, selon la règle « aucun droit d'accès retiré sans interrupteur AUS ».

## Le trou
La règle propre de `state:fuhrpark` (`ereignisse` : `nur_neu`, `eigen: id:meldungMaId`, migration 20261027035900) laisse une session Mitarbeiter ajouter une panne sur **n'importe quel** véhicule, en écrivant le blob par `app_state_eigen_schreiben`. La porte `fuhrpark_schaden_melden` juge le véhicule, mais ce chemin direct ne le juge pas.

## Ce qu'il fait
- **AUS** (défaut) : rien ne change, l'écriture directe passe comme aujourd'hui.
- **EIN** : le déclencheur `trg_15f_app_state_fuhrpark_schaden` (BEFORE INSERT OR UPDATE sur `app_state`, clé `state:fuhrpark`) refuse, avec 42501 « Dieses Fahrzeug hast du nicht genutzt », toute ligne neuve d'`ereignisse` ajoutée par une session Mitarbeiter sur un véhicule qu'elle n'a pas utilisé.
  - « Utilisé » suit la même règle que la porte : attribué, Zuordnung, PV non révoqué, ou Fahrgemeinschaft où le MA est conducteur ou passager.
  - Les sessions bureau, les semis et `service_role` ne sont pas jugés.
  - La panne d'aujourd'hui sur SON véhicule attribué passe.

## Prérequis
Migration `20261113432330_fuhrpark_schaden_jedes_fahrzeug.sql`, partie ②. Elle crée `fuhrpark_schaden_genutzt`, `app_state_fuhrpark_schaden_garde` et le déclencheur, puis réaligne la sonde des déclencheurs (`dokumente_probe_wachen_angleichen`).

## Allumer / éteindre
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"fuhrpark:schaden_nur_eigenes_fahrzeug":"an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'fuhrpark:schaden_nur_eigenes_fahrzeug' where key = 'read_from';
```
L'interrupteur ne sert qu'à juger : l'éteindre rend le droit d'aujourd'hui sur-le-champ, sans redéploiement.

## Preuve avant d'allumer en prod (A, après la preuve)
En staging, avec l'interrupteur EIN et un profil MA :
1. une panne sur son véhicule attribué : acceptée ;
2. une panne par la porte sur un véhicule du pool pris par PV : acceptée ;
3. une écriture directe sur un véhicule jamais utilisé : 42501, rien écrit ;
4. on éteint, et la même écriture repasse.

## Banc
`src/__tests__/t02-schaden/t02-schaden-pglite.test.js` ⑧ : AUS acceptée, EIN refusée, EIN sur un véhicule utilisé acceptée, la porte passe sous la garde.
