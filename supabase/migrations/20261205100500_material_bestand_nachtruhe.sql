-- =============================================================================
-- 20261205100500 · AUDIT GLOCKE (M12, 05.12.2026) — D6, décision M3 08:47Z : « Mindestbestand » se tait la nuit, sans rien perdre.
-- =============================================================================
-- CONSTAT : le job material-bestand passe chaque heure ('47 * * * *'), jour et nuit ; une cloche (et son push) pouvait
--  partir à 03:47.
-- CE QUE POSE CETTE MIGRATION : material_bestand_ticken redéfinie À L'IDENTIQUE de 20261205100400, plus : entre 20:00 et
--  06:00 heure de Berlin (été comme hiver), une cloche qui NAÎT, REVIENT (ligne retirée, contenu changé) ou se ROUVRE
--  (priorité qui monte, D5) porte sichtbar_ab = 06:00 Berlin suivant. La colonne existe (20261106140000) : la cloche du
--  navigateur la masque avant l'heure (notifications/logic.js), push_faellige_beanspruchen / push_uhr_ticken ne poussent
--  pas avant, et la fenêtre de 6 h compte depuis sichtbar_ab : AUCUNE cloche perdue, elle apparaît et part à 06:00.
--  Le jour : sichtbar_ab = null (immédiat), comme avant. Le passage de nuit fait le reste comme avant (chiffre en place,
--  sortie) : une cloche déjà visible ne disparaît pas.
-- CE QU'ELLE NE FAIT PAS : aucun DELETE ; aucun droit nouveau ; le job garde son horaire ; _mat_bestand_soll intouchée ;
--  le déclencheur notifications_sichtbar_ab_aus_daten n'est pas sollicité (daten reste nul : la colonne est posée).
-- DROITS : SECURITY DEFINER, search_path '' ; exécutable par PERSONNE. Rejouable : create or replace.
-- INVERSE : supabase/rollback/20261205100500_material_bestand_nachtruhe_inverse.sql (la fonction de 20261205100400)
-- Banc : src/__tests__/m12-audit-glocke-1205/bestand-nachtruhe-pglite.test.js
-- =============================================================================

create or replace function public.material_bestand_ticken(p_jetzt timestamptz default now())
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_t0      timestamptz := clock_timestamp();
  v_roh     text;
  v_m       jsonb;
  v_an      text;
  v_tr      uuid;
  r         record;
  e         uuid;
  v_id      uuid;
  v_n       int;
  v_soll    text[] := '{}';
  v_schon   int := 0;
  v_neu     int := 0;
  v_gesetzt int := 0;
  v_ohne    int := 0;
  v_kappe   int := 0;
  v_weg     int := 0;
  v_max     constant int := 500;
  v_1064    boolean;
  v_offen   jsonb;
  v_sollj   jsonb;
  v_emp     uuid[];
  v_ab      timestamptz;
