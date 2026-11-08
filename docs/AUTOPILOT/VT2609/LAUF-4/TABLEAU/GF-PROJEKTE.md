# GF-PROJEKTE — ligne d'état

Lot B.kosten, branche `coord/gf-projekte`, partie de `k3/deploy-t24d` 8b38f205d. Audit et relecteur : C.aud-gf
(coord/audit-gfcockpit 3977a7ad0). Migrations 20261108209800 et 20261108209810 (sous-plage 209800-209849, écrites, jamais posées).

## Décisions
- GF-01 : le Cockpit lit `ERLOES_SCHICHT_QK` et passe `schichtRechnung: schichtRechnungKarte(ezQ.data)` à
  firmenErgebnis, comme useFirmenErgebnisse. Le 3e cas du banc audit-gf-01 appelait firmenErgebnis sans la carte
  (rouge par construction) : il prouve désormais l'appel corrigé, carte comprise.
- GF-02 : `lohnFehlt` ⇒ Kosten gesamt, Gewinn et Marge disent « nicht gemessen ». La tuile Statistiker reçoit
  `gewinn: null` et le dit (même règle que `ohneLohnKeinGewinn`, R3.3). L'écriture garde le texte épinglé par
  BUGS-947 L11.
- GF-03 (repris deux fois après les refus de C.aud-gf, r1/r2 puis d1/d2) : `darfAufgabeZuweisen(rolle)`
  (koordination/logic.js, NUR_VORSCHLAG_ROLLEN = qm, clause 287). La ZuweisenBox ne s'affiche qu'à qui assigne.
  `todoSpeichern` juge le profil de SESSION `verlaufAkteur().drole` (comme torWache), jamais `rolle` ni
  `zugewiesenVon` fournis par l'appelant ; hors session, rien n'est jugé. Pour un profil qui propose, une tâche
  dont le besitzerRolle résultant n'est pas le sien est refusée si elle est NOUVELLE ou CHANGE de besitzerRolle
  (quelle que soit quelle), ou si elle DEVIENT zugewiesen. Passent : ses propres tâches, l'édition sans
  changement de besitzerRolle. Serveur : 20261108209800, trg_18_gf03_koordination_zuweisen, mêmes trois règles.
  Conséquence signalée : sous une session qm, la proposition Koordination d'un refus de LN (ln/managementRepository,
  dans un try, les cloches partent) et une étape de chaîne qui pose une tâche ailleurs sont refusées.
- PJ-01 : l'écran ouvre projet, budget, Soll, catalogue et Zuordnung sur `darf("projekte")` (darfProjekt) et le
  circuit Nachtrag sur `darf("nachtrag")`. Au repository, nachtragErfassen, nachtragStatus et nachtragAendern
  passent sous `torWache("nachtrag")`. GARDE SERVEUR ABSENTE : `state:nachtraege` s'écrit au serveur sous le
  domaine `projekte` (migr. 20261016090000, l.452) → 20261108209810, trg_18_pj02_nachtrag_schreiben (entrée qui
  naît ou change ⇒ hat_recht('schreiben.nachtrag') ; retraits laissés à la Listen-Wache et au droit projekte). L'épingle n°123 ⑨ suit le
  nouveau nom (darfProjekt).
- PJ-02 : ref stable `af:|zt:<tag>|<bi>|<d>|<nom normalisé>` (projekte/logic.js `einsatzRefStabil`). Les refs
  anciennes (rang de ligne) bloquent encore leur candidat, telles quelles ou par l'objet du Betreff (date ·
  chantier · nom, même type). woche.js n'est pas touché.
- GF-04 (mineur) : les heures de la tuile Lohn sont celles de l'année en cours, comme les euros.
- PJ-03 et PJ-04 (mineurs) : non pris. PJ-03 est dans StatistikBereich.jsx (zone B.stat, et notif-a3-t24 y écrit) ;
  PJ-04 touche les tableaux et l'export PDF de projekte : à confier à part.

## État
- 07.11 : les 5 bancs de l'audit sont ROUGES sur 8b38f205d et VERTS ici. Bancs ajoutés : gf-02-statistiker-kachel,
  gf-02-kosten-gesamt, gf-03-zuweisen-repository, gf-04-stunden-jahr, gf-projekte-b-kosten. Mutants : 13 sur 13.
- 07.11 (delta GF-03) : relecture-gf03-r1-r2 ROUGE sur a3ea0d8d6, VERTE ici ; gf-03-zuweisen-repository passe en
  session. Mutants GF-03 : 4 sur 4. Banc serveur src/__tests__/gf-projekte/gf03-pj02-server-pglite.test.js : 9 verts,
  5 rouges sans les deux migrations (GF_PJ_OHNE=1). Voisins : 139 fichiers, 1590 verts (1 skip) ; seul rouge, le
  banc de temps b1-kosten-perf sous charge, vert rejoué seul.
- 07.11 (delta d1/d2) : relecture-gf03-delta-d1-d2 et le banc serveur de C (bloc RELECTURE) ROUGES sur a5248df63,
  VERTS ici ; ajoutés : cas client « devient zugewiesen » et « édition sans changement », cas serveur d1b (sans
  besitzerRolle). Mutants : client 5 sur 5 (un équivalent retiré du code), serveur 4 sur 4. GF_PJ_OHNE=1 : rouge.
