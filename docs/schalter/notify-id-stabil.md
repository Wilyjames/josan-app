# Interrupteur · Un avis sans id rejoué retombe sur la même ligne · `read_from["notify:id_stabil"]`

> M1.ba-01, 12.11.2026, d'après la branche `a/t24-1112` @c7645b0644 (T24, A.t24).
> Edge `supabase/functions/notify/index.ts` (v13, bloc `t24:rejeu`) ; migration `20261112402170_t24_notification_upsert_gruppe.sql`.
> **Qui allume** : le coordinateur (M2), sur preuve, **staging d'abord, puis prod**. Le montage (migration, code) est fait par le train (M2.chef-train-a). **Ce document ne bascule rien.**

## 1. La faute
Un avis sans `id` se doublait s'il était rejoué. La base n'absorbe le doublon que tant que l'avis est non lu : un rejeu après lecture, ou deux rejeux simultanés, posaient une seconde ligne et un second push. Le rejeu peut venir du réseau, d'un double clic ou de la file du client.

## 2. Valeur — **attention : la valeur est `"ein"`, pas `"an"`**
| `app_config.read_from ->> 'notify:id_stabil'` | Effet |
|---|---|
| absente / toute valeur ≠ `"ein"` (y compris `"an"`) | **AUS** : un avis sans id reçoit, comme aujourd'hui, une ligne nouvelle à chaque envoi. |
| `"ein"` | **AN** : un avis **sans id** reçoit une clé déterministe `notify-rejeu:<sha256(auteur, adresse, typ, prio, titre, texte, cible, sichtbarAb, fenêtre de 10 min)>`. Le même envoi, rejoué dans la fenêtre (ou dans la précédente, si la ligne y existe déjà chez ce destinataire), retombe sur **la même ligne**. Hors fenêtre, un rappel identique redevient un avis nouveau. Un avis qui porte un `id` n'est pas touché. |

Comparaison stricte dans `index.ts` : `schalterLesen()?.["notify:id_stabil"] === "ein"`. La carte `read_from` est lue une seule fois par appel (partagée avec `glocke_fremde_fest`).

## 3. Où
- `notify/index.ts` l.491–493 : la clé déterministe, sous l'interrupteur.
- **Hors interrupteur, sans effet sur les lignes** : un envoi à N destinataires fait **un** appel `notification_upsert_gruppe(uuid[], text[], …)` au lieu de N, et rend les mêmes lignes.
  - Si la porte est absente (migration non posée) ou si le refus est global, l'envoi repasse par les vagues d'avant.
  - La fonction est réservée à service_role. Chaque ligne passe dans son sous-bloc : un refus est compté, les autres lignes sont écrites.
- Le préfixe `notify-rejeu:` ne recoupe ni `auto-taeglich:` (T44), ni `kv:`, ni aucune clé posée par l'app.

## 4. Allumer et revenir
1. Poser la migration, en staging puis en prod.
2. Déployer l'edge `notify` (v13).
3. Allumer :
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"notify:id_stabil":"ein"}' where key = 'read_from';   -- AN
update public.app_config set value = value - 'notify:id_stabil' where key = 'read_from';                                -- retour AUS
```

**Retour AUS** : les lignes déjà posées avec une clé `notify-rejeu:` restent, et sont lues comme toute autre. Un nouvel avis sans id reprend le comportement d'avant.

## 5. Bancs
- `npx vitest run src/__tests__/t24/t24-notify-rejeu-gruppe.test.js src/__tests__/t24/t24-notify-gruppe-rejeu-pglite.test.js` : **11/11** (6 + 5, rejoués le 12.11 sous le piège, N=0).
- Sans le correctif : 4 rouges sur 6 (`index.ts` de la base), et 5 rouges sur 5 sans la migration.
- Preuve par profil : non (fonction serveur, appelée par l'edge).
