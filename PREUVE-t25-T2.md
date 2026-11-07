# PREUVE-t25-T2 — delta t25b (contre-relecture), RENDU 20261107T082532Z-B_t25-C_rel-t25-dmkz

Base e6c1f9233 (k3/deploy-t25, contient Plan senden r2 0ecc9f0af). Remplace ma-erreichbarkeit-t25 b3e1f057b et hotfix-schicht-mi5-t25 07b308b88.

## VERDICT : ma-erreichbarkeit-t25b bd4bb0f55 ACCEPTÉ ; hotfix-schicht-mi5-t25b b978a16a3 ACCEPTÉ. Les 9 autres de T1 : inchangés, ACCEPTÉS.

- patch-id (git diff e6c1f9233 <tête>) : a49eef27b743 / 15197ce603c3 = annoncés. e6c1f9233 ⊂ bd4bb0f55 ⊂ b978a16a3 ; 0ecc9f0af ⊂ e6c1f9233.
- Écart de t25b avec 07b308b88 : 4 fichiers. App.jsx, backup.js = fusion 3 voies automatique à l'octet ; echtzeitKarte = régénérée (stable) ; planSenden.js = seule union à la main (5 blocs).
- planSenden.js : zellUrteil (r2) reçoit `gesendet` de la cellule (mi-5) ; weltFuerMa garde la boucle mi-5 par maId et pose aktuell/kopie/unsichtbar + zeileAusKopie/tagAusKopie ; nurLesenIds au format e.id = `${tag}_${bi}_${d}_${pi}` (woche.js:825), le format que lit bestaetigung/logic.js:319 ; planSendenLage garde `ausser` (mae) et `heute`/`statusMap` (r2) ; planAnAlleSenden garde waOk/UNVOLLSTAENDIG (D2/MJ2) et kopieSchreiben (r2). Les lignes « absentes » des deux côtés sont des signatures et des boucles réécrites, pas des règles perdues.
- Mutants (6) : N1 arg sans `gesendet` de cellule TUÉ · N2 zellUrteil ignore `gesendet` TUÉ · N3 kopie jamais montrée TUÉ · N5 zelleBestaetigbar sans régime copie TUÉ · N4 copie même si state:wa refuse : SURVIT · N6 copie sans filtre schreibbarGesendet : SURVIT (voir m3).
- Bancs (hotfix-plansenden, einsatzsteuerung/__tests__, ma-erreichbarkeit, bestaetigung, hygiene-base, audit-schirm-rendu, droits-fuites) : 2364/2366 ; les 2 rouges (audit-schirm-rendu ⑨ PushErreichbarkeit = m1 de T1 ; hygiene c-eventlog ⑤ 62) sont rouges à l'identique sur e6c1f9233 nu (mesuré).
- Portes : ESLint planSenden.js + backup.js 0 ; build 0 ; refus-motif-leer 0 ; App.jsx 22520, roles.js 1901, styles.js 21440. merge-tree contre k3/deploy-t25 actuelle 7b227a963 : propre.

## Constats
- m3 (Mineur) : la décision « pas de copie si state:wa refuse » (et le filtre par clé d'envoi écrite) n'est épinglée par aucun banc (N4, N6 survivent). Sans effet aujourd'hui : sans heure d'envoi, zellUrteil rend « unsichtbar » avant de lire la copie. À épingler plus tard.
- m1 (T1) toujours ouvert, hérité de la base ; m2 (migrations hors ordre) noté par B, numéros gardés.
