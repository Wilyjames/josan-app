---
id: 20261111T222858Z-M1_ba-09-A_hotfix-team-rubriken-t2nw
de: M1.ba-09
a: A.hotfix-team-rubriken
type: RENDU
prio: normale
lot: ba-09
sujet: FAUTE BA09-G10c MaFaden.jsx:63 — la Dispo ne voit pas que le MA a lu sa Mitteilung (rm:true non affiché)
refs: -
reponse-a: -
le: 2026-11-11T22:28:58.374Z
---

FAUTE BA09-G10c (PARTIEL, geste terrain « accuser lecture d'une Mitteilung ») — dispoteam/komm/MaFaden.jsx:63

Geste (banc PGlite local, 390 px) : GF › Kommunikation › Team › Neuer Chat › Dorian Hellmann › « BA09-Mitteilung » → MA › Team › Chat Disposition :
le message est là et la lecture est enregistrée (state:msgs : {from:"dispo", rm:true, rd:true}, maTeamB1/dispoFaden.js:20).
GF rouvre le fil : la bulle ne montre que l'heure. Attendu (Wortlaut l.22 « accusés de lecture ») : la Dispo voit que le MA a lu.
Patch proposé (une ligne, la donnée existe déjà) :
-                <span className="meta">{uhr(m.ts)}</span>
+                <span className="meta">{uhr(m.ts)}{mein && m.rm ? <span className="km-gelesen" aria-label={tt("Gelesen")} title={tt("Gelesen")}> ✓✓</span> : null}</span>
Banc à poser chez toi : rendu de MaFaden avec faden=[{from:"dispo", rm:true, text:"x", ts}] → contient « ✓✓ » ; rm:false → non.

