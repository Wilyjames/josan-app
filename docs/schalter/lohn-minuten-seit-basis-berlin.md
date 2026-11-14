# Interrupteur `lohn:minuten_seit_basis_berlin` — minutes écoulées à l'heure de Berlin (audit-1111 lot 2 ⑦)

**Position par défaut : AUS.** Règle de PAIE (les heures écoulées d'une nuit de changement d'heure) : **seule A allume**,
staging puis prod avec l'accord du propriétaire. Aucune migration, aucun déploiement pour basculer ; le SQL ne pose que l'interrupteur.

## Ce qu'il change (src/lib/dates.js `minutenSeitBasisRoh` ; src/lib/lohn.js `gelebteMinuten`)
| Machine | AUS (aujourd'hui) | `"an"` |
|---|---|---|
| navigateur à Berlin (cas de l'app) | 22:00→06:00 le 24.10.2026 = 540 min (8,5 h nettes) | identique |
| machine hors Berlin (UTC : serveur, export, banc CI) | 480 min (7,5 h nettes) — faux | 540 min, comme Berlin |

Sous Europe/Berlin les deux positions donnent le même chiffre ; seul un calcul fait hors de Berlin bouge.
Lecture : `schalterAn("lohn:minuten_seit_basis_berlin")` (src/data/backendFlag.js), posé dans dates.js par `datesSchalterLeserSetzen`.
Seul `"an"` allume. Relu toutes les 5 min.
À noter : la décision (C) de m2/lohn-entscheide-1111 (« Uhrzeit ab 01.10.2026 ») passe, quand SON interrupteur est EIN, à
l'heure d'horloge et ne lit plus ces minutes : les deux ne se contredisent pas.

## Avant (lecture seule)
```sql
select value -> 'lohn:minuten_seit_basis_berlin' from public.app_config where key = 'read_from';   -- attendu : null
```

## Allumer
```sql
update public.app_config set value = value || '{"lohn:minuten_seit_basis_berlin": "an"}'::jsonb where key = 'read_from';
```

## Revenir (immédiat, sans livraison)
```sql
update public.app_config set value = value - 'lohn:minuten_seit_basis_berlin' where key = 'read_from';
```

## Banc
`npx vitest run src/lib/__tests__/audit-1111/lot2-07-minuten-seit-basis-tz.test.js --project baenke` — EIN sous UTC, Berlin, New York ; AUS sous Berlin.
`src/lib/__tests__/audit-1111/lot2-07b-gelebte-minuten-tz.test.js` — `gelebteMinuten` et les Zuschläge : EIN sous UTC et Berlin ; AUS sous Berlin. Un fuseau à l'ouest d'UTC n'est pas couvert pour les Zuschläge.
