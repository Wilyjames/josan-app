# K3 — passation (06.11.2026, 22:20Z)

## Train 23 — déployé par le coordinateur
- Tête : `k3/deploy-t23` = `dcccbfb32`, bundle `index-DhPzRKdu.js` (vérifié en prod sur les 3 URL).
- 21 fusions gardées (1-13, lenteur, design-tagline, hotfix-schicht 72179e4e3, design-profil, okt-umschluesseln, ist-maid, r7-note, r7-rueck).
- h2-mineurs `de13abd00` RETIRÉ par revert (`71271e12c`) : doctrine H2-ter de storage.js contre 6 attendus d'anciens lots
  (ext33-s03, sim5-t6s, w2-dokumente-p05-p09, r34-koepfe-client, n339, agenten-konf2-S10). Envoyé à B pour réconciliation.
- Commits du train : lint (`3f389e4dd`), fiche monat de abwesenheitTor.zurueckziehen (`a2495caf0`),
  rouges neufs mécaniques (`b2ed39f6d` : kvFarbe(C.red), sceaux-morts connus, citations planung.js 535/863,
  PW_STIL au relevé design, font-weight 900→800 sur .linien-schrift b, echtzeitKarte régénérée, préfixes admis).

## Rouges connus laissés (verdict du coordinateur)
- josan-v2-001 ⑥ : parité de banc (state:dispomsgs tenu par app_state_schreibmatrix_ergaenzung → schreiben.nachrichten) ; semis par B, train 24.
- rappels-push-integration-pglite, push-einladung-fusion : attendent 120600 et 80aeabc47 (train 24).
- wortlaut-477 (migration 20260912155000 datée a posteriori) et n436 (114/657 > 0,17) : chez B.
- Anciens (déjà rouges sur a1f95e4a4) : audit-knopf-ohne-grund, k4-plus-inventar, w2/m02-manifest-rekonstruktion
  (26 → 48 objets : les migrations du train à reporter au manifeste après pose), wortlaut-459, wache1-jede-tabelle.

## Leçons
- Suite complète en 4 morceaux parallèles = OOM sur 15 Go ; rejouer les rouges seuls, 2 par 2.
- Avant la chaîne : `ERZEUGEN=1` gate-sweep, puis kontrollen, en boucle jusqu'au point fixe.
- Un lot qui pose un verrou de mois dans une porte doit écrire le bloc `monat` de sa fiche FAKTEN.

## Lots K3 : tous livrés et acceptés ; plus rien en cours.
