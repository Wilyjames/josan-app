-- =============================================================================
-- INVERSE de 20261208020500_netz_vorgang_eindeutig.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que netz:vorgang_eindeutig_1208 est « an » (éteindre D'ABORD : la clé AUS rend déjà l'ouverture d'hier).
-- ① ROUVRE EXACTEMENT les lignes closes par le nettoyage (journal, zurueck_am vide ; seulement celles encore closes par ce geste
--   à la même heure) — par netz_vorgang_eindeutig_zurueck(null) ; ② rend netz_motor_vorgang_oeffnen de 20261202000520 À
--   L'OCTET ; ③ retire les aides ; le journal n'est retiré que VIDE (sinon il reste, lu par personne) — aucun DELETE.
-- =============================================================================
do $inv$
begin
  if coalesce((select value ->> 'netz:vorgang_eindeutig_1208' from public.app_config where key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261208020500 refusé : netz:vorgang_eindeutig_1208 est an' using errcode = '55000';
  end if;
end
$inv$;

select public.netz_vorgang_eindeutig_zurueck(null);

-- ⑤.4 · la paie suivie (corps de 20261202000400) --------------------
create or replace function public.netz_motor_vorgang_oeffnen(p_ablauf text, p_nr int, p_anlass text, p_signal text,
                                                             p_herkunft text, p_vorschlag uuid)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute date := public.netz_perf_heute();   -- M9 (02.12) netz-perf : le jour du PASSAGE (= tagesbericht_heute() hors tranches) (hier : tagesbericht_heute())
  v_s jsonb;
  v_t jsonb;
  v_id uuid;
begin
  select s into v_s from public.tagesbericht_ablaeufe a,
         jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
   where a.id = p_ablauf and a.archiviert_am is null and (s ->> 'nr') = p_nr::text
   limit 1;
  if v_s is null then return null; end if;
  if public.netz_motor_schutz(p_ablauf, p_nr, p_signal) = 'paie' and not public.netz_echt_alles_tx() then return null; end if;   -- M9 (02.12) netz-echt-alles : sous la décision, l'étape de paie est SUIVIE (niveau 1 : proposée, jamais exécutée) (hier : jamais suivie)   -- M9 (01.12) R4 : une étape de paie n'est pas même suivie (hier : suivie, gestes proposés)
  v_t := public.netz_motor_traeger(v_s ->> 'funktion_id', v_heute);
  insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, signal, herkunft, funktion_id, traeger, traeger_art, frist, vorschlag_id, eroeffnet_am)   -- M9 (02.12) netz-perf (hier : eroeffnet_am par défaut)
  values (p_ablauf, p_nr, p_anlass, p_signal, p_herkunft, v_s ->> 'funktion_id', nullif(v_t ->> 'traeger', '')::uuid, v_t ->> 'art',
          public.netz_motor_werktage_plus(v_heute, case when jsonb_typeof(v_s -> 'frist_werktage') = 'number' then (v_s ->> 'frist_werktage')::numeric::int else 0 end),
          p_vorschlag, public.netz_perf_jetzt())   -- M9 (02.12) netz-perf (hier : now() par défaut)
  on conflict (ablauf_id, anlass, nr) do update   -- M9 (01.12) netz-motor-3 A : une étape ARRÊTÉE (nicht_verfolgt ; ou abgelehnt / eingespruch, fermées par motor-2) se rouvre sur la même ligne — la trace de l'arrêt reste au journal (hier : do nothing, plus jamais suivie)
    set stand = 'offen', geschlossen_am = null, geschlossen_von = null, grund = 'wieder_offen', eroeffnet_am = public.netz_perf_jetzt(),   -- M9 (02.12) netz-perf (hier : now())
        signal = excluded.signal, herkunft = excluded.herkunft, funktion_id = excluded.funktion_id, traeger = excluded.traeger,
        traeger_art = excluded.traeger_art, frist = excluded.frist, vorschlag_id = excluded.vorschlag_id
    where public.netz_motor_vorgaenge.stand = 'geschlossen' and public.netz_motor_vorgaenge.grund in ('nicht_verfolgt', 'abgelehnt', 'eingespruch')
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.netz_motor_vorgang_oeffnen(text, int, text, text, text, uuid) from public, anon, authenticated;
grant execute on function public.netz_motor_vorgang_oeffnen(text, int, text, text, text, uuid) to service_role;

drop function if exists public.netz_vorgang_eindeutig_zurueck(uuid);
drop function if exists public.netz_vorgang_eindeutig_bereinigen(boolean);
drop function if exists public.netz_vorgang_eindeutig_gf();
drop function if exists public.netz_vorgang_profil(text, int);
drop function if exists public.netz_vorgang_eindeutig_offen(text, int, text);
drop function if exists public.netz_vorgang_suffix_datum(text);
drop function if exists public.netz_vorgang_identitaet(text, int, text);
drop function if exists public.netz_vorgang_eindeutig_an();
do $leer$
begin
  if not exists (select 1 from public.netz_vorgang_eindeutig_journal) then
    drop table public.netz_vorgang_eindeutig_journal;
  end if;
end
$leer$;
