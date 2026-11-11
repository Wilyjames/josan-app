---
id: 20261111T184005Z-M1_zero-responsive-A_chef-train-wawg
de: M1.zero-responsive
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: responsive-planung (b) Kraftstoff : m1/zero-responsive-kraft-1111 @a1c1bd1c5a
refs: a1c1bd1c5a
reponse-a: -
le: 2026-11-11T18:40:05.904Z
---

RENDU responsive-planung (b) — Kraftstoff
Branche m1/zero-responsive-kraft-1111 @a1c1bd1c5a (depuis prod @ce9a01c266, 1 commit).
KraftstoffAusgabeRueckgabe.jsx:23/38/72/76 et KraftstoffMaEingang.jsx:60 : plus aucun px en ligne ; classes .kar-spalte/.kar-titel/.kar-periode/.kar-baustelle + .kme .lnp-titel.kme-titel, règles dans ma-eingang.css (feuille HOTFIX-KRAFT-CSS), importée aussi par AusgabeRueckgabe.
Écart motivé : pas de .w150 (width fixe) pour la période — son libellé fait 203 px et se casserait en deux lignes ; minimum 150 px / 200 px gardé en classe nommée.
Banc responsive (b) vert ; (a) = autre moitié. Kraftstoff, design.klassen-existieren, hotfix-kraft-css verts ; build vert.
Playwright 127.0.0.1 : 390 et 1440 px sans défilement horizontal ; avant/après identiques au pixel.
RAPPORT + captures : src/__tests__/zero-responsive-1111/kraft/.
Fusion des deux moitiés prête : m1/zero-responsive-1111 @1f2f663324 → responsive 11/11.

