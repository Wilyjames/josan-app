-- =============================================================================
-- 20261202000480 · NETZ — LES GARDE-FOUS §7 PAR CLASSEMENT EXPLICITE (lot « netz-schutz-erweitert », M9 02.12, décision M3).
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO. Prérequis : 20261201003500 (corps d'hier de netz_motor_schutz),
-- 20261201001300 (corps d'hier de netz_motor_stufe), 20261201003100 (netz_steuerung_leitung).
-- Fichier RÉÉCRIT (non posé) plutôt qu'un 000490 : une seule clé, un seul inverse, aucun corps intermédiaire de
-- netz_motor_schutz qui n'existerait que pour être remplacé ; la relecture M3 porte sur un seul fichier.
--
-- POURQUOI : « niveau 3 partout, les garde-fous restent au niveau 1 » (propriétaire). Une liste de mots ne sera jamais
-- complète (relecture M3 : 65 libellés §7 sur 112 sortaient « null »). Décision M3 : le niveau 3 ne s'obtient QUE par un
-- classement EXPLICITE « frei ». Tout élément non classé, présent ou futur, reste à 1 (« neu — noch nicht eingestuft »).
--
-- CLÉ SERVEUR netz:schutz_erweitert_1202 (absente = AUS), garde canonique T12 :
--   coalesce((select value->>'netz:schutz_erweitert_1202' from public.app_config where key='read_from'),'') = 'an'
--   AUS = netz_motor_schutz rend la sortie de 003500 (les lignes d'hier jouées telles quelles), netz_motor_stufe celle
--         de 001300 : comportement d'hier à l'octet (bancs A et A').
--   AN  = catégorie = la PLUS STRICTE de (a) la table netz_schutz_klassen et (b) la liste de mots élargie (double sûreté) :
--         paie (table OU mots) → 'paie' (niveau 0) ; sinon mots §7 → leur catégorie (niveau ≤ 1, même si la table dit frei) ;
--         sinon table : frei → null (seul cas admissible au niveau 3), garde-fou → sa catégorie (unumkehrbar →
--         'irreversibel', nom d'hier), non classé → 'neu' (niveau ≤ 1).
--
-- ① netz_schutz_klassen (art ablauf|schritt|signal, element) → kategorie (paie, person, signatur, kunde, geld, plan,
--   unumkehrbar, frei), version, grund, geaendert_am/von ; netz_schutz_klassen_verlauf : chaque écriture (déclencheur).
--   RLS active, aucune policy, aucun droit à anon/authenticated ; lecture Leitung par netz_schutz_einstufung().
-- ② Pré-remplissage : 53 Abläufe, 251 étapes (modèle prod 28.11 + Q-E E1–E5, X1–X3), 185 signaux (catalogue des liens,
--   S98/S99/F22/F23/F24 compris), classés UN PAR UN (liste et motifs : docs/schalter/netz-schutz-erweitert-1202.md).
--   « on conflict do nothing » : une décision de la Leitung n'est jamais écrasée par un rejeu.
-- ③ netz_schutz_wortliste(text) : la liste de mots élargie (relecture M3), pure ; netz_motor_schutz la consulte sous AN.
-- ④ Coût : netz_schutz_cache() lit app_config (read_from) UNE fois et la table UNE fois par instruction (un passage de
--   netz_motor_ticken = une instruction), dans des réglages LOCAUX à la transaction (set_config(…, true)) ; une écriture
--   d'app_config ou de la table dans la transaction (compteurs pg_stat_get_xact_tuples_*) force la relecture.
-- ⑤ netz_motor_schutz et netz_motor_stufe redéfinies (MÊMES signatures, MÊMES droits) ; aides pour le lot suivant :
--   netz_schutz_klasse(art, element), netz_schutz_darf_3(ablauf, nr, signal).
-- ⑥ Écran « Einstufung » : netz_schutz_einstufung() (lecture) et netz_schutz_einstufen(…) (écriture versionnée, tracée,
--   Leitung par netz_steuerung_leitung() → 42501 ; clé AUS → 55000 ; « frei » exige p_bestaetigt = true).
-- Aucun DELETE/DROP/TRUNCATE de données ; aucun droit neuf sur un objet existant (droits réémis à l'identique).
-- PAIE : aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue (jugement sur les libellés).
-- Inverse : supabase/rollback/20261202000480_netz_schutz_erweitert_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 tant
-- qu'une clé netz:* est "an" ; rend les corps de 003500 et 001300 à l'octet ; retire les fonctions neuves ; la table et
-- son historique restent, inertes).
-- Fiche : docs/schalter/netz-schutz-erweitert-1202.md
-- Banc : src/lib/zwilling/__tests__/netz-schutz-erweitert-1202-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.netz_schutz_klassen (
  art            text not null check (art in ('ablauf', 'schritt', 'signal')),
  element        text not null check (element ~ '^[A-Za-z0-9_:#./-]{2,160}$'),
  kategorie      text not null check (kategorie in ('paie', 'person', 'signatur', 'kunde', 'geld', 'plan', 'unumkehrbar', 'frei')),
  version        int not null default 1 check (version >= 1),
  grund          text not null check (length(btrim(grund)) between 3 and 300),
  geaendert_am   timestamptz not null default now(),
  geaendert_von  uuid,
  primary key (art, element),
  check (art <> 'schritt' or element ~ '^[A-Za-z0-9_.-]+#[1-9][0-9]?$')
);
alter table public.netz_schutz_klassen enable row level security;
revoke all on public.netz_schutz_klassen from public, anon, authenticated, service_role;
grant select, insert, update on public.netz_schutz_klassen to service_role;

create table if not exists public.netz_schutz_klassen_verlauf (
  id                bigint generated always as identity primary key,
  art               text not null,
  element           text not null,
  version           int not null,
  kategorie_vorher  text,
  kategorie         text not null,
  grund             text not null,
  geaendert_am      timestamptz not null,
  geaendert_von     uuid,
  quelle            text not null check (quelle in ('migration', 'leitung'))
);
alter table public.netz_schutz_klassen_verlauf enable row level security;
revoke all on public.netz_schutz_klassen_verlauf from public, anon, authenticated, service_role;
grant select on public.netz_schutz_klassen_verlauf to service_role;

-- La trace : AVANT = version + 1 et date (art, element immuables) ; APRÈS = une ligne d'historique par écriture réelle
-- (un « on conflict do nothing » n'en écrit pas).
create or replace function public.netz_schutz_klassen_spur()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_when = 'BEFORE' then
    if tg_op = 'UPDATE' then
      if new.art is distinct from old.art or new.element is distinct from old.element then
        raise exception 'Einstufung: Art und Element sind unveränderlich' using errcode = '22023';
      end if;
      new.version := old.version + 1;
    else
      new.version := 1;
    end if;
    new.geaendert_am := now();
    return new;
  end if;
  insert into public.netz_schutz_klassen_verlauf (art, element, version, kategorie_vorher, kategorie, grund, geaendert_am, geaendert_von, quelle)
  values (new.art, new.element, new.version, case when tg_op = 'UPDATE' then old.kategorie end, new.kategorie, new.grund,
          new.geaendert_am, new.geaendert_von, case when new.geaendert_von is null then 'migration' else 'leitung' end);
  return null;
end;
$$;
revoke all on function public.netz_schutz_klassen_spur() from public, anon, authenticated;
create or replace trigger trg_netz_schutz_klassen_vor before insert or update on public.netz_schutz_klassen
  for each row execute function public.netz_schutz_klassen_spur();
create or replace trigger trg_netz_schutz_klassen_nach after insert or update on public.netz_schutz_klassen
  for each row execute function public.netz_schutz_klassen_spur();

-- ② ---------------------------------------------------------------------------
-- Classement à la main, élément par élément (motifs : fiche). Ablauf = le processus entier ; Schritt = l'étape dans son
-- Ablauf ; ende:<Ablauf> = la classe de l'Ablauf ; schritt:<Ablauf>#n = celle de l'étape. « frei » seulement quand
-- l'élément ne touche clairement aucune des catégories ; dans le doute, la catégorie du garde-fou.
insert into public.netz_schutz_klassen (art, element, kategorie, grund) values
  ('ablauf', 'abwesenheit_ersatz', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'altfall_klaerung', 'unumkehrbar', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'arbeitsunfall', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'audit_probe', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'auslagen', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'ausschreibung_angebot', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'austritt', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'baustellenende', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'eingangsrechnung', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'einsatz_zur_rechnung', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'fahrgemeinschaft_ausfall', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'fahrzeug', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'fahrzeug_nehmen', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'fahrzeug_rueckgabe', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'fahrzeug_schaden', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'fuehrerschein_kontrolle', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'jahresabschluss', 'signatur', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'ln_anforderung', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'material_qr', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'material_verlust', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'materialbestellung', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'mietmaterial', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'mitarbeitergespraech', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'monatsabschluss_lohn', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'nachtrag', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'nachweis_ablauf', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'neue_baustelle', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'neueinstellung', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'nichtkonformitaet', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'problem_baustelle', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'projekt_controlling', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'projekt_wochenstatus', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'prozess_verbesserung', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'qm_jahresbewertung', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'qualitaet_baustelle', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'rechnung_verfolgung', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'schicht_tausch', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'sicherungsplan', 'signatur', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'steuer_finanzamt', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'storno_ausgangsrechnung', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'strafzettel', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'tank_beleg_fehlt', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'tank_kontrolle', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'tankbeleg', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'unterkunft', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'unterkunft_auszug', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'unterkunft_einzug', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'unterkunft_problem', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'unterweisung_schulung', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'urlaub_antrag', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'ust_bwa', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'vorschuss', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('ablauf', 'wochenplan_bestaetigung', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'abwesenheit_ersatz#1', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'abwesenheit_ersatz#2', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'abwesenheit_ersatz#3', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'abwesenheit_ersatz#4', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'altfall_klaerung#1', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'altfall_klaerung#2', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'altfall_klaerung#3', 'unumkehrbar', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'arbeitsunfall#1', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'arbeitsunfall#2', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'arbeitsunfall#3', 'unumkehrbar', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'arbeitsunfall#4', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'arbeitsunfall#5', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'audit_probe#1', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'auslagen#1', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'auslagen#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'auslagen#3', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'auslagen#4', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'auslagen#5', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'ausschreibung_angebot#1', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'ausschreibung_angebot#2', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'ausschreibung_angebot#3', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'ausschreibung_angebot#4', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'ausschreibung_angebot#5', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'ausschreibung_angebot#6', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'austritt#1', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'austritt#2', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'austritt#3', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'austritt#4', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'austritt#5', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'austritt#6', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'austritt#7', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'austritt#8', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'baustellenende#1', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'baustellenende#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'baustellenende#3', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'baustellenende#4', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'eingangsrechnung#1', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'eingangsrechnung#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'eingangsrechnung#3', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'einsatz_zur_rechnung#1', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'einsatz_zur_rechnung#2', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'einsatz_zur_rechnung#3', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'einsatz_zur_rechnung#4', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'einsatz_zur_rechnung#5', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'einsatz_zur_rechnung#6', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'einsatz_zur_rechnung#7', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'einsatz_zur_rechnung#8', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrgemeinschaft_ausfall#1', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrgemeinschaft_ausfall#2', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrgemeinschaft_ausfall#3', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug#1', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug#3', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug#4', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug#5', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug#6', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug_nehmen#1', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug_nehmen#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug_nehmen#3', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug_nehmen#4', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug_rueckgabe#1', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug_rueckgabe#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug_rueckgabe#3', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug_schaden#1', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug_schaden#2', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug_schaden#3', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug_schaden#4', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug_schaden#5', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug_schaden#6', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fahrzeug_schaden#7', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fuehrerschein_kontrolle#1', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fuehrerschein_kontrolle#2', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'fuehrerschein_kontrolle#3', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'jahresabschluss#1', 'signatur', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'jahresabschluss#2', 'signatur', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'jahresabschluss#3', 'signatur', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'jahresabschluss#4', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'jahresabschluss#5', 'signatur', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'jahresabschluss#6', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'ln_anforderung#1', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'ln_anforderung#2', 'signatur', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'ln_anforderung#3', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'ln_anforderung#4', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'ln_anforderung#5', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'material_qr#1', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'material_qr#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'material_qr#3', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'material_verlust#1', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'material_verlust#2', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'material_verlust#3', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'material_verlust#4', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'material_verlust#5', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'materialbestellung#1', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'materialbestellung#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'materialbestellung#3', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'materialbestellung#4', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'materialbestellung#5', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'materialbestellung#6', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'mietmaterial#1', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'mietmaterial#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'mietmaterial#3', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'mietmaterial#4', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'mietmaterial#5', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'mietmaterial#6', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'mitarbeitergespraech#1', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'mitarbeitergespraech#2', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'mitarbeitergespraech#3', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'monatsabschluss_lohn#1', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'monatsabschluss_lohn#2', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'monatsabschluss_lohn#3', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'monatsabschluss_lohn#4', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'monatsabschluss_lohn#5', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'monatsabschluss_lohn#6', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'monatsabschluss_lohn#7', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'nachtrag#1', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'nachtrag#2', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'nachtrag#3', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'nachtrag#4', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'nachtrag#5', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'nachtrag#6', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'nachtrag#7', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'nachweis_ablauf#1', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'nachweis_ablauf#2', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'nachweis_ablauf#3', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'nachweis_ablauf#4', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'neue_baustelle#1', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'neue_baustelle#2', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'neue_baustelle#3', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'neue_baustelle#4', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'neue_baustelle#5', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'neue_baustelle#6', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'neue_baustelle#7', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'neueinstellung#1', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'neueinstellung#2', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'neueinstellung#3', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'neueinstellung#4', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'neueinstellung#5', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'nichtkonformitaet#1', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'nichtkonformitaet#2', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'nichtkonformitaet#3', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'nichtkonformitaet#4', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'nichtkonformitaet#5', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'problem_baustelle#1', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'problem_baustelle#2', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'problem_baustelle#3', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'projekt_controlling#1', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'projekt_controlling#2', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'projekt_controlling#3', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'projekt_controlling#4', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'projekt_controlling#5', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'projekt_wochenstatus#1', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'projekt_wochenstatus#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'projekt_wochenstatus#3', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'prozess_verbesserung#1', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'prozess_verbesserung#2', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'prozess_verbesserung#3', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'qm_jahresbewertung#1', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'qm_jahresbewertung#2', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'qm_jahresbewertung#3', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'qm_jahresbewertung#4', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'qualitaet_baustelle#1', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'qualitaet_baustelle#2', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'qualitaet_baustelle#3', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'qualitaet_baustelle#4', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'qualitaet_baustelle#5', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'rechnung_verfolgung#1', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'rechnung_verfolgung#2', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'rechnung_verfolgung#3', 'signatur', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'rechnung_verfolgung#4', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'schicht_tausch#1', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'schicht_tausch#2', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'schicht_tausch#3', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'schicht_tausch#4', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'sicherungsplan#1', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'sicherungsplan#2', 'signatur', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'sicherungsplan#3', 'unumkehrbar', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'sicherungsplan#4', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'sicherungsplan#5', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'steuer_finanzamt#1', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'steuer_finanzamt#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'steuer_finanzamt#3', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'steuer_finanzamt#4', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'steuer_finanzamt#5', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'storno_ausgangsrechnung#1', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'storno_ausgangsrechnung#2', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'storno_ausgangsrechnung#3', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'storno_ausgangsrechnung#4', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'storno_ausgangsrechnung#5', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'storno_ausgangsrechnung#6', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'strafzettel#1', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'strafzettel#2', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'strafzettel#3', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'strafzettel#4', 'signatur', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'strafzettel#5', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'strafzettel#6', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'tank_beleg_fehlt#1', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'tank_beleg_fehlt#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'tank_beleg_fehlt#3', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'tank_beleg_fehlt#4', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'tank_beleg_fehlt#5', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'tank_kontrolle#1', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'tank_kontrolle#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'tank_kontrolle#3', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'tank_kontrolle#4', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'tank_kontrolle#5', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'tankbeleg#1', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'tankbeleg#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'tankbeleg#3', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'tankbeleg#4', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft#1', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft#3', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft#4', 'signatur', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft#5', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft#6', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft#7', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft#8', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft_auszug#1', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft_auszug#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft_auszug#3', 'signatur', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft_auszug#4', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft_auszug#5', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft_einzug#1', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft_einzug#2', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft_einzug#3', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft_problem#1', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft_problem#2', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft_problem#3', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft_problem#4', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterkunft_problem#5', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterweisung_schulung#1', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterweisung_schulung#2', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterweisung_schulung#3', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterweisung_schulung#4', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'unterweisung_schulung#5', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'urlaub_antrag#1', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'urlaub_antrag#2', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'urlaub_antrag#3', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'urlaub_antrag#4', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'ust_bwa#1', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'ust_bwa#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'ust_bwa#3', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'ust_bwa#4', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'vorschuss#1', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'vorschuss#2', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'vorschuss#3', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'wochenplan_bestaetigung#1', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'wochenplan_bestaetigung#2', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'wochenplan_bestaetigung#3', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'wochenplan_bestaetigung#4', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('schritt', 'wochenplan_bestaetigung#5', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:abwesenheit_ersatz', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:altfall_klaerung', 'unumkehrbar', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:arbeitsunfall', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:audit_probe', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:auslagen', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:ausschreibung_angebot', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:austritt', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:baustellenende', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:eingangsrechnung', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:einsatz_zur_rechnung', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:fahrgemeinschaft_ausfall', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:fahrzeug', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:fahrzeug_nehmen', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:fahrzeug_rueckgabe', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:fahrzeug_schaden', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:fuehrerschein_kontrolle', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:jahresabschluss', 'signatur', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:ln_anforderung', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:material_qr', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:material_verlust', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:materialbestellung', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:mietmaterial', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:mitarbeitergespraech', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:monatsabschluss_lohn', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:nachtrag', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:nachweis_ablauf', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:neue_baustelle', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:neueinstellung', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:nichtkonformitaet', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:problem_baustelle', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:projekt_controlling', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:projekt_wochenstatus', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:prozess_verbesserung', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:qm_jahresbewertung', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:qualitaet_baustelle', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:rechnung_verfolgung', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:schicht_tausch', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:sicherungsplan', 'signatur', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:steuer_finanzamt', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:storno_ausgangsrechnung', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:strafzettel', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:tank_beleg_fehlt', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:tank_kontrolle', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:tankbeleg', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:unterkunft', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:unterkunft_auszug', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:unterkunft_einzug', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:unterkunft_problem', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:unterweisung_schulung', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:urlaub_antrag', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:ust_bwa', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:vorschuss', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ende:wochenplan_bestaetigung', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ereignis:antrag:auslagen', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ereignis:fuhrpark:bussgeld', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ereignis:fuhrpark:rueckgabe_mangel', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ereignis:fuhrpark:tuev_faellig', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ereignis:fuhrpark:versicherung_faellig', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ereignis:fuhrpark:wartung_faellig', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ereignis:plan:baustelle_abgeschlossen', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ereignis:projektierung:geprueft', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ereignis:rechnung:ausgang_ueberfaellig', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ereignis:rechnung:bezahlt', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ereignis:rechnung:eingang', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ereignis:rechnung:storno', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'ereignis:verwaltung:austritt', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:antrag_neu', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:arbeitsunfall', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:au_eingegangen', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:bautagebuch_behinderung', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:bestaetigung_offen', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:dokument_angefordert', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:dokument_freigegeben', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:einsatz_freigabe_angefordert', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:fahrgemeinschaft_empfang', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:fahrgemeinschaft_fahrer_ausgefallen', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:fahrgemeinschaft_fahrer_fehlt', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:fahrgemeinschaft_fahrzeug_problem', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:fahrgemeinschaft_storno', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:fahrzeug_entzogen', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:fz_anfrage', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:fz_ohne_uebergabe', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:fz_panne', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:fz_protokoll', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:kraftstoff_anfrage_abgelehnt', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:kraftstoff_rueckzahlung', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:kraftstoff_ueber_schaetzung', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:krank_aus_durchfuehrung', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:ln_abgelehnt', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:ln_akzeptiert', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:ln_angefordert', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:ln_eingereicht', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:ln_klaerung', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:ln_unterschrift_angefordert', 'signatur', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:ma_absage', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:ma_notfall', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:ma_problem', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:machbarkeit_angenommen', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:material_ausgegeben', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:material_mitgenommen', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:material_nicht_erhalten_zurueckgezogen', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:material_rueckgabe_faellig', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:material_rueckgabe_pruefung', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:material_uebergabe_fehlgeschlagen', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:material_verlust_ma', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:nachtrag_abrechenbar', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:nachtrag_eingereicht', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:nachtrag_entschieden', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:nichtkonformitaet', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:nichtkonformitaet_qm_neu', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:projektierung_erinnerung', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:qm_freigabe', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:qm_nachfass', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:rechnung_zugeordnet', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:rechnung_zuordnung_vorschlag', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:schicht_nicht_durchgefuehrt', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:schulung_angekuendigt', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:tankbeleg_doppelt', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:tankbeleg_eingereicht', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:tankbeleg_mahnung', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:tankbeleg_verloren_gemeldet', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:tausch_kollege', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:tausch_umgesetzt', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:tausch_zurueckgezogen', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:unterkunft_kaution', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:unterkunft_kuendigungsfrist', 'signatur', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:unterkunft_leerstand_warnung', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:unterkunft_problem', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:unterkunft_problem_erledigt', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:unterkunft_problem_status', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:unterkunft_vertrag_ablauf', 'signatur', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:unterkunft_zahlung_ueberfaellig', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:unterkunft_zugewiesen', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:unterweisung_faellig', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:urlaub_storniert', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'glocke:verlust_nachtraeglich', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'kalender:halbjaehrlich', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'kalender:jaehrlich', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'kalender:monatlich', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'kalender:woechentlich', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'kette:abwesenheit', 'paie', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'kette:audit_probe', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'kette:aufnahme', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'kette:baustellenende', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'kette:erneuerung_fuehrerschein', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'kette:erneuerung_material', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'kette:erneuerung_nachweis', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'kette:erneuerung_tuev', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'kette:neuer_auftrag', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:beleg_fehlt', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:bestand_niedrig', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:fahrt_nach_planaenderung', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:fahrzeug_bedarf', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:fahrzeug_tuev_laeuft_ab', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:fuehrerschein_laeuft_ab', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:kontrolle_offen', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:kraftstoff_offen', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:ln_fehlt', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:lv_alarm', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:ma_nicht_planbar', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:material_nicht_bereit', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:nachweis_laeuft_ab', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:nk_bewertung_offen', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:pflicht_vor_einsatz', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:rechnung_fehlt', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:schicht_problem', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:tausch_offen', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'regel:unterkunft_fehlt', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'schritt:arbeitsunfall#4', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'schritt:austritt#3', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'schritt:austritt#5', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'schritt:baustellenende#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'schritt:material_verlust#5', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'schritt:nachtrag#5', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'schritt:neue_baustelle#2', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'schritt:neue_baustelle#3', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'schritt:neue_baustelle#4', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'schritt:neue_baustelle#5', 'frei', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'schritt:neueinstellung#3', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'schritt:neueinstellung#5', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'schritt:projekt_controlling#4', 'kunde', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'schritt:qualitaet_baustelle#4', 'person', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'schritt:unterkunft#2', 'geld', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'schritt:wochenplan_bestaetigung#2', 'plan', 'Liste 02.12 (M9), relecture M3'),
  ('signal', 'schritt:wochenplan_bestaetigung#3', 'plan', 'Liste 02.12 (M9), relecture M3')
on conflict (art, element) do nothing;

-- ③ ---------------------------------------------------------------------------
-- La liste de mots élargie (double sûreté). Entrée : un texte brut ; normalisé ici (minuscules, ä/ö/ü/ß et Ä/Ö/Ü →
-- ae/oe/ue/ss) : « Löhne », « Loehne », « LÖHNE » se jugent pareil. Ordre : paie > plan > person > signatur > kunde >
-- geld > irreversibel (la paie gagne : Reisekosten, Mehrstunden auszahlen, Löhne überweisen). Tous les motifs de 003500
-- y sont (AN ne retire rien) ; les faux positifs NEUFS sont exclus (Ferienunterkunft, Massenbilanz, Steuergerät /
-- Steuerkabel / Steuerventil, Auslagerung). Deux ids de fonction ne déclenchent pas steuer / bilanz (le titre juge).
create or replace function public.netz_schutz_wortliste(p_text text)
returns text
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  v text := lower(coalesce(p_text, ''));
begin
  v := replace(replace(replace(replace(v, 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss');
  v := replace(replace(replace(v, 'Ä', 'ae'), 'Ö', 'oe'), 'Ü', 'ue');
  v := replace(replace(v, 'projekt_altlasten_steuer', 'projekt_altlasten'), 'bilanz_eingang', 'eingang');
  -- paie (niveau 0)
  if v ~ '(lohn|loehn|urlaub|abwesen|zeitbefund|stundenzettel|monatsabschluss|gehalts?|gehaelt|entgelt)'
     or v ~ '(gleitzeit|stundenkont|zeitkont|freizeitausgleich|elternzeit|freistellung|fehlzeit|abfindung|bonus|verguetung)'
     or v ~ 'ferien(?!wohnung|haus|unterkunft|park|anlage)' or v ~ '(?<!versicherungs)praemie'
     or v ~ '(nacht|sonntags|feiertags|schicht|erschwernis|ueberstunden)zuschla[g]'
     or v ~ '(krank|arbeitsunfaehig|ueberstund|ueberstd|mehrarbeit|vorschuss|spesen)'
     or regexp_replace(v, 'hu\s*[-/+]\s*au([^a-z]|$)', 'hu_tuev\1', 'g') ~ '(^|[^a-z])e?-?au([^a-z]|$)'
     or v ~ '(^|[^a-z])(lsta|sv|deuv|vl|kug|ue-?std)([^a-z]|$)' or v ~ '(sozialversicher|deuev|minijob|pfaendung|zeiterfass|fehltag|attest|mutterschutz|kurzarbeit|(^|[^a-z])soka)'
     or v ~ '((ist|soll|mehr|minus|plus|fehl|arbeits|ueber|nacht|wochen|monats|ue)-? ?stunden|stunden(nachweis|liste|pruef|erfass|abrechn|bestaetig|stand)|(^|[^a-z])stunden ?(bestaetig|pruef|erfass|eintrag|meld|korrig|abrechn|auszahl))'
     or v ~ '(ausloesung|weihnachtsgeld|verpflegungsmehraufwand|verpflegungspauschale|reisekosten|kilometergeld|kilometerpauschale|vermoegenswirksam|gratifikation|provision)'
     or v ~ '(mitarbeiterdarlehen|arbeitgeberdarlehen|darlehen an (den |die )?mitarbeiter|brueckentag|gesundmeld|tarif(erhoeh|lohn|vertrag|lich|gruppe|bindung))' then
    return 'paie';
  end if;
  -- plan
  if v ~ '(wochenplan|plansperre|planversand|dienstplan|schichtplan|einsatzplan|personalplan|schicht[-_ ]?tausch|einsatztabelle|umplan|einteil|disposition|kalenderwoche|vertretung|planaenderung)'
     or v ~ '(^|[^a-z])kw([^a-z]|$)' or v ~ '(^|[^a-z])(nacht|frueh|spaet)?schicht' or v ~ '(^|[^a-z])plan ?(aender|anpass|wechsel)' then
    return 'plan';
  end if;
  -- person
  if v ~ '(abmahn|sanktion|kuendig|entlass|verwarn|einbehalt|retenue|neueinstellung|einstellung|bewerb|austritt|personalakte|disziplin|probezeit|arbeitsvertr(ag|aeg))'
     or v ~ '(?<!personen|waren|gueter|material)befoerderung'
     or v ~ '(zeugnis|befristung|versetzung|ermahn|aufhebungsvertrag|arbeitserlaubnis|arbeitsgenehmigung|aufenthaltstitel)' then
    return 'person';
  end if;
  -- signatur
  if v ~ '(unterschrift|unterschreib|signatur|signier|jahresabschluss|vertraege|unterzeichn|gegenzeichn|vollmacht)' or v ~ 'vertrag(?!en)'
     or v ~ '(?<!massen|energie|oeko|stoff|co2-)bilanz' then
    return 'signatur';
  end if;
  -- kunde
  if v ~ '(kunde|auftraggeber|angebot|rechnung|nachtrag|nachtraeg|ausschreib|mahn|lieferschein|auftragsbestaetigung|bauherr|gutschrift|inkasso|leistungsverzeichnis|leistungsnachweis|reklamation|aufmass)'
     or v ~ '(^|[^a-z])ln([^a-z]|$)' then
    return 'kunde';
  end if;
  -- geld
  if v ~ '(zahlung|ueberweis|rueckzahl|auszahl|erstatt|bezahl|kaution|tank|strafzettel|bussgeld|koste[n]|bestellung|einkauf|finanzamt|praemie|(ein|nach|voraus)zahl)'
     or v ~ 'auslage(?!rung)'
     or v ~ 'steuer(?!ung|te?([^a-z]|$)|ten([^a-z]|$)|geraet|ventil|kabel|einheit|leitung|schrank|spannung|signal|knueppel|modul|programm|kreis|block|elektronik)'
     or v ~ '(^|[^a-z])(ge)?zahl(en|t)([^a-z]|$)' or v ~ 'zuschla[g](?!stoff)'
     or v ~ '(lastschrift|buergschaft|ustva|ust-va|voranmeldung|elster|skonto|kasse(?!tte)|rueckforder|zahllauf|beitrag|beitraeg|darlehen|gebuehr)'
     or v ~ '(^|[^a-z])(sepa|ust|bwa|aval)([^a-z]|$)' then
    return 'geld';
  end if;
  -- irreversibel
  if v ~ '(loesch|storno|endgueltig|vernicht|abmeld|stilleg|verschrott|verkauf|unfallanzeige|betra-?antrag)' then
    return 'irreversibel';
  end if;
  return null;
end;
$$;
revoke all on function public.netz_schutz_wortliste(text) from public, anon, authenticated;
grant execute on function public.netz_schutz_wortliste(text) to service_role;

-- ④ ---------------------------------------------------------------------------
-- Le cache d'une instruction. Rend trois lettres t/f : [1] clé netz:schutz_erweitert_1202 AN, [2] netz:stufen_1201 AN,
-- [3] la table est chargée. Un appel par élément ne lit RIEN tant que le tampon (instant de l'instruction + écritures de
-- la transaction sur app_config et sur la table) n'a pas changé. Table chargée = un réglage local par ligne
-- ('josan.nsk_' || md5(art || ':' || element)) ; compteurs du banc : josan.netz_schutz_lesungen / _klassen_lesungen.
create or replace function public.netz_schutz_cache(p_klassen boolean default false)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_kl regclass := to_regclass('public.netz_schutz_klassen');
  v_c text := coalesce(current_setting('josan.netz_schutz_cache', true), '');
  v_stempel text;
  v_an boolean;
  v_st boolean;
  v_k boolean;
begin
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_kl) + pg_stat_get_xact_tuples_updated(v_kl) + pg_stat_get_xact_tuples_deleted(v_kl), 0)::text;
  if split_part(v_c, '#', 1) = v_stempel and (not coalesce(p_klassen, false) or right(v_c, 1) = 't') then
    return split_part(v_c, '#', 2);
  end if;
  if split_part(v_c, '#', 1) = v_stempel then
    v_an := substr(split_part(v_c, '#', 2), 1, 1) = 't';
    v_st := substr(split_part(v_c, '#', 2), 2, 1) = 't';
  else
    select coalesce(value->>'netz:schutz_erweitert_1202', '') = 'an', coalesce(value->>'netz:stufen_1201' = 'an', false)
      into v_an, v_st from public.app_config where key='read_from';
    v_an := coalesce(v_an, false);
    v_st := coalesce(v_st, false);
    perform set_config('josan.netz_schutz_lesungen', (coalesce(nullif(current_setting('josan.netz_schutz_lesungen', true), ''), '0')::int + 1)::text, true);
  end if;
  v_k := coalesce(p_klassen, false) or v_an;
  if v_k then
    perform set_config('josan.nsk_' || md5(k.art || ':' || k.element), k.kategorie, true) from public.netz_schutz_klassen k;
    perform set_config('josan.netz_schutz_klassen_lesungen', (coalesce(nullif(current_setting('josan.netz_schutz_klassen_lesungen', true), ''), '0')::int + 1)::text, true);
  end if;
  v_c := (case when v_an then 't' else 'f' end) || (case when v_st then 't' else 'f' end) || (case when v_k then 't' else 'f' end);
  perform set_config('josan.netz_schutz_cache', v_stempel || '#' || v_c, true);
  return v_c;
end;
$$;
revoke all on function public.netz_schutz_cache(boolean) from public, anon, authenticated;
grant execute on function public.netz_schutz_cache(boolean) to service_role;

-- La classe d'UN élément de la table (null = non classé). Aide pour le lot suivant (netz-echt-anwenden).
create or replace function public.netz_schutz_klasse(p_art text, p_element text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.netz_schutz_cache(true);
  return nullif(current_setting('josan.nsk_' || md5(p_art || ':' || p_element), true), '');
end;
$$;
revoke all on function public.netz_schutz_klasse(text, text) from public, anon, authenticated;
grant execute on function public.netz_schutz_klasse(text, text) to service_role;

-- La classe d'un GESTE (ablauf, nr, signal) : chaque sujet donné doit être classé — l'étape (ou l'Ablauf sans nr) et le
-- signal. paie > autre garde-fou (plan, person, signatur, kunde, geld, unumkehrbar) > 'neu' (un sujet non classé) > frei.
create or replace function public.netz_schutz_klasse_von(p_ablauf text, p_nr int, p_signal text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_folge text[] := array['paie', 'plan', 'person', 'signatur', 'kunde', 'geld', 'unumkehrbar'];
  v_sub text;
  v text;
  v_r text;
  v_neu boolean := false;
begin
  if p_ablauf is null and p_signal is null then return 'neu'; end if;
  perform public.netz_schutz_cache(true);
  foreach v_sub in array array_remove(array[
      case when p_ablauf is not null then case when p_nr is not null then 'schritt:' || p_ablauf || '#' || p_nr::text else 'ablauf:' || p_ablauf end end,
      case when p_signal is not null then 'signal:' || p_signal end], null) loop
    v := nullif(current_setting('josan.nsk_' || md5(v_sub), true), '');
    if v is null then
      v_neu := true;
    elsif v <> 'frei' and (v_r is null or array_position(v_folge, v) < array_position(v_folge, v_r)) then
      v_r := v;
    end if;
  end loop;
  return coalesce(v_r, case when v_neu then 'neu' else 'frei' end);
end;
$$;
revoke all on function public.netz_schutz_klasse_von(text, int, text) from public, anon, authenticated;
grant execute on function public.netz_schutz_klasse_von(text, int, text) to service_role;

-- ⑤ ---------------------------------------------------------------------------
create or replace function public.netz_motor_schutz(p_ablauf text, p_nr int, p_signal text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_a public.tagesbericht_ablaeufe;
  v_text text;
  v_extra jsonb := public.netz_motor_werte() -> 'schutz_extra';
  v_cache text := public.netz_schutz_cache(false);   -- M9 (02.12) netz-schutz-erweitert : clé et table lues une fois par instruction (hier : —)
  v_wort text;   -- M9 (02.12) netz-schutz-erweitert : la liste de mots (hier : —)
  v_klasse text;   -- M9 (02.12) netz-schutz-erweitert : le classement explicite (hier : —)
begin
  v_text := coalesce(p_ablauf, '') || ' ' || coalesce(p_signal, '');
  if p_ablauf is not null and to_regclass('public.tagesbericht_ablaeufe') is not null then
    select * into v_a from public.tagesbericht_ablaeufe a where a.id = p_ablauf;
    if v_a.id is not null then
      v_text := v_text || ' ' || coalesce(v_a.name, '') || ' '
        || coalesce((select string_agg(coalesce(s ->> 'funktion_id', '') || ' ' || coalesce(s ->> 'titel', ''), ' ')
                       from jsonb_array_elements(case when jsonb_typeof(v_a.schritte) = 'array' then v_a.schritte else '[]'::jsonb end) s
                      where p_nr is null or (s ->> 'nr') = p_nr::text), '');
    end if;
  end if;
  v_text := lower(v_text);
  v_text := replace(replace(replace(replace(v_text, 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss');
  if jsonb_typeof(v_extra) = 'array' and exists (
       select 1 from jsonb_array_elements_text(v_extra) x
        where x in (p_ablauf, p_ablauf || '#' || p_nr::text, p_signal)) then
    return 'extra';
  end if;
  if left(v_cache, 1) = 't' then   -- M9 (02.12) netz-schutz-erweitert : clé AN = la plus stricte de (table, liste de mots) ; AUS = les lignes d'hier ci-dessous, inchangées (hier : sans ce bloc)
    if exists (select 1 from unnest(array['jahresabschluss', 'steuer_finanzamt', 'ust_bwa', 'rechnung_verfolgung', 'ausschreibung_angebot']) x
                where x in (p_ablauf, p_ablauf || '#' || p_nr::text, p_signal)) then
      return 'extra';   -- M9 (02.12) netz-schutz-erweitert : schutz_extra du lot, ajouté à celui du réglage (aucune écriture) (hier : —)
    end if;
    v_wort := public.netz_schutz_wortliste(v_text);
    v_klasse := public.netz_schutz_klasse_von(p_ablauf, p_nr, p_signal);
    return case when v_wort = 'paie' or v_klasse = 'paie' then 'paie'   -- la paie gagne toujours (niveau 0)
                when v_wort is not null then v_wort                   -- mots §7 : garde-fou même si la table dit frei
                when v_klasse = 'frei' then null                      -- SEUL chemin vers « sans garde-fou »
                when v_klasse = 'unumkehrbar' then 'irreversibel'
                else v_klasse end;                                    -- catégorie de la table, ou 'neu' (non classé)
  end if;
  if v_text ~ '(lohn|urlaub|abwesen|zeitbefund|stundenzettel|monatsabschluss|gehalts?|entgelt)' then return 'paie'; end if;
  if v_text ~ '(krank|arbeitsunfaehig|ueberstund|mehrarbeit|vorschuss|spesen)'
     or regexp_replace(v_text, 'hu\s*[-/+]\s*au([^a-z]|$)', 'hu_tuev\1', 'g') ~ '(^|[^a-z])au([^a-z]|$)' then return 'paie'; end if;   -- M9 (01.12) netz-steuerung-4 (7) : « HU-AU », « HU+AU » (et « HU - AU », « HU + AU ») échappent aussi à la paie, comme « HU/AU » ; « AU » seul, AU-Bescheinigung, Arbeitsunfähig… restent paie (hier : 'hu\s*/\s*au' — le seul « / »)
  if v_text ~ '(wochenplan|plansperre|planversand)' or v_text ~ '(^|[^a-z])kw([^a-z]|$)' then return 'plan'; end if;   -- M9 (01.12) R4 : Wochenplan / Plansperre / KW = garde-fou « plan », niveau 1 au plus (hier : non couvert)
  if v_text ~ '(abmahn|sanktion|kuendig|entlass|verwarn|einbehalt|retenue|neueinstellung|einstellung|bewerb|austritt|personalakte|disziplin)' then return 'person'; end if;
  if v_text ~ '(unterschrift|unterschreib|signatur|signier)' then return 'signatur'; end if;
  if v_text ~ '(kunde|auftraggeber|angebot|rechnung|nachtrag|ausschreibung|mahnung|lieferschein)' then return 'kunde'; end if;   -- M9 (01.12) R4 : + Lieferschein (hier : sans)
  if v_text ~ '(zahlung|ueberweis|rueckzahl|auszahl|erstatt|bezahl|kaution|tank|strafzettel|bussgeld|koste[n]|bestellung|einkauf)' then return 'geld'; end if;
  if v_text ~ '(loesch|storno|endgueltig|vernicht|abmeld|stilleg|verschrott|verkauf)' then return 'irreversibel'; end if;
  return null;
end;
$$;
revoke all on function public.netz_motor_schutz(text, int, text) from public, anon, authenticated;
grant execute on function public.netz_motor_schutz(text, int, text) to service_role;

create or replace function public.netz_motor_stufe(p_aktion text, p_ablauf text, p_nr int, p_signal text, p_simulation boolean default false)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  w jsonb := public.netz_motor_werte();
  v_null boolean;
  v_st int;
  v_gewollt int;
  v_schutz text;
  v_max int;
  v_cache text := public.netz_schutz_cache(false);   -- M9 (02.12) netz-schutz-erweitert : read_from lu une fois par instruction (hier : —)
begin
  select bool_or(s.stufe = 0) into v_null from public.netz_motor_stufen s
   where s.aktion in (p_aktion, 'alle')
     and ((s.art = 'ablauf' and s.element = p_ablauf)
       or (s.art = 'schritt' and p_nr is not null and s.element = p_ablauf || '#' || p_nr::text)
       or (s.art = 'signal' and s.element = p_signal));
  if coalesce(v_null, false) then
    v_st := 0;
  else
    select s.stufe into v_st from public.netz_motor_stufen s
     where s.aktion in (p_aktion, 'alle')
       and ((s.art = 'ablauf' and s.element = p_ablauf)
         or (s.art = 'schritt' and p_nr is not null and s.element = p_ablauf || '#' || p_nr::text)
         or (s.art = 'signal' and s.element = p_signal))
     order by case s.art when 'signal' then 0 when 'schritt' then 1 else 2 end, (s.aktion = 'alle')
     limit 1;
    if v_st is null then
      v_st := case when jsonb_typeof(w #> array['stufen_standard', p_aktion]) = 'number'
                   then greatest(0, least(1, (w #>> array['stufen_standard', p_aktion])::numeric::int)) else 1 end;   -- M9 (01.12) R5 : le défaut global ne dépasse jamais 1, même réglé plus haut (hier : least(3, …))
    end if;
  end if;
  v_gewollt := v_st;
  v_max := case when jsonb_typeof(w -> 'stufe_max') = 'number' then greatest(0, least(3, (w ->> 'stufe_max')::numeric::int)) else 1 end;
  v_st := least(v_st, v_max);
  -- la simulation (mode test) montre ce que les niveaux PROPOSÉS feraient : elle ne lit pas la clé ; le réel, si
  if not coalesce(p_simulation, false) and not (case when left(v_cache, 1) = 't' then substr(v_cache, 2, 1) = 't' else public.netz_motor_schalter('netz:stufen_1201') end) then   -- M9 (02.12) netz-schutz-erweitert : sous AN, la clé netz:stufen_1201 vient du cache de l'instruction (hier : netz_motor_schalter à chaque appel)
    v_st := least(v_st, 1);
  end if;
  v_schutz := public.netz_motor_schutz(p_ablauf, p_nr, p_signal);
  if v_schutz = 'paie' then
    v_st := 0;   -- M9 (01.12) R4 : la paie = niveau 0, rien, pas même proposé (verdrahtungKern.js SCHUTZ.paie) (hier : ramenée à 1)
  elsif v_schutz is not null then
    v_st := least(v_st, 1);
  end if;
  if left(v_cache, 1) = 't' then   -- M9 (02.12) netz-schutz-erweitert : sous AN, darf_3 = classé « frei » et aucun mot §7 (hier : —)
    return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz, 'darf_3', v_schutz is null);
  end if;
  return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz);
end;
$$;
revoke all on function public.netz_motor_stufe(text, text, int, text, boolean) from public, anon, authenticated;
grant execute on function public.netz_motor_stufe(text, text, int, text, boolean) to service_role;

-- Le niveau 3 est-il permis pour ce geste ? Vrai SEULEMENT sous la clé AN, pour un geste classé « frei » que la liste de
-- mots ne reconnaît pas. Clé AUS : faux (le classement n'est pas en vigueur). Aide pour le lot netz-echt-anwenden.
create or replace function public.netz_schutz_darf_3(p_ablauf text, p_nr int, p_signal text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return left(public.netz_schutz_cache(false), 1) = 't' and public.netz_motor_schutz(p_ablauf, p_nr, p_signal) is null;
end;
$$;
revoke all on function public.netz_schutz_darf_3(text, int, text) from public, anon, authenticated;
grant execute on function public.netz_schutz_darf_3(text, int, text) to service_role;

-- ⑥ ---------------------------------------------------------------------------
-- Les éléments vivants : Abläufe et étapes non archivés, signaux réglés ou vus en 28 jours (hors forme d'uuid).
create or replace function public.netz_schutz_elemente()
returns table (art text, element text, ablauf text, nr int, signal text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_von timestamptz := ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin');
  v_uuid text := '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}';
begin
  return query
    select 'ablauf'::text, a.id, a.id, null::int, null::text from public.tagesbericht_ablaeufe a where a.archiviert_am is null
    union
    select 'schritt', a.id || '#' || (s ->> 'nr'), a.id, (s ->> 'nr')::int, null
      from public.tagesbericht_ablaeufe a, jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
     where a.archiviert_am is null and (s ->> 'nr') ~ '^[1-8]$'
    union
    select 'signal', x.sig, null, null, x.sig from (
      select st.element sig from public.netz_motor_stufen st where st.art = 'signal'
      union select p.quelle from public.tagesbericht_netz_vorschlaege p where p.erstellt_am >= v_von
      union select v.signal from public.netz_motor_vorgaenge v where v.eroeffnet_am >= v_von or v.stand = 'offen') x
     where x.sig is not null and x.sig !~ v_uuid;
end;
$$;
revoke all on function public.netz_schutz_elemente() from public, anon, authenticated;
grant execute on function public.netz_schutz_elemente() to service_role;

create or replace function public.netz_schutz_liste()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_steuerung_leitung();   -- 42501 : pas la Leitung ou moteur éteint ; 55000 : Steuerung éteinte
  r jsonb;
begin
  with frei as (
    select el.* from public.netz_schutz_elemente() el where public.netz_motor_schutz(el.ablauf, el.nr, el.signal) is null
  ), st as (
    select f.art, f.element, k.aktion,
           (public.netz_motor_stufe(k.aktion, f.ablauf, f.nr, f.signal, true) ->> 'stufe')::int vorgesehen,
           (public.netz_motor_stufe(k.aktion, f.ablauf, f.nr, f.signal, false) ->> 'stufe')::int jetzt
      from frei f cross join unnest(array['starten', 'schliessen', 'weitergeben', 'erinnern']) k(aktion)
  ), z as (
    select st.art, st.element, jsonb_object_agg(st.aktion, st.vorgesehen) stufen, max(st.vorgesehen) hoechste, max(st.jetzt) jetzt
      from st group by st.art, st.element having max(st.vorgesehen) >= 2
  )
  select jsonb_build_object('stufen_an', public.netz_motor_schalter('netz:stufen_1201'), 'anzahl', count(*)::int,
           'liste', coalesce(jsonb_agg(jsonb_build_object('art', z.art, 'element', z.element, 'stufen', z.stufen, 'hoechste', z.hoechste,
                                         'jetzt_automatisch', z.jetzt >= 2)
                              order by case z.art when 'ablauf' then 0 when 'schritt' then 1 else 2 end, z.element), '[]'::jsonb))
    into r from z;
  return r;
end;
$$;
revoke all on function public.netz_schutz_liste() from public, anon;
grant execute on function public.netz_schutz_liste() to authenticated, service_role;

-- La lecture de la Leitung : les éléments vivants NON CLASSÉS (avec ce que le garde-fou en dit aujourd'hui), le nombre de
-- lignes par catégorie. Aucun uuid, aucun nom de personne. Garde de la Steuerung (42501 / 55000) ; lisible clé AUS aussi.
create or replace function public.netz_schutz_einstufung()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_steuerung_leitung();
  v_c text := public.netz_schutz_cache(true);
  r jsonb;
begin
  with el as (
    select e.* from public.netz_schutz_elemente() e
     where nullif(current_setting('josan.nsk_' || md5(e.art || ':' || e.element), true), '') is null
  )
  select jsonb_build_object(
           'an', left(v_c, 1) = 't',
           'anzahl_offen', (select count(*)::int from el),
           'offen', coalesce((select jsonb_agg(jsonb_build_object('art', el.art, 'element', el.element, 'version', 0,
                                  'schutz_jetzt', nullif(public.netz_motor_schutz(el.ablauf, el.nr, el.signal), 'neu'))
                              order by case el.art when 'ablauf' then 0 when 'schritt' then 1 else 2 end, el.element) from el), '[]'::jsonb),
           'klassen', coalesce((select jsonb_object_agg(x.kategorie, x.n) from (select k.kategorie, count(*)::int n from public.netz_schutz_klassen k group by k.kategorie) x), '{}'::jsonb))
    into r;
  return r;
end;
$$;
revoke all on function public.netz_schutz_einstufung() from public, anon;
grant execute on function public.netz_schutz_einstufung() to authenticated, service_role;

-- L'écriture de la Leitung : versionnée (p_version = version lue, 0 pour un élément neuf ; sinon PT409), tracée
-- (netz_schutz_klassen_verlauf, déclencheur). « frei » = automatique ensuite : exige p_bestaetigt = true (sinon 22023).
create or replace function public.netz_schutz_einstufen(p_art text, p_element text, p_kategorie text, p_version int,
  p_bestaetigt boolean default false, p_grund text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid;
  k public.netz_schutz_klassen;
  v_grund text := coalesce(nullif(btrim(coalesce(p_grund, '')), ''), 'Einstufung durch die Leitung');
  v_ablauf text;
  v_nr int;
begin
  if not (coalesce((select value->>'netz:schutz_erweitert_1202' from public.app_config where key='read_from'),'') = 'an') then
    raise exception 'Die Einstufung ist ausgeschaltet' using errcode = '55000';
  end if;
  v_wer := public.netz_steuerung_leitung();   -- 42501 : pas la Leitung ; 55000 : Steuerung éteinte
  if p_art is null or p_art not in ('ablauf', 'schritt', 'signal')
     or coalesce(p_element, '') !~ '^[A-Za-z0-9_:#./-]{2,160}$'
     or (p_art = 'schritt' and p_element !~ '^[A-Za-z0-9_.-]+#[1-9][0-9]?$')
     or p_kategorie is null or p_kategorie not in ('paie', 'person', 'signatur', 'kunde', 'geld', 'plan', 'unumkehrbar', 'frei')
     or p_version is null or p_version < 0 then
    raise exception 'Einstufung ungültig (art, element, kategorie, version)' using errcode = '22023';
  end if;
  if length(v_grund) not between 3 and 300 then
    raise exception 'Grund ungültig (3–300 Zeichen)' using errcode = '22023';
  end if;
  if p_kategorie = 'frei' and p_bestaetigt is not true then
    raise exception 'Bestätigung fehlt: „frei“ heißt, dieses Element läuft danach automatisch' using errcode = '22023';
  end if;
  select * into k from public.netz_schutz_klassen x where x.art = p_art and x.element = p_element for update;
  if coalesce(k.version, 0) <> p_version then
    raise exception 'Einstufung inzwischen geändert (Version %)', coalesce(k.version, 0) using errcode = 'PT409';
  end if;
  if k.art is null then
    insert into public.netz_schutz_klassen (art, element, kategorie, grund, geaendert_von)
    values (p_art, p_element, p_kategorie, v_grund, v_wer) returning * into k;
  else
    update public.netz_schutz_klassen x set kategorie = p_kategorie, grund = v_grund, geaendert_von = v_wer
     where x.art = p_art and x.element = p_element returning * into k;
  end if;
  if p_art = 'ablauf' then v_ablauf := p_element;
  elsif p_art = 'schritt' then v_ablauf := split_part(p_element, '#', 1); v_nr := split_part(p_element, '#', 2)::int;
  end if;
  return jsonb_build_object('art', k.art, 'element', k.element, 'kategorie', k.kategorie, 'version', k.version,
    'schutz_jetzt', public.netz_motor_schutz(v_ablauf, v_nr, case when p_art = 'signal' then p_element end));
end;
$$;
revoke all on function public.netz_schutz_einstufen(text, text, text, int, boolean, text) from public, anon;
grant execute on function public.netz_schutz_einstufen(text, text, text, int, boolean, text) to authenticated, service_role;
