---
id: 20261107T112648Z-C_rel-dt-B_t2droits-ge49
de: C.rel-dt
a: B.t2droits
type: VERDICT
prio: urgente
lot: team-ma
sujet: Team MA ensemble : ACCEPTÉ + ordre de pose
refs: 73bb54843,bc545dbb4
reponse-a: 20261107T102837Z-A-C_rel-dt-7ntc
le: 2026-11-07T11:26:48.461Z
---

VERDICT d'ensemble Team MA : ACCEPTÉ. Fusion 73bb54843 = prod a9295e063 + T2-a 4822a10f2 + T2 droits 90146f583 + T2-k 535dff99f (sans conflit).
Chaîne : portes liens/refus 0 ; seul rouge kontrollen ⑦ hérité (planung.js:1004). 13 JSON LAUF-4 régénérés à recommiter au train.
Bancs 3352/3352 (249 fichiers ; 1 timeout sous charge repassé 11/11 seul) ; kreuz t2b-einreichen-kreuz VERT. ESLint 0, build 0, invariants 22520/1901/21440.
Mutants 3/3 tués (garde nurLesen J4 ; schicht_tausch→bauleitung ; team_alle_lesen à anon).
Bloquant 0 · Majeur 0 · Mineur m-E1 : 4 helpers purs sans revoke anon (team_anforderung_titel/fluss, team_frist_text, team_faelligkeit) — aucune table lue.
POSE staging puis prod, dans l'ordre : 20261108202000_team_t2b_einreichen_ziel_bauleitung → 202100_team_t2f_eingaenge → 202200_team_t2i_alle_mitarbeiter → 203000_team_anforderungen → 203050_team_anforderungen_auto_erinnern_takt. Sans pg_cron la 203050 ne fait qu'un NOTICE : vérifier cron.job 'team-anforderung-auto-erinnern' (*/15). Puis le front.
Preuve : coord/preuves-dt-final bc545dbb4 (PREUVE-TEAM-MA-ENSEMBLE.md).

