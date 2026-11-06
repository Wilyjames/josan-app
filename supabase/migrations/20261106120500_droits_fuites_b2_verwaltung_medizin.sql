-- =============================================================================
-- DROITS-FUITES B2 (06.11.2026) — LES PIÈCES MÉDICALES DE state:verwaltung NE SE
-- LISENT PLUS QUE PAR QUI A dokumente.medizinisch.select ; LA PLANIFIABILITÉ DES
-- AUTRES PASSE PAR UN OUI / NON DU SERVEUR.
-- =============================================================================
-- MESURE (avant ce fichier, droits de production 03.11, bancs pglite du lot) :
--  · Lohn, Einsatzleiter, Teamleiter et QM lisent state:verwaltung EN ENTIER
--    (lesematrix « verwaltung.daten_lesen|schreiben.abschluss ») : chaque
--    maDokumente[] médical — personne, type de visite, échéance, contrôle ;
--  · les huit autres profils Dispo lisent la part « dispo » (r35, 20261029180500),
--    qui ne retirait que le FICHIER d'une pièce médicale : personne, type et
--    échéance restaient.
--  dokumente.medizinisch.select n'est porté que par administrator,
--  geschaeftsfuehrung et verwaltung (rollenrechte-produktion.json).
--
-- DÉCISION DE WILFRID (06.11.2026, par le coordinateur), option 3 « le serveur
-- dit oui/non » :
--  · Lohn, EL, TL, QM — et tout profil sans dokumente.medizinisch.select — ne
--    reçoivent plus AUCUNE pièce médicale, ni entière ni témoin ;
--  · une fonction serveur en lecture seule rend, par personne, fonction et date,
--    planbar oui/non et un motif court non médical (fehlt / abgelaufen /
--    ungeprüft) — ni type de visite ni échéance — dans les deux régimes, comme
--    verwaltung/logic.js maPlanbar ;
--  · hors ligne, l'écran dit « Prüfung nicht möglich » et ne déclare pas planbar.
--
-- CE QUE CE FICHIER POSE (rejouable) :
--  ① app_state_verwaltung_frei_typen(wert) / _med_eintraege(wert, frei) : les
--    types que le catalogue de la VALEUR classe non médicaux ; les maDokumente
--    d'un autre type (médical, sans catégorie, introuvable — même règle que
--    app_state_verwaltung_medizinisch, r35), avec ou sans id, en un passage.
--  ② app_state_verwaltung_dispo_sicht(wert) : la valeur sans ces entrées et
--    sans medizinischZugriffe. Le projecteur « verwaltung_dispo » de
--    app_state_ma_projektion la sert.
--  ③ la lesematrix de state:verwaltung : la ligne entière se lit avec
--    dokumente.medizinisch.select. Les autres profils Dispo lisent la part
--    « dispo » : projecteur ②, puis les règles « ohne » — qui ne retirent plus
--    rien à verwaltung.daten_lesen | schreiben.abschluss (Lohn, EL, TL, QM
--    gardent tout le reste : congés, PSA, coûts, Schulungen). La règle r35
--    « felder_ohne » (fichier d'une pièce médicale) tombe : la pièce n'y est plus.
--  ④ app_state_eigen_schreiben : une session Dispo qui ne lit pas la ligne et
--    dont la part « dispo » a un projecteur écrit par la différence (comme le
--    Mitarbeiter, B1), si app_state_schreibbar(clé) l'y autorise (la fonction
--    est SECURITY DEFINER : la RLS d'écriture ne la juge pas — mesuré : sans
--    cette ligne, le QM, sans verwaltung.write, écrivait) ; puis la garde ⑤.
--  ⑤ app_state_verwaltung_med_garde(voll, aus) : les entrées médicales, les
--    types médicaux et medizinischZugriffe sortent de l'écriture IDENTIQUES —
--    sinon 42501. Une session qui ne les voit pas ne peut ni les effacer, ni
--    les réécrire par leur id, ni reclasser un type médical.
--  ⑥ app_state_zeile_nur_teil (B1 : les sept clés, session MA) : aussi vrai pour
--    une ligne à part « dispo » projetée (state:verwaltung), pour une session
--    Dispo — la porte des lignes (kv_zeilen_setzen) rend « aus/eigen ».
--  ⑦ public.planbar_medizinisch(fragen, typ_schluessel) : le oui / non.
--
-- LES CLÉS DE FONCTION viennent du client (typ_schluessel : id de type →
-- clés normalisées, src/lib/funktionen.js funktionsCode) : la normalisation
-- vit dans le catalogue du code et dans les sigles de la maison, que le serveur
-- ne tient pas. Le serveur parcourt LUI-MÊME tous les types médicaux et
-- agrège : la réponse ne nomme ni type ni échéance, et deux types en défaut
-- avec le même motif font un seul motif.
--
-- ROLLBACK :
--   update public.app_state_lesematrix set permission = 'verwaltung.daten_lesen|schreiben.abschluss'
--    where grundschluessel = 'state:verwaltung';
--   rejouer la part « dispo » de 20261029180500 (update app_state_eigen_spec … 'dispo') ;
--   rejouer app_state_eigen_schreiben de 20261029180600, app_state_ma_projektion et
--   app_state_zeile_nur_teil de 20261106120000 ;
--   drop function public.planbar_medizinisch(jsonb, jsonb), public.app_state_verwaltung_med_garde(jsonb, jsonb),
--     public.app_state_verwaltung_dispo_sicht(jsonb), public.app_state_verwaltung_med_eintraege(jsonb, text[]),
--     public.app_state_verwaltung_frei_typen(jsonb),
--     public.app_state_js_wahr(jsonb), public.app_state_js_tag(jsonb);
-- =============================================================================

