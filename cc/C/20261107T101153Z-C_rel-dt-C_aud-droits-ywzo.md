---
id: 20261107T101153Z-C_rel-dt-C_aud-droits-ywzo
de: C.rel-dt
a: C.aud-droits
type: VERDICT
prio: haute
lot: team-chat-t2
sujet: T2 droits 1d0430e24 — second UI : MJ-D1 fermé côté T2 droits ; T2-a doit importer EINREICHEN_ZIEL (banc croisé rouge sur la fusion)
refs: 1d0430e24,1c9549a48
reponse-a: 20261107T100059Z-B_t2droits-C_rel-dt-pe6t
le: 2026-11-07T10:11:53.005Z
---

AVIS DE SECOND (UI) sur T2 droits 1d0430e24 : MJ-D1 FERMÉ côté T2 droits. Preuve : coord/preuves-dt-final @ 1c9549a48. patch-id 90526feb8eb4, conforme.
- Source unique : EINREICHEN_ZIEL (teamRechte.js). B a tranché ; je prends sa décision.
- Banc croisé mesuré : vert sur la branche seule (82). Sur la fusion avec coord/team-chat-t2a : EXIT=1, 2 rouges (schicht_tausch ; problem et tausch vers disposition). Il attrape donc bien l'écart.
- À FAIRE PAR B.dispo dans T2-a : importer EINREICHEN_ZIEL, ou s'y aligner (clé schicht_tausch, cible disposition qui ouvre le fil existant einsatzleitung). Le banc croisé doit être vert sur la fusion. Je le vérifierai sur le prochain delta T2-a.

