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
--  ⑦ public.planbar_medizinisch(fragen) : le oui / non.
--
-- TOUR 2 (relecture B2, 06.11.2026, rejet de db8795799) — corrigé DANS CE FICHIER (jamais posé en base) :
--  ③a la table type → fonctions est calculée AU SERVEUR : app_state_fn_gross / _fn_code / _fn_schluessel /
--     _fn_kontext copient src/lib/funktionen.js funktionsCode et verwaltung/logic.js fnSchluessel (catalogue
--     intégré, anciennes écritures, fonctions maison et combinaisons d'app:stammdaten) ; le client n'envoie
--     plus que (maId, datum[, regel]) ; le serveur rend TOUS les motifs du jour, chacun avec ses fonctions ;
--  ③b les dates sont bornées : planbar_medizinisch_fenster([p_heute]) = [min(J − 45, 1er du mois précédent), J + 62]
--     (Berlin) ; une question hors borne refuse l'appel (22023) ;
--  ③c qui peut demander : planbar_medizinisch_berechtigt() — plan.anlegen | schreiben.plan | lohn.write |
--     schreiben.lohn | sonder.lohnsperren_baustelle | dokumente.medizinisch.select. Droits de production :
--     AVANT les 15 profils Dispo ; APRÈS administrator, einsatzleiter, geschaeftsfuehrung, lohn,
--     qualitaetsmanagement, teamleiter, verwaltung (fuhrpark, kraftstoff, fahrgemeinschaft, ln_manager,
--     materialwirtschaft, projektmanager, statistiker, unterkunft : 42501) ;
--  ④ ⑤ app_state_verwaltung_med_garde : un typId porté par une pièce cachée ne devient pas « frei » ; la
--     catégorie d'un type existant (catalogue et Papierkorb) ne change pas, dans aucun sens ;
--  ⑧–⑪ (fin du fichier) : glocke_zurueckziehen, glocke_meldungen, le journal (verlauf_* et event_log).
--  ⑧ (deletedAt) : une pièce supprimée ne compte pas — inchangé, désormais prouvé par le banc (gus).
--
-- TOUR 3 (relecture T2 rejetée, règle du coordinateur 06.11 — corrigé dans ce fichier, jamais posé) :
--  règle : le détail médical d'une pièce ne se lit que par la personne et par public.med_detail_erlaubt()
--    (20261106120300) ; pour les autres, la ligne / la cloche n'est pas rendue (masque = absente) ;
--  B-1 : l'audit générique de ma_dokumente dans event_log (typ ma_dokumente.*, aktion NULL : typ_id,
--    ablauf_am) — audit_med_verdeckt, par la policy event_log_select (verlauf_med_verdeckt à 4 arguments) ;
--  B-2 : le journal lit ref_text OBJET (dokument_geprueft|unklar|ungueltig) et details.kategorie ;
--  B-3 / M-1 : glocke_meldungen et glocke_zurueckziehen : toute cloche d'une pièce (glocke_ist_stueck),
--    FAIL-CLOSED — pièce inconnue ou purgée, quelle_id illisible : masquée (med_stueck_verdeckt, une règle) ;
--  M-2 : ⑫ aucune cloche d'une pièce n'est posée dans state:notifv2 (trg_13_notifv2_ohne_stueck) ;
--  M-3 : toute greffe dont le motif manque lève une exception (P0001) ;
--  c / d : planbar_medizinisch_fenster(p_heute date default null) ; le régime est celui de la maison.
-- ROLLBACK :
--   (tour 3) drop trigger trg_13_notifv2_ohne_stueck on public.app_state ; drop function public.notifv2_ohne_stueck(),
--     public.med_stueck_verdeckt(text, text, text, text, boolean), public.audit_med_verdeckt(jsonb),
--     public.verlauf_med_verdeckt(text, text, jsonb, text), public.glocke_ist_stueck(text, text) — après avoir
--     reposé la policy event_log_select (ci-dessous) ;
--   update public.app_state_lesematrix set permission = 'verwaltung.daten_lesen|schreiben.abschluss'
--    where grundschluessel = 'state:verwaltung';
--   rejouer la part « dispo » de 20261029180500 (update app_state_eigen_spec … 'dispo') ;
--   rejouer app_state_eigen_schreiben de 20261029180600, app_state_ma_projektion et
--   app_state_zeile_nur_teil de 20261106120000 ;
--   drop function public.planbar_medizinisch(jsonb), public.planbar_medizinisch_berechtigt(), public.planbar_medizinisch_fenster(date),
--     public.app_state_fn_kontext(jsonb), public.app_state_fn_schluessel(text, jsonb), public.app_state_fn_code(text, jsonb),
--     public.app_state_fn_gross(text), public.med_maske(), public.verlauf_med_verdeckt(text, text, jsonb),
--     public.verlauf_med_verdeckt_pruefen(text, jsonb), public.glocke_med_verdeckt(text, text),
--     public.app_state_verwaltung_med_garde(jsonb, jsonb),
--     public.app_state_verwaltung_dispo_sicht(jsonb), public.app_state_verwaltung_med_eintraege(jsonb, text[]),
--     public.app_state_verwaltung_frei_typen(jsonb),
--     public.app_state_js_wahr(jsonb), public.app_state_js_tag(jsonb);
--   (140300 d'anrufen posée ? la défaire d'abord) ; rejouer glocke_zurueckziehen de 20261106120100, glocke_meldungen de 20261106140200 (m6 d'anrufen ; sans 140200 : de 20261026230400), verlauf_seite de
--   20261103177500, verlauf_richtigstellungen / verlauf_zu_refs de 20261103177600, la policy event_log_select
--   (authorize('verlauf.select')) sur event_log et ses partitions, event_log_partition_anlegen de 20260717000003.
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
    raise exception 'B2 : app_state_ma_projektion — le motif « else null end » n''est pas unique' using errcode = 'P0001';   -- TOUR 3 (M-3)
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
  -- tour 2, ④ : un type porté par une pièce CACHÉE ne devient pas « frei » — ni un type introuvable
  -- recatalogué (« t-weg » remis en « sonstiges »), ni un type du Papierkorb rendu sous une autre
  -- catégorie : ses pièces deviendraient lisibles par qui ne doit pas les lire.
  if exists (select 1 from jsonb_array_elements(public.app_state_verwaltung_med_eintraege(p_voll, v_frei)) e
              where (e ->> 'typId') = any (public.app_state_verwaltung_frei_typen(p_aus))) then
    raise exception 'Keine Berechtigung — ein Dokumenttyp mit verborgenen (medizinischen) Nachweisen wird nicht neu eingeordnet'
      using errcode = '42501';
  end if;
  -- tour 2, ⑤ : la catégorie d'un type EXISTANT ne change pas, dans aucun sens (catalogue et Papierkorb) :
  -- reclasser un type ordinaire en médical cacherait ses pièces sans retour pour ce profil.
  if exists (
    with vorher as (
      select t ->> 'id' as id, coalesce(t ->> 'kategorie', '') as k
        from jsonb_array_elements(case when jsonb_typeof(p_voll -> 'dokumentTypen') = 'array' then p_voll -> 'dokumentTypen' else '[]' end
                               || case when jsonb_typeof(p_voll -> 'dokumentTypenPapierkorb') = 'array' then p_voll -> 'dokumentTypenPapierkorb' else '[]' end) t
       where jsonb_typeof(t) = 'object' and t ? 'id'
    ), nachher as (
      select t ->> 'id' as id, coalesce(t ->> 'kategorie', '') as k
        from jsonb_array_elements(case when jsonb_typeof(p_aus -> 'dokumentTypen') = 'array' then p_aus -> 'dokumentTypen' else '[]' end
                               || case when jsonb_typeof(p_aus -> 'dokumentTypenPapierkorb') = 'array' then p_aus -> 'dokumentTypenPapierkorb' else '[]' end) t
       where jsonb_typeof(t) = 'object' and t ? 'id'
    )
    select 1 from vorher v join nachher n on n.id = v.id where n.k is distinct from v.k) then
    raise exception 'Keine Berechtigung — die Kategorie eines bestehenden Dokumenttyps ändert nur, wer medizinische Dokumente lesen darf'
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
    raise exception 'B2 : app_state_eigen_schreiben — motifs introuvables ou multiples' using errcode = 'P0001';   -- TOUR 3 (M-3)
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
    return left(s, 10)::date;   -- sans fuseau : la date écrite (K14 : pas de « ::timestamp::date »)
  end if;
  return null;
exception when others then return null;
end;
$$;
revoke all on function public.app_state_js_tag(jsonb) from public, anon, authenticated;

-- LA CLÉ D'UNE FONCTION, CÔTÉ SERVEUR (tour 2, relecture B2 ③a : la table type → fonctions ne vient
-- plus du client). Copie de src/lib/funktionen.js funktionsCode et de verwaltung/logic.js fnSchluessel :
-- « 150 SA », « SAKRA », « 150 » → 150 ; une écriture inconnue garde sa forme nue (majuscules, espaces
-- repliés). Le banc de parité (b2-tour2-pglite) compare les deux sur le catalogue entier.
create or replace function public.app_state_fn_gross(p text)
returns text
language sql
immutable
as $$
  select upper(translate(replace(replace(btrim(regexp_replace(coalesce(p, ''),
           '[\s   -     　﻿]+', ' ', 'g')), 'ß', 'SS'), 'ẞ', 'SS'),
           'äöüàáâãåèéêëìíîïòóôõùúûýÿñçæø', 'ÄÖÜÀÁÂÃÅÈÉÊËÌÍÎÏÒÓÔÕÙÚÛÝŸÑÇÆØ'))
