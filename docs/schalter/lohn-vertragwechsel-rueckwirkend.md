# Interrupteur `lohn:vertragwechsel_rueckwirkend` — changement de contrat rétroactif (audit-1111 L20)

**Position par défaut : AUS.** Le Verlauf du contrat gouverne la paie (`maVertragAm`) : **seule A allume**, staging puis prod
avec l'accord du propriétaire. Aucune migration, aucun déploiement de code pour basculer. Le SQL ne pose que l'interrupteur ;
toute correction de paie passe par l'app.

## Ce qu'il change (src/lib/vertrag.js `vertragWechsel`, seul)
Un changement posé AVANT un changement déjà enregistré (Werkstudent → Vollzeit au 01.11, puis Teilzeit au 01.10) :

| | AUS (aujourd'hui, inchangé) | `"an"` |
|---|---|---|
| Entrée écrite dans le Verlauf jusqu'au 30.09 | le contrat d'AUJOURD'HUI (Vollzeit) | le contrat EN VIGUEUR le 30.09 (`vertragAm(ma, bis)` : Werkstudent) |

Un changement non rétroactif (le cas de l'écran) écrit la même chose dans les deux positions. Aucun Verlauf déjà écrit ne
bouge : seules les écritures faites après la bascule suivent la règle.

Lecture : `schalterAn("lohn:vertragwechsel_rueckwirkend")` (src/data/backendFlag.js), lu dans vertrag.js par l'import
`uovSchalterAn` déjà présent (13.11 : plus d'import backendFlag → vertrag.js, il créait un cycle qui ajoutait une
Vertragsart vide `{}` : szenario200.05 « 167 » rouge). `vertragSchalterLeserSetzen` ne sert qu'aux bancs. Seul `"an"` allume ; absent ou autre = AUS. Relu toutes les 5 min.

## Avant (lecture seule)
```sql
select value -> 'lohn:vertragwechsel_rueckwirkend' from public.app_config where key = 'read_from';   -- attendu : null
```

## Allumer
```sql
update public.app_config set value = value || '{"lohn:vertragwechsel_rueckwirkend": "an"}'::jsonb where key = 'read_from';
```

## Revenir (immédiat, sans livraison)
```sql
update public.app_config set value = value - 'lohn:vertragwechsel_rueckwirkend' where key = 'read_from';
```

## Bancs
- EIN : src/modules/lohn/__tests__/audit-1111/l20-vertragwechsel-rueckwirkend.rouge.test.js
- AUS : src/lib/__tests__/lohn-buero-vertrag-verlauf.test.js (inchangé, décrit l'écriture d'avant)
