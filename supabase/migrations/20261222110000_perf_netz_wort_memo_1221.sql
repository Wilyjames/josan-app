-- =============================================================================
-- 20261222110000 · C2-VITESSE (22.12.2026, compte 2, accord COORD2) — LE JUGE DES PAS GARDE EN MÉMOIRE SA PARTIE « MOTS ».
-- Clé NEUVE read_from["perf:netz_wort_memo_1221"] = "an" (AUS par défaut). Fiche : docs/schalter/perf-netz-wort-memo-1221.md.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, compare les md5, puis la prod.
--
-- CONSTAT : netz_eskalation_lesen ≈ 1 011 ms en prod ; au banc (PGlite, 53 Abläufe / 252 pas) netz_reglage_schutz coûte
--   ≈ 2,2 ms par pas, dont la moitié dans 3 fonctions de MOTS (netz_echt_alles_lohnwort ×4, netz_schutz_wortliste ×≤4,
--   netz_echt_alles_norm ×3) appliquées au texte du pas.
-- POURQUOI C'EST SÛR : ces 3 fonctions sont PURES — aucune table, ni heure, ni appelant, ni clé (fermeture vérifiée par
--   scripts/c2-vitesse/abhaengig.mjs). Leur résultat ne dépend QUE du texte. La mémoire est indexée par
--   md5(empreinte || texte), où l'empreinte = md5 du code de ces 3 fonctions et de netz_wort_urteil_1221 : si l'une change,
--   aucune ligne ancienne ne peut plus être lue. Tout le reste du juge (classes, empreintes, « frei », schutz_extra,
--   netz_motor_werte, droits) est recalculé à CHAQUE appel, comme hier.
-- ÉCRITURE : seulement hors transaction en lecture seule, dans un bloc à part : un échec d'écriture ne change jamais le
--   verdict (on rend le résultat calculé).
-- AUS : le corps de 20261204100040 à l'octet (branche else).
-- ROLLBACK : supabase/rollback/20261222110000_perf_netz_wort_memo_1221_inverse.sql (corps de 20261204100040, table et
--   fonctions neuves retirées). BANC : src/__tests__/c2-vitesse-1221/netz-wort-memo-1221-pglite.test.js
-- =============================================================================

create or replace function public.perf_netz_wort_memo_1221_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'perf:netz_wort_memo_1221' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.perf_netz_wort_memo_1221_an() from public, anon, authenticated;
grant execute on function public.perf_netz_wort_memo_1221_an() to service_role;

create table if not exists public.netz_wort_memo_1221 (
  schluessel text primary key,          -- md5(empreinte du code || chr(1) || texte du pas)
  v3 text,                              -- la classe tirée des mots (paie, geld, kunde, … ou null)
  zweifel boolean,                      -- une lettre ou un symbole douteux reste après le repli
  am timestamptz not null default now()
);
alter table public.netz_wort_memo_1221 enable row level security;   -- aucune politique : seules les fonctions SECURITY DEFINER y touchent
revoke all on table public.netz_wort_memo_1221 from public, anon, authenticated;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('netz_wort_memo_1221', 'system', 'Mémoire technique du juge des pas (C2-VITESSE P3, 22.12.2026) : se reconstruit toute seule, peut se vider.', null, 0)
on conflict (tabelle) do nothing;

-- La partie « mots » de netz_reglage_schutz (20261204100040, lignes 58–63, 76–87, 100–103), recopiée à l'octet.
create or replace function public.netz_wort_urteil_1221(p_t text)
returns table (v3 text, zweifel boolean)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_t text := p_t;
  v_f text;
  v_k text;
  v_z text;
  v_zw boolean;
