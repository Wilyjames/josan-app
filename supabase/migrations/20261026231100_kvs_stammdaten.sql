-- =============================================================================
-- PLAN KV, ÉTAPE 8a — app:stammdaten → mitarbeiter (miroir derrière l'interrupteur)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 26.10.2026) : read_from.verwaltung =
-- tables ; app:stammdaten v3 144 depuis le 22.10 ; 87 fiches, toutes avec leur
-- ligne ; 5 fiches s'écartent de leur ligne (nom ×4, dont 3 par des espaces
-- autour du nom — S04 —, courriel ×1, adresse de départ ×1 — S0x) ; 14 lignes
-- actives sans fiche (S0x, script à part).
--
-- CE QUI EXISTE DÉJÀ ET RESTE : l'écran écrit les fiches D'ABORD
-- (stammdaten_fiche_schreiben, sur la version lue), puis la copie du bloc au
-- KV ; et la lecture rapproche (fichenAbgleichen : un écart KV → ligne est
-- repoussé, le KV gagne). Ce rapprochement reste allumé tant qu'un écrivain du
-- KV existe (quellenRegister.verwaltung.abgleichBeimLesen).
--
-- CE QUE LE MIROIR AJOUTE : le même rapprochement, côté serveur, AU MOMENT où
-- le KV s'écrit — sans attendre qu'un lecteur qui a le droit passe. Il suit la
-- même règle (le KV gagne), par la même porte (sd_fiche_ablegen /
-- sd_austritt_ablegen de 20261026231000).
--
-- LA RÈGLE QUI COMPTE : trg_05_fiche_version monte la version de la ligne à
-- CHAQUE mise à jour, et l'écran écrit sur la version lue. Un miroir qui
-- réécrirait une fiche déjà juste ferait monter la version sous les pieds de
-- l'écran — une Kollision fabriquée à chaque geste (la copie du bloc suit
-- toujours l'écriture des fiches). Donc : une fiche n'est écrite que si la
-- ligne CHANGE. La preuve est exacte, sans recopier la correspondance : la
-- fiche est posée dans un sous-bloc, la ligne avant/après est comparée (hors
-- updated_at, fiche_version, quelle), et le sous-bloc est ANNULÉ si rien n'a
-- changé — version, horodatage et événements avec.
--
-- CE QU'IL NE FAIT PAS : une fiche qui disparaît du bloc n'éteint aucune
-- ligne (S0x a montré ce que coûte une ligne éteinte trop vite) ; la parité le
-- compte (`ohne_fiche_aktiv`).
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'stammdaten';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_stammdaten_paritaet();
--   drop function if exists public.kvs_stammdaten(text, text, bigint, text);
--   drop function if exists public.kvs_sd_ablegen(text, text, jsonb);
-- =============================================================================

-- Pose une fiche (art 'fiche') ou un départ (art 'austritt') SEULEMENT si la
-- ligne change. Rend 'neu' | 'geaendert' | 'gleich' | 'ungueltig'.
create or replace function public.kvs_sd_ablegen(p_art text, p_ref text, f jsonb)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_ref  text := case when p_art = 'fiche' then public.sd_id(f) else p_ref end;
  v_vor  jsonb;
  v_nach jsonb;
  v_id   uuid;
begin
  if jsonb_typeof(f) is distinct from 'object' or coalesce(v_ref, '') = ''
     or btrim(coalesce(public.sd_text(f, 'name'), '')) = '' then
    return 'ungueltig';
  end if;
  select to_jsonb(m) - array['updated_at', 'fiche_version', 'quelle'] into v_vor
    from public.mitarbeiter m where m.source_key = v_ref;
  if v_vor is null then
    v_id := case when p_art = 'fiche' then public.sd_fiche_ablegen(f, 'kv_spiegel')
                 else public.sd_austritt_ablegen(v_ref, f) end;
    return case when v_id is null then 'ungueltig' else 'neu' end;
  end if;
  begin
    if p_art = 'fiche' then perform public.sd_fiche_ablegen(f, 'kv_spiegel');
    else perform public.sd_austritt_ablegen(v_ref, f); end if;
    select to_jsonb(m) - array['updated_at', 'fiche_version', 'quelle'] into v_nach
      from public.mitarbeiter m where m.source_key = v_ref;
    if v_nach = v_vor then
      raise exception 'kvs_sd_ablegen : gleich' using errcode = 'PKV01';
    end if;
    return 'geaendert';
  exception when sqlstate 'PKV01' then
    return 'gleich';
  end;
end;
$$;
revoke all on function public.kvs_sd_ablegen(text, text, jsonb) from public, anon, authenticated;

