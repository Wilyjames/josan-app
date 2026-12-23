-- Umkehr von 20261223662000 : die fünf Funktionen wortgleich wie davor, dann die Wache und ihre Liste (sie steht in der Migration).
do $do$
declare r record; v_def text; v_n int;
begin
  for r in select * from (values
    ('vernetzung_auftrag_schritt(uuid,text[],text,text,jsonb)', $r$  if p_nach = 'faellig' and a.status = 'einspruch_frist' and a.einspruch_bis > now() then$r$, $r$  perform public.zwilling_ja_garde(a, p_nach);   -- 662000
  if p_nach = 'faellig' and a.status = 'einspruch_frist' and a.einspruch_bis > now() then$r$),
    ('vernetzung_auftrag_zeile(public.zwilling_auftraege)', $r$and a.entschieden_von = (select auth.uid()));$r$, $r$and a.entschieden_von = (select auth.uid())) || public.zwilling_ja_zeile(a) /* 662000 */;$r$),
    ('netz_pause_fragt_setzen()', $r$  perform public.planspiel_stopp_garde();   -- RECHTE-1223 : der Satz$r$, $r$  perform public.planspiel_tief_garde();   -- 662000 : nur der Administrator$r$),
    ('netz_pause_fragt_status()', $r$when v_max <= 1 then 'fragt_schon' end);$r$, $r$when v_max <= 1 then 'fragt_schon' end)
    || case when public.planspiel_rechte_an() and not public.planspiel_darf_fuer(auth.uid(), 'planspiel.tief') then jsonb_build_object('darf', false, 'entscheidet', 'Das entscheidet: Administrator.') else '{}'::jsonb end;   -- 662000$r$),
    ('v2_dossier_zeile(public.zwilling_entscheidungen)', $r$'rueckgaengig_am', a.rueckgaengig_am)$r$, $r$'rueckgaengig_am', a.rueckgaengig_am) || public.zwilling_ja_zeile(a) /* 662000 */$r$)
  ) as t(name, alt, neu) loop
    v_def := pg_get_functiondef(('public.' || r.name)::regprocedure);
    if position(r.neu in v_def) = 0 then continue; end if;   -- schon zurück
    v_n := (length(v_def) - length(replace(v_def, r.neu, ''))) / length(r.neu);
    if v_n <> 1 then raise exception '662000: % hat einen anderen Text als erwartet (% Stellen)', r.name, v_n; end if;
    execute replace(v_def, r.neu, r.alt);
  end loop;
end
$do$;
drop function if exists public.zwilling_ja_zeile(public.zwilling_auftraege);
drop function if exists public.zwilling_ja_garde(public.zwilling_auftraege, text);
drop function if exists public.zwilling_ja_satz(text, text, text);
drop function if exists public.zwilling_ja_darf_fuer(uuid, text, text, text);
drop function if exists public.zwilling_ja_profile(text, text, text);
drop function if exists public.zwilling_ja_lohn(text, text, text);
drop function if exists public.zwilling_ja_zustaendige_an();
do $kl$ begin if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle = 'zwilling_ablauf_zustaendig'; end if; end $kl$;
drop table if exists public.zwilling_ablauf_zustaendig;
