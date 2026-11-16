-- =============================================================================
-- B-07 · K1E-03 · C15 · TÜR E20 (Befund 38-8) — state:finanzen NUR MIT
-- rentabilitaet.select. Schalter `e20`, Standard AUS.
-- =============================================================================
-- Entscheid: docs/INHABER-ENTSCHEIDE/K1-ENTSCHEIDE-2026-10-31.md, K1E-03 (b)
-- („E20: state:finanzen an rentabilitaet.select"), K4-E20 (LUECKEN-STAND.md:257).
-- Befund 38-8: state:finanzen (Erlöse) lesen alle 15 Dispo-Profile, auch die 8
-- ohne rentabilitaet.select (EL, UK, FG, KS, FP, Vw, Mat, LN) — heute über die
-- Lesematrix-Zeile state:finanzen → finanzen.daten_lesen (20261027040770:386,
-- armiert 20261027040780).
--
-- WO: app_state_lesbar bekommt EINEN ersten Zweig ; alle übrigen Zweige sind
-- wörtlich die Fassung 20261029180700. Die Lesematrix-Zeile bleibt, wie sie
-- ist (nichts gelöscht, nichts umgeschrieben).
-- SCHALTER AUS (Standard): der erste Zweig ist `c15_tuer_zu('e20') and …` und
-- bleibt false — app_state_lesbar rechnet wie heute.
-- SCHALTER EIN: state:finanzen (auch demo:) liest nur, wer
-- rentabilitaet.select hat UND wer es heute liest (Lesematrix
-- finanzen.daten_lesen, armiert) — UND-verknüpft, nicht ersetzt: die Tür
-- entzieht nur, sie gibt nie (FEHLER 81, #43 6541459136 B1). Kein Rollenname,
-- beide Rechte bleiben im Rechte-Editor einstellbar.
-- SCHREIBEN (gemessen, FEHLER 81, #43 6542045464 B2): die Tür ändert nur
-- app_state_lesbar ; das Schreib-Urteil app_state_schreibbar bleibt. Ein update
-- muss aber auch die SELECT-Policy (app_state_lesbar) passieren. Darum verliert
-- bei EIN, wer state:finanzen schreibt, aber rentabilitaet.select nicht hat,
-- auch das Schreiben: in der Saat die EL (Erlöse erfassen, auch demo:) — die
-- EL verliert bei EIN Lesen und auch das Schreiben. Wer rentabilitaet.select
-- hat (GF), schreibt weiter. Ein Schreibweg wird entzogen, keiner gegeben ;
-- hinter dem Schalter, Standard AUS (K1E-03: Lesung oder Schreibweg).
--
-- VOR DEM UMLEGEN: die Lesematrix-Notiz (20261027040770:386) nennt die Leser
-- „postfach, dokumentation, LN, finanzen" — Profile ohne rentabilitaet.select
-- sehen dort nach EIN keine Erlös-Daten mehr. Das ist der Entzug, den K1E-03
-- hinter den Schalter legt.
--
-- Rejouable : create if not exists, on conflict do nothing, create or replace.
-- Banc : src/__tests__/rechte/c15/c15-e20-finanzen-pglite.test.js.
--
-- ROLLBACK :
--   update public.app_state_c15_schalter set scharf = false where tuer = 'e20';
--   (oder app_state_lesbar aus 20261029180700_r35_ma_fahrgemeinschaft_nachzug.sql
--    neu einspielen.)
-- =============================================================================

-- ─────────────────────────────────────────────────────────────────────────────
--  C15 · DIE SCHALTERTAFEL (gleich in jeder C15-Tür-Migration, rejouierbar).
--  Eine Zeile je Tür, Standard AUS. Keine Zeile heißt AUS. Umlegen nur der
--  Inhaber oder die Deploy-Sitzung mit seiner Bestätigung (K1E-03), per SQL :
--    update public.app_state_c15_schalter set scharf = true where tuer = '<tür>';
--  Wie app_state_c12_schalter : kein Client liest oder schreibt die Tafel.
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.app_state_c15_schalter (
  tuer   text primary key check (tuer ~ '^e[0-9]{2}(_[0-9]{2})?$'),
  scharf boolean not null default false,
  notiz  text
);
alter table public.app_state_c15_schalter enable row level security;
revoke all on public.app_state_c15_schalter from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('app_state_c15_schalter', 'system',
   'B-07 K1E-03 C15 (31.10.2026) : die Scharf-Schalter der neun Server-Tueren, eine Zeile je Tuer, Standard AUS. '
   'Ein Systemzustand wie app_state_c12_schalter, nie von einer Werksreset geloescht : entschaerfen ist eine Geste, keine Reinigung.',
   null)
on conflict (tabelle) do nothing;

create or replace function public.c15_tuer_zu(p_tuer text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select s.scharf from public.app_state_c15_schalter s where s.tuer = p_tuer), false);
$$;
revoke all on function public.c15_tuer_zu(text) from public, anon;
grant execute on function public.c15_tuer_zu(text) to authenticated, service_role;

insert into public.app_state_c15_schalter (tuer, scharf, notiz) values
  ('e20', false, 'C15 E20 (38-8) : state:finanzen nur mit rentabilitaet.select UND finanzen.daten_lesen (wie heute). '
          'EIN entzieht die Lesung jedem Profil ohne rentabilitaet.select (Saat: EL, UK, FG, KS, FP, Vw, Mat, LN ; Postfach, Dokumentation, LN-Erloese, Finanzen sehen dort keine Erloese mehr) ; '
          'die EL verliert bei EIN auch das Schreiben auf state:finanzen (auch demo:), das update erreicht die Zeile nicht mehr (SELECT-Policy) ; '
          'nur Entzug, kein Zugewinn ; vor dem Umlegen pruefen, dass r35 (app_state_ma_lese_urteil) in der Zielwelt steht. Standard AUS.')
on conflict (tuer) do nothing;

-- Die Fassung 20261029180700, mit EINEM neuen ersten Zweig. Nur in einer Welt
-- mit r35 (app_state_ma_lese_urteil) — sonst bliebe ein Urteil stehen, das
-- diese Welt gar nicht kennt.
do $do$
begin
  if to_regprocedure('public.app_state_ma_lese_urteil(text)') is null then
    raise notice 'C15 E20 : app_state_ma_lese_urteil fehlt in dieser Welt, app_state_lesbar unveraendert';
    return;
  end if;
  execute $fn$
create or replace function public.app_state_lesbar(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when public.c15_tuer_zu('e20') and public.app_state_grundschluessel(p_key) = 'state:finanzen'
                   then public.authorize('rentabilitaet.select')
                    and coalesce(public.app_state_ma_lese_urteil(p_key),
                                 public.app_state_lese_urteil(p_key), true)
              when public.app_state_grundschluessel(p_key) = 'state:lohnsaetze'
                   then public.authorize('lohnsatz.select') and public.app_state_lohn_enger(p_key)
              when public.app_state_grundschluessel(p_key) = 'state:lohnkosten'
                   then public.authorize('lohn.select') or public.authorize('personalkosten.select')
              when public.app_state_ist_lohn(p_key)
                   then public.authorize('lohn.select') and public.app_state_lohn_enger(p_key)
              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')
              -- r35 : die MA-Sitzung liest ihre Projektion (app_state_eigen_lesen).
              when public.app_state_ma_lese_urteil(p_key) is not null
                   then public.app_state_ma_lese_urteil(p_key)
              when public.app_state_lese_urteil(p_key) is not null
                   then public.app_state_lese_urteil(p_key)
              else true end;
$$
$fn$;
end
$do$;
