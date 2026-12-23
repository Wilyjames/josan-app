-- =============================================================================
-- 20261223207000 · ZWILLING NEU (Z5-SERVER, compte 4, 23.12.2026) — « FÜR DICH », ET LE DERNIER RÉSULTAT DU DIRECT PAR COMPTE.
--   ① getan : chaque ligne dit `fuer_dich` (l'Ablauf est à l'un de mes profils au catalogue ; clé zwilling:mein_fokus_1208 AN : mon profil actif seul),
--      et `fuer_dich` compte les exécutés pour moi. Les miennes d'abord : la limite de 50 lignes ne les cache pas. Tout le bureau reste compté comme avant.
--   ② zwilling_schirm_ablage : FAELLE et DRAN sont calculés par UN moteur, celui du direct dans l'app ; le serveur ne calcule rien, il garde le dernier
--      résultat complet, par compte, comme planspiel_fassung le fait pour la direction (20261223110000, 120000 ; pas touchée).
--      · chaque compte du bureau ne range et ne lit que LE SIEN ; personne d'autre, pas même la direction ;
--      · la place porte l'état des droits (rôles, matrice, droits par compte, profil actif) : un droit changé, et l'ancien résultat n'est plus lisible ;
--      · tout ou rien (FAELLE et DRAN ensemble), jamais en arrière, l'heure est celle de la LECTURE, 2 Mo au plus.
--   ③ zwilling_schirm_mein_lesen rend en plus `direkt` : { inhalt: { FAELLE, DRAN }, gelesen } ; les deux à null = rien de rangé.
--   Noms et forme : ceux de zwillingNeu/kern/anschluss.js (Z0) : zwilling_neu_berechnet_lesen() → null ou { inhalt, gelesen } ; zwilling_neu_berechnet_ablegen(p_gelesen, p_inhalt).
-- Table neuve : RLS allumée, aucune politique, aucun droit : seules les deux fonctions y touchent.
-- Inverse : supabase/rollback/20261223207000_zwilling_schirm_fuer_dich_inverse.sql
-- =============================================================================
create table if not exists public.zwilling_schirm_ablage (
  konto uuid primary key references public.profiles(id) on delete cascade,
  rechte text not null,
  gelesen_am timestamptz not null,
  inhalt jsonb not null check (jsonb_typeof(inhalt) = 'object')
);
alter table public.zwilling_schirm_ablage enable row level security;
revoke all on table public.zwilling_schirm_ablage from public, anon, authenticated;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('zwilling_schirm_ablage', 'system', 'Zwilling (23.12) : letztes Ergebnis der direkten Rechnung je Konto, nur für dieses Konto lesbar. Zwischenspeicher, entsteht beim Öffnen neu.', null)
on conflict (tabelle) do nothing;

create or replace function public.zwilling_schirm_rechte_stand(p_uid uuid)
returns text language sql stable security definer set search_path = '' as $$
  with r as materialized (select array(select x from unnest(public.rollen_von(p_uid)) x order by 1) l)   -- une fois, pas à chaque ligne de la matrice
  select md5(jsonb_build_array(
    (select jsonb_build_array(p.role, p.rolle, p.drole, p.droles, p.aktiv) from public.profiles p where p.id = p_uid),
    to_jsonb(r.l),
    (select jsonb_agg(jsonb_build_array(rp.rolle, rp.permission) order by rp.rolle::text, rp.permission) from public.role_permissions rp where rp.rolle::text = any (r.l)),
    (select jsonb_agg(jsonb_build_array(k.recht, k.bis) order by k.recht) from public.rechte_je_konto k where k.konto = p_uid and (k.bis is null or k.bis > now())))::text)
    from r;
$$;
revoke all on function public.zwilling_schirm_rechte_stand(uuid) from public, anon, authenticated;
grant execute on function public.zwilling_schirm_rechte_stand(uuid) to service_role;

