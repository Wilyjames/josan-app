# R9 · plan:schicht_entfernt_maid_1122 — staging seul, 22.11.2026 (rapport écrit à 18:50Z)

**Verdict : IMPOSSIBLE.** Pour r9-buero, le Wochenplan est en **lecture seule**, donc aucune cellule ne peut être vidée. Aucun rôle n'a été changé.

- Valeur avant : **absente** (AUS). Valeur après : **absente**. Elle n'a jamais été basculée. Relue à 18:49Z.
- `read_from["verlauf:ganz"]` au staging : **"aus"**. Même avec la clé AN, `logEreignis` n'enverrait donc aucune ligne de Verlauf. Il faudrait capturer l'objet rendu côté client, et pour cela vider une cellule.
- Build servi : index-yqskQKpH.js. Compte : r9-buero-1118 (Disposition · Fuhrpark), 1280 px.

## Ce que j'ai vu
- Disposition › Wochen-Übersicht › semaine 23.11-29.11.26 : la grille s'ouvre et les Kästen R9 sont visibles (VT-R9 Testbaustelle, R9-C3 Schutztest, R9-C3 Minijob, R9-C3 Kontingent).
- La grille ne contient **aucun champ éditable** (0 input/select/textarea). Le bandeau dit : « Nur Lesen — der Wochenplan wird von der Einsatzplanung gepflegt … ». Cela suit `src/lib/roles.js:84` (fuhrpark : « Wochenplan (Lesen) »).
- Un 403 sur `rpc/planbar_medizinisch` à l'ouverture de la semaine. C'est le refus normal pour ce profil, ce n'est pas une écriture.

## AUS vs AN
Non joué : sans cellule à vider, il n'y a rien à comparer.

## Écritures relues en base
Aucune écriture de ma part, aucune cellule touchée, aucun DELETE, aucune cloche envoyée. Aucune ligne `plan:week:*` n'a été modifiée par moi.

## Pour le rejouer
Il faut un compte R9 qui écrit au Wochenplan, par exemple r9-el-1122 (Einsatzleitung) ou r9-m6-1117. Avec `verlauf:ganz = "aus"`, la preuve devra venir de l'objet que `logEreignis` rend, lu dans le navigateur, puisque rien ne part au réseau. Sinon il faut un essai avec `verlauf:ganz` rallumé, ce qui dépasse cette clé.

## Fichiers
`/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/explore2.cjs`, capture `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/shots/explore2-woche.png`.
