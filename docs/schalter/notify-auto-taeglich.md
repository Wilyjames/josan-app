# Interrupteur · Rappels quotidiens automatiques (Unterweisung, LN, Todo, document) · `read_from["notify:auto_taeglich"]`

> M1.ba-01, 12.11.2026, d'après la branche `a/t44-1112` @3bf7bc285b (T44, A.t44).
> Migration `20261112402130_t44_notify_auto_taeglich.sql`, avec la ligne `ausstehend` 20261112402130 dans `supabase/baseline/manifest-abweichungen.json` (4 écarts, à retirer après la pose).
> Aucun module client : sous AUS, rien ne change, par construction.
> **Qui allume** : le coordinateur (M2), sur preuve, **staging d'abord, puis prod**. Le montage (migration, code) est fait par le train (M2.chef-train-a). **Ce document ne bascule rien.**

## 1. La faute
Le lot E6 sonne déjà côté serveur (cron `ma-fristen-glocken`, 06:23 UTC), mais **par paliers** :
- Unterweisung : J-14, J-3 et J ;
- LN : J+2 et J+4, deux fois au plus ;
- document : à ses propres paliers.

Entre deux paliers, rien ne sonne. Et le Todo n'a aucun émetteur serveur : seul un clic le rappelle.

## 2. Valeur
| `app_config.read_from ->> 'notify:auto_taeglich'` | Effet |
|---|---|
| absente / toute valeur ≠ `"an"` | **AUS** : `notify_auto_taeglich(jour)` rend `{lauf:"aus"}`, **sans lecture ni écriture**. Il n'y a que les paliers d'aujourd'hui. |
| `"an"` | **AN** : voir le détail ci-dessous. |

Sous AN :
- **Une cloche par objet et par jour**, avec la clé `auto-taeglich:<jour>:<objet>` (unique `empfaenger_id` + `quelle_id`, upsert `e6_glocke_setzen`). Les objets sont :
  - les Unterweisungen maßgeblich échues dans 0 à 14 jours ;
  - les demandes `ln-zur-unterschrift:*` vivantes, nées avant ce jour ;
  - les Todos ouverts ;
  - les échéances de document.
- Un objet déjà sonné ce jour par son émetteur d'origine est sauté.
- Le rappel de la veille est retiré, si bien qu'un seul reste ouvert.

## 3. Où
- `notify_auto_taeglich_soll(jour)` (les objets du jour) et `notify_auto_taeglich(jour)` (la pose).
- **pg_cron** `notify-auto-taeglich`, à **06:41 UTC**, après E6.
- Le préfixe `auto-taeglich:` ne recoupe pas celui de T24 (`notify-rejeu:`), ce que vérifie le banc ⑤ de T24.

## 4. Allumer et revenir
1. Poser la migration, en staging puis en prod.
2. Retirer la ligne `ausstehend` du manifeste après la pose.
3. Allumer :
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"notify:auto_taeglich":"an"}' where key = 'read_from';   -- AN
update public.app_config set value = value - 'notify:auto_taeglich' where key = 'read_from';                                -- retour AUS
```

**Retour AUS** : le cron passe toujours, mais rend `{lauf:"aus"}`. Les cloches déjà posées restent, lues comme les autres.

Limites nommées :
- le Todo approche « rôle = profil » par « un profil porte ce drole » ;
- un clic Todo **après** le cron du jour peut encore créer sa propre cloche (clé client `aufgabe:<id>:erinnerung`).

## 5. Bancs
- `npx vitest run src/__tests__/t44/t44-notify-auto-taeglich-pglite.test.js` : **5/5** (rejoué le 12.11 sous le piège, N=0). Il prouve :
  - ① AUS (absent, et `"aus"`) : rien ;
  - ② chaque type sonne une fois ;
  - ③ deux passages le même jour : 4 cloches, 0 écrite au second ;
  - ④ un clic Todo du jour n'est pas doublé ;
  - ⑤ le lendemain : la veille est retirée.
- Sans la migration : 5 rouges sur 5.
- Preuve par profil : non (cron serveur).
