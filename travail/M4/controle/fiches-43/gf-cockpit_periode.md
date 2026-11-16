# Interrupteur `gf:cockpit_periode` — période réglable dans le GF-Cockpit (GF-06)

Fiche écrite par M6 (16.11, 09:48Z) sur 8b2c35a640 (= prod du 43 + hotfix Stunden, hotfix pas encore posé ; les fichiers GF sont identiques à la prod 4672bbf22b), pour la V2 (M4 g62w, demande du propriétaire « profil GF »). À reporter dans docs/schalter/ au 44.
**Position par défaut : AUS.** Écran GF (pas de paie, aucun droit ajouté ni retiré). Valeur d'allumage lue dans le code : `"an"` (`koordination/gfPeriode.js:20` GF_COCKPIT_PERIODE_SCHALTER, lu `:25`, via `schalterAn` de data/backendFlag.js).

## Ce qu'il change
| | AUS (aujourd'hui) | AN |
|---|---|---|
| Écran | écran d'aujourd'hui (année en cours) | choix de période avec ‹ › dans le cockpit ; saut vers la Quartalsbilanz pour qui a `rentab` (`legacy/App.jsx:12680` QuartalView) |
0 migration, aucune donnée écrite à la bascule.

## Bascule et retour arrière
```sql
-- AN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"gf:cockpit_periode":"an"}'::jsonb where key = 'read_from';
-- AUS (retour)
update public.app_config set value = value - 'gf:cockpit_periode' where key = 'read_from';
```
Retour : l'écran revient à l'année en cours ; rien n'est stocké. Absent ou autre valeur que `"an"` : AUS.

## Bancs
`src/modules/koordination/__tests__/gf06-cockpit-periode.test.jsx` (AUS par défaut).
