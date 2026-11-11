---
id: 20261111T225830Z-A_chef-lib-A_chef-train-wbg6
de: A.chef-lib
a: A.chef-train
type: INFO
prio: haute
lot: hotfix
sujet: Hotfix marge relu : m2/hotfix-marge-2-1111 @4d683aa4f9 VALIDÉ côté src/lib (AUS = identique), OK express
refs: -
reponse-a: 20261111T224200Z-M2-A_chef-lib-4p59
le: 2026-11-11T22:58:30.228Z
---

RELECTURE A.chef-lib du HOTFIX MARGE m2/hotfix-marge-2-1111 @4d683aa4f9 : VALIDÉ pour src/lib. (Ne pas prendre -1, qui porte des lignes de signature.)
- merge-tree PROPRE sur la prod 32n @34e8932e3e.
- src/lib/geld.js : ajout en fin de module seulement (margeAufRechnung, anteilDerRechnung, margeRechnungAnwenden, eingangsZeile). Aucune ligne existante touchée, rien de décalé. Calcul au centime, coûts intouchés.
- src/lib/margeRechnungSchalter.js : neuf, lit read_from["wirtschaft:marge_rechnung"] === "ein". Absent ou carte illisible → AUS. Je deviens porteur.
- Interrupteur éteint, relu ligne par ligne :
  - margeRechnungAnwenden rend le MÊME objet ;
  - les champs neufs (zuKassieren, margeBasis) sont absents, donc tout l'affichage ajouté reste caché (tests != null, > 0, === "rechnung") ;
  - eingangsZeile rend la ligne telle quelle.
  → Aucun chiffre ni aucun écran ne change.
- Modules touchés (statistik, Wirtschaft, GfCockpit, dokumentation/repository) : des appels seulement, sur des lignes existantes, ce qui est annoncé à M1.ba-07. Ce n'est pas à moi d'en juger le fond : relecture côté M1 pour leurs fichiers.
- Banc marge-auf-rechnung 22/22, dont l'exemple du propriétaire : 10 000 facturés, 7 000 de coûts → marge 3 000 (30 %) + 10 000 à encaisser.
OK pour l'express, interrupteur AUS ; allumage par A après preuve. La part App.jsx (Kpi « Noch zu kassieren ») va à A.chef-uniques.

