-- =============================================================================
-- 20261203100000 · ZWILLING — EINE EINSTELLUNG TESTEN, BEVOR SIE GILT (M10, 03.12, lot R ; clé zwilling:rejeu_reglage_1203).
-- BROUILLON M10 — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa revue. Prérequis : 20261125270000 (tagesbericht_ablaeufe),
-- 20261128900100 (tagesbericht_ablauf_schreiben en vigueur). AUCUNE fonction existante n'est redéfinie.
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : zwilling:rejeu_reglage_1203.
--   AUS = les quatre RPC ci-dessous répondent 55000 AVANT toute autre lecture ; rien d'autre ne change : hier à l'octet.
--
-- CE QUE CE FICHIER POSE :
--  ① netz_reglage_versionen — UNE LIGNE PAR CHANGEMENT d'une Frist ou d'un Träger d'étape, fait par « Übernehmen » (ou défait
--     par « Zurücksetzen ») : le pas (ablauf_id, nr), le champ, l'état du pas AVANT et APRÈS (funktion_id, frist_werktage,
--     aufgabe_id), la version du modèle avant / après, qui (uuid), quand, POURQUOI (motif obligatoire 3–300), d'où vient le
--     brouillon (lernen | entlastung | hand) et le RÉSUMÉ CHIFFRÉ du rejeu fait dans le navigateur (nombres). Jamais modifiée,
--     jamais effacée : revenir en arrière AJOUTE une version. RLS activée, aucune policy, tout révoqué (service_role : select,
--     insert) ; table de classe « system ».
--  ② « Übernehmen » : netz_reglage_anwenden(p_entwurf, p_grund, p_ablauf_version, p_ergebnis)
--     · Leitung seule (tagesbericht_ablauf_konto() = 'leitung', sinon 42501) — le droit est JUGÉ ICI, jamais au client ;
--     · PAS D'APPLICATION SANS SIMULATION : p_ergebnis = le résumé du rejeu (objet avec von, stichtag, art = celui du brouillon,
--       nombres ; ≤ 4 000 signes), sinon 55000 ; le rejeu porte sur la version du modèle p_ablauf_version — si le modèle a
--       changé depuis : PT409 (« bitte erneut simulieren ») ;
--     · p_entwurf = { art: frist | traeger, ablauf_id, nr, wert } (forme FERMÉE ; stufe / eskalation passent par la
--       Steuerung existante, netz_steuerung_* : 22023 ici) ; Frist 0–30, fonction existante non archivée, pas inchangé : 22023 ;
--     · l'écriture passe par tagesbericht_ablauf_schreiben (ses gardes, sa version + 1) : un Träger neuf retire l'ancre
--       aufgabe_id (l'Aufgabe appartenait à l'ancienne fonction) — gardée dans la version pour le retour ;
--     · un Träger neuf change l'empreinte du pas (20261202000480) : le pas redevient « geändert » et le réseau ne fait que le
--       PROPOSER (≤ 1) jusqu'à une nouvelle Einstufung. Aucun niveau n'est monté ici, jamais : paie et argent restent ≤ 1.
--     · R1 (revue M3, 04.12) : une étape Lohn / Geld NE SE DÉPLACE PAS — changement de Träger refusé ICI (22023), jugé par la
--       classification du serveur (netz_reglage_schutz : netz_motor_schutz, comme le moteur, + netz_schutz_klasse_von sous
--       netz:schutz_erweitert_1202) : paie, geld, non classée (« neu ») ou juge en échec (dans le doute) avant ; paie / geld après
--       (pas VERS la paie : l'exception annule l'écriture). La Frist n'est pas concernée.
--  ③ « Zurücksetzen » en un clic : netz_reglage_zurueck(p_version, p_grund) — rétablit l'état AVANT de cette version, si le pas
--     est encore dans l'état APRÈS (sinon PT409) ; motif obligatoire ; une version NEUVE (art zurueck). Pas de simulation
--     exigée : on revient à un état déjà vécu (comme netz_steuerung_zurueck). Un retour de Träger déplace l'étape : même juge
--     (R1) — paie, geld ou juge en échec, avant ou après : 22023, rien d'écrit.
--  ④ netz_reglage_versionen() → { liste (50 dernières : ids, nombres, « von_ich », « gilt »), ablaeufe [{ id, version }] }.
--     « gilt » (R6, revue M3) = la version est la DERNIÈRE de son pas (ablauf_id, nr — Frist et Träger confondus), le pas est
--     ENCORE exactement dans son état APRÈS (l'instantané entier) et l'Ablauf n'est pas archivé ; vaut aussi pour une version
--     « zurueck » (l'annuler rétablit le changement). C'est exactement là que l'écran offre « Zurücksetzen ».
-- PAIE : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue ; aucun niveau touché.
-- 0 DELETE. Inverse : supabase/rollback/20261203100000_netz_reglage_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- Fiche : docs/schalter/zwilling-rejeu-reglage-1203.md · Banc : src/modules/tagesbericht/__tests__/netz-reglage-1203-pglite.test.js
-- =============================================================================

create table if not exists public.netz_reglage_versionen (
  version                 int primary key check (version >= 1),
  art                     text not null check (art in ('anwenden', 'zurueck')),
  feld                    text not null check (feld in ('frist', 'traeger')),
  ablauf_id               text not null,
  nr                      int not null check (nr between 1 and 8),
  alt                     jsonb not null check (jsonb_typeof(alt) = 'object'),
  neu                     jsonb not null check (jsonb_typeof(neu) = 'object'),
  ablauf_version_vorher   int not null,
  ablauf_version_nachher  int not null,
  zurueck_auf             int,
  quelle                  text not null default 'hand' check (quelle in ('lernen', 'entlastung', 'hand')),
  ergebnis                jsonb check (ergebnis is null or jsonb_typeof(ergebnis) = 'object'),
  grund                   text not null check (length(btrim(grund)) between 3 and 300),
  geaendert_am            timestamptz not null default now(),
  geaendert_von           uuid,
  check ((art = 'zurueck') = (zurueck_auf is not null)),
  check (art = 'zurueck' or ergebnis is not null)
);
create index if not exists netz_reglage_versionen_schritt on public.netz_reglage_versionen (ablauf_id, nr, feld, version desc);
alter table public.netz_reglage_versionen enable row level security;
revoke all on public.netz_reglage_versionen from public, anon, authenticated, service_role;
grant select, insert on public.netz_reglage_versionen to service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_reglage_versionen', 'system', 'Zwilling (03.12, Los R) : Versionen geänderter Fristen und Träger (wer, wann, warum, Simulation), nie geändert.', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;

-- la clé, la garde --------------------------------------------------------------------
create or replace function public.netz_reglage_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'zwilling:rejeu_reglage_1203' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.netz_reglage_an() from public, anon, authenticated;
grant execute on function public.netz_reglage_an() to service_role;

create or replace function public.netz_reglage_leitung()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.netz_reglage_an() then
    raise exception 'Das Testen von Einstellungen ist ausgeschaltet (zwilling:rejeu_reglage_1203)' using errcode = '55000';
  end if;
  if public.tagesbericht_ablauf_konto() is distinct from 'leitung' then   -- 42501 aussi si les Abläufe sont éteints
    raise exception 'Keine Berechtigung — Abläufe ändert die Geschäftsführung' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;
revoke all on function public.netz_reglage_leitung() from public, anon, authenticated;
grant execute on function public.netz_reglage_leitung() to service_role;

create or replace function public.netz_reglage_grund(p_grund text)
returns text
language plpgsql
immutable
security definer
set search_path = ''
as $$
begin
  if p_grund is null or length(btrim(p_grund)) not between 3 and 300 then
    raise exception 'Grund fehlt (3–300 Zeichen)' using errcode = '22023';
  end if;
  return btrim(p_grund);
end;
$$;
revoke all on function public.netz_reglage_grund(text) from public, anon, authenticated;
grant execute on function public.netz_reglage_grund(text) to service_role;

-- l'état d'un pas : { funktion_id, frist_werktage, aufgabe_id? } ------------------------------
create or replace function public.netz_reglage_schritt(p_schritte jsonb, p_nr int)
returns jsonb
language sql
immutable
security definer
set search_path = ''
as $$
  select jsonb_build_object('funktion_id', s ->> 'funktion_id', 'frist_werktage', (s ->> 'frist_werktage')::numeric::int)
         || case when s ? 'aufgabe_id' then jsonb_build_object('aufgabe_id', s ->> 'aufgabe_id') else '{}'::jsonb end
    from jsonb_array_elements(case when jsonb_typeof(p_schritte) = 'array' then p_schritte else '[]'::jsonb end) s
   where (s ->> 'nr') = p_nr::text
   limit 1;
$$;
revoke all on function public.netz_reglage_schritt(jsonb, int) from public, anon, authenticated;
grant execute on function public.netz_reglage_schritt(jsonb, int) to service_role;

-- écrire un pas (par tagesbericht_ablauf_schreiben : ses gardes, sa version + 1) ----------------
create or replace function public.netz_reglage_schreiben(p_ablauf public.tagesbericht_ablaeufe, p_nr int, p_ziel jsonb)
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
  select coalesce(jsonb_agg(case when (s ->> 'nr') = p_nr::text
                                 then jsonb_build_object('nr', p_nr, 'funktion_id', p_ziel ->> 'funktion_id', 'titel', s ->> 'titel',
                                                         'frist_werktage', (p_ziel ->> 'frist_werktage')::numeric::int)
                                      || case when p_ziel ? 'aufgabe_id' then jsonb_build_object('aufgabe_id', p_ziel ->> 'aufgabe_id') else '{}'::jsonb end
                                 else s end order by o), '[]'::jsonb)
    into v_schritte
    from jsonb_array_elements(p_ablauf.schritte) with ordinality e(s, o);
  r := public.tagesbericht_ablauf_schreiben(jsonb_build_object('id', p_ablauf.id, 'name', p_ablauf.name, 'version', p_ablauf.version,
                                                                'schritte', v_schritte, 'archiviert', false));
  return (r ->> 'version')::int;
end;
$$;
revoke all on function public.netz_reglage_schreiben(public.tagesbericht_ablaeufe, int, jsonb) from public, anon, authenticated;
grant execute on function public.netz_reglage_schreiben(public.tagesbericht_ablaeufe, int, jsonb) to service_role;

-- ①b R1 (revue M3, 04.12) : le JUGE du garde-fou d'une étape pour un changement de Träger — la classification du serveur, la
-- même que le moteur : netz_motor_schutz (mots du catalogue, schutz_extra, table netz_schutz_klassen sous netz:schutz_erweitert,
-- décision « alle Abläufe ») ET netz_schutz_klasse_von (la table seule, si elle existe). → 'paie' | 'geld' | 'neu' | 'unbekannt'
-- (le juge a échoué : DANS LE DOUTE, refusé) | null (rien qui interdise le déplacement).
create or replace function public.netz_reglage_schutz(p_ablauf text, p_nr int)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v1 text;
  v2 text;
begin
  begin
    v1 := public.netz_motor_schutz(p_ablauf, p_nr, null);
    if to_regprocedure('public.netz_schutz_klasse_von(text,integer,text)') is not null
       and coalesce((select c.value ->> 'netz:schutz_erweitert_1202' = 'an' from public.app_config c where c.key = 'read_from'), false) then
      v2 := public.netz_schutz_klasse_von(p_ablauf, p_nr, null);
    end if;
  exception when others then
    return 'unbekannt';
  end;
  if 'paie' in (v1, v2) then return 'paie'; end if;
  if 'geld' in (v1, v2) then return 'geld'; end if;
  if 'neu' in (v1, v2) then return 'neu'; end if;
  return null;
end;
$$;
revoke all on function public.netz_reglage_schutz(text, int) from public, anon, authenticated;
grant execute on function public.netz_reglage_schutz(text, int) to service_role;

-- ② Übernehmen ------------------------------------------------------------------------------
create or replace function public.netz_reglage_anwenden(p_entwurf jsonb, p_grund text, p_ablauf_version int, p_ergebnis jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_reglage_leitung();   -- 55000 (clé AUS) puis 42501
  v_grund text := public.netz_reglage_grund(p_grund);
  v_art text;
  v_ablauf text;
  v_nr int;
  v_quelle text;
  v_a public.tagesbericht_ablaeufe;
  v_alt jsonb;
  v_ziel jsonb;
  v_frist int;
  v_f text;
  v_nach int;
  v_version int;
  v_schutz text;
  k text;
begin
  if p_entwurf is null or jsonb_typeof(p_entwurf) <> 'object' then
    raise exception 'Entwurf ungültig' using errcode = '22023';
  end if;
  for k in select jsonb_object_keys(p_entwurf) loop
    if k not in ('art', 'ablauf_id', 'nr', 'wert', 'quelle') then
      raise exception 'Entwurf ungültig: unbekanntes Feld „%“', k using errcode = '22023';
    end if;
  end loop;
  v_art := p_entwurf ->> 'art';
  if v_art is null or v_art not in ('frist', 'traeger') then
    raise exception 'Entwurf ungültig: nur Frist oder Träger — Stufen und Eskalation über die Steuerung des Netzes' using errcode = '22023';
  end if;
  v_quelle := coalesce(p_entwurf ->> 'quelle', 'hand');
  if v_quelle not in ('lernen', 'entlastung', 'hand') then
    raise exception 'Entwurf ungültig: Quelle' using errcode = '22023';
  end if;
  -- PAS D'APPLICATION SANS SIMULATION : le résumé du rejeu, du même changement
  if p_ergebnis is null or jsonb_typeof(p_ergebnis) <> 'object' or length(p_ergebnis::text) > 4000
     or p_ergebnis ->> 'art' is distinct from v_art
     or coalesce(p_ergebnis ->> 'stichtag', '') !~ '^\d{4}-\d{2}-\d{2}$' or coalesce(p_ergebnis ->> 'von', '') !~ '^\d{4}-\d{2}-\d{2}$' then
    raise exception 'Ohne aktuelle Simulation keine Übernahme' using errcode = '55000';
  end if;
  v_ablauf := p_entwurf ->> 'ablauf_id';
  if jsonb_typeof(p_entwurf -> 'nr') is distinct from 'number' or (p_entwurf ->> 'nr')::numeric <> trunc((p_entwurf ->> 'nr')::numeric) then
    raise exception 'Entwurf ungültig: Schritt' using errcode = '22023';
  end if;
  v_nr := (p_entwurf ->> 'nr')::numeric::int;
  select * into v_a from public.tagesbericht_ablaeufe a where a.id = v_ablauf and a.archiviert_am is null for update;
  if not found then
    raise exception 'Entwurf ungültig: Ablauf unbekannt oder archiviert' using errcode = '22023';
  end if;
  if p_ablauf_version is distinct from v_a.version then
    raise exception 'Der Ablauf wurde inzwischen geändert — bitte erneut simulieren' using errcode = 'PT409';
  end if;
  v_alt := public.netz_reglage_schritt(v_a.schritte, v_nr);
  if v_alt is null then
    raise exception 'Entwurf ungültig: Schritt unbekannt' using errcode = '22023';
  end if;
  if v_art = 'frist' then
    if jsonb_typeof(p_entwurf -> 'wert') is distinct from 'number' or (p_entwurf ->> 'wert')::numeric <> trunc((p_entwurf ->> 'wert')::numeric)
       or (p_entwurf ->> 'wert')::numeric not between 0 and 30 then
      raise exception 'Entwurf ungültig: Frist in Werktagen (0–30)' using errcode = '22023';
    end if;
    v_frist := (p_entwurf ->> 'wert')::numeric::int;
    if v_frist = (v_alt ->> 'frist_werktage')::int then
      raise exception 'Keine Änderung: das ist schon die geltende Frist' using errcode = '22023';
    end if;
    v_ziel := jsonb_set(v_alt, '{frist_werktage}', to_jsonb(v_frist));
  else
    v_f := p_entwurf ->> 'wert';
    if jsonb_typeof(p_entwurf -> 'wert') is distinct from 'string'
       or not exists (select 1 from public.tagesbericht_funktionen f where f.id = v_f and f.archiviert_am is null) then
      raise exception 'Entwurf ungültig: Funktion unbekannt oder archiviert' using errcode = '22023';
    end if;
    if v_f = v_alt ->> 'funktion_id' then
      raise exception 'Keine Änderung: das ist schon der geltende Träger' using errcode = '22023';
    end if;
    -- R1 (revue M3, 04.12) : une étape Lohn / Geld ne se déplace pas (règle dure) ; non classée ou juge en échec : refusé
    v_schutz := public.netz_reglage_schutz(v_ablauf, v_nr);
    if v_schutz is not null then
      raise exception 'Schutz (%): dieser Schritt wird nicht verschoben — ein Mensch entscheidet', v_schutz using errcode = '22023';
    end if;
    v_ziel := (v_alt - 'aufgabe_id') || jsonb_build_object('funktion_id', v_f);   -- l'ancre suivait l'ancienne fonction
  end if;
  v_nach := public.netz_reglage_schreiben(v_a, v_nr, v_ziel);
  -- R1 : et pas VERS la paie / l'argent (le texte de l'étape porte la fonction) ; l'exception annule l'écriture du modèle
  if v_art = 'traeger' then
    v_schutz := public.netz_reglage_schutz(v_ablauf, v_nr);
    if v_schutz in ('paie', 'geld', 'unbekannt') then
      raise exception 'Schutz (%): dieser Schritt wird nicht verschoben — ein Mensch entscheidet', v_schutz using errcode = '22023';
    end if;
  end if;
  perform pg_advisory_xact_lock(hashtext('netz_reglage_versionen'));
  select coalesce(max(version), 0) + 1 into v_version from public.netz_reglage_versionen;
  insert into public.netz_reglage_versionen (version, art, feld, ablauf_id, nr, alt, neu, ablauf_version_vorher, ablauf_version_nachher,
                                             quelle, ergebnis, grund, geaendert_von)
  values (v_version, 'anwenden', v_art, v_ablauf, v_nr, v_alt, v_ziel, v_a.version, v_nach, v_quelle, p_ergebnis, v_grund, v_wer);
  return jsonb_build_object('version', v_version, 'ablauf_id', v_ablauf, 'ablauf_version', v_nach);
end;
$$;
revoke all on function public.netz_reglage_anwenden(jsonb, text, int, jsonb) from public, anon;
grant execute on function public.netz_reglage_anwenden(jsonb, text, int, jsonb) to authenticated, service_role;

-- ③ Zurücksetzen ----------------------------------------------------------------------------
create or replace function public.netz_reglage_zurueck(p_version int, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_reglage_leitung();
  v_grund text := public.netz_reglage_grund(p_grund);
  v public.netz_reglage_versionen;
  v_a public.tagesbericht_ablaeufe;
  v_jetzt jsonb;
  v_ziel jsonb;
  v_nach int;
  v_version int;
  v_schutz text;
begin
  select * into v from public.netz_reglage_versionen x where x.version = p_version;
  if not found then
    raise exception 'Version unbekannt' using errcode = '22023';
  end if;
  select * into v_a from public.tagesbericht_ablaeufe a where a.id = v.ablauf_id and a.archiviert_am is null for update;
  if not found then
    raise exception 'Ablauf unbekannt oder archiviert' using errcode = '22023';
  end if;
  v_jetzt := public.netz_reglage_schritt(v_a.schritte, v.nr);
  if v_jetzt is null or v_jetzt is distinct from v.neu then
    raise exception 'Der Schritt wurde inzwischen geändert — bitte neu laden' using errcode = 'PT409';
  end if;
  v_ziel := v.alt;
  -- R1 (revue M3, 04.12) : revenir sur un Träger déplace aussi l'étape — une étape Lohn / Geld (aujourd'hui, ou par son retour)
  -- ne bouge pas ; juge en échec : refusé. (« neu » permis ici : le retour rend l'empreinte d'hier.)
  if v.feld = 'traeger' and public.netz_reglage_schutz(v.ablauf_id, v.nr) in ('paie', 'geld', 'unbekannt') then
    raise exception 'Schutz: dieser Schritt wird nicht verschoben — ein Mensch entscheidet' using errcode = '22023';
  end if;
  v_nach := public.netz_reglage_schreiben(v_a, v.nr, v_ziel);
  if v.feld = 'traeger' then
    v_schutz := public.netz_reglage_schutz(v.ablauf_id, v.nr);
    if v_schutz in ('paie', 'geld', 'unbekannt') then
      raise exception 'Schutz (%): dieser Schritt wird nicht verschoben — ein Mensch entscheidet', v_schutz using errcode = '22023';
    end if;
  end if;
  perform pg_advisory_xact_lock(hashtext('netz_reglage_versionen'));
  select coalesce(max(version), 0) + 1 into v_version from public.netz_reglage_versionen;
  insert into public.netz_reglage_versionen (version, art, feld, ablauf_id, nr, alt, neu, ablauf_version_vorher, ablauf_version_nachher,
                                             zurueck_auf, quelle, ergebnis, grund, geaendert_von)
  values (v_version, 'zurueck', v.feld, v.ablauf_id, v.nr, v_jetzt, v_ziel, v_a.version, v_nach, v.version, 'hand', null, v_grund, v_wer);
  return jsonb_build_object('version', v_version, 'ablauf_id', v.ablauf_id, 'ablauf_version', v_nach);
end;
$$;
revoke all on function public.netz_reglage_zurueck(int, text) from public, anon;
grant execute on function public.netz_reglage_zurueck(int, text) to authenticated, service_role;

-- ④ l'historique ---------------------------------------------------------------------------
create or replace function public.netz_reglage_versionen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_reglage_leitung();
begin
  return jsonb_build_object(
    'liste', coalesce((select jsonb_agg(jsonb_build_object('version', x.version, 'art', x.art, 'feld', x.feld, 'ablauf_id', x.ablauf_id, 'nr', x.nr,
                         'alt', x.alt, 'neu', x.neu, 'zurueck_auf', x.zurueck_auf, 'quelle', x.quelle, 'ergebnis', x.ergebnis, 'grund', x.grund,
                         'geaendert_am', x.geaendert_am, 'von_ich', x.geaendert_von is not distinct from v_wer,
                         -- « gilt » (R6) : la dernière version de ce pas (Frist et Träger confondus), le pas encore exactement dans son état APRÈS
                         'gilt', x.version = (select max(y.version) from public.netz_reglage_versionen y
                                               where y.ablauf_id = x.ablauf_id and y.nr = x.nr)
                                 and public.netz_reglage_schritt(a.schritte, x.nr) is not distinct from x.neu and a.archiviert_am is null)
                         order by x.version desc)
                 from (select * from public.netz_reglage_versionen order by version desc limit 50) x
                 left join public.tagesbericht_ablaeufe a on a.id = x.ablauf_id), '[]'::jsonb),
    'ablaeufe', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'version', a.version) order by a.id)
                 from public.tagesbericht_ablaeufe a where a.archiviert_am is null), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_reglage_versionen() from public, anon;
grant execute on function public.netz_reglage_versionen() to authenticated, service_role;
