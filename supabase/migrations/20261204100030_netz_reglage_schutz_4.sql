-- =============================================================================
-- 20261204100030 · ZWILLING — LISTE BLANCHE : SEUL UN PAS CLASSÉ « FREI » SE DÉPLACE (M14, 04.12 ; F1-ter, décision M3 après la
-- revue de 3f05767d02 ; clé zwilling:rejeu_reglage_1203, inchangée).
-- BROUILLON M14 — POSÉ PAR M3 SEULEMENT (staging puis prod), APRÈS 20261204100020 (qui reste intacte).
-- Prérequis : 20261204100020 (netz_reglage_schutz v3), 20261204100010 (netz_reglage_anwenden, netz_reglage_zurueck),
-- 20261202000480 (netz_schutz_klassen, netz_schutz_klasse_von, netz_schutz_wortliste), 20261202000520, 20261202000530.
--
-- LE DÉFAUT (revue M3 de 100020) : la liste noire se contourne — chiffres pour lettres (« L0hn », « Geha1t », « Rechnun9 »,
--   « Kund3 », fonction « l0hnbuero »), emoji-lettres et drapeaux régionaux (U+1F000–U+1FBFF), usage privé, Braille, et mots
--   absents (Facturation, Factură, Fatura, Salariu, Maaş, Płatność, Invoicing, Billing, Customer, Client, Debitor, Kreditor,
--   Fakturierung, Honorar, Quittung ; Ablauf « Factura »).
-- LE CORRECTIF — SEULE netz_reglage_schutz est redéfinie (corps de 100020 + lignes « -- F1-ter ») ; anwenden / zurueck de 100010
--   l'appellent sans changer (clé AUS → 55000 EN PREMIER, rien écrit ; la Frist reste réglable, elle ne déplace rien) :
--   ① LISTE BLANCHE : null (déplaçable) SEULEMENT si netz_schutz_klasse_von rend « frei » (Ablauf ET pas classés « frei »,
--     empreintes vivantes) ET si aucun mot n'est trouvé. Le pas déplacé (même titre, autre fonction, ligne « frei ») rend « neu »
--     (permis après l'écriture d'anwenden et autour de zurueck, comme en 100010). Tout autre cas → « ohne_freigabe » → 22023.
--     Les classes de la table comptent clé netz:schutz_erweitert_1202 AUS aussi (100020 : « neu » / « frei » ignorés clé AUS).
--   ② repli des chiffres-lettres (0→o 1→l 3→e 4→a 5→s 7→t 9→g) sur le texte compact, jugé en plus ;
--   ③ Braille, usage privé et pictogrammes (U+1F000–U+1FBFF) retirés de la liste admise : dans le doute, refusé ;
--   ④ racines : paie salari, maas ; geld kreditor, platn, honorar, quittung ; kunde factur, fatura, faktur, invoic, billing,
--     customer, client, debitor (en plus des listes de 100020).
-- CLASSER « frei » : netz_schutz_einstufen(art, element, 'frei', version, p_bestaetigt => true) — écran Leitung
--   NetzSchutzEinstufung ; exige la clé netz:schutz_erweitert_1202 AN (sinon 55000). Il faut l'Ablauf ET le pas.
-- Mêmes droits, search_path '', SECURITY DEFINER. Aucune table, aucune donnée, aucun déclencheur. 0 DELETE.
-- Inverse : supabase/rollback/20261204100030_netz_reglage_schutz_4_inverse.sql (JAMAIS JOUÉ D'OFFICE ; corps de 100020 à l'octet).
-- Banc : src/modules/tagesbericht/__tests__/netz-reglage-schutz-4-1204-pglite.test.js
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
  v_z text;   -- F1-ter (revue M3, 04.12) : le texte compact, chiffres-lettres repliés (0→o 1→l 3→e 4→a 5→s 7→t 9→g) (hier : —)
  v_fid text;   -- F1-ter : la fonction du pas (hier : —)
  v_titel text;   -- F1-ter : le titre du pas (hier : —)
  v_frei text;   -- F1-ter : LISTE BLANCHE — null : classé « frei » explicitement ; « neu » : le même pas, seul le Träger a changé ; sinon « ohne_freigabe » (hier : —)
