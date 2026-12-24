-- =============================================================================
-- 20261224006600 · Z1 (24.12.2026, compte 4, audit du serveur V5) : LA LECTURE PAR LIGNES NE RENVOIE PAS CE QUE L'ONGLET A DÉJÀ.
-- ÉCRITE SEULEMENT : COORD la pose. Une fonction de plus et son aide ; aucune fonction existante n'est touchée.
--
-- CONSTAT (production, 24 h) : 10 108 lectures par kv_zeilen_lesen, 141 ms chacune à l'accès. Les documents (2,7 Mo), les messages (1,6 Mo) et la
--   Kraftstoff-Liste (0,4 Mo) repartent en entier à chaque écran, même inchangés. Les deux autres chemins ont déjà leur garde (version connue :
--   kv_tabellen_lesen_versioniert, « version=neq » sur app_state) ; celui des lignes ne l'avait pas.
-- LA PORTE : kv_zeilen_neu_lesen(clés, états). Même réponse que kv_zeilen_lesen, plus « stand », l'empreinte de l'état lu. Une clé dont
--   l'appelant rend l'empreinte encore juste : quelle = 'unveraendert', sans valeur.
-- L'EMPREINTE (kv_zeilen_lesestand) : version et heure du KV, spécification du domaine, forme, et chaque ligne de la clé (ctid et xmin : toute
--   écriture d'une ligne la change). Elle se calcule sans dépaqueter une valeur. Aucune donnée n'en sort.
-- DROITS : app_state_lesbar d'abord, comme kv_zeilen_lesen ; une clé refusée repart par kv_zeilen_lesen, qui la refuse. STABLE : un seul
--   instantané pour l'empreinte et la valeur, aucune écriture possible.
-- SANS CETTE MIGRATION : l'app garde kv_zeilen_lesen (lib/liesZeile.js).
-- ROLLBACK : supabase/rollback/20261224006600_kv_zeilen_neu_lesen_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/zeilen-neu-pglite.test.js
-- =============================================================================

create or replace function public.kv_zeilen_lesestand(p_key text)
returns text
language plpgsql stable
security definer set search_path = ''
as $$
declare
  v_dom public.kv_zeilen_domaenen;
  v_aus text;
begin
  v_dom := public.kv_zeilen_domaene(p_key);
  if v_dom.domaene is null or not public.lies_zeile_an(v_dom.domaene) then return null; end if;
  select md5(concat_ws('|', s.version, extract(epoch from s.updated_at), md5(v_dom.spec::text), f.ctid, f.xmin,
             (select count(*) || ':' || coalesce(sum(pg_catalog.hashtextextended(z.ctid::text || ':' || z.xmin::text, 0)), 0)
                from public.kv_zeilen z where z.schluessel = p_key)))
    into v_aus
    from public.app_state s join public.kv_zeilen_form f on f.schluessel = s.key and f.kv_version = s.version
   where s.key = p_key and s.value is not null;
  return v_aus;
end;
$$;
revoke all on function public.kv_zeilen_lesestand(text) from public, anon, authenticated;
grant execute on function public.kv_zeilen_lesestand(text) to service_role;
comment on function public.kv_zeilen_lesestand(text) is 'Z1 1224 : Abdruck des Standes, den kv_zeilen_lesen für diesen Schlüssel liest (Version, Uhr, Spezifikation, Form, ctid und xmin jeder Zeile). Intern ; nur kv_zeilen_neu_lesen ruft sie.';

create or replace function public.kv_zeilen_neu_lesen(p_keys text[], p_staende text[] default null)
returns table(key text, value text, version bigint, am timestamp with time zone, da boolean, quelle text, grund text, stand text)
language plpgsql stable
security definer set search_path = '' set work_mem = '32MB'
as $$
#variable_conflict use_column
declare
  i      integer;
  k      text;
  v_rest text[] := '{}'::text[];
begin
  if coalesce(cardinality(p_keys), 0) > 60 then
    raise exception 'kv_zeilen_neu_lesen : zu viele Schluessel (%)', cardinality(p_keys) using errcode = '22023';
  end if;
  for i in 1 .. coalesce(cardinality(p_keys), 0) loop
    k := p_keys[i];
    if k is null then continue; end if;
    if p_staende[i] is not null and k not like 'demo:%' and public.app_state_lesbar(k) and public.kv_zeilen_lesestand(k) = p_staende[i] then
      select s.version, s.updated_at into version, am from public.app_state s where s.key = k;
      key := k; value := null; da := true; quelle := 'unveraendert'; grund := null; stand := p_staende[i];
      return next; continue;
    end if;
    v_rest := v_rest || k;
  end loop;
  if cardinality(v_rest) > 0 then
    return query select r.key, r.value, r.version, r.am, r.da, r.quelle, r.grund,
                        case when r.quelle = 'zeilen' and r.da then public.kv_zeilen_lesestand(r.key) end
                   from public.kv_zeilen_lesen(v_rest) r;
  end if;
end;
$$;
revoke all on function public.kv_zeilen_neu_lesen(text[], text[]) from public, anon;
grant execute on function public.kv_zeilen_neu_lesen(text[], text[]) to authenticated, service_role;
comment on function public.kv_zeilen_neu_lesen(text[], text[]) is 'Z1 1224 : wie kv_zeilen_lesen, mit « stand » ; ein Schlüssel, dessen Stand der Aufrufer schon hat, kommt ohne Wert (quelle = unveraendert). Rechte wie kv_zeilen_lesen.';

notify pgrst, 'reload schema';
