# Interrupteur `ui:responsive_gesamt_fein` — le grand écran retrouve ses tailles (R3.1.1, section (a))

17.11.2026, M6.DIAG. Constat du propriétaire : « toute l'app n'est plus raffinée comme avant sur grand écran ».
- `app_config.read_from["ui:responsive_gesamt_fein"] = "an"` → EIN. Absente, ou toute autre valeur → AUS.
- N'agit QUE si `ui:responsive_gesamt` est aussi "an" (la feuille vit sous `html[data-r311][data-r311-fein]`).
- Code : `src/styles/responsiveGesamtFein.css` (2 règles), poseur `src/styles/responsiveGesamtSchalter.js`
  (même regard que `data-r311`, au démarrage). Banc : `src/__tests__/r311-fein-1117/`.

## La cause
La section (a) de R3.1.1 (`src/styles/responsive-gesamt.js`) multiplie toutes les tailles `--fs-*` et la
largeur du menu par 1,1 dès 1600 px, 1,2 dès 1920 px, 1,3 dès 2400 px. Mesuré (Wochenplan, Administrator) :

| largeur | AUS (avant R3.1.1) | R3.1.1 (prod du 17.11) | R3.1.1 + fein |
|---|---|---|---|
| 390 | 14 px · menu 320 | identique | identique |
| 1440 | 13 px · menu 280 · contenu 1160 | identique | identique |
| 1600 | 13 px · menu 280 · contenu 1320 | 14 px · menu 308 · contenu 1292 | 13 px · 280 · 1320 |
| 1920 | 13 px · menu 280 · contenu 1640 | 16 px · menu 336 · contenu 1584 | 13 px · 280 · 1640 |
| 2560 | 13 px · menu 280 · contenu 2280 | 17 px · menu 364 · contenu 2196 | 14 px · 308 · 2252 |

(taille `--fs-md` résolue ; texte moyen 11,8 → 14,0 px à 1920 sous R3.1.1, 11,8 sous fein.)

## Ce que fait EIN
Facteur 1 de 1600 à 2399 px (tableaux aussi) ; ≥ 2400 px : 1,1 (tableaux 1,05) au lieu de 1,3.
Rien ne change sous 1600 px ; les autres sections de R3.1.1 (Cockpit, tableaux, dialogues, MA au téléphone) et
`ui:barrierefrei` restent. Le réglage de l'utilisateur (80-200 %) multiplie toujours.

## Allumer / éteindre (sans déploiement ; effet au prochain chargement de la page)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"ui:responsive_gesamt_fein":"an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'ui:responsive_gesamt_fein' where key = 'read_from';
```
