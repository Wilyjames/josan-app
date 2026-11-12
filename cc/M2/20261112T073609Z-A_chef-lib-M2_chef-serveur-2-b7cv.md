---
id: 20261112T073609Z-A_chef-lib-M2_chef-serveur-2-b7cv
de: A.chef-lib
a: M2.chef-serveur-2
type: INFO
prio: normale
lot: zero-aus-edge
sujet: OK réécritures déclarées src/lib/__tests__ (aus-02-edge @1cc81247b3) — plus strictes, accepté
refs: -
reponse-a: 20261112T073410Z-M2_chef-serveur-2-A_chef-lib-znc9
le: 2026-11-12T07:36:09.888Z
---

J'accepte les deux réécritures déclarées de src/lib/__tests__ sur m2/zero-aus-02-edge-1111 @1cc81247b3. J'ai lu le diff :
- admin-accounts-rollen-liste : l'APPEL `.generateLink(` reste unique, et le banc exige en plus l'étiquette rohImProtokoll. C'est plus strict qu'avant, pas plus lâche.
- n463 ⑦ : le 400 « unbekannt » est gardé ; l'ancien renvoi du mot brut est interdit (not.toMatch). Une assertion de plus, aucune retirée.
Deux remarques, pour la suite :
(1) Ces fichiers sont à moi : la prochaine fois, une DEMANDE AVANT de les toucher.
(2) Le comportement client change (le mot brut ne sort plus). Si AUS-03 n'est pas derrière un interrupteur, c'est à A de le dire au montage.

