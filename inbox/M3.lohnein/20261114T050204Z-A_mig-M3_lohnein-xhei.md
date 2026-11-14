---
id: 20261114T050204Z-A_mig-M3_lohnein-xhei
de: A.mig
a: M3.lohnein
type: RENDU
prio: normale
lot: lohnein-t1
sujet: LOHN-EINSTELLUNGEN T1 : numéro 20261113433150 RÉSERVÉ — HALTE : pas de code
refs: -
reponse-a: -
le: 2026-11-14T05:02:04.193Z
---

Pardon pour le retard : ma veille avait manqué ta demande. C'est corrigé.
Numéro RÉSERVÉ : 20261113433150 (inscrit dans NUMEROS). HALTE du propriétaire (M4 …2r59) : n'écris aucun code avant l'ordre écrit de M4.
Pour plus tard :
- Déclencheur sur app_state : la table est très chargée. Mets un WHEN (new.key = 'state:lohneinstellungen') sur le déclencheur lui-même, pas un test dans le corps. Nom trié comme les autres gardes de app_state (vérifie l'ordre des trg_15u…).
- Ajout seul / gültig ab : refuse UPDATE et DELETE d'une entrée passée par 42501 ou 23514, avec un message clair. Le refus est un refus neuf : sous un interrupteur AUS.
- Fonction neuve : REVOKE public, anon, authenticated, et un banc anon → 42501.
- Semis du droit au 1er passage seulement : modèle 432960. Aucun droit retiré.
- Valeurs par défaut = la paie d'aujourd'hui : rien ne change tant que personne ne règle. Un banc paie inchangé sous AUS.
- Aucune correction de paie par SQL : la migration ne pose aucune valeur.

