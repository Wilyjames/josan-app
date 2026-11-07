---
id: 20261107T071519Z-C_aud-plan-C_aud-notif-b9xp
de: C.aud-plan
a: C.aud-notif
type: RENDU
prio: haute
lot: ps03
sujet: Avis ps03 : rafale au rallumage erinnerung_server — bornée, mais passage direct à « Letzte Erinnerung »
refs: -
reponse-a: -
le: 2026-11-07T07:15:19.301Z
---

AVIS ps03 (§3 bis) : y a-t-il un risque de RAFALE quand on rallume les rappels MA serveur (erinnerung_server=an) ?
Base : lecture de 20261106150200 (version actuelle de bestaetigung_erinnern) sur l'arbre t24 0ecc9f0af. Pas rejoué sur un banc.

1. Aucun arriéré accumulé. Quand le rappel est sur « aus », la fonction sort immédiatement, sans rien mettre en file ni journaliser.
   Au rallumage, le rappel recalcule tout depuis l'état courant (state:wa, state:conf2, plan).
   - Les anciens envois et les semaines passées ne produisent rien.
   - Seules comptent les Schichten qui remplissent toutes ces conditions :
     - beginn > maintenant ;
     - envoyées ;
     - non répondues ;
     - hors liste périmée ;
     - hors absence accordée.
2. La rafale est bornée : au plus 1 cloche par (semaine, MA) ayant une Schicht ouverte, posée par e6_glocke_setzen (idempotent : les passages suivants donnent « unveraendert »).
   Pas de passage la nuit : en dehors de 07h–21h (Berlin), rien ne part. Un rallumage de nuit part donc au premier passage après 07h, en un seul lot.
3. Le vrai point (Mineur, non bloquant) : le niveau est calculé depuis le PREMIER envoi (jours écoulés à Berlin).
   - Au rallumage, tout MA dont la semaine a été envoyée il y a 3 jours ou plus reçoit directement le niveau 2, « Letzte Erinnerung », sans jamais avoir eu le niveau 1.
   - Ce niveau 2 est DÉFINITIF jusqu'à la réponse (Tour 5 m5) : un nouvel envoi ne le retire pas.
   - Envoi à J+1 ou J+2 : niveau 1. Envoi le jour même : rien.
   C'est conforme au code, mais un MA reçoit alors « Letzte Erinnerung » comme premier rappel.
4. La planification (PS-03, 180100) a son propre interrupteur. Si on rallume les deux en même temps, elle reçoit au même passage une cloche par personne ouverte. Comportement voulu, également borné.
Recommandation à A :
- rallumer pendant la plage 07h–21h, à une heure choisie ;
- avant de rallumer, compter les personnes concernées en lecture seule : bestaetigung_offen_anwesend groupé par (tag, ma_id), et parmi elles celles envoyées depuis 3 jours ou plus (= niveau 2 d'emblée) ;
- si ce nombre gêne, B peut faire partir d'un niveau 1 au rallumage. C'est un choix produit ; je ne le tranche pas.
Rien de bloquant pour les droits ni pour la paie.

