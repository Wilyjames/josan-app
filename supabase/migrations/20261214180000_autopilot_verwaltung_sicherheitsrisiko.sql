-- =============================================================================
-- 20261214180000 · Z1 AUTO-VERW (14.12.2026) — « tout tourne seul, sauf la paie » : domaine Verwaltung & Konformität.
-- Lot 1 · LA GARDE DU DOMAINE et LE CANAL D'ALARME « Sicherheitsrisiko » vers la Geschäftsführung (concept §12 :
-- seul l'Arbeitsunfall avait un canal direct vers la GF).
-- =============================================================================
-- CE QUE POSE CETTE MIGRATION (additive ; une des deux clés absente = AUS = l'app d'hier, bit pour bit) :
--  ① public.autopilot_verwaltung_an() — vrai seulement si read_from["autopilot:verw_1214"] = "an" ET la clé
--    maîtresse read_from["zwilling:autopilot_1214"] = "an". Exécutable par personne d'autre que service_role.
--  ② zwilling_ereignis_profile / _titel NE SONT PAS redéfinies : le banc concept-reste-1213 garde que 20261213170000 est la
--    dernière à les poser (garde-fou, non contourné). La sorte « sicherheitsrisiko » a donc sa porte à elle (③), qui écrit
--    le fait dans la file unique (zwilling_fakten, quelle « ereignis ») adressé à la GF seule — à FUSION/Z1 de décider s'il
--    faut un jour l'ajouter à zwilling_ereignis_profile (une ligne : « sicherheitsrisiko » → array['chefin']).
--  ③ public.verw_sicherheitsrisiko_melden(p_objekt_art, p_objekt_ref) — LA PORTE du geste :
--    · clé AUS → 55000, rien lu ni écrit ;
--    · garde de la file (zwilling_zustand_garde : bureau, clé ein_zustand), même format de référence et d'id que
--      zwilling_ereignis_melden ; le fait va dans la file unique (aucun deuxième moteur), « rot », inhaber = {chefin} ;
--    · une cloche « kritisch » va au profil dispo:chefin (glocke_empfaenger), une par fait
--      (quelle_id « sicherheitsrisiko:<fait> », rejeu = rien) ; plafond : 3 cloches de cette sorte par destinataire et par jour ;
--    · une trace au Verlauf (event_log, domaene « verwaltung », aktion « sicherheitsrisiko_gemeldet ») : automatisch, la
--      raison, l'objet ; aucun nom, aucun texte libre.
-- DROITS : SECURITY DEFINER, search_path '' ; ③ exécutable par authenticated (zwilling_zustand_garde vérifie l'appelant :
--  un compte du bureau, clé ein_zustand) ; REVOKE public, anon. Aucune table neuve. Aucun DELETE. Aucune table de paie lue.
-- INVERSE : supabase/rollback/20261214180000_autopilot_verwaltung_sicherheitsrisiko_inverse.sql
-- BANC : src/modules/verwaltung/__tests__/autopilot-verw-1214-pglite.test.js
-- Fiche : docs/schalter/autopilot-verw-1214.md
-- =============================================================================

-- ① la garde du domaine -------------------------------------------------------------------------------------------------
create or replace function public.autopilot_verwaltung_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.autopilot_darf('verw', 1)   -- le lecteur unique d'AUTO (20261214120400) : maîtresse ∧ clé du domaine ; niveau ≥ 1 = toujours (l'alarme §12 est hors niveaux)
     and coalesce((select c.value ->> 'autopilot:verw_1214' from public.app_config c where c.key = 'read_from'), '') = 'an';   -- même lecture, écrite en clair (T12 / ETAT-CIBLE)
$$;
revoke all on function public.autopilot_verwaltung_an() from public, anon, authenticated;
grant execute on function public.autopilot_verwaltung_an() to service_role;

