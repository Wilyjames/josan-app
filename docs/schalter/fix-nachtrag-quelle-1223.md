# Interrupteur `fix:nachtrag_quelle_1223` — le Zwilling lit les Nachträge là où l'app les écrit

23.12.2026, K11 (compte 4), G 16 / B4.2. Migration `20261222181100` (à poser avant d'allumer). Clé neuve, AUS par défaut. **Empfehlung: an.**

## Constat
L'app écrit les Nachträge et leurs pas dans `state:nachtraege`. Trois lecteurs du Zwilling regardent les tables `nachtraege` et `nachtrag_verlauf`, que rien ne remplit : « Kein Nachtrag wartete in den letzten 4 Wochen » s'affiche même quand il y en a.

## Ce que fait l'interrupteur
- AUS (absent, autre valeur) : les tables, comme aujourd'hui.
- AN :
  1. « Vor dem Speichern: die letzten vier Wochen » (Frist Nachtrag) compte les Nachträge vraiment en attente et ceux qui auraient été relancés ;
  2. Stufe 5 mesure la vraie durée jusqu'à la décision du client ;
  3. « Auftrag geändert » voit les Nachträge accordés (lecteur client, aucun écran ne l'appelle encore). Depuis le 24.12.2026 (P1), ce lecteur prend toujours `state:nachtraege`, clé allumée ou non : les deux tables vides n'y sont plus lues.
- Un Nachtrag storniert n'est pas compté : il a été retiré, personne n'a rien décidé.
- Seuls l'identifiant, l'état et le moment sortent : ni montant, ni nom, ni remarque.

## À savoir avant d'allumer
Si la Geschäftsführung a posé la Stufe 5 sur la ligne Nachtrag, la Frist se règle dès lors sur de vraies durées (à partir de 5 cas, entre le minimum et le maximum posés).

## Allumer
```sql
update public.app_config set value = value || '{"fix:nachtrag_quelle_1223": "an"}'::jsonb where key = 'read_from';
```

## Retour
Retirer l'entrée. Pour la migration : `supabase/rollback/20261222181100_nachtrag_quelle_1223_inverse.sql`.

Bancs : `src/modules/zwillingRegler/__tests__/nachtrag-quelle-1223-pglite.test.js`, `src/modules/v2/propagation/__tests__/nachtrag-quelle-1223.test.js`.
