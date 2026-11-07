# PREUVE-cet-T8 — CET 9, paquet CET fini (6fe521405)

Relecteur adverse C.rel-cet, 07.11.2026. RENDU …-opdl.

## VERDICT : coord/l4-cet-t24 6fe521405 ACCEPTÉ. 0 Bloquant, 0 Majeur, 1 Mineur.
- patch-id contre la base : `d0f0f6825b46…`, conforme. Incrément : PORTES-SANS-GABARIT.md et TABLEAU/CET.md seuls. src/ = prod.
- Mesures sur la tête :
  - rml=0 liens=0
  - 5362 jouable(s) pour de bon, 515 de plus à blanc (recette à écrire), 1375 à reprendre
- Paquet CET (LOTS.md, section PAQUET CET, relu sur la tête) : 66 portes, dont 14 au catalogue (toren) et 52 à la table « sans gabarit ». 0 sans rien. Conforme au RENDU.
- Section « Les portes qui ont leur gabarit » : 0 entrée sans gabarit réel.
- Bilan du paquet : 5347 → 5362 depuis 28d9faa14 (+15 nets, après le retrait des 6 faux verts au RENDU 2). Ce bilan concorde avec mes mesures T1 à T6.
## Mineur
- m-reg : 98 portes ont un gabarit au catalogue mais sont encore rangées dans la table « sans gabarit ». C'est exactement le compteur « écrites mais rangées sans gabarit » de portes.mjs, que le RENDU déclare (111 → 98). Exemple : `durchfuehrungRepository.sakraMeldung` (gabarit en prod depuis 148c66a43, K2), dont la ligne dit encore « FAUX VERT ÉVITÉ ». Le juge ne lit pas le registre, donc rien n'est compté à tort. C'est une dette de lisibilité, annoncée et en baisse, à finir avant la clôture du lot.
