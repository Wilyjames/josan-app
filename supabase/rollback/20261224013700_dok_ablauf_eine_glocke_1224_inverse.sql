-- 20261224013700, retour : les trois corps d'avant, au caractère. Les cloches-listes déjà posées restent ; la table reste aussi (une repose repart de ce qui est dit).
do $z1$
declare
  r     record;
  v_def text;
begin
  for r in select * from (values
    ('public.dok_glocken_geregelt_1224(uuid,timestamptz)',
     $a$  get diagnostics n = row_count;
  if p_ma is null then n := n + public.dok_ablauf_listen_geregelt_1224(p_jetzt); end if;   -- 20261224013700 : les listes, la nuit
$a$,
     $b$  get diagnostics n = row_count;
$b$),
    ('public.glocke_senden(jsonb)',
     $a$  if v_rolle = 'disposition' then   -- 20261224013700 : déjà dit ne repart pas ; plusieurs papiers, une cloche ; ce qui sort du paquet est compté « unveraendert »
    v_unver := jsonb_array_length(p_liste); p_liste := public.dok_ablauf_buendeln_1224(p_liste); v_unver := v_unver - jsonb_array_length(p_liste);
  end if;
  perform set_config('josan.intern', 'on', true);

  for v_n in select value from jsonb_array_elements(p_liste) loop$a$,
     $b$  perform set_config('josan.intern', 'on', true);

  for v_n in select value from jsonb_array_elements(p_liste) loop$b$),
    ('public.dokumente_ablauf_pruefen()',
     $a$  if v_alerts > 0 then perform public.dok_ablauf_sagen_1224(v_neu); end if;   -- 20261224013700
  return jsonb_build_object('alerts', v_alerts);$a$,
     $b$  return jsonb_build_object('alerts', v_alerts);$b$),
    ('public.dokumente_ablauf_pruefen()',
     $a$          v_neu := v_neu || jsonb_build_object('dok', r.id, 'typ', r.typ_name, 'w', w,   -- 20261224013700 : rien ne sonne ici, une cloche à la fin
                     'q', left('dok-ablauf:' || r.kv_id || ':' || coalesce(nullif(r.kv_ablauf, ''), r.ablauf_am::text) || ':' || w::text, 160));
$a$,
     $b$          -- SANTE-PROD S1 (d) : le bureau, sous la clé de SA cloche (dok-ablauf:<id KV>:<ablaufAm>:<palier>,
          -- verwaltung/repository.js:2658), et seulement si elle n'est pas déjà posée — jamais un jumeau.
          perform set_config('josan.intern', 'on', true);
          insert into public.notifications as n
            (empfaenger_id, an, typ, prioritaet, titel, text, ziel, ref_tabelle, ref_id, quelle_id, absender_id)
          select e, 'dispo:verwaltung', 'dokument_ablauf', 'wichtig'::public.notification_prioritaet,
                 'Dokument läuft ab', r.typ_name || ' läuft in ' || w || ' Tagen ab.',   -- le texte de 120510 ①, inchangé
                 '{"view":"dokumente"}'::jsonb, 'ma_dokumente', r.id,
                 left('dok-ablauf:' || r.kv_id || ':' || coalesce(nullif(r.kv_ablauf, ''), r.ablauf_am::text) || ':' || w::text, 160),
                 null
            from public.glocke_empfaenger('dispo:verwaltung') e
          on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing;
          perform set_config('josan.intern', '', true);
          perform public.benachrichtige_rolle('einsatzleiter', 'dokument_ablauf', 'wichtig',
            'Dokument läuft ab', 'Ein Nachweis läuft in ' || w || ' Tagen ab.',
            'ma_dokumente', r.id);
$b$),
    ('public.dokumente_ablauf_pruefen()',
     $a$  v_alerts int := 0;
  v_neu    jsonb := '[]'::jsonb;   -- 20261224013700 : les papiers de ce passage, dits ensemble à la fin
$a$,
     $b$  v_alerts int := 0;
$b$)
  ) x(fn, alt, neu)
  loop
    if to_regprocedure(r.fn) is null then raise warning '20261224013700 inverse : % fehlt', r.fn; continue; end if;
    v_def := pg_get_functiondef(to_regprocedure(r.fn));
    if position(r.alt in v_def) = 0 then continue; end if;
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then
      raise warning '20261224013700 inverse : Anker in % nicht genau einmal', r.fn; continue;
    end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$z1$;
drop function if exists public.dok_ablauf_sagen_1224(jsonb);
drop function if exists public.dok_ablauf_buendeln_1224(jsonb);
drop function if exists public.dok_ablauf_liste_setzen_1224(text[]);
drop function if exists public.dok_ablauf_liste_text_1224(text);
drop function if exists public.dok_ablauf_gesagt_lesen_1224(text[], text[]);
drop function if exists public.dok_ablauf_listen_geregelt_1224(timestamptz);
delete from public.signale_v2_plan where typ = 'dokument_ablauf_liste';