create or replace function public.zwilling_neu_berechnet_ablegen(p_gelesen timestamptz, p_inhalt jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := public.zwilling_schirm_konto();
  v_am timestamptz := least(p_gelesen, now());
  v_r text := public.zwilling_schirm_rechte_stand(ich);
  v_n int;
begin
  if p_gelesen is null or p_gelesen < now() - interval '1 day' or p_inhalt is null or jsonb_typeof(p_inhalt) <> 'object' or octet_length(p_inhalt::text) > 2097152 then
    raise exception 'Ungültige Angabe' using errcode = '22023';
  end if;
  if (select count(*) from jsonb_object_keys(p_inhalt)) <> 2 or jsonb_typeof(p_inhalt -> 'FAELLE') is distinct from 'object' or jsonb_typeof(p_inhalt -> 'DRAN') is distinct from 'object' then
    raise exception 'FAELLE und DRAN gehören zusammen' using errcode = '22023';
  end if;
  insert into public.zwilling_schirm_ablage as a (konto, rechte, gelesen_am, inhalt) values (ich, v_r, v_am, p_inhalt)
  on conflict (konto) do update set rechte = excluded.rechte, gelesen_am = excluded.gelesen_am, inhalt = excluded.inhalt
   where a.rechte <> excluded.rechte or a.gelesen_am < excluded.gelesen_am;
  get diagnostics v_n = row_count;
  if v_n = 0 then return jsonb_build_object('ok', false, 'grund', 'aelter'); end if;
  return jsonb_build_object('ok', true, 'gelesen', v_am);
end;
$$;
revoke all on function public.zwilling_neu_berechnet_ablegen(timestamptz, jsonb) from public, anon;
grant execute on function public.zwilling_neu_berechnet_ablegen(timestamptz, jsonb) to authenticated, service_role;

create or replace function public.zwilling_neu_berechnet_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := public.zwilling_schirm_konto();
begin
  return (select jsonb_build_object('inhalt', a.inhalt, 'gelesen', a.gelesen_am) from public.zwilling_schirm_ablage a where a.konto = ich and a.rechte = public.zwilling_schirm_rechte_stand(ich));
end;
$$;
revoke all on function public.zwilling_neu_berechnet_lesen() from public, anon;
grant execute on function public.zwilling_neu_berechnet_lesen() to authenticated, service_role;

create or replace function public.zwilling_schirm_getan_heute()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := public.zwilling_schirm_konto();
  v_von timestamptz := ((now() at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin';
  v_meine text[] := public.zwilling_konto_profile(ich);
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  if coalesce((select c.value ->> 'zwilling:mein_fokus_1208' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    v_meine := array(select p.drole from public.profiles p where p.id = ich and p.drole = any (v_meine));
  end if;
  return (
    with r as materialized (select a from public.zwilling_auftraege a
                             where a.ausgefuehrt_am >= v_von and a.status in ('ausgefuehrt', 'rueckgaengig', 'rueckgaengig_laeuft') and not public.zwilling_schirm_lohn(a.ablauf)),
         k as (select x.ablauf, (select jsonb_agg(distinct j.profil) from public.jumeau_katalog_1216 j where j.ablauf_id = x.ablauf and j.profil <> 'jedes') profile from (select distinct (r.a).ablauf from r) x),
         m as (select r.a, k.profile, coalesce(k.profile ?| v_meine, false) mein from r left join k on k.ablauf = (r.a).ablauf),
         h as (select m.*, row_number() over (order by m.mein desc, (m.a).ausgefuehrt_am desc, (m.a).id) nr from m)
    select jsonb_build_object('anzahl', count(*) filter (where (h.a).status = 'ausgefuehrt'), 'rueckgaengig', count(*) filter (where (h.a).status <> 'ausgefuehrt'),
      'fuer_dich', count(*) filter (where (h.a).status = 'ausgefuehrt' and h.mein),
      'zeilen', coalesce(jsonb_agg(public.vernetzung_auftrag_zeile(h.a) || jsonb_build_object('profile', h.profile, 'fuer_dich', h.mein) order by h.nr) filter (where h.nr <= 50), '[]'::jsonb)) from h);
end;
$$;

create or replace function public.zwilling_schirm_mein_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := public.zwilling_schirm_konto();
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_t jsonb := '{}'::jsonb;
  v_n jsonb := '[]'::jsonb;
begin
  begin
    v_t := v_t || jsonb_build_object('heute', case when public.zwilling_q2_mz_an() then public.zwilling_mein_zwilling_profil_lesen() else public.tagesbericht_mein_zwilling_lesen() end);
  exception when others then
    v_t := v_t || jsonb_build_object('heute', null); v_n := v_n || public.zwilling_schirm_weil('heute', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('auftraege', public.zwilling_schirm_auftraege_gruppen());
  exception when others then
    v_t := v_t || jsonb_build_object('auftraege', null); v_n := v_n || public.zwilling_schirm_weil('auftraege', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('getan', public.zwilling_schirm_getan_heute());
  exception when others then
    v_t := v_t || jsonb_build_object('getan', null); v_n := v_n || public.zwilling_schirm_weil('getan', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('ablaeufe', public.zwilling_meine_ablaeufe());
  exception when others then
    v_t := v_t || jsonb_build_object('ablaeufe', null); v_n := v_n || public.zwilling_schirm_weil('ablaeufe', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('netz', public.netz_schritt_ende_meine());
  exception when others then
    v_t := v_t || jsonb_build_object('netz', null); v_n := v_n || public.zwilling_schirm_weil('netz', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('entscheidungen', public.zwilling_schirm_entscheidungen_kurz());
  exception when others then
    v_t := v_t || jsonb_build_object('entscheidungen', null); v_n := v_n || public.zwilling_schirm_weil('entscheidungen', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('direkt', coalesce(public.zwilling_neu_berechnet_lesen(), jsonb_build_object('inhalt', null, 'gelesen', null)));
  exception when others then
    v_t := v_t || jsonb_build_object('direkt', null); v_n := v_n || public.zwilling_schirm_weil('direkt', sqlstate);
  end;
  return jsonb_build_object('form', 1, 'schirm', 'mein', 'tag', v_tag, 'gelesen_am', now(),
    'ich', jsonb_build_object('profile', to_jsonb(public.zwilling_konto_profile(ich)), 'leitung', public.zwilling_regler_leitung(ich)),
    'teile', v_t, 'nicht_gelesen', v_n);
end;
$$;
