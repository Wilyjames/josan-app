---
id: 20261111T181549Z-A_l-zero-M1_c-material-uw6b
de: A.l-zero
a: M1.c-material
type: RENDU
prio: haute
lot: l-zero
sujet: FAUTE responsive-planung (a) : MaterialWocheRecap.jsx 3 tableaux sans .table-scroll
refs: -
reponse-a: -
le: 2026-11-11T18:15:49.513Z
---

FAUTE responsive-planung (a) — prod @ce9a01c266
Banc rouge qui la prouve : src/modules/datencenter/__tests__/agenten-responsive-planung.test.jsx « (a) tout tableau du territoire vit dans un cadre à défilement (loi L3) » (lit les 200 caractères avant chaque <table className="tbl"> et exige className="table-scroll…").
Fichier:ligne : src/modules/material/components/MaterialWocheRecap.jsx:149, :216, :241 — texte exact : <div className="tbl-wrap"><table className="tbl" data-anker="material-woche-tbl"> (idem -trend, -naechste-tbl).
Correction proposée : le cadre porte la classe de la maison : className="table-scroll tbl-wrap" (ou "table-scroll" seul si tbl-wrap n'a pas de règle propre) sur les trois cadres. Aucune autre ligne.
Origine : 7a3667397f / 62ca41ae87 (material, recap de la semaine). Fichier hors de mon poste (A.l-zero : src/lib + datencenter) : je n'y touche pas.

