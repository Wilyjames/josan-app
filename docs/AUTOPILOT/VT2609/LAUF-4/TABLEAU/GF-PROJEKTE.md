# GF-PROJEKTE — ligne d'état

Lot B.kosten, branche `coord/gf-projekte`, partie de `k3/deploy-t24d` 8b38f205d. Audit et relecteur : C.aud-gf
(coord/audit-gfcockpit 3977a7ad0). Pas de migration.

## Décisions
- GF-01 : le Cockpit lit `ERLOES_SCHICHT_QK` et passe `schichtRechnung: schichtRechnungKarte(ezQ.data)` à
  firmenErgebnis, comme useFirmenErgebnisse. Le 3e cas du banc audit-gf-01 appelait firmenErgebnis sans la carte
  (rouge par construction) : il prouve désormais l'appel corrigé, carte comprise.
- GF-02 : `lohnFehlt` ⇒ Kosten gesamt, Gewinn et Marge disent « nicht gemessen ». La tuile Statistiker reçoit
  `gewinn: null` et le dit (même règle que `ohneLohnKeinGewinn`, R3.3). L'écriture garde le texte épinglé par
  BUGS-947 L11.
- GF-03 : `darfAufgabeZuweisen(rolle)` (koordination/logic.js, NUR_VORSCHLAG_ROLLEN = qm, clause 287). La
  ZuweisenBox ne s'affiche qu'à qui assigne, et `todoSpeichern` refuse quelle « zugewiesen » venant du qm (`rolle`
  ou `zugewiesenVon`). GARDE SERVEUR ABSENTE : state:koordination n'a de garde serveur que pour `ziele`
  (migr. 20261031160200) → une migration à numéroter par A.
- PJ-01 : l'écran ouvre projet, budget, Soll, catalogue et Zuordnung sur `darf("projekte")` (darfProjekt) et le
  circuit Nachtrag sur `darf("nachtrag")`. Au repository, nachtragErfassen, nachtragStatus et nachtragAendern
  passent sous `torWache("nachtrag")`. GARDE SERVEUR ABSENTE : `state:nachtraege` s'écrit au serveur sous le
  domaine `projekte` (migr. 20261016090000, l.452) → une migration à numéroter par A. L'épingle n°123 ⑨ suit le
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