begin
  begin
    v1 := public.netz_motor_schutz(p_ablauf, p_nr, null);
    if to_regprocedure('public.netz_schutz_klasse_von(text,integer,text)') is not null then   -- F1-bis-c : TOUJOURS lue (hier : seulement sous netz:schutz_erweitert_1202)
      v2 := public.netz_schutz_klasse_von(p_ablauf, p_nr, null);   -- F1-ter : « neu » / « frei » comptent aussi clé AUS (100020 : ignorés clé AUS)
    end if;   -- F1-bis
    -- F1 : netz_motor_schutz rend une AUTRE classe avant paie / geld (« extra » avant la paie quand netz:echt_alles est AUS ;
    -- F1   « kunde » avant « geld » : « Rechnung bezahlen », « Mahnung … Zahlung ») et « neu » avant tout sous la décision :
    -- F1   les mots de la paie et de l'argent sont donc jugés ICI, directement, sur le pas lui-même (hier : —)
    select coalesce(a.id, '') || ' ' || coalesce(a.name, '') || ' ' || coalesce(s ->> 'funktion_id', '') || ' '   -- F1
           || coalesce(f.name, '') || ' ' || coalesce(s ->> 'titel', ''),   -- F1
           s ->> 'funktion_id', s ->> 'titel'   -- F1-ter
      into v_t, v_fid, v_titel   -- F1-ter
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
    v_z := translate(v_k, '0134579', 'oleastg');   -- F1-ter : « L0hn », « Geha1t », « Rechnun9 », « Kund3 », « l0hnbuero »
    -- F1-ter : LISTE BLANCHE (refus par défaut). Déplaçable SEULEMENT si netz_schutz_klasse_von rend « frei » (l'Ablauf ET le pas
    -- F1-ter   classés « frei », empreintes vivantes). « neu » toléré pour le SEUL cas du pas déplacé : Ablauf « frei » à
    -- F1-ter   l'empreinte vivante, et la ligne « frei » du pas porte l'empreinte du même titre avec une AUTRE fonction (après
    -- F1-ter   l'écriture d'anwenden, avant celle de zurueck). Tout le reste (aucune ligne, empreinte périmée, titre changé) : refusé.
    v_frei := case when v2 = 'frei' then null   -- F1-ter
                   when v2 = 'neu'   -- F1-ter
                        and exists (select 1 from public.netz_schutz_klassen ka join public.tagesbericht_ablaeufe a on a.id = ka.element   -- F1-ter
                                     where ka.art = 'ablauf' and ka.element = p_ablauf and ka.kategorie = 'frei' and ka.fingerabdruck = md5(a.name))   -- F1-ter
                        and exists (select 1 from public.netz_schutz_klassen ks join public.tagesbericht_funktionen g on g.id is distinct from v_fid   -- F1-ter
                                     where ks.art = 'schritt' and ks.element = p_ablauf || '#' || p_nr::text and ks.kategorie = 'frei'   -- F1-ter
                                       and ks.fingerabdruck = md5(g.id || '|' || v_titel)) then 'neu'   -- F1-ter
                   else 'ohne_freigabe' end;   -- F1-ter
    v3 := case when public.netz_echt_alles_lohnwort(v_t) then 'paie' else public.netz_schutz_wortliste(public.netz_echt_alles_norm(v_t)) end;   -- F1
    -- F1-bis-a/b : les mêmes listes sur le texte replié et compact, puis les mots de la revue (titres non allemands courants) ;
    -- F1-bis     la classe de 100010 est gardée, sauf montée à « paie »
    if public.netz_echt_alles_lohnwort(v_f) or public.netz_echt_alles_lohnwort(v_k) or public.netz_echt_alles_lohnwort(v_z)   -- F1-ter
       or (v_k || ' ' || v_z) ~ '(lohn|loehn|gehalt|gehaelt|salari|maas|payroll|lohnabrechnung)'   -- F1-ter : paie (compact, racines ; 100020 : salaire)
       or v_f ~ '(^|[^a-z])(paies?|payes?|wages?|salaires?)([^a-z]|$)' then   -- F1-bis-b : paie (mot entier ; « Wagen » reste dehors)
      v3 := 'paie';   -- F1-bis
    elsif v3 is null then   -- F1-bis
      v3 := coalesce(public.netz_schutz_wortliste(v_f), public.netz_schutz_wortliste(v_k), public.netz_schutz_wortliste(v_z),   -- F1-ter
        case when (v_k || ' ' || v_z) ~ '(zahlung|paiement|payment|kreditor|finanzamt|platn|honorar|quittung)' then 'geld'   -- F1-ter : geld (racines)
             when (v_k || ' ' || v_z) ~ '(kunde|rechnung|mahnung|factur|fatura|faktur|invoic|billing|customer|client|debitor)' then 'kunde' end);   -- F1-ter : kunde (racines)
    end if;   -- F1-bis
    if v3 is null and (p_ablauf in ('jahresabschluss', 'steuer_finanzamt', 'ust_bwa', 'rechnung_verfolgung', 'ausschreibung_angebot')   -- F1
       or exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(public.netz_motor_werte() -> 'schutz_extra') = 'array'   -- F1
                                                               then public.netz_motor_werte() -> 'schutz_extra' else '[]'::jsonb end) x   -- F1
                   where x in (p_ablauf, p_ablauf || '#' || p_nr::text))) then   -- F1
      v3 := 'extra';   -- F1
    end if;   -- F1
    -- F1-bis-a : une LETTRE non ASCII qui reste après le repli → dans le doute, refusé (liste blanche des plages sans lettre)
    -- F1-ter : hors de la liste admise désormais : Braille (U+2800–U+28FF), usage privé (U+E000–U+F8FF), pictogrammes, lettres
    -- F1-ter   encadrées et indicateurs régionaux (U+1F000–U+1FBFF) — dans le doute, refusé
    if v3 is null and v_f ~ ('[^' || chr(1) || '-' || chr(191) || chr(215) || chr(247) || chr(8192) || '-' || chr(10239)   -- F1-ter
                             || chr(10496) || '-' || chr(11263) || chr(12288) || '-' || chr(12351) || chr(65040) || '-' || chr(65135)   -- F1-ter
                             || chr(65520) || '-' || chr(65535) || ']') then   -- F1-ter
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
  if v_frei is not null and v_frei <> 'neu' then return v_frei; end if;   -- F1-ter : pas de « frei » explicite → refusé
  if 'neu' in (v1, v2) then return 'neu'; end if;
  return null;
end;
$$;
revoke all on function public.netz_reglage_schutz(text, int) from public, anon, authenticated;
grant execute on function public.netz_reglage_schutz(text, int) to service_role;
