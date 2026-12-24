-- =============================================================================
-- 20261224003900 · JUMEAU-3 (24.12.2026, compte 4) — LE MOTEUR DES ABLÄUFE N'A PLUS DE PLAFOND ÉCRIT EN DUR. ÉCRITE SEULEMENT : COORD la pose.
-- Ordre du Chef, 24.12., 07:18 : « Toutes les règles doivent être enlevées. »
--
-- Jusqu'ici : netz_motor_ticken coupait les trois réglages à 500 gestes par passage, 200 destinataires de cloche par passage et 50 cloches par personne
-- et par jour, même si un nombre plus grand était réglé ; netz_motor_einstellungen_setzen refusait plus de 500 et de 200.
-- Maintenant : le nombre réglé vaut, tel quel. Les valeurs réglées ne changent pas ; aucun réglage n'est écrit ici. Sans réglage : 25, 10 et 3 comme hier
-- (netz_motor_standard, pas touchée). La seule borne qui reste est celle du type entier de la base (2 000 000 000).
-- Deux corps repris par ancre, sur le texte que la base a aujourd'hui : une ancre absente ou double → avertissement, la fonction reste telle quelle.
-- Aucune clé. Aucune table. Aucun droit. Jamais la paie. Rien vers Lexoffice (autopilot:geld_1214 n'est pas lue ici). Rejouable.
-- INVERSE : supabase/rollback/20261224003900_netz_motor_ohne_obergrenze_1224_inverse.sql
-- BANC : src/modules/tagesbericht/__tests__/netz-ohne-obergrenze-1224-pglite.test.js
-- =============================================================================
do $do$
declare
  v_def text; v_n int; v_da int; r record; v_neu boolean := false;
begin
  if to_regprocedure('public.netz_motor_ticken()') is null then raise notice '003900 : netz_motor_ticken fehlt, nichts zu tun'; return; end if;
  v_def := replace(pg_get_functiondef('public.netz_motor_ticken()'::regprocedure), E'\r', '');
  for r in select * from (values
    ($q$greatest(0, least(500, (w ->> 'max_aktionen_pro_lauf')::numeric::int))$q$,
     $q$greatest(0, (w ->> 'max_aktionen_pro_lauf')::numeric::int)$q$),
    ($q$greatest(0, least(200, (w ->> 'max_glocken_pro_lauf')::numeric::int))$q$,
     $q$greatest(0, (w ->> 'max_glocken_pro_lauf')::numeric::int)$q$),
    ($q$greatest(1, least(50, (w ->> 'max_glocken_pro_empfaenger_tag')::numeric::int))$q$,
     $q$greatest(1, (w ->> 'max_glocken_pro_empfaenger_tag')::numeric::int)$q$)) w(alt, neu) loop
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    v_da := (length(v_def) - length(replace(v_def, r.neu, ''))) / length(r.neu);
    if v_n = 0 and v_da = 1 then continue; end if;   -- schon so
    if v_n <> 1 then raise warning '003900 : Anker % mal gefunden (erwartet : 1), netz_motor_ticken bleibt, wie es ist', v_n; return; end if;
    v_def := replace(v_def, r.alt, r.neu); v_neu := true;
  end loop;
  if v_neu then execute v_def; end if;
end $do$;

do $do$
declare
  v_def text; v_n int; v_da int; r record; v_neu boolean := false;
begin
  if to_regprocedure('public.netz_motor_einstellungen_setzen(jsonb, text, int)') is null then raise notice '003900 : netz_motor_einstellungen_setzen fehlt, nichts zu tun'; return; end if;
  v_def := replace(pg_get_functiondef('public.netz_motor_einstellungen_setzen(jsonb, text, int)'::regprocedure), E'\r', '');
  for r in select * from (values
    ($q$(p_werte ->> 'max_aktionen_pro_lauf')::numeric between 0 and 500)$q$,
     $q$(p_werte ->> 'max_aktionen_pro_lauf')::numeric between 0 and 2000000000)$q$),
    ($q$(p_werte ->> 'max_glocken_pro_lauf')::numeric between 0 and 200)$q$,
     $q$(p_werte ->> 'max_glocken_pro_lauf')::numeric between 0 and 2000000000)$q$)) w(alt, neu) loop
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    v_da := (length(v_def) - length(replace(v_def, r.neu, ''))) / length(r.neu);
    if v_n = 0 and v_da = 1 then continue; end if;   -- schon so
    if v_n <> 1 then raise warning '003900 : Anker % mal gefunden (erwartet : 1), netz_motor_einstellungen_setzen bleibt, wie es ist', v_n; return; end if;
    v_def := replace(v_def, r.alt, r.neu); v_neu := true;
  end loop;
  if v_neu then execute v_def; end if;
end $do$;
