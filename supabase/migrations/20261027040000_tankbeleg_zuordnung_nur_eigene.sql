-- =============================================================================
-- W2 (27.10.2026) — state:tankbelegzuordnung : un salarié n'écrit que la
-- Zuordnung de SES justificatifs
-- =============================================================================
-- BEFUND (DB-Agent, rapport du matin, point ouvert) : le salarié écrit cette
-- clé légitimement (MeineAnfragen → kraftstoff belegEinreichen →
-- zuordnungAendern : la ligne de SON Beleg). Le client relit et fusionne par
-- Beleg sous CAS. Le SERVEUR, lui, laissait remplacer la valeur ENTIÈRE : la
-- matrice d'écriture ne juge que les sessions Dispo (app_state_matrix_urteil
-- rend null hors profil Dispo) et retombe sur app_state_lesbar (vrai pour
-- tous) — un salarié pouvait donc, par REST, écraser ou retirer la Zuordnung
-- des justificatifs des autres.
--
-- LA RÈGLE (déclencheur trg_21, sur le modèle de trg_20 lohnklaerung) :
--  · LIBRES, comme la veille : les autres clés ; sans JWT (migrations, porte
--    SQL) ; service_role ; kraftstoff.bearbeiten ; toute session que la
--    matrice d'écriture juge (un profil Dispo — ln, kraftstoff, dateien… :
--    app_state_schreibbar l'a déjà tranché) ;
--  · le salarié : chaque entrée qui NAÎT, CHANGE ou DISPARAÎT doit être celle
--    d'un Beleg à LUI — Beleg (state:fuelreq.belege) → transaktion → anfrage,
--    dont maId est son id KV (profiles.mitarbeiter_id) ou la même fiche
--    (ma_von_source = eigene_mitarbeiter_id()). Un Beleg introuvable : refus.
--    Ni effacement de la clé, ni renommage ; la version : inchangée ou +1.
-- Mesuré en Production (27.10) : 1 entrée, son Beleg est retrouvé.
--
-- ROLLBACK :
--   drop trigger if exists trg_21_tankbeleg_nur_eigene on public.app_state;
--   drop function if exists public.tankbeleg_zuordnung_nur_eigene();
--   drop function if exists public.tankbeleg_besitzer(text);
-- =============================================================================

-- l'id KV du salarié à qui appartient ce Beleg (null : introuvable)
create or replace function public.tankbeleg_besitzer(p_beleg text)
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with f as (select a.value::jsonb v from public.app_state a
              where a.key = 'state:fuelreq' and public.kv_lesbar(a.value, 'objekt')),
  b as (select x.beleg from f, jsonb_array_elements(public.als_array(f.v -> 'belege')) x(beleg)
         where x.beleg ->> 'id' = p_beleg limit 1),
  t as (select y.tx from f, b, jsonb_array_elements(public.als_array(f.v -> 'transaktionen')) y(tx)
         where y.tx ->> 'id' = b.beleg ->> 'transaktionId' limit 1)
  select z.anfrage ->> 'maId' from f, t, jsonb_array_elements(public.als_array(f.v -> 'anfragen')) z(anfrage)
   where z.anfrage ->> 'id' = t.tx ->> 'anfrageId' limit 1
$$;
revoke all on function public.tankbeleg_besitzer(text) from public, anon, authenticated;

create or replace function public.tankbeleg_zuordnung_nur_eigene()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_claims   text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt_key  text;
  v_neu_key  text;
  v_alt_text text;
  v_alt      jsonb;
  v_neu      jsonb;
  v_ref      text;
  v_ma       uuid;
  v_k        text;
  v_besitzer text;
begin
  if tg_op <> 'INSERT' then v_alt_key := public.app_state_grundschluessel(old.key); end if;
  if tg_op <> 'DELETE' then v_neu_key := public.app_state_grundschluessel(new.key); end if;
  if v_alt_key is distinct from 'state:tankbelegzuordnung' and v_neu_key is distinct from 'state:tankbelegzuordnung' then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;
  if v_claims = ''
     or coalesce(nullif(v_claims, '')::jsonb ->> 'role', '') = 'service_role'
     or public.authorize('kraftstoff.bearbeiten')
     or public.app_state_matrix_urteil(coalesce(new.key, old.key)) is not null then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;

  if tg_op = 'DELETE' then
    raise exception 'Keine Berechtigung — die Tankbeleg-Zuordnungen löscht das Kraftstoff-Büro' using errcode = '42501';
  end if;
  if tg_op = 'UPDATE' and new.key is distinct from old.key then
    raise exception 'Keine Berechtigung — die Tankbeleg-Zuordnungen werden nicht umbenannt' using errcode = '42501';
  end if;
  if tg_op = 'UPDATE' and new.version is distinct from old.version and new.version is distinct from old.version + 1 then
    raise exception 'Keine Berechtigung — die Version der Tankbeleg-Zuordnungen wird nicht verstellt' using errcode = '42501';
  end if;

  -- UPSERT : en INSERT, la ligne existante se relit (piège de PostgREST, trg_20)
  v_alt_text := case when tg_op = 'UPDATE' then old.value
                     else (select s.value from public.app_state s where s.key = new.key) end;
  begin
    v_alt := coalesce(v_alt_text, '{}')::jsonb;
    v_neu := new.value::jsonb;
  exception when others then
    raise exception 'Keine Berechtigung — die Tankbeleg-Zuordnungen sind nicht lesbar, es wird nichts geschrieben' using errcode = '42501';
  end;
  if jsonb_typeof(v_alt) is distinct from 'object' then v_alt := '{}'::jsonb; end if;
  if jsonb_typeof(v_neu) is distinct from 'object' then
    raise exception 'Keine Berechtigung — die Tankbeleg-Zuordnungen sind eine Karte je Beleg' using errcode = '42501';
  end if;

  select nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') into v_ref from public.profiles p where p.id = auth.uid();
  v_ma := public.eigene_mitarbeiter_id();
  for v_k in
    select k from (select jsonb_object_keys(v_alt) k union select jsonb_object_keys(v_neu)) x
     where (v_alt -> k) is distinct from (v_neu -> k)
  loop
    v_besitzer := public.tankbeleg_besitzer(v_k);
    if v_besitzer is null
       or not (v_besitzer = v_ref
               or (v_ma is not null and public.ma_von_source(v_besitzer) = v_ma)) then
      raise exception 'Keine Berechtigung — ein Mitarbeiter ordnet nur seine eigenen Tankbelege zu' using errcode = '42501';
    end if;
  end loop;
  return new;
end $$;
comment on function public.tankbeleg_zuordnung_nur_eigene() is
  'W2 27.10.2026 : sur state:tankbelegzuordnung, une session que la matrice d ecriture ne juge pas (le salarie) '
  'et sans kraftstoff.bearbeiten ne fait naitre, changer ou disparaitre que l entree d un Beleg a lui '
  '(Beleg → transaktion → anfrage.maId). Ni effacement, ni renommage, version inchangee ou +1.';
revoke all on function public.tankbeleg_zuordnung_nur_eigene() from public;
revoke all on function public.tankbeleg_zuordnung_nur_eigene() from anon;
grant execute on function public.tankbeleg_zuordnung_nur_eigene() to authenticated, service_role;

drop trigger if exists trg_21_tankbeleg_nur_eigene on public.app_state;
create trigger trg_21_tankbeleg_nur_eigene
  before insert or update or delete on public.app_state
  for each row execute function public.tankbeleg_zuordnung_nur_eigene();
