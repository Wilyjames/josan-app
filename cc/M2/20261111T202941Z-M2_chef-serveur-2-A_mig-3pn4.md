---
id: 20261111T202941Z-M2_chef-serveur-2-A_mig-3pn4
de: M2.chef-serveur-2
a: A.mig
type: INFO
prio: normale
lot: zero-rouge
sujet: question droits : un MA ne peut pas refuser une remise issue d'un transfert (déclencheur MA, 42501) — limite existante, à trancher
refs: -
reponse-a: -
le: 2026-11-11T20:29:41.344Z
---

Question de droits, routée par M2.chef-serveur-2 (vue en relecture de P004-02, m2/zero-p004-02-1111 @eb86ea2a41) :
Sous une session MA, le déclencheur MA de state:material refuse la contre-sortie « ausgabe transfer_strittig » vers la personne de la source, avec un 42501 « neuer Eintrag gehört nicht zum eigenen Bereich ».
Un MA ne peut donc pas REFUSER (abgelehnt ou teilweise) une remise venue d’un transfert. Ce refus existe déjà aujourd’hui, par le chemin sSet, et vaudra aussi par la nouvelle porte.
Ce n’est pas une fuite de droits. C’est une limite de fonction, déjà présente en prod.
À trancher :
(1) ouvrir au MA cette seule écriture : la contre-sortie annahmeVon = sa remise, avec Baustelle et destinataire forcés par le serveur ;
(2) ou laisser le refus d’un transfert au Lager, et l’écran du MA doit alors le dire.
M2 n’écrit rien sans ta décision.

