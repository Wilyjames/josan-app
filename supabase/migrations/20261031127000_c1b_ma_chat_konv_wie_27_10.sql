-- =============================================================================
-- K1-RECHTE-27 · 30.10.2026 — C1.b « retire » (Inhaber, QCM 30.10. ; Koordinator
-- #43 6527959803) : DIE MA-PROJEKTION FÄLLT, AUCH FÜR chat:konv:*.
-- =============================================================================
-- Entscheid : « La protection du 28.10 « le salarié ne voit que ses propres
-- lignes » reste-t-elle ? » — b) « La retirer », im Chat bestätigt mit « retire ».
-- Für die Wachen 20261029180600/180700 kommt das Verhalten vom 27.10. zurück.
--
-- ZWEI TEILE :
--  ① DATEN (app_state_eigen_spec : Teil-Spec « ma », Weißliste state:fuhrpark) :
--    NICHT hier, sondern im Datenlauf scripts/rechte/zurueck-auf-27-10.mjs,
--    Schalter « C1.b » — mit Vorschau, Sicherung und Rückweg (genau die
--    ROLLBACK-Köpfe von 180600/180700). Ohne « ma » verbirgt
--    app_state_ma_verborgen keinen dieser Schlüssel mehr.
--  ② DIESE MIGRATION : chat:konv:<id> hängt NICHT an einer Spec-Zeile, sondern
--    an der Funktion (180600 E3 « nur bei Beteiligung »). Sie fällt hier : die
--    Fassung von 20261029180700 ohne den Zweig chat:konv. Am 27.10. las der MA
--    chat:konv:* wie jeden Schlüssel ohne Urteil (app_state_lesbar, Lesematrix).
--
-- NICHT HIER : 20261029180800 (« MA mit Dispo-Marke »). Ihr Rückweg nähme einem
-- MA-Konto mit Dispo-Marke das Schreiben von fünf Schlüsseln (Befund Q4 c) — ein
-- Entzug, den das QCM bei C1.b nicht nennt (kein ⚠ retrait). Bleibt bis zum
-- ausdrücklichen Entscheid (RENDU K1-RECHTE-27).
-- BLEIBT (gehört nicht zur MA-Projektion, Koordinator 6527959803) : der Bucket
-- « nur eigene Dateien » (20261030360100) und trg_15z (20261030260000) ; trg_15
-- (MA-Dokumentwache, schon am 27.10.) ; app_state_ma_konv_beteiligt bleibt als
-- Funktion stehen (keine Tür, revoke wie in 180600).
-- Kein Recht, keine Rechtezeile, keine Rolle im Code. Wiederholbar.
--
-- ROLLBACK : die Fassung von app_state_ma_verborgen aus
--   20261029180700_r35_ma_fahrgemeinschaft_nachzug.sql neu einspielen.
-- Bänke : src/__tests__/rechte/zurueck-auf-27-10-entscheide-pglite.test.js (⑧),
--   src/__tests__/w4/r35-ma-nur-eigene-zeilen-pglite.test.js (④).
-- =============================================================================

create or replace function public.app_state_ma_verborgen(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_gk   text := public.app_state_grundschluessel(p_key);
  v_spec jsonb;
begin
  -- C1.b (Inhaber 30.10.) : chat:konv:* ohne Beteiligungs-Prüfung, wie am 27.10.
  if not (v_gk like 'plan:week:%' or v_gk in ('state:msgs', 'state:material', 'state:anwesen', 'state:ln',
                                               'state:psaq', 'state:fahrgemeinschaften', 'state:fahrgemeinschaft',
                                               'state:fahrgemeinschaft_vorschlaege', 'state:fahrgemeinschaft_probleme')) then
    return false;
  end if;
  v_spec := public.app_state_eigen_spec_von(v_gk);
  return v_spec is not null and coalesce((v_spec -> 'ma' ->> 'verbergen')::boolean, false)
     and public.app_state_ma_sitzung()
     and exists (select 1 from public.app_state a where a.key = p_key);
end;
$$;
comment on function public.app_state_ma_verborgen(text) is
  'r35 27.10.2026 : la session MA ne lit pas en entier une cle a part « ma » (verbergen). C1.b 30.10.2026 (Inhaber « retire ») : chat:konv sans controle de participation, comme le 27.10 ; les parts « ma » partent par le Datenlauf (scripts/rechte/zurueck-auf-27-10.mjs).';
revoke all on function public.app_state_ma_verborgen(text) from public, anon, authenticated;
