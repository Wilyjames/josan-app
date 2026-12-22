-- =============================================================================
-- C2-KONZEPT-RECHTE P1 (22.12.2026) — concept V2 §16.5, §10.2 : LES DROITS PAR CHANTIER SE POSENT À LA MAIN, DANS L'APP.
-- Clé serveur read_from["concept:v2_baustelle_rechte_1222"] ; seul « an » allume. AUS : v2_sichtbare_baustellen_1220 rend
-- exactement ce qu'elle rendait (20261220710000), les deux RPC neuves refusent (55000).
-- =============================================================================
-- DÉJÀ LÀ (20261220710000, posée en prod le 20.12, jamais commise dans supabase/) : la table v2_baustelle_sicht_1220 (compte,
--   nom de chantier) et la fonction v2_sichtbare_baustellen_1220. Un compte SANS ligne voit tout, comme aujourd'hui.
-- MANQUAIT : aucun geste dans l'app pour poser ou retirer une ligne ; et rien n'empêchait d'enfermer dehors la direction.
--
-- CE QUE FAIT CE FICHIER
--  ① la table, si elle manque (même forme) ; sa classe au catalogue. AUCUNE ligne de droit n'est écrite : départ = aujourd'hui.
--  ② v2_baustelle_rechte_lesen_1222()  : rechte.write ; les comptes restreints et les comptes qui ne peuvent pas l'être.
--  ③ v2_baustelle_rechte_setzen_1222(compte, noms) : rechte.write. noms = null → la restriction est levée ; sinon la liste
--     entière est remplacée. REFUS : son propre compte, un compte de direction (rechte.write ou sonder.vollzugriff), une liste
--     vide (elle cacherait tout). Trace au Verlauf : le compte et le NOMBRE de chantiers, jamais leurs noms.
--  ④ v2_sichtbare_baustellen_1220 : sous la clé, un compte de direction n'est JAMAIS restreint, même si une ligne traîne.
-- Aucun nom de salarié, aucun montant. Idempotente. INVERSE : supabase/rollback/20261222150000_rechte_je_baustelle_1222_inverse.sql
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.v2_baustelle_sicht_1220 (
  user_id     uuid        not null,
  baustelle   text        not null check (baustelle = btrim(baustelle) and length(baustelle) <= 200),
  angelegt_am timestamptz not null default now(),
  primary key (user_id, baustelle)
);
alter table public.v2_baustelle_sicht_1220 enable row level security;
alter table public.v2_baustelle_sicht_1220 force row level security;
revoke all on public.v2_baustelle_sicht_1220 from public, anon;
grant select, insert, update, delete on public.v2_baustelle_sicht_1220 to authenticated;
drop policy if exists v2_baustelle_sicht_1220_lesen on public.v2_baustelle_sicht_1220;
create policy v2_baustelle_sicht_1220_lesen on public.v2_baustelle_sicht_1220
  for select to authenticated using (user_id = auth.uid() or public.hat_recht('rechte.write'));
drop policy if exists v2_baustelle_sicht_1220_schreiben on public.v2_baustelle_sicht_1220;
create policy v2_baustelle_sicht_1220_schreiben on public.v2_baustelle_sicht_1220
  for all to authenticated using (public.hat_recht('rechte.write')) with check (public.hat_recht('rechte.write'));

-- un compte désactivé ne lit ni n'écrit rien (20261111424000 ; en prod, la policy est déjà là)
drop policy if exists konto_gueltig_sperre on public.v2_baustelle_sicht_1220;
create policy konto_gueltig_sperre on public.v2_baustelle_sicht_1220 as restrictive for all to authenticated
  using ((select public.konto_gueltig())) with check ((select public.konto_gueltig()));

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('v2_baustelle_sicht_1220', 'referenz', 'Konzept V2 §16.5 : welche Baustellen ein Konto sieht, von der Leitung gesetzt. Referenz der Rechte, wie rechte_je_konto.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

-- ② ---------------------------------------------------------------------------
create or replace function public.v2_baustelle_rechte_an_1222()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'concept:v2_baustelle_rechte_1222' from public.app_config c where c.key = 'read_from'), '') = 'an'
$$;
revoke all on function public.v2_baustelle_rechte_an_1222() from public, anon, authenticated;