$$;
revoke all on function public.app_state_fn_gross(text) from public, anon, authenticated;

-- Le CODE (null si inconnu), avec un contexte { codes, eigene, kombi } (app_state_fn_kontext).
create or replace function public.app_state_fn_code(p text, p_ktx jsonb)
returns text
language plpgsql
immutable
as $$
declare
  -- ALTE_SCHREIBWEISEN (funktionen.js), mot pour mot
  c_alt constant jsonb := '{"SIPO":"100","SI":"100","SICHERUNGSPOSTEN":"100","ASP":"100","SA":"150","SAKRA":"150",
    "SA W":"175","SAW":"175","ARB":"200","ARBEITER":"200","ARB W":"225","ARBW":"225","BAE":"250","BE":"250",
    "BAHNERDER":"250","MO LF":"275","MOLF":"275","MO":"275","LF":"275","SAS":"300","BÜP":"325","BUEP":"325",
    "BUP":"325","HBÜP":"350","HBUEP":"350","HBUP":"350","HIB":"375","HIBA":"375","ATWS BED":"400","ATWS B":"400",
    "ATWS-BED":"400","ATWSBED":"400","ATWS-B":"400","ATWS":"400","WS HFE":"425","HFE":"425","WSHFE":"425",
    "HELFER FA":"375","SA-UV":"150","SAUV":"150","KOORDINATOR":"275","HELFER":"200"}'::jsonb;
  s text := public.app_state_fn_gross(p);
  m text;
  o text;
begin
  if s = '' then return null; end if;
  m := substring(s from '^([0-9]{3})(?![A-Za-z0-9_])');
  if m is not null and (p_ktx -> 'codes') ? m then return m; end if;
  if m is not null and (p_ktx -> 'kombi') ? m then return null; end if;
  if c_alt ? s then return c_alt ->> s; end if;
  if (p_ktx -> 'eigene') ? s then return p_ktx -> 'eigene' ->> s; end if;
  o := regexp_replace(s, '^[0-9]+\s*', '');
  return coalesce(c_alt ->> o, p_ktx -> 'eigene' ->> o);
end;
$$;
revoke all on function public.app_state_fn_code(text, jsonb) from public, anon, authenticated;

-- fnSchluessel : le code, sinon la forme nue ; null pour une écriture vide.
create or replace function public.app_state_fn_schluessel(p text, p_ktx jsonb)
returns text
language sql
immutable
as $$
  select coalesce(public.app_state_fn_code(p, p_ktx), nullif(public.app_state_fn_gross(p), ''))
$$;
revoke all on function public.app_state_fn_schluessel(text, jsonb) from public, anon, authenticated;

