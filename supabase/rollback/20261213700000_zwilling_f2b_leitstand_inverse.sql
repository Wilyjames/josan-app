-- INVERSE de 20261213700000_zwilling_f2b_leitstand (Z1, lot F2B, 13.12.2026). Le vrai retour est la clé :
-- zwilling:fristen_wirken_1213 ≠ « an » → chaque greffe rend la valeur d'hier ; zwilling:leitstand_voll_1213 ≠ « an » → les
-- sortes neuves répondent « Unbekannte Szenario-Art » et la cinquième boucle 55000. Cet inverse, EN PLUS, retire les onze
-- greffes (le texte d'hier, au caractère près) et ferme les portes appelables. Il n'efface rien : la table des prévisions,
-- les scénarios enregistrés et la contrainte élargie de zwilling_szenario.art restent (la rétrécir pourrait refuser des
-- lignes déjà écrites).

create or replace function public.zwilling_f2b_zurueck(p_fn text, p_motiv text, p_neu text, p_marke text, p_soll int default 1)
returns void language plpgsql volatile security definer set search_path = '' as $$
declare
  v_def text;
begin
  if to_regprocedure(p_fn) is null then return; end if;
  v_def := pg_get_functiondef(to_regprocedure(p_fn));
  if strpos(v_def, p_neu || p_marke) = 0 then return; end if;   -- pas (ou plus) greffée
  execute replace(v_def, p_neu || p_marke, p_motiv);
end;
$$;
revoke all on function public.zwilling_f2b_zurueck(text, text, text, text, int) from public, anon, authenticated, service_role;

do $greffe$
declare
  c_t6a constant text := '-- lot T6a : les paliers et la priorité réglés (zwilling:signal_regler_1204 AN seulement ; AUS : null, la règle d''hier) (hier : —)';
  c_stufe constant text := 'v_stufe := case when v_tage >= 3 then 2 when v_tage >= 1 then 1 else 0 end;';
begin
  -- f2b:1 délai d'une étape d'Ablauf
  perform public.zwilling_f2b_zurueck('public.netz_motor_vorgang_oeffnen(text,integer,text,text,text,uuid)',
    'public.netz_motor_werktage_plus(v_heute, case when jsonb_typeof(v_s -> ''frist_werktage'') = ''number'' then (v_s ->> ''frist_werktage'')::numeric::int else 0 end)',
    'public.netz_motor_werktage_plus(v_heute, coalesce(public.zwilling_frist_wirkt_int(''schritt'', p_ablauf || ''#'' || p_nr::text, case when jsonb_typeof(v_s -> ''frist_werktage'') = ''number'' then (v_s ->> ''frist_werktage'')::numeric::int else 0 end, ''werktage''), 0))',
    '/* f2b:1 */');
  -- f2b:2 paliers des relances du Netz
  perform public.zwilling_f2b_zurueck('public.netz_motor_ticken()',
    'if v_kette is not null then v_schwelle := v_k_wt; end if;',
    'if v_kette is not null then v_schwelle := v_k_wt; end if; v_schwelle := public.zwilling_frist_netz_palier(r.ablauf_id, r.nr, v_palier, v_schwelle);',
    ' /* f2b:2 */');
  -- f2b:3 « Aufgabe eskaliert »
  perform public.zwilling_f2b_zurueck('public.aufgabe_eskalation_soll(timestamp with time zone)',
    'if v_geboren is null or v_geboren > p_jetzt - interval ''24 hours'' then continue; end if;',
    'if v_geboren is null or v_geboren > p_jetzt - make_interval(hours => public.zwilling_frist_wirkt_int(''relance'', ''aufgabe_eskalation'', 24, ''stunden'')) then continue; end if;',
    ' /* f2b:3 */');
  perform public.zwilling_f2b_zurueck('public.aufgabe_eskalation_soll(timestamp with time zone)',
    '|| '' hat seit über 24 Stunden nicht reagiert: keine Organisation vorgeschlagen, kein Status gesetzt.''',
    '|| '' hat seit über '' || public.zwilling_frist_wirkt_int(''relance'', ''aufgabe_eskalation'', 24, ''stunden'')::text || '' Stunden nicht reagiert: keine Organisation vorgeschlagen, kein Status gesetzt.''',
    ' /* f2b:3b */');
  -- f2b:4 / f2b:5 relances de confirmation
  perform public.zwilling_f2b_zurueck('public.bestaetigung_erinnern(timestamp with time zone)', c_stufe,
    'v_stufe := case when v_tage >= public.zwilling_frist_wirkt_int(''relance'', ''bestaetigung:2'', 3, ''tage'') then 2 when v_tage >= public.zwilling_frist_wirkt_int(''relance'', ''bestaetigung:1'', 1, ''tage'') then 1 else 0 end;',
    ' /* f2b:4 */');
  perform public.zwilling_f2b_zurueck('public.bestaetigung_einsatzplanung_erinnern(timestamp with time zone)', c_stufe,
    'v_stufe := case when v_tage >= public.zwilling_frist_wirkt_int(''relance'', ''bestaetigung_einsatzplanung:2'', 3, ''tage'') then 2 when v_tage >= public.zwilling_frist_wirkt_int(''relance'', ''bestaetigung_einsatzplanung:1'', 1, ''tage'') then 1 else 0 end;',
    ' /* f2b:5 */');
  -- f2b:6-9 les waechter TÜV / Führerschein du serveur (seuils seulement)
  perform public.zwilling_f2b_zurueck('public._fz_tuev_soll(jsonb,timestamp with time zone,boolean)', c_t6a,
    c_t6a || E'\n  v_rt := public.zwilling_frist_waechter_tage(''fahrzeug_tuev_laeuft_ab'', v_rt);', '   -- f2b:6');
  perform public.zwilling_f2b_zurueck('public._fz_tuev60_soll(jsonb,timestamp with time zone)', c_t6a,
    c_t6a || E'\n  v_rt := public.zwilling_frist_waechter_tage(''fahrzeug_tuev_laeuft_ab'', v_rt);', '   -- f2b:7');
  perform public.zwilling_f2b_zurueck('public._fz_fs_soll(jsonb,jsonb,timestamp with time zone)', c_t6a,
    c_t6a || E'\n  v_rt := public.zwilling_frist_waechter_tage(''fuehrerschein_laeuft_ab'', v_rt);', '   -- f2b:8');
  perform public.zwilling_f2b_zurueck('public._fz_fs60_soll(jsonb,jsonb,timestamp with time zone)', c_t6a,
    c_t6a || E'\n  v_rt := public.zwilling_frist_waechter_tage(''fuehrerschein_laeuft_ab'', v_rt);', '   -- f2b:9');
end;
$greffe$;

do $greffe2$
begin
  -- f2b:10 : les sortes neuves (clé du Leitstand AN), avant « Unbekannte Szenario-Art »
  perform public.zwilling_f2b_zurueck('public.zwilling_szenario_rechnen(text,jsonb)',
    'raise exception ''Unbekannte Szenario-Art'' using errcode = ''22023'';',
    'if p_art in (''ausfall_personal'', ''plan'', ''ablauf_ausfall'', ''fahrgemeinschaft'') and public.zwilling_leitstand_an() then return public.zwilling_f2b_szenario(p_art, p_eingaben); end if; raise exception ''Unbekannte Szenario-Art'' using errcode = ''22023'';',
    ' /* f2b:10 */');
  -- f2b:11 : une sorte neuve n'est jamais qu'une Übung
  perform public.zwilling_f2b_zurueck('public.zwilling_szenario_speichern(text,text,text,jsonb)',
    'v_erg := public.zwilling_szenario_rechnen(p_art, p_eingaben);',
    'if p_art in (''ausfall_personal'', ''plan'', ''ablauf_ausfall'', ''fahrgemeinschaft'') and p_modus <> ''training'' then raise exception ''Nur als Übung'' using errcode = ''0A000''; end if; v_erg := public.zwilling_szenario_rechnen(p_art, p_eingaben);',
    ' /* f2b:11 */');
end;
$greffe2$;

revoke execute on function public.zwilling_prognose_schreiben(date, jsonb) from authenticated;
revoke execute on function public.zwilling_lernen_lesen() from authenticated;
