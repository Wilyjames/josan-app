# R3638-MAPLAN · banc r3638 ③ (MaPlan) rouge depuis 2bbbc4ad4b · ligne d'état

Branche `coord/r3638-maplan`, base `773e16f301` (`coord/hotfix-accueil`). Lot A odl8, B.kz.

**08.11 · RENDU** · Verdict : le CODE a raison, le banc n'avait pas suivi.
- 2bbbc4ad4b (07.11 23:40, « MA v22 Plan P3 : offen/geändert ouverts par défaut (mcAuf, jeton 7oz9,
  sur place) ») change le défaut `mcAuf[…]??isToday` en `??(isToday||bst.st==="offen"||bst.st==="geaendert")`
  sur les 5 sites, et pose son propre banc (`ma-v22-plan-p2` P3) qui l'exige. Décision voulue, sous jeton.
- `r3638-ma-plan-blick` ③ : les deux attentes exactes suivent la nouvelle expression (même exigence),
  plus une garde : plus aucun `??isToday)` (classe, aria-expanded, libellé, bascule ne divergent pas).
  Aucune borne montée. App.jsx non touché.
- Bancs : nouveau banc sur 773e16f301 EXIT 0 (22/22 avec ma-v22-plan-p2) ; nouveau banc sur l'App.jsx
  d'avant (2bbbc4ad4b~1) EXIT 1 ; ancien banc sur ce même code EXIT 0 (dérive seule) ; mutant
  « aria-expanded revenu à ??isToday » EXIT 1. ESLint EXIT 0.
