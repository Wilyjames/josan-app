-- Rückweg zu 20261226010200 : die drei Leser und kv_datei_auslagern wie vorher.
-- ZUERST alle Dateien zurückholen (kv_dateien_lauf_starten('zurueck', …) bis dateien = 0) :
-- liegt noch ein Verweis in app_state, bricht diese Datei ab und ändert nichts.
do $mig$
declare
  z     record;
  v_def text;
  a     int;
  e     int;
  v_offen text;   -- zwei Stellen einer Funktion gehen in EINEM create or replace
begin
  if exists (select 1 from public.kv_dateien_stand where ausgelagert_am is not null) then
    raise exception 'Es sind noch Dateien ausgelagert : zuerst zurückholen';
  end if;
  -- von : erstes Zeichen des Einschubs ; bis : erstes Zeichen danach
  for z in select * from (values
    (1, 'public.kv_datei_auslagern(text,text)', $a$,
        'datenTyp', lower($a$, '', $c$)))::text, 2)$c$),
    (2, 'public.kraftstoff_beleg_stellvertretend_protokollieren(text,text,text,text,bigint,text,text,text,date,date,numeric,numeric,text)',
      $a$    if jsonb_typeof(v_datei) = 'object' and v_datei ? 'kvDatei' then   -- kvDatei Anfang$a$, '', $c$    if v_data is null or position(';base64,' in v_data) = 0 then$c$),
    (3, 'public.kraftstoff_beleg_stellvertretend_protokollieren(text,text,text,text,bigint,text,text,text,date,date,numeric,numeric,text)',
      $a$
    end if;   -- kvDatei Ende$a$, 'SELBST', ''),
    (4, 'public.uebernahme_chat_notif_dateien()', $a$if public.kv_datei_ist_verweis(r.vv) then$a$, 'els', $c$if jsonb_typeof(v) = 'string' then$c$),
    (5, 'public.kv_dateien_paritaet()', $a$
                                          when public.kv_datei_ist_verweis(a.value)$a$, '', $c$
                                          else encode(sha256($c$)
    ) as t(nr, fn, von, art, bis)
    order by nr
  loop
    if to_regprocedure(z.fn) is null then continue; end if;
    v_def := coalesce(v_offen, pg_get_functiondef(z.fn::regprocedure));
    a := position(z.von in v_def);
    if a = 0 then continue; end if;
    if z.art = 'SELBST' then e := a + length(z.von);
    else
      e := position(z.bis in substr(v_def, a + 1));
      if e = 0 then raise exception 'DATEIEN-LESER Rückweg : Ende in % nicht gefunden', z.fn; end if;
      e := e + a;
    end if;
    v_offen := left(v_def, a - 1) || substr(v_def, e);
    if z.von not like '%kvDatei Anfang' then execute v_offen; v_offen := null; end if;
  end loop;
end $mig$;
