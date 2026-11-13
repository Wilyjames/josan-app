# Interrupteur · Le Verlauf lit ses archives de jour dans la table d'archive · `read_from["verlauf:archiv_tabelle"]`

> M1.ba-01, 12.11.2026, d'après la branche `a/t20-1112` @3323a2f4f9 (T20, A.t20).
> Migration `20261112402120_t20_verlauf_archiv_tabelle.sql`. Code : `src/lib/verlaufArchivTabelle.js` (neuf), `src/lib/verlauf.js` (l.30, l.1432, l.1570, remplacées sur place).
> **Qui allume** : le coordinateur (M2), sur preuve, **staging d'abord, puis prod**. Le montage (migration, code) est fait par le train (M2.chef-train-a). **Ce document ne bascule rien.**

## 1. La faute
Les 121 clés `state:eventlog_archiv_tag_*` pèsent environ 40 Mo dans `app_state`. Leur copie à l'octet (`archiv.eventlog_kv_tage`) existe, mais aucun cron ne la tenait à jour et le Verlauf ne savait pas la lire. On ne pouvait donc pas sortir ces tranches du stockage général sans perdre l'historique.

## 2. Valeur
| `app_config.read_from ->> 'verlauf:archiv_tabelle'` | Effet |
|---|---|
| absente / toute valeur ≠ `"an"` | **AUS** : l'app lit `app_state` comme aujourd'hui ; la RPC de lecture n'est appelée par personne ; le geste d'éviction **refuse**. Rien ne change à l'écran. |
| `"an"` | **AN** : le Verlauf lit les tranches de jour par `verlauf_archiv_tage_lesen` (une tranche évincée est lue dans l'archive, même droit que le KV : `app_state_lesbar`). Le geste `eventlog_kv_tage_auslagern(true)` devient permis (service_role seul). |

La valeur lue côté client est comparée à `"an"` (`archivTabelleAn()`), côté serveur par `<> 'an'`. Équipe seulement.

## 3. Où
- **Archive protégée** : déclencheur sur `archiv.eventlog_kv_tage` qui refuse tout DELETE et empêche une copie de remplacer une valeur archivée par un renvoi.
- **Lecture** : `public.verlauf_archiv_tage_lesen(p_von, p_bis, p_jetons)`, qui rend les tranches comme `app_state` les rendrait. Seules les clés présentes dans `app_state` sont rendues : la sortie d'usine ne fait rien reparaître.
- **Le geste** : `public.eventlog_kv_tage_auslagern(p_anwenden default false)`.
  - À blanc par défaut : il mesure les octets avant/après.
  - Appliqué, il fait un UPDATE (jamais un DELETE) de la valeur en un renvoi d'environ 85 octets, et seulement si l'archive porte le même md5.
  - Il est refusé sous AUS, et tant que le KV du journal s'écrit encore (`verlauf` ni `tables` ni `verlauf:kv = "aus"`).
- **Cron** `verlauf-archiv-tage` (04:23 UTC) : la **copie** seule (`eventlog_kv_tage_archivieren(true)`), jamais l'éviction.
- La migration ne contient aucun DELETE ni TRUNCATE (le banc le vérifie).

## 4. Allumer et revenir
Ordre (aucune étape n'est faite par ce document) :
1. Poser la migration, en staging puis en prod.
2. Laisser le cron copier, ou lancer `select eventlog_kv_tage_archivieren(true);`.
3. Lancer `select public.eventlog_kv_tage_auslagern();` à blanc : `nicht_gesichert` doit valoir **0**.
4. Allumer :
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"verlauf:archiv_tabelle":"an"}' where key = 'read_from';   -- AN
update public.app_config set value = value - 'verlauf:archiv_tabelle' where key = 'read_from';                                -- retour AUS
```
5. Contrôler le Verlauf (archive).
6. Seulement alors, lancer `select public.eventlog_kv_tage_auslagern(true);`.

**Retour AUS** : éteindre ne suffit pas une fois le geste fait. L'app relirait des renvois dans `app_state`. Il faut d'abord remettre les valeurs (ROLLBACK sans perte, en tête de la migration) :
`update public.app_state a set value = e.value from archiv.eventlog_kv_tage e where e.key = a.key and a.value like '{"t20_ausgelagert"%';`
Avant le geste, éteindre suffit.

Limites connues : sous AN, après le geste, `archivScheiben()` (sauvegarde, sortie d'usine) lit les renvois. La donnée reste dans `archiv.eventlog_kv_tage`.

## 5. Bancs
- `npx vitest run src/__tests__/t20/t20-verlauf-archiv-tabelle-pglite.test.js` : **5/5** (rejoué le 12.11 sous le piège, N=0). Il prouve :
  - ① une lecture identique sous AUS, sous AN avant le geste et sous AN après le geste ;
  - ② le volume : de 40 844 à 1 032 octets (données inventées) ;
  - ③ le geste refusé sous AUS, et le DELETE refusé dans l'archive ;
  - ④ le cron déclaré, sans DELETE.
- Sans le correctif, le banc est rouge (rapport T20).
- Preuve par profil : la lecture suit `app_state_lesbar` (banc) ; le geste est réservé à service_role.
