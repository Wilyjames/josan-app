-- =============================================================================
-- 20261218525000 · V2-TERRAIN LOT L2 (plan 1217, audit §12 docs/plan-1217/audit/AUDIT-10-5-12.md) — LES QUATRE LIGNES « BEFUND »
-- DU §12.1 DEVIENNENT DES ÉVÉNEMENTS DU SERVEUR. Clé concept:v2_befund_l2_1218 (AUS par défaut).
-- Fiche : docs/schalter/concept-v2-befund-l2-1218.md.
--
-- PRINCIPE : RIEN N'EST RECALCULÉ. Chaque ligne a déjà sa vérité au serveur ; ce tick la REFLÈTE en fait du Zwilling :
--  · fahrer_fehlt          / fahrzeug    ← cloche « fahrgemeinschaft_fahrer_fehlt » (id fahrt-fahrer-fehlt:<maId>:<tag>, posée par
--                                          handfahrtGlocken1121.js, retirée au retour du Fahrer) ; réf = empreinte md5 de l'id
--                                          (le maId ne sort pas), frist = le jour de l'id ;
--  · unterkunft_weg        / unterkunft  ← cloche uk-belegt:<maId>:<aufenthaltId> réécrite « Aufenthalt entfernt »
--                                          (aufenthaltEntfernen.js) ; réf = l'id du séjour seul ;
--  · lv_knapp              / lv_position ← cloches serveur lv-verbrauch:<projekt>:<los>:<rôle> (n3_lv_verbrauch_ticken,
--                                          20261213200000) ; réf = <projekt>:<los> ;
--  · verantwortlich_fehlt  / funktion    ← la règle serveur tagesbericht_traeger_am(funktion, jour) (20261125200000) : art
--                                          « ungedeckt », jour ouvré, fonction en vigueur ; aujourd'hui (Berlin).
--  Ouvert tant que la source le dit ; FERMÉ quand elle ne le dit plus (cloche retirée ou réécrite, fonction de nouveau portée) ;
--  rouvert si elle le redit. Ni nom, ni maId, ni texte de cloche, ni motif d'absence : un type, une référence, un jour.
--
-- CE QUE POSE CETTE MIGRATION :
--  ① la contrainte zwilling_fakten_objekt_art_check accepte « funktion » (liste de 20261213730000 + funktion) ;
--  ② v2_befund_l2_an() ; ③ v2_befund_l2_ticken(p_jetzt) — service_role seul ; clé AUS → {aus:true}, RIEN lu, RIEN écrit ;
--     écrit SEULEMENT zwilling_fakten (quelle « ereignis », id `ereignis:<art>:<objet>:<ref>`, la forme de la porte) ;
--  ④ le job pg_cron « v2-befund-l2 » (*/15), retiré puis reposé (idempotent).
-- AUCUNE fonction existante redéfinie, aucune table, aucun DELETE, aucune donnée de paie (tagesbericht_traeger_am ne rend que
--  le porteur et l'art ; le motif d'une absence n'est jamais lu ici).
-- INVERSE : supabase/rollback/20261218525000_v2_befund_l2_inverse.sql.
-- BANC : src/modules/v2/propagation/__tests__/befund-l2-pglite.test.js
-- =============================================================================

alter table public.zwilling_fakten drop constraint if exists zwilling_fakten_objekt_art_check;
alter table public.zwilling_fakten add constraint zwilling_fakten_objekt_art_check
  check (objekt_art is null or objekt_art in ('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft', 'ln', 'dokument', 'projekt', 'ablauf', 'material', 'funktion'));

create or replace function public.v2_befund_l2_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'concept:v2_befund_l2_1218' from public.app_config c where c.key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_befund_l2_an() from public, anon, authenticated;
grant execute on function public.v2_befund_l2_an() to service_role;

create or replace function public.v2_befund_l2_ticken(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  r record;
  v_heute date;
  v_auf int := 0;
  v_zu int := 0;
  v_n int := 0;
  v_ist jsonb;
begin
  if not public.v2_befund_l2_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_heute := (p_jetzt at time zone 'Europe/Berlin')::date;

  -- la liste du tick : chaque constat de la source, maintenant → [{ art, objekt_art, ref, frist, titel, inhaber }]
  select coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) into v_ist from (
    -- ① Fahrer fällt aus : la cloche non retirée (une ligne par destinataire → une par id)
    select 'fahrer_fehlt' art, 'fahrzeug' objekt_art, 'fg-' || left(md5(n.quelle_id), 16) ref,
           case when split_part(n.quelle_id, ':', 3) ~ '^\d{4}-\d{2}-\d{2}$' then split_part(n.quelle_id, ':', 3)::date end frist,
           'Fahrer fällt aus — Mitfahrer und Rückfahrt prüfen' titel, array['fahrgemeinschaft', 'fuhrpark', 'einsatzleiter'] inhaber
      from public.notifications n
     where n.typ = 'fahrgemeinschaft_fahrer_fehlt' and n.zurueckgezogen_am is null and n.quelle_id like 'fahrt-fahrer-fehlt:%'
     group by n.quelle_id
    union all
    -- ② Unterkunft fehlt : la DERNIÈRE version de la cloche du séjour dit « Aufenthalt entfernt », non retirée
    select 'unterkunft_weg', 'unterkunft', x.aid, null::date, 'Unterkunft fehlt — Nächte und Ersatz prüfen', array['unterkunft', 'einsatzleiter', 'fahrgemeinschaft']
      from (select distinct on (n.quelle_id) n.quelle_id, split_part(n.quelle_id, ':', 3) aid, n.titel, n.zurueckgezogen_am
              from public.notifications n
             where n.quelle_id like 'uk-belegt:%'
             order by n.quelle_id, n.created_at desc) x
     where x.titel = 'Aufenthalt entfernt' and x.zurueckgezogen_am is null and x.aid ~ '^[A-Za-z0-9_.-]{1,80}$'
    union all
    -- ③ LV-Menge knapp : une cloche serveur ouverte par position (projet + Los)
    select 'lv_knapp', 'lv_position', split_part(n.quelle_id, ':', 2) || ':' || split_part(n.quelle_id, ':', 3), null::date,
           'LV-Menge knapp — Restmenge und Nachtrag prüfen', array['projektmanager', 'lnb']
      from public.notifications n
     where n.quelle_id like 'lv-verbrauch:%' and n.zurueckgezogen_am is null
       and split_part(n.quelle_id, ':', 2) ~ '^[A-Za-z0-9_.-]{1,60}$' and split_part(n.quelle_id, ':', 3) ~ '^[A-Za-z0-9_.-]{1,60}$'
     group by 3
    union all
    -- ④ Funktion ungedeckt : la règle du serveur, aujourd'hui (Berlin), jour ouvré, fonction en vigueur
    select 'verantwortlich_fehlt', 'funktion', f.id, v_heute, 'Funktion ungedeckt — Vertretung oder Übergabe klären', array['teamleiter', 'chefin']
      from public.tagesbericht_funktionen f
      cross join lateral (select public.tagesbericht_traeger_am(f.id, v_heute) t) x
     where f.archiviert_am is null
       and x.t ->> 'art' = 'ungedeckt' and coalesce((x.t ->> 'werktag')::boolean, false) and coalesce((x.t ->> 'in_kraft')::boolean, false)
  ) q;

  -- ouvrir / rouvrir ce que la source dit
  for r in select distinct on (i.art, i.ref) i.* from jsonb_to_recordset(v_ist) i(art text, objekt_art text, ref text, frist date, titel text, inhaber text[]) order by i.art, i.ref loop
    insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, daten)
    values (lower('ereignis:' || r.art || ':' || r.objekt_art || ':' || r.ref), 'ereignis', r.art, r.art, r.objekt_art, r.ref, r.titel, r.frist,
            'orange', r.inhaber, jsonb_build_object('l2', true))
    on conflict (id) do update
      set letzte_am = p_jetzt, frist = excluded.frist, offen = true, geschlossen_am = null
    where z.daten ? 'l2';
    v_auf := v_auf + 1;
  end loop;

  -- fermer ce que la source ne dit plus (seulement les faits nés ici)
  update public.zwilling_fakten z set offen = false, geschlossen_am = p_jetzt
   where z.quelle = 'ereignis' and z.offen and z.daten ? 'l2'
     and z.herkunft in ('fahrer_fehlt', 'unterkunft_weg', 'lv_knapp', 'verantwortlich_fehlt')
     and not exists (select 1 from jsonb_to_recordset(v_ist) i(art text, ref text) where i.art = z.herkunft and lower(i.ref) = lower(z.objekt_ref));
  get diagnostics v_n = row_count;
  v_zu := v_n;

  return jsonb_build_object('aus', false, 'gemeldet', v_auf, 'geschlossen', v_zu);
end;
$$;
revoke all on function public.v2_befund_l2_ticken(timestamptz) from public, anon, authenticated;
grant execute on function public.v2_befund_l2_ticken(timestamptz) to service_role;
comment on function public.v2_befund_l2_ticken(timestamptz) is
  'V2 L2 (18.12.2026) : reflète en faits du Zwilling (quelle ereignis) fahrer_fehlt, unterkunft_weg, lv_knapp, verantwortlich_fehlt depuis les cloches et la règle serveur existantes. Clé concept:v2_befund_l2_1218 ; AUS : {aus:true}, rien lu. Job pg_cron v2-befund-l2.';

do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null
       and exists (select 1 from cron.job where jobname = 'v2-befund-l2') then
      perform cron.unschedule('v2-befund-l2');
    end if;
    perform cron.schedule('v2-befund-l2', '*/15 * * * *', $c$ select public.v2_befund_l2_ticken(now()) $c$);
  else
    raise notice 'pg_cron absent — job "v2-befund-l2" à planifier au staging/prod.';
  end if;
end
$job$;