begin
    v_f := translate(public.netz_echt_alles_norm(v_t), 'øØłŁıđĐŋŊðÐħĦŧŦĸ', 'oolliddnnddhhttk');   -- F1-bis
    v_f := translate(v_f, '„“”‟‘’‚‛', '""""' || repeat(chr(39), 4));   -- F1-quater (d) : guillemets typographiques → " et ' (U+2000–U+27FF ne sont plus admis)
    v_f := lower(replace(replace(replace(replace(replace(replace(replace(replace(replace(v_f,   -- F1-bis
             'ß', 'ss'), 'ẞ', 'ss'), 'æ', 'ae'), 'Æ', 'ae'), 'œ', 'oe'), 'Œ', 'oe'), 'þ', 'th'), 'Þ', 'th'), 'ĳ', 'ij'));   -- F1-bis
    v_k := regexp_replace(v_f, '[^a-z0-9]+', '', 'g');   -- F1-bis
    v_z := translate(v_k, '0134579', 'oleastg') || ' ' || translate(v_k, '0134579', 'oieastg');   -- F1-quater (b) : 1 → l ET 1 → i, les deux jugées (100030 : l seul)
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
    v_zw := (v_f ~ ('[^' || chr(1) || '-' || chr(191) || chr(215) || chr(247)   -- F1-quater
                             || chr(10496) || '-' || chr(11263) || chr(12288) || '-' || chr(12351) || chr(65040) || '-' || chr(65135)   -- F1-ter
                             || chr(65520) || '-' || chr(65535) || ']')   -- F1-ter
                       or v_f ~ ('[a-z0-9][^a-z0-9 ._/' || chr(39) || '-]+[a-z]'));   -- F1-quater (c)
  return query select v3, v_zw;
end;
$$;
revoke all on function public.netz_wort_urteil_1221(text) from public, anon, authenticated;
grant execute on function public.netz_wort_urteil_1221(text) to service_role;

create or replace function public.netz_wort_memo_1221(p_t text)
returns table (v3 text, zweifel boolean)
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_s text;
  v_e text;
  v_st text;
  v_c text;
  r record;
