# Interrupteur `projekte:nachtrag_storno` — storniert un Nachtrag déjà genehmigt (PN-10)

Fiche écrite par M6 (16.11, 09:2xZ) sur le gel 4672bbf22b, pour la V1 du 43 (M4 d4ay). À reporter dans docs/schalter/ au 44.
**Position par défaut : AUS.** Écran (pas de paie). Valeur d'allumage lue dans le code : `"an"` (`nachtrag.js:151`, `karteSchalterAn(NACHTRAG_STORNO_SCHALTER)`).

## Ce qu'il change
| | AUS (aujourd'hui) | AN |
|---|---|---|
| Transitions d'un Nachtrag `genehmigt` | celles d'avant (`NACHTRAG_UEBERGANG.genehmigt`) | + `storniert` : la GF seule, motif obligatoire (`nachtrag.js:151`) ; bouton dans `ProjekteBereich.jsx:1076` |
0 migration.

## Bascule et retour arrière
```sql
-- AN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"projekte:nachtrag_storno":"an"}'::jsonb where key = 'read_from';
-- AUS (retour)
update public.app_config set value = value - 'projekte:nachtrag_storno' where key = 'read_from';
```
Retour : un Nachtrag storniert sous AN reste storniert (statut en base, rien n'est remis) ; seule la transition genehmigt → storniert redevient indisponible. Absent ou autre valeur que `"an"` : AUS.

## Banc
`src/modules/projekte/__tests__/pn10-storno-genehmigt.test.js` (AUS = chemin d'avant).
