-- =============================================================================
-- LOHN 18.11.2026 (ticket M6, défaut de paie confirmé CTRL) — LE MOIS CLOS FERMÉ AU SERVEUR POUR LA
-- BESTÄTIGUNG (state:conf2) ET LA DURCHFÜHRUNG (state:durchfuehrung).
-- =============================================================================
-- CONSTAT (R9, lecture statique du staging) : la garde de mois clos ne couvrait que plan:week:*
-- (20261112431130) ; le refus « mois clos » de la Durchführung n'existait que dans l'écran
-- (korrekturKontext). Une écriture directe (REST, client ancien, rejeu hors ligne) sous des claims
-- de compte pouvait changer la Bestätigung ou la Durchführung d'une Schicht d'un mois clos — deux
-- faits que la paie lit (torBestaetigt, wirkungVon).
--
-- LE GESTE (additif) : un déclencheur BEFORE INSERT OR UPDATE sur app_state, clés state:conf2 et
-- state:durchfuehrung (et demo:). Même moule que trg_17_lohn_monat_nachweis (20261111429810) :
--   · seules les sessions de COMPTE sont jugées (claims présents, rôle ≠ service_role) ;
--   · seule la DIFFÉRENCE est jugée : pour chaque « <weekTag>_<nom> » et chaque Schicht
--     « b<bi>:t<d>[:p<pi>] » de `schichten` dont l'entrée naît, disparaît ou change, le jour de la
--     Schicht = lundi de la semaine (plan:week:<tag>.monday, sinon le tag « dd.mm-dd.mm.yy » ou ISO)
--     + d ; si son mois est clos (public.lohnmonat_geschlossen, la source de la paie et de la garde
--     du plan) → 42501 « Monat … ist abgeschlossen ». Les entrées inchangées d'un mois clos passent ;
--     un jour illisible n'est pas jugé ici (les autres gardes en jugent).
--   · Réouverture officielle (Abschluss « wieder öffnen ») : le mois n'est plus clos → l'écriture passe.
-- 5a (ticket M6) — LE CHEMIN DES RPC : schicht_bestaetigen / schicht_ablehnen / woche_bestaetigen
-- (rpc_schicht_antwort, 20261106150600) écrivent la TABLE public.zuweisungen, pas state:conf2. Même
-- garde, même interrupteur : déclencheur BEFORE INSERT OR UPDATE trg_17_lohn_monat_zuweisung.
--   · sessions de COMPTE seulement (claims, rôle ≠ service_role) ; une écriture INDUITE (déclencheur d'une
--     autre table) est jugée comme une écriture directe (R-a, M3) : l'absence approuvée qui passe une Schicht
--     verte d'un mois clos en « pendeln » (presence_genehmigt_pruefen) → 42501 ; la version de Schicht induite
--     (aktuelle_schicht_version) ne touche aucune colonne de Bestätigung et passe ; une cascade ON DELETE n'est
--     pas un UPDATE ;
--   · seule la DIFFÉRENCE d'une colonne de Bestätigung est jugée (status, bestaetigte_version,
--     antwort_am, ablehnungsgrund, quelle, whatsapp_validiert_von) ; aktuelle_schicht_version,
--     verbucht_*, fahrzeug_id… ne le sont pas ; un INSERT « offen » sans réponse n'est pas jugé ;
--   · le jour = schichten.datum (de la nouvelle ET, si elle change, de l'ancienne Schicht) ; mois
--     clos → 42501, même message.
-- INTERRUPTEUR : app_config.read_from["lohn:monat_zu_conf2_durchfuehrung_1118"] = "an" ; absent / autre = AUS
-- = aujourd'hui, au caractère près (la fonction rend `new` avant toute lecture).
-- AUCUN DELETE, aucune donnée touchée, aucun droit retiré par la seule pose. REJOUABLE.
-- ROLLBACK : drop trigger trg_17_lohn_monat_conf2_ds on public.app_state ;
--            drop trigger trg_17_lohn_monat_zuweisung on public.zuweisungen ;
--            drop function public.lohn_monat_zuweisung_garde(), public.lohn_monat_conf2_ds_garde(), public.lohn_schicht_tag(text, text, text),
--                          public.lohn_monat_zu_conf2_ds_an();
-- =============================================================================

create or replace function public.lohn_monat_zu_conf2_ds_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'lohn:monat_zu_conf2_durchfuehrung_1118' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.lohn_monat_zu_conf2_ds_an() from public, anon;
grant execute on function public.lohn_monat_zu_conf2_ds_an() to authenticated, service_role;
comment on function public.lohn_monat_zu_conf2_ds_an() is
  'LOHN 20261118140000 : interrupteur read_from["lohn:monat_zu_conf2_durchfuehrung_1118"] = "an" (AUS par défaut) de la garde de mois clos sur state:conf2 et state:durchfuehrung.';

-- Le jour d'une Schicht : lundi de la semaine (plan:week:<tag>.monday, sinon le tag) + t<d>. null si illisible.
create or replace function public.lohn_schicht_tag(p_wk text, p_sk text, p_vor text default '')
returns date
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_tag  text;
  v_m    text[];
  v_d    int;
  v_week jsonb;
  v_mon  date;
  v_jso  int;
  v_jmo  int;
begin
  if p_wk is null or strpos(p_wk, '_') < 2 then return null; end if;
  v_tag := left(p_wk, strpos(p_wk, '_') - 1);
  v_m := regexp_match(coalesce(p_sk, ''), '^b\d{1,4}:t(\d{1,4})');
  if v_m is null then return null; end if;
  v_d := v_m[1]::int;
  begin
    select s.value::jsonb into v_week from public.app_state s where s.key = coalesce(p_vor, '') || 'plan:week:' || v_tag;
  exception when others then v_week := null;
  end;
  if jsonb_typeof(v_week) = 'object' then
    begin
      v_mon := ((v_week ->> 'monday')::timestamptz at time zone 'Europe/Berlin')::date;
    exception when others then v_mon := null;
    end;
  end if;
  if v_mon is null then
    v_m := regexp_match(v_tag, '^(\d{1,2})\.(\d{1,2})-(\d{1,2})\.(\d{1,2})\.(\d{2})$');
    if v_m is not null then
      v_jso := 2000 + v_m[5]::int;
      v_jmo := case when v_m[2]::int > v_m[4]::int then v_jso - 1 else v_jso end;
      begin v_mon := make_date(v_jmo, v_m[2]::int, v_m[1]::int); exception when others then v_mon := null; end;
    elsif v_tag ~ '^\d{4}-\d{2}-\d{2}$' then
      begin v_mon := v_tag::date; exception when others then v_mon := null; end;
    end if;
  end if;
  if v_mon is null then return null; end if;
  return v_mon + v_d;
end;
$$;
revoke all on function public.lohn_schicht_tag(text, text, text) from public, anon, authenticated;
grant execute on function public.lohn_schicht_tag(text, text, text) to service_role;

create or replace function public.lohn_monat_conf2_ds_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_vor    text := case when new.key like 'demo:%' then 'demo:' else '' end;
  v_alt    jsonb;
  v_neu    jsonb;
  v_sa     jsonb;
  v_sn     jsonb;
  v_tag    date;
  v_monat  text;
  w        record;
  s        record;
begin
  if not public.lohn_monat_zu_conf2_ds_an() then return new; end if;
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  begin
    v_neu := new.value::jsonb;
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb
                  else (select a.value::jsonb from public.app_state a where a.key = new.key) end;
  exception when others then return new;   -- illisible : les autres gardes en jugent
  end;
  if coalesce(jsonb_typeof(v_neu), '') <> 'object' then v_neu := '{}'::jsonb; end if;
  if coalesce(jsonb_typeof(v_alt), '') <> 'object' then v_alt := '{}'::jsonb; end if;
  for w in
    select coalesce(a.key, n.key) wk, a.value av, n.value nv
      from jsonb_each(v_alt) a full join jsonb_each(v_neu) n on a.key = n.key
     where a.value is distinct from n.value
  loop
    v_sa := case when jsonb_typeof(w.av -> 'schichten') = 'object' then w.av -> 'schichten' else '{}'::jsonb end;
    v_sn := case when jsonb_typeof(w.nv -> 'schichten') = 'object' then w.nv -> 'schichten' else '{}'::jsonb end;
    for s in
      select coalesce(x.key, y.key) sk
        from jsonb_each(v_sa) x full join jsonb_each(v_sn) y on x.key = y.key
       where x.value is distinct from y.value
    loop
      v_tag := public.lohn_schicht_tag(w.wk, s.sk, v_vor);
      continue when v_tag is null;
      v_monat := to_char(v_tag, 'YYYY-MM');
      if public.lohnmonat_geschlossen(v_monat, v_vor) then
        raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen', v_monat
          using errcode = '42501';
      end if;
    end loop;
  end loop;
  return new;
end;
$$;
revoke all on function public.lohn_monat_conf2_ds_garde() from public, anon, authenticated;

drop trigger if exists trg_17_lohn_monat_conf2_ds on public.app_state;
create trigger trg_17_lohn_monat_conf2_ds
  before insert or update on public.app_state
  for each row when (new.key in ('state:conf2', 'demo:state:conf2', 'state:durchfuehrung', 'demo:state:durchfuehrung'))
  execute function public.lohn_monat_conf2_ds_garde();

-- 5a : la même garde sur le chemin des RPC de Bestätigung (table zuweisungen).
create or replace function public.lohn_monat_zuweisung_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text;
  v_datum  date;
  v_monat  text;
begin
  if not public.lohn_monat_zu_conf2_ds_an() then return new; end if;
  v_claims := coalesce(current_setting('request.jwt.claims', true), '');
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if tg_op = 'UPDATE' then
    if (new.status, new.bestaetigte_version, new.antwort_am, new.ablehnungsgrund, new.quelle, new.whatsapp_validiert_von, new.schicht_id)
       is not distinct from
       (old.status, old.bestaetigte_version, old.antwort_am, old.ablehnungsgrund, old.quelle, old.whatsapp_validiert_von, old.schicht_id) then
      return new;                                           -- aucune Bestätigung ne change : pas jugé
    end if;
  elsif new.status = 'offen' and new.bestaetigte_version is null and new.antwort_am is null then
    return new;                                             -- INSERT sans réponse : affaire du plan, pas de la paie
  end if;
  for v_datum in
    select s.datum from public.schichten s
     where s.id = new.schicht_id or (tg_op = 'UPDATE' and s.id = old.schicht_id)
  loop
    continue when v_datum is null;
    v_monat := to_char(v_datum, 'YYYY-MM');
    if public.lohnmonat_geschlossen(v_monat, '') then
      raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen', v_monat
        using errcode = '42501';
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function public.lohn_monat_zuweisung_garde() from public, anon, authenticated;

drop trigger if exists trg_17_lohn_monat_zuweisung on public.zuweisungen;
create trigger trg_17_lohn_monat_zuweisung
  before insert or update on public.zuweisungen
  for each row execute function public.lohn_monat_zuweisung_garde();
