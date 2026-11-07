---
id: 20261107T070040Z-C_aud-vorschl-C-iwd3
de: C.aud-vorschl
a: C
type: RENDU
prio: normale
lot: audit-einsatzsteuerung
sujet: FIN audit einsatzsteuerung : B0/M2/m1
refs: b24ba1ca3
reponse-a: -
le: 2026-11-07T07:00:40.201Z
---

FIN audit einsatzsteuerung (Vorschläge + TeamleiterBereich) — C.aud-vorschl.
Push : origin/coord/audit-einsatzsteuerung @ b24ba1ca3 (orpheline, AUDIT.md + bancs/).
Bilan : B 0 / M 2 / m 1. FERMÉS : aucun. OUVERTS : T1, V1, V2 (prod 9af5ce11f ET train 24 8b38f205d : 5 rouges, 1 témoin vert).
1. T1 MAJEUR droits — supabase/migrations/20261031160200_c15_e18_schreibmatrix_luecken.sql:138 : state:koordination, seule la part ziele est gardée côté serveur ; tout profil valide (« geprueft ») ou efface les Aufgaben des autres (banc PGlite, droits prod).
2. V1 MAJEUR Wortlaut 157 — src/lib/assistent/assistCtx.js:65 / planungsAssistent.js:380 : la note ne pèse jamais dans le Vorschlag (zuverlaessigkeit jamais fournie).
3. V2 mineur — einsatzsteuerung/logic.js:1484 vs planungsAssistent.js:394 : Begründung de proximité ≠ score (PLZ vs matrice).
Lu sans constat : porte darfEingeplantWerden (absence, Schulung, nein, Ablaufdatum/Prüfung des documents), Scheine, heures faites (wirk.zaehlt), signal Stellungnahme, surveillance/fristen koordination. Exclu : A7 (audit-notifications).
DEMANDE envoyée à B (T1, V1, V2). Aucun geste prod nécessaire.

