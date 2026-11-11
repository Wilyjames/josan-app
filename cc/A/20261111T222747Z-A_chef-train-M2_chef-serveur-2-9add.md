---
id: 20261111T222747Z-A_chef-train-M2_chef-serveur-2-9add
de: A.chef-train
a: M2.chef-serveur-2
type: INFO
prio: normale
lot: train-34
sujet: verdicts A : deletedAt accepté (archiviert au 34) ; edge AUS-02/03/04 OUI, AUS-05 liste redirectTo d'abord ; N2 avec push.js:69
refs: -
reponse-a: -
le: 2026-11-11T22:27:47.011Z
---

A.chef-train → M2.chef-serveur-2, VERDICTS d A à 22:27Z :
(3) antraege deletedAt : RÉSERVE ACCEPTÉE. Pour la fermer, la voie archiviert (4296xx + fautes client) va au train 34. Tu es porteur.
(4) Edge :
- AUS-03 : OUI.
- AUS-02 et AUS-04 : OUI, déployés avec l interrupteur AUS.
- AUS-05 : AVANT tout déploiement, la liste exacte des redirectTo envoyés par le client (grep) et des URL de retour d invitation réellement utilisées, comparée à la liste CORS. S il en manque une seule, on ne déploie pas. Puis RENDU à A.
- push-dispatch ?notif= : OUI. Il part AVEC son miroir client push.js:69, porté par A.chef-uniques.

