# Interrupteur `planung:vertrag_kontingent_sperre_1119` — blocage au-delà de +15 % (HOTFIX 19.11.2026)

Le réglage d'entreprise demandé par le propriétaire : au-delà de +15 % du quota hebdomadaire du contrat, BLOQUER l'affectation. ÉTEINT au départ. Il ne vaut que si `planung:vertrag_kontingent_1119` est aussi allumée (fiche voisine) ; seul, il ne fait rien.

- Où : `app_config.read_from["planung:vertrag_kontingent_sperre_1119"]`. `"an"` = allumé ; absente ou autre valeur : AUS.
- Pas d'écran neuf pour le basculer : il se pose par la carte, comme les autres clés.
- Code : `kontingentZelle` (`src/lib/planung/vertragsKontingent.js`), appelée par `zellePruefen` (essai à blanc) et `setP` (`src/legacy/App.jsx`), juste après la porte ArbZG.

## AUS (défaut)
Au-delà de +15 % : avertissement seulement (si la clé principale est allumée), l'affectation est écrite.

## AN
- Une affectation qui fait MONTER les heures d'une personne au-delà de +15 % est refusée : toast « err », rien n'est écrit, comme les autres gardes. Message : « 12,0 h / 10,0 h Vertrag (+20 %) — über dem Toleranzbereich 15 % — Einplanung gesperrt — Freigabe durch die Einsatzleitung nötig ».
- Jamais bloqué : la tolérance (≤ +15 %), une personne sans contrat (alerte seulement), retirer un nom, un geste qui n'ajoute pas d'heures.
- DÉBLOCAGE : qui porte le droit `sonder.vertrag_kontingent_freigabe` (standard : Administrator `master`, Geschäftsführung `chefin`, Einsatzleitung `einsatzleiter`) reçoit la question « Wochenkontingent überschreiten? » ; « Für diese Woche freigeben » débloque CE Mitarbeiter pour CETTE semaine, puis la Schicht est posée. Trace au Verlauf : domaine `plan`, aktion `vertrag_kontingent_freigabe`, `ref` = la semaine, `details` = { woche, maId, name, von (qui), am (quand), istMin, sollMin }.

## LIMITES ASSUMÉES (hotfix)
1. Le blocage est jugé à l'ÉCRAN seulement. La porte d'écriture de la semaine (`src/data/repositories/planung.js`, `wocheAblage.ablegen`) et le serveur ne le jugent pas : une écriture qui ne passe pas par `setP` (import, copie de semaine, assistant en lot) n'est pas arrêtée.
2. Le déblocage vit dans la page (modèle `arbzgAusnahmeVormerken`) : après un rechargement, il faut le redonner pour une NOUVELLE affectation de la même personne dans la même semaine. Les affectations déjà écrites restent. La trace au Verlauf, elle, reste.
3. Le droit : la migration `supabase/migrations/20261119140000_hf_vertrag_kontingent_freigabe_recht.sql` est ÉCRITE, NON POSÉE. Sans elle, l'écran juge avec le standard du code ; avec elle, le droit devient réglable dans l'éditeur des droits.

## Allumer (staging d'abord, avec la clé principale)
```sql
update public.app_config set value = value || '{"planung:vertrag_kontingent_1119": "an", "planung:vertrag_kontingent_sperre_1119": "an"}'::jsonb where key = 'read_from';
```

## Revenir
```sql
update public.app_config set value = value - 'planung:vertrag_kontingent_sperre_1119' where key = 'read_from';
```

## Bancs
- `src/lib/planung/__tests__/vertrags-kontingent-zelle-1119.test.jsx` (blocage AN / AUS, déblocage par personne et par semaine)
- `src/lib/planung/__tests__/vertrags-kontingent-1119.test.js` (le droit au catalogue)
