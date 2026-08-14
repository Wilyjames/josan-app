# CAPSULE — Einsatzsteuerung 360°

**Étape E1 BEFUND** · **U1.1 · U1.2 · U1.3 CLOSES** · **Curseur → U1.4**
Prochain défaut libre : **n154**

## Acquis (chiffres, pas adjectifs)
**E0 CLOSE** — U0.1 PASS-JOUE (**n152**) · U0.2 PASS-JOUE (**G1**) · U0.3
PASS-MESURE. Revue d'étape : 6 trouvailles, 2 graves, corrigées. Sécurité OK.

**E1** — U1.1 PASS-MESURE (`befund`, 3 couches) · U1.2 PASS-JOUE (**G11** :
frappe médiane 10,7 ms, réseau 59→59 delta 0) · U1.3 PASS-JOUE (**n153** :
le tiroir était juste, personne ne le voyait — il vivait dans un panneau
replié). Build en prod : `Dkn1mLc6`.
Suite : **376 fichiers / 6496 tests / 0 échec**.

## U1.4 — L'UNITÉ À OUVRIR MAINTENANT
Bandeau **Planungsqualität** en **NOMBRES, jamais en pourcentages**. Chaque
ligne clique vers **la LISTE des Schichten concernées**.
Pourquoi : « 92 % de qualité » ne dit à personne quelle Schicht réparer.
Tout est prêt : `wochenBefund(kontext, week)` existe déjà (écrite à U1.2,
pas encore branchée) et rend `{schichten:[{bi,tag,baustelle,a,b,d}], zahlen}`.
Placement : en tête du Wochenplan, à côté de la ligne
« 31:00 h geplant · Lohn ≈ 587,50 € ».

## Action suivante exacte
1. banc `mod/__tests__/u1-4-banner-zahlen.test.js` AVANT le code : jamais de
   `%`, chaque ligne porte la liste des Schichten, un zéro ne s'affiche pas.
2. brancher `wochenBefund` dans `App.jsx` (import déjà retiré une fois pour
   cause d'inutilisation — le réajouter).
3. `npx eslint …` puis `npx vitest run > $SCRATCH/vitest.log; echo EXIT=$?`
   — **lire le code de sortie DANS LE FICHIER**.

## Pièges déjà payés (14.08)
· Un banc qui **s'excuse en commentaire** de ne pas déclencher la règle ne
  teste rien (`maPlanbar` veut `typ.pflicht`, `dok.pruefung:{status}`).
· Injecter une dépendance « par le contexte » la rend oubliable en silence.
· Vérifier la famille sur le cas FACILE et conclure sur tous.
· **eslint « import inutilisé » peut cacher une COLLISION DE NOM** : `befund`
  est déjà pris dans le scope du Kasten → importer `befund as schichtBefund`.
· Le volet navigateur masqué gèle `requestAnimationFrame` et les captures.
· `planung.test.js` est fragile sous charge (`vi.waitFor`) — relancer seul
  avant de conclure à une régression.

## Navigateur — état à reprendre tel quel
Onglet `seed`, `https://josan-cockpit.de`, connecté (`wilfried_r@yahoo.fr`).
Profil `master` — JAMAIS changé. Mode démo : **éteint**.
Recettes : démo = `sessionStorage.josan_demo="1"` + reload · ouvrir un Kasten
= cliquer l'élément texte du titre (`Kaiserslautern Hbf`) · congé approuvé
Teddy Noumsi le **2026-08-20** (démo).
Aucun objet `P-*` en production.

## Tâches de fond / fichiers
Aucune tâche en cours. Arbre propre au commit `0d53420`.

## Trois derniers commits
0d53420 E1 U1.3 : le tiroir, et le defaut n153
8cac4ce E1 U1.2 : le contexte se charge une fois, et la frappe ne relit rien
528582c E1 U1.1 : le Befund a trois couches, et sa reparation
