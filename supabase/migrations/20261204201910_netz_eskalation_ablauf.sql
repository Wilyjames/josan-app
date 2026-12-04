-- =============================================================================
-- 20261204201910 · ZWILLING — G2 : JUGER UNE FOIS PAR ABLAUF (M10-A1b, 04.12, intégration 5 ; lot G2, clé zwilling:eskalation_1204
-- — AUCUNE clé neuve ; se pose APRÈS 20261204201900, dans le même train).
-- BROUILLON M10-A1b — POSÉ PAR M10 APRÈS GO DE M3 (staging puis prod).
-- Pourquoi : décision M10 n° 50 (04.12) — pire cas G2 ≤ 700 ms visé ; « juger une fois par Ablauf », optimisation SANS
--   changement de comportement, banc d'égalité avant / après ; aucune borne relevée.
-- Ce que fait ce fichier : SEULE netz_eskalation_ketten() est redéfinie — le corps EN VIGUEUR (20261204201900) À L'OCTET + les
--   lignes « -- lot A1b » : avant d'appeler le juge netz_reglage_schutz (20261204100040, lu, jamais modifié) étape par étape,
--   la partie « Ablauf » du juge est lue UNE fois par Ablauf : netz_schutz_klasse_von(Ablauf, null, null). Si elle n'est pas
--   « frei », le juge refuserait chaque étape de cet Ablauf (il ne rend null que si la classe de l'étape est « frei », et
--   netz_schutz_klasse_von ne rend « frei » pour une étape que si l'Ablauf parent est « frei ») : vertretung / gf sont retirés
--   SANS l'appeler — exactement le retrait d'avant. Sinon (Ablauf « frei », fonction absente, erreur) : le juge par étape, comme
--   avant. Même résultat à l'octet (banc d'égalité md5) ; le moteur et le verlauf appellent cette lecture, ils ne sont pas
--   redéfinis.
-- Décision M10 n° 82 (04.12, pire cas mesuré seul > 700 ms) : pour un pas d'un Ablauf « frei », la lecture PROUVE d'abord le
--   « null » du juge sans l'appeler — les lignes du juge (100040) reprises telles quelles, mêmes fonctions, mêmes textes, mais la
--   liste de mots (netz_schutz_wortliste, 000480) lue UNE fois sur « texte | replié | compact | chiffres » au lieu de 4 fois (le
--   séparateur « | » : aucun motif de la liste ne le traverse, chaque motif d'un des 4 textes y reste trouvé). Seulement si le
--   corps en vigueur du juge ET celui de la liste ont l'empreinte md5 de ces fichiers ; sinon, ou si la preuve échoue (un mot, une
--   classe, une erreur), le juge est appelé comme avant. Le juge n'est jamais redéfini.
-- Clé AUS : rien ne change (le moteur ne lit pas les chaînes ; les RPC répondent 55000).
-- Mêmes droits (service_role), search_path '', SECURITY DEFINER. Aucune table, aucune donnée, 0 DELETE, aucune paie lue.
-- Inverse : supabase/rollback/20261204201910_netz_eskalation_ablauf_inverse.sql (JAMAIS JOUÉ D'OFFICE ; refuse 55000 sous la
--   clé ; à jouer AVANT l'inverse de 20261204201900).
-- Banc : src/modules/tagesbericht/__tests__/netz-eskalation-ablauf-1204-pglite.test.js
-- =============================================================================
do $vor$
begin
  if to_regprocedure('public.netz_eskalation_ketten()') is null or to_regprocedure('public.netz_eskalation_deckel()') is null then
    raise exception '20261204201910 : 20261204201900 (plafond G2) doit être posée avant' using errcode = '55000';
  end if;
end
$vor$;

-- la lecture : le corps de 20261204201900 à l'octet + les lignes « -- lot A1b » -------------------------------------
create or replace function public.netz_eskalation_ketten()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  r record;
  v jsonb := '{}'::jsonb;
  v_k jsonb;
  v_ab text[] := '{}';   -- lot A1 : les Abläufe dont une chaîne avec vertretung / gf est jugée dans cette lecture (au plus netz_eskalation_deckel())
  v_pa text;   -- lot A1b : l'Ablauf du dernier pré-test
  v_pk text;   -- lot A1b : sa classe d'Ablauf (netz_schutz_klasse_von(Ablauf, null, null)) ; null = pas de pré-test, le juge par étape
  v_gleich boolean;   -- lot A1b (décision 82) : le juge (20261204100040) et la liste de mots (20261202000480) en vigueur sont ceux que reprennent les lignes ci-dessous
  v_ok boolean;   -- lot A1b (décision 82) : vrai = le juge rendrait null pour ce pas (prouvé ci-dessous) → il n'est pas appelé
  w_1 text;   -- lot A1b
  w_2 text;   -- lot A1b
  w_t text;   -- lot A1b
  w_f text;   -- lot A1b
  w_c text;   -- lot A1b
  w_z text;   -- lot A1b
begin
  v_gleich := coalesce((select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.netz_reglage_schutz(text,integer)')) = 'b57f495a22e7572c32b0cc750017c384'   -- lot A1b (décision 82)
              and (select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.netz_schutz_wortliste(text)')) = 'eea2310177bde777023c46848443e43e'   -- lot A1b
              and to_regprocedure('public.netz_schutz_klasse_von(text,integer,text)') is not null, false);   -- lot A1b : sinon, le juge par étape comme avant
  for r in
    select a.id ablauf_id, (s ->> 'nr')::int nr, coalesce(ks.kette, ka.kette) kette
      from public.tagesbericht_ablaeufe a
      cross join lateral jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
      left join public.netz_eskalation_ketten ks on ks.ablauf_id = a.id and ks.nr = (s ->> 'nr')::int
      left join public.netz_eskalation_ketten ka on ka.ablauf_id = a.id and ka.nr = 0
     where a.archiviert_am is null and (s ->> 'nr') ~ '^[1-8]$' and coalesce(ks.kette, ka.kette) is not null
     order by a.id collate "C", 2
  loop
    v_k := r.kette;
    continue when public.netz_eskalation_pruefen(v_k) is not null;   -- une forme illisible : l'échelle d'hier (dans le doute)
    -- garde-fou : rappeler ou prévenir la Leitung, rien d'autre. Le juge n'est appelé que si la chaîne a vertretung ou gf (sinon
    -- le filtre ne retire rien : même résultat, sans le coût du juge par étape)
    if exists (select 1 from jsonb_array_elements(v_k) x where x ->> 'palier' not in ('erinnerung', 'leitung')) then   -- lot A1 : PLAFOND — le juge (≈ 4 ms par étape) ne court que pour netz_eskalation_deckel() Abläufe par lecture
      if r.ablauf_id = any (v_ab) then null;   -- lot A1 : Ablauf déjà compté
      elsif coalesce(array_length(v_ab, 1), 0) < public.netz_eskalation_deckel() then v_ab := v_ab || r.ablauf_id;   -- lot A1 : compté (ordre des ids, collate "C")
      else   -- lot A1 : au-delà du plafond (table écrite hors Übernehmen) — dans le doute : rappeler ou prévenir la Leitung, rien d'autre, SANS appeler le juge
        v_k := (select jsonb_agg(x.e order by x.o) from jsonb_array_elements(v_k) with ordinality x(e, o)   -- lot A1
                 where x.e ->> 'palier' in ('erinnerung', 'leitung'));   -- lot A1
        continue when v_k is null;   -- lot A1
      end if;   -- lot A1
    end if;   -- lot A1
    if exists (select 1 from jsonb_array_elements(v_k) x where x ->> 'palier' not in ('erinnerung', 'leitung')) then   -- lot A1b : JUGER UNE FOIS PAR ABLAUF (décision M10 n° 50) — la partie « Ablauf » du juge, une fois par Ablauf
      if r.ablauf_id is distinct from v_pa then   -- lot A1b : premier pas de cet Ablauf dans la lecture (lignes triées par Ablauf)
        v_pa := r.ablauf_id;   -- lot A1b
        v_pk := null;   -- lot A1b
        if to_regprocedure('public.netz_schutz_klasse_von(text,integer,text)') is not null then   -- lot A1b : la même condition que le juge pour lire la classe
          begin   -- lot A1b
            v_pk := public.netz_schutz_klasse_von(r.ablauf_id, null, null);   -- lot A1b : la classe de l'Ablauf SEUL (sans étape)
          exception when others then v_pk := null;   -- lot A1b : pas de réponse → le juge par étape, comme avant
          end;   -- lot A1b
        end if;   -- lot A1b
      end if;   -- lot A1b
      if v_pk is not null and v_pk <> 'frei' then   -- lot A1b : Ablauf non « frei » explicite → le juge refuse CHAQUE étape (son seul « null » exige la classe « frei » de l'étape, qui exige l'Ablauf « frei ») : le même retrait, sans l'appeler
        v_k := (select jsonb_agg(x.e order by x.o) from jsonb_array_elements(v_k) with ordinality x(e, o)   -- lot A1b
                 where x.e ->> 'palier' in ('erinnerung', 'leitung'));   -- lot A1b
        continue when v_k is null;   -- lot A1b
      end if;   -- lot A1b
    end if;   -- lot A1b
    v_ok := false;   -- lot A1b (décision 82) : UNE lecture de la liste de mots par pas au lieu de 4 — le juge (100040) n'est appelé que si ce test ne PROUVE pas son « null »
    if v_gleich and v_pk = 'frei' and exists (select 1 from jsonb_array_elements(v_k) x where x ->> 'palier' not in ('erinnerung', 'leitung')) then   -- lot A1b
      begin   -- lot A1b : les lignes du juge, mêmes fonctions, mêmes textes ; une erreur → le juge, comme avant
        w_1 := public.netz_motor_schutz(r.ablauf_id, r.nr, null);   -- lot A1b : v1 du juge
        w_2 := public.netz_schutz_klasse_von(r.ablauf_id, r.nr, null);   -- lot A1b : v2 du juge
        if (w_1 is null or w_1 = 'frei') and w_2 = 'frei' then   -- lot A1b : le juge ne rend null que si v1 ∈ (null, frei) et v2 = frei (l. 109–121)
          select coalesce(a.id, '') || ' ' || coalesce(a.name, '') || ' ' || coalesce(s ->> 'funktion_id', '') || ' '   -- lot A1b : v_t du juge
                 || coalesce(f.name, '') || ' ' || coalesce(s ->> 'titel', '')   -- lot A1b
            into w_t   -- lot A1b
            from public.tagesbericht_ablaeufe a   -- lot A1b
            left join lateral jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s   -- lot A1b
                   on (s ->> 'nr') = r.nr::text   -- lot A1b
            left join public.tagesbericht_funktionen f on f.id = s ->> 'funktion_id'   -- lot A1b
           where a.id = r.ablauf_id   -- lot A1b
           limit 1;   -- lot A1b
          w_f := translate(public.netz_echt_alles_norm(w_t), 'øØłŁıđĐŋŊðÐħĦŧŦĸ', 'oolliddnnddhhttk');   -- lot A1b : v_f du juge
          w_f := translate(w_f, '„“”‟‘’‚‛', '""""' || repeat(chr(39), 4));   -- lot A1b
          w_f := lower(replace(replace(replace(replace(replace(replace(replace(replace(replace(w_f,   -- lot A1b
                   'ß', 'ss'), 'ẞ', 'ss'), 'æ', 'ae'), 'Æ', 'ae'), 'œ', 'oe'), 'Œ', 'oe'), 'þ', 'th'), 'Þ', 'th'), 'ĳ', 'ij'));   -- lot A1b
          w_c := regexp_replace(w_f, '[^a-z0-9]+', '', 'g');   -- lot A1b : v_k du juge
          w_z := translate(w_c, '0134579', 'oleastg') || ' ' || translate(w_c, '0134579', 'oieastg');   -- lot A1b : v_z du juge
          v_ok := not public.netz_echt_alles_lohnwort(w_t)   -- lot A1b : l. 76 (paie)
            and not public.netz_echt_alles_lohnwort(w_f) and not public.netz_echt_alles_lohnwort(w_c) and not public.netz_echt_alles_lohnwort(w_z)   -- lot A1b : l. 79
            and not ((w_c || ' ' || w_z) ~ '(lohn|loehn|gehalt|gehaelt|salari|maas|payroll|lohnabrechnung)')   -- lot A1b : l. 80
            and not (w_f ~ '(^|[^a-z])(paies?|payes?|wages?|salaires?)([^a-z]|$)')   -- lot A1b : l. 81
            and public.netz_schutz_wortliste(public.netz_echt_alles_norm(w_t) || '|' || w_f || '|' || w_c || '|' || w_z) is null   -- lot A1b : l. 76 + l. 84 en UNE lecture (« | » : aucun motif ne le traverse ; un motif d'un des 4 textes reste trouvé)
            and not ((w_c || ' ' || w_z) ~ '(zahlung|paiement|payment|kreditor|finanzamt|platn|honorar|quittung)')   -- lot A1b : l. 85
            and not ((w_c || ' ' || w_z) ~ '(kunde|rechnung|mahnung|factur|fatura|faktur|invoic|billing|customer|client|debitor)')   -- lot A1b : l. 86
            and not (r.ablauf_id in ('jahresabschluss', 'steuer_finanzamt', 'ust_bwa', 'rechnung_verfolgung', 'ausschreibung_angebot')   -- lot A1b : l. 88–91 (extra)
                     or exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(public.netz_motor_werte() -> 'schutz_extra') = 'array'   -- lot A1b
                                                                             then public.netz_motor_werte() -> 'schutz_extra' else '[]'::jsonb end) x   -- lot A1b
                                 where x in (r.ablauf_id, r.ablauf_id || '#' || r.nr::text)))   -- lot A1b
            and not (w_f ~ ('[^' || chr(1) || '-' || chr(191) || chr(215) || chr(247)   -- lot A1b : l. 100–103 (zweifel)
                            || chr(10496) || '-' || chr(11263) || chr(12288) || '-' || chr(12351) || chr(65040) || '-' || chr(65135)   -- lot A1b
                            || chr(65520) || '-' || chr(65535) || ']')   -- lot A1b
                     or w_f ~ ('[a-z0-9][^a-z0-9 ._/' || chr(39) || '-]+[a-z]'));   -- lot A1b
        end if;   -- lot A1b
      exception when others then v_ok := false;   -- lot A1b
      end;   -- lot A1b
    end if;   -- lot A1b
    if v_ok then   -- lot A1b : prouvé : le juge rendrait null → la chaîne reste entière, comme après son « null »
      v := v || jsonb_build_object(r.ablauf_id || '#' || r.nr::text, v_k);   -- lot A1b
      continue;   -- lot A1b
    end if;   -- lot A1b
    if exists (select 1 from jsonb_array_elements(v_k) x where x ->> 'palier' not in ('erinnerung', 'leitung')) then
      if public.netz_reglage_schutz(r.ablauf_id, r.nr) is not null then
        v_k := (select jsonb_agg(x.e order by x.o) from jsonb_array_elements(v_k) with ordinality x(e, o)
                 where x.e ->> 'palier' in ('erinnerung', 'leitung'));
        continue when v_k is null;
      end if;
    end if;
    v := v || jsonb_build_object(r.ablauf_id || '#' || r.nr::text, v_k);
  end loop;
  return v;
end;
$$;
revoke all on function public.netz_eskalation_ketten() from public, anon, authenticated;
grant execute on function public.netz_eskalation_ketten() to service_role;
