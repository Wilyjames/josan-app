# Interrupteur `planung:rt_lesefehler_behalten_1206` — une relecture temps réel qui tombe ne retire plus la semaine (06.12.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"planung:rt_lesefehler_behalten_1206"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `planRtLesefehlerAn()` (`src/lib/planRtLesung.js`, lecteur pur `schalterKarte`), par `planRtLesungAnwendbar(w)`. Interrupteur CLIENT, aucune migration. M3 allume.

## Pourquoi
Mission 21, point 1 (défaut transmis par B1, audit des circuits du 04.12, GRAND-CHANTIER/B/A-TRANSMETTRE.md). Cycle temps réel du plan (App.jsx, l.1700-1714 sur 4673161e5a) : `readWeek(tag, { basis: false }).catch(() => undefined)`, puis `if (!w)` retire la semaine. Une lecture TOMBÉE (timeout, réseau) était prise pour une semaine SUPPRIMÉE : la semaine disparaissait de l'écran jusqu'au tick suivant ou au rechargement. La base W2 est déjà protégée côté planung.js (B1 @d91b0621c5).
Prouvé par le banc sur les vraies lignes d'App.jsx : la lecture tombe → la semaine affichée sort de `data.weeks`.

| AUS (aujourd'hui) | `"an"` | Banc |
|---|---|---|
| L'app d'hier : toute réponse s'applique, `undefined` compris. | Une lecture tombée (`undefined`) n'applique rien (ni base ni écran) ; `null` (semaine supprimée) et une semaine lue s'appliquent comme hier. | `src/lib/__tests__/m10p-plan-rt-lesefehler-1206.test.js` (10 essais, dont 7 sur les vraies lignes d'App.jsx : vivantes, et reconstruites sans la garde) |

## Réserve
- App.jsx l.1703 appelle la garde (`if(planRtLesungAnwendbar(w)&&!inTipparbeit(tag)&&antwortAnwenden("plan:week:"+tag,losAm)){`, import l.9) — oui de principe de M3 (06.12 06:00Z), M3 relit le hunk à la pose. Banc sur les vraies lignes : rouge avant la ligne d'App.jsx, vert après.
- Un vrai changement distant pendant la panne est rattrapé au tick suivant (le cycle relit la clé).

## Basculer
```sql
update public.app_config set value = value || '{"planung:rt_lesefehler_behalten_1206": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging) : ouvrir une KW ; couper le réseau (DevTools, offline) pendant qu'un collègue modifie la semaine : la semaine reste affichée ; réseau rétabli, la modification arrive au tick suivant.
Retour en arrière : supprimer l'entrée.
