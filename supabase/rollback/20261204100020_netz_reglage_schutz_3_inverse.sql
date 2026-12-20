-- =============================================================================
-- INVERSE de 20261204100020_netz_reglage_schutz_3.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["zwilling:rejeu_reglage_1203"] = "an" : il rouvre le défaut F1-bis (« Løhn », « Rech-nung »,
-- « Invoice » … se déplaceraient) — clé AUS d'abord.
-- Rend netz_reglage_schutz avec le corps de 20261204100010 À L'OCTET (copie exacte ci-dessous) et les mêmes droits ;
-- netz_reglage_anwenden et netz_reglage_zurueck ne sont pas touchées (100020 ne les touche pas). Aucune table, aucune donnée. 0 DELETE.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'zwilling:rejeu_reglage_1203' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261204100020 refusé : zwilling:rejeu_reglage_1203 est an' using errcode = '55000';
  end if;
end
$inv$;

create or replace function public.netz_reglage_schutz(p_ablauf text, p_nr int)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v1 text;
  v2 text;
  v3 text;   -- F1 (revue M3, 04.12) : le test DIRECT des mots (paie, puis la liste complète de 000480) et de schutz_extra — sans l'ordre du moteur ni ses clés (hier : —)
  v_t text;   -- F1 : le texte du pas — Ablauf (id, nom), fonction (id, nom), titre (hier : —)
begin
  begin
    v1 := public.netz_motor_schutz(p_ablauf, p_nr, null);
    if to_regprocedure('public.netz_schutz_klasse_von(text,integer,text)') is not null
       and coalesce((select c.value ->> 'netz:schutz_erweitert_1202' = 'an' from public.app_config c where c.key = 'read_from'), false) then
      v2 := public.netz_schutz_klasse_von(p_ablauf, p_nr, null);
    end if;
    -- F1 : netz_motor_schutz rend une AUTRE classe avant paie / geld (« extra » avant la paie quand netz:echt_alles est AUS ;
    -- F1   « kunde » avant « geld » : « Rechnung bezahlen », « Mahnung … Zahlung ») et « neu » avant tout sous la décision :
    -- F1   les mots de la paie et de l'argent sont donc jugés ICI, directement, sur le pas lui-même (hier : —)
    select coalesce(a.id, '') || ' ' || coalesce(a.name, '') || ' ' || coalesce(s ->> 'funktion_id', '') || ' '   -- F1
           || coalesce(f.name, '') || ' ' || coalesce(s ->> 'titel', '')   -- F1
      into v_t   -- F1
      from public.tagesbericht_ablaeufe a   -- F1
      left join lateral jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s   -- F1
             on (s ->> 'nr') = p_nr::text   -- F1
      left join public.tagesbericht_funktionen f on f.id = s ->> 'funktion_id'   -- F1
     where a.id = p_ablauf   -- F1
     limit 1;   -- F1
    v3 := case when public.netz_echt_alles_lohnwort(v_t) then 'paie' else public.netz_schutz_wortliste(public.netz_echt_alles_norm(v_t)) end;   -- F1
    if v3 is null and (p_ablauf in ('jahresabschluss', 'steuer_finanzamt', 'ust_bwa', 'rechnung_verfolgung', 'ausschreibung_angebot')   -- F1
       or exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(public.netz_motor_werte() -> 'schutz_extra') = 'array'   -- F1
                                                               then public.netz_motor_werte() -> 'schutz_extra' else '[]'::jsonb end) x   -- F1
                   where x in (p_ablauf, p_ablauf || '#' || p_nr::text))) then   -- F1
      v3 := 'extra';   -- F1
    end if;   -- F1
  exception when others then
    return 'unbekannt';
  end;
  if 'paie' in (v1, v2) then return 'paie'; end if;
  if v3 = 'paie' then return 'paie'; end if;   -- F1
  if 'geld' in (v1, v2) then return 'geld'; end if;
  if v3 = 'geld' then return 'geld'; end if;   -- F1
  -- F1 : TOUTE autre classe (kunde, extra, plan, person, signatur, irreversibel / unumkehrbar, ou une classe future) est un
  -- F1   garde-fou ; rendue AVANT « neu » (un pas déplacé est « neu » par son empreinte : la classe ne s'y cache pas). Seul un
  -- F1   « frei » explicite, ou rien, laisse passer (hier : ces classes rendaient null — le Träger se déplaçait)
  if v1 is not null and v1 not in ('neu', 'frei') then return v1; end if;   -- F1
  if v2 is not null and v2 not in ('neu', 'frei') then return v2; end if;   -- F1
  if v3 is not null then return v3; end if;   -- F1
  if 'neu' in (v1, v2) then return 'neu'; end if;
  return null;
end;
$$;
revoke all on function public.netz_reglage_schutz(text, int) from public, anon, authenticated;
grant execute on function public.netz_reglage_schutz(text, int) to service_role;
