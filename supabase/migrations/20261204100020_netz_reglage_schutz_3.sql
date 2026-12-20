-- =============================================================================
-- 20261204100020 · ZWILLING — LE JUGE DES MOTS NE SE LAISSE PLUS TROMPER PAR UNE LETTRE (M14, 04.12 ; F1-bis de la revue M3
-- de e379d421f4..c4cf205c82 ; clé zwilling:rejeu_reglage_1203, inchangée).
-- BROUILLON M14 — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa revue, APRÈS 20261204100010 (qui reste intacte).
-- Prérequis : 20261204100010 (netz_reglage_schutz v2, netz_reglage_anwenden, netz_reglage_zurueck), 20261202000480
-- (netz_schutz_wortliste, netz_schutz_klasse_von), 20261202000520 (netz_echt_alles_norm, netz_motor_werte), 20261202000530
-- (netz_echt_alles_lohnwort).
--
-- SEULE netz_reglage_schutz est redéfinie (corps de 100010 + les lignes marquées « -- F1-bis ») ; netz_reglage_anwenden et
-- netz_reglage_zurueck (100010) l'appellent et ne changent pas : clé AUS → 55000 EN PREMIER (netz_reglage_leitung), rien écrit.
-- F1-bis-a — LE DÉFAUT : netz_echt_alles_norm ne replie pas les lettres latines SANS décomposition (« Løhn », « Gehałt »,
--   « Fınanzamt », « Rechnuŋg », « Kunđe » passaient), ni « Rech-nung » / « Rech nung ». LE CORRECTIF :
--   ① repli explicite après netz_echt_alles_norm : ø→o, ł→l, ı→i, đ→d, ŋ→n, ð→d, ħ→h, ŧ→t, ĸ→k, ß/ẞ→ss, æ→ae, œ→oe, þ→th,
--     et les majuscules ; puis lower() (les majuscules ASCII que NFKD laisse, « İ » → « I ») ;
--   ② les mots jugés sur le texte replié ET sur le texte compact (sans tirets, espaces ni ponctuation : [^a-z0-9] retiré) ;
--   ③ une LETTRE non ASCII qui reste après le repli → classe « zweifel » (dans le doute, refusé). Restent permis, hors lettres :
--     ASCII, U+0080–U+00BF (ponctuation, symboles Latin-1), × ÷, U+2000–U+2BFF (ponctuation, symboles, flèches, maths), U+3000–
--     U+303F, usage privé, U+FE10–U+FE6F, U+FFF0–U+FFFF, pictogrammes U+1F000–U+1FBFF.
-- F1-bis-b — les titres non allemands courants (listes ICI, pas dans app_config) : paie (Salaire, Paie, Payroll, Wage, Gehalt,
--   Lohnabrechnung), kunde (Facture, Invoice, Faktura, Debitoren, Rechnung, Mahnung, Kunde), geld (Paiement, Payment,
--   Kreditoren, Zahlung).
-- F1-bis-c — les classes de table (netz_schutz_klasse_von) sont lues TOUJOURS, même si netz:schutz_erweitert_1202 est AUS. Clé
--   AUS : seule une classe réelle compte (« neu » / « frei » de la table ignorés — hier rien n'était lu, le pas non classé reste
--   déplaçable comme hier) ; clé AN : comme 100010.
-- Mêmes droits (revoke / grant réémis à l'identique), search_path '', SECURITY DEFINER. Aucune table, aucune donnée, aucun
-- déclencheur. 0 DELETE. PAIE : aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue.
-- Inverse : supabase/rollback/20261204100020_netz_reglage_schutz_3_inverse.sql (JAMAIS JOUÉ D'OFFICE ; corps de 100010 à l'octet).
-- Banc : src/modules/tagesbericht/__tests__/netz-reglage-schutz-3-1204-pglite.test.js
-- =============================================================================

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
  v_f text;   -- F1-bis (revue M3, 04.12) : le texte replié (ø ł ı đ ŋ ß æ œ þ ð ħ ŧ ĸ …) (hier : —)
  v_k text;   -- F1-bis : le texte replié, compact (sans tirets, espaces ni ponctuation) (hier : —)
  v_an boolean;   -- F1-bis : netz:schutz_erweitert_1202 (hier : lu seulement pour décider d'appeler netz_schutz_klasse_von)
begin
  begin
    v1 := public.netz_motor_schutz(p_ablauf, p_nr, null);
    v_an := coalesce((select c.value ->> 'netz:schutz_erweitert_1202' = 'an' from public.app_config c where c.key = 'read_from'), false);   -- F1-bis
    if to_regprocedure('public.netz_schutz_klasse_von(text,integer,text)') is not null then   -- F1-bis-c : TOUJOURS lue (hier : seulement sous netz:schutz_erweitert_1202)
      v2 := public.netz_schutz_klasse_von(p_ablauf, p_nr, null);   -- F1-bis
      if not v_an and v2 in ('neu', 'frei') then v2 := null; end if;   -- F1-bis : clé AUS, seule une classe réelle de la table compte
    end if;   -- F1-bis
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
    -- F1-bis-a : repli explicite des lettres latines SANS décomposition (netz_echt_alles_norm les laisse), majuscules comprises,
    -- F1-bis     puis lower() ; et le texte compact (« Rech-nung », « Rech nung » → « rechnung »)
    v_f := translate(public.netz_echt_alles_norm(v_t), 'øØłŁıđĐŋŊðÐħĦŧŦĸ', 'oolliddnnddhhttk');   -- F1-bis
    v_f := lower(replace(replace(replace(replace(replace(replace(replace(replace(replace(v_f,   -- F1-bis
             'ß', 'ss'), 'ẞ', 'ss'), 'æ', 'ae'), 'Æ', 'ae'), 'œ', 'oe'), 'Œ', 'oe'), 'þ', 'th'), 'Þ', 'th'), 'ĳ', 'ij'));   -- F1-bis
    v_k := regexp_replace(v_f, '[^a-z0-9]+', '', 'g');   -- F1-bis
    v3 := case when public.netz_echt_alles_lohnwort(v_t) then 'paie' else public.netz_schutz_wortliste(public.netz_echt_alles_norm(v_t)) end;   -- F1
    -- F1-bis-a/b : les mêmes listes sur le texte replié et compact, puis les mots de la revue (titres non allemands courants) ;
    -- F1-bis     la classe de 100010 est gardée, sauf montée à « paie »
    if public.netz_echt_alles_lohnwort(v_f) or public.netz_echt_alles_lohnwort(v_k)   -- F1-bis
       or v_k ~ '(lohn|loehn|gehalt|gehaelt|salaire|payroll|lohnabrechnung)'   -- F1-bis-b : paie (compact)
       or v_f ~ '(^|[^a-z])(paies?|payes?|wages?|salaires?)([^a-z]|$)' then   -- F1-bis-b : paie (mot entier ; « Wagen » reste dehors)
      v3 := 'paie';   -- F1-bis
    elsif v3 is null then   -- F1-bis
      v3 := coalesce(public.netz_schutz_wortliste(v_f), public.netz_schutz_wortliste(v_k),   -- F1-bis
        case when v_k ~ '(zahlung|paiement|payment|kreditoren|finanzamt)' then 'geld'   -- F1-bis-b : geld
             when v_k ~ '(kunde|rechnung|mahnung|facture|invoice|faktura|debitoren)' then 'kunde' end);   -- F1-bis-b : kunde
    end if;   -- F1-bis
    if v3 is null and (p_ablauf in ('jahresabschluss', 'steuer_finanzamt', 'ust_bwa', 'rechnung_verfolgung', 'ausschreibung_angebot')   -- F1
       or exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(public.netz_motor_werte() -> 'schutz_extra') = 'array'   -- F1
                                                               then public.netz_motor_werte() -> 'schutz_extra' else '[]'::jsonb end) x   -- F1
                   where x in (p_ablauf, p_ablauf || '#' || p_nr::text))) then   -- F1
      v3 := 'extra';   -- F1
    end if;   -- F1
    -- F1-bis-a : une LETTRE non ASCII qui reste après le repli → dans le doute, refusé (liste blanche des plages sans lettre)
    if v3 is null and v_f ~ ('[^' || chr(1) || '-' || chr(191) || chr(215) || chr(247) || chr(8192) || '-' || chr(11263)   -- F1-bis
                             || chr(12288) || '-' || chr(12351) || chr(57344) || '-' || chr(63743) || chr(65040) || '-' || chr(65135)   -- F1-bis
                             || chr(65520) || '-' || chr(65535) || chr(126976) || '-' || chr(129023) || ']') then   -- F1-bis
      v3 := 'zweifel';   -- F1-bis
    end if;   -- F1-bis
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
