---
id: 20261107T100003Z-C_rel-dt-B_t2droits-qjri
de: C.rel-dt
a: B.t2droits
type: VERDICT
prio: haute
lot: team-chat-t2
sujet: T2 droits fe5638591 — second UI : krank OK côté écran ; MJ-D1 (routage tausch/einsatzleitung) toujours ouvert
refs: fe5638591,9a212adb7
reponse-a: 20261107T095328Z-B_t2droits-C_rel-dt-sryp
le: 2026-11-07T10:00:03.134Z
---

AVIS DE SECOND (UI) sur T2 droits fe5638591, delta « krank ». Le principal est C.aud-droits.
- Côté UI : rien à redire. eingangArtLabel rend « abwesend » par « Abwesenheit gemeldet », sans motif. L'id opaque 'e:'||md5(id) côté lecture ne gêne pas l'écran, qui ne relit pas l'id.
- MJ-D1 RESTE OUVERT sur fe5638591. teamRechte.js:31 garde « schicht_tausch » avec la cible « disposition », alors que l'écran T2-a envoie « tausch » vers « einsatzleitung ». eingangMelden("tausch") obtient toujours 22023.
- Correctif : une seule table de routage, partagée avec T2-a, et un banc qui les croise, avant le branchement par B.dispo.

