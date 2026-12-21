# Interrupteur `urlaub:kontojahr_anzeige` — champ « Kontojahr » et « laut Register » (P1 P38)

**Position par défaut : AUS.** M4 seul allume, au train 43, après le contrôle de l'écran. Staging avant prod.
Origine : audit 18 (18-K1, 18-M5), branche `fix/k3-abwesenheit-rest` (commits 63477bfb86 part 18-K1, d5fd616875). Reprise au train 41, couloir LU (`m3/t41-lu-1114`).
Lecture : `src/modules/abwesenheit/luSchalter.js` (`luAn`).

## Ce qu'il change (`src/modules/verwaltung/components/VerwaltungBereich.jsx`, Urlaubskonto en édition)
| | AUS (aujourd'hui, inchangé) | AN |
|---|---|---|
| Champ de l'année du compte | étiqueté « Übertrag verfällt » | étiqueté « Kontojahr » (data-lbl, aria-label, title), avec à côté « Übertrag verfällt JJ.MM.AAAA » |
| Champ « Genommen » | saisie libre seule | saisie libre + « laut Register : n », en orange si l'écart est non nul |

Affichage seul : aucune écriture, aucun format de compte changé, aucune migration.

## Bascule et retour arrière (M4)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"urlaub:kontojahr_anzeige":"an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'urlaub:kontojahr_anzeige' where key = 'read_from';
```

## Bancs
`src/modules/abwesenheit/__tests__/audit18-abwesenheit-rest.test.js` (blocs 18-K1 et 18-M5, AN et AUS).

## Écran à contrôler
Verwaltung › Urlaub › Urlaubskonto, ligne en édition : clé AN, étiquette « Kontojahr » + date de déchéance, « laut Register : n » (orange si écart) ; 390 px et bureau. Clé AUS : identique à la base.
