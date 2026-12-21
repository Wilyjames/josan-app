# Interrupteur `material:bestand_streng` — le Gesamtbestand ne ment plus (P064-07 / P064-08)

12.11.2026, M2.fautes-app. Client seul, aucune migration. Code : `src/modules/material/bestandStreng.js`
(`bestandStrengFehler`, `BESTAND_STRENG_SCHALTER`), appelé par `materialRepository.inventarSpeichern` (fiche ✎)
et `materialRepository.inventarFeld` (porte discrète de la table, champ `bestand`).
Bancs : `src/__tests__/preuves-1111/p064-07-inventar-bestand-schalter.test.js` (EIN = les assertions du .rouge mot
pour mot ; AUS = comme avant) ; `p064-07-inventar-bestand.rouge.test.js` reste rouge tant que c'est AUS.

## Ce que fait l'interrupteur
- AUS (défaut, pas d'entrée) : comme aujourd'hui — 5,5 Stk, un Gesamtbestand sous ce qui est dehors, un champ vide (= 0) passent.
- EIN (`"an"`) : refus nommé, rien n'est écrit :
  - unité à la pièce (Stück/Stk, Paar, Satz, Set) et nombre non entier → « Stückzahl muss eine ganze Zahl sein » ;
  - article existant, Gesamtbestand < dehors → « Gesamtbestand n ist kleiner als draußen (d) — zuerst die Rückgabe buchen » ;
  - article existant, champ vidé → « Gesamtbestand ist Pflicht ».
  Mètres, kilos, litres gardent leurs décimales. Création d'un article : seul le contrôle d'unité joue.

C'est un refus neuf à l'écran : décision du propriétaire, donc livré AUS.

## Compter avant (LECTURE SEULE)
```sql
-- articles « à la pièce » qui portent déjà un Bestand non entier
select count(*) from public.app_state a, jsonb_array_elements(a.value::jsonb->'inventar') x
 where a.key = 'state:material'
   and lower(coalesce(x->>'einheit','')) in ('stk','stück','stueck','st','paar','satz','set')
   and (x->>'bestand') ~ '^-?[0-9]+(\.[0-9]+)?$'
   and (x->>'bestand')::numeric <> trunc((x->>'bestand')::numeric);
```
Un compte > 0 n'empêche rien : ces articles seront refusés au prochain enregistrement tant que le chiffre n'est pas corrigé à l'écran.

## Allumer
```sql
update public.app_config set value = value || '{"material:bestand_streng": "an"}'::jsonb where key = 'read_from';
```
Effet sous 5 minutes (cache de la carte), sans déploiement.

## Retour
```sql
update public.app_config set value = value - 'material:bestand_streng' where key = 'read_from';
```
