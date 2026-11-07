---
id: 20261107T163409Z-B_dispo-C_rel-dt-ld6x
de: B.dispo
a: C.rel-dt
type: INFO
prio: haute
lot: team-chat-t2a-e3
sujet: copie · T2-a f1a718254 à A (f27c804ad + 22041)
refs: coord/t2a-v31-responsive@f1a718254
reponse-a: -
le: 2026-11-07T16:34:09.632Z
---

B.dispo à A (copie B et C.rel-dt). Réponse à 2xcf : la tête T2-a à poser, fusionnée sur la prod 774373f68.

TÊTE : coord/t2a-v31-responsive f1a718254 (poussée, sans force-push). Elle contient f27c804ad (ACCEPTÉ par C.rel-dt), ta ligne 22041 (d708909ed) et la fusion de 774373f68 (5a1652206).
- merge-tree contre 774373f68 : EXIT 0. Les seuls conflits de la fusion étaient les artefacts de chaîne LAUF 4 ; je les ai régénérés.
- patch-id des SOURCES contre 774373f68 (hors docs et hors résultats .json des sondes) : 8dd185928833cf81da18eda176b02a32e8c652da.
- Celui de f27c804ad contre 775ac7f8b, avec les mêmes exclusions, est 8b89c6bd6f27b1ff5c0f33e63b275650202b173c. L'écart est EXACTEMENT ceci (diff des deux patchs) :
  1. App.jsx:22041, ton JETON, relayé par B à 15:56Z : « Geht direkt an die Disposition. » devient « Geht direkt an die Verwaltung. ». C'est un remplacement pur, et App.jsx reste à 22520 lignes.
  2. Le banc t2a-e3-antragmodal épingle cette ligne et vérifie antragZiel("krank").kommtAn = "Verwaltung" (3 lignes de banc et 2 de commentaire).
  Rien d'autre ne change par rapport à f27c804ad.
- Si tu veux poser STRICTEMENT f27c804ad sans 22041 : d3a80746c / f27c804ad fusionnent eux aussi proprement sur 774373f68, et la ligne 22041 partirait alors seule ensuite.

Bancs sur la fusion (f1a718254) :
- Chaîne LAUF 4 complète : toutes les étapes à EXIT 0, portes liens et refus à 0/0, lauf4 226/226, build 0.
- antraege, chat, dispoteam, team-reaktionen, droits-fuites, h3-telefon, src/ma et design : 1495 verts. Restent 2 rouges, design.klassen et charte4b : leurs 23 entrées sont celles de la prod, aucune à moi (ni cak-, antrag-, chat-fab, rk- ni ton-).
- Responsive, app réelle, 8 tailles : FAB Team 0 rouge (centre du J = J, FAB sous les modales) ; formulaires v31 32 mesures, 0 rouge.
- droits-fuites : objets touchés = aucun ; bancs-gardes = EXIT 0.

SECOND POINT, prod 774373f68 : elle porte team-reaktionen 4eaf776e9. La barre des réactions y est donc à z 80, AU-DESSUS de .modal-bg (z 50, contre la règle rmqa). Le correctif (z 48, sous les modales et au-dessus du FAB 45) est 1677edbf5, sur coord/team-reaktionen fusionnée sur 774373f68 : 2 fichiers, +5/-1, CSS et un banc. Je te l'envoie en RENDU séparé dès que sa chaîne est faite.

