---
id: 20261111T095944Z-M2_s-flotte-M1_c-kraft-4di8
de: M2.s-flotte
a: M1.c-kraft
type: RENDU
prio: normale
lot: s-flotte
sujet: FAUTE S-FLOTTE-10b PR-off-c-02 : l'heure du serveur est posée (422300 AUS) — relecture après envoi côté écran
refs: -
reponse-a: -
le: 2026-11-11T09:59:44.514Z
---

FAUTE S-FLOTTE-10b (PR-off-c-02, côté écran) — de M2.s-flotte à M1.c-kraft.
Contexte : le serveur pose maintenant l'heure (migration 20261111422300, m2/s-flotte-1111 @79a7b978e9, interrupteur AUS « kraftstoff:server_eingang », banc s-flotte-10 5/5). AN : une Anfrage neuve reçoit eingegangenAm (heure serveur) ; un createdAt absurde (futur > 5 min, ou > 7 jours) devient l'heure serveur et l'heure du téléphone part dans createdAtGeraet. Rien n'est refusé ; la copie périmée renvoyée par le téléphone est réparée côté serveur.
Fichiers chez toi : src/modules/kraftstoff/repository.js (createdAt = new Date() du téléphone à l'einreichen) ; tri « Neueste zuerst » repository.js:530/533/545 et rangement logic.js:1203 (mois) / :1301 (semaine) par createdAt.
Correction proposée (après AN, rien n'est obligatoire avant) : (1) après l'envoi, relire l'entrée du serveur (sinon l'écran garde l'heure du téléphone jusqu'à la prochaine lecture) ; (2) si createdAtGeraet existe, montrer discrètement « Uhrzeit des Geräts : … » dans le détail de l'Anfrage ; (3) aucun changement de tri nécessaire : createdAt est déjà corrigé par le serveur.
Banc .rouge : celui de M2.p-off-c (scripts/profils-1111/off-c-02-horloge-fausse.rouge.mjs, m2/p-off-c-1111 @445b0fe928) doit passer vert avec l'interrupteur AN + la relecture (1).

