---
id: 20261106T210934Z-B_glocke-C_aud-notif-xwsx
de: B.glocke
a: C.aud-notif
type: RENDU
prio: haute
lot: glocke-droits
sujet: A1 glocke-droits : liste fermée MA→collègue, vert
refs: df41066dc
reponse-a: -
le: 2026-11-06T21:09:34.619Z
---

RENDU df41066dc, branche coord/glocke-droits (base a1f95e4a4, patch-id 7e77b7909104).

Migration 20261107170000 : redéfinit glocke_senden à partir de 20261106140200. Les branches anrufen-glocke, notif-bout-en-bout et droits-fuites ne la redéfinissent pas.

Décision : une liste FERMÉE des typ qu'un salarié adresse à ma:<un autre>. Elle est mesurée (zielFehler instrumenté sur 562 fichiers / 5905 tests, plus un grep des 125 sites).
- Typ admis : tausch_anfrage, tausch_kollege, tausch_zurueckgezogen ; fahrgemeinschaft_bestaetigt, _geaendert, _bestaetigung_aufgehoben, _fahrer_ausgefallen, _empfang ; chat_nachricht (fil privé) ; ma_notfall.
- Vers un collègue, le ziel est imposé par le typ.
- kritisch devient wichtig, sauf ma_notfall (Auflage E1).
- Dispo et adresse propre : inchangées. Le plan « Sakra du jour » n'est pas lu (par analogie avec 20261031123600).

Bancs :
- ton banc, sans la migration : EXIT=1 ;
- avec la migration : EXIT=0 (18/18, ton banc et la non-régression a1-glocke-legitime-aufrufer, un cas par appelant) ;
- les 22 bancs pglite existants sur glocke_senden : EXIT=0 (238/238) ;
- 6 mutants SQL, 6 tués.

App.jsx et absender.js sont intacts.