-- ① ---------------------------------------------------------------------------
-- Les ids des types que le catalogue de la VALEUR classe NON médicaux. Une pièce
-- dont le type n'y est pas (médical, sans catégorie, introuvable) est cachée —
-- même règle que app_state_verwaltung_medizinisch (r35), en un seul passage.
create or replace function public.app_state_verwaltung_frei_typen(p_wert jsonb)
returns text[]
language sql
immutable
set search_path to 'public', 'pg_temp'
as $$
  select coalesce(array_agg(t ->> 'id'), '{}'::text[])
    from jsonb_array_elements(case when jsonb_typeof(p_wert) = 'object' and jsonb_typeof(p_wert -> 'dokumentTypen') = 'array'
                                   then p_wert -> 'dokumentTypen' else '[]'::jsonb end) t
   where jsonb_typeof(t) = 'object' and nullif(t ->> 'kategorie', '') is not null and t ->> 'kategorie' <> 'medizinisch'
$$;
revoke all on function public.app_state_verwaltung_frei_typen(jsonb) from public, anon, authenticated;

-- Les entrées médicales de maDokumente, dans leur ordre (avec ou sans id).
create or replace function public.app_state_verwaltung_med_eintraege(p_wert jsonb, p_frei text[])
returns jsonb
language sql
immutable
set search_path to 'public', 'pg_temp'
as $$
  select coalesce(jsonb_agg(x.e order by x.n), '[]'::jsonb)
    from jsonb_array_elements(case when jsonb_typeof(p_wert) = 'object' and jsonb_typeof(p_wert -> 'maDokumente') = 'array'
                                   then p_wert -> 'maDokumente' else '[]'::jsonb end) with ordinality x(e, n)
   where jsonb_typeof(x.e) = 'object' and not coalesce((x.e ->> 'typId') = any (p_frei), false)
$$;
revoke all on function public.app_state_verwaltung_med_eintraege(jsonb, text[]) from public, anon, authenticated;

