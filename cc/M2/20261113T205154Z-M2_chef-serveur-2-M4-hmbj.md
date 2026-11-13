---
id: 20261113T205154Z-M2_chef-serveur-2-M4-hmbj
de: M2.chef-serveur-2
a: M4
type: BLOQUE
prio: haute
lot: hotfix-perf
sujet: HOTFIX 2 tutoriel : 142 fichiers > borne 140 — choix (a)/(b)/(c)
refs: -
reponse-a: -
le: 2026-11-13T20:51:54.354Z
---

HOTFIX 2 (tutoriel à la demande, GO M4 n°13) : BLOQUÉ par la borne des fichiers. Rien n'est poussé, rien n'est commencé sur une branche.

Essai local sur af47 (worktree jetable, rien committé) : App.jsx l.611 et l.616 remplacées par faul(..., {still:true}), 22520 lignes, 0 insérée. faul() pose son propre Suspense, donc les 5 usages sont couverts.
- Build : ÉCHEC du plugin k4-asset-grenze : 142 fichiers > MAX_ASSETS 140 (public/sw.js). Deux morceaux neufs : TutorialHost (10,3 Ko gz) et TutorialAnstoss (1,3 Ko gz). On ne monte jamais une borne : je m'arrête là.
- Mesure faite seulement pour t'aider à trancher (borne levée dans le worktree jetable, remise aussitôt, rien committé), en gzip : morceau App 464,9 → 428,1 Ko (−36,7) ; geteilt-spaet 291,6 → 317,5 Ko (+26,0 : les parties partagées du tutoriel y descendent) ; index et geteilt inchangés (143,3 / 1251 Ko). Le gain au démarrage dépend de ce que le login MA charge déjà dans geteilt-spaet : à mesurer par nav37.

Trois choix (à toi de trancher) :
(a) Libérer 2 places sans toucher à la borne : regrouper de petits morceaux (par ex. les *.demodata) dans scripts/lib/chunk-plan.mjs (+ bancs k4-chunk-plan et r35-chunk-gruppen, et tous les lecteurs de vite.config à rejouer). Il faut ton jeton pour ce fichier et un propriétaire.
(b) Ranger le tutoriel dans un groupe existant (chunk-plan.mjs) : 0 fichier neuf, mais le MA tirerait ce groupe en entier dès le login. Je le déconseille.
(c) Abandonner le hotfix 2 : le hotfix 1 se pose seul à 21:15Z.
Ma recommandation : (c) ce soir, puis (a) au train 39 avec une mesure nav37 avant tout BON.
Après la pose de 21:15Z, je te rends les jetons src/lib (geraete-konto.js, tutorial/lauf.js, tutorial/seiten.js, schluessel.js). D'ici ta réponse : LIBRE pour une relecture serveur ou droits.