begin
  if not coalesce((select c.value ->> 'material:bestand_niedrig_server_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if to_regclass('public.waechter_uhr') is null
     or not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;
  select s.value::text into v_roh from public.app_state s where s.key = 'state:material';
  if v_roh is null or btrim(v_roh) = '' then return jsonb_build_object('lauf', 'ohne_material'); end if;
  begin
    v_m := v_roh::jsonb;
  exception when others then
    return jsonb_build_object('lauf', 'nicht_gelesen');
  end;
  if jsonb_typeof(v_m) <> 'object' then return jsonb_build_object('lauf', 'nicht_gelesen'); end if;
  -- n°266 : jamais de balayage sur un magasin vide (pas lu = rien)
  if jsonb_typeof(v_m -> 'inventar') is distinct from 'array' or jsonb_array_length(v_m -> 'inventar') = 0 then
    return jsonb_build_object('lauf', 'leer');
  end if;
  v_1064 := coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an' from public.app_config c where c.key = 'read_from'), false);

  -- D4 (audit M12 05.12, décision M3) : TOUS les profils Material, comme le navigateur (MaterialWaechter, geste) le faisait —
  -- plus le seul porteur du jour de material_logistik (v_tr reste nul : la réponse dit « dispo:material »)
  v_an := 'dispo:material';
  -- D6 (audit M12 05.12, décision M3) : la NUIT (20:00–06:00, heure de Berlin) aucune cloche ne s'affiche et aucun push ne part :
  -- ce qui naît ou se rouvre la nuit porte sichtbar_ab = 06:00 Berlin suivant (la cloche l'ignore avant, push_* aussi). Rien n'est perdu.
  v_ab := case when extract(hour from (p_jetzt at time zone 'Europe/Berlin')) >= 20
               then (((p_jetzt at time zone 'Europe/Berlin')::date + 1) + time '06:00') at time zone 'Europe/Berlin'
               when extract(hour from (p_jetzt at time zone 'Europe/Berlin')) < 6
               then ((p_jetzt at time zone 'Europe/Berlin')::date + time '06:00') at time zone 'Europe/Berlin' end;

  -- UNE lecture de ce qui sonne déjà (cloche non retirée de cette famille, tout type, tout destinataire) et UNE
  -- résolution des destinataires : le passage reste sous la seconde à volume
  select coalesce(jsonb_object_agg(x.q, true), '{}'::jsonb) into v_offen
    from (select distinct n.quelle_id q from public.notifications n
           where n.quelle_id like 'material-bestand:%' and n.zurueckgezogen_am is null) x;
  v_emp := array(select g from public.glocke_empfaenger(v_an) g);
  perform set_config('josan.intern', 'on', true);
  -- un même id d'article deux fois dans l'inventaire : une seule sonnerie (la première, dans l'ordre de l'inventaire)
  for r in select d.* from (select distinct on (s.o_quelle) s.* from public._mat_bestand_soll(v_m) with ordinality s
                             order by s.o_quelle, s.ordinality) d order by d.ordinality loop
    v_soll := v_soll || r.o_quelle;
    -- déjà sonné (navigateur, geste ou tick ; tout destinataire) : le chiffre suit en place, aucune seconde cloche
    if v_offen ? r.o_quelle then
      -- D5 (audit M12 05.12, décision M3) : la priorité MONTE (wichtig → kritisch, Bestand 0) : la cloche se ROUVRE — non lue,
      -- non confirmée, en tête (created_at), et repoussée (état push remis à zéro), comme un retour. Sinon : le chiffre suit en place.
      update public.notifications n
         set prioritaet = r.o_prio::public.notification_prioritaet, titel = r.o_titel, text = r.o_text, ziel = r.o_ziel,
             (sichtbar_ab, created_at, gelesen_am, bestaetigt_am, push_gesendet_am, push_ergebnis, push_versuche, push_naechster_versuch, push_beansprucht_bis, push_rest)
               = (select case when s.steigt then v_ab else n.sichtbar_ab end, case when s.steigt then now() else n.created_at end, case when s.steigt then null else n.gelesen_am end,
                         case when s.steigt then null else n.bestaetigt_am end, case when s.steigt then null else n.push_gesendet_am end,
                         case when s.steigt then null else n.push_ergebnis end, case when s.steigt then 0 else n.push_versuche end,
                         case when s.steigt then null else n.push_naechster_versuch end, case when s.steigt then null else n.push_beansprucht_bis end,
                         case when s.steigt then null else n.push_rest end
                    from (select r.o_prio::public.notification_prioritaet > n.prioritaet steigt) s)
       where n.quelle_id = r.o_quelle and n.typ = 'material_bestand_niedrig' and n.zurueckgezogen_am is null
         and (n.prioritaet::text, n.titel, n.text, n.ziel) is distinct from (r.o_prio, r.o_titel, r.o_text, r.o_ziel);
      v_schon := v_schon + 1; continue;
    end if;
    v_neu := v_neu + 1;
    v_n := 0;
    foreach e in array v_emp loop
      v_n := v_n + 1;
      if v_gesetzt >= v_max then v_kappe := v_kappe + 1; continue; end if;
      v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id, sichtbar_ab)
      values (e, v_an, 'material_bestand_niedrig', r.o_prio::public.notification_prioritaet, r.o_titel, r.o_text, r.o_ziel, r.o_quelle, null, v_ab)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null
      do update set
        an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
        titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
        created_at = now(), gelesen_am = null, bestaetigt_am = null, sichtbar_ab = excluded.sichtbar_ab,
        abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
        push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
        push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
      where n.zurueckgezogen_am is not null
        and (not v_1064   -- le fait revient ; n°1064 (audit M12 05.12) : la ligne revient SI son contenu a changé, comme glocke_senden et les meneurs G4
             or (n.typ::text, n.prioritaet::text, n.titel, n.text, n.ziel) is distinct from (excluded.typ::text, excluded.prioritaet::text, excluded.titel, excluded.text, excluded.ziel))
      returning n.id into v_id;
      if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
    end loop;
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;

  -- la sortie (§11.1, raeumeAuf) : ce que la règle n'émet plus est retiré, jamais effacé
  select coalesce(jsonb_object_agg(x, true), '{}'::jsonb) into v_sollj from unnest(v_soll) x;
  update public.notifications n
     set zurueckgezogen_am = now()
   where n.typ = 'material_bestand_niedrig'
     and n.quelle_id like 'material-bestand:%'
     and n.zurueckgezogen_am is null
     and not (v_sollj ? n.quelle_id);
  get diagnostics v_weg = row_count;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'an', case when v_tr is null then 'dispo:material' else 'traeger' end,
    'soll', cardinality(v_soll), 'schon', v_schon, 'neu', v_neu, 'gesetzt', v_gesetzt, 'ohne_empfaenger', v_ohne,
    'gekappt', v_kappe, 'zurueckgezogen', v_weg, 'dauer_ms', round(extract(epoch from clock_timestamp() - v_t0) * 1000, 1));
end $$;
comment on function public.material_bestand_ticken(timestamptz) is
  'M10 lot T4b (04.12.2026) : « Mindestbestand unterschritten » mené par le serveur (règle de MaterialWaechter, mêmes ids) sous material:bestand_niedrig_server_1204, au porteur du jour de material_logistik (sinon dispo:material). AUS = rien lu, rien écrit. Un fait = une sonnerie ; retrait sans DELETE ; plafond 500, dauer_ms. Job pg_cron material-bestand, chaque heure.';
revoke execute on function public.material_bestand_ticken(timestamptz) from public, anon, authenticated, service_role;
