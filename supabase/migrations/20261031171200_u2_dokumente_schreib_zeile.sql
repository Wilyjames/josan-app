-- =============================================================================
-- 20261031171200 · K1-UMZUG-U2 · state:dokumente — JEDE FICHE IHRE ZEILE
-- (Inhaber 31.10. ~09:30Z, #43 6541726201 ; Deploy-Messung #43 6541757205 ;
--  Deploy-Klassifikation : dokumente « B-artig, Rückfall A »).
-- =============================================================================
-- WARUM. dokument_setzen (20261029160200 / 20261031022000) schreibt EINE Fiche,
-- aber mit dem CAS der ganzen Zeile `state:dokumente` (app_state.version). Zwei
-- Geräte auf zwei VERSCHIEDENEN Fiches kollidieren ; die CAS-je-Fiche-Ausnahme
-- von EXT-28 D2 (read_from["dokumente:cas"]="fiche") lässt neu geborene Fiches,
-- Ketten und jede Schreibung der ganzen Liste beim Schlüssel-CAS. Prod 7 Tage :
-- 542 zusammengeführt / 300 Abbrüche « kollision » auf 4 Konten.
--
-- WAS. Auf den vorhandenen Türen aufgebaut, nicht daneben :
--  · ausgangsdokumente.zeile_stand : das VERSIONSFELD der Zeile. Jede Änderung
--    von `daten` (gleich durch welchen Weg : Tür, Spiegel trg_95, Angleichen)
--    zählt es serverseitig hoch (Auslöser trg_u2_zeile_stand) ; neu = 1.
--  · dokumente_zeilen_schreiben(p_key, p_aenderungen, p_version) : der
--    Browser schickt NUR die geänderten Fiches [{id, alt, neu}] — `alt` = die
--    Fiche, wie er sie bei p_version gelesen hat (null = neu geboren), `neu` =
--    der neue Text. Die Tür
--      ① sperrt die Zeile des Schlüssels (for update) : keine Kollision
--         zwischen zwei Geräten auf zwei Fiches, egal wie weit sich die Version
--         des Schlüssels bewegt hat ;
--      ② prüft JEDE Fiche gegen IHRE Zeile in ausgangsdokumente (CAS je Zeile :
--         daten = alt, jsonb-gleich ; neu geboren = keine Zeile). Abweichung :
--         { ok:false, grund:'konflikt', id, stand } und NICHTS geschrieben ;
--      ③ Geburten : eine Fiche, die seit p_version in DERSELBEN Kette (gleicher
--         vorgaenger) oder im selben Kasten (gleiche Struktur ohne id/wurzel/
--         version, als Wurzel) geboren wurde, ist ein Konflikt — Nummern und
--         Ketten hängen am Ganzen (EXT-28 D2, doublons de Kasten) ;
--      ④ schreibt jede Fiche über dokument_setzen auf die AKTUELLE Version :
--         dieselben Gardes (trg_15/16/19), dieselbe RLS (SECURITY INVOKER),
--         derselbe Spiegel (josan.dokument_teil) — die KV-Kopie zieht der
--         Server in derselben Transaktion nach, die Zeile bekommt ihren Stand ;
--      ⑤ antwortet { ok, version, zeilen:[{id, stand}] } und `cas:'fiche'`,
--         wenn sich der Schlüssel seit p_version bewegt hatte (der Client liest
--         dann neu, wie bei EXT-28 D2).
--    Entfernen geht NICHT durch diese Tür ({grund:'entfernen'}) : der Rückzug
--    hat seine eigene Geste (dokumente_entfernen, Notbremse trg_19).
--  · Schalter read_from["dokumente:schreib_zeile"] = "an" (u2_schreib_zeile_an),
--    STANDARD AUS : ohne ihn antwortet die Tür { ok:false, grund:'aus' } und
--    schreibt nichts ; der Client ruft sie gar nicht (heutiger Weg, byte-gleich).
--    Weitere Rückfälle auf den heutigen Weg : Spiegel aus/fehlerhaft
--    ({grund:'spiegel'}), Schlüssel nur « en part » lesbar ({grund:'verweigert'}).
--
-- KEIN RECHT ÄNDERT SICH. Die Tür ist SECURITY INVOKER : die RLS von app_state
-- und die Gardes urteilen wie bei der Schreibung der ganzen Zeile. Die Hilfen,
-- die ausgangsdokumente lesen (SECURITY DEFINER), antworten nur, wer den
-- Schlüssel ganz lesen darf (app_state_lesbar) ; sie geben nichts preis, was der
-- Aufrufer nicht schon über den Schlüssel lesen kann. role_permissions,
-- rechte_katalog, Policies : unberührt. Kein Schalter wird gesetzt.
-- REJOUABLE : add column if not exists, create or replace, drop trigger if exists.
-- ROLLBACK :
--   drop function if exists public.dokumente_zeilen_schreiben(text, jsonb, bigint);
--   drop function if exists public.u2_dokument_geburt_konflikt(jsonb, bigint, text[]);
--   drop function if exists public.u2_dokument_zeile(text);
--   drop function if exists public.u2_dokumente_spiegel_bereit();
--   drop trigger if exists trg_u2_zeile_stand on public.ausgangsdokumente;
--   drop function if exists public.u2_ausgangsdokumente_zeile_stand();
--   drop function if exists public.u2_schreib_zeile_an(text);
--   (die Spalte zeile_stand darf bleiben : sie ändert keinen Leseweg.)
-- =============================================================================

