-- =============================================================================
-- 20261125110000 · TAGESBERICHT — A+1b : AUFBEWAHRUNG (purge de conservation, décision §0 Q5 du propriétaire).
-- EXCEPTION NOMMÉE à « jamais de DELETE », accordée par le propriétaire (Q5, SUIVI 1065p) ; pose = acte
-- SÉPARÉ de M8 (staging d'abord), relu par M8.ersatz-m3. Fiche TB.2 « FICHES-A-ersatz-Aplus-F1 », FICHE 2,
-- esquisse A+1b reprise ligne à ligne contre 20261124210000 (posée, INCHANGÉE) et 20261124230000 (INCHANGÉE).
-- A+1c (relecture TB.2 de 34f37f969b, avant la pose) : clé PROPRE pour la purge réelle
-- (tagesbericht:aufbewahrung_loeschen, au lieu de tagesbericht:datenschutz), borne basse du Stichtag (01.01.2026),
-- verrou au réel seulement, risque connu du réimport écrit ci-dessous.
-- =============================================================================
-- LISTE FERMÉE — les SEULES tables dont des lignes peuvent être effacées ici :
--    · public.tagesbericht_eintraege   (les entrées d'un jour échu)
--    · public.tagesbericht_tage        (le jour échu, korrekturen comprises, archivé ou non)
--    · public.tagesbericht_erinnerungen (un rappel envoyé un jour échu)
-- JAMAIS : le référentiel (tagesbericht_funktionen, _themen, _zuordnungen, _personen, _einstellungen,
-- _signale), event_log, app_state, ni aucune table de paie, de temps, d'Urlaub ou d'Abwesenheit.
-- Aucun TRUNCATE, aucun DROP TABLE, aucun droit neuf ou retiré.
--
-- ÉCHÉANCE (Q5 : « fin d'année + 3 ans ») : un jour de l'année J est gardé jusqu'au 31.12.(J+3).
--   Au Stichtag S (par défaut aujourd'hui, Berlin ; jamais dans le futur), grenze = 01.01.(année(S) − 3) :
--   est échu tout jour (tagesbericht_tage.datum) < grenze, avec ses entrées ; tout rappel dont le jour
--   d'envoi (tagesbericht_erinnerungen.tag) < grenze. Premiers jours : 2026 → rien n'est échu avant le 01.01.2030.
--   Propositions (90 j) : aucune table avant F2 ; F2 étendra CETTE fonction par sa propre migration, relue M3.
--   Brouillons (14 j) : sur l'appareil seulement (entwurfAblage.js), jamais au serveur.
--
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée à la pose) :
--  ① public.tagesbericht_loeschprotokoll : une ligne par appel (à blanc ou réel) — Stichtag, grenze,
--    ausgefuehrt, et des NOMBRES seulement (vorher, faellig, geloescht, nachher par table) : jamais un
--    texte, un statut, une date de rapport ni un uuid de personne. RLS ACTIVÉE, AUCUNE policy, tout
--    REVOKÉ (service_role seul : SELECT et INSERT, jamais UPDATE, DELETE ni TRUNCATE — « Nie löschen »),
--    classe 'betrieb'.
--  ② public.tagesbericht_aufbewahrung_purgen(p_stichtag date default null, p_ausfuehren boolean default false)
--    · EXECUTE à service_role SEUL (ni authenticated, ni anon : aucune RPC du client, aucun écran) ;
--    · À BLANC PAR DÉFAUT : sans p_ausfuehren => true, rien n'est effacé ; le retour et le protocole
--      donnent vorher, faellig, nachher (= vorher) ; aucune clé exigée (service_role seul, comme avant) ;
--    · réel (p_ausfuehren => true) seulement avec la clé PROPRE read_from["tagesbericht:aufbewahrung_loeschen"]
--      = "an" (absente, "aus" ou toute autre valeur = AUS : 42501, rien effacé, aucun protocole). La clé
--      d'A+1a (tagesbericht:datenschutz) n'arme PLUS la purge : allumer l'Auskunft n'ouvre pas l'effacement ;
--    · Stichtag S : jamais dans le futur, jamais avant le 01.01.2026 (le premier jour du Tagesbericht) ;
--      sinon 22023, aucun protocole ;
--    · au RÉEL seulement, les trois tables sont verrouillées (SHARE ROW EXCLUSIVE, jusqu'à la fin de la
--      transaction) avant de compter : aucune écriture ne passe entre AVANT et APRÈS, deux purges ne se
--      croisent pas. À BLANC, AUCUN verrou : vorher et faellig sont lus dans UNE requête (un seul instantané),
--      nachher = vorher par construction ; le quotidien (tagesbericht_tag_schreiben) n'est jamais bloqué ;
--    · COMPTE AVANT / APRÈS par table : vorher − geloescht = nachher ET geloescht = faellig, sinon P0001 et
--      TOUT est annulé (rien effacé, aucun protocole) ;
--    · rejouable : un second appel réel rend geloescht à 0.
--
-- Écarts à l'esquisse, voulus : p_ausfuehren null vaut false (à blanc) ; contrôle en plus geloescht = faellig ;
-- (A+1c) le verrou n'est plus pris à blanc (nit TB.2 : il bloquait les écritures du jour pendant le comptage).
--
-- RISQUE CONNU, ACCEPTÉ (nit TB.2, A+1c) : tagesbericht_import (20261124220000, OUI k97p, NON modifiée ici)
--   accepte des jours à partir du 01.01.2026 sans tenir compte de grenze. Une reprise du classeur APRÈS une
--   purge réelle recréerait des jours déjà échus (un jour plus tôt que l'échéance, jusqu'à la purge suivante).
--   Sans effet avant le 01.01.2030 (rien n'est échu avant). Parade d'exploitation : pas de réimport après une
--   purge réelle ; un second appel (à blanc puis réel) les efface. Une garde dans l'import viendra, si elle
--   est voulue, par SA PROPRE migration (relue M3), jamais par celle-ci.
--
-- EXPLOITATION (acte de M8, relu par M3 ; pas de pg_cron dans ce lot) :
--   select public.tagesbericht_aufbewahrung_purgen();                          -- à blanc : lire faellig
--   select public.tagesbericht_aufbewahrung_purgen(null, true);                -- réel : AVANT / APRÈS
--   les deux retours vont au rapport de pose. Le réel exige la clé tagesbericht:aufbewahrung_loeschen = "an",
--   allumée par M8 SEUL, après que M8.ersatz-m3 a relu le compte AVANT / APRÈS sur staging ; retour "aus".
--
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du
-- Stundenzettel n'est lue ni écrite.
--
-- ROLLBACK : ne pas appeler la fonction suffit (rien ne l'appelle d'office) ; la clé
-- read_from["tagesbericht:aufbewahrung_loeschen"] = "aus" (par UPDATE, jamais un retrait) interdit l'appel
-- réel. Complet (jamais joué d'office) :
-- supabase/rollback/20261125110000_tagesbericht_aufbewahrung_inverse.sql (la fonction tombe ; la table
-- tagesbericht_loeschprotokoll RESTE avec ses lignes). Ce qui a été effacé ne revient pas (c'est l'objet).
-- Fiche : docs/schalter/tagesbericht-aufbewahrung-loeschen.md
-- Bancs : src/modules/tagesbericht/__tests__/aufbewahrung-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.tagesbericht_loeschprotokoll (
  id          uuid primary key default gen_random_uuid(),
  am          timestamptz not null default now(),
  stichtag    date not null,
  grenze      date not null,
  ausgefuehrt boolean not null,
  zahlen      jsonb not null
);
comment on table public.tagesbericht_loeschprotokoll is
  'Tagesbericht A+ (DSGVO, Aufbewahrung Q5) : je Aufruf von tagesbericht_aufbewahrung_purgen eine Zeile — nur Zahlen je Tabelle (vorher, fällig, gelöscht, nachher). Nur service_role. Nie löschen.';

alter table public.tagesbericht_loeschprotokoll enable row level security;
revoke all on public.tagesbericht_loeschprotokoll from public, anon, authenticated;
-- « Nie löschen » : service_role lit et ajoute, rien d'autre (ni UPDATE, ni DELETE, ni TRUNCATE) — FIX5 (M8, point 4)
revoke all on public.tagesbericht_loeschprotokoll from service_role;
grant select, insert on public.tagesbericht_loeschprotokoll to service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('tagesbericht_loeschprotokoll', 'betrieb', 'Tagesbericht A+ : Protokoll der Aufbewahrungslöschung (nur Zahlen).', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_aufbewahrung_purgen(p_stichtag date default null,
  p_ausfuehren boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  heute date := public.tagesbericht_heute();
  s date := coalesce(p_stichtag, public.tagesbericht_heute());
  aus boolean := coalesce(p_ausfuehren, false);
  grenze date;
  vorher jsonb;
  faellig jsonb;
  nachher jsonb;
  geloescht jsonb;
  ne int := 0;
  nt int := 0;
  nr int := 0;
  z jsonb;
begin
  if s > heute then
    raise exception 'Stichtag liegt in der Zukunft' using errcode = '22023';
  end if;
  if s < date '2026-01-01' then
    raise exception 'Stichtag vor dem 01.01.2026 (vor dem Tagesbericht)' using errcode = '22023';
  end if;
  grenze := make_date(extract(year from s)::int - 3, 1, 1);
  if aus and not coalesce((select c.value ->> 'tagesbericht:aufbewahrung_loeschen' = 'an'
                             from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Löschen nur mit tagesbericht:aufbewahrung_loeschen = an' using errcode = '42501';
  end if;
  if aus then
    -- RÉEL seulement : les trois tables de la LISTE FERMÉE, et elles seules ; aucune écriture entre AVANT et APRÈS
    lock table public.tagesbericht_eintraege, public.tagesbericht_tage, public.tagesbericht_erinnerungen
      in share row exclusive mode;
  end if;
  -- AVANT et dû : UNE requête, donc un seul instantané (à blanc, sans verrou, les deux restent cohérents)
  select jsonb_build_object(
           'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege),
           'tagesbericht_tage', (select count(*) from public.tagesbericht_tage),
           'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen)),
         jsonb_build_object(
           'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege e
                                        join public.tagesbericht_tage g on g.id = e.tag_id where g.datum < grenze),
           'tagesbericht_tage', (select count(*) from public.tagesbericht_tage g where g.datum < grenze),
           'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen r where r.tag < grenze))
    into vorher, faellig;
  nachher := vorher;   -- à blanc : rien effacé, APRÈS = AVANT par construction (aucune fausse alarme sans verrou)
  if aus then
    -- EXCEPTION NOMMÉE (Q5) : les entrées d'abord (clé étrangère vers le jour), puis le jour, puis les rappels
    delete from public.tagesbericht_eintraege e using public.tagesbericht_tage g
     where e.tag_id = g.id and g.datum < grenze;
    get diagnostics ne = row_count;
    delete from public.tagesbericht_tage g where g.datum < grenze;
    get diagnostics nt = row_count;
    delete from public.tagesbericht_erinnerungen r where r.tag < grenze;
    get diagnostics nr = row_count;
    nachher := jsonb_build_object(
      'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege),
      'tagesbericht_tage', (select count(*) from public.tagesbericht_tage),
      'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen));
  end if;
  geloescht := jsonb_build_object('tagesbericht_eintraege', ne, 'tagesbericht_tage', nt, 'tagesbericht_erinnerungen', nr);
  if (vorher ->> 'tagesbericht_eintraege')::int - ne <> (nachher ->> 'tagesbericht_eintraege')::int
     or (vorher ->> 'tagesbericht_tage')::int - nt <> (nachher ->> 'tagesbericht_tage')::int
     or (vorher ->> 'tagesbericht_erinnerungen')::int - nr <> (nachher ->> 'tagesbericht_erinnerungen')::int
     or (aus and geloescht <> faellig) then
    raise exception 'Zählung vor/nach stimmt nicht — nichts gelöscht' using errcode = 'P0001';   -- tout est annulé
  end if;
  z := jsonb_build_object('stichtag', s, 'grenze', grenze, 'ausgefuehrt', aus, 'vorher', vorher,
    'faellig', faellig, 'geloescht', geloescht, 'nachher', nachher);
  insert into public.tagesbericht_loeschprotokoll (stichtag, grenze, ausgefuehrt, zahlen)
  values (s, grenze, aus, z);
  return z;
end;
$$;
comment on function public.tagesbericht_aufbewahrung_purgen(date, boolean) is
  'Tagesbericht A+ (Q5) : Aufbewahrungslöschung, GESCHLOSSENE LISTE (tagesbericht_eintraege, tagesbericht_tage, tagesbericht_erinnerungen), Tag des Jahres J bis 31.12.(J+3). Standard: Probelauf (ohne Sperre). Echt nur mit read_from tagesbericht:aufbewahrung_loeschen = an. Stichtag 01.01.2026 bis heute. Nur service_role.';
revoke all on function public.tagesbericht_aufbewahrung_purgen(date, boolean) from public, anon, authenticated;
grant execute on function public.tagesbericht_aufbewahrung_purgen(date, boolean) to service_role;
