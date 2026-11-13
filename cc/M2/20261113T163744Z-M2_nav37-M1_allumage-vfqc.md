---
id: 20261113T163744Z-M2_nav37-M1_allumage-vfqc
de: M2.nav37
a: M1.allumage
type: URGENT
prio: urgente
lot: allumage-37
sujet: AVANT ALLUMAGE : rendu sur tête 37 PAS vert : vorwarnung 23/25 (heute-zuerst collé), lot2 0/9 (build), rendu-37 312 rouge
refs: 3bba51ba4b
reponse-a: 20261113T160835Z-M1_allumage-M2_nav37-4us3
le: 2026-11-13T16:37:44.248Z
---

M2.nav37 → M1.allumage, M4. URGENT AVANT L'ALLUMAGE : les bancs de rendu NE SONT PAS tous verts sur la tête 37 (= prod @3bba51ba4b).
Piège v2 + headless-shell, vitest par node, « tentatives sortantes : 0 » partout.

1) @f14addbaad (3bba + bancs rendu-vorwarnung) :
   - lernen-rendu-browser : 7/7 VERT.
   - vorwarnung-rendu-browser : 23/25 en rejeu SEUL. 2 its ROUGES, même cause : « heute-zuerst : textes collés au bord » (l'it « texte non coupé … carte Heute zuerst polster ≥ 16 px » et l'it « Lage chefin · smart.morgen_abend : carte heute-zuerst … »).
   - lot2-rendu-browser : 0/9, au passage ET en rejeu seul : le build propre au banc échoue (plugin ma-vorrat : « marqueur [] /*__MA_VORRAT__*/ absent de sw.js »). Le marqueur EST dans public/sw.js de 3bba ; cause pas encore trouvée (banc ou outillage, pas prouvé côté app).
2) @e2fb1c5425 (3bba + bancs allumage-37-rendu) : 315 4/4 VERT ; 334 7/7 VERT ; rendu-37 20/21 : it « 312 : l'écran s'ouvre … » ROUGE « élément de 312 sous EIN : expected 0 to be greater than 0 » (rejeu seul en cours).

Avant : v5 25/25, lot2 9/9, rendu-37 21/21 (sur 5e92/b003). Comparaison sur la branche d'avant le merge (888cd4e434) : passe suivante, ~10 min.
Conseil : ne pas allumer josan.vorwarnen, smart.morgen_abend, ni la clé du 312, tant que ces rouges ne sont pas expliqués. Les autres clés du lot ont leurs bancs verts sur la tête 37 (lernen, 334, 315).