-- un compte de direction voit toujours tout : personne ne peut fermer la porte à celui qui la rouvre
create or replace function public.v2_baustelle_immer_offen_1222(p_konto uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(public.hat_recht_fuer(p_konto, 'rechte.write'), false) or coalesce(public.hat_recht_fuer(p_konto, 'sonder.vollzugriff'), false)
$$;
revoke all on function public.v2_baustelle_immer_offen_1222(uuid) from public, anon, authenticated;

create or replace function public.v2_baustelle_rechte_lesen_1222()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.hat_recht('rechte.write') then
    raise exception 'Rechte je Baustelle sieht nur, wer das Recht „Rechte ändern“ hat.' using errcode = '42501';
  end if;
  if not public.v2_baustelle_rechte_an_1222() then
    raise exception 'Rechte je Baustelle sind ausgeschaltet.' using errcode = '55000';
  end if;
  return jsonb_build_object(
    'konten', coalesce((select jsonb_agg(jsonb_build_object('konto', x.user_id, 'baustellen', x.b, 'seit', x.seit) order by x.user_id)
                          from (select s.user_id, coalesce(jsonb_agg(s.baustelle order by s.baustelle) filter (where s.baustelle <> ''), '[]'::jsonb) b, min(s.angelegt_am) seit
                                  from public.v2_baustelle_sicht_1220 s group by s.user_id) x), '[]'::jsonb),
    'immer_offen', coalesce((select jsonb_agg(p.id order by p.id) from public.profiles p where public.v2_baustelle_immer_offen_1222(p.id)), '[]'::jsonb));
end;
$$;
revoke all on function public.v2_baustelle_rechte_lesen_1222() from public, anon;
grant execute on function public.v2_baustelle_rechte_lesen_1222() to authenticated;

-- ③ ---------------------------------------------------------------------------
create or replace function public.v2_baustelle_rechte_setzen_1222(p_konto uuid, p_baustellen text[])
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_liste text[];
  v_vorher int;
begin
  if auth.uid() is null or not public.hat_recht('rechte.write') then
    raise exception 'Rechte ändern darf nur, wer das Recht „Rechte ändern“ hat.' using errcode = '42501';
  end if;
  if not public.v2_baustelle_rechte_an_1222() then
    raise exception 'Rechte je Baustelle sind ausgeschaltet.' using errcode = '55000';
  end if;
  if p_konto is null or not exists (select 1 from public.profiles p where p.id = p_konto) then
    raise exception 'Unbekanntes Konto.' using errcode = '22023';
  end if;
  if p_baustellen is not null then
    if p_konto = auth.uid() then
      raise exception 'Das eigene Konto lässt sich nicht einschränken.' using errcode = '42501';
    end if;
    if public.v2_baustelle_immer_offen_1222(p_konto) then
      raise exception 'Dieses Konto gehört zur Leitung und sieht immer alle Baustellen.' using errcode = '22023';
    end if;
    select array_agg(distinct btrim(b)) into v_liste from unnest(p_baustellen) b where btrim(coalesce(b, '')) <> '';
    if v_liste is null then
      raise exception 'Mindestens eine Baustelle wählen.' using errcode = '22023';
    end if;
    if cardinality(v_liste) > 1000 or exists (select 1 from unnest(v_liste) b where length(b) > 200) then
      raise exception 'Liste ungültig (höchstens 1000 Baustellen, je 200 Zeichen).' using errcode = '22023';
    end if;
  end if;
  perform pg_advisory_xact_lock(hashtext('v2_baustelle_rechte:' || p_konto::text));   -- deux gestes en même temps : l'un après l'autre
  select count(*) into v_vorher from public.v2_baustelle_sicht_1220 s where s.user_id = p_konto;
  if p_baustellen is null then
    delete from public.v2_baustelle_sicht_1220 s where s.user_id = p_konto;
  else
    delete from public.v2_baustelle_sicht_1220 s where s.user_id = p_konto and not (s.baustelle = any (v_liste));
    insert into public.v2_baustelle_sicht_1220 (user_id, baustelle) select p_konto, b from unnest(v_liste) b on conflict do nothing;
  end if;
  if p_baustellen is not null or v_vorher > 0 then
    perform public.log_event('rechte.geaendert', 'v2_baustelle_sicht', null,
      jsonb_build_object('konto', p_konto, 'eingeschraenkt', p_baustellen is not null, 'anzahl', cardinality(v_liste), 'von', auth.uid()));
  end if;
  return jsonb_build_object('konto', p_konto, 'eingeschraenkt', p_baustellen is not null, 'anzahl', cardinality(v_liste));
end;
$$;
revoke all on function public.v2_baustelle_rechte_setzen_1222(uuid, text[]) from public, anon;
grant execute on function public.v2_baustelle_rechte_setzen_1222(uuid, text[]) to authenticated;

-- ④ --------------------------------------------------------------------------- (le corps de 20261220710000 + une condition)
create or replace function public.v2_sichtbare_baustellen_1220()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case
    when auth.uid() is not null and exists (select 1 from public.v2_baustelle_sicht_1220 s where s.user_id = auth.uid())
      and not (public.v2_baustelle_rechte_an_1222() and public.v2_baustelle_immer_offen_1222(auth.uid()))
      then jsonb_build_object('eingeschraenkt', true, 'baustellen',
        coalesce((select jsonb_agg(s.baustelle order by s.baustelle) from public.v2_baustelle_sicht_1220 s
                  where s.user_id = auth.uid() and s.baustelle <> ''), '[]'::jsonb))
    else jsonb_build_object('eingeschraenkt', false)
  end
$$;
revoke all on function public.v2_sichtbare_baustellen_1220() from public, anon;
grant execute on function public.v2_sichtbare_baustellen_1220() to authenticated;
