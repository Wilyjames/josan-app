-- =============================================================================
-- 20261218595200_v2_l2_konflikt_gedeckt (compte 2, C2-PATCHS-SQL, 19.12.2026) — CORRECTIF F40 S3.
-- Relecture : docs/plan-1217/audit/RELECTURE-C1-POSE-M.md S3 (banc PGlite S3, branche reprise/c2-relecture-c1-pose-m-1219).
-- Bug : 20261218525000:82-87 — tagesbericht_traeger_am rend art = 'ungedeckt' AUSSI pour un conflit (deux titulaires d'une fonction
--   non partagée, konflikt: true) ; le tick L2 ouvre alors « Funktion ungedeckt — Vertretung oder Übergabe klären » pour une
--   fonction couverte deux fois.
-- Correctif : CREATE OR REPLACE de public.v2_befund_l2_ticken, corps de 20261218540300 (F45, casts sûrs) À L'IDENTIQUE, plus une
--   condition au ④ : « and not konflikt ». Un fait déjà ouvert pour un conflit n'est plus dit par la source : le tick suivant le
--   ferme (règle existante « fermer ce que la source ne dit plus »). Le conflit garde son traitement dans le Tagesbericht.
--   Clé AUS : {aus:true}, rien lu (inchangé).
-- PRÉREQUIS : 20261218540300_v2_ticks_datum_sicher.sql (fenêtre DOSSIER) appliquée avant — ce corps la contient.
-- Signature, droits, job inchangés. Aucune table, aucune colonne, aucun DELETE, aucune porte de droits, aucune lecture de paie.
-- Inverse : supabase/rollback/20261218595200_v2_l2_konflikt_gedeckt_inverse.sql (le corps de 20261218540300).
-- =============================================================================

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
           case when split_part(n.quelle_id, ':', 3) ~ '^\d{4}-\d{2}-\d{2}$' then public.v2_datum_oder_null(split_part(n.quelle_id, ':', 3)) end frist,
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
       and not coalesce((x.t ->> 'konflikt')::boolean, false)   -- S3 (correctif 20261218595200) : deux titulaires = couvert, pas « ungedeckt »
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
