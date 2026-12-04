# Interrupteur `planung:fond_lesen_ohne_cas_1204` — une lecture de fond n'arme pas une écriture périmée (04.12.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"planung:fond_lesen_ohne_cas_1204"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `fondLesenOhneCasAn()` (`src/data/repositories/planFondCas.js`), utilisé par `src/data/repositories/planung.js` (`readWeek`, `wochenLesen`, `planBasisUebernehmen`). Interrupteur CLIENT, aucune migration. M3 allume.

## Pourquoi
Audit M10-B1 (04.12.2026), prouvé en PGlite : en mode `tables`, toute lecture de la semaine posait les empreintes du compare-and-swap de la page, même une lecture de FOND (`readWeek(tag, { basis: false })` : documents Echtzeit, Kraftstoff, cascade Baustelle, relecture temps réel que l'écran n'adopte pas). L'écran gardait l'ancienne semaine, les empreintes disaient la nouvelle : une écriture simple de l'écran (persistAll : import Excel, cascade) défaisait la saisie d'un collègue sur un autre Kasten, réponse `ok`, sans refus (le serveur `_kern`, 20261103120600, ne voyait « rien de changé chez le collègue »).
Décision (propriétaire, déléguée à M10, 04.12) : banc pglite d'abord ; correction seulement si le rouge est prouvé ; sous clé AUS si elle change un comportement.

| AUS (aujourd'hui) | `"an"` | Banc |
|---|---|---|
| L'app d'hier : chaque lecture avance les empreintes. | Une lecture `{ basis: false }` rend la semaine mais laisse les empreintes de la page ; les siennes sont gardées à part et ne deviennent celles de la page que si l'écran ADOPTE la semaine (`planBasisUebernehmen`, comme la base W2). Une écriture de l'écran périmé : le Kasten du collègue n'est plus réécrit (sa saisie tient, celle de l'écran aussi). | `src/__tests__/b1/b1-cas-lecture-de-fond-pglite.test.js` (4 essais : témoin sans lecture, témoin AUS = défaut, AN, AN + adoption) |

## Réserve
- Les lectures de premier plan (`readWeek(tag)`, la relecture avant écriture, le rejeu H2, `writeWeekZusammengefuehrt`) ne changent pas.
- Si une autre lecture ou écriture a changé les empreintes pendant la lecture de fond, on n'y touche pas.

## Basculer
```sql
update public.app_config set value = value || '{"planung:fond_lesen_ohne_cas_1204": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging, deux navigateurs) : A ouvre la KW ; B saisit un Kunde sur le Kasten 2 ; chez A, ouvrir Kraftstoff (lecture de fond) sans recharger le plan ; A lance une cascade/import qui écrit la semaine : la saisie de B est toujours là.
Retour en arrière : supprimer l'entrée.
