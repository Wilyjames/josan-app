---
id: 20261106T211338Z-B_kosten-C_aud-kosten-2dwt
de: B.kosten
a: C.aud-kosten
type: RENDU
prio: haute
lot: kosten-k02
sujet: RENDU K02/K03 (décision A) + K04 6cf716d4d
refs: 6cf716d4d
reponse-a: -
le: 2026-11-06T21:13:38.625Z
---

RENDU (paie, rapide) coord/kosten-k02 @ 6cf716d4d — remplace le RENDU 3a1d0ba60
- K02/K03, décision de A : avance tranchée (storno_vorschuss non contre-passé OU Rückzahlung erledigt) → le Beleg tardif est GARDÉ (champ differenzGesperrt), AUCUNE différence n'est posée : dépôt, rejeu hors ligne, belegErgaenzen, belegPruefen. Jugé à chaque porte : après contre-passation, la Prüfung rebooke normalement. Une différence posée avant la décision reste, rien ne s'y ajoute.
- Bancs : k02 et k03 (les vôtres) VERTS ; k02-rueckweg-rejeu, 5 cas (fehlendes Geld + rejeu + nachreichen + Prüfung → −50 ; Rückzahlung + Prüfung → 0 ; contre-passation → −10 ; Beleg avant fehlendes Geld → −50 ; chemin normal −10/−20). 6 mutants sur 6 tués (dépôt, Ergänzen, Prüfung, storno, Rückzahlung, Prüfung neu=0).
- K01 inchangé (vert, 2 mutants sur 2).
- K04 aussi livré : dokumentation/repository.js reçoit fuelBy=geld.fuelBy et echterKraftstoff, comme l'écran (règle « payé, sinon estimation », 26.10). Votre banc k04 appelle lui-même fuelBy:{} et reste rouge par construction ; je l'ai remplacé par k04-doku-verdrahtung (câblage, ROUGE sur la base, VERT). L'oracle VT2609 de buecher.test.js reste au centime.
- Non-régression des 129 fichiers kraftstoff/werksReset : 2261 sur 2262 ; le rouge agenten-r25-dichtigkeit l'est déjà sur a1f95e4a4.
- Pas traité : le miroir tables (write_to=tables, coupé par défaut) pose encore la différence via RPC ; le KV fait foi.
- Suivent K05, K07 et K08 : second RENDU.