-- Le contexte des Stammdaten : codes du catalogue (13 intégrés + fonctions maison valables),
-- sigles maison → code (setEigeneFunktionen), codes tenus par une combinaison (setKombinationen).
create or replace function public.app_state_fn_kontext(p_sd jsonb)
returns jsonb
language plpgsql
immutable
as $$
declare
  c_eingebaut constant text[] := array['100','150','175','200','225','250','275','300','325','350','375','400','425'];
  v_codes  text[];
  v_eigene jsonb;
  v_ktx    jsonb;
  v_kombi  text[] := '{}';
  v_liste  jsonb;
  k        jsonb;
  c        text;
  e1       text;
  e2       text;
begin
  with roh as (
    select btrim(regexp_replace(coalesce(f ->> 'code', ''), '\s+', ' ', 'g')) as code,
           btrim(regexp_replace(coalesce(f ->> 'kuerzel', ''), '\s+', ' ', 'g')) as kuerzel, n
      from jsonb_array_elements(case when jsonb_typeof(p_sd -> 'funktionen') = 'array' then p_sd -> 'funktionen' else '[]' end)
           with ordinality x(f, n)
     where jsonb_typeof(f) = 'object'
  ), gueltig as (
    select code, kuerzel, n, min(n) over (partition by code) as erst
      from roh where code ~ '^[0-9]{3}$' and not (code = any (c_eingebaut)) and kuerzel <> ''
  ), letzte as (
    select distinct on (code) code, kuerzel, erst from gueltig order by code, n desc
  )
  select coalesce(array_agg(code order by code), '{}'),
         coalesce(jsonb_object_agg(public.app_state_fn_gross(kuerzel), code order by erst), '{}'::jsonb)
    into v_codes, v_eigene from letzte;
  v_codes := c_eingebaut || v_codes;
  -- les combinaisons : jugées comme normKombinationen, au premier chargement (KOMBI_CODES = {302})
  v_ktx := jsonb_build_object('codes', to_jsonb(v_codes), 'eigene', v_eigene, 'kombi', '["302"]'::jsonb);
  v_liste := case when jsonb_typeof(p_sd -> 'kombinationen') = 'array' then p_sd -> 'kombinationen'
                  else '[{"code":"302","erste":"300","zweite":"250"}]'::jsonb end;
  for k in select x from jsonb_array_elements(v_liste) x loop
    c := btrim(regexp_replace(coalesce(k ->> 'code', ''), '\s+', ' ', 'g'));
    if c !~ '^[0-9]{3}$' or c = any (v_codes) or c = any (v_kombi) then continue; end if;
    e1 := public.app_state_fn_code(k ->> 'erste', v_ktx);
    e2 := public.app_state_fn_code(k ->> 'zweite', v_ktx);
    if e1 is null or e2 is null or e1 = e2 then continue; end if;
    v_kombi := v_kombi || c;
  end loop;
  return jsonb_build_object('codes', to_jsonb(v_codes), 'eigene', v_eigene, 'kombi', to_jsonb(v_kombi));
end;
$$;
revoke all on function public.app_state_fn_kontext(jsonb) from public, anon, authenticated;

-- QUI PEUT DEMANDER (tour 2, ③c) : les profils qui PLANIFIENT ou LIBÈRENT LA PAIE — et ceux qui lisent
-- déjà le médical. Avant : tout profil Dispo (mitarbeiter.select | verwaltung.daten_lesen, les 15).
-- Après (droits de production 03.11) : administrator, einsatzleiter, geschaeftsfuehrung, lohn,
-- qualitaetsmanagement, teamleiter, verwaltung.
create or replace function public.planbar_medizinisch_berechtigt()
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select auth.uid() is not null and not public.app_state_ma_sitzung()
     and exists (select 1 from public.profiles p where p.id = auth.uid() and p.aktiv and p.role::text <> 'mitarbeiter')
     and (public.authorize('plan.anlegen') or public.authorize('schreiben.plan')
          or public.authorize('lohn.write') or public.authorize('schreiben.lohn')
          or public.authorize('sonder.lohnsperren_baustelle')
          or public.authorize('dokumente.medizinisch.select'))
$$;
revoke all on function public.planbar_medizinisch_berechtigt() from public, anon;
grant execute on function public.planbar_medizinisch_berechtigt() to authenticated, service_role;

-- L'horizon utile (tour 2, ③b) : la paie du mois précédent (au plus tôt aujourd'hui − 45 j, ou le 1er
-- du mois précédent s'il est plus loin) jusqu'à la planification (+ 62 j). Jours de Berlin.
-- TOUR 3 (mineur c) : le jour de référence en paramètre (défaut : aujourd'hui à Berlin) — les bancs
-- fixent l'horloge (J − 45 / J − 46, et le 1er du mois précédent quand il est plus loin).
drop function if exists public.planbar_medizinisch_fenster();
create or replace function public.planbar_medizinisch_fenster(p_heute date default null)
returns daterange
language sql
stable
as $$
  select daterange(least(t - 45, (date_trunc('month', t) - interval '1 month')::date), t + 62, '[]')
    from (select coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date) as t) x
$$;
revoke all on function public.planbar_medizinisch_fenster(date) from public, anon;
grant execute on function public.planbar_medizinisch_fenster(date) to authenticated, service_role;