begin
  -- l'empreinte du code, UNE fois par instruction (même cache que les *_tx : statement_timestamp, set_config local)
  v_st := statement_timestamp()::text;
  v_c := coalesce(current_setting('josan.wort_memo_1221', true), '');
  if split_part(v_c, '#', 1) = v_st and split_part(v_c, '#', 2) <> '' then
    v_e := split_part(v_c, '#', 2);
  else
    v_e := md5(coalesce((select string_agg(md5(p.prosrc), '|' order by p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                          where n.nspname = 'public' and p.proname in ('netz_echt_alles_lohnwort', 'netz_schutz_wortliste', 'netz_echt_alles_norm', 'netz_wort_urteil_1221')), ''));
    perform set_config('josan.wort_memo_1221', v_st || '#' || v_e, true);
  end if;
  v_s := md5(v_e || chr(1) || p_t);
  select m.v3, m.zweifel into r from public.netz_wort_memo_1221 m where m.schluessel = v_s;
  if found then return query select r.v3, r.zweifel; return; end if;
  select u.v3, u.zweifel into r from public.netz_wort_urteil_1221(p_t) u;
  if current_setting('transaction_read_only', true) is distinct from 'on' then
    begin
      insert into public.netz_wort_memo_1221 (schluessel, v3, zweifel) values (v_s, r.v3, r.zweifel) on conflict (schluessel) do nothing;
    exception when others then null;   -- la mémoire n'est qu'un raccourci : jamais d'effet sur le verdict
    end;
  end if;
  return query select r.v3, r.zweifel;
end;
$$;
revoke all on function public.netz_wort_memo_1221(text) from public, anon, authenticated;
grant execute on function public.netz_wort_memo_1221(text) to service_role;

-- netz_reglage_schutz : AN → la partie « mots » par la mémoire ; AUS (else) → le corps de 20261204100040 à l'octet.
create or replace function public.netz_reglage_schutz(p_ablauf text, p_nr int)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_zw boolean;   -- C2-VITESSE 1221 : « zweifel » de la mémoire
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
  if p_nr is null then return 'ohne_freigabe'; end if;   -- F1-quater (a) : sans pas, pas de « frei » de pas — refusé (100030 : schutz(Ablauf frei, null) rendait null)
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
    if public.perf_netz_wort_memo_1221_an() and v_t is not null then   -- C2-VITESSE 1221 : la partie « mots » (pure) lue dans la mémoire
      v_frei := case when v2 = 'frei' then null   -- F1-ter
                     when v2 = 'neu'   -- F1-ter
                          and exists (select 1 from public.netz_schutz_klassen ka join public.tagesbericht_ablaeufe a on a.id = ka.element   -- F1-ter
                                       where ka.art = 'ablauf' and ka.element = p_ablauf and ka.kategorie = 'frei' and ka.fingerabdruck = md5(a.name))   -- F1-ter
                          and exists (select 1 from public.netz_schutz_klassen ks join public.tagesbericht_funktionen g on g.id is distinct from v_fid   -- F1-ter
                                       where ks.art = 'schritt' and ks.element = p_ablauf || '#' || p_nr::text and ks.kategorie = 'frei'   -- F1-ter
                                         and ks.fingerabdruck = md5(g.id || '|' || v_titel)) then 'neu'   -- F1-ter
                     else 'ohne_freigabe' end;   -- F1-ter
      select m.v3, m.zweifel into v3, v_zw from public.netz_wort_memo_1221(v_t) m;
      if v3 is null and (p_ablauf in ('jahresabschluss', 'steuer_finanzamt', 'ust_bwa', 'rechnung_verfolgung', 'ausschreibung_angebot')   -- F1
         or exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(public.netz_motor_werte() -> 'schutz_extra') = 'array'   -- F1
                                                                 then public.netz_motor_werte() -> 'schutz_extra' else '[]'::jsonb end) x   -- F1
                     where x in (p_ablauf, p_ablauf || '#' || p_nr::text))) then   -- F1
        v3 := 'extra';   -- F1
      end if;   -- F1
      if v3 is null and v_zw then
        v3 := 'zweifel';
      end if;
    else
      v_f := translate(public.netz_echt_alles_norm(v_t), 'øØłŁıđĐŋŊðÐħĦŧŦĸ', 'oolliddnnddhhttk');   -- F1-bis
      v_f := translate(v_f, '„“”‟‘’‚‛', '""""' || repeat(chr(39), 4));   -- F1-quater (d) : guillemets typographiques → " et ' (U+2000–U+27FF ne sont plus admis)
      v_f := lower(replace(replace(replace(replace(replace(replace(replace(replace(replace(v_f,   -- F1-bis
               'ß', 'ss'), 'ẞ', 'ss'), 'æ', 'ae'), 'Æ', 'ae'), 'œ', 'oe'), 'Œ', 'oe'), 'þ', 'th'), 'Þ', 'th'), 'ĳ', 'ij'));   -- F1-bis
      v_k := regexp_replace(v_f, '[^a-z0-9]+', '', 'g');   -- F1-bis
      v_z := translate(v_k, '0134579', 'oleastg') || ' ' || translate(v_k, '0134579', 'oieastg');   -- F1-quater (b) : 1 → l ET 1 → i, les deux jugées (100030 : l seul)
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
      -- F1-quater (d) : U+2000–U+27FF retirés aussi de la liste admise (100030 : admis) ; (c) une ponctuation ou un symbole DANS un mot
      -- F1-quater   (« Geh@lt », « Geha|t », « R€chnung ») : doute → refusé, au lieu d'être retiré. Restent permis dans un mot :
      -- F1-quater   trait d'union, tiret bas, apostrophe, barre oblique, point (séparateurs, jugés par le texte compact)
      if v3 is null and (v_f ~ ('[^' || chr(1) || '-' || chr(191) || chr(215) || chr(247)   -- F1-quater
                               || chr(10496) || '-' || chr(11263) || chr(12288) || '-' || chr(12351) || chr(65040) || '-' || chr(65135)   -- F1-ter
                               || chr(65520) || '-' || chr(65535) || ']')   -- F1-ter
                         or v_f ~ ('[a-z0-9][^a-z0-9 ._/' || chr(39) || '-]+[a-z]')) then   -- F1-quater (c)
        v3 := 'zweifel';   -- F1-bis
      end if;   -- F1-bis
    end if;   -- C2-VITESSE 1221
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
