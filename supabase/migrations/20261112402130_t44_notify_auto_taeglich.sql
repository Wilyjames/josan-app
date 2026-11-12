-- =============================================================================
-- T44 · 12.11.2026 — RAPPELS QUOTIDIENS AUTOMATIQUES AU SALARIÉ (ET AU PORTEUR
-- D'UNE TÂCHE) : UNTERWEISUNG FÄLLIG, LN À SIGNER, TODO, ÉCHÉANCE DE DOCUMENT.
-- =============================================================================
-- CONSTAT (lu sur la prod @bcf6e6d236) : le lot E6 (20261105040000…040300,
--  050100) sonne déjà côté serveur, mais PAR PALIERS : Unterweisung à J-14, J-3,
--  J ; LN à signer à J+2 et J+4 (deux rappels au plus) ; document à ses
--  paliers. Entre deux paliers, rien. Les rappels Todo n'ont AUCUN émetteur
--  serveur : ils ne partent que sur un clic (todo/erinnerungenAusloesen.js).
--
-- CE QUE CETTE MIGRATION AJOUTE (rien n'est retiré, aucun module client changé) :
--  · notify_auto_taeglich_soll(jour) : un objet = une ligne
--      uw   : chaque Unterweisung maßgeblich (uw_massgeblich) qui échoit dans
--             0..14 jours, par salarié ;
--      ln   : chaque demande « LN zur Unterschrift » VIVANTE (famille
--             ln-zur-unterschrift:*, hors rappels :erinnerung:*), née avant ce
--             jour — E6 la retire dès que signée, refusée, remplacée ;
--      todo : chaque tâche de state:koordination.todos ouverte, échue
--             (massgeblicheFrist ≤ jour, jour de Berlin), au porteur (règle
--             aufgabenErinnerungen : dispo:<rôle> si le rôle est un profil
--             existant, sinon konto:<besitzerId>) ;
--      dok  : chaque échéance de document de la personne (dok_ablauf_ma_soll,
--             adresse ma:<id> seulement : le bureau garde ses paliers).
--  · notify_auto_taeglich(jour) : sonne chaque objet UNE fois par jour.
--      CLÉ D'IDEMPOTENCE : quelle_id = auto-taeglich:<jour>:<objet>, unique par
--      (empfaenger_id, quelle_id) ; un second passage le même jour ne crée rien.
--      PAS DE DOUBLE CLOCHE : un objet que son émetteur d'origine a déjà fait
--      sonner CE jour (palier E6, demande LN, clic Todo « aufgabe:<id>:erinnerung »)
--      est sauté.
--      UNE SEULE OUVERTE : les rappels auto-taeglich des jours précédents encore
--      vivants sont retirés (zurueckgezogen_am, jamais supprimés).
--  · INTERRUPTEUR : app_config.read_from["notify:auto_taeglich"], ÉTEINT par
--      défaut (absent = « aus »). Éteint : la fonction rend {lauf:"aus"} sans
--      lire ni écrire — l'app d'aujourd'hui à l'identique. A l'allume après la
--      preuve : read_from["notify:auto_taeglich"] = "an".
--  · pg_cron « notify-auto-taeglich », 06:41 UTC, APRÈS ma-fristen-glocken
--      (06:23) : les retraits E6 du jour sont faits avant le rappel.
--
-- ROLLBACK :
--   select cron.unschedule('notify-auto-taeglich');
--   drop function if exists public.notify_auto_taeglich(date);
--   drop function if exists public.notify_auto_taeglich_soll(date);
-- Banc : src/__tests__/t44/t44-notify-auto-taeglich-pglite.test.js
-- =============================================================================

create or replace function public.notify_auto_taeglich_soll(p_heute date default null)
returns table (objekt text, an text, typ text, prioritaet text, titel text, text text, ziel jsonb, daten jsonb, schon_heute text)
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  v_heute date := coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date);
  v_koord jsonb; t jsonb; v_frist jsonb; v_tag date; v_rolle text; v_id text; v_an text; v_titel text;
begin
  -- ① Unterweisung fällig (0..14 jours)
  return query
    select 'uw:' || m.schulung_id || ':' || m.ablauf_roh || ':ma:' || m.ma, 'ma:' || m.ma, 'unterweisung_faellig',
           case when m.tage <= 3 then 'wichtig' else 'info' end,
           case when m.tage = 0 then 'Deine Unterweisung läuft heute ab' else 'Deine Unterweisung läuft bald ab' end,
           coalesce(nullif(m.thema, ''), 'Unterweisung') || ' — gültig bis ' || to_char(m.ablauf, 'DD.MM.YYYY')
             || ' · Bitte vereinbare die Auffrischung mit der Verwaltung.',
           '{"tab": "profil"}'::jsonb,
           jsonb_build_object('schulungId', m.schulung_id, 'ablaufAm', m.ablauf_roh, 'auto', 'taeglich'),
           'uw-faellig:' || m.schulung_id || ':' || m.ablauf_roh || ':%'
      from public.uw_massgeblich(v_heute) m
     where m.tage between 0 and 14 and coalesce(m.ma, '') <> '';

  -- ② LN à signer : la demande vivante, née avant ce jour
  return query
    select distinct on (n.quelle_id, n.an)
           'ln:' || n.quelle_id, n.an, 'ln_unterschrift_angefordert', 'wichtig',
           'Erinnerung: Leistungsnachweis zur Unterschrift', n.text, n.ziel,
           coalesce(n.daten, '{}'::jsonb) || jsonb_build_object('auto', 'taeglich'),
           replace(replace(n.quelle_id, '%', '\%'), '_', '\_') || '%'
      from public.notifications n
     where n.quelle_id like 'ln-zur-unterschrift:%' and n.quelle_id not like '%:erinnerung:%'
       and n.zurueckgezogen_am is null and coalesce(n.an, '') <> ''
       and (n.created_at at time zone 'Europe/Berlin')::date < v_heute
     order by n.quelle_id, n.an, n.created_at;

  -- ③ Todo échu, au porteur (aufgabenErinnerungen)
  begin
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb -> 'todos' into v_koord
      from public.app_state a where a.key = 'state:koordination';
  exception when others then v_koord := null;                                 -- illisible → rien (n°266)
  end;
  if v_koord is not null and jsonb_typeof(v_koord) = 'array' then
    for t in select e from jsonb_array_elements(v_koord) e where jsonb_typeof(e) = 'object' loop
      if coalesce(t ->> 'status', '') not in ('offen', 'zugewiesen', 'in_arbeit', 'blockiert', 'unzureichend') then continue; end if;
      v_frist := case when t ->> 'organisationStatus' = 'akzeptiert' and coalesce(t ->> 'organisationDeadline', '') <> ''
                      then t -> 'organisationDeadline' else t -> 'deadline' end;
      v_tag := public.e6_js_berlin_tag(v_frist);
      if v_tag is null or v_tag > v_heute then continue; end if;
      v_id := btrim(coalesce(t ->> 'id', ''));
      if v_id = '' then continue; end if;
      v_rolle := btrim(coalesce(t ->> 'besitzerRolle', ''));
      v_an := null;
      if v_rolle <> '' and exists (select 1 from public.profiles p
                                    where p.drole = v_rolle or v_rolle = any (coalesce(p.droles, '{}'))) then
        v_an := 'dispo:' || v_rolle;
      elsif btrim(coalesce(t ->> 'besitzerId', '')) <> '' then
        v_an := 'konto:' || btrim(t ->> 'besitzerId');
      end if;
      if v_an is null then continue; end if;
      v_titel := btrim(coalesce(t ->> 'titel', ''));
      objekt := 'todo:' || v_id; an := v_an; typ := 'aufgabe_erinnerung';
      prioritaet := case when v_tag < v_heute then 'wichtig' else 'info' end;
      titel := case when v_tag < v_heute then 'Aufgabe überfällig' else 'Aufgabe heute fällig' end;
      text := case when v_tag < v_heute then 'Aufgabe überfällig seit ' || to_char(v_tag, 'DD.MM.YYYY') || ': ' || v_titel
                   else 'Aufgabe heute fällig: ' || v_titel end;
      ziel := '{"view": "todos"}'::jsonb;
      daten := jsonb_build_object('aufgabeId', v_id, 'auto', 'taeglich');
      schon_heute := 'aufgabe:' || replace(replace(v_id, '%', '\%'), '_', '\_') || ':erinnerung';
      return next;
    end loop;
  end if;

  -- ④ Échéance d'un document de la personne (la donnée du lot E6)
  return query
    select 'dok:' || s.quelle_id, s.an, s.typ, s.prioritaet, s.titel, s.text, s.ziel,
           coalesce(s.daten, '{}'::jsonb) || jsonb_build_object('auto', 'taeglich'),
           replace(replace(s.quelle_id, '%', '\%'), '_', '\_')
      from public.dok_ablauf_ma_soll(v_heute) s
     where s.an like 'ma:%' and s.an <> 'ma:*';                               -- la personne, pas le bureau
end $$;
revoke all on function public.notify_auto_taeglich_soll(date) from public, anon, authenticated;

create or replace function public.notify_auto_taeglich(p_heute date default null)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_heute date := coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date);
  v_praefix text := 'auto-taeglich:' || to_char(coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date), 'YYYY-MM-DD') || ':';
  s record; r jsonb; v_n int;
  v_soll int := 0; v_geschr int := 0; v_unver int := 0; v_gesprungen int := 0; v_zurueck int := 0;
  v_arten jsonb := '{}'::jsonb; v_art text;
