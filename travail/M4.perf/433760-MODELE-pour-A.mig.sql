-- =============================================================================
-- MODÈLE, PAS UNE MIGRATION. Écrit par la fenêtre PERF pour A.mig, 14.11 17:0xZ.
-- Le numéro 20261113433760 et le fichier posé appartiennent à A.mig : en-tête,
-- nom, ROLLBACK et ordre sont les siens. Ce corps n'a JAMAIS été posé nulle part.
-- PREUVE : joué dans PGlite avec toute la chaîne de migrations, il rend le banc
-- src/__tests__/perf-h10-1114/h10-kv-familien-befunde-pglite.test.js VERT 11/11
-- (m4/t42-h10-1114@9489bf2f14) ; retiré, le banc est ROUGE 11/11.
-- CONTRE-ÉPREUVE MESURÉE : une ligne art='kv_familie' posée dans
-- archiv.aufbewahrung_register est basculée à vorhanden=false par
-- aufbewahrung_inventar() (son ④ marque absent tout ce que SON passage n'a pas vu,
-- et le cron 'aufbewahrung-inventar' tourne le 3 du mois). D'où la table à part,
-- comme 150320 s'est donné speicher_befunde.
-- 0 DELETE, 0 TRUNCATE, 0 DROP, aucune écriture dans app_state, rien pour anon.
-- =============================================================================
create schema if not exists archiv;
revoke all on schema archiv from public;
do $do$ begin execute 'revoke all on schema archiv from anon, authenticated';
exception when undefined_object then null; end $do$;

create table if not exists archiv.kv_familien_befunde (
  familie          text primary key,
  cles             bigint not null default 0,
  octets           bigint not null default 0,
  plus_ancienne    timestamptz,
  plus_recente     timestamptz,
  regel            text not null default 'keine',
  erstmals_gesehen timestamptz not null default now(),
  zuletzt_gesehen  timestamptz not null default now(),
  vorhanden        boolean not null default true,
  entscheidung     text not null default 'offen'
                   check (entscheidung in ('offen', 'behalten', 'loeschen_freigegeben')),
  notiz            text
);
alter table archiv.kv_familien_befunde enable row level security;
revoke all on archiv.kv_familien_befunde from public;
do $do$ begin execute 'revoke all on archiv.kv_familien_befunde from anon, authenticated';
exception when undefined_object then null; end $do$;
comment on table archiv.kv_familien_befunde is
  'H10 : familles de clés app_state. Aucune suppression. entscheidung est posée à la main, jamais par l''inventaire.';

create or replace function public.kv_familien_befund_markieren(p_anwenden boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_jetzt timestamptz := now();
  r record; v_gesehen text[] := '{}'; v_n int := 0; v_octets bigint := 0;
begin
  for r in
    select split_part(key, ':', 1) || ':' || split_part(split_part(key, ':', 2), '_', 1) as familie,
           count(*)::bigint as cles, sum(octet_length(value))::bigint as octets,
           min(updated_at) as plus_ancienne, max(updated_at) as plus_recente
      from public.app_state group by 1
  loop
    v_n := v_n + 1; v_octets := v_octets + coalesce(r.octets, 0);
    v_gesehen := v_gesehen || r.familie::text;
    if p_anwenden then
      insert into archiv.kv_familien_befunde as a
        (familie, cles, octets, plus_ancienne, plus_recente, regel, zuletzt_gesehen, vorhanden)
      values (r.familie, r.cles, coalesce(r.octets, 0), r.plus_ancienne, r.plus_recente,
              case when r.familie like 'state:eventlog%' then 'kv_tage_archiv' else 'keine' end,
              v_jetzt, true)
      on conflict (familie) do update set
        cles = excluded.cles, octets = excluded.octets,
        plus_ancienne = excluded.plus_ancienne, plus_recente = excluded.plus_recente,
        regel = excluded.regel, zuletzt_gesehen = excluded.zuletzt_gesehen, vorhanden = true;
      -- entscheidung, notiz, erstmals_gesehen : jamais touchées.
    end if;
  end loop;
  if p_anwenden then
    update archiv.kv_familien_befunde set vorhanden = false, zuletzt_gesehen = zuletzt_gesehen
     where vorhanden and not (familie = any (v_gesehen));
  end if;
  return jsonb_build_object('familien', v_n, 'octets', v_octets, 'angewendet', p_anwenden);
end $$;
revoke all on function public.kv_familien_befund_markieren(boolean) from public;
do $do$ begin execute 'revoke all on function public.kv_familien_befund_markieren(boolean) from anon, authenticated';
exception when undefined_object then null; end $do$;
grant execute on function public.kv_familien_befund_markieren(boolean) to service_role;
