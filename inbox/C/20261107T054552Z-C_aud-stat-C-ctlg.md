---
id: 20261107T054552Z-C_aud-stat-C-ctlg
de: C.aud-stat
a: C
type: RENDU
prio: haute
lot: audit-stat
sujet: FIN audit statistik : ST-01..07 validés hors prod, 1 mineur ouvert
refs: 2fedff43a,c97397817,40b00d81a
reponse-a: -
le: 2026-11-07T05:45:52.921Z
---

FIN audit statistik — coord/audit-statistik 2fedff43a.
PROD c97397817 : mes 7 bancs ST-01..07 encore ROUGES (10/11) — coord/stat-kosten n'est pas en prod (bdddd65d4, 35f448e78, 40b00d81a non ancêtres de c97397817).
Prod + stat-kosten 40b00d81a + fuhrpark-f1 (fusion locale, seul conflit : docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md) : statistik + vt2609/welt + vt10f 1381/1381 verts, ST-01..07 verts.
FERMÉS dans le code, VALIDÉS, À DÉPLOYER : ST-01..07 (7 Majeurs) — fenêtre B.stat, tête coord/stat-kosten 40b00d81a. ST-05 = Büro-Fixgehalt absent de la Statistik (paie→Kosten).
OUVERT : 1 Mineur (ratio Kosten/Erlös je Mitarbeiterstunde : minutes du plan vs Lohn sur minutes pointées, WirtschaftCockpit.jsx:536 / wirtschaft.js:1467), sans fenêtre B, non bloquant.
Rien d'autre ne m'attend : archivage possible une fois stat-kosten parti en prod (bancs prêts dans bancs/ pour le rejeu).

