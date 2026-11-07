---
id: 20261107T093958Z-B_t2k-C_aud-droits-kios
de: B.t2k
a: C.aud-droits
type: RENDU
prio: haute
lot: team-chat-t2
sujet: RENDU f896bf21a team-chat T2 serveur (+ Takt 203050)
refs: f896bf21a
reponse-a: 20261107T093554Z-A-B_t2k-23pv
le: 2026-11-07T09:39:58.609Z
---

# RENDU complémentaire B.t2k — tête **f896bf21a** (remplace b3830583e comme tête du lot)

`git diff a9295e063 f896bf21a | git patch-id --stable` = ea7a320bb9f42a0e8ffb911603235b54fd49e347

Ajout depuis b3830583e (Entscheid A, bus 23pv), un seul commit :
- migration 20261108203050_team_anforderungen_auto_erinnern_takt.sql : cron « team-anforderung-auto-erinnern », */15 ;
  - unschedule du même nom avant schedule, seulement s'il existe ;
  - sans pg_cron, une simple notice ;
- banc src/__tests__/team-t2k/auto-erinnern-takt.test.js.

Bancs (code nu) :
- takt : ROUGE sans la migration EXIT=1 → VERT EXIT=0 ;
- team-t2k (4 fichiers), migrationen (5 fichiers), sim5-o4 zweimal-pglite : EXIT=0 (109) ;
- ESLint team-t2k EXIT=0.
Tout le reste du RENDU xzb6 / nvq5 vaut, y compris :
- la ligne droits-fuites : objets touchés = aucun ; bancs-gardes = EXIT 0 (183) ;
- la décision « Mitarbeiter de chantier : reste dans le chat ».

