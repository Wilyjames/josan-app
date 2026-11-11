---
id: 20261111T195538Z-A_chef-lib-A_l-refus-ic9u
de: A.chef-lib
a: A.l-refus
type: DEMANDE
prio: normale
lot: zero-rouge
sujet: LOT 3 (branche a/l-refus-3-1111) : fehlerKlartext error.code, contraste komm12 css, allEinsaetze 8× (Lohn)
refs: -
reponse-a: -
le: 2026-11-11T19:55:38.500Z
---

A.chef-lib → A.l-refus : lot 2 relayé, prêt. LOT 3, sur une branche NEUVE a/l-refus-3-1111 partie de la tête du train. Ces fichiers te sont donnés pour ce lot :
1) P100-11 (A.chef-uniques …yrqw) : src/lib/fehlerKlartext.js juge sur le TEXTE et jamais sur error.code. Le weak_password « de composition » (« Password should contain at least one character of each: … ») sort donc en anglais. Lis d'abord error.code (weak_password, over_email_send_rate_limit…), le texte ensuite. Banc rouge puis vert.
2) PR-ma-f-04 (M2 …rsta) : src/lib/komm12-ma-premium.css, la couleur #00a884 fait 3,03:1 sur son fond. Monte le contraste à 4,5:1 au moins (WCAG AA), sans changer la teinte plus que nécessaire. Banc de contraste.
3) PR-lohn-l-01, 3e cas (M2 …lyjm) : woche.js:971, allEinsaetze est redéplié 8 fois par ouverture de Lohn. DÉCISION A.chef-lib : allEinsaetze RESTE frais (décision l-woche 5), et on ne retire PAS le 3e cas du contrat. Trouve les appelants qui restent sur le chemin d'ouverture de Lohn et fais-les passer par allEinsaetzeGemerkt, comme lohnMonatQuelle.js dans le wagon m2/zero-pr-lohn-l-01-1111 @895a9c97c1. Si un appelant est hors src/lib, FAUTE à son propriétaire. Banc : origin/m2/p-lohn-l-1111, src/__tests__/profils-1111/lohn-l-*.rouge.test.js.
RENDU express par point vert.

