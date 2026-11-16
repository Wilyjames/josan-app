# Interrupteur `lohn:lnw_zuschlaege_wie_paie` — NZ/FZ du Leistungsnachweis avec les Stammdaten entières (audit-1111 L01)

**Position par défaut : AUS.** Règle de PAIE (D14, train 39 ; la source audit-1111 l'avait livrée SANS clé) : **seule A allume**,
staging d'abord, puis prod avec l'accord du propriétaire. Aucune migration, aucun déploiement pour basculer.
Toute correction de paie passe par l'app, jamais par SQL : le SQL ci-dessous ne pose que l'interrupteur.

## Ce qu'il change
src/lib/lnw.js `stundenDerRegeln` : EIN = `zuschlaegeFuer` reçoit le sd ENTIER (pauseZuschlagAb, lnAbgleichAb…), le LN donne les mêmes NZ/FZ que la paie (ex. 20:00–04:00 avec pauseZuschlagAb « aus » : 5,625 h au lieu de 5,5 h). AUS = le sd réduit à `zuschlaege`, comme avant. Le LN seul ; aucun chiffre de paie.

Lecture : `schalterAn("lohn:lnw_zuschlaege_wie_paie")` (src/data/backendFlag.js), importé par lohn.js (13.11 : plus d import lohn.js dans backendFlag, le cycle remettait le lecteur à null) ; `lohnSchalterLeserSetzen` ne sert qu aux bancs.
Seul le texte `"an"` allume ; absent ou autre valeur = AUS (comportement d'avant, à l'identique).
Aucun chiffre déjà enregistré ne bouge (clôtures et instantanés) ; seuls les calculs refaits suivent la règle.

## Avant (lecture seule)
```sql
select value -> 'lohn:lnw_zuschlaege_wie_paie' from public.app_config where key = 'read_from';   -- attendu : null
```

## Allumer
```sql
update public.app_config set value = value || '{"lohn:lnw_zuschlaege_wie_paie": "an"}'::jsonb where key = 'read_from';
```

## Revenir (immédiat, sans livraison)
```sql
update public.app_config set value = value - 'lohn:lnw_zuschlaege_wie_paie' where key = 'read_from';
```

## Banc
`npx vitest run src/modules/lohn/__tests__/audit-1111/l01-lnw-stunden-stichtage.rouge.test.js --project baenke` — EIN (allumé par le banc) et AUS (bloc « clé AUS », comportement d'avant).
