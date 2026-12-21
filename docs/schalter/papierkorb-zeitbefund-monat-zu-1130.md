# Interrupteur `read_from["papierkorb:zeitbefund_monat_zu_1130"]` — L8 (nuit 30.11.2026, C52-KORB)

Migration : `supabase/migrations/20261130140000_papierkorb_zeitbefund_monat_zu.sql` (rollback : `supabase/rollback/20261130140000_papierkorb_zeitbefund_monat_zu_inverse.sql`).
Code client : `src/modules/papierkorb/logic.js` (message du refus `monat_geschlossen_zeitbefund`).
Banc : `src/__tests__/l8-1130/c52-papierkorb-zeitbefund-monat-zu-pglite.test.js` (sans la migration 5/7, avec 7/7).
Garde serveur (lue par la migration), couverte par t12.

## Ce que c'est
La restauration d'un Zeitbefund depuis le Papierkorb le remettait dans `state:zeitbefunde` sans regarder le mois. Comme le Zeitbefund nourrit la paie, la corbeille contournait la règle du mois clos. La restauration d'une entrée « plan » refusait déjà un mois clos.

## AUS (défaut)
La fonction d'hier, au caractère près : `papierkorb_zeitbefund_monat_zu` rend `false` avant toute lecture.

## AN
- `papierkorb_wiederherstellen` refuse un Zeitbefund dont le jour (`daten.tag`, sinon l'id `t:AAAA-MM-JJ|…`) tombe dans un mois de paie clos selon `lohnmonat_geschlossen` : `{ ok:false, grund:'monat_geschlossen_zeitbefund' }`. Rien n'est écrit et l'entrée reste dans la corbeille.
- Un mois ouvert passe. Une entrée sans jour lisible passe aussi : l'absence de date n'est pas une preuve.
- Chemin prévu : rouvrir le mois (Abschluss), restaurer, refermer.
- Les autres domaines de la corbeille ne changent pas.

## Qui perd quoi
Personne ne perd de droit. L'Administrator et la GF ne peuvent plus restaurer un Zeitbefund dans un mois clos sans le rouvrir. Aucun calcul de paie ne change.

## Basculer
`update public.app_config set value = value || '{"papierkorb:zeitbefund_monat_zu_1130":"an"}'::jsonb where key = 'read_from'` ; retour : `value - 'papierkorb:zeitbefund_monat_zu_1130'`.
Allumage recommandé après la pose.