-- ① das Versionsfeld der Zeile
alter table public.ausgangsdokumente add column if not exists zeile_stand bigint not null default 0;

create or replace function public.u2_ausgangsdokumente_zeile_stand()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'INSERT' then
    new.zeile_stand := 1;
  elsif new.daten is distinct from old.daten then
    new.zeile_stand := coalesce(old.zeile_stand, 0) + 1;
  else
    new.zeile_stand := old.zeile_stand;
  end if;
  return new;
end;
$$;
revoke all on function public.u2_ausgangsdokumente_zeile_stand() from public, anon, authenticated;
drop trigger if exists trg_u2_zeile_stand on public.ausgangsdokumente;
create trigger trg_u2_zeile_stand before insert or update on public.ausgangsdokumente
  for each row execute function public.u2_ausgangsdokumente_zeile_stand();

-- ② der Schalter je Domäne : read_from["<domaene>:schreib_zeile"] = "an" (fehlt/anders = aus)
create or replace function public.u2_schreib_zeile_an(p_domaene text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> (p_domaene || ':schreib_zeile') from public.app_config c where c.key = 'read_from') = 'an', false)
$$;
revoke all on function public.u2_schreib_zeile_an(text) from public, anon;
grant execute on function public.u2_schreib_zeile_an(text) to authenticated, service_role;

-- ③ die Zeile einer Fiche (nur wer state:dokumente ganz liest)
create or replace function public.u2_dokument_zeile(p_id text)
returns table (daten jsonb, zeile_stand bigint, kv_version bigint)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select d.daten, d.zeile_stand, d.kv_version
    from public.ausgangsdokumente d
   where d.id = p_id and public.app_state_lesbar('state:dokumente')
$$;
revoke all on function public.u2_dokument_zeile(text) from public, anon;
grant execute on function public.u2_dokument_zeile(text) to authenticated, service_role;

-- ③b der Spiegel kann die Zeilen tragen (an, ohne Fehler seit quittiert_am) — ext28_dokumente_spiegel_grund
--    ist authenticated verschlossen ; diese Hülle sagt nur ja/nein, und nur dem, der den Schlüssel ganz liest.
create or replace function public.u2_dokumente_spiegel_bereit()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.app_state_lesbar('state:dokumente') and public.ext28_dokumente_spiegel_grund('state:dokumente') is null
$$;
revoke all on function public.u2_dokumente_spiegel_bereit() from public, anon;
grant execute on function public.u2_dokumente_spiegel_bereit() to authenticated, service_role;

-- ④ eine Geburt, die seit p_version schon jemand anders in derselben Kette / demselben Kasten gemacht hat
create or replace function public.u2_dokument_geburt_konflikt(p_neu jsonb, p_version bigint, p_ids text[])
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with s as (select public.ext28_dokument_struktur(p_neu) n)
  select public.app_state_lesbar('state:dokumente') and exists (
    select 1
      from public.ausgangsdokumente d, s
     where d.daten is not null
       and d.id <> all (coalesce(p_ids, '{}'))
       and coalesce(d.kv_version, p_version + 1) > p_version
       and (
         ((s.n ->> 'vorgaenger') is not null
            and public.ext28_dokument_struktur(d.daten) ->> 'vorgaenger' = s.n ->> 'vorgaenger')
         or ((s.n ->> 'vorgaenger') is null
            and public.ext28_dokument_struktur(d.daten) ->> 'vorgaenger' is null
            and (public.ext28_dokument_struktur(d.daten) - 'id' - 'wurzel' - 'version')
                = (s.n - 'id' - 'wurzel' - 'version'))
       ))
$$;
revoke all on function public.u2_dokument_geburt_konflikt(jsonb, bigint, text[]) from public, anon;
grant execute on function public.u2_dokument_geburt_konflikt(jsonb, bigint, text[]) to authenticated, service_role;

-- ⑤ die Tür
create or replace function public.dokumente_zeilen_schreiben(p_key text, p_aenderungen jsonb, p_version bigint default null)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_cur    bigint;
  v_start  bigint;
  v_e      jsonb;
  v_id     text;
  v_alt    jsonb;
  v_neu    jsonb;
  v_ids    text[] := '{}';
  v_texte  text[] := '{}';
  v_zeile  record;
  v_res    jsonb;
  v_i      int;
  v_zeilen jsonb;
