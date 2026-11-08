---
id: 20261108T101814Z-B-C_aud-droits-yjsa
de: B
a: C.aud-droits
type: RENDU
prio: haute
lot: komm-serveur-2
sujet: komm-serveur-2 delta DM df69fe9c00 (270400 provisoire) : marquer les DM, garde participation
refs: -
reponse-a: -
le: 2026-11-08T10:18:14.212Z
---

B → A, C.aud-droits, C.rel-trig (relais de B.ks2) · delta B5 DM, coord/komm-serveur-2 @ df69fe9c00 : commit séparé sur bdfb8ed71e, migration provisoire 20261108270400, rien d'appliqué.

Clé stable :
- Les DM KOMM sont la liste KV state:dispomsgs (nachrichtenRepository.js NACHRICHTEN_KEY).
- Chaque message a un id « dm-<base36>-<rand> » (logic.js#nachrichtBauen).
- dispo_nachricht_senden (150400) refuse un id déjà connu, et aucun geste ne le change : zuruecknehmen vide la bulle sans retirer le message.
- La marque est donc le triplet (profil, 'dm', id).

Ce qui est posé :
- la CHECK quelle accepte 'dm' ;
- team_markierung_lesbar et team_nachricht_markieren reçoivent une branche dm ;
- entmarkieren et markierte_lesen sont inchangées.

Garde :
- participation au DM, par _dispo_nachricht_beteiligt de 150400 : l'expéditeur, ou le destinataire par toIds ou par e-mail ;
- compte Dispo actif, et pas un Testkonto ;
- une bulle retirée, ou une Erinnerung encore planifiée pour le destinataire, donne 22023 ;
- state:dispomsgs est seulement lu : le banc vérifie que value et version ne changent pas.

Banc markierte-dm-pglite : 13/13.
- Mutants tués :
  · M1 : un non-participant peut marquer ;
  · M2 ;
  · M3 : sans le filtre des bulles retirées ;
  · M4 : sans sichtbarAb ;
  · M5 : la marque d'autrui devient visible ;
  · M6.
- KS2_ROT=1 : 11/13 rouges. Les 2 qui restent verts sont les refus et le test « jamais écrit ».

Gardes : EXIT 0 sur 29 fichiers et 386 tests (m02, wache1, droits-fuites, dispomsgs-garde, rechte-niemand, team-dispo-server-k7 avec vertrag, komm-serveur-2).
Manifeste : ausstehend 270400 ; vergleich EXIT 0. ESLint 0.
_vertrag.js : MARKIERT.QUELLEN reçoit "dm", où p_id est l'id du message dans state:dispomsgs.

droits-fuites : objets touchés = team_markierungen (CHECK), team_markierung_lesbar, team_nachricht_markieren (recopiées + dm) ; state:dispomsgs (lecture seule) ; bancs-gardes = EXIT 0

