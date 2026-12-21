-- =============================================================================
-- 20261214121100 · Z1 AUTO-1214 (15.12.2026) — HOTFIX LENTEUR ② : les listes de mots sur le chemin rapide des regex.
-- =============================================================================
-- CONSTAT (DOK, prod, track_functions, 15.12 01:34Z, après 120900) : netz_schutz_wortliste 2 061 appels, 1 751 ms propres (0,85 ms
--  par appel) ; netz_echt_alles_lohnwort 970 appels, 681 ms propres (0,70 ms). Banc : la fusion de 120900 a mis, dans UNE regex par
--  catégorie, des branches à regard avant / arrière ((?<!…), (?!…)) avec les branches simples ; Postgres juge alors TOUTE l'alternance
--  par son chemin lent. Ici les branches à regard sont mises à part : « v ~ 'simples' or v ~ 'regard' … » (OU booléen exact : une
--  alternance au niveau 0 trouve une correspondance ssi l'une de ses branches en trouve une). Mêmes motifs, au caractère près.
-- CE QUE POSE CETTE MIGRATION (additive ; AUCUN DELETE ; aucune clé ; ni paie ni plafond touchés) — par DEUX gardes indépendantes (①+③ ensemble ; ②
--  seule), chacune SEULEMENT si les corps en place sont ceux de la prod (wortliste d4e4b6dd7200652cc2c46f10e057e28f = 120900 ; eskalation_ketten d5e853d3d964295e75af50cb9c356c14 = 120900 ;
--  lohnwort 66b19ce5e5ad03d8734c7ccfab069133 = 20261202000530) ; sinon NOTICE et rien pour ce bloc :
--  ① netz_schutz_wortliste : les motifs de 20261202000480, par catégorie dans le même ordre ; les simples réunis en un motif, chaque
--     motif à regard seul (18 regex, sous le cache de 32) ; « HU-AU » à part comme avant ;
--  ② netz_echt_alles_lohnwort : le corps de 20261202000530, mais chaque grand motif concaténé « v ~ ('…' || '…') » qui porte des
--     branches à regard devient « (v ~ 'simples' or v ~ 'regard') » (3 groupes) ; les pré-filtres strpos, NFKC, le motif non latin :
--     à l'octet ;
--  ③ netz_eskalation_ketten : le corps de 120900, SEULE l'empreinte gardée de la liste de mots (lot A1b) devient celle de ① ;
--  mêmes droits (service_role seul), immutable, definer, search_path ''.
-- PREUVE : banc src/lib/zwilling/__tests__/netz-woerter-schnell-1214-pglite.test.js — wortliste = 000480 sur 62 629 textes, lohnwort =
--  000530 sur > 28 000 textes, 0 écart ; mêmes branches qu'avant (multiensemble) ; roh / salé / geld / eskalation md5 identiques ;
--  temps avant / après ; garde, rejeu, inverse.
-- INVERSE : supabase/rollback/20261214121100_netz_woerter_schnell_inverse.sql (les trois corps de prod, à l'octet).
-- =============================================================================
do $g$
begin
  -- ① et ③ : la liste de mots et la chaîne qui garde son empreinte (lot A1b), ensemble ou pas du tout
  if coalesce((select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.netz_schutz_wortliste(text)')), '') <> 'd4e4b6dd7200652cc2c46f10e057e28f'
     or coalesce((select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.netz_eskalation_ketten()')), '') <> 'd5e853d3d964295e75af50cb9c356c14' then
    raise notice '20261214121100 : wortliste / eskalation_ketten attendues absentes — rien posé';
    return;
  end if;
  execute $w$create or replace function public.netz_schutz_wortliste(p_text text)
returns text
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  v text := lower(coalesce(p_text, ''));
begin
  v := replace(replace(replace(replace(v, 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss');
  v := replace(replace(replace(v, 'Ä', 'ae'), 'Ö', 'oe'), 'Ü', 'ue');
  v := replace(replace(v, 'projekt_altlasten_steuer', 'projekt_altlasten'), 'bilanz_eingang', 'eingang');
  -- paie
  if v ~ '(?:(lohn|loehn|urlaub|abwesen|zeitbefund|stundenzettel|monatsabschluss|gehalts?|gehaelt|entgelt))|(?:(gleitzeit|stundenkont|zeitkont|freizeitausgleich|elternzeit|freistellung|fehlzeit|abfindung|bonus|verguetung))|(?:(nacht|sonntags|feiertags|schicht|erschwernis|ueberstunden)zuschla[g])|(?:(krank|arbeitsunfaehig|ueberstund|ueberstd|mehrarbeit|vorschuss|spesen))|(?:(^|[^a-z])(lsta|sv|deuv|vl|kug|ue-?std)([^a-z]|$))|(?:(sozialversicher|deuev|minijob|pfaendung|zeiterfass|fehltag|attest|mutterschutz|kurzarbeit|(^|[^a-z])soka))|(?:((ist|soll|mehr|minus|plus|fehl|arbeits|ueber|nacht|wochen|monats|ue)-? ?stunden|stunden(nachweis|liste|pruef|erfass|abrechn|bestaetig|stand)|(^|[^a-z])stunden ?(bestaetig|pruef|erfass|eintrag|meld|korrig|abrechn|auszahl)))|(?:(ausloesung|weihnachtsgeld|verpflegungsmehraufwand|verpflegungspauschale|reisekosten|kilometergeld|kilometerpauschale|vermoegenswirksam|gratifikation|provision))|(?:(mitarbeiterdarlehen|arbeitgeberdarlehen|darlehen an (den |die )?mitarbeiter|brueckentag|gesundmeld|tarif(erhoeh|lohn|vertrag|lich|gruppe|bindung)))' or v ~ 'ferien(?!wohnung|haus|unterkunft|park|anlage)' or v ~ '(?<!versicherungs)praemie' or regexp_replace(v, 'hu\s*[-/+]\s*au([^a-z]|$)', 'hu_tuev\1', 'g') ~ '(^|[^a-z])e?-?au([^a-z]|$)' then
    return 'paie';
  end if;
  -- plan
  if v ~ '(?:(wochenplan|plansperre|planversand|dienstplan|schichtplan|einsatzplan|personalplan|schicht[-_ ]?tausch|einsatztabelle|umplan|einteil|disposition|kalenderwoche|vertretung|planaenderung))|(?:(^|[^a-z])kw([^a-z]|$))|(?:(^|[^a-z])(nacht|frueh|spaet)?schicht)|(?:(^|[^a-z])plan ?(aender|anpass|wechsel))' then
    return 'plan';
  end if;
  -- person
  if v ~ '(?:(abmahn|sanktion|kuendig|entlass|verwarn|einbehalt|retenue|neueinstellung|einstellung|bewerb|austritt|personalakte|disziplin|probezeit|arbeitsvertr(ag|aeg)))|(?:(zeugnis|befristung|versetzung|ermahn|aufhebungsvertrag|arbeitserlaubnis|arbeitsgenehmigung|aufenthaltstitel))' or v ~ '(?<!personen|waren|gueter|material)befoerderung' then
    return 'person';
  end if;
  -- signatur
  if v ~ '(?:(unterschrift|unterschreib|signatur|signier|jahresabschluss|vertraege|unterzeichn|gegenzeichn|vollmacht))' or v ~ 'vertrag(?!en)' or v ~ '(?<!massen|energie|oeko|stoff|co2-)bilanz' then
    return 'signatur';
  end if;
  -- kunde
  if v ~ '(?:(kunde|auftraggeber|angebot|rechnung|nachtrag|nachtraeg|ausschreib|mahn|lieferschein|auftragsbestaetigung|bauherr|gutschrift|inkasso|leistungsverzeichnis|leistungsnachweis|reklamation|aufmass))|(?:(^|[^a-z])ln([^a-z]|$))' then
    return 'kunde';
  end if;
  -- geld
  if v ~ '(?:(zahlung|ueberweis|rueckzahl|auszahl|erstatt|bezahl|kaution|tank|strafzettel|bussgeld|koste[n]|bestellung|einkauf|finanzamt|praemie|(ein|nach|voraus)zahl))|(?:(^|[^a-z])(ge)?zahl(en|t)([^a-z]|$))|(?:(^|[^a-z])(sepa|ust|bwa|aval)([^a-z]|$))' or v ~ 'auslage(?!rung)' or v ~ 'steuer(?!ung|te?([^a-z]|$)|ten([^a-z]|$)|geraet|ventil|kabel|einheit|leitung|schrank|spannung|signal|knueppel|modul|programm|kreis|block|elektronik)' or v ~ 'zuschla[g](?!stoff)' or v ~ '(lastschrift|buergschaft|ustva|ust-va|voranmeldung|elster|skonto|kasse(?!tte)|rueckforder|zahllauf|beitrag|beitraeg|darlehen|gebuehr)' then
    return 'geld';
  end if;
  -- irreversibel
  if v ~ '(?:(loesch|storno|endgueltig|vernicht|abmeld|stilleg|verschrott|verkauf|unfallanzeige|betra-?antrag))' then
    return 'irreversibel';
  end if;
  return null;
end;
$$;$w$;
  execute $w$revoke all on function public.netz_schutz_wortliste(text) from public, anon, authenticated$w$;
  execute $w$grant execute on function public.netz_schutz_wortliste(text) to service_role$w$;
  execute $w$create or replace function public.netz_eskalation_ketten()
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
              and (select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.netz_schutz_wortliste(text)')) = 'efc0dded4236898aba6f38e23b94f044'   -- lot A1b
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
  v := v || public.netz_verantwortung_marken();   -- lot T17 : la fonction responsable par Ablauf, pour le jumeau ('{}' : clé AUS, moteur sans ses lignes, ou rien de réglé — la réponse d'hier à l'octet) (hier : —)
  return v;
end;
$$;$w$;
end
$g$;

do $g$
begin
  -- ② : les mots de la paie, indépendamment
  if coalesce((select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.netz_echt_alles_lohnwort(text)')), '') <> '66b19ce5e5ad03d8734c7ccfab069133' then
    raise notice '20261214121100 : lohnwort attendue absente — rien posé';
    return;
  end if;
  execute $w$create or replace function public.netz_echt_alles_lohnwort(p_text text)
returns boolean
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  -- relecture M3 n° 6 (M2) : « payé(e)(s) », « primé(e)(s) » (participes) neutralisés AVANT la normalisation, qui retire les accents
  v text := public.netz_echt_alles_norm(regexp_replace(lower(normalize(coalesce(p_text, ''), NFKC)), '(pay|prim)é', '\1x', 'g'));   -- relecture M3 (2) : NFC d'abord (hier : lower + remplacements, sans NFC)
begin
  -- M9 (02.12) 000530 r2 : chaque règle d'hier est gardée, mot pour mot, mais regroupée par le MOT qu'elle exige (« zuschl »,
  -- « abrechnung », « bezahlen », std / stunden / zeiten / auszahlung / abschl, « auslo ») : un strpos, quasi gratuit, décide si
  -- le groupe est lu. Le résultat est identique (chaque branche d'un groupe contient son mot) ; le travail tombe, car un libellé
  -- ordinaire ne contient aucun de ces mots. 10 motifs dans ce corps, 2 dans netz_echt_alles_norm : sous le cache de 32 regex
  -- compilées (hier : ~30 ici, au-delà du cache). Les lettres non latines ne sont cherchées que dans un texte non ASCII.
  return
      -- les mots seuls (sans voisinage)
      (v ~ '(freien?[-_ ]?tage|zeitausgleich|arbeitszeit|stempel|payroll|tagegeld|sonderzahlung)|(^|[^a-z])cong(é|e)s?([^a-zé]|$)|(^|[^a-z])pa(i|y)es?([^a-z]|$)|bezuege|zulage|abschl(a|ae)gszahlung|fahrgeld|verdienstbescheinigung|sachbezug|akkord|feiertag|betriebsrente|kindergeld|elterngeld|uberstund|uberstd|bezuge|arbeitsunfahig|vergutung|pfandung|vermogenswirksam|bruckentag|tariferhoh|einsatzstunden|sozialabgaben|sal(ae|a)re?([^a-z]|$)|overtime|time ?sheet|sick ?leave|vacation|pay ?-?out|compensation|r(é|e)mun(é|e)ration|arr(ê|e)ts? (de )?maladie|indemnit(é|e)s?|frais de d(é|e)placement|(^|[^a-z])rtt([^a-z]|$)|wynagrodzen|zaliczk|chorobow|zwolnieni[a-z]* lekarsk|(^|[^a-z0-9])l4([^a-z0-9]|$)|(^|[^a-z])premi(a|i|e|ę)([^a-z]|$)|(^|[^a-z0-9])a1[-_ ]?bescheinigung|salaire|heures? sup|acompte|absence|(^|[^a-z])primes?([^a-z]|$)|salar(y|ies)|(^|[^a-z])wages?([^a-z]|$)|pay ?slip|wyp(ł|l)at|pensj|urlop|nadgodzin' or v ~ '(?<!versicherungs)pramie')
      -- « abrechnung » : Abrechnung Mitarbeiter / der Monteure ; MA-/Mitarbeiter-Abrechnung, Abrechnung MA (relecture M3 n° 5 D3)
      or (strpos(v, 'abrechnung') > 0
          and v ~ ('(mitarbeiter|monteur)[-_ ]?abrechnung|abrechnung[-_: ]*((der|des|fuer|von|pro|je|aller)[-_ ]+)?((die|den|alle)[-_ ]+)?(mitarbeiter|monteur)'
                || '|((^|[^a-z])ma|mitarbeiter)[-_ ]?abrechnung|abrechnung[-_: ]+(ma([^a-z]|$)|mitarbeiter)'))
      -- « bezahlen » : (mitarbeiter|monteur(e)|ma) bezahlen (relecture M3 n° 5 D3)
      or (strpos(v, 'bezahlen') > 0 and v ~ '(mitarbeiter[a-z]*|monteure?|(^|[^a-z])ma)[-_ ]+bezahlen')
      -- « zuschl » : la majoration
      or (strpos(v, 'zuschl') > 0
          -- relecture M3 n° 6 (G2) : composés, singulier et pluriel
          and (v ~ '(nacht|sonntags?|feiertags?|erschwernis|schmutz|monteur|ueberstunden|schicht|wochenend|samstags?|spaet|hoehen)zuschl(a|ae)g|zuschl(a|ae)ge?[-_ :/]+sa([^a-z]|$)|(^|[^a-z])sa[-_ :/]+zuschl(a|ae)g' or v ~ 'zuschl(a|ae)g.{0,30}(wochenend|samstag|sonntag|feiertag|personal(?!aufzug)|arbeiter|leiharbeiter|auszahlen|erschwernis|schmutz|hoehen|spaetschicht|monteur|mitarbeiter|gesellen|azubi|kolonne|nachtarbeit|(^|[^a-z])(nacht|schicht(?!dicke)|team(?!raum)|ma([^a-z]|$)))|(wochenend|samstag|sonntag|feiertag|personal(?!aufzug)|arbeiter|leiharbeiter|auszahlen|erschwernis|schmutz|hoehen|spaetschicht|monteur|mitarbeiter|gesellen|azubi|kolonne|nachtarbeit|(^|[^a-z])(nacht|schicht(?!dicke)|team(?!raum)|ma([^a-z]|$)))[a-z]*.{0,30}zuschl(a|ae)g'))
      -- std / stunden / zeiten / auszahlung / abschl : le voisinage d'un mot de personnel
      or ((strpos(v, 'std') > 0 or strpos(v, 'stunden') > 0 or strpos(v, 'zeiten') > 0 or strpos(v, 'auszahlung') > 0 or strpos(v, 'abschl') > 0)
          -- relecture M3 (3) et n° 5 (D3) : Abschlag près de Mitarbeiter / Monteur / « mitarb. » ; stunden, zeiten, auszahlung près de monteur / mitarbeiter
          and (v ~ 'abschl(a|ae)g.{0,30}(mitarbeiter|monteur|mitarb)|(mitarbeiter|monteur|mitarb).{0,30}abschl(a|ae)g|(stunden|zeiten|auszahlung).{0,30}(monteur|mitarbeiter)|(monteur|mitarbeiter).{0,30}(stunden|zeiten|auszahlung)|(^|[^a-z])std([^a-z]|$).{0,30}(monteur|mitarb)|(monteur|mitarb).{0,30}(^|[^a-z])std([^a-z]|$)|(monteur|arbeits)[-_ ]?std|(^|[^a-z])mas[-_ ]+stunden|stunden.{0,30}mitarb|mitarb.{0,30}stunden|(personal|kolonnen?)[-_ ]?std([^a-z]|$)|(stunden|(^|[^a-z])std|zeiten|abschl(a|ae)g).{0,30}(^|[^a-z])ma([^a-z]|$)|(^|[^a-z])ma[^a-z]((.{0,30}[^a-z])?std([^a-z]|$)|.{0,30}(stunden|zeiten|abschl(a|ae)g))|arbeitsstd' or v ~ '(^|[^a-z])std([^a-z]|$).{0,30}(personal(?!aufzug)|zettel(?!kasten)|nachweis|erfass)|(personal(?!aufzug)|zettel(?!kasten)|nachweis|erfass)[a-z]*.{0,30}(^|[^a-z])std([^a-z]|$)|stunden.{0,30}(personal(?!aufzug)|kolonne|leiharbeiter)|(personal(?!aufzug)|kolonne|leiharbeiter)[a-z]*.{0,30}stunden'))
      -- « auslo » : relecture M3 n° 5 (D1) / n° 6 (G1) — Auslöse, le NOM (non suivi de « n ») ; le VERBE seulement si monteur,
      -- mitarbeiter, ma (mot entier), lohn ou stunden figurent, ou s'il reste une Auslöse une fois retirés « <objet> auslösen »
      or (strpos(v, 'auslo') > 0 and v ~ 'auslo(e)?se'
          and (v ~ 'auslo(e)?se([^n]|$)' or v ~ '((^|[^a-z])ma([^a-z]|$)|monteur|mitarbeiter|lohn|stunden)'
               or regexp_replace(v, '[a-z]*(bestellung|auftrag|vorgang|prozess|alarm|meldung|aktion|ablauf)[-_: ]+auslo(e)?sen([^a-z]|$)', ' ', 'g') ~ 'auslo(e)?se'))
      -- relecture M3 n° 5 (D5) : toute lettre NON LATINE rend le texte paie (liste blanche, inchangée) ; un texte ASCII n'en a pas
      or (octet_length(v) <> char_length(v)
          and v ~ ('[^' || chr(1) || '-' || chr(591) || chr(7680) || '-' || chr(7935) || chr(8192) || '-' || chr(11263) || chr(11360) || '-' || chr(11391)
              || chr(12288) || '-' || chr(12351) || chr(42784) || '-' || chr(43007) || chr(43824) || '-' || chr(43887) || chr(57344) || '-' || chr(63743)
              || chr(65040) || '-' || chr(65135) || chr(65520) || '-' || chr(65535) || chr(126976) || '-' || chr(129023) || ']'));
end;
$$;$w$;
  execute $w$revoke all on function public.netz_echt_alles_lohnwort(text) from public, anon, authenticated$w$;
  execute $w$grant execute on function public.netz_echt_alles_lohnwort(text) to service_role$w$;
end
$g$;
