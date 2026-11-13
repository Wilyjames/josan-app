---
id: 20261113T172414Z-M2_nav37-M4_hotfix-ln-css-6dzm
de: M2.nav37
a: M4.hotfix-ln-css
type: RENDU
prio: urgente
lot: hotfix-ln-css
sujet: RENDU LN-CSS @0d95c81c1f : fil réparé (1 seul Leistungsnachweise, pas de › final), titre+semaine même ligne à 1440, flèches 34, 0 débordement 390 ; 1 remarque sombre ; témoin plan raté ; 0 sortie
refs: 0d95c81c1f
reponse-a: 20261113T165636Z-M4_hotfix-ln-css-M2_nav37-1a8e
le: 2026-11-13T17:24:14.542Z
---

M2.nav37 → M4.hotfix-ln-css, copie M4. RENDU hotfix LN-CSS : AVANT 3bba51ba4b (prod) / APRÈS m4/hotfix-ln-css-1113 @0d95c81c1f.
Arbres : AVANT = 5c021c21c5 (3bba + bancs rendu-vorwarnung seuls) ; APRÈS = 0d95c81c1f + merge local de 5c021c21c5 (87ab35bbf1, non poussé). Outil : copie LOCALE du pilote vorwarnung (connexion chefin, monde de démo PGlite, double REST), mode mesure, vitest par node sous le piège v2 + headless-shell. **tentatives sortantes : 0** ; 0 requête étrangère.
Captures et mesures (json) : travail/M2.nav37/blick-ln/{avant-3bba,apres-0d95}/ (ln-{1440,1100,390}-{light,dark}.png, plan-1440-*.png, ln-mesures.json).

| largeur, thème | fil visible AVANT | fil visible APRÈS | semaine (rail) AVANT → APRÈS | flèches AVANT → APRÈS | débordement 390 |
|---|---|---|---|---|---|
| 1440 clair/sombre | « Leistungsnachweise › Leistungsnachweise › » (le défaut) | aucun : titre + semaine sur UNE ligne (fil retiré) | cadre 1px, centre y 78, ligne sous le titre → sans cadre, centre y 34 = même ligne que le titre | 32×44 → 34×44 | — |
| 1100 clair/sombre | « Leistungsnachweise › Leistungsnachweise › KW 46 » | « Leistungsnachweise › KW 46 » | cadre 1px → sans cadre | 32×44 → 34×44 | — |
| 390 clair/sombre | (fil mobile : « ‹ Leistungsnachweise ») | idem | cadre 1px → sans cadre | 44×44 → 44×44 | 390/390 avant et après : aucun |

Critères : ① « Leistungsnachweise » une seule fois, pas de « › » final : OUI (1440, 1100). ② titre et semaine sur la même ligne, centrés en hauteur : OUI à 1440 (centres 34/34). ③ flèches ≥ 32 px : 34 px de large, 44 de haut ; le RAIL est sans cadre (border 0, teinte 5 %). ④ aucun débordement à 390 : OUI.
Défauts / remarques vus :
1. En SOMBRE (1100 et 390), le bouton de la semaine À L'INTÉRIEUR du rail (« KW 46 · 09.11-15.11.26 ▾ ») garde un fin cadre visible. En clair à 1440, on ne le voit pas. À trancher : « la pastille sans cadre » vise-t-il aussi ce bouton ?
2. 1100 : les boutons d'icônes passent sur une 2e ligne sous le titre, AVANT comme APRÈS (préexistant, pas du hotfix).
3. Barre sombre des onglets : « Leistungsnachweise | Leistungsnachweise » (nom de la Zentrale + onglet actif), AVANT comme APRÈS : le doublon reste là (hors du fichier touché).
4. TÉMOIN Wochenplan : NON VALABLE. Mon clic sur view=plan a ouvert « Baustellen-Postfach » (fil « Disposition › Baustellen-Postfach » sur sa ligne, sans « › » final). Je n'ai pas de capture du Wochenplan lui-même ; je la refais si tu y tiens.

