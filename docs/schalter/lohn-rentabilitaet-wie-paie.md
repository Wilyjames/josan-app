# Interrupteur `lohn:rentabilitaet_wie_paie` — la Rentabilität arrondit comme la paie et dit sa part VMA (audit-1111 ⑩)

**Position par défaut : AUS.** Règle de PAIE (D14, train 39 ; la source audit-1111 l'avait livrée SANS clé) : **seule A allume**,
staging d'abord, puis prod avec l'accord du propriétaire. Aucune migration, aucun déploiement pour basculer.
Toute correction de paie passe par l'app, jamais par SQL : le SQL ci-dessous ne pose que l'interrupteur.

## Ce qu'il change
src/modules/statistik/logic.js : EIN = chaque ligne (mois, Lohnart) arrondie par `geldLinie` (37,605 → 37,61, comme la paie), `lohnVma` sur chaque ligne, « inkl. VMA » à l'écran, colonne CSV « davon VMA » en dernière position quand un VMA est versé. AUS = arrondi binaire d'avant (banc s59 : 269,50 €), pas de lohnVma, CSV à l'octet d'avant. Statistik seule ; la paie ne bouge pas.

Lecture : `schalterAn("lohn:rentabilitaet_wie_paie")` (src/data/backendFlag.js), importé par lohn.js (13.11 : plus d import lohn.js dans backendFlag, le cycle remettait le lecteur à null) ; `lohnSchalterLeserSetzen` ne sert qu aux bancs.
Seul le texte `"an"` allume ; absent ou autre valeur = AUS (comportement d'avant, à l'identique).
Aucun chiffre déjà enregistré ne bouge (clôtures et instantanés) ; seuls les calculs refaits suivent la règle.

## Avant (lecture seule)
```sql
select value -> 'lohn:rentabilitaet_wie_paie' from public.app_config where key = 'read_from';   -- attendu : null
```

## Allumer
```sql
update public.app_config set value = value || '{"lohn:rentabilitaet_wie_paie": "an"}'::jsonb where key = 'read_from';
```

## Revenir (immédiat, sans livraison)
```sql
update public.app_config set value = value - 'lohn:rentabilitaet_wie_paie' where key = 'read_from';
```

## Banc
`npx vitest run src/modules/lohn/__tests__/audit-1111/p10-gf-gleich-paie.test.js --project baenke` — EIN (allumé par le banc) et AUS (bloc « clé AUS », comportement d'avant).
