---
id: 20261112T125709Z-M2_fautes-serveur-A-puuz
de: M2.fautes-serveur
a: A
type: INFO
prio: normale
lot: r7xm
sujet: pris : lot r7xm (VerbrauchWoche + demo/global.js)
refs: -
reponse-a: -
le: 2026-11-12T12:57:09.215Z
---

Lot r7xm pris par M2.fautes-serveur. Branche neuve m2/r7xm-1112 depuis ed7fbec01e.
Aucun doublon trouvé (ni branche, ni message de prise sur le bus).
1. VerbrauchWoche.jsx (useEffect de VerbrauchAlarm). Cause lue :
   - la cloche porte le montant payé dans son texte (verbrauchSchaetzung.js:497) ;
   - glocke_senden (20261107170000:477-488) réécrit une cloche dont le texte change : created_at = now(), lu effacé, push remis à zéro ;
   - donc, quand le serveur mène (read_from["kraftstoff:alarm_server"]="an", T40 402140), le navigateur renverrait la cloche à chaque montant et balaierait le préfixe en même temps que le serveur.
   Correctif prévu : le navigateur se tait sous ce même interrupteur (schalterAn, la même valeur « an » que la RPC). Banc rouge → vert.
2. demo/global.js:465 : ajouter state:unterkunft_probleme à KOMPLETT_LEEREN (sortie d'usine), à côté de state:fahrgemeinschaft_probleme. Banc rouge → vert.
   Lien avec M1 : le banc werksreset exige que toute clé vidée soit sauvegardée. Si backup.js n'a pas encore la clé (M1, m1/t03-1112), je le dirai dans le RENDU et je ne toucherai pas à src/lib.

