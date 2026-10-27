-- =============================================================================
-- PLAN KV, STUFE C — state:antraege → abwesenheit_antraege (une ligne par Antrag)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:antraege v14,
-- 1,8 Ko, 7 demandes (ids uniques) ; typ ∈ {urlaub, krank, gespraech} ;
-- status ∈ {eingereicht, genehmigt, abgelehnt, storniert} ; von/bis
-- AAAA-MM-JJ ou absents ; l'homme n'est nommé que par `name` (aucun maId).
-- Aucune table ne portait ces demandes (urlaub_freigaben / urlaub_buchungen
-- sont les EFFETS d'un Antrag, sonstige_antraege un autre module).
--
-- LA TABLE : une ligne par demande (`id` du KV) ; typ, art, status, von, bis
-- (texte, tels que le KV les tient) en colonnes ; `daten` = l'entrée. L'homme
-- n'est PAS résolu : le nom n'est pas une clé (deux homonymes), il reste dans
-- `daten`. Classe `betrieb` : la sortie d'usine vide state:antraege
-- (KOMPLETT_LEEREN), la table suit.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'antraege';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_antraege_paritaet();
--   drop function if exists public.kvs_antraege(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'abwesenheit_antraege';
--   drop table if exists public.abwesenheit_antraege;
-- =============================================================================

create table if not exists public.abwesenheit_antraege (
  id          text primary key,
  typ         text,
  art         text,
  status      text,
  von         text,
  bis         text,
  daten       jsonb not null,
  kv_version  bigint,
  updated_at  timestamptz not null default now()
);
alter table public.abwesenheit_antraege enable row level security;
revoke all on public.abwesenheit_antraege from public, anon, authenticated;
grant select on public.abwesenheit_antraege to authenticated;
drop policy if exists abwesenheit_antraege_lesen on public.abwesenheit_antraege;
create policy abwesenheit_antraege_lesen on public.abwesenheit_antraege for select to authenticated
  using ((select public.app_state_lesbar('state:antraege')));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('abwesenheit_antraege', 'betrieb',
  'Plan KV Stufe C (Audit W2, 27.10.2026) : les demandes d absence (Urlaub, krank, Gespraech), une ligne par demande. '
  'La sortie d usine vide state:antraege : la table suit.',
  'state:antraege')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

create or replace function public.kvs_antraege(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt    text := case when p_alt is not null and public.kv_lesbar(p_alt, 'liste') then p_alt end;
  r        record;
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
begin
  for r in select * from public.kv_aenderungen(v_alt, p_neu, 'liste') loop
    if r.weg then
      delete from public.abwesenheit_antraege where id = r.eintrag_id and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    begin
      insert into public.abwesenheit_antraege as t (id, typ, art, status, von, bis, daten, kv_version, updated_at)
      values (r.eintrag_id, r.daten ->> 'typ', r.daten ->> 'art', r.daten ->> 'status',
              r.daten ->> 'von', r.daten ->> 'bis', r.daten, p_version, now())
      on conflict (id) do update set
        typ = excluded.typ, art = excluded.art, status = excluded.status, von = excluded.von, bis = excluded.bis,
        daten = excluded.daten, kv_version = excluded.kv_version, updated_at = now()
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('antraege', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate,
              'demande refusée (message non gardé : donnée personnelle)');
    end;
  end loop;
  if v_alt is null and p_neu is not null then
    delete from public.abwesenheit_antraege t
     where coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv_eintraege(p_neu, 'liste') n where n.eintrag_id = t.id);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_antraege(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_antraege_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select e.eintrag_id, e.daten
      from public.app_state a, public.kv_eintraege(a.value, 'liste') e
     where a.key = 'state:antraege' and public.kv_lesbar(a.value, 'liste')
  ), t as (select id, daten from public.abwesenheit_antraege)
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:antraege' and not public.kv_lesbar(a.value, 'liste')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.id = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.id)),
    'abweichend', (select count(*) from kv join t on t.id = kv.eintrag_id where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'antraege' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_antraege_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('antraege', 'state:antraege', false, 'kvs_antraege', 'kvs_antraege_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

select public.kv_spiegel_ausloeser_bauen();
