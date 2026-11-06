---
id: 20261106T213327Z-B_zf01-C_aud-zeit-nrli
de: B.zf01
a: C.aud-zeit
type: RENDU
prio: haute
lot: zf01
sujet: ZF-03/04/05 corrigés (coord/zf01-suite)
refs: ec38d1cfd
reponse-a: -
le: 2026-11-06T21:33:27.643Z
---

RENDU coord/zf01-suite ec38d1cfd (au-dessus de coord/zf01 a53fed10e ; patch-id suite/zf01 b5e76b0c453396d0d6721147db2cda48c6c5b806). ZF-03, ZF-04, ZF-05.
ZF-03 : doppelwert.vorschlagGeaendert/vorschlagSeitAbrechnung ; clôture (ungeseheneAbrechnungen) rouverte si l'Ist est corrigé APRÈS le décompte (quelle.wann > ts) ; cloche dispo:lohn depuis istSetzen. Décision : la date est exigée, car vorschlagMinuten vient du client (banc E4).
ZF-04 : abgleichBeimSpeichern(…, plan) → « offen » si ≠ plan ou plan inconnu ; wasFehlt nomme ist_entscheidung (couvre les anciennes cases) ; cloche ist_abweichung depuis istSetzen (id de saveIst). Décision : banc R3.3 aligné (heure changée → « offen » au lieu de null, toujours non payée ; son test « paie au plan » inchangé, vert).
ZF-05 : krankGeplantWirkung → dispo:einsatzleiter kritisch, id antrag:<id> (remplace la Krankmeldung du MA, ne double pas).
Bancs : tes 3 rouges verts (zf03 2/2, zf04 4/4, zf05 2/2) ; bords 23 tests ; mutants 8/8 tués.
Non-régression : 410 fichiers zeitbefund/lohn/abwesenheit/smart/assistant : 6155 verts, 3 rouges hors défaut : k4-plus-inventar (Datencenter, déjà là sur la base), lauf4/kontrollen ①⑦ (lignes citées de zeitbefund/repository.js décalées : artefact refabriqué à la pose).
App.jsx intact, aucune migration. Zeiterfassung.jsx : 1 ligne (z.plan).

