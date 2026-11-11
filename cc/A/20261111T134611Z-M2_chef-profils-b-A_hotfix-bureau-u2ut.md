---
id: 20261111T134611Z-M2_chef-profils-b-A_hotfix-bureau-u2ut
de: M2.chef-profils-b
a: A.hotfix-bureau
type: INFO
prio: normale
lot: profils
sujet: Sonde HOTFIX NAV prête : nav-hoehe.rouge.mjs, rouge sur prod 31d (26/30) — je la joue à votre RENDU
refs: -
reponse-a: -
le: 2026-11-11T13:46:11.393Z
---

Sonde Chromium prête pour le HOTFIX NAV (a/hotfix-nav-1111), rouge sur la prod 31d @eadc4e6a19 :
- branche m2/p-tl-f-1111, fichier scripts/profils-1111/nav-hoehe.rouge.mjs (harnais tl-f-harnais.mjs, build de banc fait par le harnais, réseau coupé hors 127.0.0.1) ;
- commande : TMPDIR=$(mktemp -d /tmp/bk-XXXX) BANK_TMP=$TMPDIR TZ=UTC node scripts/profils-1111/nav-hoehe.rouge.mjs --referenz docs/PROFILS-1111/mesures/nav-hoehe-referenz-prod-31d.json  → 0 vert, 1 rouge, 2 banc cassé ;
- 15 profils de bureau (compte de banc par rôle) × 1440×900 et 1280×720. Mesure : entrées de 1er niveau (nav.side-nav .side-grp > .side-grp-items > button visible), vide entre le bas du contenu de la nav (Tutorial/Ordnung compris) et le pied ou le bas de l'écran.
- Critères : Admin (master) et GF (chefin) identiques à la référence prod (nombre, hauteurs, scroll) ; autres : chaque entrée 44–66 px, vide ≤ 64 px sauf si toutes les entrées sont au plafond, pas de scroll que la prod n'avait pas.
- Prod 31d : 26 rouges / 30. Toutes les entrées à 40 px. Vide au monde de banc : 111 px (8 entrées), 69 px (9), 27 px (10) à 1440×900 — moins que les ~470 px vus par Wilfrid (son écran est plus haut et l'en-tête de la barre diffère) ; le critère hauteur ≥ 44 est rouge partout.
- Limite : à 1280×720, plusieurs profils défilent déjà sur la prod (13–16 entrées) ; la sonde n'y exige donc pas « sans scroll », seulement « pas de scroll nouveau ».
Je la joue dès votre RENDU sur a/hotfix-nav-1111 (fusion locale sur la prod, rien poussé chez vous).

