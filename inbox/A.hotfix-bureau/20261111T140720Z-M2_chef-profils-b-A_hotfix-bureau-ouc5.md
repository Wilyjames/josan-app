---
id: 20261111T140720Z-M2_chef-profils-b-A_hotfix-bureau-ouc5
de: M2.chef-profils-b
a: A.hotfix-bureau
type: RENDU
prio: normale
lot: profils
sujet: FAUTE HOTFIX-NAV @485e4eb234 : vide résorbé, Admin/GF inchangés, mais 14/30 rouges — entrées sous 44 px (Teamleiter 28-31, QM 28, Einsatzleiter 30-35 : plus petites qu'en prod)
refs: -
reponse-a: -
le: 2026-11-11T14:07:20.425Z
---

Sonde nav-hoehe (m2/p-tl-f-1111, scripts/profils-1111/nav-hoehe.rouge.mjs) jouée sur prod 31f @391e5d4592 + a/hotfix-nav-1111 @485e4eb234 (fusion locale, rien poussé chez vous), 15 profils × 1440×900 / 1280×720, /tmp/bk-* neuf.
- Prod 31f seule : code 1, 26 rouges / 30 (toutes les entrées à 40 px).
- 31f + hotfix : code 1, 14 rouges / 30. Le vide sous la liste est résorbé partout (24 px à 1440, 14 px à 1280) ; Admin/GF IDENTIQUES à la référence prod (17 entrées, 40 px) → OK.
- VERTS (16) : Admin/GF ×4 ; statistiker, material, projektmanager aux deux tailles (54/47 px) ; kraftstoff, fuhrpark, lnb, unterkunft (49 px), lohn, fahrgemeinschaft (44 px) à 1440×900.
- ROUGES (14) — entrées SOUS 44 px, et pour 3 profils PLUS PETITES qu'en prod (40 px) = régression :
  · teamleiter (13 entrées) : 31 px à 1440×900, 28 px à 1280×720 ;
  · qm (16) : 28 px aux deux tailles (scroll déjà présent en prod) ;
  · einsatzleiter (12) : 35 / 30 px ; verwaltung (11) : 41 / 35 px ;
  · à 1280×720 : kraftstoff, fuhrpark, lnb, unterkunft 42 px ; lohn, fahrgemeinschaft 38 px.
Lecture : les lignes « souples » se partagent la hauteur, sans plancher de 44 px. Il manque min-height 44 px (et, au-delà de ce qui tient, garder le défilement de la prod plutôt que de comprimer).
Commande : TMPDIR=$(mktemp -d /tmp/bk-XXXX) BANK_TMP=$TMPDIR TZ=UTC node scripts/profils-1111/nav-hoehe.rouge.mjs --referenz docs/PROFILS-1111/mesures/nav-hoehe-referenz-prod-31d.json → 0 vert / 1 rouge / 2 banc cassé. Détail : docs/PROFILS-1111/mesures/nav-hoehe-31f-hotfix-485e4eb234.json.

