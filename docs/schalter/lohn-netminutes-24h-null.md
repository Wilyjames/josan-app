# Interrupteur `lohn:netminutes_24h_null` — « 00:00–24:00 » vaut 0 (audit-1111 L02)

**Position par défaut : AUS.** Règle de PAIE : **seule A allume**, staging d'abord, puis prod avec l'accord du propriétaire.
Aucune migration, aucun déploiement de code pour basculer. Toute correction de paie passe par l'app, jamais par SQL :
le SQL ci-dessous ne pose que l'interrupteur.

## Ce qu'il change (src/lib/lohn.js `netMinutes`, seul)
| Saisie | AUS (aujourd'hui, inchangé) | `"an"` |
|---|---|---|
| `00:00–24:00` | 1380 min nettes payées (23 h) | **0** — comme `07:00–07:00` : aucune Schicht de 24 h n'est légale, la saisie est fausse et se voit |
| `22:00–24:00`, `22:00–06:00`, `07:00–07:00` | inchangés (120, 450, 0) | inchangés |

Lecture : `schalterAn("lohn:netminutes_24h_null")` (src/data/backendFlag.js), importé par lohn.js (13.11 : plus d import
lohn.js dans backendFlag, le cycle remettait le lecteur à null) ; `lohnSchalterLeserSetzen` ne sert qu aux bancs. Seul le texte `"an"` allume ; absent ou autre valeur = AUS. Les navigateurs relisent `read_from` toutes les 5 min.
Aucun chiffre déjà enregistré ne bouge (clôtures et instantanés) ; seuls les calculs refaits suivent la règle.

## Avant (lecture seule)
```sql
select value -> 'lohn:netminutes_24h_null' from public.app_config where key = 'read_from';   -- attendu : null
```
Preuve : compter (en comptages, sans nom) les Schichten des mois OUVERTS saisies `00:00`–`24:00` ; chacune passerait de 23 h à 0 h.
S'il y en a, les corriger dans l'app AVANT de basculer.

## Allumer
```sql
update public.app_config set value = value || '{"lohn:netminutes_24h_null": "an"}'::jsonb where key = 'read_from';
```

## Revenir (immédiat, sans livraison)
```sql
update public.app_config set value = value - 'lohn:netminutes_24h_null' where key = 'read_from';
```

## Banc
`npx vitest run src/modules/lohn/__tests__/audit-1111/l02-24h-null.rouge.test.js --project baenke` — EIN (0) et AUS (1380, paie d'avant).
