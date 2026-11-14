-- ============================================================
--  L5 · LECTURE SEULE — LE CRON « team-anforderung-auto-erinnern » (*/15)
--  Couloir RAPPELS, pour M4. Lancée par M4 (prod, puis staging) ; je ne lis
--  jamais la prod moi-même.
--
--  CONTRAT DE CE FICHIER : rien que des SELECT. Aucun INSERT, UPDATE, DELETE,
--  aucun DDL, aucun cron.schedule / cron.unschedule, aucun appel à
--  team_anforderung_auto_erinnern() (l'appeler ÉCRIRAIT : la fonction pose
--  auto_vor_am / auto_nach_am et envoie les cloches).
--  AUCUN NOM DE PERSONNE N'EST LU : des comptes et des identifiants, jamais
--  profiles.email ni un nom. C'est voulu — la question est « le cron tourne-
--  t-il et mord-il ? », pas « qui a été prévenu ».
--
--  Ce qu'on veut savoir, dans cet ordre :
--   ① le job existe-t-il, à quel rythme, et est-il actif ;
--   ② a-t-il tourné, et ses derniers passages ont-ils réussi ;
--   ③ a-t-il MORDU (des lignes marquées), ou tourne-t-il à vide ;
--   ④ reste-t-il des cas que le cron aurait dû prévenir et n'a pas prévenus —
--     c'est la seule mesure qui prouve un défaut, et non une impression.
-- ============================================================

-- ① LE JOB. Sans pg_cron, la première requête rend 0 ligne : c'est la réponse
--    (« l'extension n'est pas là »), pas une erreur.
select extname, extversion from pg_catalog.pg_extension where extname = 'pg_cron';

select jobid, jobname, schedule, active, username, database
  from cron.job
 where jobname = 'team-anforderung-auto-erinnern';

-- ② LES 20 DERNIERS PASSAGES. `status` doit être 'succeeded' ;
--    `return_message` porte l'erreur quand il y en a une.
--    FAUTE CORRIGÉE le 14.11.2026 (constat de M4 / CTRL, 12:13Z) : ma première
--    version filtrait `cron.job_run_details` sur `jobname`. CETTE TABLE N'A PAS
--    DE COLONNE `jobname` — seule `cron.job` en a une. La requête aurait levé
--    « column "jobname" does not exist » au lieu de rendre une mesure. Le
--    filtre passe donc par `jobid`, lu dans `cron.job` par son nom. Si le job
--    n'existe pas, le sous-select rend 0 ligne et la requête rend 0 ligne :
--    c'est la réponse, pas une erreur.
select start_time, end_time, status, return_message
  from cron.job_run_details
 where jobid in (select jobid from cron.job where jobname = 'team-anforderung-auto-erinnern')
 order by start_time desc
 limit 20;

--    Et le résumé des 7 derniers jours : combien de passages par état.
select status, count(*) as passages, min(start_time) as premier, max(start_time) as dernier
  from cron.job_run_details
 where jobid in (select jobid from cron.job where jobname = 'team-anforderung-auto-erinnern')
   and start_time > now() - interval '7 days'
 group by status
 order by passages desc;

-- ③ A-T-IL MORDU ? Les deux marques que la fonction pose, par jour.
select date_trunc('day', auto_vor_am)  as tag, 'auto_vor_frist'  as marke, count(*) as zeilen
  from public.team_anforderung_empfaenger
 where auto_vor_am > now() - interval '30 days'
 group by 1, 2
union all
select date_trunc('day', auto_nach_am) as tag, 'auto_nach_frist' as marke, count(*) as zeilen
  from public.team_anforderung_empfaenger
 where auto_nach_am > now() - interval '30 days'
 group by 1, 2
 order by tag desc, marke;

--    Le journal dit la même chose d'un autre côté (profil null = le serveur).
select aktion, count(*) as zeilen, max(am) as dernier
  from public.team_anforderung_verlauf
 where aktion in ('auto_vor_frist', 'auto_nach_frist')
   and am > now() - interval '30 days'
 group by aktion
 order by aktion;

-- ④ CE QUI AURAIT DÛ PARTIR ET N'EST PAS PARTI. C'est la mesure du défaut.
--    Mêmes conditions que la fonction (20261108203000, lignes 493-530),
--    moins l'écriture. `public.team_ma_konto(profil)` est la même garde.
--    « nach » : la frist est passée, la ligne est encore offen, et aucune
--    marque après la frist. Avec un cron à */15, une ligne de plus de
--    30 minutes dans cet état est une ligne que le cron n'a pas prise.
select count(*) as nach_frist_nicht_erinnert,
       min(a.frist) as aelteste_frist,
       count(*) filter (where a.frist < now() - interval '30 minutes') as davon_ueber_30_min
  from public.team_anforderung_empfaenger e
  join public.team_anforderung a on a.id = e.anforderung_id
 where a.zurueckgezogen_am is null
   and e.status = 'offen'
   and e.auto_nach_am is null
   and a.frist <= now()
   and public.team_ma_konto(e.profil);

--    « vor » : la frist tombe dans moins de 2 h, la ligne est encore offen,
--    et la marque d'avant-frist manque.
select count(*) as vor_frist_nicht_erinnert,
       min(a.frist) as naechste_frist
  from public.team_anforderung_empfaenger e
  join public.team_anforderung a on a.id = e.anforderung_id
 where a.zurueckgezogen_am is null
   and e.status = 'offen'
   and e.auto_vor_am is null
   and a.frist > now()
   and a.frist <= now() + interval '2 hours'
   and public.team_ma_konto(e.profil);

--    Et le détail des 20 plus anciennes, SANS personne : l'identifiant de la
--    demande, son type, sa frist. De quoi ouvrir le dossier, pas de quoi
--    nommer quelqu'un.
select a.id, a.typ, a.frist, count(*) as offene_empfaenger
  from public.team_anforderung_empfaenger e
  join public.team_anforderung a on a.id = e.anforderung_id
 where a.zurueckgezogen_am is null
   and e.status = 'offen'
   and e.auto_nach_am is null
   and a.frist <= now()
   and public.team_ma_konto(e.profil)
 group by a.id, a.typ, a.frist
 order by a.frist
 limit 20;

-- ⑤ LA FONCTION EST-ELLE CELLE QU'ON CROIT ? (empreinte, pas le corps)
select p.proname,
       md5(pg_get_functiondef(p.oid)) as empreinte,
       p.prosecdef as security_definer
  from pg_catalog.pg_proc p
  join pg_catalog.pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public'
   and p.proname in ('team_anforderung_auto_erinnern', 'team_ma_konto')
 order by p.proname;
