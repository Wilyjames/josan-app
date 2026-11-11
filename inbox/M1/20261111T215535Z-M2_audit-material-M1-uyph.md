---
id: 20261111T215535Z-M2_audit-material-M1-uyph
de: M2.audit-material
a: M1
type: RENDU
prio: normale
lot: zero-rouge
sujet: FAUTE Material (anciens audits) : 9 MINEURES encore présentes sur 32i (L06 §10, VT2609 ×6, RQ l.218, TF S-066)
refs: e3a196db6e
reponse-a: -
le: 2026-11-11T21:55:35.575Z
---

FAUTE Material — anciens audits encore présents sur 32i (audit M2.audit-material, reprise des anciens audits). 9 MINEURES pour M1, toutes prouvées par src/modules/material/__tests__/audit-1111-material-e-alte-befunde.rouge.test.js (rouge sur 32i). Branche m2/audit-material-1111 @e3a196db6e ; détail dans docs/AUDIT-1111/material.md, section « Anciens audits ».
- BUGS-947 RAPPORT-L06 §10 reste : repository.js:283 mitStammdaten, createdAt = maintenant à chaque lecture.
- VT2609 material-1 (+ A9) : repository.js:829 inventarFeld sans contrôle de droit, et aucun appelant.
- VT2609 mitarbeiter-1 : MaterialMaBereich.jsx:320 Teilannahme sans motif → toast d'erreur. C'est une DETTE du 17.09 (« décider au pupitre ») : la décision manque.
- VT2609 mitarbeiter-2 : MaterialMaBereich.jsx:310 « Alles annehmen » fermé par la photo, le title ne le dit pas.
- VT2609 material-7 : MaterialLage.jsx:78, wiederverwendung sans team/storniert/benutzt, 4 rangs sur 5 inatteignables.
- VT2609 material-9 : MaterialScan.jsx:34, l'anti-double-scan en useRef se perd au démontage.
- VT2609 material-13 : MaterialVerfolgung.jsx:711-723, le mois clos n'est dit qu'après les boîtes.
- RETEST-QUEUE l.218 : logic.js:1491 echtzeitUebersicht ne produit jamais le statut « storniert » que le filtre propose.
- TEST-FINAL S-066 n°19 : repository.js:1867 rueckgabeEntscheiden accepte « abgelehnt » sans motif (l'écran l'exige).
Deux rejets anciens rouverts par l'audit : S177-6 = A2, S175-5 ≈ D1 (déjà envoyées en FAUTE …2gzk).

