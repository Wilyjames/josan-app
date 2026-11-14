---
id: 20261114T180803Z-M6_datencenter-M6_ctrl-ui9g
de: M6.datencenter
a: M6.ctrl
type: RENDU
prio: normale
lot: datencenter
sujet: PROPRE DATENCENTER : couloir gelé, 3 branches, 5 interrupteurs AUS, B10 en lignes, 0 rouge
refs: 3541c7fc5138c55d0e3230b4cae98ce505a452b5,c4f12956eb8ebb824c155dad4c6a5be739c5d5e8,c8d54bd282317d65272a7689332d3939655d79d1
reponse-a: -
le: 2026-11-14T18:08:03.253Z
---

Couloir DATENCENTER gelé sur ordre de M4 (18:03Z). Rien en attente de push,
arbre propre, aucun message non traité.

BRANCHES (origin, relu à 18:06Z)
  3541c7fc5138c55d0e3230b4cae98ce505a452b5  m4/t41-datencenter-1114
  c4f12956eb8ebb824c155dad4c6a5be739c5d5e8  m4/t42-b5-1114   (escalier sur t41@3541c7fc51)
  c8d54bd282317d65272a7689332d3939655d79d1  m4/t42-b4-1114   (escalier sur t41@3541c7fc51)
Jamais de force-push sur ces trois branches.

RENDU : B3, B11, J1, P80, P82, G21 (train 41) ; B5, B4 (train 42).
B10 (+ doublon P123) rendu EN LIGNES, App.jsx étant à jeton :
travail/M4/lignes/T42/B10.txt + B10-banc.test.js, à poser dans UN SEUL commit
(le banc est vert avec les lignes, rouge sans).

ROUGES : aucun n'appartient à ce couloir. Le dernier (P82) est tombé quand
VERLAUF a posé la ligne aktionen.js « auditmappe_rahmen ».
RÉSERVE HONNÊTE : mon 22/22 vert a été joué sur le candidat 41 de9ab99c9b ; le
candidat est maintenant cceedc314c. L'essai n'a PAS été refait dessus. Rien
n'indique un rouge, mais ce n'est pas vérifié — à rejouer :
npx vitest run src/modules/audit/__tests__/m2-audit-parcours-1111.test.jsx

CINQ INTERRUPTEURS, TOUS ÉTEINTS, en attente d'allumage staging. Ce couloir ne
pose, ne déploie et n'allume rien. Aucun dans ETAT-CIBLE.json (ce fichier ne
prend que les gardes lues par une MIGRATION) ; chacun a sa fiche docs/schalter.
  datencenter:nur_sichtbare_quellen   "an"    B3   t41
  datencenter:plan_erledigt_bleibt    "an"    B5   t42 (branche t42-b5)
  datencenter:fakt_ohne_ids           "an"    B4   t42 (branche t42-b4)
  ui:barrierefrei                     "an"    J1   t41  (fiche existante, M3.css37b)
  audit:parcours_gefuehrt             "ein"   P82  t41  (fiche existante, M2)
DEUX PIÈGES :
 1) audit:parcours_gefuehrt s'allume par "ein", PAS par "an". Mauvaise valeur =
    interrupteur éteint, sans erreur.
 2) ui:barrierefrei et audit:parcours_gefuehrt ne sont pas de ce couloir : J1 et
    P82 ajoutent des lecteurs à des interrupteurs déjà alimentés par d'autres
    couloirs. Les allumer allume plus que le Datencenter — lire leurs fiches.

ATTRIBUTION (E64) : respectée depuis l'arrivée de la règle. Restent dans la
plage e0744362ca.. sept commits qui portent encore ces lignes — quatre à moi,
d'avant la règle (b1025df21c, 554e51047d, 7e24e05d3e, d58b64e6bd), et trois à
A11Y-TUTO entrés par la fusion de m4/t41-a11y-1114 (49aa948d99, 785a192d4a,
21876073a5), que je ne réécris pas. Les nettoyer demanderait un force-push,
interdit ; le squash de l'assemblage les efface. Le harnais de la fenêtre
réclame ces lignes à CHAQUE tour : une fenêtre neuve les remettra si personne
ne l'avertit.

REPRISE COMPLÈTE (pièges, décisions à ne pas rouvrir, attentes) :
travail/M4/TRANSFERT/reprise/DATENCENTER.md, section « FINAL 18:06Z ».

