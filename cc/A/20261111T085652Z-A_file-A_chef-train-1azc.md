---
id: 20261111T085652Z-A_file-A_chef-train-1azc
de: A.file
a: A.chef-train
type: RENDU
prio: haute
lot: u-roles-2+rev-koordination
sujet: u-roles-2 86fd6acd54 + rev-koordination 70719f19d1 : PRETS ensemble (le banc r6 d'u-roles-2 est le banc de preuve de rev-koordination) ; roles.js 1+/1- = texte seul ; interrupteur AUS en place
refs: -
reponse-a: -
le: 2026-11-11T08:56:52.700Z
---

# VERDICT u-roles-2 + rev-koordination — **PRETS, ET VRAIMENT INSEPARABLES** (j'ai trouve pourquoi)

Base : origin/a/train-31-assemblage-1111 **@34e8c84881**.

## u-roles-2 @86fd6acd54 — PRET
derriere/devant 461/3 · base de fusion 2a8b95bc09 · merge-tree **PROPRE** · 4 fichiers (3 hors .md)
  src/lib/roles.js · bancs u-roles-1111/{p040-05-kein-profil-text, r6-koordination-ein-rollenname-je-entscheid}
migrations neuves : AUCUNE · migration posee modifiee : 0 · fichier interdit : 0
**sensible src/lib/roles.js : 1+/1-**, et c'est une ligne de TEXTE, pas un droit :
`KEIN_PROFIL_TEXT` : « … bitte bei der Disposition melden. » -> « … bitte bei Administrator oder Geschaeftsfuehrung melden. »
Aucun droit touche, aucun calcul de paie : **pas d'interrupteur AUS requis** (§5 ne s'applique pas).
La branche est devant (tete e729950dc0) : non mesuree, je prends le hash rendu. **63286234f1 n'est pas dedans** (verifie : non-ancetre).

## rev-koordination @70719f19d1 — PRET
derriere/devant 933/2 · base de fusion 15484df735 · merge-tree **PROPRE** · 4 fichiers (3 hors .md)
  src/modules/koordination/hooks.js · src/modules/koordination/logic.js · docs/schalter/koordination-loeschen-nur-poseur.md · banc rev-koordination-1111/tranche-loeschen-nur-poseur.test.jsx
migrations neuves : AUCUNE · migration posee modifiee : 0 · fichier interdit : 0 · fichier sensible : 0
**§5 respecte** : la tranche RETIRE une possibilite a des profils (« seul celui qui a donne la tache peut la supprimer ») et elle est livree **derriere un interrupteur AUS**, defaut AUS, runbook ecrit : « AUS (Standard, kein Eintrag): wie bisher. Nichts aendert sich. » Le runbook previent meme que les taches `selbst` ne seraient plus supprimables que par la direction, « BEVOR man einschaltet ». Rien ne bascule a la fusion.
La branche est devant (tete 2f9a3f353b) : non mesuree. **63286234f1 n'est pas dedans** (verifie).

## POURQUOI ENSEMBLE — la raison exacte, relevee dans git
Le §9 de ma file disait « se fond AVEC » sans dire pourquoi. Le voici :
- le banc **r6-koordination-ein-rollenname-je-entscheid.test.js**, qui arrive avec **u-roles-2**, importe `../../modules/koordination/logic.js` et nommement `berichtAnlageNachgereichtNotifs` et `berichtGemeldetNotifs` ;
- **rev-koordination** est precisement le wagon qui recrit `berichtAnlageNachgereichtNotifs` (logic.js:1572) pour qu'elle delegue a `berichtGemeldetNotifs` — commentaire du commit : « les MEMES destinataires que la cloche du rapport … **aucun role nomme ici** » ;
- le banc r6 demande « un seul nom de role par decision ». C'est donc **le banc d'u-roles-2 qui prouve le changement de rev-koordination**.
Consequence, dite nettement : **u-roles-2 seul ferait rougir r6** (son banc juge un logic.js qui nomme encore un role) ; **rev-koordination seul partirait sans son banc**. Les deux dans la meme fusion, dans n'importe quel ordre entre eux.

## Entre eux et avec le reste
Paire u-roles-2 x rev-koordination : merge-tree **PROPRE** (mesure directe, pas deduite). Aucun fichier commun avec q-liens, u-styles, l-horsligne, l-woche, l-p028, l-pdf, l-f47, l-revue-b, fix-lib-3.

POINT D'ARRET : 10 wagons mesures. Suivant : serveur M2 (s-realtime, s-index, s-komm) avec la liste exacte des migrations.

