-- INVERSE de 20261224007100_glocken_rest_geregelt_1224 : la tâche, les deux déclencheurs et les quatre fonctions s'en vont, la liste des Schichten passées redevient celle de 147400. Les cloches déjà retirées le restent.
do $job$ begin if to_regprocedure('cron.unschedule(text)') is not null then begin perform cron.unschedule('glocken-rest-geregelt'); exception when others then null; end; end if; end $job$;
drop trigger if exists trg_96_glocken_antrag on public.app_state;
drop trigger if exists trg_96_glocken_antrag_neu on public.app_state;
drop function if exists public.glocken_nach_antrag_1224();
drop function if exists public.glocken_rest_geregelt_1224(timestamptz, boolean);
drop function if exists public.glocken_rest_urteil_1224(timestamptz, boolean);
drop function if exists public.glocke_letzter_tag_1224(text, boolean);
create or replace function public.signal_schicht_vorbei_typen()
returns text[] language sql immutable set search_path = '' as $$
  select array['bestaetigung_erinnerung', 'bestaetigung_offen', 'bestaetigung_zurueckgenommen', 'schicht_zuweisung', 'schicht_kritisch', 'schicht_abgelehnt_ohne_ersatz', 
      'schicht_ohne_ersatz', 'schicht_ohne_ersatz_eskalation', 'team_posten_ohne_loesung', 'planungsfall_offen', 'verfuegbarkeit_anfrage', 'verfuegbarkeit_beantwortet', 
      'tausch_umsetzen', 'fahrt_nach_planaenderung', 'fahrgemeinschaft_abgelehnt', 'fahrgemeinschaft_adresse_pruefen', 'fahrgemeinschaft_bestaetigung_aufgehoben', 'fahrgemeinschaft_fahrer_ausgefallen', 
      'fahrgemeinschaft_fahrer_fehlt', 'fahrgemeinschaft_fahrzeug_problem', 'fahrgemeinschaft_passagier_offen', 'fahrgemeinschaft_vorschlag', 'material_geplant', 'material_nicht_bereit', 
      'unterkunft_bedarf_offen', 'unterkunft_suche_offen', 'v2_freigabe_neu_pruefen']::text[]
$$;
