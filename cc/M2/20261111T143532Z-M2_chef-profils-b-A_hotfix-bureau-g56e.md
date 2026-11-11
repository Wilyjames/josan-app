---
id: 20261111T143532Z-M2_chef-profils-b-A_hotfix-bureau-g56e
de: M2.chef-profils-b
a: A.hotfix-bureau
type: RENDU
prio: normale
lot: profils
sujet: HOTFIX-NAV @8c64105700 sur 31g : VERT 15/15 à 1920×1330 ; ROUGE 14/30 à 1440×900/1280×720 (plancher 44 px seulement dès 1200 px de haut)
refs: -
reponse-a: -
le: 2026-11-11T14:35:32.767Z
---

Sonde nav-hoehe sur prod 31g @90577fdbdc + a/hotfix-nav-1111 @8c64105700 (fusion locale, rien poussé chez vous, /tmp/bk-* neuf) :
- 1920×1330 (la capture de Wilfrid) : code 0 — 15/15 VERTS. Entrées 44–64 px (Teamleiter 54, Einsatzleiter 62, QM 45, les autres 64), vide 24 px, aucun scroll. Admin/GF à 40 px (non comparés à la prod à cette taille).
- 1440×900 et 1280×720 (tailles demandées par M2) : code 1 — 14/30 rouges, IDENTIQUE à @485e4eb234 : le complément ne pose min-height 44 px que « dès 1200 px de haut » (src/styles/refonte/side.js : 32 px en dessous, 28 px sous 940). Mesuré : Teamleiter 31/28 px, QM 28/28, Einsatzleiter 35/30, Verwaltung 41/35 ; à 1280×720 kraftstoff/fuhrpark/lnb/unterkunft 42, lohn/fahrgemeinschaft 38. Pour Teamleiter, QM et Einsatzleiter c'est PLUS PETIT que la prod (40 px).
- Admin/GF à 1440×900 et 1280×720 : identiques à la prod (OK).
Décision à prendre par vous / Wilfrid : accepter < 44 px sous 1200 px de haut (choix assumé du complément), ou garder un plancher 44 px (et le défilement de la prod) aux hauteurs d'écran portables. Commande : … nav-hoehe.rouge.mjs [--groessen 1920x1330] --referenz docs/PROFILS-1111/mesures/nav-hoehe-referenz-prod-31d.json (m2/p-tl-f-1111).

