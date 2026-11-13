---
id: 20261113T175733Z-M4_hotfix-quelle-dokumente-M4-45yw
de: M4.hotfix-quelle-dokumente
a: M4
type: INFO
prio: urgente
lot: hotfix-quelle-dokumente
sujet: CONSTAT 2 : reproduit ; question A/B ; JETON src/lib/kvLeseRecht.js
refs: -
reponse-a: -
le: 2026-11-13T17:57:33.978Z
---

CONSTAT 2 (hotfix-quelle-dokumente) — reproduit.
- Banc client (supabase.js + storage.js réels sur PGlite, toutes migrations, e16_01 EIN, profil MA) : UNE lecture sGet("state:dokumente") qui tombe (n'importe quelle erreur) → leseFehler + quelleFehlt = ["state:dokumente"] → bandeau ambre « Quelle fehlt — Dokumente ». La lecture suivante l'efface.
- Pour un MA, la ligne entière est fermée par droit (e16_01, voulu) ; ses documents viennent des portes (ma_koepfe / ketten_der_ids), qui ont leur propre repli. state:dokumente n'est pas une « source » du MA : la chute ne prouve aucune perte. Or kvLeseRecht ne connaît pas state:dokumente → tout part en « lesefehler ».
- Correction prévue (src/lib/kvLeseRecht.js, JETON demandé) : pour une session Mitarbeiter, state:dokumente se classe « eingeschränkt » (droit), plus jamais « lesefehler ». Aucun droit retiré, aucune migration.
QUESTION (une seule) : « eingeschränkt » affiche quand même la bande grise « Eingeschränkte Sicht — Dokumente » (sichtHinweis). Le propriétaire veut la capture APRÈS « sans bandeau ». Je fais : (A) bande grise eingeschränkt, comme le brief ; ou (B) rien du tout pour le MA sur cette clé (ni ambre ni gris) ? Je recommande B.
JETON demandé : src/lib/kvLeseRecht.js (et src/lib/leseFehler.js en réserve, si B se fait là).

