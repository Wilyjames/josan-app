# Interrupteur `lohn:lnw_bis_2400` — « 24:00 » accepté au Leistungsnachweis (audit-1111 L03)

**Position par défaut : AUS.** Règle de PAIE (D14, train 39 ; la source audit-1111 l'avait livrée SANS clé) : **seule A allume**,
staging d'abord, puis prod avec l'accord du propriétaire. Aucune migration, aucun déploiement pour basculer.
Toute correction de paie passe par l'app, jamais par SQL : le SQL ci-dessous ne pose que l'interrupteur.

## Ce qu'il change
src/lib/lnw.js `bruttoMinuten` et src/lib/lnwMaterial.js `pauseMinuten` : EIN = « 24:00 » vaut 1440 comme dans la paie (16:00–24:00 : 8 h brut, 30 min de pause, 7,5 h). AUS = « 24:00 » refusé (0 / null), comme avant. Le LN seul ; aucun chiffre de paie.

Lecture : `schalterAn("lohn:lnw_bis_2400")` (src/data/backendFlag.js), importé par lohn.js (13.11 : plus d import lohn.js dans backendFlag, le cycle remettait le lecteur à null) ; `lohnSchalterLeserSetzen` ne sert qu aux bancs.
Seul le texte `"an"` allume ; absent ou autre valeur = AUS (comportement d'avant, à l'identique).
Aucun chiffre déjà enregistré ne bouge (clôtures et instantanés) ; seuls les calculs refaits suivent la règle.

## Avant (lecture seule)
```sql
select value -> 'lohn:lnw_bis_2400' from public.app_config where key = 'read_from';   -- attendu : null
```

## Allumer
```sql
update public.app_config set value = value || '{"lohn:lnw_bis_2400": "an"}'::jsonb where key = 'read_from';
```

## Revenir (immédiat, sans livraison)
```sql
update public.app_config set value = value - 'lohn:lnw_bis_2400' where key = 'read_from';
```

## Banc
`npx vitest run src/modules/lohn/__tests__/audit-1111/l03-lnw-bis-2400.rouge.test.js --project baenke` — EIN (allumé par le banc) et AUS (bloc « clé AUS », comportement d'avant).