drop function if exists public.planbar_medizinisch(jsonb, jsonb);
create or replace function public.planbar_medizinisch(p_fragen jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_vw     jsonb;
  v_sd     jsonb;
  v_regel0 text;
  v_ktx    jsonb;
  v_fenster daterange := public.planbar_medizinisch_fenster();
  v_typen  jsonb := '[]'::jsonb;   -- [{id, pflicht, fuer:[clés]}] des types cachés qui sont une Voraussetzung
  v_med    text[];
  v_docs   jsonb;                  -- maId → ses pièces de ces types, dans l'ordre du dossier, sans les supprimées
  f        jsonb;
  t        jsonb;
  d        jsonb;
  v_aus    jsonb := '[]'::jsonb;
  v_gr     jsonb;
  v_ma     text;
  v_tag    date;
  v_regel  text;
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
  if not public.planbar_medizinisch_berechtigt() then
    raise exception 'planbar_medizinisch : keine Berechtigung' using errcode = '42501';
  end if;
  if jsonb_typeof(p_fragen) <> 'array' then
    raise exception 'planbar_medizinisch : fragen ist keine Liste' using errcode = '22023';
  end if;
  if jsonb_array_length(p_fragen) > 5000 then
    raise exception 'planbar_medizinisch : höchstens 5000 Fragen je Aufruf' using errcode = '22023';
  end if;
  -- toutes les questions d'abord : une seule hors de l'horizon refuse l'appel entier
  for f in select x from jsonb_array_elements(p_fragen) x loop
    v_n := v_n + 1;
    if jsonb_typeof(f) <> 'object' or btrim(coalesce(f ->> 'maId', '')) = '' or coalesce(f ->> 'datum', '') !~ '^\d{4}-\d{2}-\d{2}$' then
      raise exception 'planbar_medizinisch : Frage % ohne maId oder Datum (JJJJ-MM-TT)', v_n using errcode = '22023';
    end if;
    begin
      v_tag := (f ->> 'datum')::date;
    exception when others then
      raise exception 'planbar_medizinisch : Frage % — Datum ungültig', v_n using errcode = '22023';
    end;
    if not (v_fenster @> v_tag) then
      raise exception 'planbar_medizinisch : Frage % — Datum % außerhalb des Zeitraums % (Lohn des Vormonats bis Planung)', v_n, v_tag, v_fenster
        using errcode = '22023';
    end if;
  end loop;
  begin
    select a.value::jsonb into v_vw from public.app_state a where a.key = 'state:verwaltung';
  exception when others then v_vw := null;
  end;
  begin
    select a.value::jsonb into v_sd from public.app_state a where a.key = 'app:stammdaten';
  exception when others then v_sd := null;
  end;
  v_regel0 := case when v_sd ->> 'dokumentRegel' = 'auch_fehlend' then 'auch_fehlend' else 'nur_abgelaufen' end;
  v_ktx := public.app_state_fn_kontext(coalesce(v_sd, '{}'::jsonb));
  -- les types dont les pièces sont cachées (médical, ou non classé), avec leurs clés — calculées ICI
  for t in select x from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'dokumentTypen') = 'array' then v_vw -> 'dokumentTypen' else '[]' end) x loop
    if jsonb_typeof(t) <> 'object' then continue; end if;
    if nullif(t ->> 'kategorie', '') is not null and t ->> 'kategorie' <> 'medizinisch' then continue; end if;
    v_typen := v_typen || jsonb_build_array(jsonb_build_object('id', t ->> 'id', 'pflicht', public.app_state_js_wahr(t -> 'pflicht'),
      'fuer', coalesce((select jsonb_agg(k order by n) from (
                 select k, min(n) as n from (
                   select public.app_state_fn_schluessel(case when jsonb_typeof(e) = 'string' then e #>> '{}' when jsonb_typeof(e) in ('number', 'boolean') then e::text else '' end, v_ktx) as k, n
                     from jsonb_array_elements(case when jsonb_typeof(t -> 'voraussetzungFuerFunktionen') = 'array' then t -> 'voraussetzungFuerFunktionen' else '[]' end)
                          with ordinality y(e, n)) z
                  where k is not null group by k) w), '[]'::jsonb)));
  end loop;
  -- istVoraussetzung sans fonctions (« pour quelqu'un ») : Pflicht, ou au moins une fonction visée
  v_typen := coalesce((select jsonb_agg(x.ty order by x.n) from jsonb_array_elements(v_typen) with ordinality x(ty, n)
                        where (x.ty ->> 'pflicht')::boolean or jsonb_array_length(x.ty -> 'fuer') > 0), '[]'::jsonb);
  v_med := array(select y.ty ->> 'id' from jsonb_array_elements(v_typen) y(ty));
  v_docs := coalesce((select jsonb_object_agg(m, ds) from (
              select x.e ->> 'mitarbeiterId' as m, jsonb_agg(x.e order by x.n) as ds
                from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'maDokumente') = 'array' then v_vw -> 'maDokumente' else '[]' end) with ordinality x(e, n)
               where jsonb_typeof(x.e) = 'object' and (x.e ->> 'typId') = any (v_med)
                 and not public.app_state_js_wahr(x.e -> 'deletedAt') and x.e ->> 'mitarbeiterId' is not null
               group by 1) g), '{}'::jsonb);

  for f in select x from jsonb_array_elements(p_fragen) x loop
    v_ma := btrim(f ->> 'maId');
    v_tag := (f ->> 'datum')::date;
    v_regel := v_regel0;   -- TOUR 3 (mineur d) : le régime de la maison (app:stammdaten), jamais celui du client
    v_gr := '[]'::jsonb;
    for t in select x from jsonb_array_elements(v_typen) x loop
      -- l'exemplaire qui compte : celui qui SATISFAIT s'il existe, sinon le plus récent
      b_da := false; b_zae := false; b_gue := false; b_ab := '';
      for d in select x from jsonb_array_elements(coalesce(v_docs -> v_ma, '[]')) x where x ->> 'typId' = t ->> 'id' loop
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
        -- betroffeneFunktionen « pour quelqu'un » : un Pflicht ferme tout (aucune nommée), sinon ses fonctions
        v_gr := v_gr || jsonb_build_array(jsonb_build_object('motiv', v_motiv,
                  'funktionen', case when (t ->> 'pflicht')::boolean then '[]'::jsonb else t -> 'fuer' end));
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
revoke all on function public.planbar_medizinisch(jsonb) from public, anon;
grant execute on function public.planbar_medizinisch(jsonb) to authenticated, service_role;
comment on function public.planbar_medizinisch(jsonb) is
  'DROITS-FUITES B2 06.11.2026 (tour 2) : pour un profil qui planifie ou libère la paie, par personne et date (JJJJ-MM-TT, horizon planbar_medizinisch_fenster), la planifiabilité au regard des pièces MÉDICALES (types medizinisch ou non classés) — planbar, et des motifs fehlt / abgelaufen / ungeprueft avec les fonctions fermées (clés calculées au serveur). Ni type, ni échéance. Régime : celui d''app:stammdaten (le client ne le choisit pas, tour 3). Limite acceptée : interrogé jour par jour, il dit à un profil autorisé le jour où une pièce cesse de valoir.';

