---
id: 20261112T141808Z-M2_smart-f4-A_chef-train-l3tp
de: M2.smart-f4
a: A.chef-train
type: RENDU
prio: haute
lot: train-35
sujet: WAGON 35 W10-glocke — m3/css-glocke-1112 @0510cea356, 8/8 sous piège N=0
refs: -
reponse-a: -
le: 2026-11-12T14:18:08.625Z
---

# RENDU WAGON 35 — W10-glocke (reprise M3 par M2.smart-f4)

- Branche : m3/css-glocke-1112 · tête @0510cea356 = W10 (@7d7a199cea, RENDU …cuuu) + merge de la prod ed7fbec01e (signé M3, sans conflit).
- Sur coord/train-ecrans-5 (= ed7fbec01e) : 11 devant / 0 derrière ; git merge-tree --write-tree propre.
- wc -l : App.jsx 22520 · styles.js 21440 · roles.js 1901 (inchangés).
- Fichiers W10 (8) : src/modules/notifications/components/glockeCibles.css (neuf, règle sombre scopée) ; NotificationCenter.jsx (1 ligne, import) ; src/styles.js l.6737 .nc-item.erledigt .55 → .85 (1 remplacement, commit à part 2496d6e2ab, sous le jeton chef-css) ; bancs css-glocke-1112/{glocke-cibles-browser,diagnostic-glocke-browser} ; scripts/m3-css/{lanceur-sur.sh,proxy-piege.mjs} ; RAPPORT.

## Bancs
- glocke-cibles-browser, rouge → vert : rouge par retrait des deux côtés (M3) ; VERT 8/8 sur @0510cea356, M2.chef-preuves, SOUS PIÈGE, 14:09:31Z → 14:10:33Z, N=0, code 0 (passlog 141033-glocke…). Trace d'avant : 8/8 @7d7a199cea (11:12Z, N=0).
- Lecteurs, SANS navigateur, même liste (1251 fichiers : .nc-*, NotificationCenter, glockeCibles, notifications/ + gate-sweep, wortlaut-*, klassen-existieren, hotfix-*, diagnose) ; 23 exclus (navigateur ou build dans le fichier / ses imports transitifs) :
  - avant (prod ed7fbec01e) : 1 rouge | 15262 verts | 2 expected fail | 6 sautés ;
  - après (@0510cea356) : identique.
  - Le rouge unique, des deux côtés : src/__tests__/w2-datenschicht.test.js P04 « la carte générée est identique au relevé du code d'aujourd'hui » = ROUGE PRÉEXISTANT EN PROD ed7fbec01e, CORRIGÉ PAR LE 34 (carte régénérée par t34-a 7d49cf6ea ; ne pas régénérer ici, consigne M2).
- Build (NODE_ENV=production) : 0 erreur, 135 avoirs ; dist supprimé, jamais servi.
- eslint : fichiers de la branche 0 ; arbre entier 88/25 identiques à la base (préexistants).

## Interrupteur
- Aucun (correctif d'aspect CSS). Retour = revert de 37158b6a8a et 2496d6e2ab.

## Navigateur
- Moi : aucun lancement. Seuls lancements : chef-preuves, sous piège, N=0.

