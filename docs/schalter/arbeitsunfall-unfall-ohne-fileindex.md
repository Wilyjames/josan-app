# Interrupteur `arbeitsunfall:unfall_ohne_fileindex` — une photo d'accident n'entre pas dans l'index commun des fichiers (FAUTE-ARBEITSUNFALL-01c)

13.11.2026 · audit métier ba-04, fiche FAUTE-ARBEITSUNFALL-01c (m1/audit-ba04-1112 @331c2b615e). Client seul : `src/lib/files.js`
(`UNFALL_OHNE_INDEX_SCHALTER`, `dateiIndexieren`). Aucune migration.

**Position par défaut : AUS.** La correction retire une vue (l'id de la pièce dans `state:fileindex`, lu par les 15 profils Dispo).

## Ce qu'il change
| | AUS (aujourd'hui, la prod) | AN |
|---|---|---|
| dépôt `file:unfall-<uuid>` | binaire + ligne dans `state:fileindex` | binaire seul ; aucune ligne d'index |
| tout autre id (AU, LN, Beleg, photo…) | binaire + ligne | inchangé (le préfixe est testé AVANT de lire l'interrupteur) |
| ligne différée hors ligne (`dateiIndexNachholen`) | écrite au retour du réseau | sautée pour `unfall-…`, la file continue |

## Aujourd'hui, rien n'est déposé sous ce préfixe
Le wagon arbeitsunfall v2 (M1.ba-19, m1/ba-19-arbeitsunfall-v2-1113) envoie `fotoDatei: null` (repli a de FAUTE-ARBEITSUNFALL-01) :
aucune photo ne part. La garde ne sert que si le champ photo revient.

## Avant d'allumer (conditions)
1. La sauvegarde doit prendre ces pièces par le registre (`arbeitsunfaelle.foto_datei`) : l'index est la seule porte de
   `lib/backup.js` vers les binaires (R21). Sous AN, une photo d'accident sans ligne ne serait pas restaurée.
2. `fileindex.js` (`verwaisteDateien`, SystemLupe) comptera ces pièces comme « fichier sans ligne » là où les clés se
   listent (démo, sauvegarde, export). C'est attendu ; à exempter dans le même lot que le point 1.
3. Le contenu reste jugé côté serveur par 418640 (`arbeitsunfall:foto_nur_verbandbuch`).
Sans photo déposée (état actuel), l'allumage ne change rien de visible.

## Allumer
Ordre : code en prod → staging → preuve → prod.
```sql
update public.app_config set value = value || '{"arbeitsunfall:unfall_ohne_fileindex": "an"}'::jsonb where key = 'read_from';
```
La valeur lue par le code est `an` (`schalterAn`, `git grep UNFALL_OHNE_INDEX_SCHALTER`).

## Retour
```sql
update public.app_config set value = value - 'arbeitsunfall:unfall_ohne_fileindex' where key = 'read_from';
```
Les pièces déposées sous AN restent sans ligne : `fileindexZeilenPruefen` / la cascade ne les voient pas ; les réindexer à la main
par `dateiIndexieren(id)` (ids lus dans `arbeitsunfaelle.foto_datei`).

## Bancs
- `src/lib/__tests__/fix-au01c-fileindex.test.js` (AN, 6 tests ; 4 rouges sur ee18deeb2c, verts ici)
- `src/lib/__tests__/fix-au01c-fileindex-aus.test.js` (AUS = la prod, vrai backendFlag ; vert sur ee18deeb2c et ici)
- Le banc serveur de la fiche (`faute-arbeitsunfall-01-foto.rouge`, test 3) écrit l'index à la main comme le faisait saveFile :
  il ne peut pas passer au vert par un correctif client ; il reste la mesure du risque serveur (juge des fichiers).