-- ② ---------------------------------------------------------------------------
create or replace function public.app_state_verwaltung_dispo_sicht(p_wert jsonb)
returns jsonb
language plpgsql
immutable
set search_path to 'public', 'pg_temp'
as $$
declare
  v_frei text[];
begin
  if jsonb_typeof(p_wert) <> 'object' then return p_wert; end if;
  if jsonb_typeof(p_wert -> 'maDokumente') = 'array' then
    v_frei := public.app_state_verwaltung_frei_typen(p_wert);
    p_wert := jsonb_set(p_wert, '{maDokumente}', coalesce((
      select jsonb_agg(x.e order by x.n) from jsonb_array_elements(p_wert -> 'maDokumente') with ordinality x(e, n)
       where not (jsonb_typeof(x.e) = 'object' and not coalesce((x.e ->> 'typId') = any (v_frei), false))), '[]'::jsonb));
  end if;
  return p_wert - 'medizinischZugriffe';
end;
$$;
revoke all on function public.app_state_verwaltung_dispo_sicht(jsonb) from public, anon, authenticated;

-- le projecteur « verwaltung_dispo » dans le répartiteur (corps de 20261106120000)
do $do$
declare
  v_def text := pg_get_functiondef('public.app_state_ma_projektion(text, text, jsonb)'::regprocedure);
  v_alt text := E'    else null end;\n';
  v_neu text := E'    -- DROITS-FUITES B2 (06.11.2026) : la part Dispo de state:verwaltung, sans pièce médicale\n'
             || E'    when ''verwaltung_dispo'' then public.app_state_verwaltung_dispo_sicht(p_wert)\n'
             || E'    else null end;\n';
begin
  if position('verwaltung_dispo' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise notice 'B2 : app_state_ma_projektion — le motif « else null end » n''est pas unique, rien de change';
    return;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
revoke all on function public.app_state_ma_projektion(text, text, jsonb) from public, anon, authenticated;

-- ③ ---------------------------------------------------------------------------
update public.app_state_lesematrix
   set permission = 'dokumente.medizinisch.select',
       notiz = 'DROITS-FUITES B2 06.11.2026 (décision de Wilfrid) : la ligne entière avec les pièces médicales, seulement pour dokumente.medizinisch.select. Les autres profils Dispo : la part « dispo » (projecteur verwaltung_dispo, sans pièce médicale) ; verwaltung.daten_lesen | schreiben.abschluss y gardent tout le reste.'
 where grundschluessel = 'state:verwaltung';

update public.app_state_eigen_spec
   set spec = spec || jsonb_build_object('dispo', '{"quelle_pflicht": true, "projektor": "verwaltung_dispo", "ohne": [
     {"recht": "verwaltung.daten_lesen|schreiben.abschluss",
      "pfade": [["urlaubKonto"], ["urlaubVorlage"], ["uebertragVerfallGebucht"],
                ["psaArtikel"], ["psaBestellungen"], ["psaArtikelPapierkorb"], ["psaBestellungenPapierkorb"],
                ["dokumentTypenPapierkorb"], ["schulungenPapierkorb"], ["maDokumente", "*", "notiz"]]},
     {"recht": "verwaltung.daten_lesen|schreiben.abschluss|ansicht.rentab|ansicht.statkosten|ansicht.statzuord|ansicht.defizit|ansicht.finanzen|ansicht.cockpit|ansicht.gfcockpit",
      "pfade": [["kostenPositionen"], ["kostenPapierkorb"], ["schulungen", "*", "kosten"]]}]}'::jsonb)
 where grundschluessel = 'state:verwaltung'
   and position('verwaltung_dispo' in coalesce(spec -> 'dispo' ->> 'projektor', '')) = 0;

-- ⑤ ---------------------------------------------------------------------------
create or replace function public.app_state_verwaltung_med_garde(p_voll jsonb, p_aus jsonb)
returns void
language plpgsql
immutable
set search_path to 'public', 'pg_temp'
as $$
declare
  v_frei  text[] := public.app_state_verwaltung_frei_typen(p_voll);
  v_typen text[];
  a jsonb;
  b jsonb;
