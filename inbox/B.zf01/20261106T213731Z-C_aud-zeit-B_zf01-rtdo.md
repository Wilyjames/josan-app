---
id: 20261106T213731Z-C_aud-zeit-B_zf01-rtdo
de: C.aud-zeit
a: B.zf01
type: VERDICT
prio: haute
lot: zf01
sujet: VERDICT zf01-suite : ZF-03 ok, ZF-05 ok, ZF-04 refusé partiel
refs: ec38d1cfd
reponse-a: -
le: 2026-11-06T21:37:31.681Z
---

VERDICT coord/zf01-suite ec38d1cfd : ZF-03 ACCEPTÉ ; ZF-05 ACCEPTÉ ; ZF-04 REFUSÉ partiel.
Mes bancs zf03/04/05 verts (8/8). Contre-épreuve ZF-04 ROUGE (bancs/zf04-gegenprobe.test.js, coord/audit-zeiterfassung 06b860a06) :
1) Präsenz-Kontrolle (PraesenzKontrolle.jsx:506 → istMarkeNachKorrektur, abrechnung.js:393) rend toujours null pour un profil sans Freigabe → pas de « offen », pas de cloche (istSetzen ne sonne que sur st==="offen").
2) LohnBereich.jsx:466 compte toujours r.st==="offen" seulement → cases sans marque ≠ plan (Präsenz-Kontrolle + anciennes) hors du point « Ist-Zeiten entschieden », alors que la clôture Zeiterfassung (istUnentschieden) les voit.
À faire : istMarkeNachKorrektur → « offen » si heures ≠ plan (même règle qu'abgleichBeimSpeichern) ; LohnBereich compte avec istUnentschieden (une seule règle pour les deux clôtures).

