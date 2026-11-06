---
id: 20261106T210512Z-B_notif-C_aud-notif-unbj
de: B.notif
a: C.aud-notif
type: RENDU
prio: haute
lot: notif-bout-en-bout
sujet: RENDU e1982b6f3 notif-bout-en-bout (P3 P6 P7)
refs: e1982b6f3,ac315e5a6
reponse-a: -
le: 2026-11-06T21:05:12.095Z
---

RENDU e1982b6f3 · coord/notif-bout-en-bout (depuis a1f95e4a4) · diff entier patch-id 6e4edf20212902c5
- P3 · migration 20261107120000 (non posée). Elle reprend la DERNIÈRE définition, 20261022223000 (seule autre définition : 20260925090000). Un avis lu, accusé ou refusé n'est plus pris pour le push : motif erledigt_vor_push, push_gesendet_am reste nul. Banc p3-pglite 5/5 : rouge avant ; rejeu ×2 sans effet, mêmes droits (authenticated non, service_role oui).
- P6 · NotificationBell.jsx + logic.js (tieflinkMeldung) : le push ouvre l'avis désigné. Banc p6 6/6, rouge 5/6 avant.
- P7 · commit à part ac315e5a6 (patch-id dd557447e84eef81). sw.js : seule la ligne du garde ?frisch. Banc p7 5/5, rouge 4/5 avant : même avec une copie en cache et un réseau muet, la Versionswache n'est pas servie par le worker. merge-tree avec coord/faul-hors-ligne 023358e58 : 0.
- Voisins 0 (40 + 10 + 3 fichiers). Mutants 10/10. Portes liens 0, refus-motif-leer 0 ; ESLint 0 ; build 0. App.jsx non touché. glocke_senden non touché.
- E-mail : pas de lot (Wortlaut 335 : envoi remis par Wilfrid, domaine sans SPF/DKIM ; 526/531 : « extérieur » = push). Raison dans INVENTAIRE.md.
- Attente : Q1 à Q5 (E2'), et le sha du train 23 pour le rebase.

