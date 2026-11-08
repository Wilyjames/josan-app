-- =============================================================================
-- EXT-20 · Hotfix 3.5.2 (28.10.2026) — DIE ZEITERFASSUNG : DER SAKRA SCHREIBT
-- FÜR SEINE SCHICHT, DER LOHN-MANAGER PRÜFT UND ÄNDERT FREI.
-- =============================================================================
-- INHABER-ENTSCHEID (28.10, Wortlaut, ordre de Wilfrid) :
--   « le mitarbeiter a le droit d'écrire son Zeiterfassung mais ce serait
--     geprüft par le Lohn-Manager qui peut le modifier à sa guise »
-- PRÄZISIERUNG (Wortlaut) :
--   « non, le Sakra est le chef de la Baustelle, il doit écrire les entrées
--     des Mitarbeiter qui étaient au chantier avec lui »
--
-- BEFUND. Der Refus des Screenshots (« mitarbeiter darf im Bereich
-- „Zeiterfassung“ nicht schreiben ») kommt vom Client
-- (Zeiterfassung.jsx, rechteDienst.fehler("zeitbefund", "mitarbeiter")) ; der
-- Server hätte die Ist-Zeit eines Kollegen ebenso abgelehnt : die Regel von
-- state:ist für das Mitarbeiterkonto (20261027035900, trg_15) war
-- « schicht » — nur die EIGENE Zelle. Und nichts schützte eine geprüfte
-- Ist-Zeit vor einer späteren Änderung durch das Mitarbeiterkonto.
--
-- WAS GESETZT WIRD :
--  ① app_state_ma_sakra_der_schicht(tag, bi, d, id, name) : das Konto steht in
--    Block bi / Tag d der Woche mit einer Sakra-Funktion (150/175, Funktion
--    oder Zweitfunktion — app_state_ma_ist_sakra, Spiegel von isSakraEinsatz,
--    src/lib/lohn.js). DIESELBE Quelle wie die Anzeige « ⭐ Sakra » und
--    sakraOf (src/lib/woche.js) : der Wochenplan, nichts Neues.
--  ② Schlüsselart « schicht_sakra » (app_state_ma_schluessel_eigen) : die
--    eigene Zelle, ODER eine Zelle derselben Schicht (Block + Tag), wenn das
--    Konto dort Sakra ist. state:ist nimmt diese Regel. Andere Baustelle oder
--    anderer Tag : weiterhin 42501.
--  ③ trg_15z_app_state_ist_pruefung : eine vom Lohn-Manager GEPRÜFTE Ist-Zeit
--    (Feld « geprueft », gesetzt von zeitbefundRepository.istSetzen für ein
--    Profil mit sonder.zeit_abrechnen) ist für das Mitarbeiterkonto nur
--    lesend ; das Mitarbeiterkonto setzt « geprueft » nie selbst ; ein
--    Profil ohne sonder.zeit_abrechnen setzt es auch nicht. Der Client fragt
--    denselben Namen (abrechnungRolleFehler → rechtOderStandard), eine Quelle.
--  ④ (Inhaber, 28.10 : « le lohnbuchhalter doit avoir dans son affichage le
--    soll, le ist remplis par le sakra et son equipe, et le ist que lui-meme
--    corrige ») : die Meldung von Sakra/Team liegt als « meldung » neben der
--    Ist-Zeit ; ein Profil ändert sie nicht, ein Schreiber ohne sie behält sie.
--
-- Bank : src/__tests__/ext20/ext20-zeiterfassung-sakra-pglite.test.js (rot
-- ohne diese Datei), Spiegel Client/Server :
-- src/modules/zeitbefund/__tests__/ext20-sakra-schreibt-fuer-seine-schicht.test.js.
--
-- ROLLBACK (rejouable, sans perte) :
--   drop trigger if exists trg_15z_app_state_ist_pruefung on public.app_state;
--   drop function if exists public.app_state_ist_pruefung_garde();
--   update public.app_state_ma_schreibregel
--      set regel = '{"form":"karte","schluessel":"schicht"}'::jsonb where muster = 'state:ist';
--   (app_state_ma_schluessel_eigen garde « schicht_sakra » sans effet ;
--    app_state_ma_sakra_der_schicht reste inoffensive.)
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.app_state_ma_sakra_der_schicht(p_tag text, p_bi int, p_d int, p_id text, p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_w jsonb;
begin
  if p_tag is null or p_bi is null or p_d is null or (p_id is null and p_name is null) then return false; end if;
  select public.app_state_ma_json(s.value) into v_w from public.app_state s where s.key = 'plan:week:' || p_tag;
  if v_w is null then return false; end if;
  return exists (
    select 1 from public.app_state_ma_woche_zellen(v_w) z
     where z.bi = p_bi and z.d = p_d
       and ((p_id is not null and z.maid = p_id)
            or (p_name is not null and public.app_state_ma_namensschluessel(z.name) = p_name))
       and (public.app_state_ma_ist_sakra(z.funktion) or public.app_state_ma_ist_sakra(z.zweit)));
end $function$;
revoke all on function public.app_state_ma_sakra_der_schicht(text, int, int, text, text) from public, anon, authenticated;

-- ② --------------------------------------------------------------------------
-- Définition de 20261027050000 reprise mot pour mot ; seule la branche
-- « schicht_sakra » s'ajoute.
create or replace function public.app_state_ma_schluessel_eigen(p_pruef text, p_k text, p_id text, p_name text, p_ctx jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_art    text := split_part(p_pruef, ':', 1);
  v_modell text := substr(p_pruef, length(split_part(p_pruef, ':', 1)) + 2);
  v_teile  text[];
  v_n      int;
begin
  if p_k is null or p_pruef is null then return false; end if;
  if v_art in ('gleich', 'praefix', 'ohne_praefix', 'endet') then
    if (strpos(v_modell, '{id}') > 0 and p_id is null) or (strpos(v_modell, '{name}') > 0 and p_name is null) then
      return false;
    end if;
    v_modell := replace(replace(v_modell, '{id}', coalesce(p_id, '')), '{name}', coalesce(p_name, ''));
    if v_art = 'gleich'  then return p_k = v_modell; end if;
    if v_art = 'praefix' then return left(p_k, length(v_modell)) = v_modell; end if;
    if v_art = 'ohne_praefix' then return left(p_k, length(v_modell)) <> v_modell; end if;
    -- conf/conf2 : « <tag>_<nom> », le nom comparé comme namensSchluessel
    return length(p_k) > length(v_modell)
       and public.app_state_ma_namensschluessel(substr(p_k, strpos(p_k, '_') + 1)) = substr(v_modell, 2)
       and left(v_modell, 1) = '_';
  elsif v_art in ('schicht', 'schicht_team', 'schicht_sakra') then
    v_teile := string_to_array(p_k, '_');
    v_n := coalesce(array_length(v_teile, 1), 0);
    if v_n < 4 or v_teile[v_n] !~ '^\d+$' or v_teile[v_n - 1] !~ '^\d+$' or v_teile[v_n - 2] !~ '^\d+$' then
      return false;
    end if;
    -- EXT-20 : la cellule du Sakra de la même Schicht (bloc + jour) — ou la sienne.
    if v_art = 'schicht_sakra' then
      return public.app_state_ma_zelle_eigen(array_to_string(v_teile[1:v_n - 3], '_'),
               v_teile[v_n - 2]::int, v_teile[v_n - 1]::int, v_teile[v_n]::int, p_id, p_name)
          or public.app_state_ma_sakra_der_schicht(array_to_string(v_teile[1:v_n - 3], '_'),
               v_teile[v_n - 2]::int, v_teile[v_n - 1]::int, p_id, p_name);
    end if;
    return public.app_state_ma_zelle_eigen(array_to_string(v_teile[1:v_n - 3], '_'),
             v_teile[v_n - 2]::int, v_teile[v_n - 1]::int,
             case when v_art = 'schicht' then v_teile[v_n]::int end, p_id, p_name);
  elsif v_art = 'blocktag' then
    v_teile := string_to_array(p_k, '|');
    if coalesce(array_length(v_teile, 1), 0) <> 3 or v_teile[2] !~ '^\d+$' or v_teile[3] !~ '^\d+$' then
      return false;
    end if;
    return public.app_state_ma_zelle_eigen(v_teile[1], v_teile[2]::int, v_teile[3]::int, null, p_id, p_name);
  elsif v_art = 'tankbeleg' then
    return public.app_state_ma_tankbeleg_eigen(p_k, p_id, null);
  end if;
  return false;
end $function$;

update public.app_state_ma_schreibregel
   set regel = '{"form":"karte","schluessel":"schicht_sakra"}'::jsonb,
       notiz = 'Ist-Zeiten : ses Schichten ; Sakra : toute la Schicht (meme bloc, meme jour) — EXT-20, ordre de Wilfrid 28.10.2026. Geprueft = lecture seule (trg_15z).'
 where muster = 'state:ist';

-- ③ --------------------------------------------------------------------------
create or replace function public.app_state_ist_pruefung_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_ma     boolean;
  v_alt    jsonb;
  v_neu    jsonb;
  v_k      text;
  v_a      jsonb;
  v_b      jsonb;
  v_neu_an boolean := false;
begin
  if public.app_state_grundschluessel(new.key) <> 'state:ist' then return new; end if;
  -- hors session client (semis, service_role) : rien à juger
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  v_ma := public.app_state_ma_sitzung();
  if v_ma and not coalesce((select s.scharf from public.app_state_ma_schalter s limit 1), false) then return new; end if;
  begin
    v_alt := public.app_state_ma_json(case when tg_op = 'UPDATE' then old.value
                                           else (select s.value from public.app_state s where s.key = new.key) end);
    v_neu := public.app_state_ma_json(new.value);
  exception when others then return new;   -- trg_15 juge déjà la forme
  end;
  if jsonb_typeof(v_alt) is distinct from 'object' then v_alt := '{}'::jsonb; end if;
  if jsonb_typeof(v_neu) is distinct from 'object' then v_neu := '{}'::jsonb; end if;
  for v_k in select k from (select jsonb_object_keys(v_alt) k union select jsonb_object_keys(v_neu)) x loop
    v_a := case when jsonb_typeof(v_alt -> v_k) = 'object' then v_alt -> v_k end;
    v_b := case when jsonb_typeof(v_neu -> v_k) = 'object' then v_neu -> v_k end;
    continue when v_a is not distinct from v_b;
    if v_ma then
      if v_a is not null and jsonb_typeof(v_a -> 'geprueft') = 'object' then
        raise exception 'Keine Berechtigung — vom Lohn-Manager geprüfte Ist-Zeit ist für das Mitarbeiterkonto nur lesend (%)', v_k
          using errcode = '42501';
      end if;
      if v_b is not null and v_b ? 'geprueft' then
        raise exception 'Keine Berechtigung — die Prüfung setzt nur der Lohn-Manager (%)', v_k
          using errcode = '42501';
      end if;
    else
      if v_b is not null and jsonb_typeof(v_b -> 'geprueft') = 'object'
         and (v_b -> 'geprueft') is distinct from (v_a -> 'geprueft')
         and not public.hat_recht('sonder.zeit_abrechnen') then
        raise exception 'Keine Berechtigung — die Prüfung der Ist-Zeit setzt nur, wer Zeiten abrechnet (%)', v_k
          using errcode = '42501';
      end if;
      -- La Meldung du Sakra/de l'équipe reste à côté de la correction : un
      -- profil ne l'écrit ni ne la change ; un écrivain qui l'omet la garde.
      if v_b is not null and (v_b -> 'meldung') is distinct from (v_a -> 'meldung') then
        if v_b ? 'meldung' then
          raise exception 'Keine Berechtigung — die Meldung von Sakra/Team bleibt, korrigiert wird daneben (%)', v_k
            using errcode = '42501';
        end if;
        v_neu := jsonb_set(v_neu, array[v_k], v_b || jsonb_build_object('meldung', v_a -> 'meldung'));
        v_neu_an := true;
      end if;
    end if;
  end loop;
  if v_neu_an then new.value := v_neu::text; end if;
  return new;
end $function$;
revoke all on function public.app_state_ist_pruefung_garde() from public, anon, authenticated;

-- Après trg_15_app_state_ma_eigene (la clé), avant trg_16 (la part du domaine).
drop trigger if exists trg_15z_app_state_ist_pruefung on public.app_state;
create trigger trg_15z_app_state_ist_pruefung
  before insert or update on public.app_state
  for each row execute function public.app_state_ist_pruefung_garde();
