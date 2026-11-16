# Interrupteur `gf:profil_v2` — profil Geschäftsführung (menu GF, GF-01/02, gf38)

Fiche écrite par M6 (16.11, 09:48Z) sur 8b2c35a640 (= prod du 43 + hotfix Stunden, hotfix pas encore posé ; les fichiers GF sont identiques à la prod 4672bbf22b), pour la V2 (M4 g62w, demande du propriétaire « profil GF »). À reporter dans docs/schalter/ au 44.
**Position par défaut : AUS.** Écran GF (pas de paie, aucun droit ajouté ni retiré). Valeur d'allumage lue dans le code : `"an"` (`koordination/gfKontrolle.js:25` GF_PROFIL_SCHALTER, lu `:28` gfProfilV2An ; menu `legacy/App.jsx:4040` gfMenuGruppe ; accueil `lib/roles.js:670`, via `schalterAn` de data/backendFlag.js).

## Ce qu'il change
| | AUS (aujourd'hui) | AN |
|---|---|---|
| Écran | menu NAVG d'aujourd'hui, au caractère près | pour chefin : cockpit GF en tête (4 écrans en onglets), puis PLANUNG / KOMMUNIKATION / UNTERKUNFT & FAHRTEN copiés de NAVG ; aucun droit retiré ni ajouté (ordre du propriétaire « sort tout du menu sauf Disposition et Kommunikation ») |
0 migration, aucune donnée écrite à la bascule.

## Bascule et retour arrière
```sql
-- AN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"gf:profil_v2":"an"}'::jsonb where key = 'read_from';
-- AUS (retour)
update public.app_config set value = value - 'gf:profil_v2' where key = 'read_from';
```
Retour : le menu redevient NAVG au prochain rendu (carte relue toutes les 5 min) ; rien n'est stocké. Absent ou autre valeur que `"an"` : AUS.

## Bancs
`src/modules/koordination/__tests__/gf38-l6-menu.test.js`, `gf38-aus-bit-genau.test.jsx` (AUS au bit près), `gf38-abteilungs-kontrolle.test.js`.
