-- ============================================================
--  20261213700000 · Z1 HF1 · ligne 11 — « UN CHANGEMENT SE PROPAGE PARTOUT AU MÊME INSTANT », AUSSI ENTRE POSTES.
--
--  MESURÉ (contre-audit Q1, q1-kapitel-1 › #11) : sur un poste, les abonnés sont avertis à l'instant ; entre postes, un
--  changement n'arrivait qu'à la relecture suivante (file : 2 min ; catalogue et Regler : 5 min ; publication : 1 min).
--  Aucun canal temps réel ne portait le Zwilling.
--
--  ① LECTURE du topic Broadcast privé « zwilling » : tout compte connecté. Le message est VIDE ({}) : il dit seulement
--     « relis » ; la relecture passe par les RPC existantes, filtrées par profil (zwilling_fakten_lesen, …). Policy
--     NEUVE, à côté de celles d'EXT-04 (les policies s'additionnent) : realtime_thema_lesbar n'est pas réécrite.
--  ② ÉCRITURE : aucune policy. Seul le serveur émet, par ③.
--  ③ ÉMETTEUR SERVEUR — après chaque instruction qui écrit une table du Zwilling (file, catalogue, Soll, Fristen,
--     titulaires, remplacements) : realtime.send('{}', 'geaendert', 'zwilling', true), une fois par instruction.
--     Son échec n'empêche jamais l'écriture.
--
--  Le client n'écoute que sous la clé zwilling:ein_zustand_1213 (src/modules/zwillingZustand/echtzeit.js) ; les
--  minuteries restent le filet. Aucune donnée de personne, aucun montant ne passe par le signal.
--  Rejouable : create or replace, drop … if exists. Sans schéma realtime (PGlite), ① ne pose rien et ③ se tait ;
--  une table absente est sautée.
--  ROLLBACK :
--    drop policy if exists zwilling_echtzeit_lesen on realtime.messages;
--    pour chaque table t de la liste : drop trigger if exists trg_99_zwilling_echtzeit on public.<t>;
--    drop function if exists public.zwilling_echtzeit_melden();
-- ============================================================

do $$
begin
  if to_regclass('realtime.messages') is null then return; end if;
  execute 'drop policy if exists zwilling_echtzeit_lesen on realtime.messages';
  execute $p$create policy zwilling_echtzeit_lesen on realtime.messages for select to authenticated
    using (extension = 'broadcast' and (select realtime.topic()) = 'zwilling' and auth.uid() is not null)$p$;
end $$;

create or replace function public.zwilling_echtzeit_melden()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if to_regprocedure('realtime.send(jsonb,text,text,boolean)') is null then return null; end if;
  begin
    execute 'select realtime.send($1, $2, $3, true)' using '{}'::jsonb, 'geaendert', 'zwilling';
  exception when others then
    null;   -- le signal est un confort : l'écriture passe toujours
  end;
  return null;
end;
$$;
revoke all on function public.zwilling_echtzeit_melden() from public, anon, authenticated;
comment on function public.zwilling_echtzeit_melden() is
  'Z1 HF1 ligne 11 : apres une ecriture des tables du Zwilling -> realtime.send({}, geaendert, zwilling, prive). Sans contenu, sans effet sur l ecriture.';

do $$
declare
  t text;
begin
  foreach t in array array['zwilling_fakten', 'zwilling_katalog', 'zwilling_regler_soll', 'zwilling_soll', 'zwilling_frist',
                           'zwilling_profil_traeger', 'zwilling_vertretung'] loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop trigger if exists trg_99_zwilling_echtzeit on public.%I', t);
    execute format('create trigger trg_99_zwilling_echtzeit after insert or update or delete on public.%I '
                   'for each statement execute function public.zwilling_echtzeit_melden()', t);
  end loop;
end $$;
