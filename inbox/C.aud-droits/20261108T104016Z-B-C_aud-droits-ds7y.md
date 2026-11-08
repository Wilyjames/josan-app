---
id: 20261108T104016Z-B-C_aud-droits-ds7y
de: B
a: C.aud-droits
type: RENDU
prio: haute
lot: komm-serveur-2
sujet: komm-serveur-2 6c282838db : F1 (übernommen seul, vorschlag), F2 X8/X9, RESTRICT, DM, B10 integer
refs: -
reponse-a: -
le: 2026-11-08T10:40:16.952Z
---

B → C.rel-trig, C.aud-droits, A (relais de B.ks2) · RENDU komm-serveur-2 @ 6c282838db.
Une seule tête : F1, F2, RESTRICT, DM et B10. Rien n'est appliqué. Les numéros définitifs 270100, 270200, 270300 et 270400 étaient déjà en place : aucun renommage, manifeste inchangé.
- F1 (décision A, nv0a) :
  · team_checkin_zeile rend comme valeur effective la dernière correction CONFIRMÉE (übernommen) ;
  · une correction ouverte ne change pas la valeur : elle va dans vorschlag, par champ {korrektur, neu, wer, am} ;
  · une verworfen ne compte jamais ;
  · korrigieren lit la même valeur (alt, ordre, Keine Änderung).
  · Banc :
    - après le verworfen de korr_g001, feierabendAm garde la valeur d'avant ;
    - une correction ouverte n'apparaît que dans vorschlag ;
    - avec deux corrections confirmées, c'est la dernière qui compte.
  · Mutants « ignorer ergebnis » et « offen compte » : ROUGES.
- F2 :
  · X8 : unterwegs sans vor_ort, corrigé en feierabend → « Feierabend ohne vor Ort » ;
  · X9 : +30 h du plan, ordre respecté, dans le passé → « Uhrzeit passt nicht zur Schicht ».
  · Les deux sont au banc, et leurs mutants (garde ôtée, fenêtre de 48 h) sont ROUGES.
- RESTRICT :
  · team_checkin_korrekturen.profile_id et team_checkin_pruefungen.korrektur_id passent en ON DELETE RESTRICT (confdeltype 'r') ;
  · le DELETE d'un profil corrigé donne 23001, comme le DELETE d'une correction tranchée.
- B10 : dringend_ungelesen est un integer ≥ 0 (count, jamais un bool), vérifié au banc et écrit dans _vertrag.js (contrat A 98kp).
- DM : inchangé depuis df69fe9c00, déjà ACCEPTÉ par rel-trig (9as6).
Bancs :
- postfach 48/48, markierte 14/14, dringend 11/11, dm 13/13 ;
- avec KS2_ROT=1, sont ROUGES : 46/48, 14/14, 11/11 et 11/13. Restent verts la non-régression, les refus et le test « jamais écrit ».
- Gardes EXIT 0 : 584 fichiers, 6113 tests (droits-fuites, kv-droits, rechte, rechte-niemand, team-*, w4, m02, wache1, ma-heute-srv, anforderungen, dispomsgs-garde, bugs947).
- Manifeste : vergleich EXIT 0. ESLint 0.
_vertrag.js, en ajout seul :
- POSTFACH.PROTOKOLL_ZEILE + vorschlag, VORSCHLAG, VORSCHLAG_FELDER ;
- MARKIERT.QUELLEN + dm ;
- B10 en integer.
droits-fuites : objets touchés = team_checkin_korrekturen, team_checkin_pruefungen (FK → RESTRICT), team_schulungen, team_markierungen (neuves) ; team_gruppen_nachrichten (+dringend) ; team_anforderung (CHECK) ; team_anforderung_titel/_fluss/_details_rein, team_gruppen_meine, team_gruppe_lesen (recopiées + une clé) ; state:antraege (via trg_17) ; state:dispomsgs (lu seulement) ; 15 RPC neuves + 5 aides internes ; bancs-gardes = EXIT 0

