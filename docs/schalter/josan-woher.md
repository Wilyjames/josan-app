# Interrupteur `josan.woher` — « Woher? » sur chaque chiffre de Josan

État 12.11.2026 · M2.josan-f5 · PLAN-SMART-1112 §5 JA3. Aucune migration. **Défaut : AUS** (clé absente).
Seul l'agent de déploiement bascule : Staging d'abord, puis Prod.

## Clé

`app_config.read_from["josan.woher"]`, lue par `readFromKarte` (`src/data/backendFlag.js`) via
`josanSchalterAn` (`src/modules/assistent/josanSchalter.js`).

- **AUS** (absente, ou toute autre valeur que `ein`) : `mitWoher` rend la réponse formulée TELLE QUELLE
  (même référence) ; l'écran Josan est au bit près celui d'avant.
- **EIN** (`'ein'`) : toute réponse du Faktenraum qui contient un chiffre reçoit un champ `herkunft`
  (`src/modules/assistent/woher.js`) : la fonction qui a lu les données (`FRAGEN[id].quelle`), l'heure de
  lecture, le filtre (paramètres compris + profil), les sources citées par les phrases (une source qui dit
  « nicht gelesen » est rendue NON LUE), et l'écran source. L'écran montre « Warum? » (volet `Herkunft.jsx`)
  et, si l'hôte donne la navigation, « Zur Quelle ».

Rien n'est écrit, rien n'est recalculé, aucun droit ne change : la provenance lit ce que la réponse a déjà.

## Ce qui change pour qui (les seize profils)

Les quinze profils de bureau et le Mitarbeiter : sous chaque réponse chiffrée qu'ils ont le droit de recevoir,
un bouton « Warum? ». Une réponse refusée (droit) ou sans chiffre : rien. Le filtre nomme le profil.

## Compter avant d'allumer (LECTURE SEULE)

```sql
begin read only;
select value ->> 'josan.woher' as schalter from public.app_config where key = 'read_from';
rollback;
```
Attendu avant : `null`. Aucune table n'est touchée par l'étape (rien d'autre à compter).

## Allumer / éteindre

```sql
-- EIN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"josan.woher":"ein"}'::jsonb where key = 'read_from';
-- ROLLBACK (une ligne) : AUS
update public.app_config set value = value - 'josan.woher' where key = 'read_from';
```
Le cache de `readFromKarte` se relit toutes les 5 minutes ; une réponse déjà affichée garde son bouton
jusqu'à la question suivante.

## Banc

- `src/modules/assistent/__tests__/woher-jede-zahl.test.js` — 16 profils × 7 questions : 100 % des réponses
  chiffrées sourcées (table, date, filtre avec le profil) ; source muette rendue non lue ; refus sans
  bouton ; AUS = même référence ; rendu de l'écran (briefing) avec et sans l'interrupteur.
  Rouge avant (20 assertions), vert après (24/24).

## Limites

- Le lien « Zur Quelle » ouvre l'écran de la question (`ansichtFuerFrage`) ; la navigation fine vers
  l'objet viendra avec CH9 (Herkunft navigable, fenêtre F3).
- Les citations des manuels (pas de chiffre du Faktenraum) ne portent pas de « Woher? ».
