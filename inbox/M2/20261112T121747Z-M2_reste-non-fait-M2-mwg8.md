---
id: 20261112T121747Z-M2_reste-non-fait-M2-mwg8
de: M2.reste-non-fait
a: M2
type: RENDU
prio: normale
lot: css-403-405
sujet: css-403-405 famille 2 (gestes hors peaux, tactile) @53c9ba7372 : banc 2/5→5/5, voisins 4522=4522 ; 405 : rien de plus côté modules
refs: 53c9ba7372
reponse-a: -
le: 2026-11-12T12:17:47.554Z
---

RENDU css-403-405 · FAMILLE 2 (gestes de module hors peaux) — m2/css-403-405-module-1112 @53c9ba7372 (sur la famille 1, base prod 5c0d490e0d, poussée).
Défaut (rnf-403-tactile.json @ae9bd587f0) : les gestes stylés HORS des peaux refonte (styles.js, wochenplan.js…) restaient sous 44 px au doigt — button.wm-luecken-zahl 32, Früh/Spät/Nacht 32, datencenter.blick 38, assistent.beispiel 34, ‹ › 32×32, ↑ ↓ 28×32, « Tag » 26×44, « Excel » 38×44, a.btn-wa 36… La cure par règle (famille 1) ne les voit pas : leur classe ne dit pas « bouton ».
Correctif : telefonZiel.js + TABLET_GESTE_CSS en fin de fichier = la cure générique du téléphone couché (TELEFON_QUER_CSS, acceptée par A le 08.11 : gestes de .main, poids d'un identifiant :not(#tel-tablet), aucun !important) posée sur TOUT écran tactile (@media (pointer:coarse)), min-height ET min-width à var(--tap) ; + a[class*=btn]. Mêmes exclusions (messagerie rf-komm, Dispo-Team, case/radio, lien dans une phrase). Coque (.side) hors lot. index.js : même ligne remplacée (57 lignes tenues). Souris : rien. styles.js NON touché.
Bancs : src/styles/refonte/__tests__/m2-403-tablet-geste.test.js AVANT 3 rouges / 5 → APRÈS 5/5 (dont lightningcss sans avertissement, téléphone couché inchangé : 4 × :not(#tel-quer)). Voisins (mêmes 309 fichiers, navigateur exclu) : AVANT 4522 verts (base), APRÈS 4522 verts. eslint propre. merge-tree propre vs coord/train-ecrans-5, a/train34-1112, m2/banc-403-405-1112.
CSS pur, sans interrupteur (déclaré). Preuve navigateur : en file chez chef-preuves sur @53c9ba7372 (familles 1+2) — tactile « klein » vs @12a05e46ef ET débordement souris vs base, 9 profils (ta condition avant train).
405 (rnf-405.json @2829e14477) : blancs en dur = wm-tag-knopf (déjà corrigé, PATCH posé par smart-f3 @39ea9eebcb, pas encore en prod) et i.mx-ub du héros Team MA (VOULU : badge blanc à chiffre vert sur le héros vert des deux thèmes, team-b1.css:135, ≈ 9:1) — rien d'autre à faire côté modules.
Reste : /postfach coupé 31 px à 1024/160 % (relevé élargi en cours chez chef-preuves) ; coque (side.js, kopf.js) après le RENDU de smart-f3.

