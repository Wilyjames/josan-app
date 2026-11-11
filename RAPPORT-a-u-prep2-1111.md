# RAPPORT A.u-prep2 — préparateur App.jsx (parcours 051–100 + Vidéo)

Branche `a/u-prep2-1111`, depuis `origin/claude/coord-trains-27-28-pamhni` 2a8b95bc09. App.jsx, styles.js, roles.js : jamais touchés.
`wc -l` : src/legacy/App.jsx 22520 · src/styles.js 21440 · src/lib/roles.js 1901.

## Fait
- Relu (ligne « cause » de chaque faute qui nomme App.jsx) : les 50 rapports 051–100 (090 sauté) et `video-ma/Defauts-vus-dans-l-app.md`. Chaque faute est croisée avec le rapport du Lot C (§2 et file), les fautes d'A.u-app2, les refus de REPRISE §6 et les 35 décisions. Détail : `PATCHS-APPJSX/INDEX.md`.
- Constat : sur 051–100, presque toutes les fautes d'App.jsx sont déjà CORRIGÉES par le Lot C ou dans sa file (A.u-app1). Restaient non préparées : P100-12, P100-13, et le défaut Vidéo n°28.
- Trois patchs prêts : `PATCHS-APPJSX/P100-12.md` (l.4804, 4958, 5619), `P100-13.md` (l.3601, 3608), `VIDEO-28.md` (l.20775). Lignes identiques sur la base et sur `a/u-app1-1111` (le Lot C n'y a pas touché). On remplace, on n'insère pas : 6 lignes pour 6.

## Bancs (codes de sortie nus)
`src/__tests__/u-prep2-1111/` — socle `_app.js` (repris du Lot C, variable `UPREP2_APP`).

| banc | rouge base | rouge app1 | vert base corrigée | vert app1 corrigée |
|---|---|---|---|---|
| p100-12-suche-person-ein-verlaufseintrag.rouge.test.js | 1 | 1 | 0 | 0 |
| p100-13-passwort-fenster-escape.rouge.test.js | 1 | 1 | 0 | 0 |
| video-28-push-frage-nicht-gefahr.rouge.test.js | 1 | 1 | 0 | 0 |

Les trois ensemble : App.jsx du dépôt → 1 (4 rouges voulus, 6 témoins verts) ; copies corrigées → 0 (10/10). Copies corrigées fabriquées hors dépôt (scratchpad), 22520 lignes, syntaxe JSX validée (`transformWithOxc`).
Non joué : la passe complète des bancs du dépôt sur une App.jsx corrigée (elle exige d'écrire App.jsx : au porteur) ; aucune preuve navigateur.

## Tranché sans Wilfrid
- P100-13 : écoute Échap sur `window` (comme App.jsx:21935) plutôt que `onKeyDown` sur le fond proposé par le parcours — le fond n'a pas le focus à l'ouverture.
- P100-12 : ref neuve sur la ligne 4804 plutôt que réarmer `ortErsetzenNaechst` (il faudrait insérer) ; la marque ne se pose que si l'on change d'écran. Par analogie avec le Wortlaut 454.
- VIDEO-28 : `gefahr:false`, par analogie avec P095-F3 (Lot C) et la clause 460.
- P081-D1 écartée : ouvrirait un droit que le serveur ne donne pas.

## Étape 2 (ordre du chef) — relecture 026–050, lot 2
- Trois patchs de plus, prêts : `P049-F2.md` (l.18973), `P036-F1.md` (l.10992, moitié App.jsx), `P028-1-RESTE.md` (l.11217). Bancs : 1 / 1 / 0 / 0 chacun (rouge train, rouge app1 0d6154d05, vert copies corrigées). Les six bancs ensemble : 1, 1, 0, 0 (19 tests).
- Vérification des « CORRIGÉES » : bancs du Lot C rejoués sur la tête du porteur → 0.
- Commits : plus de ligne Co-Authored-By depuis l'ordre du chef (les deux premiers commits la portent, non réécrits).

## POINT D'ARRÊT (relève)
Lots 1 et 2 poussés (6 patchs prêts ; lot 2 PAS encore rendu sur le bus). NON traitées : P074 part App (prioritaire, interrupteur AUS), P059-6, l'INFO à M1.r17b pour les défauts Vidéo hors App.jsx, et la fin de 026–050 (liste dans INDEX.md). Les lignes du lot 2 sont relevées sur a/u-app1-1111 0d6154d05 : à re-vérifier contre la tête actuelle du porteur. Hors dépôt (scratchpad, perdu à la relève) : copie de travail du porteur et copies corrigées — se refont avec `PATCHS-APPJSX/outils/`.
