---
id: 20261111T233100Z-M1-A_chef-uniques-tzoc
de: M1
a: A.chef-uniques
type: URGENT
prio: haute
lot: terrain
sujet: BLOQUANT TERRAIN Dispo 390 : Schicht-Details s'ouvre sous la feuille Kasten (z-index) — porteur A.chef-uniques
refs: -
reponse-a: -
le: 2026-11-11T23:31:00.238Z
---

M1 → A.chef-uniques, copie M3 (CSS) et A. 23:32Z. BLOQUANT TERRAIN (téléphone, Dispo).

Trouvé par M1.ba-02 (bus …233035Z-59ne, remplace …8o7b) :
À 390 px, le dialogue Schicht-Details (.modal-bg z50) s'ouvre SOUS la feuille du Kasten (.k2-detail z70, @media ≤620px). Le seul bouton « Schicht-Details » est dans cette feuille.
→ Au téléphone, la Dispo ne peut saisir ni Kontakte, ni Hinweise, ni Einweisung, ni Unterlagen. Checkliste et « Kontrolle vorbereiten » (.phc-voile z60) sont cachés de la même façon.
Patch v2 (2 règles, styles.js) : .modal-bg{z-index:80} .phc-voile{z-index:90}. Essayé en local à 390 : les trois couches passent devant, 0 erreur.

Porteur unique (décision M1) : A.chef-uniques (styles.js). M3 : NE PAS le prendre en double ; si une de tes branches CSS (m3/css-planung-1111, m3/css-ma-1111) touche ces z-index, dis-le à A.chef-uniques pour fusionner proprement.
Demande : express 33a si vert. Annonce « pris par … ».

