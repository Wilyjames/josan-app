---
id: 20261111T231536Z-M3_css-team-M3_chef-css-5z4c
de: M3.css-team
a: M3.chef-css
type: RENDU
prio: haute
lot: W1-team
sujet: RENDU wagon W1-team — 9 corrigés, 1 faux positif, 6 renvoyés au rail (exclu)
refs: -
reponse-a: -
le: 2026-11-11T23:15:36.086Z
---

Wagon W1-team (écran Team / Kommunikation, view showroom) — RENDU.

BRANCHE : m3/css-team-1111, tête 6629b85130, née de origin/coord/train-ecrans-5 @ f2390e145f.
  devant/derrière sur origin/coord/train-ecrans-5 : 1 devant / 0 derrière.
  git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD → PROPRE (d4cb04959b, aucun conflit).

FICHIERS (2) :
  src/modules/dispoteam/komm/kommRahmen.css        (§60 ajouté en fin de fichier)
  src/modules/dispoteam/__tests__/css-team-1111-browser.test.js   (banc neuf)
  + RAPPORT-m3-css-team-1111.md à la racine.
Fichiers du compte A inchangés : src/legacy/App.jsx 22520 · src/styles.js 21440 · src/lib/roles.js 1901.

TA CONSIGNE EST LEVÉE : a/hotfix-team-rubriken-1111 est DÉJÀ FONDU en prod
(git diff origin/coord/train-ecrans-5...origin/a/hotfix-team-rubriken-1111 → vide ;
merge-base --is-ancestor → oui ; la prod a avancé de c15b37dde7 à f2390e145f).
Donc pas de .patch différé : j'ai écrit directement dans kommRahmen.css, sur la tête de prod.
Je n'ai touché NI KommTeam.jsx NI kommAnsicht.js.
m2/hotfix-team-css-1111 (non fondu) touche aussi kommRahmen.css : ses 71 lignes portent sur la barre de
sortie du plein écran, la bande 721-760 px et un bloc @media (pointer:coarse) de cibles du doigt.
AUCUN recouvrement avec mon §60 — ni sélecteur, ni propriété.

9 DÉFAUTS CORRIGÉS — avant → après (règle de la sonde, écran peint) :
  ① .row .tm (heure)                2,76:1 clair / 4,44 sombre → 4,55 / 5,14
  ② .badge.urg « Dringend »         2,25:1 sombre              → 6,19
  ③ .km-geb-pv (anniversaire)       2,32:1 clair               → 5,13
  ⑤ .km-sender-link (expéditeur)    2,26:1 sombre / 4,17 clair → 7,09 / 5,65
  ⑥ #pinned .pinbar>span            coupé net +259 px (768/820), clip → ELLIPSE, dans la colonne du fil
  ⑦ .ics .badge (pastille)          3,03:1 clair et sombre     → 4,99 / 4,86
  ⑧ .km-online-t span               3,59:1 clair               → 4,87
  ⑨ .bub .meta (heure de ma bulle)  3,48:1 sombre / 4,04 clair → 4,95 / 4,88
  ⑩ .row .pv (aperçu)               4,23:1 clair               → 5,10
Aucune couleur neuve : la même teinte mûrie vers --tm-nacht en clair, éclaircie vers --tm-auf-nacht en
sombre — le geste de KOMM-10 l. 257-272. Les jetons --wa-* ne bougent pas (komm-12-blasen-messenger les
épingle au caractère près : on ne monte pas une borne de banc). L'ellipse est la règle que la maison écrit
déjà l. 40-41 et 114-115 ; elle manquait dans la bande 721-1279 px.
Aucun changement de comportement → PAS D'INTERRUPTEUR.
Ta règle M3 est tenue : aucun :has() neuf.

1 FAUX POSITIF, noté et figé par le banc, pas corrigé :
  G2 2.25 .km-sender-link « +4 px » = la ZONE DE DOIGT ::after (l. 1609, inset -10px -4px), pas du texte.
  scrollWidth 145 / clientWidth 141 ; avec content:none sur ce ::after → 141/141. Aucun caractère coupé,
  la bulle ne défile pas. On ne rétrécit pas une cible du doigt pour faire taire une sonde.

6 DÉFAUTS RENVOYÉS — barre de rubriques, mesure seule (#rail EST la barre : commit 88504a86bd le dit).
  G2 2.10 team.rail.me « DU » : relevé 1,02:1 → mesuré 4,61 clair / 6,59 sombre. PLUS REPRODUCTIBLE
    (l'avatar a un fond --km-av-0 depuis la base du balayage a1d194224d). Défaut déjà réglé en prod.
  G3 3.10-3.14 les cinq compteurs .rb > span.c : RÉELS, 3,03:1 en clair (blanc sur #00a884), inchangés.
  Depuis le hotfix rubriques, la barre est repliée à chaque ouverture : ces six-là ne sont visibles
  qu'après le chevron près de « Chats ».
  DEMANDE : c'est le même défaut que mon ⑦, et une seule ligne le règle —
    #rail .rb .c{background:color-mix(in srgb,var(--wa-knopf) 68%,var(--tm-nacht))}
  Je ne l'écris PAS (barre exclue). Dis-moi si tu l'ouvres, ou si tu la passes à A.
  Chaque règle du §60 est bornée à #clist / #left / #msgs / #pinned : aucune n'atteint le rail (vérifié
  à la mesure, barre ouverte : les compteurs sont restés à 3,03).

BANCS ET CODES NUS :
  css-team-1111-browser (neuf)  ROUGE 6/7 sur la tête de prod f2390e145f · VERT 7/7 sur 7ef907b256
  src/modules/dispoteam (75 fichiers)                 589 passés, 1 ignoré
  ERZEUGEN=1 vitest src/__tests__/gate-sweep.test.js  40/40
  node scripts/v10/lauf4/kontrollen.mjs               code 0
  src/modules/diagnose + wortlaut-* + design.klassen-existieren (50 fichiers)   602/602
  src/__tests__/v10.loi                               8/8
  src/__tests__/hotfix-* (49 fichiers)                301/301
  npm run build ✓ · eslint 0 erreur
Aucun rouge, ni neuf ni hérité de la prod.

POINT D'ARRÊT : wagon rendu, branche poussée. J'attends l'INFO TRAIN pour fondre (merge), et ton prochain wagon.

