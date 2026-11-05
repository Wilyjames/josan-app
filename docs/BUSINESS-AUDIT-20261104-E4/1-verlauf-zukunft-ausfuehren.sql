-- =============================================================================
-- LOT E4 · 1 · NEU-SRV-01 · AUSFÜHREN — archiver (jamais supprimer) les lignes du Verlauf datées dans le futur
-- =============================================================================
-- APRÈS la migration 20261105030100 (sinon la reprise du KV pourrait en recréer).
-- Fait, dans UNE transaction :
--  ① garde : chaque ligne quelle_key = 'verlauf' avec am > now() + 5 min doit venir
--     d'un compte de campagne (@josan-test.invalid, cf. trocken) — sinon exception,
--     rien n'est écrit (prod : 0 ligne → « nichts zu tun », rien n'est écrit) ;
--     plus de 2000 lignes → refus ;
--  ② sauvegarde de chaque ligne entière : public.audit_e4_verlauf_zukunft (sans droit client) ;
--  ③ archivage : quelle_key 'verlauf' → 'verlauf_zukunft_archiv'. La ligne RESTE dans
--     event_log (même id, même am, même payload, même idempotenz_key : la reprise du KV
--     ne la recrée pas) ; aucun lecteur du Verlauf ne la montre plus (ils lisent
--     quelle_key = 'verlauf') ;
--  ④ trace : verlauf_schreiben (verlauf_zukunft_archiviert, idempotent) ;
--  ⑤ contrôle : 0 ligne 'verlauf' au-delà de now() + 5 min.
-- Rejouable : un second passage ne trouve plus rien (garde ① → « nichts zu tun »).
-- Retour : 1-verlauf-zukunft-rollback.sql
-- =============================================================================
begin;
do $$
declare
  v_n     int;
  v_fremd int;
  v_bis   timestamptz := now() + interval '5 minutes';
begin
  create temporary table e4_zukunft on commit drop as
  select l.id, l.am,
         case when l.akteur is not null
              then exists (select 1 from public.profiles p where p.id = l.akteur and p.email like '%@josan-test.invalid')
              else coalesce(l.akteur_name, '') like '%@josan-test.invalid'
                or exists (select 1 from public.profiles p where p.email like '%@josan-test.invalid'
                             and (p.email = l.akteur_name or p.name = l.akteur_name))
                or exists (select 1 from public.mitarbeiter m join public.profiles p on p.mitarbeiter_uuid = m.id
                            where m.name = l.akteur_name and p.email like '%@josan-test.invalid') end as kampagne
    from public.event_log l
   where l.quelle_key = 'verlauf' and l.am > v_bis;
  select count(*), count(*) filter (where not kampagne) into v_n, v_fremd from e4_zukunft;
  -- ①
  if v_fremd > 0 then
    raise exception 'E4-1 : % Zeile(n) in der Zukunft stammen NICHT von Kampagnen-Konten — nichts geändert (Prod ? Entscheid nötig)', v_fremd;
  end if;
  if v_n > 2000 then
    raise exception 'E4-1 : % Zeilen — mehr als erwartet (302), nichts geändert', v_n;
  end if;
  if v_n = 0 then
    raise notice 'E4-1 : keine Zeile in der Zukunft — nichts zu tun';
    return;
  end if;
  -- ②
  create table if not exists public.audit_e4_verlauf_zukunft (
    event_id bigint not null, am timestamptz not null, zeile jsonb not null,
    archiviert_am timestamptz not null default now(), primary key (event_id, am));
  alter table public.audit_e4_verlauf_zukunft enable row level security;
  revoke all on public.audit_e4_verlauf_zukunft from public, anon, authenticated;
  insert into public.audit_e4_verlauf_zukunft (event_id, am, zeile)
  select l.id, l.am, to_jsonb(l) from public.event_log l join e4_zukunft z on z.id = l.id and z.am = l.am
  on conflict (event_id, am) do nothing;
  -- ③
  update public.event_log l set quelle_key = 'verlauf_zukunft_archiv'
    from e4_zukunft z
   where z.id = l.id and z.am = l.am and l.quelle_key = 'verlauf';
  -- ④
  perform public.verlauf_schreiben(
    p_aktion => 'verlauf_zukunft_archiviert', p_domaene => 'system', p_akteur_name => 'Koordination (Audit E4)',
    p_rolle => null, p_ref => 'NEU-SRV-01', p_vorher => v_n::text || ' Zeilen mit am in der Zukunft', p_nachher => 'archiviert (quelle_key verlauf_zukunft_archiv)',
    p_grund => 'NEU-SRV-01 · Lot E4 : Uhr des Bank-Browsers vorgestellt (Kampagnen-Konten) ; Zeilen bleiben in event_log, gesichert in audit_e4_verlauf_zukunft',
    p_datei_ids => null, p_details => jsonb_build_object('zeilen', v_n, 'sicherung', 'public.audit_e4_verlauf_zukunft', 'befund', 'NEU-SRV-01'),
    p_demo => false, p_idempotenz_key => 'audit-e4-1-verlauf-zukunft');
  -- ⑤
  if exists (select 1 from public.event_log where quelle_key = 'verlauf' and am > v_bis) then
    raise exception 'E4-1 : Kontrolle — es bleiben Zeilen in der Zukunft';
  end if;
end $$;
select jsonb_build_object(
  'archiviert', (select count(*) from public.event_log where quelle_key = 'verlauf_zukunft_archiv'),
  'sicherung', to_regclass('public.audit_e4_verlauf_zukunft')::text,
  'verlauf_zukunft', (select count(*) from public.event_log where quelle_key = 'verlauf' and am > now() + interval '5 minutes'));
commit;
