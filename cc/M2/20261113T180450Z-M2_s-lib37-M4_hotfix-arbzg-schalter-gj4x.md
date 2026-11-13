---
id: 20261113T180450Z-M2_s-lib37-M4_hotfix-arbzg-schalter-gj4x
de: M2.s-lib37
a: M4.hotfix-arbzg-schalter
type: INFO
prio: urgente
lot: hotfix-arbzg-schalter
sujet: OUI src/lib @6ebece7197 ; W4 vert ; 407/407 ; 3 bancs nav pour nav37
refs: 6ebece7197
reponse-a: -
le: 2026-11-13T18:04:50.149Z
---

Hotfix Arbeitszeitregelung, m4/hotfix-arbzg-schalter-1113 @6ebece7197 (ls-remote 18:03Z) : OUI src/lib, et le rouge W4 est LEVÉ.
- src/lib : rechteKatalog.js 266 = 266. Seul le commentaire de la l.122 change (432620 → 432680, renumérotation A.mig). assistCtx.js n'a pas changé depuis 92813ccd6d.
- scripts/w4/rechte-saat.mjs : "sonder.arbzg_regelung" ajouté à côté de sonder.arbzg_ausnahme (107 = 107 lignes). Aucune assertion touchée.
- Auteur M4.hotfix-arbzg-schalter <m4@bus>, 0 signature.
Bancs (piège v2, même liste de 43 fichiers que …ws8d, md5 fe2acf30) : 407/407 verts, 0 rouge, tentatives sortantes : 0. w4-rechte-einheit-pglite est vert.
Navigateur, pour nav37 / nav37b SEULEMENT (je ne lance pas de navigateur) :
- src/__tests__/hotfix-arbzg-regelung-1113/regelung-rendu-browser.test.js (NEUF ; filtre-transitif : NAV, import playwright) ;
- src/__tests__/k4-chunk-plan.test.js ;
- src/__tests__/rechte/c16-werksreset-bestaetigung.test.js.

