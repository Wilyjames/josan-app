-- =============================================================================
-- 20261030240100 · EXT-17 (R3.5.1, 28.10.2026) — LES TÊTES ET LE NOMBRE,
-- CALCULÉS À L'ÉCRITURE.
--
-- Après 20261030240000, une lecture du menu convertit encore UNE fois la
-- ligne entière (Staging : ≈ 300–340 ms, croît avec le catalogue). Ici, le
-- résultat est tenu à côté de la ligne, à chaque écriture, par un
-- déclencheur APRÈS (comme le miroir trg_95 ; l'ordre trg_16 → trg_95 n'est
-- pas touché) ; la lecture ne convertit plus rien.
--
-- CE QUI CHANGE (aucun droit, aucun résultat ne change) :
--   ① dokumente_kopf_stand (key, version, am, laenge, liste, n, pflicht) :
--     les têtes (`dokument_kopf_aus`), le nombre (`dokument_offene_pflicht`)
--     et, par fiche, son drapeau — pour la version, l'horodatage et la
--     longueur (octets) de la valeur dont ils viennent. gueltig = false :
--     la valeur ne se convertit pas (la lecture refait alors le calcul, et
--     son erreur, comme avant).
--     Lecture : la même ligne que app_state (policy : la ligne
--     `state:dokumente` est lisible par l'appelant, sous SA RLS). Écriture :
--     le déclencheur seul (SECURITY DEFINER).
--   ② trg_97_dokumente_kopf_stand (APRÈS insert/update, clé state:dokumente)
--     et trg_97_dokumente_kopf_stand_weg (APRÈS delete) :
--     · dokument_setzen (R3.3 P3, le chemin du client) : la fiche nommée
--       (`josan.dokument_teil*`) remplace sa tête et son drapeau, ou s'ajoute
--       — seulement si la ligne écrite porte l'empreinte md5 que la porte a
--       posée (aucun déclencheur AVANT ne l'a réécrite) et que le stand est
--       celui de l'ancienne ligne (version, horodatage, longueur) ;
--     · sinon (PATCH entier, réécriture du Mitarbeiter, insert) : le calcul
--       entier, une conversion ;
--     · jamais une écriture refusée pour le stand : une erreur le marque
--       gueltig = false.
--   ③ dokumente_koepfe_stand_lesen() : la ligne lue sous la RLS de l'appelant
--     SANS détoaster sa valeur (version, horodatage, longueur) ; stand à
--     jour → rendu tel quel ; sinon le calcul d'une conversion
--     (dokumente_koepfe_stand_rechnen, 20261030240000). Rendu identique à
--     l'octet : version et am viennent de la ligne lue.
-- Rejouable : if not exists, create or replace, drop trigger if exists ;
-- la reprise recalcule le stand de la ligne présente.
-- ROLLBACK :
--   drop trigger if exists trg_97_dokumente_kopf_stand on public.app_state;
--   drop trigger if exists trg_97_dokumente_kopf_stand_weg on public.app_state;
--   rejouer dokumente_koepfe_stand_lesen() de 20261030240000 ;
--   drop function if exists public.dokumente_kopf_stand_folgen();
--   drop function if exists public.dokumente_kopf_stand_setzen(text, text, bigint, timestamptz);
--   delete from public.tabellen_klassen where tabelle = 'dokumente_kopf_stand';
--   drop table if exists public.dokumente_kopf_stand;
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.dokumente_kopf_stand (
  key      text primary key,
  version  bigint not null,
  am       timestamptz,
  laenge   bigint not null,
  gueltig  boolean not null,
  liste    jsonb,
  n        bigint,
  pflicht  boolean[]
);
alter table public.dokumente_kopf_stand enable row level security;
revoke all on public.dokumente_kopf_stand from public, anon, authenticated;
grant select on public.dokumente_kopf_stand to authenticated;
drop policy if exists dokumente_kopf_stand_lesen on public.dokumente_kopf_stand;
-- Lecture : exactement quand la ligne d'origine se lit (la RLS de app_state, sous l'appelant).
create policy dokumente_kopf_stand_lesen on public.dokumente_kopf_stand for select to authenticated
  using (exists (select 1 from public.app_state a where a.key = dokumente_kopf_stand.key));

insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values ('dokumente_kopf_stand', 'system',
  'EXT-17 (28.10.2026) : les tetes et le nombre de fiches a manque obligatoire de state:dokumente, pour la version ecrite. '
  'Derive par declencheur (trg_97_dokumente_kopf_stand), lu par dokumente_koepfe_stand_lesen ; suit la cle (vide avec elle).')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

-- Le calcul entier d'une valeur (une conversion) ; jamais d'erreur : gueltig = false.
create or replace function public.dokumente_kopf_stand_setzen(p_key text, p_value text, p_version bigint, p_am timestamptz)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_wert  jsonb;
  v_liste jsonb;
  v_n     bigint;
  v_fl    boolean[];
  v_ok    boolean := true;
begin
  if p_value is null then
    delete from public.dokumente_kopf_stand where key = p_key;
    return;
  end if;
  begin
    v_wert := p_value::jsonb;
    if jsonb_typeof(v_wert) <> 'array' then
      v_liste := v_wert; v_n := 0; v_fl := null;
    else
      select coalesce(jsonb_agg(public.dokument_kopf_aus(d.dok) order by d.o), '[]'::jsonb),
             count(*) filter (where public.dokument_offene_pflicht(d.dok)),
             coalesce(array_agg(public.dokument_offene_pflicht(d.dok) order by d.o), '{}'::boolean[])
        into v_liste, v_n, v_fl
        from jsonb_array_elements(v_wert) with ordinality d(dok, o);
    end if;
  exception when others then
    v_ok := false; v_liste := null; v_n := null; v_fl := null;
  end;
  insert into public.dokumente_kopf_stand as s (key, version, am, laenge, gueltig, liste, n, pflicht)
  values (p_key, p_version, p_am, octet_length(p_value), v_ok, v_liste, v_n, v_fl)
  on conflict (key) do update
    set version = excluded.version, am = excluded.am, laenge = excluded.laenge, gueltig = excluded.gueltig,
        liste = excluded.liste, n = excluded.n, pflicht = excluded.pflicht;
end;
$$;
revoke all on function public.dokumente_kopf_stand_setzen(text, text, bigint, timestamptz) from public, anon, authenticated;

-- ② ---------------------------------------------------------------------------
create or replace function public.dokumente_kopf_stand_folgen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_s       public.dokumente_kopf_stand%rowtype;
  v_teil    text;
  v_daten   text;
  v_hat_alt text;
  v_alt     text;
  v_dok     jsonb;
  v_flag    boolean;
  v_pos     bigint;
begin
  if tg_op = 'DELETE' then
    delete from public.dokumente_kopf_stand where key = old.key;
    return null;
  end if;
  if new.value is null then
    delete from public.dokumente_kopf_stand where key = new.key;
    return null;
  end if;

  if tg_op = 'UPDATE' then
    select * into v_s from public.dokumente_kopf_stand s where s.key = new.key;
    if found and v_s.gueltig and v_s.version = old.version and v_s.am is not distinct from old.updated_at
       and old.value is not null and v_s.laenge = octet_length(old.value) then
      -- la valeur n'a pas bougé (version ou horodatage seuls) : le stand suit la ligne
      if octet_length(new.value) = v_s.laenge and new.value = old.value then
        update public.dokumente_kopf_stand set version = new.version, am = new.updated_at where key = new.key;
        return null;
      end if;
      -- dokument_setzen : une fiche nommée, la ligne exactement celle que la porte a cousue
      v_teil    := nullif(current_setting('josan.dokument_teil', true), '');
      v_daten   := current_setting('josan.dokument_teil_daten', true);
      v_hat_alt := current_setting('josan.dokument_teil_hat_alt', true);
      v_alt     := current_setting('josan.dokument_teil_alt', true);
      if v_teil is not null and v_hat_alt in ('t', 'f') and coalesce(v_daten, '') <> ''
         and jsonb_typeof(v_s.liste) = 'array'
         and octet_length(new.value) = v_s.laenge + octet_length(v_daten)
               - (case when v_hat_alt = 't' then octet_length(v_alt)
                       when jsonb_array_length(v_s.liste) = 0 then 0 else -1 end)
         and md5(new.value) = current_setting('josan.dokument_teil_md5', true) then
        begin
          v_dok := v_daten::jsonb;
          select t.o into v_pos
            from jsonb_array_elements(v_s.liste) with ordinality t(e, o)
           where jsonb_typeof(t.e) = 'object' and t.e ->> 'id' = v_teil
           order by t.o limit 1;
          if (v_pos is not null) = (v_hat_alt = 't') then
            v_flag := public.dokument_offene_pflicht(v_dok);
            if v_pos is not null then
              update public.dokumente_kopf_stand
                 set liste = jsonb_set(liste, array[(v_pos - 1)::text], public.dokument_kopf_aus(v_dok)),
                     n = n - (case when pflicht[v_pos] then 1 else 0 end) + (case when v_flag then 1 else 0 end),
                     pflicht[v_pos] = v_flag,
                     version = new.version, am = new.updated_at, laenge = octet_length(new.value)
               where key = new.key;
            else
              update public.dokumente_kopf_stand
                 set liste = liste || jsonb_build_array(public.dokument_kopf_aus(v_dok)),
                     n = n + (case when v_flag then 1 else 0 end),
                     pflicht = array_append(pflicht, v_flag),
                     version = new.version, am = new.updated_at, laenge = octet_length(new.value)
               where key = new.key;
            end if;
            return null;
          end if;
        exception when others then
          null;   -- le calcul entier, plus bas
        end;
      end if;
    end if;
  end if;

  perform public.dokumente_kopf_stand_setzen(new.key, new.value, new.version, new.updated_at);
  return null;
end;
$$;
revoke all on function public.dokumente_kopf_stand_folgen() from public, anon, authenticated;

drop trigger if exists trg_97_dokumente_kopf_stand on public.app_state;
create trigger trg_97_dokumente_kopf_stand
  after insert or update on public.app_state
  for each row when (new.key = 'state:dokumente')
  execute function public.dokumente_kopf_stand_folgen();
drop trigger if exists trg_97_dokumente_kopf_stand_weg on public.app_state;
create trigger trg_97_dokumente_kopf_stand_weg
  after delete on public.app_state
  for each row when (old.key = 'state:dokumente')
  execute function public.dokumente_kopf_stand_folgen();

-- reprise (rejouable) : le stand de la ligne présente
delete from public.dokumente_kopf_stand s
 where not exists (select 1 from public.app_state a where a.key = s.key and a.value is not null);
select public.dokumente_kopf_stand_setzen(a.key, a.value, a.version, a.updated_at)
  from public.app_state a
 where a.key = 'state:dokumente' and a.value is not null;

-- ③ ---------------------------------------------------------------------------
create or replace function public.dokumente_koepfe_stand_lesen()
returns jsonb
language plpgsql
stable
security invoker
set search_path = public, pg_temp
as $$
declare
  v_version bigint;
  v_am      timestamptz;
  v_laenge  bigint;
  v_liste   jsonb;
  v_n       bigint;
begin
  -- la ligne sous la RLS de l'appelant ; octet_length ne détoaste pas
  select a.version, a.updated_at, octet_length(a.value) into v_version, v_am, v_laenge
    from public.app_state a
   where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  select s.liste, s.n into v_liste, v_n
    from public.dokumente_kopf_stand s
   where s.key = 'state:dokumente' and s.gueltig
     and s.version = v_version and s.am is not distinct from v_am and s.laenge = v_laenge;
  if found then
    return jsonb_build_object('liste', v_liste, 'n', v_n, 'version', v_version, 'am', v_am);
  end if;
  return public.dokumente_koepfe_stand_rechnen();
end;
$$;
revoke all on function public.dokumente_koepfe_stand_lesen() from public, anon;
grant execute on function public.dokumente_koepfe_stand_lesen() to authenticated, service_role;
comment on function public.dokumente_koepfe_stand_lesen() is
  'EXT-17 (R3.5.1) : Koepfe (dokumente_koepfe_lesen) und Zahl der offenen Pflicht-Dokumente (dokumente_offene_pflicht_zaehlen) aus dem beim Schreiben gefuehrten Stand (dokumente_kopf_stand), sonst aus EINER Lesung von state:dokumente; unter der RLS des Aufrufers. {liste, n, version, am}; NULL = Zeile nicht lesbar.';
