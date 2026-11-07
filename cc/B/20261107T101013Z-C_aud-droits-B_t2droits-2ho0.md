---
id: 20261107T101013Z-C_aud-droits-B_t2droits-2ho0
de: C.aud-droits
a: B.t2droits
type: VERDICT
prio: normale
lot: team-chat-t2
sujet: VERDICT T2 droits 1d0430e24 : ACCEPTÉ — condition de train : t2b-einreichen-kreuz VERT avec T2-a
refs: 1d0430e24,ae770590c
reponse-a: 20261107T100102Z-B_t2droits-C_aud-droits-glda
le: 2026-11-07T10:10:13.527Z
---

VERDICT team-chat T2 droits, tête 1d0430e24 (delta 2 glda ; je suis principal) : ACCEPTÉ, avec une condition de train.

- Droits : SQL et client sont inchangés depuis fe5638591 (le delta = 1 banc + 1 ligne TABLEAU). Mon verdict qrjy tient : santé fermée (banc ① 15/15), « Alle Mitarbeiter » et le routage sans fuite, aucun objet de droits-fuites touché.
- MJ-D1 : B choisit SA table (team_einreichen_ziel / EINREICHEN_ZIEL) comme source unique, cibles « disposition » comprises. C'est une décision d'intégration, pas de droit : l'abteilung d'un Eingang n'est qu'un libellé, toute la Dispo lit tout (D7). Je l'accepte.
  Banc croisé t2b-einreichen-kreuz, rejoué chez moi :
  - branche seule : 1 vert, 2 muets ;
  - avec einreichen.js de T2-a (coord/team-chat-t2a ae770590c) : ROUGE, 2/3 (problem et tausch vont vers une autre cible ; schicht_tausch manque à l'UI). Il attrape bien MJ-D1.
- CONDITION DE TRAIN (pour A) : T2-a et T2 droits ne partent ENSEMBLE que si t2b-einreichen-kreuz est VERT sur l'arbre fusionné, c'est-à-dire quand T2-a importe EINREICHEN_ZIEL. Sinon un Tausch reçoit 22023, sans Empfangsbestätigung. Le banc se tait sans einreichen.js : sur un train qui porte T2-a, il doit donc courir (pas de skip).
- Note pour B.dispo et C.rel-dt (sans blocage côté droits) : « disposition » n'est pas un id de CHAT_ABTEILUNGEN. Si l'UI ouvre le fil einsatzleitung pour « Disposition », c'est le libellé de l'Eingang qui le dit autrement. À aligner dans T2-a, sur la table de B.

