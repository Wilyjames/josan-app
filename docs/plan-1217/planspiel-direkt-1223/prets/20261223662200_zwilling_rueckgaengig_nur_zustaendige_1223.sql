-- 20261223662200 · Z1-MEIN — « RÜCKGÄNGIG » : NUR WER ZUSTÄNDIG IST (Rest von 20261223662000, Auftrag COORD4 vom 23.12.2026).
-- Vorher : jedes Büro-Profil macht einen ausgeführten Auftrag rückgängig, auch einen fremden. Nachher, Schalter zwilling:ja_nur_zustaendige_1223 AN : dieselbe Regel
--   wie für Ja und Nein (zwilling_ja_darf_fuer), dieselbe Phrase « Das entscheidet: … ». Dazu darf immer : wer selbst entschieden hat (entschieden_von), und wer
--   den Auftrag aus seinem eigenen Dossier angelegt hat. Das ABSCHLIESSEN (rueckgaengig_laeuft → …) wird nicht noch einmal geprüft : die Reservierung hat schon geurteilt.
-- Die gelesene Zeile eines ausgeführten Auftrags trägt dann darf_rueckgaengig, und bei Nein entscheidet. Ein eigenes Feld : darf_entscheiden bleibt den offenen Aufträgen.
-- Der Server selbst (auth.uid() leer) läuft durch. Schalter AUS : dieselben Antworten wie gestern, keine neuen Felder.
-- Voraussetzung : 20261223662000. NUR GESCHRIEBEN : COORD2 setzt sie. ZURÜCK : …_inverse.sql, VOR der Umkehr von 662000.
create or replace function public.zwilling_rueck_darf(a public.zwilling_auftraege)
returns boolean language sql stable security definer set search_path = '' as $f$
  select a.entschieden_von is not distinct from auth.uid()
      or (a.schluessel like 'v2dossier:%' and a.erstellt_von is not distinct from auth.uid())
      or public.zwilling_ja_darf_fuer(auth.uid(), a.ablauf, a.schritt, a.geste);
$f$;
revoke all on function public.zwilling_rueck_darf(public.zwilling_auftraege) from public, anon, authenticated;
do $do$
declare r record; v_def text; v_n int;
begin
  for r in select * from (values
    ('zwilling_ja_garde(public.zwilling_auftraege,text)', $r$begin
  if auth.uid() is null or p_nach not in$r$, $r$begin
  if a.status = 'ausgefuehrt' and p_nach in ('rueckgaengig', 'rueckgaengig_laeuft') and auth.uid() is not null and public.zwilling_ja_zustaendige_an() and not public.zwilling_rueck_darf(a) then   -- 662200
    raise exception '%', public.zwilling_ja_satz(a.ablauf, a.schritt, a.geste) using errcode = '42501';
  end if;
  if auth.uid() is null or p_nach not in$r$),
    ('zwilling_ja_zeile(public.zwilling_auftraege)', $r$    else '{}'::jsonb end;$r$, $r$    when a.status = 'ausgefuehrt' and auth.uid() is not null and public.zwilling_ja_zustaendige_an()   -- 662200
    then (select jsonb_build_object('darf_rueckgaengig', d.x) || case when d.x then '{}'::jsonb else jsonb_build_object('entscheidet', public.zwilling_ja_satz(a.ablauf, a.schritt, a.geste)) end from (select public.zwilling_rueck_darf(a) x) d)
    else '{}'::jsonb end;$r$)
  ) as t(name, alt, neu) loop
    v_def := pg_get_functiondef(('public.' || r.name)::regprocedure);
    if position(r.neu in v_def) > 0 then continue; end if;   -- schon gesetzt
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise exception '662200: % hat einen anderen Text als erwartet (% Stellen)', r.name, v_n; end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$do$;
