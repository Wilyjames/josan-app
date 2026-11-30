-- =============================================================================
-- M9 L5-v2 (30.11.2026) · H1 / C21 — « AU FEHLT » CALCULÉ AUSSI PAR LE SERVEUR (interrupteur AUS).
-- =============================================================================
-- CONSTAT : les relances d'une Krankmeldung accordée sans AU (3, 7, 14 jours ; à 14 jours la Verwaltung et le
--  Lohn) ne partent que d'un NAVIGATEUR du bureau (AbwesenheitWaechter.jsx, monté par App.jsx l.5568) : si aucun
--  bureau n'ouvre l'app, rien ne sonne, et rien ne se retire quand l'AU arrive.
--
-- LA RÈGLE N'EST PAS NEUVE : c'est celle du client, recopiée sans changer ni un délai ni un mot.
--  src/modules/abwesenheit/logic.js —
--   · krankOhneAU (l.390) : typ « krank », status « genehmigt », deletedAt faux (antragInKraft = abwesenheitInKraft,
--     regeln.js:32), SANS AU (krankMitAU, regeln.js:16 : fileId non vide après trim, ou auVorhanden === true), von posé ;
--     tage = jours CALENDAIRES de Berlin depuis von (berlinTageDiff), au moins 0 ; l'étage le plus haut atteint ;
--     clos (abgeschlossen) quand bis (ou von) est passé de plus de AU_ABSCHLUSS_TAGE = 30 jours ;
--   · AU_MAHN_STUFEN (l.342) : 3 normal « AU-Bescheinigung fehlt noch », 7 wichtig « … seit einer Woche offen »,
--     14 kritisch « … seit zwei Wochen offen », avec leurs textes ;
--   · auMahnungen (l.464) : id « au-fehlt:<antragId>:<stufe> » vers ma:<maId> (maId = la fiche de
--     app:stammdaten.mitarbeiter au même nom, trim + minuscules, la dernière l'emporte), texte « <texte> (<von> – <bis>) »
--     en JJ.MM.AAAA, ziel {tab: antr} ; à 14 jours, « au-fehlt:<id>:14:<rolle> » vers dispo:verwaltung et dispo:lohn
--     (AU_ESKALATION_EMPFAENGER), wichtig, « <Name>: <von> – <bis> — seit über 14 Tagen ohne AU. Bitte klären. »,
--     ziel {view: abwesenheiten} ;
--   · la priorité « normal » s'écrit « info », comme glocke_senden la range (20261123190000, v_prio).
--  Les mêmes ids que le navigateur : une cloche déjà posée par lui n'est pas doublée (notification_upsert,
--  on conflict (empfaenger_id, quelle_id)), et une réémission à l'identique n'écrit rien.
--  LA SORTIE (n°266, AbwesenheitWaechter.jsx:74, raeumeAuf) : une cloche « au-fehlt:% » (typ au_fehlt) qui n'est plus
--  dans le soll — AU reçue, Antrag retiré, étage franchi, dossier clos — est retirée (zurueckgezogen_am, jamais de DELETE).
--  Comme le navigateur : rien n'est jugé si state:antraege est vide ou illisible, ou si la liste du personnel l'est.
--  Une date qui n'est pas « AAAA-MM-JJ » (après coupe à 10) : le navigateur seul en juge, le serveur ne pose rien.
--  Le texte ne nomme JAMAIS la pièce ni un diagnostic (il ne lit que les dates, le nom et l'étage).
--
-- CE QUE POSE CETTE MIGRATION :
--  ① public._au_fehlt_soll(p_antraege jsonb, p_mitarbeiter jsonb, p_jetzt timestamptz) — la RÈGLE, pure.
--  ② public.au_fehlt_server_ticken(p_jetzt timestamptz, p_morgens boolean) — le TICK :
--    · inerte (rien lu, rien écrit) tant que read_from["abwesenheit:au_fehlt_server_1130"] <> "an" ;
--    · inerte si waechter_uhr.aktiv = false (le schalter des cloches serveur, 20261120233000) ;
--    · p_morgens = true : ne tourne qu'à 06:xx heure de Berlin ;
--    · chaque cloche du soll, chez chaque profil de glocke_empfaenger(an), par la porte EXISTANTE
--      public.notification_upsert (appelée, jamais modifiée) ; puis la sortie.
--  AUCUN cron joué ici (aucun tick existant ne se greffe à l'identique sans réécrire son corps). La coordination
--  le pose, après l'allumage :
--    select cron.schedule('au-fehlt-server', '7 4,5 * * *', $job$ select public.au_fehlt_server_ticken(now(), true) $job$);
-- DROITS : SECURITY DEFINER, search_path '' ; revoke public, anon, authenticated ; grant service_role seulement.
-- Aucun DELETE, aucun DROP, aucun droit nouveau sur une table. Rejouable : create or replace.
-- ROLLBACK : supabase/rollback/20261130170000_abwesenheit_au_fehlt_server_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- Banc : src/__tests__/l5/au-fehlt-server-pglite.test.js
-- =============================================================================

-- ------------------------------------------------------------
-- ① LA RÈGLE (pure : les Anträge, le personnel et l'heure entrent, le soll sort)
-- ------------------------------------------------------------
create or replace function public._au_fehlt_soll(p_antraege jsonb, p_mitarbeiter jsonb, p_jetzt timestamptz default now())
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  a        jsonb;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_von_t  text;
  v_bis_t  text;
  v_von    date;
  v_bis    date;
  v_tage   int;
  v_stufe  int;
  v_prio   text;
  v_titel  text;
  v_satz   text;
  v_raum   text;
  v_name   text;
  v_ma     text;
  v_cle    text;
  v_rolle  text;
begin
  if jsonb_typeof(p_antraege) <> 'array' then return; end if;
  for a in select x from jsonb_array_elements(p_antraege) x where jsonb_typeof(x) = 'object' loop
    if a -> 'typ' is distinct from '"krank"'::jsonb or a -> 'status' is distinct from '"genehmigt"'::jsonb then continue; end if;
    -- deletedAt faux (JS : absent, null, false, "", 0)
    if not (a -> 'deletedAt' is null or a -> 'deletedAt' in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb)) then continue; end if;
    -- krankMitAU : fileId non vide après trim, ou auVorhanden === true
    if a -> 'auVorhanden' = 'true'::jsonb then continue; end if;
    if a -> 'fileId' is not null and jsonb_typeof(a -> 'fileId') <> 'null'
       and (jsonb_typeof(a -> 'fileId') <> 'string' or btrim(a ->> 'fileId', E' \t\r\n\f\v') <> '') then continue; end if;
    if jsonb_typeof(a -> 'id') not in ('string', 'number') or coalesce(a ->> 'id', '') = '' then continue; end if;
    -- tag(x) = String(x || "").slice(0, 10) ; bis || von
    v_von_t := case when jsonb_typeof(a -> 'von') = 'string' then left(a ->> 'von', 10) end;
    if coalesce(v_von_t, '') = '' then continue; end if;
    v_bis_t := case when jsonb_typeof(a -> 'bis') = 'string' and a ->> 'bis' <> '' then left(a ->> 'bis', 10) else v_von_t end;
    v_von := null; v_bis := null;
    begin
      if v_von_t ~ '^\d{4}-\d{2}-\d{2}$' and to_char(v_von_t::date, 'YYYY-MM-DD') = v_von_t then v_von := v_von_t::date; end if;
      if v_bis_t ~ '^\d{4}-\d{2}-\d{2}$' and to_char(v_bis_t::date, 'YYYY-MM-DD') = v_bis_t then v_bis := v_bis_t::date; end if;
    exception when others then v_von := null; v_bis := null;
    end;
    if v_von is null or v_bis is null then continue; end if;   -- une autre forme : le navigateur seul en juge
    v_tage := greatest(0, v_heute - v_von);
    v_stufe := case when v_tage >= 14 then 14 when v_tage >= 7 then 7 when v_tage >= 3 then 3 end;
    if v_stufe is null then continue; end if;          -- trop tôt : la liste suffit
    if v_heute - v_bis > 30 then continue; end if;      -- AU_ABSCHLUSS_TAGE : dossier clos, plus de relance
    v_cle := 'au-fehlt:' || (a ->> 'id') || ':' || v_stufe::text;
    v_raum := to_char(v_von, 'DD.MM.YYYY') || ' – ' || to_char(v_bis, 'DD.MM.YYYY');
    v_prio := case v_stufe when 14 then 'kritisch' when 7 then 'wichtig' else 'info' end;
    v_titel := case v_stufe when 14 then 'AU-Bescheinigung seit zwei Wochen offen'
                            when 7 then 'AU-Bescheinigung seit einer Woche offen'
                            else 'AU-Bescheinigung fehlt noch' end;
    v_satz := case v_stufe when 14 then 'Bitte umgehend nachreichen oder mit der Verwaltung klären.'
                           when 7 then 'Ohne AU bleibt die Krankmeldung unbelegt.'
                           else 'Bitte reiche die Arbeitsunfähigkeitsbescheinigung nach.' end;
    -- le nom tel que le gabarit JS l'écrit (`${f.name}`) ; la clé de rapprochement : trim + minuscules
    v_name := case when a -> 'name' is null then 'undefined' when jsonb_typeof(a -> 'name') = 'null' then 'null' else a ->> 'name' end;
    -- maId : la fiche au même nom (String(name).trim().toLowerCase()), la dernière l'emporte (new Map) ; `if (maId)` :
    -- une chaîne non vide, un nombre non nul, true
    v_ma := null;
    if jsonb_typeof(p_mitarbeiter) = 'array' then
      select case when jsonb_typeof(m -> 'id') = 'string' and m ->> 'id' <> '' then m ->> 'id'
                  when jsonb_typeof(m -> 'id') = 'number' and (m ->> 'id')::numeric <> 0 then m ->> 'id'
                  when m -> 'id' = 'true'::jsonb then 'true' end into v_ma
        from jsonb_array_elements(p_mitarbeiter) with ordinality z(m, n)
       where jsonb_typeof(m) = 'object'
         and ((jsonb_typeof(m -> 'name') = 'string' and m ->> 'name' <> '') or (jsonb_typeof(m -> 'name') = 'number' and (m ->> 'name')::numeric <> 0))
         and lower(btrim(m ->> 'name')) = lower(btrim(case when jsonb_typeof(a -> 'name') in ('string', 'number') then a ->> 'name' else '' end))
       order by n desc limit 1;
    end if;
    if v_ma is not null then
      o_an := 'ma:' || v_ma; o_quelle := left(v_cle, 160); o_prio := v_prio; o_titel := v_titel;
      o_text := v_satz || ' (' || v_raum || ')'; o_ziel := '{"tab": "antr"}'::jsonb;
      return next;
    end if;
    if v_stufe >= 14 then
      foreach v_rolle in array array['verwaltung', 'lohn'] loop
        o_an := 'dispo:' || v_rolle; o_quelle := left(v_cle || ':' || v_rolle, 160); o_prio := 'wichtig';
        o_titel := 'AU-Bescheinigung seit zwei Wochen offen';
        o_text := v_name || ': ' || v_raum || ' — seit über 14 Tagen ohne AU. Bitte klären.';
        o_ziel := '{"view": "abwesenheiten"}'::jsonb;
        return next;
      end loop;
    end if;
  end loop;
end $$;
revoke execute on function public._au_fehlt_soll(jsonb, jsonb, timestamptz) from public, anon, authenticated;
grant execute on function public._au_fehlt_soll(jsonb, jsonb, timestamptz) to service_role;

-- ------------------------------------------------------------
-- ② LE TICK
-- ------------------------------------------------------------
create or replace function public.au_fehlt_server_ticken(p_jetzt timestamptz default now(), p_morgens boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_an      boolean;
  v_antr    jsonb;
  v_sd      jsonb;
  v_ma      jsonb;
  m         record;
  e         uuid;
  v_n       int;
  v_soll    text[] := '{}';
  v_zahl    int := 0;
  v_gesetzt int := 0;
  v_ohne    int := 0;
  v_weg     int := 0;
  v_vor     int;
  v_alt     text := coalesce(current_setting('josan.intern', true), '');
begin
  -- l'interrupteur (AUS = rien, ni lu ni écrit)
  v_an := coalesce((select c.value ->> 'abwesenheit:au_fehlt_server_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);
  if not v_an then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if p_morgens and extract(hour from (p_jetzt at time zone 'Europe/Berlin')) <> 6 then
    return jsonb_build_object('lauf', 'nicht_jetzt');
  end if;
  if to_regclass('public.waechter_uhr') is not null
     and not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;
  -- les sources, comme le navigateur : vide ou illisible = rien n'est jugé (ni posé, ni retiré)
  begin
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb into v_antr
      from public.app_state a where a.key = 'state:antraege';
  exception when others then v_antr := null;
  end;
  begin
    select regexp_replace(s.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb into v_sd
      from public.app_state s where s.key = 'app:stammdaten';
  exception when others then v_sd := null;
  end;
  v_ma := case when jsonb_typeof(v_sd) = 'object' and jsonb_typeof(v_sd -> 'mitarbeiter') = 'array' then v_sd -> 'mitarbeiter' end;
  if jsonb_typeof(v_antr) is distinct from 'array' or jsonb_array_length(v_antr) = 0
     or v_ma is null or jsonb_array_length(v_ma) = 0 then
    return jsonb_build_object('lauf', 'ohne_quelle');
  end if;

  perform set_config('josan.intern', 'on', true);
  for m in select * from public._au_fehlt_soll(v_antr, v_ma, p_jetzt) loop
    v_zahl := v_zahl + 1;
    v_soll := v_soll || m.o_quelle;
    v_n := 0;
    for e in select * from public.glocke_empfaenger(m.o_an) loop
      v_n := v_n + 1;
      select count(*) into v_vor from public.notifications x where x.empfaenger_id = e and x.quelle_id = m.o_quelle;
      perform public.notification_upsert(e, 'au_fehlt', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text,
                                         m.o_ziel, m.o_quelle, null, false);
      if v_vor = 0 then v_gesetzt := v_gesetzt + 1; end if;
    end loop;
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  -- LA SORTIE (raeumeAuf, n°266) : ce qui n'est plus dans le soll se retire, jamais un DELETE
  update public.notifications n
     set zurueckgezogen_am = now()
   where n.typ = 'au_fehlt'
     and n.quelle_id like 'au-fehlt:%'
     and n.zurueckgezogen_am is null
     and not (n.quelle_id = any (v_soll));
  get diagnostics v_weg = row_count;
  perform set_config('josan.intern', v_alt, true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', v_zahl, 'gesetzt', v_gesetzt,
    'ohne_empfaenger', v_ohne, 'zurueckgezogen', v_weg);
end $$;
comment on function public.au_fehlt_server_ticken(timestamptz, boolean) is
  'M9 L5-v2 (30.11.2026) : les relances « AU fehlt » (3/7/14 jours, escalade Verwaltung + Lohn) posées par le serveur, mêmes ids et textes que le navigateur (abwesenheit/logic.js auMahnungen), par notification_upsert ; retire celles qui ne sont plus dues. Sous read_from["abwesenheit:au_fehlt_server_1130"] = "an".';
revoke execute on function public.au_fehlt_server_ticken(timestamptz, boolean) from public, anon, authenticated;
grant execute on function public.au_fehlt_server_ticken(timestamptz, boolean) to service_role;