-- ③ la porte du geste ---------------------------------------------------------------------------------------------------
create or replace function public.verw_sicherheitsrisiko_melden(p_objekt_art text, p_objekt_ref text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid; v_id text; v_q text; e uuid; v_nid uuid; v_gesetzt int := 0; v_heute date := (now() at time zone 'Europe/Berlin')::date;
begin
  if not public.autopilot_verwaltung_an() then
    raise exception 'Sicherheitsalarm ist ausgeschaltet' using errcode = '55000';
  end if;
  if p_objekt_art not in ('schicht', 'baustelle', 'fahrzeug', 'unterkunft', 'projekt') then
    raise exception 'Ungültiges Ereignis' using errcode = '22023';
  end if;
  ich := public.zwilling_zustand_garde();   -- la garde de la file : un compte du bureau, clé ein_zustand allumée
  if coalesce(p_objekt_ref, '') !~ '^[A-Za-z0-9_:.#|-]{1,120}$' then
    raise exception 'Ungültiges Ereignis' using errcode = '22023';
  end if;
  v_id := lower('ereignis:sicherheitsrisiko:' || p_objekt_art || ':' || p_objekt_ref);
  if v_id !~ '^[a-z0-9_:.#|-]{3,200}$' then raise exception 'Ungültiges Ereignis' using errcode = '22023'; end if;
  perform set_config('josan.intern', 'on', true);
  insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, geschuetzt, melder)
  values (v_id, 'ereignis', 'sicherheitsrisiko', 'sicherheitsrisiko', p_objekt_art, p_objekt_ref,
          'Sicherheitsrisiko gemeldet — sofort prüfen', null, 'rot', array['chefin'], false, array[ich])
  on conflict (id) do update
    set letzte_am = now(), offen = true, geschlossen_am = null, schwere = 'rot', inhaber = array['chefin'],
        melder = case when ich = any (z.melder) then z.melder else z.melder || ich end;
  v_q := 'sicherheitsrisiko:' || v_id;
  foreach e in array array(select g from public.glocke_empfaenger('dispo:chefin') g) loop
    continue when (select count(*) from public.notifications n
                    where n.empfaenger_id = e and n.typ = 'sicherheitsrisiko'
                      and (n.created_at at time zone 'Europe/Berlin')::date = v_heute) >= 3;   -- plafond anti-spam
    v_nid := null;
    insert into public.notifications as n (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
    values (e, 'dispo:chefin', 'sicherheitsrisiko', 'kritisch'::public.notification_prioritaet,
            'Sicherheitsrisiko gemeldet', 'Sicherheitsrisiko gemeldet — sofort prüfen. Direkt an die Geschäftsführung.',
            '{"view": "gfcockpit"}'::jsonb, v_q, ich)
    on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
    returning n.id into v_nid;
    if v_nid is not null then v_gesetzt := v_gesetzt + 1; end if;
  end loop;
  insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, grund, payload, demo, quelle_key)
  values (now(), 'verwaltung.sicherheitsrisiko', 'verwaltung', 'sicherheitsrisiko_gemeldet', ich, 'automatisch',
          'Sicherheitsrisiko gemeldet: Alarm automatisch direkt an die Geschäftsführung.',
          jsonb_build_object('objekt_art', p_objekt_art, 'fakt', v_id, 'glocken', v_gesetzt), false, 'autopilot_verwaltung_1214');
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('id', v_id, 'profile', to_jsonb(array['chefin']), 'glocken', v_gesetzt);
end;
$$;
comment on function public.verw_sicherheitsrisiko_melden(text, text) is
  'Z1 AUTO-VERW (14.12.2026) : alarme « Sicherheitsrisiko » directe à la GF (fait rouge + cloche kritisch, plafond 3/jour/destinataire, trace automatisch), sous autopilot:verw_1214 + zwilling:autopilot_1214. AUS = 55000.';
revoke all on function public.verw_sicherheitsrisiko_melden(text, text) from public, anon;
grant execute on function public.verw_sicherheitsrisiko_melden(text, text) to authenticated, service_role;
