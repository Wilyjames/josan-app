# Interrupteur · `material.rueckgabe_ganze_stueck` — une pièce se rend entière, au serveur aussi (AUDIT-MAT C2)

M2.chef-serveur-2, 11.11.2026. Migration `supabase/migrations/20261111429320_m2_material_rueckgabe_ganze_stueck.sql`
(greffe de `material_rueckgabe_einreichen`, dernière définition 20261031151300). **Standard AUS.**

## Clé
`app_config.read_from["material.rueckgabe_ganze_stueck"]` — `"ein"` = EIN ; absente ou toute autre valeur = AUS.

## AUS (défaut) = aujourd'hui
La porte accepte une menge non entière sur un article en Stück (0,5 passe — ancien client, rejeu de la file `ausstand`).

## EIN
Sous le même `for update`, après le plafond : unité de l'article (inventaire du serveur) dans
{stk, stück, stueck, st, paar, satz, set} (normEinheit/mengeGanzFehler, `src/modules/material/logic.js:142/148`), menge non entière
et différente du reste libre → **22023 « Stückzahl muss eine ganze Zahl sein »**, rien n'est écrit.
Exception reprise du client (`rueckgabeFehler`, logic.js:1329) : un reste lui-même fractionnaire (données anciennes) se rend en entier.
Un article sans unité n'est pas jugé (comme mengeGanzFehler).

## Bancs
`src/__tests__/audit-1111/material-rueckgabe-ganze-stueck-pglite.test.js` : ① AUS (0,5 passe, documenté) ; ② EIN (0,5 refusé ;
témoins 1 Stück, 2,5 m, reste ancien 2,5 Stk rendu en entier, vrai client) ; ③ rejouable/ROLLBACK.

## Qui perd / gagne quoi (`supabase/baseline/rollenrechte-produktion.json`)
- **Perd (EIN)** : quiconque appelle la porte — Mitarbeiter, et les profils `schreiben.material` (administrator, einsatzleiter,
  fuhrpark, geschaeftsfuehrung, materialwirtschaft) — la Rückgabe d'une fraction de pièce. Le client corrigé ne l'envoie déjà plus.
- Un appareil ancien qui rejoue une demi-pièce reçoit 22023 au lieu d'écrire (le sort de l'entrée dans la file `ausstand` n'est pas mesuré ici).

## Basculer (A seul, staging d'abord)
```sql
update public.app_config set value = value || '{"material.rueckgabe_ganze_stueck":"ein"}'::jsonb where key = 'read_from';
```
## Retour arrière
```sql
update public.app_config set value = value - 'material.rueckgabe_ganze_stueck' where key = 'read_from';
```
