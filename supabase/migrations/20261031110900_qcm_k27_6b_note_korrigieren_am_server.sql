-- ============================================================
--  QCM K27.6b (30.10.2026) — ENTSCHEID DES INHABERS :
--  « Non, vérifier aussi au serveur »
--
--  LA FRAGE (Cockpit-Test K4, Kapitel 27, F4) : « `sonder.note_korrigieren`
--  prüft nur der Client. Lohn schreibt `state:notation` ganz (Ausnahme
--  `schreiben.abschluss`) und kann Notenpunkte ohne dieses Recht entfernen.
--  Reicht die Prüfung im Client? »  —  Antwort : nein.
--
--  MESSUNG : `notation/logic.js:548`/`:556` und `repository.js:1004` prüfen
--  das Recht und verlangen die Begründung — am CLIENT. Am Server kennt kein
--  SQL dieses Recht : wer `state:notation` schreiben darf, schreibt die Zeile
--  ganz, und ein zweiter Tab, ein Skript oder ein direkter REST-Aufruf nimmt
--  einen Notenpunkt weg, ohne dass irgendetwas davon weiß.
--
--  DIE REGEL, IN EINEM SATZ : wer das Recht « sonder.note_korrigieren » nicht
--  hat, darf einen BEREITS GESPEICHERTEN Notenpunkt nicht verschwinden lassen
--  und sein Delta nicht ändern. Alles andere an der Zeile bleibt ihm erlaubt
--  — neue Punkte buchen, Stellungnahmen schreiben, den Maßstab stellen : das
--  ist nicht korrigieren.
--
--  WARUM EIN TRIGGER UND KEINE POLICY. Eine RLS-Policy urteilt über die
--  ZEILE, nicht über den Unterschied zweier Zustände. Hier ist aber genau der
--  Unterschied die Frage : dieselbe Schreibung ist erlaubt oder verboten, je
--  nachdem, ob ein Punkt dabei verschwindet. Und der Trigger steht vor JEDEM
--  Weg — MA-Pforte, Dispo-Schreibung, Skript, REST —, während eine Prüfung in
--  einer Pforte durch jede andere ausläuft. Das ist dieselbe Hausregel wie
--  `nimmNoteZurueck` im Client : eine Regel, die nur ein Weg kennt, ist keine.
--
--  WAS NICHT GEPRÜFT WIRD : die BEGRÜNDUNG. Sie gehört zum Vorgang
--  (`logic.js:556`) und steht nicht in `bewertungEreignisse` — der Server
--  sähe sie nicht und würde über ihr Fehlen nichts aussagen können. Der
--  Client bleibt dafür die Pforte ; K27.6 ist dort GRÜN gemessen.
--
--  DIE AUSNAHMEN, BEIDE BENANNT :
--   · Keine Sitzung (`request.jwt.claims` leer) oder `service_role` : das sind
--     Migrationen, Seeds und der Dienst. Gleiche Form wie
--     `app_state_teilrecht_garde` (20261027050000:470).
--   · Eine unlesbare ALTE Zeile : dann ist nichts zu schützen.
--   · DER DEMO-RAUM IST NICHT DAS BUCH. Die Wache hängt nur an
--     `state:notation`, nicht an `demo:state:notation` — gemessen, nicht
--     vermutet : mit beiden Schlüsseln brach `demoRaumLeeren`
--     (demo/global.js:540, die Geste « Demo-Raum leeren »), die jede
--     `demo:`-Zeile auf `null` setzt. Für die Wache verschwindet dabei jeder
--     Punkt, und sie wies die Geste ab — ein geschützter Übungsraum, der die
--     Übung verhindert. Der Gegenstand des Entscheids ist die ECHTE Note
--     eines Mitarbeiters ; die Demo-Zeile wird vom Haus im Ganzen geleert.
--     Bank : `ext26/listen-wache-restfunde-pglite` ③ und `k4-qcm-nb1-pglite` ⑧.
--
--  ROLLBACK : drop trigger trg_19_app_state_notation_korrektur on public.app_state;
-- ============================================================

create or replace function public.app_state_notation_korrektur_recht()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt    jsonb;
  v_neu    jsonb;
  v_alte   jsonb;
  v_neue   jsonb;
  v_weg    integer := 0;
  v_bsp    text;
