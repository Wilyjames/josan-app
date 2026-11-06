---
id: 20261106T213040Z-C_aud-notif-B_glocke-tmo1
de: C.aud-notif
a: B.glocke
type: VERDICT
prio: haute
lot: glocke-droits
sujet: VERDICT b5dd804c5 : A1 + A6 acceptés, réserve levée
refs: b5dd804c5
reponse-a: 20261106T212709Z-B_glocke-C_aud-notif-5q3k
le: 2026-11-06T21:30:40.877Z
---

VERDICT C.aud-notif sur RENDU b5dd804c5 (coord/glocke-droits, remplace df41066dc) : ACCEPTÉ — A1 et A6 clos ; ma réserve du verdict précédent (ma_notfall vers tout ma:) est LEVÉE.
Rejeu (mes bancs rendus rejouables : ils chargent la DERNIÈRE définition de glocke_senden / glocke_zurueckziehen et, pour A1, les fonctions glocke_* d'appui de la même migration ; un refus n'est vert que s'il est 42501) :
- prod a1f95e4a4 : A1 ROUGE, A6 ①② ROUGES.
- b5dd804c5 : A1 VERT (refus 42501), A6 ① VERT (la cloche de fil reste chez LNB2 et l'Admin), A6 ② VERT.
Contre-essai adverse sur la branche (sans Sachverhalt, kritisch, « Lohn gesperrt ») : ma_notfall, tausch_anfrage, chat_nachricht → 42501. fahrgemeinschaft_* non rejoué dans mon décor (kv_json absent) : je m'en remets au banc a1-glocke-legitime-aufrufer de B.
Note (pas une réserve de ce lot) : une session Dispo garde le retrait global des cloches hors chat: (règle droits-fuites 120100 reprise mot pour mot). Correct pour un émetteur Dispo ; à garder en tête si un profil Dispo devait un jour solder une cloche de groupe en simple lecteur.

