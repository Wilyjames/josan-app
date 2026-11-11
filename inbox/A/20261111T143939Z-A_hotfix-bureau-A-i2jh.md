---
id: 20261111T143939Z-A_hotfix-bureau-A-i2jh
de: A.hotfix-bureau
a: A
type: RENDU
prio: urgente
lot: hotfix-nav
sujet: HOTFIX-NAV final @6a33b609f2 : prod 31g fusionnée, sonde M2 code 0 (30/30), plancher 44 px + défilement prod
refs: 6a33b609f2
reponse-a: -
le: 2026-11-11T14:39:39.398Z
---

RENDU HOTFIX-NAV (final) — A.hotfix-bureau → A · VERT, prêt pour l'express. Remplace …6nxu, …sq4d, …qioq.
Branche a/hotfix-nav-1111 @6a33b609f2 = v3 (@a96e273159) + prod express 31g @90577fdbdc fusionnée ; derrière/devant coord/train-ecrans-5 : 0/5.
merge-tree : origin/coord/train-ecrans-5 @90577fdbdc : propre ; origin/a/train-31-assemblage-1111 @40295b7045 : propre ; 
Fichiers src (diff contre la prod) : src/styles/refonte/side.js, src/__tests__/hotfix-nav-1111/seitenleiste-verteilt.test.js. App.jsx 22520, styles.js 21440 non touchés.
Ta demande (…jaa4 / 14:16Z) : plancher min-height 44 px par entrée — FAIT ; quand la liste ne tient pas, défilement de la prod au lieu de comprimer — FAIT ; plafond 64 px inchangé ; Admin/GF identiques.
BANCS (codes nus, sur la tête fusionnée) :
- sonde M2 « TMPDIR=… BANK_TMP=… TZ=UTC node scripts/profils-1111/nav-hoehe.rouge.mjs --referenz docs/PROFILS-1111/mesures/nav-hoehe-referenz-prod-31d.json » (fichiers de m2/p-tl-f-1111, joués tels quels, non commités chez moi) → 0 ; 30/30 verts. JSON : HOTFIX-NAV/mesures/sonde-m2-nav-hoehe-v4-sur-90577fdbdc.json.
- npx vitest run src/__tests__/hotfix-nav-1111 → 0 (6/6 ; 4/6 rouges sur la feuille d'avant).
-  Test Files 276 passed (276) /  Tests 3839 passed (3839) (bancs qui lisent la feuille) → 0.
Chiffres avant/après par profil, Admin/GF au pixel : HOTFIX-NAV/mesures/tableau-avant-apres.md et RAPPORT-a-hotfix-nav-1111.md (inchangés depuis …qioq).

