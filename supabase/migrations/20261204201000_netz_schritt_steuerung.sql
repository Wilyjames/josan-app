-- =============================================================================
-- 20261204201000 · ZWILLING — STEUERUNG EINES SCHRITTS : REIHENFOLGE UND EINSTUFUNG, SIMULIERT, VERSIONIERT, RÜCKNEHMBAR
-- (M10-A9, 04.12, lot t8 du concept « jumeau intégral » ; clé zwilling:schritt_steuerung_1204).
-- BROUILLON M10 — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa revue. Prérequis : 20261128900100
-- (tagesbericht_ablauf_schreiben), 20261202000480 (netz_schutz_klassen, la porte netz_schutz_einstufen), 20261202000520
-- (netz_motor_schutz / netz_motor_stufe en vigueur), 20261204100040 (netz_reglage_schutz, la LISTE BLANCHE d'un pas).
-- AUCUNE fonction existante n'est redéfinie ; aucune table existante n'est modifiée.
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : zwilling:schritt_steuerung_1204.
--   AUS = les quatre RPC ci-dessous répondent 55000 AVANT toute autre lecture ; rien d'autre ne change : hier à l'octet.
--
-- CE QUE CE FICHIER POSE (la condition de fin et le geste automatique d'une étape passent par la Steuerung EXISTANTE,
-- netz_steuerung_* : werte.schritt_ende et les niveaux par geste — aucun code serveur neuf pour eux) :
--  ① netz_schritt_steuerung_versionen — UNE LIGNE PAR CHANGEMENT fait par « Übernehmen » (ou défait par « Zurücksetzen ») :
--     le champ (ordnung | einstufung), l'élément, l'état AVANT et APRÈS, qui (uuid), quand, POURQUOI (motif 3–300) et le
--     RÉSUMÉ CHIFFRÉ de la simulation. Jamais modifiée, jamais effacée : revenir en arrière AJOUTE une version. RLS activée,
--     aucune policy, tout révoqué (service_role : select, insert) ; table de classe « system ».
--  ② netz_schritt_steuerung_pruefen(p_entwurf) — LA SIMULATION CÔTÉ SERVEUR, QUI N'ÉCRIT RIEN : le même cœur que
--     « Übernehmen » (mêmes gardes, même écriture) joué dans un bloc ANNULÉ (exception interne) ; rend ce que le garde-fou
--     et les niveaux diraient AVANT et APRÈS (netz_motor_schutz_element / netz_motor_stufe — la vérité du moteur), ou le
--     refus en mots (abgelehnt, kennwort). Le jumeau du navigateur rejoue ensuite les 4 semaines avec cette réponse.
--  ③ « Übernehmen » : netz_schritt_steuerung_anwenden(p_entwurf, p_grund, p_stand, p_ergebnis)
--     · Leitung seule (tagesbericht_ablauf_konto() = 'leitung', sinon 42501) — jugé ICI, jamais au client ;
--     · PAS D'APPLICATION SANS SIMULATION : p_ergebnis = le résumé du rejeu (objet ; von, stichtag, art = celui du brouillon ;
--       ≤ 4 000 signes), sinon 55000 ; p_stand = l'état simulé (version du modèle / de la ligne de classe) — changé depuis :
--       PT409 (« bitte erneut simulieren ») ;
--     · REIHENFOLGE { art: ordnung, ablauf_id, nr, wert } : les pas nr et wert échangent leur place. LISTE BLANCHE : CHAQUE
--       pas de nr à wert doit être jugé « frei » par netz_reglage_schutz (Ablauf ET pas classés « frei », aucun mot de Lohn /
--       Geld / Kunde, aucun doute) — sinon 22023, rien d'écrit. Refusé aussi (22023) tant qu'une place porte un niveau à elle,
--       une condition de fin, un signal « schritt:<Ablauf>#<n> » (un lien y est accroché), ou qu'un dossier / une étape du
--       réseau court encore sur ces places. L'écriture passe par tagesbericht_ablauf_schreiben (ses gardes, sa version + 1).
--       Les pas échangés changent d'empreinte (20261202000480) : ils redeviennent « geändert » et le réseau ne fait que les
--       PROPOSER (≤ 1) jusqu'à une nouvelle Einstufung. Aucun niveau n'est monté ici, jamais.
--     · EINSTUFUNG { art: einstufung, element_art: ablauf | schritt, element, kategorie, bestaetigt } : la classe est écrite
--       PAR LA PORTE D'HIER (netz_schutz_einstufen : ses gardes, sa version, sa trace, « frei » exige bestaetigt). EN PLUS,
--       ICI : Lohn reste Lohn, Geld / Kunde restent protégés — une classe gardée (même d'empreinte périmée), celle de l'Ablauf
--       parent ou les mots du pas → la classe ne descend jamais sous ce rang (22023) ; et un élément que le moteur juge
--       Lohn / Geld / Kunde ne MONTE jamais au-dessus du niveau 1 par cette route (22023). Les signaux restent au bloc « Einstufung »
--       d'hier (un signal n'a pas d'empreinte : son classement ne peut pas « redevenir non classé » sans DELETE).
--  ④ « Zurücksetzen » en un clic : netz_schritt_steuerung_zurueck(p_version, p_grund) — rétablit l'état AVANT de cette
--     version si l'état est encore exactement l'état APRÈS (sinon PT409) ; version NEUVE (art zurueck). Reihenfolge : les
--     mêmes gardes (place occupée, lien, dossier en cours) ; les empreintes d'hier revalent, donc les classes d'hier aussi.
--     Einstufung : la ligne reprend (kategorie, empreinte) d'avant — sans ligne avant : la classe reste écrite mais son
--     empreinte est MORTE (l'élément redevient « nicht eingestuft », ≤ 1) ; 0 DELETE. UN RETOUR D'EINSTUFUNG NE MONTE JAMAIS :
--     si un seul niveau effectif (netz_motor_stufe) monterait, ou si une classe Lohn / Geld / Kunde descendrait : 22023,
--     rien d'écrit — monter passe par une Einstufung simulée.
--  ⑥ ENDBEDINGUNG, LISTE FERMÉE (décision du 04.12) : netz_schritt_steuerung_ende_katalog() = les 21 conditions du catalogue
--     (katalog.js), chacune à son pas ; netz_schritt_steuerung_ende(…) n'accepte que la condition du catalogue de CE pas (ou
--     aucune) et écrit par la Steuerung EXISTANTE (netz_steuerung_anwenden : simulation, version, retour) — 16 fonctions en tout.
--  ⑤ netz_schritt_steuerung_lesen() → { liste (50 dernières ; « von_ich », « gilt »), ablaeufe [{ id, version }],
--     klassen [{ art, element, kategorie, version, lebendig }] } — ids et nombres, aucun nom, aucun uuid.
-- PAIE : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue ; aucun niveau touché.
-- 0 DELETE. Inverse : supabase/rollback/20261204201000_netz_schritt_steuerung_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- Fiche : docs/schalter/zwilling-schritt-steuerung-1204.md
-- Banc : src/modules/tagesbericht/__tests__/netz-schritt-steuerung-1204-pglite.test.js
-- =============================================================================

create table if not exists public.netz_schritt_steuerung_versionen (
  version        int primary key check (version >= 1),
  art            text not null check (art in ('anwenden', 'zurueck')),
  feld           text not null check (feld in ('ordnung', 'einstufung')),
  ablauf_id      text not null check (ablauf_id ~ '^[a-z0-9_]{2,40}$'),
  element        text not null check (element ~ '^(ablauf:[a-z0-9_]{2,40}|schritt:[a-z0-9_]{2,40}#[1-8]|tausch:[a-z0-9_]{2,40}#[1-8]~[1-8])$'),
  vorher         jsonb not null check (jsonb_typeof(vorher) = 'object'),
  nachher        jsonb not null check (jsonb_typeof(nachher) = 'object'),
  zurueck_auf    int,
  ergebnis       jsonb check (ergebnis is null or jsonb_typeof(ergebnis) = 'object'),
  grund          text not null check (length(btrim(grund)) between 3 and 300),
  geaendert_am   timestamptz not null default now(),
  geaendert_von  uuid,
  check ((art = 'zurueck') = (zurueck_auf is not null)),
  check (art = 'zurueck' or ergebnis is not null)
);
create index if not exists netz_schritt_steuerung_versionen_element on public.netz_schritt_steuerung_versionen (ablauf_id, feld, element, version desc);
alter table public.netz_schritt_steuerung_versionen enable row level security;
revoke all on public.netz_schritt_steuerung_versionen from public, anon, authenticated, service_role;
grant select, insert on public.netz_schritt_steuerung_versionen to service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_schritt_steuerung_versionen', 'system', 'Zwilling (04.12, Los t8) : Versionen geänderter Reihenfolge und Einstufung (wer, wann, warum, Simulation), nie geändert.', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;

-- la clé, la garde --------------------------------------------------------------------
create or replace function public.netz_schritt_steuerung_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'zwilling:schritt_steuerung_1204' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.netz_schritt_steuerung_an() from public, anon, authenticated;
grant execute on function public.netz_schritt_steuerung_an() to service_role;

create or replace function public.netz_schritt_steuerung_leitung()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.netz_schritt_steuerung_an() then
    raise exception 'Die Steuerung eines Schritts ist ausgeschaltet (zwilling:schritt_steuerung_1204)' using errcode = '55000';
  end if;
  if public.tagesbericht_ablauf_konto() is distinct from 'leitung' then   -- 42501 aussi si les Abläufe sont éteints
    raise exception 'Keine Berechtigung — Abläufe ändert die Geschäftsführung' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;
revoke all on function public.netz_schritt_steuerung_leitung() from public, anon, authenticated;
grant execute on function public.netz_schritt_steuerung_leitung() to service_role;

create or replace function public.netz_schritt_steuerung_grund(p_grund text)
returns text
language plpgsql
immutable
security definer
set search_path = ''
as $$
begin
  if p_grund is null or length(btrim(p_grund)) not between 3 and 300 then
    raise exception 'Grund fehlt (3–300 Zeichen)' using errcode = '22023', detail = 'grund';
  end if;
  return btrim(p_grund);
end;
$$;
revoke all on function public.netz_schritt_steuerung_grund(text) from public, anon, authenticated;
grant execute on function public.netz_schritt_steuerung_grund(text) to service_role;

-- le rang d'une classe : Lohn 3 ; Geld / Kunde 2 ; le reste 0 (la règle « ne descend jamais sous ce rang ») ---------------
create or replace function public.netz_schritt_steuerung_rang(p_kategorie text)
returns int
language sql
immutable
security definer
set search_path = ''
as $$
  select case when p_kategorie = 'paie' then 3 when p_kategorie in ('geld', 'kunde') then 2 else 0 end;
$$;
revoke all on function public.netz_schritt_steuerung_rang(text) from public, anon, authenticated;
grant execute on function public.netz_schritt_steuerung_rang(text) to service_role;

-- le pas ENTIER d'une place (nr, funktion_id, titel, frist_werktage, aufgabe_id ?) -----------------------------------
create or replace function public.netz_schritt_steuerung_schritt(p_schritte jsonb, p_nr int)
returns jsonb
language sql
immutable
security definer
set search_path = ''
as $$
  select s
    from jsonb_array_elements(case when jsonb_typeof(p_schritte) = 'array' then p_schritte else '[]'::jsonb end) s
   where (s ->> 'nr') = p_nr::text
   limit 1;
$$;
revoke all on function public.netz_schritt_steuerung_schritt(jsonb, int) from public, anon, authenticated;
grant execute on function public.netz_schritt_steuerung_schritt(jsonb, int) to service_role;

-- ce que le moteur dit d'un Ablauf et de ses pas p_von..p_bis : { "ablauf:<id>" | "schritt:<id>#<n>" : { schutz, stufen
-- (les 4 gestes, niveau effectif aujourd'hui), vorgesehen (les 4 gestes, niveau prévu) } } — netz_motor_schutz_element et
-- netz_motor_stufe, tels quels (aucune règle redite ici).
create or replace function public.netz_schritt_steuerung_lage(p_ablauf text, p_von int, p_bis int)
returns jsonb
language sql
volatile
security definer
set search_path = ''
as $$
  select coalesce(jsonb_object_agg(x.k, jsonb_build_object(
           'schutz', public.netz_motor_schutz_element(x.art, x.el),
           'stufen', (select jsonb_object_agg(g.aktion, (public.netz_motor_stufe(g.aktion, p_ablauf, x.nr, null, false) ->> 'stufe')::int)
                        from unnest(array['starten', 'schliessen', 'weitergeben', 'erinnern']) g(aktion)),
           'vorgesehen', (select jsonb_object_agg(g.aktion, (public.netz_motor_stufe(g.aktion, p_ablauf, x.nr, null, true) ->> 'stufe')::int)
                            from unnest(array['starten', 'schliessen', 'weitergeben', 'erinnern']) g(aktion)))), '{}'::jsonb)
    from (select 'ablauf:' || a.id k, 'ablauf'::text art, a.id el, null::int nr
            from public.tagesbericht_ablaeufe a where a.id = p_ablauf
          union all
          select 'schritt:' || a.id || '#' || (s ->> 'nr'), 'schritt', a.id || '#' || (s ->> 'nr'), (s ->> 'nr')::int
            from public.tagesbericht_ablaeufe a,
                 jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
           where a.id = p_ablauf and (s ->> 'nr') ~ '^[1-8]$' and (s ->> 'nr')::int between p_von and p_bis) x;
$$;
revoke all on function public.netz_schritt_steuerung_lage(text, int, int) from public, anon, authenticated;
grant execute on function public.netz_schritt_steuerung_lage(text, int, int) to service_role;

-- un niveau monterait-il entre deux « lage » ? (un retour ne monte jamais) -----------------------------------------------
create or replace function public.netz_schritt_steuerung_hebt(p_jetzt jsonb, p_dann jsonb)
returns boolean
language sql
immutable
security definer
set search_path = ''
as $$
  select exists (
    select 1
      from jsonb_each(p_dann) d(k, v)
     cross join unnest(array['stufen', 'vorgesehen']) f(feld)
     cross join unnest(array['starten', 'schliessen', 'weitergeben', 'erinnern']) g(aktion)
     where coalesce((d.v -> f.feld ->> g.aktion)::int, 0) > coalesce((p_jetzt -> d.k -> f.feld ->> g.aktion)::int, 0));
$$;
revoke all on function public.netz_schritt_steuerung_hebt(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.netz_schritt_steuerung_hebt(jsonb, jsonb) to service_role;

-- les gardes d'un échange de places p_von..p_bis (p_streng : la LISTE BLANCHE d'« Übernehmen » ; un retour tolère un pas
-- « geändert » sans mot protégé). Lève 22023 (detail = le mot-clé de l'écran) ; ne rend rien.
create or replace function public.netz_schritt_steuerung_ordnung_pruefen(p_ablauf text, p_von int, p_bis int, p_streng boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  n int;
  v_schutz text;
  v_ende jsonb;
  v_n int;
begin
  for n in p_von .. p_bis loop
    v_schutz := public.netz_reglage_schutz(p_ablauf, n);
    if v_schutz is not null and (p_streng or v_schutz not in ('neu', 'ohne_freigabe')) then
      raise exception 'Schutz (%): Schritt % bleibt an seinem Platz — ein Mensch entscheidet', v_schutz, n
        using errcode = '22023', detail = case when v_schutz in ('neu', 'ohne_freigabe') then 'nicht_frei' else 'geschuetzt' end;
    end if;
  end loop;
  if exists (select 1 from public.netz_motor_stufen s, generate_series(p_von, p_bis) g(n)
              where s.art = 'schritt' and s.element = p_ablauf || '#' || g.n::text) then
    raise exception 'Ein Schritt dieser Plätze hat eine eigene Stufe — erst in der Steuerung zurücknehmen'
      using errcode = '22023', detail = 'eigene_stufe';
  end if;
  v_ende := public.netz_motor_werte() -> 'schritt_ende';
  if jsonb_typeof(v_ende) = 'object' and exists (select 1 from generate_series(p_von, p_bis) g(n) where v_ende ? (p_ablauf || '#' || g.n::text)) then
    raise exception 'Ein Schritt dieser Plätze hat eine Endbedingung — erst zurücknehmen'
      using errcode = '22023', detail = 'endbedingung';
  end if;
  if exists (select 1 from generate_series(p_von, p_bis) g(n)
              where exists (select 1 from public.netz_schutz_klassen k where k.art = 'signal' and k.element = 'schritt:' || p_ablauf || '#' || g.n::text)
                 or exists (select 1 from public.netz_motor_stufen s where s.art = 'signal' and s.element = 'schritt:' || p_ablauf || '#' || g.n::text)
                 or exists (select 1 from public.netz_motor_vorgaenge v where v.signal = 'schritt:' || p_ablauf || '#' || g.n::text)) then
    raise exception 'An einem dieser Plätze hängt eine Verknüpfung (Signal schritt:%#…) — die Reihenfolge bleibt', p_ablauf
      using errcode = '22023', detail = 'verknuepfung';
  end if;
  select count(*)::int into v_n from public.netz_motor_vorgaenge v
   where v.ablauf_id = p_ablauf and v.stand = 'offen' and v.nr between p_von and p_bis;
  if v_n = 0 then
    select count(*)::int into v_n from jsonb_array_elements(public.netz_motor_dossiers()) d
     where d ->> 'modell' = p_ablauf and (d ->> 'abgebrochen')::boolean is not true
       and exists (select 1 from jsonb_array_elements(d -> 'schritte') s
                    where (s ->> 'nr')::int between p_von and p_bis and s ->> 'stand' is distinct from 'erledigt');
  end if;
  if v_n > 0 then
    raise exception 'Auf diesen Plätzen laufen noch % Vorgänge — erst abschließen, dann die Reihenfolge ändern', v_n
      using errcode = '22023', detail = 'laufend';
  end if;
end;
$$;
revoke all on function public.netz_schritt_steuerung_ordnung_pruefen(text, int, int, boolean) from public, anon, authenticated;
grant execute on function public.netz_schritt_steuerung_ordnung_pruefen(text, int, int, boolean) to service_role;

-- écrire l'échange (par tagesbericht_ablauf_schreiben : ses gardes, sa version + 1) : la place p_a reçoit p_sa, p_b reçoit p_sb
create or replace function public.netz_schritt_steuerung_tauschen(p_ablauf public.tagesbericht_ablaeufe, p_a int, p_sa jsonb, p_b int, p_sb jsonb)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_schritte jsonb;
  r jsonb;
begin
  select coalesce(jsonb_agg(case when (s ->> 'nr') = p_a::text then (p_sa - 'nr') || jsonb_build_object('nr', p_a)
                                 when (s ->> 'nr') = p_b::text then (p_sb - 'nr') || jsonb_build_object('nr', p_b)
                                 else s end order by o), '[]'::jsonb)
    into v_schritte
    from jsonb_array_elements(p_ablauf.schritte) with ordinality e(s, o);
  r := public.tagesbericht_ablauf_schreiben(jsonb_build_object('id', p_ablauf.id, 'name', p_ablauf.name, 'version', p_ablauf.version,
                                                                'schritte', v_schritte, 'archiviert', false));
  return (r ->> 'version')::int;
end;
$$;
revoke all on function public.netz_schritt_steuerung_tauschen(public.tagesbericht_ablaeufe, int, jsonb, int, jsonb) from public, anon, authenticated;
grant execute on function public.netz_schritt_steuerung_tauschen(public.tagesbericht_ablaeufe, int, jsonb, int, jsonb) to service_role;

-- LE CŒUR : les gardes et l'écriture d'un brouillon (p_stand null = la simulation : aucun contrôle de version). Appelé par
-- « pruefen » (dans un bloc annulé) et par « anwenden ». → { feld, ablauf_id, element, vorher, nachher, jetzt, dann, stand }
create or replace function public.netz_schritt_steuerung_kern(p_entwurf jsonb, p_stand int, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_art text;
  v_ablauf text;
  v_a public.tagesbericht_ablaeufe;
  v_x int;
  v_y int;
  v_lo int;
  v_hi int;
  v_sx jsonb;
  v_sy jsonb;
  v_nach int;
  v_ea text;
  v_el text;
  v_kat text;
  v_nr int;
  v_best boolean;
  k public.netz_schutz_klassen;
  v_stand int;
  v_lebend text;
  v_hart int := 0;
  v_wort text;
  v_text text;
  v_jetzt jsonb;
  v_dann jsonb;
  v_vorher jsonb;
  v_nachher jsonb;
  s text;
begin
  if p_entwurf is null or jsonb_typeof(p_entwurf) <> 'object' then
    raise exception 'Entwurf ungültig' using errcode = '22023', detail = 'ungueltig';
  end if;
  v_art := p_entwurf ->> 'art';
  if v_art is null or v_art not in ('ordnung', 'einstufung') then
    raise exception 'Entwurf ungültig: nur Reihenfolge oder Einstufung — Endbedingung und Stufen über die Steuerung des Netzes'
      using errcode = '22023', detail = 'ungueltig';
  end if;
  for s in select jsonb_object_keys(p_entwurf) loop
    if (v_art = 'ordnung' and s not in ('art', 'ablauf_id', 'nr', 'wert'))
       or (v_art = 'einstufung' and s not in ('art', 'element_art', 'element', 'kategorie', 'bestaetigt')) then
      raise exception 'Entwurf ungültig: unbekanntes Feld „%“', s using errcode = '22023', detail = 'ungueltig';
    end if;
  end loop;

  if v_art = 'ordnung' then
    -- ── REIHENFOLGE ────────────────────────────────────────────────────────────────────────────────────────────────
    v_ablauf := p_entwurf ->> 'ablauf_id';
    if jsonb_typeof(p_entwurf -> 'nr') is distinct from 'number' or jsonb_typeof(p_entwurf -> 'wert') is distinct from 'number'
       or (p_entwurf ->> 'nr') !~ '^[1-8]$' or (p_entwurf ->> 'wert') !~ '^[1-8]$' then
      raise exception 'Entwurf ungültig: Schritt' using errcode = '22023', detail = 'ungueltig';
    end if;
    v_x := (p_entwurf ->> 'nr')::int;
    v_y := (p_entwurf ->> 'wert')::int;
    if v_x = v_y then
      raise exception 'Keine Änderung: derselbe Platz' using errcode = '22023', detail = 'gleich';
    end if;
    v_lo := least(v_x, v_y);
    v_hi := greatest(v_x, v_y);
    select * into v_a from public.tagesbericht_ablaeufe a where a.id = v_ablauf and a.archiviert_am is null for update;
    if not found then
      raise exception 'Entwurf ungültig: Ablauf unbekannt oder archiviert' using errcode = '22023', detail = 'unbekannt';
    end if;
    if p_stand is not null and p_stand is distinct from v_a.version then
      raise exception 'Der Ablauf wurde inzwischen geändert — bitte erneut simulieren' using errcode = 'PT409';
    end if;
    v_stand := v_a.version;
    v_sx := public.netz_schritt_steuerung_schritt(v_a.schritte, v_lo);
    v_sy := public.netz_schritt_steuerung_schritt(v_a.schritte, v_hi);
    if v_sx is null or v_sy is null then
      raise exception 'Entwurf ungültig: Schritt unbekannt' using errcode = '22023', detail = 'unbekannt';
    end if;
    perform public.netz_schritt_steuerung_ordnung_pruefen(v_ablauf, v_lo, v_hi, true);   -- LISTE BLANCHE + places libres
    v_jetzt := public.netz_schritt_steuerung_lage(v_ablauf, v_lo, v_hi);
    v_nach := public.netz_schritt_steuerung_tauschen(v_a, v_lo, v_sy, v_hi, v_sx);
    v_dann := public.netz_schritt_steuerung_lage(v_ablauf, v_lo, v_hi);
    if public.netz_schritt_steuerung_hebt(v_jetzt, v_dann) then   -- ne peut pas arriver (empreintes périmées = ≤ 1) : garde de fond
      raise exception 'Abgelehnt: die Reihenfolge würde eine Stufe anheben' using errcode = '22023', detail = 'hebt_an';
    end if;
    select * into v_a from public.tagesbericht_ablaeufe a where a.id = v_ablauf;
    return jsonb_build_object('feld', 'ordnung', 'ablauf_id', v_ablauf, 'element', 'tausch:' || v_ablauf || '#' || v_lo::text || '~' || v_hi::text,
      'vorher', jsonb_build_object('a', v_sx, 'b', v_sy),
      'nachher', jsonb_build_object('a', public.netz_schritt_steuerung_schritt(v_a.schritte, v_lo), 'b', public.netz_schritt_steuerung_schritt(v_a.schritte, v_hi)),
      'jetzt', v_jetzt, 'dann', v_dann, 'stand', v_nach, 'stand_vorher', v_stand);
  end if;

  -- ── EINSTUFUNG ───────────────────────────────────────────────────────────────────────────────────────────────────
  v_ea := p_entwurf ->> 'element_art';
  v_el := p_entwurf ->> 'element';
  v_kat := p_entwurf ->> 'kategorie';
  if v_ea is null or v_ea not in ('ablauf', 'schritt') then
    raise exception 'Hier nur Abläufe und Schritte — Signale stuft die Leitung im Block „Einstufung“ ein'
      using errcode = '22023', detail = 'nur_ablauf_schritt';
  end if;
  if v_kat is null or v_kat not in ('paie', 'person', 'signatur', 'kunde', 'geld', 'plan', 'unumkehrbar', 'frei')
     or coalesce(v_el, '') !~ (case when v_ea = 'ablauf' then '^[a-z0-9_]{2,40}$' else '^[a-z0-9_]{2,40}#[1-8]$' end)
     or (p_entwurf ? 'bestaetigt' and jsonb_typeof(p_entwurf -> 'bestaetigt') not in ('boolean', 'null')) then
    raise exception 'Entwurf ungültig (Element, Kategorie)' using errcode = '22023', detail = 'ungueltig';
  end if;
  v_best := coalesce((p_entwurf ->> 'bestaetigt')::boolean, false);
  v_ablauf := split_part(v_el, '#', 1);
  v_nr := case when v_ea = 'schritt' then split_part(v_el, '#', 2)::int end;
  select * into v_a from public.tagesbericht_ablaeufe a where a.id = v_ablauf and a.archiviert_am is null;
  if not found or (v_nr is not null and public.netz_schritt_steuerung_schritt(v_a.schritte, v_nr) is null) then
    raise exception 'Entwurf ungültig: Ablauf oder Schritt unbekannt oder archiviert' using errcode = '22023', detail = 'unbekannt';
  end if;
  select * into k from public.netz_schutz_klassen x where x.art = v_ea and x.element = v_el for update;
  v_stand := coalesce(k.version, 0);
  if p_stand is not null and p_stand is distinct from v_stand then
    raise exception 'Die Einstufung wurde inzwischen geändert — bitte erneut simulieren' using errcode = 'PT409';
  end if;
  v_lebend := public.netz_schutz_klasse(v_ea, v_el);   -- la classe VIVANTE (null : non classé ou empreinte périmée)
  if v_lebend is not distinct from v_kat then
    raise exception 'Keine Änderung: so ist das Element schon eingestuft' using errcode = '22023', detail = 'gleich';
  end if;
  -- LOHN RESTE LOHN, GELD / KUNDE RESTENT PROTÉGÉS : la classe gardée (même périmée), celle de l'Ablauf parent, les mots
  v_hart := greatest(public.netz_schritt_steuerung_rang(k.kategorie),
                     public.netz_schritt_steuerung_rang((select x.kategorie from public.netz_schutz_klassen x where x.art = 'ablauf' and x.element = v_ablauf)));
  if v_ea = 'schritt' then
    v_wort := public.netz_reglage_schutz(v_ablauf, v_nr);   -- le juge du pas : table, moteur, mots (texte replié), doute
    if v_wort in ('unbekannt', 'zweifel') then
      raise exception 'Schutz (%): im Zweifel bleibt die Einstufung — ein Mensch entscheidet', v_wort using errcode = '22023', detail = 'zweifel';
    end if;
  else
    v_text := coalesce(v_a.id, '') || ' ' || coalesce(v_a.name, '');
    v_wort := case when public.netz_echt_alles_lohnwort(v_text) then 'paie' else public.netz_schutz_wortliste(public.netz_echt_alles_norm(v_text)) end;
    v_wort := case when public.netz_motor_schutz(v_ablauf, null, null) = 'paie' then 'paie' else v_wort end;
  end if;
  v_hart := greatest(v_hart, public.netz_schritt_steuerung_rang(v_wort));
  if public.netz_schritt_steuerung_rang(v_kat) < v_hart then
    raise exception 'Schutz: % bleibt geschützt — diese Einstufung senkt den Schutz nicht', case when v_hart = 3 then 'Lohn' else 'Geld / Kunde' end
      using errcode = '22023', detail = case when v_hart = 3 then 'lohn' else 'geld' end;
  end if;
  v_lo := coalesce(v_nr, 1);
  v_hi := coalesce(v_nr, 8);
  v_jetzt := public.netz_schritt_steuerung_lage(v_ablauf, v_lo, v_hi);
  v_vorher := jsonb_build_object('kategorie', k.kategorie, 'fingerabdruck', k.fingerabdruck, 'version', v_stand, 'lebendig', v_lebend is not null);
  perform public.netz_schutz_einstufen(v_ea, v_el, v_kat, v_stand, v_best, p_grund);   -- LA PORTE D'HIER : ses gardes, sa version, sa trace
  select * into k from public.netz_schutz_klassen x where x.art = v_ea and x.element = v_el;
  v_nachher := jsonb_build_object('kategorie', k.kategorie, 'fingerabdruck', k.fingerabdruck, 'version', k.version, 'lebendig', true);
  v_dann := public.netz_schritt_steuerung_lage(v_ablauf, v_lo, v_hi);
  -- LOHN ET GELD ≤ 1 : cette route ne MONTE jamais au-dessus de 1 un élément que le moteur juge Lohn / Geld / Kunde
  if exists (select 1 from jsonb_each(v_dann) d(e, w)
              cross join unnest(array['stufen', 'vorgesehen']) f(feld)
              cross join unnest(array['starten', 'schliessen', 'weitergeben', 'erinnern']) g(aktion)
              where (d.w ->> 'schutz') in ('paie', 'geld', 'kunde')
                and coalesce((d.w -> f.feld ->> g.aktion)::int, 0) > greatest(1, coalesce((v_jetzt -> d.e -> f.feld ->> g.aktion)::int, 0))) then
    raise exception 'Schutz: Lohn, Geld und Kunde bleiben höchstens auf Stufe 1 — diese Einstufung würde anheben'
      using errcode = '22023', detail = 'geld_stufe';
  end if;
  return jsonb_build_object('feld', 'einstufung', 'ablauf_id', v_ablauf, 'element', v_ea || ':' || v_el,
    'vorher', v_vorher, 'nachher', v_nachher, 'jetzt', v_jetzt, 'dann', v_dann, 'stand', k.version, 'stand_vorher', v_stand);
end;
$$;
revoke all on function public.netz_schritt_steuerung_kern(jsonb, int, text) from public, anon, authenticated;
grant execute on function public.netz_schritt_steuerung_kern(jsonb, int, text) to service_role;

-- ② LA SIMULATION CÔTÉ SERVEUR — n'écrit RIEN (le cœur joué dans un bloc annulé) ----------------------------------------
create or replace function public.netz_schritt_steuerung_pruefen(p_entwurf jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_schritt_steuerung_leitung();   -- 55000 (clé AUS) puis 42501
  r jsonb;
  v_text text;
  v_detail text;
begin
  begin
    r := public.netz_schritt_steuerung_kern(p_entwurf, null, 'Simulation — nichts wird geschrieben');
    raise exception 'pruefen' using errcode = 'JT801';   -- ANNULE tout ce que le cœur a écrit (modèle, classe, trace)
  exception
    when sqlstate 'JT801' then
      null;
    when sqlstate '22023' then
      get stacked diagnostics v_text = message_text, v_detail = pg_exception_detail;
      return jsonb_build_object('erlaubt', false, 'abgelehnt', true, 'grund', v_text, 'kennwort', nullif(v_detail, ''));
  end;
  return jsonb_build_object('erlaubt', true, 'abgelehnt', false, 'feld', r -> 'feld', 'ablauf_id', r -> 'ablauf_id', 'element', r -> 'element',
    'stand', r -> 'stand_vorher', 'jetzt', r -> 'jetzt', 'dann', r -> 'dann',
    'kategorie_vorher', case when r ->> 'feld' = 'einstufung' and (r #>> '{vorher,lebendig}')::boolean then r #> '{vorher,kategorie}' end,
    'kategorie_nachher', case when r ->> 'feld' = 'einstufung' then r #> '{nachher,kategorie}' end);
end;
$$;
revoke all on function public.netz_schritt_steuerung_pruefen(jsonb) from public, anon;
grant execute on function public.netz_schritt_steuerung_pruefen(jsonb) to authenticated, service_role;

-- ③ Übernehmen ------------------------------------------------------------------------------
create or replace function public.netz_schritt_steuerung_anwenden(p_entwurf jsonb, p_grund text, p_stand int, p_ergebnis jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_schritt_steuerung_leitung();   -- 55000 (clé AUS) puis 42501
  v_grund text := public.netz_schritt_steuerung_grund(p_grund);
  r jsonb;
  v_version int;
begin
  -- PAS D'APPLICATION SANS SIMULATION : le résumé du rejeu, du même changement, sur un état nommé
  if p_ergebnis is null or jsonb_typeof(p_ergebnis) <> 'object' or length(p_ergebnis::text) > 4000
     or jsonb_typeof(p_entwurf) is distinct from 'object' or p_ergebnis ->> 'art' is distinct from (p_entwurf ->> 'art')
     or coalesce(p_ergebnis ->> 'stichtag', '') !~ '^\d{4}-\d{2}-\d{2}$' or coalesce(p_ergebnis ->> 'von', '') !~ '^\d{4}-\d{2}-\d{2}$'
     or p_stand is null then
    raise exception 'Ohne aktuelle Simulation keine Übernahme' using errcode = '55000';
  end if;
  r := public.netz_schritt_steuerung_kern(p_entwurf, p_stand, v_grund);
  perform pg_advisory_xact_lock(hashtext('netz_schritt_steuerung_versionen'));
  select coalesce(max(version), 0) + 1 into v_version from public.netz_schritt_steuerung_versionen;
  insert into public.netz_schritt_steuerung_versionen (version, art, feld, ablauf_id, element, vorher, nachher, ergebnis, grund, geaendert_von)
  values (v_version, 'anwenden', r ->> 'feld', r ->> 'ablauf_id', r ->> 'element', r -> 'vorher', r -> 'nachher', p_ergebnis, v_grund, v_wer);
  return jsonb_build_object('version', v_version, 'feld', r -> 'feld', 'element', r -> 'element', 'stand', r -> 'stand');
end;
$$;
revoke all on function public.netz_schritt_steuerung_anwenden(jsonb, text, int, jsonb) from public, anon;
grant execute on function public.netz_schritt_steuerung_anwenden(jsonb, text, int, jsonb) to authenticated, service_role;

-- ④ Zurücksetzen ----------------------------------------------------------------------------
create or replace function public.netz_schritt_steuerung_zurueck(p_version int, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_schritt_steuerung_leitung();
  v_grund text := public.netz_schritt_steuerung_grund(p_grund);
  v public.netz_schritt_steuerung_versionen;
  v_a public.tagesbericht_ablaeufe;
  k public.netz_schutz_klassen;
  v_lo int;
  v_hi int;
  v_ea text;
  v_el text;
  v_nr int;
  v_jetzt jsonb;
  v_dann jsonb;
  v_vorher jsonb;
  v_nachher jsonb;
  v_kat text;
  v_fp text;
  v_version int;
  v_stand int;
begin
  select * into v from public.netz_schritt_steuerung_versionen x where x.version = p_version;
  if not found then
    raise exception 'Version unbekannt' using errcode = '22023', detail = 'unbekannt';
  end if;
  select * into v_a from public.tagesbericht_ablaeufe a where a.id = v.ablauf_id and a.archiviert_am is null for update;
  if not found then
    raise exception 'Ablauf unbekannt oder archiviert' using errcode = '22023', detail = 'unbekannt';
  end if;
  if v.feld = 'ordnung' then
    v_lo := (v.nachher #>> '{a,nr}')::int;
    v_hi := (v.nachher #>> '{b,nr}')::int;
    if public.netz_schritt_steuerung_schritt(v_a.schritte, v_lo) is distinct from v.nachher -> 'a'
       or public.netz_schritt_steuerung_schritt(v_a.schritte, v_hi) is distinct from v.nachher -> 'b' then
      raise exception 'Der Ablauf wurde inzwischen geändert — bitte neu laden' using errcode = 'PT409';
    end if;
    perform public.netz_schritt_steuerung_ordnung_pruefen(v.ablauf_id, v_lo, v_hi, v.art = 'zurueck');   -- places libres ; un pas « geändert » revient (défaire un retour = rejouer l'échange : LISTE BLANCHE)
    v_jetzt := public.netz_schritt_steuerung_lage(v.ablauf_id, v_lo, v_hi);
    v_stand := public.netz_schritt_steuerung_tauschen(v_a, v_lo, v.vorher -> 'a', v_hi, v.vorher -> 'b');
    v_dann := public.netz_schritt_steuerung_lage(v.ablauf_id, v_lo, v_hi);
    v_vorher := v.nachher;
    v_nachher := v.vorher;
  else
    -- la porte d'hier juge la Steuerung et la clé de l'Einstufung : les mêmes gardes ici (l'écriture directe ne les contourne pas)
    if not coalesce((select c.value ->> 'netz:schutz_erweitert_1202' = 'an' from public.app_config c where c.key = 'read_from'), false) then
      raise exception 'Die Einstufung ist ausgeschaltet' using errcode = '55000';
    end if;
    perform public.netz_steuerung_leitung();
    v_ea := split_part(v.element, ':', 1);
    v_el := substr(v.element, length(v_ea) + 2);
    v_nr := case when v_ea = 'schritt' then split_part(v_el, '#', 2)::int end;
    select * into k from public.netz_schutz_klassen x where x.art = v_ea and x.element = v_el for update;
    if not found or k.kategorie is distinct from v.nachher ->> 'kategorie' or k.fingerabdruck is distinct from v.nachher ->> 'fingerabdruck'
       or k.version is distinct from (v.nachher ->> 'version')::int then
      raise exception 'Die Einstufung wurde inzwischen geändert — bitte neu laden' using errcode = 'PT409';
    end if;
    -- l'état d'avant : (kategorie, empreinte) d'avant ; sans ligne avant : la classe reste écrite, l'empreinte est MORTE
    v_kat := coalesce(v.vorher ->> 'kategorie', k.kategorie);
    v_fp := coalesce(v.vorher ->> 'fingerabdruck', md5('zurueck|' || v.version::text || '|' || v.element));
    if public.netz_schritt_steuerung_rang(v_kat) < public.netz_schritt_steuerung_rang(k.kategorie) then
      raise exception 'Schutz: Lohn, Geld und Kunde bleiben geschützt — dieses Zurücksetzen würde den Schutz senken'
        using errcode = '22023', detail = 'geschuetzt';
    end if;
    v_lo := coalesce(v_nr, 1);
    v_hi := coalesce(v_nr, 8);
    v_jetzt := public.netz_schritt_steuerung_lage(v.ablauf_id, v_lo, v_hi);
    v_vorher := jsonb_build_object('kategorie', k.kategorie, 'fingerabdruck', k.fingerabdruck, 'version', k.version, 'lebendig', true);
    update public.netz_schutz_klassen x set kategorie = v_kat, fingerabdruck = v_fp, grund = v_grund, geaendert_von = v_wer
     where x.art = v_ea and x.element = v_el returning * into k;
    v_dann := public.netz_schritt_steuerung_lage(v.ablauf_id, v_lo, v_hi);
    v_nachher := jsonb_build_object('kategorie', k.kategorie, 'fingerabdruck', k.fingerabdruck, 'version', k.version,
      'lebendig', public.netz_schutz_klasse(v_ea, v_el) is not null);
    v_stand := k.version;
    -- UN RETOUR D'EINSTUFUNG NE MONTE JAMAIS : un seul niveau effectif plus haut → rien n'est écrit (l'exception annule tout).
    -- (Le retour d'une Reihenfolge rend les pas d'hier à leurs places d'hier : leurs classes d'hier revalent — déjà décidées.)
    if public.netz_schritt_steuerung_hebt(v_jetzt, v_dann) then
      raise exception 'Dieses Zurücksetzen würde eine Stufe anheben — bitte als neue Einstufung simulieren'
        using errcode = '22023', detail = 'hebt_an';
    end if;
  end if;
  perform pg_advisory_xact_lock(hashtext('netz_schritt_steuerung_versionen'));
  select coalesce(max(version), 0) + 1 into v_version from public.netz_schritt_steuerung_versionen;
  insert into public.netz_schritt_steuerung_versionen (version, art, feld, ablauf_id, element, vorher, nachher, zurueck_auf, ergebnis, grund, geaendert_von)
  values (v_version, 'zurueck', v.feld, v.ablauf_id, v.element, v_vorher, v_nachher, v.version, null, v_grund, v_wer);
  return jsonb_build_object('version', v_version, 'feld', v.feld, 'element', v.element, 'stand', v_stand);
end;
$$;
revoke all on function public.netz_schritt_steuerung_zurueck(int, text) from public, anon;
grant execute on function public.netz_schritt_steuerung_zurueck(int, text) to authenticated, service_role;

-- ⑤ la lecture : versions, versions des modèles, classes des Abläufe et des pas -------------------------------------------
create or replace function public.netz_schritt_steuerung_lesen()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_schritt_steuerung_leitung();
begin
  return jsonb_build_object(
    'liste', coalesce((select jsonb_agg(jsonb_build_object('version', x.version, 'art', x.art, 'feld', x.feld, 'ablauf_id', x.ablauf_id,
                         'element', x.element, 'vorher', x.vorher - 'fingerabdruck', 'nachher', x.nachher - 'fingerabdruck',
                         'zurueck_auf', x.zurueck_auf, 'ergebnis', x.ergebnis, 'grund', x.grund,
                         'geaendert_am', x.geaendert_am, 'von_ich', x.geaendert_von is not distinct from v_wer,
                         -- « gilt » : la DERNIÈRE version de cet élément (de cet Ablauf pour une Reihenfolge), l'état encore exactement APRÈS
                         'gilt', a.archiviert_am is null and case when x.feld = 'ordnung'
                           then x.version = (select max(y.version) from public.netz_schritt_steuerung_versionen y
                                              where y.ablauf_id = x.ablauf_id and y.feld = 'ordnung')
                                and public.netz_schritt_steuerung_schritt(a.schritte, (x.nachher #>> '{a,nr}')::int) is not distinct from x.nachher -> 'a'
                                and public.netz_schritt_steuerung_schritt(a.schritte, (x.nachher #>> '{b,nr}')::int) is not distinct from x.nachher -> 'b'
                           else x.version = (select max(y.version) from public.netz_schritt_steuerung_versionen y
                                              where y.feld = 'einstufung' and y.element = x.element)
                                and exists (select 1 from public.netz_schutz_klassen k
                                             where k.art || ':' || k.element = x.element and k.kategorie = x.nachher ->> 'kategorie'
                                               and k.fingerabdruck = x.nachher ->> 'fingerabdruck' and k.version = (x.nachher ->> 'version')::int) end)
                         order by x.version desc)
                 from (select * from public.netz_schritt_steuerung_versionen order by version desc limit 50) x
                 left join public.tagesbericht_ablaeufe a on a.id = x.ablauf_id), '[]'::jsonb),
    'ablaeufe', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'version', a.version) order by a.id)
                 from public.tagesbericht_ablaeufe a where a.archiviert_am is null), '[]'::jsonb),
    'klassen', coalesce((select jsonb_agg(jsonb_build_object('art', k.art, 'element', k.element, 'kategorie', k.kategorie, 'version', k.version,
                          'lebendig', public.netz_schutz_klasse(k.art, k.element) is not null) order by k.art, k.element)
                 from public.netz_schutz_klassen k
                 join public.tagesbericht_ablaeufe a on a.id = split_part(k.element, '#', 1) and a.archiviert_am is null
                where k.art in ('ablauf', 'schritt')), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_schritt_steuerung_lesen() from public, anon;
grant execute on function public.netz_schritt_steuerung_lesen() to authenticated, service_role;

-- ⑥ ENDBEDINGUNG : LISTE FERMÉE (décision M10/propriétaire 04.12, pt 6) — les 21 conditions de fin du catalogue (katalog.js,
--    KATALOG[].schritte[].ende : 12 Glocken, 9 conditions de chaîne), chacune À SON PAS ; pas de texte libre. Copie du code : le banc
--    schritt-steuerung-1204 prouve l'égalité clé par clé. Le pas reçoit SA condition du catalogue (wenn = da) ou aucune.
create or replace function public.netz_schritt_steuerung_ende_katalog()
returns jsonb
language sql
immutable
security definer
set search_path = ''
as $$
  select '{"abwesenheit_ersatz#1":"glocke:au_eingegangen","abwesenheit_ersatz#3":"bedingung:abwesenheit.kunde_entschieden","einsatz_zur_rechnung#7":"glocke:rechnung_zugeordnet","fahrzeug#1":"bedingung:erneuerung_tuev.erneuert","fahrzeug#3":"bedingung:erneuerung_tuev.einsaetze_gesichert","fahrzeug_nehmen#2":"glocke:fz_protokoll","fahrzeug_rueckgabe#1":"glocke:fz_protokoll","fuehrerschein_kontrolle#1":"bedingung:erneuerung_fuehrerschein.erneuert","fuehrerschein_kontrolle#3":"bedingung:erneuerung_fuehrerschein.einsaetze_gesichert","ln_anforderung#1":"glocke:ln_angefordert","nachtrag#4":"glocke:nachtrag_eingereicht","nachtrag#5":"glocke:nachtrag_entschieden","nachweis_ablauf#1":"glocke:dokument_angefordert","nachweis_ablauf#2":"bedingung:erneuerung_nachweis.einsaetze_gesichert","nachweis_ablauf#3":"glocke:dokument_freigegeben","neue_baustelle#1":"bedingung:neuer_auftrag.machbarkeit_entschieden","neue_baustelle#4":"bedingung:neuer_auftrag.unterkunft_geprueft","neueinstellung#2":"bedingung:aufnahme.stammdaten_angelegt","tank_beleg_fehlt#3":"glocke:kraftstoff_rueckzahlung","unterkunft#5":"glocke:unterkunft_zugewiesen","unterweisung_schulung#2":"glocke:schulung_angekuendigt"}'::jsonb;
$$;
revoke all on function public.netz_schritt_steuerung_ende_katalog() from public, anon, authenticated;
grant execute on function public.netz_schritt_steuerung_ende_katalog() to service_role;

-- « Übernehmen » d'une Endbedingung : la Leitung, sous la clé ; la condition DOIT être celle du catalogue pour ce pas (ou aucune) ;
-- l'écriture passe par la Steuerung EXISTANTE (netz_steuerung_anwenden : sa simulation exigée, sa version, son PT409, son retour).
create or replace function public.netz_schritt_steuerung_ende(p_ablauf text, p_nr int, p_quelle text, p_grund text, p_version int, p_simulation uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_schritt_steuerung_leitung();   -- 55000 (clé AUS) puis 42501
  v_key text;
  v_alt jsonb;
  v_neu jsonb;
begin
  if coalesce(p_ablauf, '') !~ '^[a-z0-9_]{2,40}$' or p_nr is null or p_nr not between 1 and 8 then
    raise exception 'Entwurf ungültig: Schritt' using errcode = '22023', detail = 'ungueltig';
  end if;
  v_key := p_ablauf || '#' || p_nr::text;
  if p_quelle is not null and p_quelle is distinct from (public.netz_schritt_steuerung_ende_katalog() ->> v_key) then
    raise exception 'Endbedingung nicht im Katalog für diesen Schritt — nur die Bedingungen des Katalogs' using errcode = '22023', detail = 'nicht_im_katalog';
  end if;
  v_alt := coalesce(case when jsonb_typeof(public.netz_motor_werte() -> 'schritt_ende') = 'object' then public.netz_motor_werte() -> 'schritt_ende' end, '{}'::jsonb);
  v_neu := case when p_quelle is null then v_alt - v_key else v_alt || jsonb_build_object(v_key, jsonb_build_object('quelle', p_quelle, 'wenn', 'da')) end;
  if v_neu = v_alt then
    raise exception 'Keine Änderung: so ist die Endbedingung schon' using errcode = '22023', detail = 'gleich';
  end if;
  return public.netz_steuerung_anwenden(jsonb_build_object('schritt_ende', v_neu), '[]'::jsonb, p_grund, p_version, p_simulation);
end;
$$;
revoke all on function public.netz_schritt_steuerung_ende(text, int, text, text, int, uuid) from public, anon;
grant execute on function public.netz_schritt_steuerung_ende(text, int, text, text, int, uuid) to authenticated, service_role;