begin
  -- Migration, Seed, Dienst : kein Urteil (Form von app_state_teilrecht_garde).
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  -- Wer das Recht hat, korrigiert — das ist sein Recht.
  if coalesce(public.hat_recht('sonder.note_korrigieren'), false) then
    return case when tg_op = 'DELETE' then old else new end;
  end if;

  -- Die ganze Zeile löschen heißt JEDEN Punkt löschen.
  if tg_op = 'DELETE' then
    begin v_alt := old.value::jsonb; exception when others then return old; end;
    if jsonb_typeof(v_alt -> 'bewertungEreignisse') = 'array'
       and jsonb_array_length(v_alt -> 'bewertungEreignisse') > 0 then
      raise exception 'Keine Berechtigung — die Noten-Zeile zu löschen nimmt % Notenpunkt(e) weg; dafür braucht es das Recht „Note korrigieren"',
          jsonb_array_length(v_alt -> 'bewertungEreignisse')
        using errcode = '42501', hint = 'Nichts wurde geschrieben.';
    end if;
    return old;
  end if;

  begin v_alt := old.value::jsonb; exception when others then return new; end;  -- alte unlesbar : nichts zu schützen
  v_alte := v_alt -> 'bewertungEreignisse';
  if jsonb_typeof(v_alte) <> 'array' or jsonb_array_length(v_alte) = 0 then return new; end if;

  begin v_neu := new.value::jsonb; exception when others then
    raise exception 'Keine Berechtigung — der neue Noten-Speicher ist nicht lesbar, es wird nichts geschrieben'
      using errcode = '42501';
  end;
  v_neue := case when jsonb_typeof(v_neu -> 'bewertungEreignisse') = 'array'
                 then v_neu -> 'bewertungEreignisse' else '[]'::jsonb end;

  -- EIN Maß für beide Fälle : « except all » gibt die Paare (id, delta) der
  -- ALTEN Liste, die in der neuen nicht mehr vorkommen. Ein verschwundener
  -- Punkt und ein geändertes Delta sind dasselbe Vergehen — der Punkt, wie er
  -- gespeichert war, ist weg. Mengen-Differenz (`all`), damit zwei Punkte mit
  -- gleichem Delta auch als zwei zählen.
  select count(*), min(x.i) into v_weg, v_bsp from (
    select coalesce(e ->> 'id', '') i, coalesce(e -> 'delta', 'null'::jsonb) d
      from jsonb_array_elements(v_alte) e
    except all
    select coalesce(e ->> 'id', '') i, coalesce(e -> 'delta', 'null'::jsonb) d
      from jsonb_array_elements(v_neue) e
  ) x;

  if coalesce(v_weg, 0) > 0 then
    raise exception 'Keine Berechtigung — % Notenpunkt(e) würden verschwinden oder ihr Delta ändern (z. B. %); dafür braucht es das Recht „Note korrigieren"',
        v_weg, coalesce(nullif(v_bsp, ''), 'ohne id')
      using errcode = '42501',
            hint = 'Nichts wurde geschrieben. Ein neuer Punkt darf gebucht werden; einen gespeicherten zurückzunehmen ist eine Korrektur.';
  end if;
  return new;
end $function$;

comment on function public.app_state_notation_korrektur_recht() is
  'QCM K27.6b (30.10.2026) : « vérifier aussi au serveur ». Ohne das Recht sonder.note_korrigieren darf kein gespeicherter Notenpunkt verschwinden und keines seiner Deltas sich ändern — gemessen am Unterschied alt/neu, für JEDEN Schreibweg. Begründung und Rücknahme-Pforte bleiben am Client (K27.6, grün).';

drop trigger if exists trg_19_app_state_notation_korrektur on public.app_state;
create trigger trg_19_app_state_notation_korrektur
  before update or delete on public.app_state
  for each row
  when (old.key = 'state:notation')
  execute function public.app_state_notation_korrektur_recht();

-- A01 : eine Trigger-Funktion ist für die Rollen des Clients nie aufrufbar.
revoke all on function public.app_state_notation_korrektur_recht() from public, anon, authenticated;
