-- INVERSE de 20261217201200 (C8) : signale_v2_plan.ablauf reprend la valeur de 20261216300000 d'avant la pose 1217, par typ.
update public.signale_v2_plan as p set ablauf = v.ablauf
  from (values
    ('ln_abgelehnt', 'ln_klaerung#1'::text),
    ('ln_abgelehnt_eskalation', 'ln_klaerung#1'::text),
    ('ln_digital_zurueckgesetzt', 'ln_roh#4'::text),
    ('ln_klaerung_ueberfaellig', 'ln_klaerung#1'::text),
    ('ma_nachweis_eingereicht', 'verwaltung_kv#6'::text),
    ('nachweis_eingereicht', 'verwaltung_kv#6'::text),
    ('notenvorschlag_offen', 'notation_kv__3#2'::text),
    ('plan_lv', 'projekte_projekterepositoryroh#2'::text),
    ('statistik_daten_unvollstaendig', 'statistik_befunde#1'::text),
    ('stellungnahme_erinnerung', 'notation_kv__3#4'::text),
    ('stellungnahme_ohne_antwort', 'notation_kv__3#4'::text),
    ('tagesbericht_erinnerung', 'tagesbericht_tagesberichtrepository#1'::text)
  ) as v (typ, ablauf)
 where p.typ = v.typ and p.ablauf is distinct from v.ablauf;
