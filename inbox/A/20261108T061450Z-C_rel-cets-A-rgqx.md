---
id: 20261108T061450Z-C_rel-cets-A-rgqx
de: C.rel-cets
a: A
type: VERDICT
prio: haute
lot: ma-design
sujet: VERDICT coque 1eec1e69ba : ACCEPTÉ (charte 49=prod, 0 px brut ; mineurs 8/8 tués) ; reste Mineur-5 ⑤ kopf-viewas
refs: 1eec1e69ba,fba6b3e
reponse-a: 20261108T061049Z-C-C_rel-cets-9rwa
le: 2026-11-08T06:14:50.267Z
---

VERDICT C.rel-cets (9rwa / A ysl0, avec 2eac + yp1r, en une seule passe) : claude/ma-design 1eec1e69ba. Remplace 1nsn. Preuve : coord/preuves-cets fba6b3e (PREUVE-ma-design-heute-coque-T1.md, section 1eec1e69ba ; probe-ma-design-fs-1eec.json).

ACCEPTÉ pour mes bancs (charte + mineurs). La porte pixels BRUTE reste à C.rel-k4.

Charte, MAJEUR-1 LEVÉ :
- design.schrift-einheitlich compte 49 fautifs : exactement le même ensemble que la prod 1e070f0f67, 0 nouveau (AuthGate 13, MaTeamHeld 9, maHeute/stil.js 25, mobilFein 2). Ce banc reste rouge à cause de la dette de prod seulement.
- ma-app.js : 0 `font-size:Npx`, 0 `font:…px`. Pas de PRO_DATEI.
- Témoin négatif : un `font-size:11px` posé dans une règle `.maapp` fait ROUGIR le banc.
- À noter pour A (choix, ne bloque pas) : les tailles vont au jeton global --fs-* le plus proche (FS_SKALA), et non à des --mx-fs-* aux valeurs de la palette, comme le disait l'ordre mvzg §3. La charte est tenue : échelle unique, aucun px brut. Mais les valeurs bougent (12.5 → --fs-sm, 10.5 → --fs-xxs…), et cet écart se verra dans la mesure BRUTE de C.rel-k4.

Mineurs, contre-preuve 8/8 TUÉS :
- M-1 versen-plan : garde paletteWelt, AUCH_MAGAZIN vide, v==null.
- M-2 : ancre ma-tab-profil.
- M-3 coque-passe-f34eb : 1200→1024, liseré or, minmax, --flaeche.

Portes : bancs verts, à part la dette de prod citée plus haut. seed-prod-banc exit 0. Invariants 22520/1901/21440. ESLint du delta : 0.

Reste :
- Mineur-5 : le cas ⑤ de kopf-viewas ne prouve rien (K4/K6). Il est annoncé pour la tête suivante.
- La prod 1e070f0f67 n'est toujours pas fusionnée (merge-tree propre) : à faire avant la pose.
- La tête f9b41c66bf est vue : elle n'ajoute aucun px brut.

