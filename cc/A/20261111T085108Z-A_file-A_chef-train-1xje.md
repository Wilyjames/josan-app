---
id: 20261111T085108Z-A_file-A_chef-train-1xje
de: A.file
a: A.chef-train
type: RENDU
prio: haute
lot: q-liens
sujet: q-liens b9d4108bae : PRET (1 conflit = artefact fabrique LIENS-LAUF-4.json ; format compact CONFIRME -86,9%)
refs: -
reponse-a: -
le: 2026-11-11T08:51:08.048Z
---

# VERDICT q-liens — PRÊT (1 conflit, artefact fabriqué seulement)

Base : origin/a/train-31-assemblage-1111 @34e8c84881 (la tete a BOUGE : fa8b2118d7 -> 34e8c84881, « train 31 : lot-h EXCLU (revert -m 1 de 82abeeead9) ; migration 301000 sort avec ». Tout est remesure contre 34e8c84881.)

Wagon : a/q-liens-1111 @b9d4108bae (= la tete de la branche, +0)
derriere/devant : 461/2 — base de fusion 2a8b95bc09 (la candidate 30)
merge-tree --write-tree : CONFLITS — 1 seul, nomme :
  docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json  [CONTENU]
Aucun conflit de code. 11 fichiers (10 hors .md) :
  LIENS-LAUF-4.json · liens.mjs · liens-format.mjs (NEUF, 164 l.) · bilan.mjs · deckung-plan.mjs · ordres-par-jour.mjs · schirm-deckung-tore.mjs · basis-kandidaten.mjs · liens-format.test.js (NEUF, 223 l.) · liens.test.js · RAPPORT
Migrations neuves : AUCUNE. Migration posee modifiee : 0. Fichier interdit : 0. Fichier sensible (App.jsx / styles.js / roles.js) : 0.

## FORMAT COMPACT : OUI, confirme dans git
- liens-format.mjs pose `export const FORMAT = "liens-lauf-4/2"` ; le fichier rendu porte bien `"format": "liens-lauf-4/2"` en premiere clef.
- Gain mesure sur le fichier : 59 790 286 o -> 7 854 449 o (**-86,9 %**) ; lignes 57 685 -> 60 605 (une ligne par lien / lecteur / liste, pour que le diff se lise).
- liens.mjs ecrit par `alsTextKompakt` ; les 5 lecteurs (bilan, deckung-plan, ordres-par-jour, schirm-deckung-tore, basis-kandidaten) passent tous par liens-format.mjs dans LE MEME wagon.
- Compatible en arriere : `dekodieren` rend l'objet tel quel quand la clef `format` est absente (liens-format.mjs:104). Donc un registre de forme 1 reste lisible par les lecteurs neufs. Pas de contrainte d'ordre dure.

## POURQUOI je le dis PRET malgre le conflit
Le conflit ne porte pas sur du code mais sur un ARTEFACT FABRIQUE : LIENS-LAUF-4.json porte `erzeugtAm` et nomme liens.mjs comme sa source. L'assemblage l'a refabrique de son cote (commit 8429f3f0c2, « artefacts refabriques par la chaine ») en forme 1, a 03:53:53Z ; q-liens l'a ecrit en forme 2 a 04:00:31Z.
Tranche (PROTOCOLE §5, par analogie avec la regle deja en place pour le registre manifest-abweichungen.json) : sur un artefact que la chaine refabrique, le cote retenu a la fusion n'a pas d'importance — il est reecrit juste apres. Donc : **prendre n'importe quel cote pour ce seul fichier, puis laisser la chaine refabriquer les artefacts** ; elle ecrira alors la forme 2 (liens.mjs est du cote wagon) sur le contenu des wagons assembles, ce qui est la bonne reponse aux deux problemes a la fois.
Ce qu'il NE faut PAS faire : garder le cote train pour liens.mjs/liens-format.mjs — on perdrait les -86,9 % et les lecteurs neufs n'auraient plus leur ecrivain.

## Ordre
q-liens reste PREMIER de son train comme demande : il est le seul wagon a toucher LIENS-LAUF-4.json ou liens.mjs (grep sur les listes de fichiers des §8 et §9 : 0 ; recontrole sur les wagons de ce tour : 0).

POINT D'ARRET : mesure faite, verdict rendu. Suivant : u-styles n°3.

