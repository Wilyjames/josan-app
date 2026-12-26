-- Inverse de 20261226011300_liste_behaelt_die_zahl_1226.sql : le corps d'avant, à l'octet. Les cloches déjà arrivées restent. Rejouable.
do $mig$
declare r record; v text; v_def text; f regprocedure := to_regprocedure('public.nachweis_glocke_ohne_gesundheit_1224()');
begin
  if f is null then raise notice '011300 inverse : public.nachweis_glocke_ohne_gesundheit_1224() absente — rien'; return; end if;
  select md5(replace(p.prosrc, chr(13), '')) into v from pg_catalog.pg_proc p where p.oid = f;
  if v = 'a1be142ec211efdc15fa700448ce1623' then return; end if;   -- déjà fait
  if v <> '8f9c0cc32974f28ed4698f98d36a93c5' then raise exception '011300 inverse : le corps vivant de public.nachweis_glocke_ohne_gesundheit_1224() n''est pas celui attendu (%) — rien n''est changé', v using errcode = 'P0001'; end if;
  v_def := replace(pg_get_functiondef(f), chr(13), '');
  for r in select * from (values
    (0, $x$  if v_liste then   -- 20261226011300 : die Zahl bleibt ; vom Text nur, was niemanden nennt
    new.text := (select nullif(string_agg(t.s, ' · ' order by t.nr), '') from unnest(string_to_array(coalesce(new.text, ''), ' · ')) with ordinality t(s, nr)
                  where t.s ~ '^(Ablauf am [0-9.]{10}|Ablauf vom [0-9.]{10} bis [0-9.]{10}|Nachweise der Mitarbeiter laufen ab\.|Bitte erneuern lassen|kein Sperrgrund|[0-9]{1,6} davon sperren die Person nach dem Ablauf|Bitte erneuern lassen\. ([0-9]{1,6} davon sperren die Person nach dem Ablauf|Erinnerung, kein Sperrgrund)\.)$'
                     or (v_kopie and t.nr = 1 and t.s like 'In Vertretung für %'));
  else
    new.titel := case when v_doku then c_satz else 'Ein geschützter Hinweis' end;
    new.text := case when v_kopie then nullif(split_part(coalesce(new.text, ''), ' · ', 1), '') end;
    if new.text is not null and new.text not like 'In Vertretung für %' then new.text := null; end if;
  end if;
$x$, $y$  new.titel := case when v_doku then c_satz else 'Ein geschützter Hinweis' end;
  new.text := case when v_kopie then nullif(split_part(coalesce(new.text, ''), ' · ', 1), '') end;
  if new.text is not null and new.text not like 'In Vertretung für %' then new.text := null; end if;
$y$),
    (1, $x$  v_geheim boolean;
  v_liste boolean := new.typ in ('dokument_ablauf_liste', 'eskalation_dokument_ablauf_liste')   -- 20261226011300 : die Liste nennt nur eine Zahl
    and coalesce(new.titel, '') ~ '^(Eskalation: )?[0-9]{1,6} (Dokument läuft ab|Dokumente laufen ab|Dokumente? abgelaufen|Dokumente laufen ab oder sind abgelaufen)$';
begin
$x$, $y$  v_geheim boolean;
begin
$y$)) z(nr, von, nach) order by z.nr loop
    if length(v_def) - length(replace(v_def, r.von, '')) <> length(r.von) then raise exception '011300 inverse : une ligne n''est pas exactement une fois là' using errcode = 'P0001'; end if;
    v_def := replace(v_def, r.von, r.nach);
  end loop;
  execute v_def;
  select md5(replace(p.prosrc, chr(13), '')) into v from pg_catalog.pg_proc p where p.oid = f;
  if v <> 'a1be142ec211efdc15fa700448ce1623' then raise exception '011300 inverse : le corps écrit n''est pas celui prévu (%)', v using errcode = 'P0001'; end if;
end $mig$;