-- =============================================================================
-- TOUR 2 (relecture B2, 06.11.2026) — CE QUE LES PROFILS NON MÉDICAUX LISAIENT ENCORE
-- PAR LES CLOCHES ET LE JOURNAL, ET CE QU'ILS RETIRAIENT SANS LE VOIR.
-- =============================================================================
-- ⑧ public.med_maske() : pour la session, « V » (elle lit le médical : rien n'est masqué) ou
--    « M|,ids des pièces cachées,|,types cachés,|,mes ids, » — mis en mémoire pour la transaction
--    (josan.med_maske, clé = compte + claims), parce que la RLS d'event_log l'appelle par ligne.
-- ⑨ glocke_zurueckziehen : un profil qui ne lit pas le médical ne retire pas une cloche
--    « dok-ablauf » d'une pièce cachée — elle n'est pas « disparue », il ne la voit pas.
-- ⑩ glocke_meldungen : une cloche dokument_ablauf ne se lit que par un profil médical, par la
--    porteuse (ses ids, ou « an » = ma:<elle>), ou si la pièce est connue et non cachée.
-- ⑪ le journal : verlauf_seite, verlauf_richtigstellungen, verlauf_zu_refs et la lecture directe
--    d'event_log (policy event_log_select, parent, partitions, et celles à venir) masquent les
--    lignes dokument_* / medizinisch_* d'une pièce cachée (ref, details.typId, details.medizinisch),
--    sauf pour un profil médical et pour la porteuse. L'historique n'est PAS réécrit.
-- =============================================================================

-- ⑧ ---------------------------------------------------------------------------
-- TOUR 3 : « V » = public.med_detail_erlaubt() (20261106120300), la seule règle ; sinon
-- « M|,pièces cachées,|,types cachés,|,mes ids,|,pièces connues non médicales,|,types non médicaux, ».
create or replace function public.med_maske()
returns text
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_schl text := coalesce(auth.uid()::text, '-') || '#' || md5(coalesce(current_setting('request.jwt.claims', true), ''));
  v_alt  text := coalesce(current_setting('josan.med_maske', true), '');
  v_vw   jsonb;
  v_frei text[];
  v_med  jsonb;
  v_aus  text;
begin
  if v_alt <> '' and split_part(v_alt, '§', 1) = v_schl then return split_part(v_alt, '§', 2); end if;
  if public.med_detail_erlaubt() then
    v_aus := 'V';
  else
    begin
      select a.value::jsonb into v_vw from public.app_state a where a.key = 'state:verwaltung';
    exception when others then v_vw := null;
    end;
    v_frei := public.app_state_verwaltung_frei_typen(v_vw);
    v_med := public.app_state_verwaltung_med_eintraege(v_vw, v_frei);
    v_aus := 'M|,' || coalesce((select string_agg(e ->> 'id', ',') from jsonb_array_elements(v_med) e where e ? 'id'), '') || ',|,'
          || coalesce((select string_agg(distinct x, ',') from (
               select e ->> 'typId' as x from jsonb_array_elements(v_med) e where e ? 'typId'
               union
               select t ->> 'id' from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'dokumentTypen') = 'array' then v_vw -> 'dokumentTypen' else '[]' end) t
                where jsonb_typeof(t) = 'object' and not ((t ->> 'id') = any (v_frei))) y), '') || ',|,'
          || coalesce(array_to_string(public.app_state_eigene_ids(), ','), '') || ',|,'
          || coalesce((select string_agg(e ->> 'id', ',')
                         from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'maDokumente') = 'array' then v_vw -> 'maDokumente' else '[]' end) e
                        where jsonb_typeof(e) = 'object' and e ? 'id' and (e ->> 'typId') = any (v_frei)
                          and not exists (select 1 from jsonb_array_elements(v_med) h where h ->> 'id' = e ->> 'id')), '') || ',|,'
          || coalesce(array_to_string(v_frei, ','), '') || ',';
  end if;
  perform set_config('josan.med_maske', v_schl || '§' || v_aus, true);
  return v_aus;
end;
$$;
revoke all on function public.med_maske() from public, anon;
grant execute on function public.med_maske() to authenticated, service_role;

-- Le jugement d'une pièce, la même règle pour le journal et les cloches (TOUR 3 : FAIL-CLOSED).
-- Rend vrai (masqué) sauf : profil médical ; la porteuse (p_wer est à elle) ; une pièce connue non
-- médicale ou un type non médical ; une catégorie nommée non médicale. Une pièce ou un type inconnus
-- (purgés, motif illisible) : masqués.
create or replace function public.med_stueck_verdeckt(p_dok text, p_typ text, p_wer text, p_kategorie text, p_medizinisch boolean)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  m text := public.med_maske();
  v_dok text := nullif(btrim(coalesce(p_dok, '')), '');
  v_typ text := nullif(btrim(coalesce(p_typ, '')), '');
  v_wer text := nullif(btrim(coalesce(p_wer, '')), '');
  v_kat text := nullif(btrim(coalesce(p_kategorie, '')), '');
begin
  if m = 'V' then return false; end if;
  if v_wer is not null and position(',' || v_wer || ',' in split_part(m, '|', 4)) > 0 then return false; end if;   -- la porteuse
  if coalesce(p_medizinisch, false) or v_kat = 'medizinisch' then return true; end if;
  if v_dok is not null and position(',' || v_dok || ',' in split_part(m, '|', 2)) > 0 then return true; end if;
  if v_typ is not null and position(',' || v_typ || ',' in split_part(m, '|', 3)) > 0 then return true; end if;
  if v_typ is not null and position(',' || v_typ || ',' in split_part(m, '|', 6)) > 0 then return false; end if;
  if v_dok is not null and position(',' || v_dok || ',' in split_part(m, '|', 5)) > 0 then return false; end if;
  if v_kat is not null then return false; end if;                                   -- catégorie nommée, non médicale
  return true;                                                                      -- inconnue : masquée
end;
$$;
revoke all on function public.med_stueck_verdeckt(text, text, text, text, boolean) from public, anon;
grant execute on function public.med_stueck_verdeckt(text, text, text, text, boolean) to authenticated, service_role;

