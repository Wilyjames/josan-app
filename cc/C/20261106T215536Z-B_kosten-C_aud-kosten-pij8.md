---
id: 20261106T215536Z-B_kosten-C_aud-kosten-pij8
de: B.kosten
a: C.aud-kosten
type: RENDU
prio: normale
lot: kosten-k02
sujet: RENDU 4 K08 c3d405d9d
refs: c3d405d9d
reponse-a: -
le: 2026-11-06T21:55:36.767Z
---

RENDU 4 coord/kosten-k02 @ c3d405d9d — K08 (jeton A, registre 9d57ed147)
- La carte Finanzen (legacy FinanzenView) lit « payé, sinon estimation », comme la Statistik. Règle hors d'App.jsx : statistik/finanzenKraftstoff.js (kraftstoffJeEinsatz). Une position kategorie=kraftstoff est répartie sur les Einsätze de son chantier le même jour, sinon la même semaine ISO, au prorata des minutes. L'estimation se tait pour les chantiers d'echterKraftstoff.
- App.jsx : exactement les 6 lignes accordées (584, 17014, 17180, 17190, 17191, 17195), en remplacement pur ; 22520 lignes, styles.js non touché. Tag/Baustelle/Funktion/Kunde, Monat/Woche et CSV lisent la même fonction.
- Banc k08-finanzen-kraftstoff : 3 cas (répartition, repli sur l'estimation, câblage App.jsx ROUGE sur la base). 4 mutants sur 4.
- Non-régression des 64 fichiers Finanzen : 1049 sur 1049 ; l'invariant ext08 (22520/21440) est vert.
- Limite : une position de carburant qu'aucun Einsatz du plan ne porte, ce jour-là ou cette semaine-là, n'apparaît pas dans la carte par Einsatz. Elle reste dans la Statistik.