create or replace function public.kvs_stammdaten(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt  jsonb := case when p_alt is null then null else p_alt::jsonb end;
  v_neu  jsonb;
  v_lebt text[];
  r      record;
  v_e    text;
  v_n    jsonb := '{}'::jsonb;
begin
  if p_neu is null then return jsonb_build_object('geschrieben', 0); end if;
  v_neu := p_neu::jsonb;
  if jsonb_typeof(v_neu) <> 'object' then
    raise exception 'kvs_stammdaten : objet attendu, % lu', jsonb_typeof(v_neu) using errcode = '22023';
  end if;
  if v_alt is not null and jsonb_typeof(v_alt) <> 'object' then v_alt := null; end if;

  -- ① Les fiches vivantes neuves ou changées (toutes, sans ancienne valeur).
  for r in
    select n.f from jsonb_array_elements(public.als_array(v_neu -> 'mitarbeiter')) n(f)
     where jsonb_typeof(n.f) = 'object'
       and (v_alt is null or not exists (
             select 1 from jsonb_array_elements(public.als_array(v_alt -> 'mitarbeiter')) a(f)
              where a.f = n.f))
  loop
    begin
      v_e := public.kvs_sd_ablegen('fiche', null, r.f);
    exception when others then
      v_e := 'fehler';
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('stammdaten', p_key, p_version, left(md5(coalesce(public.sd_id(r.f), '')), 12), sqlstate, 'fiche refusée (message non gardé : donnée personnelle)');
    end;
    v_n := jsonb_set(v_n, array[v_e], to_jsonb(coalesce((v_n ->> v_e)::int, 0) + 1));
  end loop;

  -- ② Les départs neufs ou changés ; une fiche vivante du même id fait foi
  --    (même règle que uebernahme_stammdaten).
  select coalesce(array_agg(public.sd_id(m.f)), '{}') into v_lebt
    from jsonb_array_elements(public.als_array(v_neu -> 'mitarbeiter')) m(f) where jsonb_typeof(m.f) = 'object';
  for r in
    select e.key as ref, e.value as eintrag from jsonb_each(public.als_objekt(v_neu -> 'austritte')) e
     where not (e.key = any (v_lebt))
       and (v_alt is null or (public.als_objekt(v_alt -> 'austritte') -> e.key) is distinct from e.value)
  loop
    begin
      v_e := public.kvs_sd_ablegen('austritt', r.ref, r.eintrag);
    exception when others then
      v_e := 'fehler';
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('stammdaten', p_key, p_version, left(md5(r.ref), 12), sqlstate, 'fiche refusée (message non gardé : donnée personnelle)');
    end;
    v_n := jsonb_set(v_n, array['austritt_' || v_e], to_jsonb(coalesce((v_n ->> ('austritt_' || v_e))::int, 0) + 1));
  end loop;
  return v_n;
end;
$$;
revoke all on function public.kvs_stammdaten(text, text, bigint, text) from public, anon, authenticated;

-- La parité compare les champs que l'écran montre (nom par btrim, comme le
-- client — S04). Elle ne rend que des comptes, jamais un nom.
create or replace function public.kvs_stammdaten_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with sd as (
    select a.value::jsonb v from public.app_state a
     where a.key = 'app:stammdaten' and public.kv_lesbar(a.value, 'objekt')
  ), f as (
    select x.f from sd, jsonb_array_elements(public.als_array(sd.v -> 'mitarbeiter')) x(f)
     where jsonb_typeof(x.f) = 'object' and coalesce(public.sd_id(x.f), '') <> ''
       and btrim(coalesce(public.sd_text(x.f, 'name'), '')) <> ''
  ), j as (
    select f.f, m.* from f join public.mitarbeiter m on m.source_key = public.sd_id(f.f)
  )
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'app:stammdaten' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from f),
    'tabelle', (select count(*) from public.mitarbeiter where deleted_at is null),
    'fehlt', (select count(*) from f where not exists (select 1 from public.mitarbeiter m where m.source_key = public.sd_id(f.f))),
    'abweichend', (select count(*) from j where
        row(btrim(public.sd_text(j.f, 'name')), public.sd_text(j.f, 'tel'), public.sd_text(j.f, 'email'),
            public.sd_text(j.f, 'start'), public.sd_datum(j.f, 'eintritt'), public.sd_datum(j.f, 'austritt'),
            public.sd_text(j.f, 'personalnr'), public.sd_zahl(j.f, 'urlaubTage'),
            coalesce(public.sd_bool(j.f, 'aktiv'), j.aktiv), coalesce(public.sd_liste(j.f, 'funktionen'), j.funktionen))
        is distinct from
        row(btrim(j.name), j.tel, j.email, j.start_adresse, j.eintritt, j.austritt, j.personalnr, j.urlaub_tage,
            j.aktiv, j.funktionen)
        or j.deleted_at is not null),
    'ohne_fiche_aktiv', (select count(*) from public.mitarbeiter m
        where m.aktiv and m.deleted_at is null
          and not exists (select 1 from f where public.sd_id(f.f) = m.source_key)
          and not exists (select 1 from sd where public.als_objekt(sd.v -> 'austritte') ? m.source_key)),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler e
                    where e.domaene = 'stammdaten' and e.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_stammdaten_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('stammdaten', 'app:stammdaten', false, 'kvs_stammdaten', 'kvs_stammdaten_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

select public.kv_spiegel_ausloeser_bauen();
