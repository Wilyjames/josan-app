# Interrupteur · Une semaine de planning s'archive (et se rend) · `read_from["planung:woche_archivieren"]`

> M1.ba-01, 12.11.2026, d'après la branche `a/t21-1112` @ecc2f8daef (T21, A.t21), avec la ligne de manifeste.
> **Dans le 34 : @bb44c47b56, sans la ligne de manifeste.**
> Migration `20261112402100_t21_plan_woche_archivieren.sql`. Client `src/lib/planWocheArchiv.js` (`wocheArchivieren(tag, { grund })`).
> **Qui allume** : le coordinateur (M2), sur preuve, **staging d'abord, puis prod**. Le montage (migration, code) est fait par le train (M2.chef-train-a). **Ce document ne bascule rien.**

## 1. La faute
Une semaine de planning ne pouvait pas sortir de la liste : elle restait dans `plan:index` pour toujours. Le seul moyen d'en retirer une aurait été de la supprimer, sans retour possible.

## 2. Valeur
| `app_config.read_from ->> 'planung:woche_archivieren'` | Effet |
|---|---|
| absente / toute valeur ≠ `"an"` | **AUS** : la RPC rend `{ ok: false, grund: "schalter_aus" }` **sans écriture** ; le client ne l'appelle pas. Le planning est celui d'aujourd'hui. |
| `"an"` | **AN** : `plan_woche_archivieren(p_tag, p_grund)` archive la semaine (voir §3). Il faut le droit `sonder.vollzugriff` (master / chefin, sinon 42501), le même que pour la restauration « plan » de la corbeille : qui archive doit pouvoir rendre. |

## 3. Où
- **Dépôt à la corbeille** (domaene `plan`, teil `woche`) : la semaine y entre telle qu'elle est lue, avec sa place dans `plan:index`.
- **Base et miroir** :
  - `plan_wochen.deleted_at = now()` ;
  - dans le miroir `app_state`, le tag sort de `plan:index` (version + 1) ;
  - `plan:week:<tag>` reste **à l'octet** ;
  - un Verlauf `plan_woche_archiviert` est écrit.
- **Restauration** :
  - `papierkorb_wiederherstellen_innen` est renommée `_vor_t21`, sans changement ;
  - la nouvelle fonction traite teil `woche` : `deleted_at` repasse à null, et le tag reprend sa place dans `plan:index` ;
  - tout le reste passe à l'ancienne. La porte (droit + Verlauf) est inchangée.
- **Aucun DELETE.**

## 4. Allumer et revenir
1. Poser la migration, en staging puis en prod.
2. Allumer :
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"planung:woche_archivieren":"an"}' where key = 'read_from';   -- AN
update public.app_config set value = value - 'planung:woche_archivieren' where key = 'read_from';                                -- retour AUS
```
3. Archiver une semaine, en master ou chefin : `select plan_woche_archivieren('<tag>', '<Grund>');`

**Retour AUS** : les semaines déjà archivées le restent. Elles se rendent par la corbeille, dont la porte ne dépend pas de l'interrupteur. Aucune donnée n'est perdue : `plan:week:<tag>` reste à l'octet.

Restes nommés, hors de cette fiche :
- aucun bouton « Woche archivieren » n'appelle encore `wocheArchivieren` ;
- l'écran de la corbeille doit nommer teil `woche` ;
- `plan_woche_schreiben` sur une semaine archivée écrit dans une semaine cachée ;
- `kvs_plan_paritaet` voit la copie KV d'une semaine archivée comme surnuméraire, ce qui est attendu.

## 5. Bancs
- `npx vitest run src/__tests__/t21/plan-woche-archivieren-pglite.test.js src/__tests__/t21/plan-woche-archiv-client.test.js` : **8/8** (5 + 3, rejoués le 12.11 sous le piège, N=0).
- Sans la migration (`T21_OHNE=1`) : 4 rouges sur 5.
- Preuve par profil : oui. Le droit `sonder.vollzugriff` passe ; sans lui, 42501 (banc).
