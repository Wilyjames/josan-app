-- =============================================================================
-- AUDIT A2 (30.11.2026) · TÜV — LE SERVEUR POSE LES CLOCHES DE L'ÉCHÉANCE, CHAQUE MATIN À 06:00 (BERLIN).
-- =============================================================================
-- CONSTAT (prod, agrégats, 30.11) :
--  · la cloche fz_tuev du palier 7 d'un véhicule au TÜV du 30.11 (id fz-tuev:<fz>:<date>:7:<an>,
--    FuhrparkWaechter.jsx:65) a été retirée À TORT le 27.11 (lecture tombée servie comme une flotte vide) ;
--  · le correctif du 28.11 (fp.lesefehler) empêche un nouveau retrait, mais la garde anti-résurrection
--    (glocke:keine_auferstehung_1064 = an ; glocke_senden 20261123190000 l.247-248, notification_upsert
--    20261124030000) refuse la réémission À L'IDENTIQUE ;
--  · résultat mesuré : 0 cloche fz_tuev active en prod, 1 véhicule au TÜV AUJOURD'HUI ;
--  · et rien ne sonne si aucun navigateur du bureau n'est ouvert.
--  · fz_bedarf : 99 cloches actives de la semaine du 16.11 (semaine entièrement passée) — la sentinelle du
--    navigateur ne les a jamais retirées.
--
-- CE QUE POSE CETTE MIGRATION :
--  ① public._fz_tuev_soll(p_s jsonb, p_jetzt timestamptz, p_leitung_ruht boolean) — la RÈGLE, pure, traduite
--    de FuhrparkWaechter.jsx + fuhrpark/tuevGlocke.js + logic.js#tuevMeldungStufen/#fuhrparkGlockeEmpfaenger :
--    paliers 30, 7, 0 (jour J, NOUVEAU, aussi côté navigateur) et « abgelaufen » ; seul le palier le plus
--    profond (Audit 09-M1) ; jour de BERLIN ; véhicules stillgelegt exclus. Le palier 60 reste au navigateur.
--    Même id (fz-tuev:<fz>:<tuevBis>:<30|7|0|abgelaufen>:<an>), même titre, même texte (date JJ.MM.AAAA),
--    même priorité (hoch → wichtig, comme glocke_senden), même ziel, MÊMES DESTINATAIRES :
--    dispo:fuhrpark, dispo:chefin, et le conducteur — celui du dernier protocole non révoqué s'il est une
--    Übernahme (FP.2), sinon, TÜV expiré seulement, le miroir `mitarbeiterId` (09-M2).
--    La Leitung (dispo:chefin) se tait au palier 30 SEULEMENT quand la famille fahrzeug_tuev_laeuft_ab est
--    au repos (C4, tagesbericht_vorrat_ruhe, k97p R3) — ② le dit, sans compte connecté.
--  ② public._fz_tuev_leitung_ruht(p_jetzt) — le calcul de tagesbericht_vorrat_ruhe() (20261126110000),
--    à l'identique SAUF la porte du compte (tagesbericht_konto : le tick n'a pas de session), réduit à la
--    seule famille TÜV. Une pièce absente ou une erreur → false (la Leitung est prévenue : jamais moins).
--  ③ public.fuhrpark_glocken_ticken(p_jetzt, p_morgens) — le TICK :
--    · inerte si waechter_uhr.aktiv = false (le schalter des cloches serveur, 20261120233000) ;
--    · p_morgens = true (le job) : ne tourne qu'à 06:xx heure de Berlin (le job tape 04:00 et 05:00 UTC :
--      une seule des deux tombe à 06:00 Berlin, été comme hiver) ;
--    · lit state:fuhrpark, pose chaque cloche de ① chez chaque profil de glocke_empfaenger(an), avec `an`
--      renseigné, `on conflict (empfaenger_id, quelle_id) do nothing` : IDEMPOTENT (rejouer = 0 ligne), ne
--      réécrit JAMAIS une cloche du navigateur (pas de ping-pong, pas de « non lu » refait), et ne ressuscite
--      JAMAIS une ligne retirée (même règle que la garde 1064) ;
--    · un retrait à tort n'efface plus l'échéance : le palier suivant (0, puis abgelaufen) a SON id et naît ;
--    · fz_bedarf : retire (zurueckgezogen_am, jamais de DELETE) les cloches d'une semaine ENTIÈREMENT passée
--      (lundi + 6 < aujourd'hui, Berlin) — le navigateur ne garde que la semaine en cours et la suivante.
--  ④ pg_cron « fuhrpark-glocken » '0 4,5 * * *' → fuhrpark_glocken_ticken(now(), true).
--  ⑤ le nettoyage des fz_bedarf périmées, UNE fois, ici (même règle que ③). Attendu en prod au 30.11 : 99.
-- CE QU'ELLE NE FAIT PAS : aucun retrait de cloche TÜV (le navigateur garde sa sortie, n°266) ; aucun droit
--  nouveau ; aucune clé read_from ; aucun DELETE ; waechter_uhr_ticken() et ses familles intouchés.
-- DROITS : ①②③ SECURITY DEFINER, search_path '' ; exécutables par PERSONNE (revoke public, anon,
--  authenticated, service_role) ; seul le job les appelle.
-- Rejouable : create or replace ; cron.schedule remplace un job du même nom ; ⑤ ne retouche rien deux fois.
-- ROLLBACK (jamais de DELETE de cloche) :
--   select cron.unschedule('fuhrpark-glocken');
--   drop function if exists public.fuhrpark_glocken_ticken(timestamptz, boolean);
--   drop function if exists public._fz_tuev_soll(jsonb, timestamptz, boolean);
--   drop function if exists public._fz_tuev_leitung_ruht(timestamptz);
--   -- ⑤ (si vraiment voulu) : update public.notifications set zurueckgezogen_am = null
--   --   where typ = 'fz_bedarf' and zurueckgezogen_am = '<instant de la pose>';
-- Banc : src/__tests__/audit-c2/fuhrpark-tuev-server-tick-pglite.test.js
-- =============================================================================

-- ------------------------------------------------------------
-- ① LA RÈGLE (pure : le magasin et l'heure entrent, la liste « soll » sort)
-- ------------------------------------------------------------
create or replace function public._fz_tuev_soll(p_s jsonb, p_jetzt timestamptz default now(), p_leitung_ruht boolean default false)
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  f        jsonb;
  p        jsonb;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_id     text;
  v_roh    text;
  v_bis    date;
  v_tage   int;
  v_ab     boolean;
  v_stufe  int;
  v_key    text;
  v_bez    text;
  v_datum  text;
  v_ma     text;
  v_emp    text[];
  v_an     text;
  -- norm() (fuhrparkRein.js) : un tableau nu = la liste des véhicules
  v_fz     jsonb := case when jsonb_typeof(p_s) = 'array' then p_s
                         when jsonb_typeof(p_s -> 'fahrzeuge') = 'array' then p_s -> 'fahrzeuge' else '[]'::jsonb end;
  v_pr     jsonb := case when jsonb_typeof(p_s) = 'object' and jsonb_typeof(p_s -> 'protokolle') = 'array'
                         then p_s -> 'protokolle' else '[]'::jsonb end;
begin
  for f in select x from jsonb_array_elements(v_fz) x where jsonb_typeof(x) = 'object' loop
    if jsonb_typeof(f -> 'status') = 'string' and f ->> 'status' = 'stillgelegt' then continue; end if;
    v_id := case when jsonb_typeof(f -> 'id') in ('string', 'number') then f ->> 'id' end;
    if coalesce(v_id, '') = '' then continue; end if;
    v_roh := case when jsonb_typeof(f -> 'tuevBis') = 'string' then f ->> 'tuevBis' end;
    if coalesce(v_roh, '') = '' then continue; end if;
    -- le JOUR de Berlin (logic.js#tageBisBerlin) : une date nue est ce jour ; un horodatage, son jour à Berlin.
    -- Toute autre forme : le navigateur seul en juge (le serveur ne pose rien plutôt que de deviner).
    v_bis := null;
    begin
      if v_roh ~ '^\d{4}-\d{2}-\d{2}$' then
        v_bis := v_roh::date;
      elsif v_roh ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$' then
        v_bis := (v_roh::timestamptz at time zone 'Europe/Berlin')::date;
      end if;
    exception when others then v_bis := null;
    end;
    if v_bis is null then continue; end if;
    v_tage := v_bis - v_heute;
    v_ab := v_tage < 0;
    v_stufe := case when v_ab then 7 when v_tage = 0 then 0 when v_tage <= 7 then 7 when v_tage <= 30 then 30 end;
    if v_stufe is null then continue; end if;   -- 31 jours et plus : le palier 60 reste au navigateur
    v_key := 'fz-tuev:' || v_id || ':' || v_roh || ':' || case when v_ab then 'abgelaufen' else v_stufe::text end;
    -- `${f.kennzeichen}${f.name ? " · " + f.name : ""}` — le gabarit JS, valeur absente comprise
    v_bez := case when f -> 'kennzeichen' is null then 'undefined'
                  when jsonb_typeof(f -> 'kennzeichen') = 'null' then 'null'
                  else f ->> 'kennzeichen' end
          || case when jsonb_typeof(f -> 'name') = 'string' and f ->> 'name' <> '' then ' · ' || (f ->> 'name') else '' end;
    v_datum := to_char(v_bis, 'DD.MM.YYYY');
    -- les destinataires (logic.js#fuhrparkGlockeEmpfaenger), dans l'ordre fixe du navigateur
    v_emp := array['dispo:fuhrpark', 'dispo:chefin'];
    select x into p from jsonb_array_elements(v_pr) with ordinality z(x, n)
     where jsonb_typeof(x) = 'object' and x -> 'fahrzeugId' = f -> 'id'
       and (x -> 'widerrufen' is null or x -> 'widerrufen' in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb))
     order by n desc limit 1;
    -- FP.2 : le dernier protocole non révoqué, s'il est une Übernahme, nomme le conducteur (clean(maId)) ;
    -- 09-M2 : sinon, TÜV expiré seulement, le miroir `mitarbeiterId`
    v_ma := case when p ->> 'art' = 'uebernahme'
                 then nullif(btrim(regexp_replace(coalesce(p ->> 'maId', ''), '\s+', ' ', 'g')), '') end;
    if v_ma is null and v_ab then
      v_ma := nullif(btrim(regexp_replace(coalesce(f ->> 'mitarbeiterId', ''), '\s+', ' ', 'g')), '');
    end if;
    if v_ma is not null then v_emp := v_emp || ('ma:' || v_ma); end if;
    -- C4 (vorratRuhe.js#ruheEmpfaenger) : la Leitung se tait au palier 30 seulement
    if p_leitung_ruht and not v_ab and v_stufe = 30 then
      v_emp := array_remove(v_emp, 'dispo:chefin');
    end if;
    foreach v_an in array v_emp loop
      o_an := v_an;
      o_quelle := left(v_key || ':' || v_an, 160);   -- glocke_senden coupe à 160
      o_prio := case when v_ab or v_stufe <= 7 then 'kritisch' else 'wichtig' end;
      o_titel := case when v_ab then 'TÜV ist ABGELAUFEN' when v_stufe = 0 then 'TÜV läuft HEUTE ab'
                      when v_stufe <= 7 then 'TÜV läuft JETZT ab' else 'TÜV-Termin planen' end;
      o_text := v_bez || ' — ' || case when v_ab then 'TÜV ist ABGELAUFEN (' || v_datum || ').'
                                     when v_stufe = 0 then 'TÜV läuft HEUTE ab (' || v_datum || ').'
                                     when v_stufe = 7 then 'TÜV läuft in weniger als 1 Woche ab (' || v_datum || ').'
                                     else 'TÜV läuft in weniger als 1 Monat ab (' || v_datum || ').' end;
      o_ziel := case when v_an like 'ma:%' then '{"tab": "profil"}'::jsonb else '{"view": "fzwartung"}'::jsonb end;
      return next;
    end loop;
  end loop;
end $$;
revoke execute on function public._fz_tuev_soll(jsonb, timestamptz, boolean) from public, anon, authenticated, service_role;

-- ------------------------------------------------------------
-- ② LA LEITUNG SE TAIT-ELLE AU PALIER 30 ? (tagesbericht_vorrat_ruhe, sans la porte du compte)
-- ------------------------------------------------------------
create or replace function public._fz_tuev_leitung_ruht(p_jetzt timestamptz default now())
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
begin
  if not (public.tagesbericht_vorrat_an() and public.tagesbericht_vorrat_ruhe_an()) then
    return false;
  end if;
  -- N1 : le week-end et un férié de RP, aucune cloche ne se tait
  if extract(isodow from v_heute) >= 6
     or v_heute = any (coalesce(public.tagesbericht_feiertage_rp(extract(year from v_heute)::int), '{}'::date[])) then
    return false;
  end if;
  return exists (
    select 1
      from (select g.typ, g.funktion_id
              from public.tagesbericht_signale g
             where g.aktiv
            union all
            select d ->> 'typ', d ->> 'funktion_id'
              from jsonb_array_elements(public.tagesbericht_vorrat_standard()) d
             where not exists (select 1 from public.tagesbericht_signale g where g.typ = d ->> 'typ')) s
      join public.tagesbericht_funktionen f on f.id = s.funktion_id and f.archiviert_am is null
     where s.typ = 'fahrzeug_tuev_laeuft_ab'
       and s.typ = any (public.tagesbericht_vorrat_ruhe_familien())
       and not public.tagesbericht_vorrat_ist_lohn(s.typ)
       and exists (select 1
                     from public.tagesbericht_zuordnungen z
                     join public.profiles pr on pr.id = z.profil_id and coalesce(pr.aktiv, true)
                    where z.funktion_id = s.funktion_id and z.art = 'haupt' and z.archiviert_am is null
                      and z.gueltig_ab <= v_heute and (z.gueltig_bis is null or z.gueltig_bis >= v_heute)));
exception when others then
  return false;   -- une pièce du Tagesbericht absente : la Leitung est prévenue (jamais moins de cloches)
end $$;
revoke execute on function public._fz_tuev_leitung_ruht(timestamptz) from public, anon, authenticated, service_role;

-- ------------------------------------------------------------
-- ③ LE TICK
-- ------------------------------------------------------------
create or replace function public.fuhrpark_glocken_ticken(p_jetzt timestamptz default now(), p_morgens boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_roh     text;
  v_s       jsonb;
  v_ruht    boolean;
  m         record;
  e         uuid;
  v_id      uuid;
  v_n       int;
  v_soll    int := 0;
  v_gesetzt int := 0;
  v_ohne    int := 0;
  v_bedarf  int := 0;
  v_bfehler text;
  v_heute   date := (p_jetzt at time zone 'Europe/Berlin')::date;
begin
  if p_morgens and extract(hour from (p_jetzt at time zone 'Europe/Berlin')) <> 6 then
    return jsonb_build_object('lauf', 'nicht_jetzt');
  end if;
  if to_regclass('public.waechter_uhr') is not null
     and not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  perform set_config('josan.intern', 'on', true);   -- la garde des colonnes laisse passer le serveur lui-même

  -- ── TÜV ──
  select s.value::text into v_roh from public.app_state s where s.key = 'state:fuhrpark';
  begin
    v_s := case when v_roh is null or btrim(v_roh) = '' then null else v_roh::jsonb end;
  exception when others then
    v_s := null;
  end;
  if v_s is not null then
    v_ruht := public._fz_tuev_leitung_ruht(p_jetzt);
    for m in select * from public._fz_tuev_soll(v_s, p_jetzt, v_ruht) loop
      v_soll := v_soll + 1;
      v_n := 0;
      for e in select * from public.glocke_empfaenger(m.o_an) loop
        v_n := v_n + 1;
        v_id := null;
        insert into public.notifications as n
          (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
        values (e, m.o_an, 'fz_tuev', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, m.o_quelle, null)
        on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
        returning n.id into v_id;
        if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
      end loop;
      if v_n = 0 then v_ohne := v_ohne + 1; end if;
    end loop;
  end if;

  -- ── fz_bedarf d'une semaine entièrement passée ──
  begin
    update public.notifications n
       set zurueckgezogen_am = now()
     where n.typ = 'fz_bedarf'
       and n.quelle_id like 'fz-bedarf:%'
       and n.zurueckgezogen_am is null
       and (case when split_part(n.quelle_id, ':', 2) ~ '^\d{4}-\d{2}-\d{2}$'
                 then split_part(n.quelle_id, ':', 2)::date end) + 6 < v_heute;
    get diagnostics v_bedarf = row_count;
  exception when others then
    v_bfehler := sqlerrm;
  end;

  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', case when v_s is null then 'ohne_fuhrpark' else 'gelaufen' end,
    'tuev_soll', v_soll, 'tuev_gesetzt', v_gesetzt, 'tuev_ohne_empfaenger', v_ohne,
    'bedarf_zurueckgezogen', v_bedarf, 'bedarf_fehler', v_bfehler);
end $$;
comment on function public.fuhrpark_glocken_ticken(timestamptz, boolean) is
  'Audit A2 (30.11.2026) : les cloches TÜV (paliers 30, 7, 0, abgelaufen) posées par le serveur, idempotent, jamais une résurrection ; fz_bedarf des semaines passées retirées. Job pg_cron fuhrpark-glocken, 06:00 Berlin.';
revoke execute on function public.fuhrpark_glocken_ticken(timestamptz, boolean) from public, anon, authenticated, service_role;

-- ------------------------------------------------------------
-- ④ LE TAKT : 04:00 et 05:00 UTC ; la fonction ne tourne qu'à 06:xx Berlin (une des deux, été comme hiver)
-- ------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('fuhrpark-glocken', '0 4,5 * * *',
      $job$ select public.fuhrpark_glocken_ticken(now(), true) $job$);
  else
    raise notice 'pg_cron absent — job "fuhrpark-glocken" à planifier au staging/prod.';
  end if;
end $$;

-- ------------------------------------------------------------
-- ⑤ UNE FOIS : les fz_bedarf d'une semaine entièrement passée (attendu en prod au 30.11 : 99, semaine du 16.11)
-- ------------------------------------------------------------
do $$
begin
  perform set_config('josan.intern', 'on', true);
  update public.notifications n
     set zurueckgezogen_am = now()
   where n.typ = 'fz_bedarf'
     and n.quelle_id like 'fz-bedarf:%'
     and n.zurueckgezogen_am is null
     and (case when split_part(n.quelle_id, ':', 2) ~ '^\d{4}-\d{2}-\d{2}$'
               then split_part(n.quelle_id, ':', 2)::date end) + 6 < (now() at time zone 'Europe/Berlin')::date;
  perform set_config('josan.intern', '', true);
end $$;
