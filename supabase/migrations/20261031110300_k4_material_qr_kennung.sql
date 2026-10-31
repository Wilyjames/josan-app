-- ============================================================
--  K4-QR-NEU (30.10.2026, Koordinator #43, Meldung 5) — DER ARTIKEL-CODE
--  KANN NEU ERZEUGT WERDEN.
--
--  « Die App muss bei Kollisionen einen neuen QR-Code erzeugen können. »
--  Bis hier hing der Code allein an der id (material_artikel_code) : eine
--  Dublette wie M-MAGNET liess sich nie auflösen. Die App zieht jetzt auf
--  Knopfdruck eine neue Kennung (Artikel-Feld `qrKennung`, 6 Zeichen A-Z/0-9) ;
--  sie ERSETZT den aus der id abgeleiteten Code (matArtikelCode,
--  src/modules/material/logic.js).
--
--  Der Server zählt deshalb den Code, den das Etikett WIRKLICH trägt :
--  Kennung, sonst id. Die Tür von 20261029180200 (trg_18) bleibt dieselbe ;
--  sie verweigert damit auch eine Kennung, die einen schon vergebenen Code
--  wiederholt. Keine Daten werden geändert, kein Recht wird vergeben.
--  Rejouable : create or replace.
-- ============================================================

create or replace function public.material_artikel_code_von(p_artikel jsonb)
returns text
language sql
immutable
as $$
  select case
    when upper(coalesce(p_artikel ->> 'qrKennung', '')) ~ '^[A-Z0-9]{6}$'
      then 'M-' || upper(p_artikel ->> 'qrKennung')
    else public.material_artikel_code(p_artikel ->> 'id')
  end;
$$;

create or replace function public.material_code_zaehlung(p_inventar jsonb)
returns table (code text, n int, frei int)
language sql
immutable
as $$
  select public.material_artikel_code_von(a), count(*)::int,
         count(*) filter (where not (coalesce(a ->> 'id', '') like 'std-%' and coalesce(a ->> 'stammdatum', '') = 'true'))::int
    from jsonb_array_elements(case when jsonb_typeof(p_inventar) = 'array' then p_inventar else '[]'::jsonb end) a
   where jsonb_typeof(a) = 'object'
   group by 1;
$$;

revoke all on function public.material_artikel_code_von(jsonb) from public, anon, authenticated;
revoke all on function public.material_code_zaehlung(jsonb) from public, anon, authenticated;