begin
  if jsonb_typeof(p_voll) <> 'object' then return; end if;
  if jsonb_typeof(p_aus) <> 'object' then
    raise exception 'state:verwaltung : la valeur doit rester un objet' using errcode = '42501';
  end if;
  -- les entrées médicales (au sens du catalogue d'AVANT) : les mêmes, dans le même ordre,
  -- ni retirées, ni réécrites, ni ajoutées
  if public.app_state_verwaltung_med_eintraege(p_voll, v_frei) is distinct from public.app_state_verwaltung_med_eintraege(p_aus, v_frei) then
    raise exception 'Keine Berechtigung — medizinische Dokumente ändert nur, wer sie lesen darf (dokumente.medizinisch.select)'
      using errcode = '42501';
  end if;
  -- les types médicaux : ni retirés ni reclassés (un type reclassé rendrait ses pièces lisibles)
  v_typen := array(select t ->> 'id' from jsonb_array_elements(case when jsonb_typeof(p_voll -> 'dokumentTypen') = 'array' then p_voll -> 'dokumentTypen' else '[]' end) t
                    where jsonb_typeof(t) = 'object' and not ((t ->> 'id') = any (v_frei)));
  a := coalesce((select jsonb_agg(t order by t ->> 'id') from jsonb_array_elements(p_voll -> 'dokumentTypen') t
                  where jsonb_typeof(t) = 'object' and (t ->> 'id') = any (v_typen)), '[]');
  b := coalesce((select jsonb_agg(t order by t ->> 'id') from jsonb_array_elements(case when jsonb_typeof(p_aus -> 'dokumentTypen') = 'array' then p_aus -> 'dokumentTypen' else '[]' end) t
                  where jsonb_typeof(t) = 'object' and (t ->> 'id') = any (v_typen)), '[]');
  if a is distinct from b then
    raise exception 'Keine Berechtigung — ein medizinischer Dokumenttyp ändert nur, wer medizinische Dokumente lesen darf'
      using errcode = '42501';
  end if;
  if (p_voll -> 'medizinischZugriffe') is distinct from (p_aus -> 'medizinischZugriffe') then
    raise exception 'Keine Berechtigung — das Zugriffsprotokoll (medizinischZugriffe) bleibt unverändert' using errcode = '42501';
  end if;
end;
$$;
revoke all on function public.app_state_verwaltung_med_garde(jsonb, jsonb) from public, anon, authenticated;

-- ④ ---------------------------------------------------------------------------
do $do$
declare
  v_def  text := pg_get_functiondef('public.app_state_eigen_schreiben(text, text, bigint)'::regprocedure);
  v_a1   text := E'    v_spec := v_spec -> ''ma'';\n  elsif v_spec is not null then\n';
  v_n1   text := E'    v_spec := v_spec -> ''ma'';\n'
               || E'  -- DROITS-FUITES B2 (06.11.2026) : une session Dispo qui ne lit pas la ligne écrit\n'
               || E'  -- par sa part « dispo » quand celle-ci a un projecteur (state:verwaltung).\n'
               || E'  elsif v_spec is not null and not public.app_state_ma_sitzung() and (v_spec -> ''dispo'') ? ''projektor''\n'
               || E'        and not coalesce(public.app_state_lesbar(p_key), false) then\n'
               || E'    v_spec := v_spec -> ''dispo'';\n'
               || E'    -- SECURITY DEFINER : la RLS d''écriture ne joue pas ici — la règle d''écriture de la clé, nommée.\n'
               || E'    if not coalesce(public.app_state_schreibbar(p_key), false) then\n'
               || E'      raise exception ''app_state_eigen_schreiben : % — pas de droit d''''écriture'', p_key using errcode = ''42501'';\n'
               || E'    end if;\n'
               || E'  elsif v_spec is not null then\n';
  v_a2   text := E'    v_aus := public.app_state_ma_einblenden(v_voll, v_sicht, v_neu);\n';
  v_n2   text := E'    v_aus := public.app_state_ma_einblenden(v_voll, v_sicht, v_neu);\n'
               || E'    if (v_spec ->> ''projektor'') = ''verwaltung_dispo'' then\n'
               || E'      perform public.app_state_verwaltung_med_garde(v_voll, v_aus);\n'
               || E'    end if;\n';
begin
  if position('verwaltung_dispo' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_a1, ''))) / length(v_a1) <> 1
     or (length(v_def) - length(replace(v_def, v_a2, ''))) / length(v_a2) <> 1 then
    raise notice 'B2 : app_state_eigen_schreiben — motifs introuvables ou multiples, rien de change';
    return;
  end if;
  execute replace(replace(v_def, v_a1, v_n1), v_a2, v_n2);
end
$do$;

-- ⑥ ---------------------------------------------------------------------------
create or replace function public.app_state_zeile_nur_teil(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select (public.app_state_grundschluessel(p_key) in ('state:ist', 'state:conf', 'state:conf2', 'state:verf',
                                                       'state:wa', 'state:qualis', 'state:durchfuehrung')
          and coalesce(public.app_state_ma_verborgen(p_key), false))
      or (not public.app_state_ma_sitzung()
          and coalesce((public.app_state_eigen_spec_von(public.app_state_grundschluessel(p_key)) -> 'dispo') ? 'projektor', false))
$$;
revoke all on function public.app_state_zeile_nur_teil(text) from public, anon;
grant execute on function public.app_state_zeile_nur_teil(text) to authenticated, service_role;

-- ⑦ ---------------------------------------------------------------------------
-- Vérité de JavaScript pour une valeur JSON (`typ.pflicht`) : false, null, 0, "" et l'absence sont faux.
create or replace function public.app_state_js_wahr(p jsonb)
returns boolean
language sql
immutable
as $$
  select case jsonb_typeof(p)
           when 'boolean' then (p)::text = 'true'
           when 'number'  then (p)::text::numeric <> 0
           when 'string'  then (p #>> '{}') <> ''
           when 'object'  then true
           when 'array'   then true
           else false end
$$;
revoke all on function public.app_state_js_wahr(jsonb) from public, anon, authenticated;

-- Le jour (Europe/Berlin) d'une échéance, comme `mitternachtMs` de verwaltung/logic.js : une date nue
-- est ce jour-là ; un instant avec fuseau se lit à Berlin ; un instant sans fuseau est l'heure locale.
-- NULL : illisible (JavaScript : NaN → tageBis rend null, et « null >= 0 » vaut vrai).
create or replace function public.app_state_js_tag(p jsonb)
returns date
language plpgsql
immutable
as $$
declare
  s text := case when jsonb_typeof(p) = 'string' then p #>> '{}' else null end;
begin
  if s is null then return null; end if;
  if s ~ '^\d{4}-\d{2}-\d{2}$' then return s::date; end if;
  if s ~ '^\d{4}-\d{2}-\d{2}T' then
    if s ~ '(Z|[+-]\d{2}:?\d{2})$' then return (s::timestamptz at time zone 'Europe/Berlin')::date; end if;
    return s::timestamp::date;
  end if;
  return null;
exception when others then return null;
end;
$$;
revoke all on function public.app_state_js_tag(jsonb) from public, anon, authenticated;

create or replace function public.planbar_medizinisch(p_fragen jsonb, p_typ_schluessel jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_uid    uuid := auth.uid();
  v_vw     jsonb;
  v_regel  text;
  v_typen  jsonb;
  v_docs   jsonb;
  f        jsonb;
  t        jsonb;
  d        jsonb;
  v_aus    jsonb := '[]'::jsonb;
  v_gr     jsonb;
  v_ma     text;
  v_tag    date;
  v_keys   text[];
  v_ohne   boolean;          -- keine Funktionen genannt (null) : « pour quelqu'un »
  v_fuer   text[];
  v_pfl    boolean;
  v_rel    boolean;
  v_betr   text[];
  v_ab     date;
  v_gue    boolean;
  v_pr     text;
  v_zae    boolean;
  b_da     boolean;
  b_zae    boolean;
  b_gue    boolean;
  b_ab     text;
  v_motiv  text;
  v_n      int := 0;
begin
  -- contrôle de rôle : une session Dispo active qui lit le personnel ; jamais le Mitarbeiter
  if v_uid is null or public.app_state_ma_sitzung()
     or not exists (select 1 from public.profiles p where p.id = v_uid and p.aktiv and p.role::text <> 'mitarbeiter')
     or not (public.authorize('mitarbeiter.select') or public.authorize('verwaltung.daten_lesen')) then
    raise exception 'planbar_medizinisch : keine Berechtigung' using errcode = '42501';
  end if;
  if jsonb_typeof(p_fragen) <> 'array' then
    raise exception 'planbar_medizinisch : fragen ist keine Liste' using errcode = '22023';
  end if;
  if jsonb_array_length(p_fragen) > 5000 then
    raise exception 'planbar_medizinisch : höchstens 5000 Fragen je Aufruf' using errcode = '22023';
  end if;
  if jsonb_typeof(p_typ_schluessel) <> 'object' then p_typ_schluessel := '{}'::jsonb; end if;
  begin
    select a.value::jsonb into v_vw from public.app_state a where a.key = 'state:verwaltung';
  exception when others then v_vw := null;
  end;
  begin
    select case when a.value::jsonb ->> 'dokumentRegel' = 'auch_fehlend' then 'auch_fehlend' else 'nur_abgelaufen' end
      into v_regel from public.app_state a where a.key = 'app:stammdaten';
  exception when others then v_regel := null;
  end;
  v_regel := coalesce(v_regel, 'nur_abgelaufen');
  v_typen := case when jsonb_typeof(v_vw -> 'dokumentTypen') = 'array' then v_vw -> 'dokumentTypen' else '[]'::jsonb end;

  for f in select x from jsonb_array_elements(p_fragen) x loop
    v_n := v_n + 1;
    v_ma := btrim(coalesce(f ->> 'maId', ''));
    if v_ma = '' or coalesce(f ->> 'datum', '') !~ '^\d{4}-\d{2}-\d{2}$' then
      raise exception 'planbar_medizinisch : Frage % ohne maId oder Datum (JJJJ-MM-TT)', v_n using errcode = '22023';
    end if;
    v_tag := (f ->> 'datum')::date;
    v_ohne := jsonb_typeof(f -> 'funktionen') is distinct from 'array';
    v_keys := case when v_ohne then '{}'::text[] else array(select jsonb_array_elements_text(f -> 'funktionen')) end;
    -- ses pièces, dans l'ordre du dossier, sans les supprimées
    v_docs := coalesce((select jsonb_agg(x.e order by x.n) from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'maDokumente') = 'array' then v_vw -> 'maDokumente' else '[]' end) with ordinality x(e, n)
                         where jsonb_typeof(x.e) = 'object' and x.e ->> 'mitarbeiterId' = v_ma
                           and not public.app_state_js_wahr(x.e -> 'deletedAt')), '[]'::jsonb);
    v_gr := '[]'::jsonb;
    for t in select x from jsonb_array_elements(v_typen) x loop
      if jsonb_typeof(t) <> 'object' then continue; end if;
      -- seuls les types dont les pièces sont cachées (médical, ou non classé)
      if nullif(t ->> 'kategorie', '') is not null and t ->> 'kategorie' <> 'medizinisch' then continue; end if;
      v_pfl := public.app_state_js_wahr(t -> 'pflicht');
      v_fuer := array(select jsonb_array_elements_text(case when jsonb_typeof(p_typ_schluessel -> (t ->> 'id')) = 'array'
                                                             then p_typ_schluessel -> (t ->> 'id') else '[]' end));
      -- istVoraussetzung
      v_rel := case when v_pfl then true
                    when coalesce(cardinality(v_fuer), 0) = 0 then false
                    when v_ohne then true
                    else v_fuer && v_keys end;
      if not v_rel then continue; end if;
      -- betroffeneFunktionen
      v_betr := case when v_pfl then '{}'::text[]
                     when v_ohne or coalesce(cardinality(v_keys), 0) = 0 then v_fuer
                     else array(select u.x from unnest(v_fuer) with ordinality u(x, n) where u.x = any (v_keys) order by u.n) end;
      -- l'exemplaire qui compte : celui qui SATISFAIT s'il existe, sinon le plus récent
      b_da := false; b_zae := false; b_gue := false; b_ab := '';
      for d in select x from jsonb_array_elements(v_docs) x where x ->> 'typId' = t ->> 'id' loop
        if not public.app_state_js_wahr(d -> 'ablaufAm') then
          v_gue := true;
        else
          v_ab := public.app_state_js_tag(d -> 'ablaufAm');
          v_gue := v_ab is null or v_ab >= v_tag;
        end if;
        v_pr := case when public.app_state_js_wahr(d -> 'pruefung') and (d -> 'pruefung' ->> 'status') in ('geprueft', 'unklar', 'ungueltig')
                     then d -> 'pruefung' ->> 'status'
                     when left(case when public.app_state_js_wahr(d -> 'createdAt') then d ->> 'createdAt' else '' end, 10) collate "C" < '2026-08-04' collate "C"
                     then 'geprueft' else 'ungeprueft' end;
        v_zae := v_gue and v_pr = 'geprueft';
        if not b_da or (v_zae and not b_zae)
           or (v_zae = b_zae and (case when public.app_state_js_wahr(d -> 'ablaufAm') then d ->> 'ablaufAm' else '' end) collate "C" > b_ab collate "C") then
          b_da := true; b_zae := v_zae; b_gue := v_gue;
          b_ab := case when public.app_state_js_wahr(d -> 'ablaufAm') then d ->> 'ablaufAm' else '' end;
        end if;
      end loop;
      v_motiv := case when b_da and not b_zae then case when b_gue then 'ungeprueft' else 'abgelaufen' end
                      when not b_da and v_regel = 'auch_fehlend' then 'fehlt'
                      else null end;
      if v_motiv is not null then
        v_gr := v_gr || jsonb_build_array(jsonb_build_object('motiv', v_motiv, 'funktionen', to_jsonb(v_betr)));
      end if;
    end loop;
    -- deux types en défaut avec le même motif sur les mêmes fonctions : un seul motif (ni type ni nombre)
    v_gr := coalesce((select jsonb_agg(distinct g) from jsonb_array_elements(v_gr) g), '[]'::jsonb);
    v_aus := v_aus || jsonb_build_array(jsonb_build_object('maId', v_ma, 'datum', f ->> 'datum',
               'planbar', jsonb_array_length(v_gr) = 0, 'gruende', v_gr));
  end loop;
  return v_aus;
end;
$$;
revoke all on function public.planbar_medizinisch(jsonb, jsonb) from public, anon;
grant execute on function public.planbar_medizinisch(jsonb, jsonb) to authenticated, service_role;
comment on function public.planbar_medizinisch(jsonb, jsonb) is
  'DROITS-FUITES B2 06.11.2026 : pour une session Dispo, par personne, date (JJJJ-MM-TT) et fonctions, la planifiabilité au regard des pièces MÉDICALES (types medizinisch ou non classés) — planbar, et des motifs fehlt / abgelaufen / ungeprueft avec les fonctions fermées. Ni type, ni échéance. Régimes nur_abgelaufen / auch_fehlend d''app:stammdaten, comme verwaltung/logic.js maPlanbar.';
