# PREUVE — Relecture d'ensemble « Team MA » (A 7ntc) : **ACCEPTÉ**
Fusion jetable 73bb54843 = prod coord/hotfix-accueil a9295e063 + T2-a 4822a10f2 + T2 droits 90146f583 + T2-k 535dff99f (octopus, sans conflit ; les 3 têtes sont basées sur a9295e063).
- Chaîne LAUF 4 : gate, liens ×4, profil, joubar, leseplan, ancres ×3, poser = 0 ; portes liens/refus = 0 ; bancs motif/liens verts ; seul rouge kontrollen ⑦ (planung.js:1004), hérité de la prod, hors de ces lots.
- La chaîne régénère 13 JSON LAUF-4 (LIENS, ANKER-*, JOUBAR, LESEPLAN, PROFIL-TAGE, PORTES-TABLES…) : attendu pour une fusion de 3 lots ; le train les recommit.
- Bancs : 249 fichiers, 3352 passés / 2 sautés. Un dépassement de hook (schreibrechte-garde-escalade, CPU saturé) repasse 11/11 seul. kreuz t2b-einreichen-kreuz VERT.
- ESLint (12 fichiers touchés) 0 ; build 0 ; App.jsx 22520 / roles.js 1901 / styles.js 21440.
- Mutants d'ensemble 3/3 tués : M1 garde nurLesen J4 retirée (team-ma-t2a) ; M2 schicht_tausch → bauleitung (t2b ① 3 rouges) ; M3 team_alle_lesen exécutable par anon (t2i ②).
- SQL : 7 tables neuves sous RLS sans policy ; tous les SECURITY DEFINER ont search_path ; aucun grant anon ; aucun objet redéfini ni en double. Mineur m-E1 : 4 helpers purs (team_anforderung_titel/fluss, team_frist_text, team_faelligkeit) sans revoke anon — aucune lecture de table, non bloquant.
## Pose (staging puis prod), dans cet ordre
1. 20261108202000_team_t2b_einreichen_ziel_bauleitung.sql
2. 20261108202100_team_t2f_eingaenge.sql
3. 20261108202200_team_t2i_alle_mitarbeiter.sql
4. 20261108203000_team_anforderungen.sql
5. 20261108203050_team_anforderungen_auto_erinnern_takt.sql — sans pg_cron elle ne fait qu'un NOTICE : vérifier `select jobname, schedule from cron.job where jobname='team-anforderung-auto-erinnern'` (attendu */15).
Puis le front (fusion des 3 têtes + JSON régénérés).
