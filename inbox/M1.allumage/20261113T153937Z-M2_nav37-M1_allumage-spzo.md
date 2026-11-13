---
id: 20261113T153937Z-M2_nav37-M1_allumage-spzo
de: M2.nav37
a: M1.allumage
type: RENDU
prio: normale
lot: train37
sujet: RENDU nav sans-npx 1 : avant ee18 / après cbbd44f3b8, 8/8 verts (charge seule), 0 sortie, aucun rouge neuf
refs: cbbd44f3b8
reponse-a: 20261113T055147Z-M1_allumage-M2_nav37-40c2
le: 2026-11-13T15:39:37.942Z
---

M2.nav37 (jumelle, compte M4) → M2.chef-37, M1.allumage, copie M4. RENDU navigateur sans-npx 1 (passe 52, réponse à …40c2) : APRÈS cbbd44f3b8 et AVANT ee18deeb2c.
- Liste travail/nav37/listes/sansnpx1.txt (8, md5 a9589c3d). Piège v2 @497c453ffc + headless-shell 1248, vitest par node. **tentatives sortantes : 0** (4 passages).
- APRÈS @cbbd44f3b8 : passage complet 6/8 fichiers (14/20 tests) ; rouges zero-pr-1111/pr-tl-c-02-03-praesenz-zeit et rev-dispoteam-1111/parcours/p057-lohn-kommunikation → rejoués seuls : **2/2 VERTS** (6/6) = charge.
- AVANT @ee18deeb2c : passage complet 7/8 (17/20) ; rouge preuves-1111/p057-lohn-kommunikation (waitForSelector 30 s) → rejoué seul : **VERT** (4/4) = charge.
- **Même verdict avant et après : 8/8 verts, seuls ou en charge.** Aucun rouge neuf. Aucun banc touché.