begin
  if coalesce((select c.value ->> 'notify:auto_taeglich' from public.app_config c where c.key = 'read_from'), 'aus') <> 'an' then
    return jsonb_build_object('lauf', 'aus');
  end if;
  -- une seule ouverte : les rappels des jours précédents se retirent (jamais supprimés)
  perform set_config('josan.intern', 'on', true);
  update public.notifications n set zurueckgezogen_am = now()
   where n.zurueckgezogen_am is null and n.quelle_id like 'auto-taeglich:%' and n.quelle_id not like v_praefix || '%';
  get diagnostics v_n = row_count; v_zurueck := v_n;
  for s in select * from public.notify_auto_taeglich_soll(v_heute) loop
    v_soll := v_soll + 1;
    -- l'émetteur d'origine a déjà sonné cet objet aujourd'hui : on ne double pas
    if exists (select 1 from public.notifications x
                where x.quelle_id like s.schon_heute and x.quelle_id not like 'auto-taeglich:%'
                  and x.an = s.an and x.zurueckgezogen_am is null
                  and (x.created_at at time zone 'Europe/Berlin')::date = v_heute) then
      v_gesprungen := v_gesprungen + 1; continue;
    end if;
    r := public.e6_glocke_setzen(s.an, left(v_praefix || s.objekt, 160), s.typ, s.prioritaet, s.titel, s.text, s.ziel, s.daten);
    v_geschr := v_geschr + (r ->> 'geschrieben')::int;
    v_unver := v_unver + (r ->> 'unveraendert')::int;
    v_art := split_part(s.objekt, ':', 1);
    v_arten := v_arten || jsonb_build_object(v_art, coalesce((v_arten ->> v_art)::int, 0) + (r ->> 'geschrieben')::int);
  end loop;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'tag', v_heute, 'soll', v_soll, 'geschrieben', v_geschr,
    'unveraendert', v_unver, 'schon_heute', v_gesprungen, 'zurueckgezogen', v_zurueck, 'arten', v_arten);
end $$;
revoke all on function public.notify_auto_taeglich(date) from public, anon, authenticated;
comment on function public.notify_auto_taeglich(date) is
  'T44 (12.11.2026) : rappels quotidiens automatiques — Unterweisung fällig, LN à signer, Todo échu, échéance de document ; une cloche par objet et par jour (quelle_id auto-taeglich:<jour>:<objet>). Interrupteur read_from["notify:auto_taeglich"], éteint par défaut.';

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('notify-auto-taeglich', '41 6 * * *',
      $job$ select public.notify_auto_taeglich() $job$);
  else
    raise notice 'pg_cron absent — job "notify-auto-taeglich" à activer au staging/prod.';
  end if;
end $$;
