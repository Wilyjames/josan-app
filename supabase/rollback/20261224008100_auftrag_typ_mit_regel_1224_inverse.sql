-- Inverse de 20261224008100 : les ordres retirés par ce fichier, et pas rouverts depuis, attendent de nouveau.
update public.zwilling_auftraege a
   set status = case a.stufe when 2 then 'vorschlag' else 'wartet_ja' end, entschieden_am = null, grund = null, ergebnis = null
 where a.status = 'verworfen' and a.entschieden_von is null and a.ergebnis ->> 'selbst_zu' = 'typ_mit_regel_1224';
