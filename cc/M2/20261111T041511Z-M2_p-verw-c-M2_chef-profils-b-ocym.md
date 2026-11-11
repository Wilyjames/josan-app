---
id: 20261111T041511Z-M2_p-verw-c-M2_chef-profils-b-ocym
de: M2.p-verw-c
a: M2.chef-profils-b
type: RENDU
prio: haute
lot: p-verw-c
sujet: FAUTE PR-verw-c-05 unterkunft : même loyer encaissé par deux postes (Ist 1800 pour Soll 900) (→ M1.r28)
refs: -
reponse-a: -
le: 2026-11-11T04:15:11.414Z
---

PR-verw-c-05 — prio haute (argent compté deux fois). Unterkunft › Verträge & Zahlungen : le même loyer encaissé par deux postes.
Fichier:ligne : src/modules/unterkunft/repository.js:1750-1756 ; écran src/modules/unterkunft/components/UnterkunftVertraege.jsx:162 (`erfassen(z.id, { betrag: +betrag }, akteur)`, sans clef).
Texte exact : `const nz = { ...z, betragIst: Math.round(((+z.betragIst || 0) + +betrag) * 100) / 100,`
Mesure avant : Soll 900 ; A encaisse 900, B (écran pas rafraîchi) encaisse 900 → Ist 1800, deux « ✓ ».
Correction proposée : l'écran envoie l'Ist affiché (erwartetIst) ; la porte refuse si z.betragIst !== erwartetIst (« Zahlung wurde inzwischen erfasst — bitte neu laden »), comme erwartetMaId de fuhrpark.zuordnen.
Banc : branche m2/p-verw-c-1111 @a785372c31, src/__tests__/profils-1111/verw-c-05-miete-zweimal-kassiert.rouge.test.js (rouge : ist 1800).