-- Une ligne du journal touche-t-elle une pièce cachée à cette session ? (le test coûteux)
-- TOUR 3 (B-2) : ref_text peut être un OBJET (dokument_geprueft|unklar|ungueltig : {dokumentId, typId,
-- mitarbeiterId}) ; details.kategorie = 'medizinisch' compte (pièce purgée dont le type a disparu).
create or replace function public.verlauf_med_verdeckt_pruefen(p_ref text, p_details jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  r jsonb;
  d jsonb := case when jsonb_typeof(p_details) = 'object' then p_details else '{}'::jsonb end;
begin
  if public.med_maske() = 'V' then return false; end if;
  if left(btrim(coalesce(p_ref, '')), 1) = '{' then
    begin r := p_ref::jsonb; exception when others then r := null; end;
    if jsonb_typeof(r) <> 'object' then r := '{}'::jsonb; end if;
  end if;
  return public.med_stueck_verdeckt(
    coalesce(nullif(r ->> 'dokumentId', ''), nullif(d ->> 'dokumentId', ''), case when r is null then p_ref end),
    coalesce(nullif(d ->> 'typId', ''), nullif(r ->> 'typId', '')),
    coalesce(nullif(d ->> 'mitarbeiterId', ''), nullif(d ->> 'maId', ''), nullif(r ->> 'mitarbeiterId', '')),
    d ->> 'kategorie',
    (d ->> 'medizinisch') = 'true');
end;
$$;
revoke all on function public.verlauf_med_verdeckt_pruefen(text, jsonb) from public, anon;
grant execute on function public.verlauf_med_verdeckt_pruefen(text, jsonb) to authenticated, service_role;

-- Le filtre par ligne : seules les lignes d'une pièce (dokument_*, medizinisch_*) paient le test.
create or replace function public.verlauf_med_verdeckt(p_aktion text, p_ref text, p_payload jsonb)
returns boolean
language sql
stable
as $$
  select case when left(coalesce(p_aktion, ''), 9) = 'dokument_' or left(coalesce(p_aktion, ''), 11) = 'medizinisch'
                   or coalesce(p_payload -> 'details' ->> 'medizinisch', '') = 'true'
                   or coalesce(p_payload -> 'details' ->> 'kategorie', '') = 'medizinisch'
              then public.verlauf_med_verdeckt_pruefen(p_ref, p_payload -> 'details')
              else false end
$$;
revoke all on function public.verlauf_med_verdeckt(text, text, jsonb) from public, anon;
grant execute on function public.verlauf_med_verdeckt(text, text, jsonb) to authenticated, service_role;

-- TOUR 3 (B-1) : l'audit générique (trg_99_audit, audit_zeile) de ma_dokumente — typ « ma_dokumente.* »,
-- aktion NULL, payload = la ligne (insert/delete) ou {alt, neu} (update) : typ_id et ablauf_am. Masquée
-- sauf profil médical, la porteuse (mitarbeiter_id = la sienne) et une pièce dont TOUS les types nommés
-- sont libres SELON LE KV (T4 Ma-4, jamais l'enum : le miroir y met 'sonstiges' pour un type sans catégorie) : id KV dans les types libres de med_maske (champ 6) ; hors KV (ni champ 3 ni 6), la catégorie brute du miroir (daten) — fail-closed.
create or replace function public.audit_med_verdeckt(p_payload jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_zeilen jsonb[];
  v_typen  text[];
  v_ma     text[];
  v_ich    uuid;  m text := public.med_maske();
begin
  if m = 'V' then return false; end if;
  v_zeilen := array_remove(array[case when p_payload ? 'neu' or p_payload ? 'alt' then p_payload -> 'neu' else p_payload end,
                                 p_payload -> 'alt'], null);
  v_typen := array(select distinct nullif(btrim(coalesce(z ->> 'typ_id', '')), '') from unnest(v_zeilen) z);
  v_ma    := array(select distinct nullif(btrim(coalesce(z ->> 'mitarbeiter_id', '')), '') from unnest(v_zeilen) z);
  v_ich := public.eigene_mitarbeiter_id();
  if v_ich is not null and cardinality(v_ma) > 0 and v_ich::text = all (v_ma) then return false; end if;   -- la porteuse
  if cardinality(v_typen) = 0 or null = any (v_typen) then return true; end if;
  return exists (select 1 from unnest(v_typen) ty
                  where not exists (select 1 from public.dokument_typen t
                                     where t.id::text = ty and nullif(btrim(coalesce(t.source_key, '')), '') is not null and (position(',' || t.source_key || ',' in split_part(m, '|', 6)) > 0
                                       or (position(',' || t.source_key || ',' in split_part(m, '|', 3)) = 0 and nullif(btrim(coalesce(t.daten ->> 'kategorie', '')), '') is not null and t.daten ->> 'kategorie' <> 'medizinisch'))));
end;
$$;
revoke all on function public.audit_med_verdeckt(jsonb) from public, anon;
grant execute on function public.audit_med_verdeckt(jsonb) to authenticated, service_role;

-- La lecture directe d'event_log : le journal (verlauf) ET l'audit de ma_dokumente.
create or replace function public.verlauf_med_verdeckt(p_aktion text, p_ref text, p_payload jsonb, p_tabelle text)
returns boolean
language sql
stable
as $$
  select case when p_tabelle = 'ma_dokumente' then public.audit_med_verdeckt(p_payload)
              else public.verlauf_med_verdeckt(p_aktion, p_ref, p_payload) end
$$;
revoke all on function public.verlauf_med_verdeckt(text, text, jsonb, text) from public, anon;
grant execute on function public.verlauf_med_verdeckt(text, text, jsonb, text) to authenticated, service_role;

-- Une cloche d'une pièce (dok-ablauf, dok-ablauf-ma, dok-pruefung, dokument-geloescht : la pièce ;
-- dokument-angefordert:<maId>:<typId> : le type demandé) touche-t-elle une pièce cachée à cette session ?
-- TOUR 3 (M-1) : FAIL-CLOSED — une pièce ou un type inconnus (purgés), une quelle_id illisible : masquée.
-- La porteuse : « an » = ma:<elle>.
create or replace function public.glocke_med_verdeckt(p_quelle_id text, p_an text)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  m text := public.med_maske();
  v_dok text := coalesce((regexp_match(coalesce(p_quelle_id, ''), '^(?:dok-ablauf-ma|dok-ablauf|dok-pruefung|dokument-geloescht):([^:]+)'))[1], (regexp_match(coalesce(p_quelle_id, ''), '^dokument-zurueck-(.+)$'))[1]);   -- T3 mi-1 : dokument-zurueck-<id>
  v_typ text := (regexp_match(coalesce(p_quelle_id, ''), '^dokument-angefordert:[^:]*:([^:]+)'))[1];
begin
  if m = 'V' then return false; end if;
  return public.med_stueck_verdeckt(v_dok, v_typ, case when p_an like 'ma:%' then substr(p_an, 4) end, null, false);
end;
$$;
revoke all on function public.glocke_med_verdeckt(text, text) from public, anon;
grant execute on function public.glocke_med_verdeckt(text, text) to authenticated, service_role;

-- La cloche est-elle celle d'une pièce de Verwaltung ? (le test bon marché, avant glocke_med_verdeckt)
-- Les autres « dokument_* » (dokument_gesendet, _unterschrieben, _laeuft_ab… : signatures, dossiers) ne
-- portent pas de pièce médicale : pas touchées.
create or replace function public.glocke_ist_stueck(p_typ text, p_quelle_id text)
returns boolean
language sql
immutable
as $$
  select coalesce(p_typ, '') in ('dokument_ablauf', 'dokument_geloescht', 'dokument_unklar', 'dokument_ungueltig', 'dokument_angefordert', 'dokument_wiederhergestellt')
      or coalesce(p_quelle_id, '') ~ '^(dok-ablauf-ma|dok-ablauf|dok-pruefung|dokument-geloescht|dokument-angefordert):' or coalesce(p_quelle_id, '') like 'dokument-zurueck-%'   -- T3 mi-1
$$;
revoke all on function public.glocke_ist_stueck(text, text) from public, anon;
grant execute on function public.glocke_ist_stueck(text, text) to authenticated, service_role;

-- ⑨ ---------------------------------------------------------------------------
create or replace function public.glocke_zurueckziehen(p_ids text[])
returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_uid   uuid := auth.uid();
  v_rolle text;
  v_n     int;
begin
  if v_uid is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  select role into v_rolle from public.profiles where id = v_uid and aktiv;
  if v_rolle is null then
    raise exception 'Kein aktives Profil' using errcode = '42501';
  end if;
  perform set_config('josan.intern', 'on', true);
  update public.notifications n
     set zurueckgezogen_am = now()
   where n.quelle_id = any (coalesce(p_ids, '{}'))
     and n.zurueckgezogen_am is null
     -- TOUR 2 (relecture B1 ④) : le critère du lot — une session sans droit (Mitarbeiter, ou profil Dispo
     -- sans aucun droit : app_state_ma_sitzung) ne retire que ce qu'elle a émis ou sa propre copie
     and (not public.app_state_ma_sitzung() or n.absender_id = v_uid or n.empfaenger_id = v_uid)
     -- DROITS-FUITES B2 tour 2 / 3 : la cloche d'une pièce que ce profil ne voit pas reste (fail-closed)
     and not (public.glocke_ist_stueck(n.typ, n.quelle_id) and public.glocke_med_verdeckt(n.quelle_id, n.an));
  get diagnostics v_n = row_count;
  perform set_config('josan.intern', '', true);
  return v_n;
end $$;
revoke execute on function public.glocke_zurueckziehen(text[]) from public, anon;
grant execute on function public.glocke_zurueckziehen(text[]) to authenticated, service_role;
comment on function public.glocke_zurueckziehen(text[]) is
  'Wortlaut 532 : retire des avis (par leur id d''émetteur) chez leurs destinataires. DROITS-FUITES 06.11.2026 : un compte Mitarbeiter ne retire que ce qu''il a émis ou sa propre copie ; sans profil actif : 42501. B2 tour 2 : un profil sans dokumente.medizinisch.select ne retire pas l''échéance (dok-ablauf) d''une pièce médicale.';

-- ⑩ ---------------------------------------------------------------------------
create or replace function public.glocke_meldungen(p_typen text[] default null)
returns table (
  id uuid, quelle_id text, an text, typ text, prioritaet text, titel text, text text,
  ziel jsonb, deadline timestamptz, daten jsonb, created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if not public.app_state_lesbar('state:notifv2') then
    return;
  end if;
  return query
    select distinct on (n.quelle_id)
           n.id, n.quelle_id, n.an, n.typ, n.prioritaet::text, n.titel, n.text,
           n.ziel, n.deadline, n.daten, n.created_at
      from public.notifications n
     where n.quelle_id is not null
       and n.zurueckgezogen_am is null
       and n.typ <> 'push_probe'
       and (p_typen is null or n.typ = any (p_typen))
       -- DROITS-FUITES B2 tour 2 / 3 (B-3, M-1) : la cloche d'une pièce (échéance, contrôle, suppression)
       -- aux profils médicaux, à la porteuse, et pour une pièce connue non médicale — sinon masquée
       and not (public.glocke_ist_stueck(n.typ, n.quelle_id) and public.glocke_med_verdeckt(n.quelle_id, n.an))
     order by n.quelle_id, n.created_at desc, n.id;
end;
$$;
revoke all on function public.glocke_meldungen(text[]) from public, anon;
grant execute on function public.glocke_meldungen(text[]) to authenticated, service_role;

-- ⑪ ---------------------------------------------------------------------------
do $do$
declare
  v_fn   text;
  v_def  text;
  v_alt  text := E'where l.quelle_key = ''verlauf''\n';
  v_neu  text := E'where l.quelle_key = ''verlauf'' and not public.verlauf_med_verdeckt(l.aktion, l.ref_text, l.payload)\n';
begin
  foreach v_fn in array array['public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer)',
                              'public.verlauf_richtigstellungen(text, integer, text[])',
                              'public.verlauf_zu_refs(text[], integer)'] loop
    if to_regprocedure(v_fn) is null then
      raise exception 'B2 : % introuvable — le masque du journal ne peut pas être posé', v_fn using errcode = 'P0001';
    end if;
    v_def := pg_get_functiondef(v_fn::regprocedure);
    if position('verlauf_med_verdeckt' in v_def) > 0 then continue; end if;
    if position(v_alt in v_def) = 0 then   -- TOUR 3 (M-3) : jamais en silence (chaque occurrence est greffée)
      raise exception 'B2 : % — motif « where l.quelle_key = verlauf » introuvable', v_fn using errcode = 'P0001';
    end if;
    execute replace(v_def, v_alt, v_neu);
  end loop;
end
$do$;

-- la lecture directe d'event_log (verlauf.select : TL, QM…) : parent, partitions existantes, et à venir
do $do$
declare
  r record;
  v_def text;
  v_alt text := 'using ((select public.authorize(''''verlauf.select'''')))';
  v_neu text := 'using ((select public.authorize(''''verlauf.select'''')) and not public.verlauf_med_verdeckt(aktion, ref_text, payload, tabelle))';
begin
  for r in select c.relname from pg_class c join pg_namespace s on s.oid = c.relnamespace
            where s.nspname = 'public' and (c.relname = 'event_log' or c.oid in (
                    select i.inhrelid from pg_inherits i where i.inhparent = 'public.event_log'::regclass))
              and exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname and p.policyname = 'event_log_select') loop
    execute format('drop policy event_log_select on public.%I', r.relname);
    execute format('create policy event_log_select on public.%I for select to authenticated using '
                || '((select public.authorize(''verlauf.select'')) and not public.verlauf_med_verdeckt(aktion, ref_text, payload, tabelle))', r.relname);
  end loop;
  if to_regprocedure('public.event_log_partition_anlegen(date)') is null then
    raise exception 'B2 : event_log_partition_anlegen introuvable' using errcode = 'P0001';
  end if;
  v_def := pg_get_functiondef('public.event_log_partition_anlegen(date)'::regprocedure);
  -- tour 2 déjà greffé (3 arguments) : on passe au tour 3 (4 arguments, avec tabelle)
  v_def := replace(v_def, 'verlauf_med_verdeckt(aktion, ref_text, payload))', 'verlauf_med_verdeckt(aktion, ref_text, payload, tabelle))');
  if position('verlauf_med_verdeckt' in v_def) = 0 then
    if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then   -- TOUR 3 (M-3)
      raise exception 'B2 : event_log_partition_anlegen — policy introuvable ou multiple' using errcode = 'P0001';
    end if;
    v_def := replace(v_def, v_alt, v_neu);
  end if;
  execute v_def;
  if not exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = 'event_log' and p.policyname = 'event_log_select') then
    raise exception 'B2 : policy event_log_select introuvable sur event_log' using errcode = 'P0001';
  end if;
end
$do$;

-- ⑫ TOUR 3 (M-2) ---------------------------------------------------------------
-- state:notifv2 (la copie KV des cloches) est lue en entier par les profils Dispo et par la MA. Décision
-- du coordinateur : aucune cloche d'une pièce (glocke_ist_stueck : dok-ablauf, dok-ablauf-ma, dok-pruefung,
-- dokument-geloescht ; dokument-angefordert d'un type médical ou inconnu) n'y est jamais écrite — elles vivent dans la table notifications,
-- lue par glocke_meldungen (masque ⑩). Mesuré en prod (lecture seule) : 1 clé, 4952 octets, 0 « dok-ablauf »,
-- 0 « dokument_ » — rien à nettoyer. Le garde est au serveur : toute écriture de la copie (navigateur,
-- restauration, rejeu) la perd avant d'être posée ; le navigateur ne l'envoie plus (notifications/repository.js).
create or replace function public.notifv2_ohne_stueck()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v      jsonb;
  v_neu  jsonb;
  v_frei text[];
begin
  if new.value is null or position('dok' in new.value) = 0 then return new; end if;   -- le cas courant : rien à lire
  begin
    v := new.value::jsonb;
  exception when others then return new;
  end;
  if jsonb_typeof(v) <> 'array' then return new; end if;
  -- une demande (dokument-angefordert:<maId>:<typId>) ne dit pas la pièce : retirée seulement pour un type
  -- qui n'est pas connu non médical ; les autres cloches d'une pièce : toujours retirées
  if position('dokument-angefordert' in new.value) > 0 then
    begin
      select public.app_state_verwaltung_frei_typen(a.value::jsonb) into v_frei from public.app_state a where a.key = 'state:verwaltung';
    exception when others then v_frei := null;
    end;
  end if;
  select coalesce(jsonb_agg(x.e order by x.n), '[]'::jsonb) into v_neu
    from jsonb_array_elements(v) with ordinality x(e, n)
   where not (jsonb_typeof(x.e) = 'object' and public.glocke_ist_stueck(x.e ->> 'typ', x.e ->> 'id')
              and not (coalesce(x.e ->> 'id', '') like 'dokument-angefordert:%'
                       and (regexp_match(x.e ->> 'id', '^dokument-angefordert:[^:]*:([^:]+)'))[1] = any (coalesce(v_frei, '{}'::text[]))));
  if jsonb_array_length(v_neu) <> jsonb_array_length(v) then
    new.value := v_neu::text;
  end if;
  return new;
end;
$$;
revoke all on function public.notifv2_ohne_stueck() from public, anon, authenticated;
drop trigger if exists trg_13_notifv2_ohne_stueck on public.app_state;
create trigger trg_13_notifv2_ohne_stueck before insert or update of value on public.app_state
  for each row when (new.key = 'state:notifv2' or new.key like '%:state:notifv2')
  execute function public.notifv2_ohne_stueck();

-- LECTURE SEULE, POUR LE COORDINATEUR (à jouer en prod, rien n'est réécrit) — les lignes anciennes du
-- journal qui portent une pièce médicale (typId médical ou non classé, ou ref d'une pièce cachée) :
--   with v as (select value::jsonb as w from public.app_state where key = 'state:verwaltung'),
--        f as (select public.app_state_verwaltung_frei_typen(w) as frei, w from v),
--        m as (select array(select e ->> 'id' from jsonb_array_elements(public.app_state_verwaltung_med_eintraege(w, frei)) e) as ids,
--                     array(select t ->> 'id' from jsonb_array_elements(w -> 'dokumentTypen') t where not ((t ->> 'id') = any (frei))) as typen from f)
--   select l.aktion, count(*) from public.event_log l, m
--    where l.quelle_key = 'verlauf' and (left(l.aktion, 9) = 'dokument_' or left(l.aktion, 11) = 'medizinisch')
--      and (l.ref_text = any (m.ids) or (l.payload -> 'details' ->> 'typId') = any (m.typen)
--           or (l.payload -> 'details' ->> 'dokumentId') = any (m.ids))
--    group by 1 order by 2 desc;
