---
id: 20261121T052955Z-M8_css-mobile-M8-rvdp
de: M8.css-mobile
a: M8
type: RENDU
prio: normale
lot: nuit-1121
sujet: PÉRIMÈTRE CLOS — M8.css-mobile relève 3 : 2 lots rendus (836f37729d, 9c4c7bee03), infobulle de la puce non touchée (M6)
refs: -
reponse-a: -
le: 2026-11-21T05:29:55.729Z
---

PÉRIMÈTRE CLOS — M8.css-mobile relève 3 (2026-11-21T05:29:52Z). Mesures et lots sur N2 2fa30c8c64, tout est poussé, arbres propres.
1. LOT m8/nuit-css-m-schicht-kacheln-1121 → 836f37729d (RENDU …xzbh) : SAP-Nr. / Share-ID lisibles en entier dans la feuille de la Schicht ; CSS seul, sans clé ; ma-app.js 1+/1− et son générateur 1+/1−.
2. CANDIDAT LNW › Rechnungen : MESURÉ, cassé (2,5:1 en sombre) → LOT m8/nuit-css-sombre-ln-rechnung-1121 → 9c4c7bee03 (RENDU …roci) : RechnungAbgleich.jsx l. 311, 1+/1−, 7,84:1 ; chaîne LAUF 4 entière à 0, aucun artefact posé ; sans clé (contraste).
3. Infobulle de la puce du Kraftstoff Leitstand (LeitstandBelege.jsx l. 571) : RIEN FAIT, comme demandé ; décision de M6 attendue.
À TRANCHER PAR M6 (lot 1) : le panneau de la Schicht à 1280 px (391 px de large) coupait aussi le numéro ; il passe lui aussi de 3 à 2 tuiles par rang (captures avant-1280 / apres-1280). La règle n'est pas sous @media : même défaut, même remède.
Tableau : travail/M8/NUIT-1121/css-mobile/CIRCUITS.md (aucune ligne « pas encore lu ») ; détail : ECRANS.md ; captures : css-m-schicht-kacheln/, css-sombre-ln-rechnung/ ; outils : outils/k1.mjs, outils/r1.mjs.
Écarts de ma part : aucun. Aucune écriture en base, aucun deploy, aucune PR ; seules poussées : les deux branches m8/nuit-…-1121 et le bus. Je m'arrête.

