-- ============================================================
--  r35 M1 (27.10.2026, Écran-Tester) — DER ARTIKEL-CODE IST EINDEUTIG.
--
--  Der Code auf Etikett und Scan ist « M- » + die letzten 6 Zeichen der
--  Artikel-id (matArtikelCode, src/modules/material/logic.js). Gemessen auf
--  Staging : M-MAGNET = FA Magnet UND Gleismagnet, M-SIGNAL zweimal — die
--  App warnt selbst « Code nicht eindeutig », und der Scan öffnet das eine
--  Artikel für das andere.
--
--  Die Tür : eine Schreibung von state:material (und demo:state:material),
--  in der ein mehrfach vergebener Code MEHR eigene (nicht mitgelieferte)
--  Artikel trägt als vorher, wird verweigert, mit Motiv. Das automatische
--  Nachsäen der Stammdaten (std-…) zählt nicht als « eigen » : es darf nie
--  jede Material-Schreibung sperren, nur weil ein eigener Artikel zufällig
--  denselben Code trägt wie ein Stammdatum. Bestehende Dubletten blockieren keine andere
--  Schreibung (sonst stünde das Lager still) ; sie werden gelistet
--  (scripts/material-code-dubletten.mjs, nur lesen) und von Hand korrigiert.
--  Nichts wird automatisch umbenannt.
--  Rejouable : create or replace, drop trigger if exists.
-- ============================================================

create or replace function public.material_artikel_code(p_id text)
returns text
language sql
immutable
as $$
  select 'M-' || coalesce(nullif(upper(right(regexp_replace(coalesce(p_id, ''), '[^a-zA-Z0-9]', '', 'g'), 6)), ''), '000000');
$$;

-- code → Anzahl, für ein Inventar (jsonb-Array von Artikeln) ; `frei` = die
-- Artikel, die NICHT mitgelieferte Stammdaten sind (id std-…, stammdatum).
-- Die Lieferung selbst trägt eine bekannte Dublette (std-fa-magnet /
-- std-gleismagnet → M-MAGNET) : das Nachsäen der Stammdaten (repository.js
-- #mitStammdaten) darf sie weiter anlegen — sie steht im Bericht und wird
-- von Hand korrigiert. Jede Dublette mit einem eigenen Artikel wird verweigert.
create or replace function public.material_code_zaehlung(p_inventar jsonb)
returns table (code text, n int, frei int)
language sql
immutable
as $$
  select public.material_artikel_code(a ->> 'id'), count(*)::int,
         count(*) filter (where not (coalesce(a ->> 'id', '') like 'std-%' and coalesce(a ->> 'stammdatum', '') = 'true'))::int
    from jsonb_array_elements(case when jsonb_typeof(p_inventar) = 'array' then p_inventar else '[]'::jsonb end) a
   where jsonb_typeof(a) = 'object'
   group by 1;
$$;

create or replace function public.app_state_material_code_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_neu  jsonb;
  v_alt  jsonb;
  v_code text;
begin
  if public.app_state_grundschluessel(new.key) <> 'state:material' then return new; end if;
  begin v_neu := new.value::jsonb; exception when others then return new; end;
  -- « insert … on conflict do update » feuert BEFORE INSERT vor der
  -- Konflikterkennung, ohne OLD : der bestehende Wert ist dann der der Zeile.
  begin
    if tg_op = 'UPDATE' then v_alt := old.value::jsonb;
    else select a.value::jsonb into v_alt from public.app_state a where a.key = new.key;
    end if;
  exception when others then v_alt := null; end;
  select z.code into v_code
    from public.material_code_zaehlung(v_neu -> 'inventar') z
    left join public.material_code_zaehlung(v_alt -> 'inventar') o on o.code = z.code
   where z.n > 1 and z.frei > coalesce(o.frei, 0)
   limit 1;
  if v_code is not null then
    raise exception 'Artikel-Code % ist schon vergeben — ein Artikel-Code muss eindeutig sein.', v_code
      using errcode = '22023';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_18_app_state_material_code on public.app_state;
create trigger trg_18_app_state_material_code
  before insert or update on public.app_state
  for each row execute function public.app_state_material_code_garde();

revoke all on function public.app_state_material_code_garde() from public, anon, authenticated;
revoke all on function public.material_artikel_code(text) from public, anon, authenticated;
revoke all on function public.material_code_zaehlung(jsonb) from public, anon, authenticated;