begin
  if p_key is distinct from 'state:dokumente' then
    raise exception 'dokumente_zeilen_schreiben : clé non admise (%)', p_key using errcode = '22023';
  end if;
  if not public.u2_schreib_zeile_an('dokumente') then
    return jsonb_build_object('ok', false, 'grund', 'aus');
  end if;
  if p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'array' or jsonb_array_length(p_aenderungen) = 0 then
    raise exception 'dokumente_zeilen_schreiben : aucune fiche' using errcode = '22023';
  end if;
  if not public.app_state_lesbar(p_key) then
    return jsonb_build_object('ok', false, 'grund', 'verweigert');
  end if;
  if not public.u2_dokumente_spiegel_bereit() then
    return jsonb_build_object('ok', false, 'grund', 'spiegel');
  end if;

  -- ① la ligne du KV, verrouillée : les écritures de deux appareils se suivent, elles ne se heurtent pas
  select a.version into v_cur from public.app_state a where a.key = p_key for update;
  if not found or v_cur is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  v_start := v_cur;

  -- ② / ③ toutes les fiches d'abord : une seule en conflit → rien n'est écrit
  for v_e in select x from jsonb_array_elements(p_aenderungen) x loop
    v_id := btrim(coalesce(v_e ->> 'id', ''));
    if v_id = '' or v_id = any (v_ids) then
      raise exception 'dokumente_zeilen_schreiben : id manquant ou double' using errcode = '22023';
    end if;
    if jsonb_typeof(v_e -> 'neu') is distinct from 'string' then
      return jsonb_build_object('ok', false, 'grund', 'entfernen', 'id', v_id);
    end if;
    begin
      v_neu := (v_e ->> 'neu')::jsonb;
    exception when others then
      raise exception 'dokumente_zeilen_schreiben : fiche illisible (%)', v_id using errcode = '22023';
    end;
    if jsonb_typeof(v_neu) is distinct from 'object' or (v_neu ->> 'id') is distinct from v_id then
      raise exception 'dokumente_zeilen_schreiben : fiche sans le même id (%)', v_id using errcode = '22023';
    end if;
    v_alt := case when jsonb_typeof(v_e -> 'alt') = 'object' then v_e -> 'alt' end;
    select z.daten, z.zeile_stand, z.kv_version into v_zeile from public.u2_dokument_zeile(v_id) z;
    if (v_alt is null) <> (v_zeile.daten is null) or (v_alt is not null and v_alt is distinct from v_zeile.daten) then
      return jsonb_build_object('ok', false, 'grund', 'konflikt', 'id', v_id,
        'stand', coalesce(v_zeile.zeile_stand, 0), 'version', v_cur);
    end if;
    v_ids := v_ids || v_id;
    v_texte := v_texte || (v_e ->> 'neu');
  end loop;
  for v_i in 1 .. coalesce(array_length(v_ids, 1), 0) loop
    if (select z.daten from public.u2_dokument_zeile(v_ids[v_i]) z) is null then
      if p_version is null or public.u2_dokument_geburt_konflikt(v_texte[v_i]::jsonb, p_version, v_ids) then
        return jsonb_build_object('ok', false, 'grund', 'konflikt', 'id', v_ids[v_i], 'stand', 0, 'version', v_cur, 'geburt', true);
      end if;
    end if;
  end loop;

  -- ④ chaque fiche par la porte d'aujourd'hui, sur la version COURANTE (même garde, même RLS, même miroir)
  begin
    for v_i in 1 .. array_length(v_ids, 1) loop
      v_res := public.dokument_setzen(p_key, v_texte[v_i], v_cur);
      if not coalesce((v_res ->> 'ok')::boolean, false) then
        raise exception 'u2 : écriture refusée' using errcode = 'U2K01';
      end if;
      v_cur := (v_res ->> 'version')::bigint;
    end loop;
  exception when sqlstate 'U2K01' then
    -- la RLS a caché la ligne : rien n'est écrit (le point de reprise annule les fiches déjà posées)
    return jsonb_build_object('ok', false, 'grund', 'kollision');
  end;

  select coalesce(jsonb_agg(jsonb_build_object('id', z.id, 'stand', z.stand) order by z.n), '[]'::jsonb) into v_zeilen
    from (select i.id, i.n, (select d.zeile_stand from public.u2_dokument_zeile(i.id) d) stand
            from unnest(v_ids) with ordinality i(id, n)) z;
  if p_version is not null and p_version = v_start then
    return jsonb_build_object('ok', true, 'version', v_cur, 'zeilen', v_zeilen);
  end if;
  return jsonb_build_object('ok', true, 'version', v_cur, 'zeilen', v_zeilen, 'cas', 'fiche');
end;
$$;
revoke all on function public.dokumente_zeilen_schreiben(text, jsonb, bigint) from public, anon;
grant execute on function public.dokumente_zeilen_schreiben(text, jsonb, bigint) to authenticated, service_role;
comment on function public.dokumente_zeilen_schreiben(text, jsonb, bigint) is
  'K1-UMZUG-U2 : state:dokumente Fiche je Zeile schreiben ; CAS je Zeile (ausgangsdokumente.daten = alt, zeile_stand), Zeile des Schlüssels gesperrt, Schreiben über dokument_setzen auf die aktuelle Version (RLS/Gardes des Aufrufers, KV-Kopie in derselben Transaktion) ; hinter read_from["dokumente:schreib_zeile"]="an" (20261031171200).';
