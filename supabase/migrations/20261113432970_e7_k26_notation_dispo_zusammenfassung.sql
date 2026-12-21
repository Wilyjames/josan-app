-- =============================================================================
-- 20261113432970 · train 39 · E7 (audit trains 1–37) — QCM K26.7d du propriétaire
-- (30.10.2026) + K26.7c (cockpit K4), EN UNE migration (A.mig …zslz) : la
-- projection Dispo de state:notation (profils SANS menu Notation) ne porte plus
-- le détail par personne. Reprise de 20261031110700_qcm_k26_7d et de
-- 20261031110500_k4_k26_notation_projektion (jamais posées), SOUS AUS.
-- RETRAIT DE VUE : interrupteur obligatoire (règle du propriétaire).
-- =============================================================================
-- DÉCISION K26.7d, mot pour mot : « Non : leur donner seulement un résumé sans
--   détail par personne (⚠ retrait de vue) ». K26.7c : sans le rapport de la
--   Stellungnahme (`text`) ni la justification de la Schuldfrage.
-- ÉTAT DE LA PROD (point de départ) : 20261029180500_r35_dispo_projektion
--   (spec -> 'dispo' -> 'ohne', 1re règle sans « recht ») retire seulement
--   notenVorschlaege, regelnVerlauf, stellungnahmen.*.antworten,
--   bewertungEreignisse.*.notiz. Lecteur : app_state_eigen_lesen (Dispo sans
--   notation.daten_lesen) par app_state_eigen_spec_fuer.
-- PORTE AN : dix chemins de plus dans cette même règle « ohne » —
--   bewertungEreignisse.*.{mitarbeiterId, maId, maName, quelle, delta,
--   refTabelle, refId, erstelltVon} (K26.7d) ; stellungnahmen.*.text et
--   stellungnahmen.*.schuldfrage.*.begruendung (K26.7c). Reste du résumé : le
--   nombre d'événements, leur id et leur date (createdAt).
--   Coût nommé par le propriétaire : sans menu Notation, le Kandidatenvergleich
--   du Wochenplan ne trouve plus d'événements par personne (« 0/N », non mesuré).
-- AUS (standard, clé absente) : retire EXACTEMENT les chemins que la porte AN a
--   ajoutés (table e7_432970_zusatz) ; un chemin déjà présent avant reste.
-- v3 SANS DELETE (décision M4 13:20Z, « une migration neuve n'AJOUTE aucun DELETE ») : le retour AUS ne
--   supprime plus les lignes de e7_432970_zusatz ; il les MARQUE (aufgehoben_am = now(), aufgehoben_von =
--   auth.uid(), journal log_event « e7.notation_dispo.aufgehoben »). Seules les lignes « aufgehoben_am is null »
--   comptent ; un nouvel AN ajoute une ligne neuve (index unique sur pfad parmi les lignes ouvertes).
-- INTERRUPTEUR : app_config.read_from["notation:dispo_zusammenfassung"] = "an".
--   Le déclencheur trg_95_e7_notation_dispo_schalter (AFTER sur app_config,
--   key = 'read_from') n'agit que si CET interrupteur change d'état.
--   Fiche : docs/schalter/notation-dispo-zusammenfassung.md.
-- NON REPRIS : le texte de rechte_katalog « notation.daten_lesen » (K26.7d) :
--   texte d'écran, il suit à la bascule par l'app (pas par SQL).
-- Fonctions et table NEUVES ; REVOKE public, anon, authenticated.
-- Banc : src/__tests__/e7-1113/k26-notation-dispo-pglite.test.js.
-- ROLLBACK :
--   update public.app_config set value = value - 'notation:dispo_zusammenfassung' where key = 'read_from';  -- retire les chemins
--   drop trigger if exists trg_95_e7_notation_dispo_schalter on public.app_config;
--   drop function if exists public.e7_notation_dispo_schalter_folgen();
--   drop function if exists public.e7_notation_dispo_schalten(boolean);
--   drop table if exists public.e7_432970_zusatz;
-- =============================================================================

create table if not exists public.e7_432970_zusatz (
  id             bigint generated always as identity primary key,
  pfad           jsonb not null,
  gesetzt_am     timestamptz not null default now(),
  aufgehoben_am  timestamptz,
  aufgehoben_von uuid
);
create unique index if not exists e7_432970_zusatz_offen on public.e7_432970_zusatz (pfad) where aufgehoben_am is null;
alter table public.e7_432970_zusatz enable row level security;
revoke all on table public.e7_432970_zusatz from public, anon, authenticated;
comment on table public.e7_432970_zusatz is
  'E7 432970 : les chemins que la porte AN de notation:dispo_zusammenfassung a AJOUTÉS à app_state_eigen_spec(state:notation).dispo.ohne ; AUS retire exactement ceux-là.';
-- v2 (A.mig …0km4 a) : la table neuve a sa classe (wache1 ① : aucune table créée après la photographie sans classe).
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('e7_432970_zusatz', 'system',
        'E7 432970 (13.11.2026) : chemins ajoutés par la porte AN de notation:dispo_zusammenfassung, pour que AUS retire exactement ceux-là ; fermée (RLS, REVOKE), lue et écrite seulement par e7_notation_dispo_schalten.',
        null)
on conflict (tabelle) do nothing;

create or replace function public.e7_notation_dispo_schalten(p_an boolean)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $fn$
declare
  v_neu  constant jsonb := '[["bewertungEreignisse", "*", "mitarbeiterId"],
                             ["bewertungEreignisse", "*", "maId"],
                             ["bewertungEreignisse", "*", "maName"],
                             ["bewertungEreignisse", "*", "quelle"],
                             ["bewertungEreignisse", "*", "delta"],
                             ["bewertungEreignisse", "*", "refTabelle"],
                             ["bewertungEreignisse", "*", "refId"],
                             ["bewertungEreignisse", "*", "erstelltVon"],
                             ["stellungnahmen", "*", "text"],
                             ["stellungnahmen", "*", "schuldfrage", "*", "begruendung"]]';
  v_ohne jsonb;
  v_i    int;
  v_n    int;
  p      jsonb;
begin
  if to_regclass('public.app_state_eigen_spec') is null then return; end if;
  select spec #> '{dispo,ohne}' into v_ohne from public.app_state_eigen_spec where grundschluessel = 'state:notation';
  if jsonb_typeof(v_ohne) is distinct from 'array' then return; end if;   -- pas de projection Dispo : rien à faire
  -- la règle « ohne » simple (sans recht, sans entfernen, sans felder_ohne), comme 20261031110500
  select (t.n - 1)::int into v_i
    from jsonb_array_elements(v_ohne) with ordinality as t(r, n)
   where jsonb_typeof(t.r) = 'object' and not (t.r ? 'recht') and jsonb_typeof(t.r -> 'pfade') = 'array'
     and not (t.r ? 'entfernen') and not (t.r ? 'felder_ohne')
   order by t.n limit 1;
  if p_an then
    if v_i is null then
      v_ohne := v_ohne || jsonb_build_array(jsonb_build_object('pfade', '[]'::jsonb));
      v_i := jsonb_array_length(v_ohne) - 1;
    end if;
    for p in select x from jsonb_array_elements(v_neu) x loop
      if not exists (select 1 from jsonb_array_elements(v_ohne -> v_i -> 'pfade') y where y = p) then
        v_ohne := jsonb_set(v_ohne, array[v_i::text, 'pfade'], (v_ohne -> v_i -> 'pfade') || jsonb_build_array(p));
        insert into public.e7_432970_zusatz (pfad) values (p) on conflict (pfad) where aufgehoben_am is null do nothing;
      end if;
    end loop;
  else
    if v_i is not null then
      v_ohne := jsonb_set(v_ohne, array[v_i::text, 'pfade'], coalesce((
        select jsonb_agg(y order by n) from jsonb_array_elements(v_ohne -> v_i -> 'pfade') with ordinality as u(y, n)
         where not exists (select 1 from public.e7_432970_zusatz z where z.pfad = u.y and z.aufgehoben_am is null)), '[]'::jsonb));
    end if;
    -- v3 : marquer, jamais supprimer
    update public.e7_432970_zusatz set aufgehoben_am = now(), aufgehoben_von = auth.uid() where aufgehoben_am is null;
    get diagnostics v_n = row_count;
    if v_n > 0 then
      perform public.log_event('e7.notation_dispo.aufgehoben', 'e7_432970_zusatz', null,
        jsonb_build_object('chemins', v_n, 'von', auth.uid()));
    end if;
  end if;
  update public.app_state_eigen_spec
     set spec = jsonb_set(spec, '{dispo,ohne}', v_ohne)
   where grundschluessel = 'state:notation'
     and (spec #> '{dispo,ohne}') is distinct from v_ohne;
end $fn$;
revoke all on function public.e7_notation_dispo_schalten(boolean) from public, anon, authenticated;

create or replace function public.e7_notation_dispo_schalter_folgen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $fn$
declare
  v_neu boolean := coalesce(new.value ->> 'notation:dispo_zusammenfassung', '') = 'an';
begin
  if tg_op = 'UPDATE' and (coalesce(old.value ->> 'notation:dispo_zusammenfassung', '') = 'an') = v_neu then
    return null;
  end if;
  if tg_op = 'INSERT' and not v_neu then
    return null;
  end if;
  perform public.e7_notation_dispo_schalten(v_neu);
  return null;
end $fn$;
revoke all on function public.e7_notation_dispo_schalter_folgen() from public, anon, authenticated;

drop trigger if exists trg_95_e7_notation_dispo_schalter on public.app_config;
create trigger trg_95_e7_notation_dispo_schalter after insert or update on public.app_config
  for each row
  when (new.key = 'read_from')
  execute function public.e7_notation_dispo_schalter_folgen();

-- À la pose : l'état courant de l'interrupteur, appliqué une fois (AUS : rien ne bouge).
do $e7k26$
begin
  if coalesce((select c.value ->> 'notation:dispo_zusammenfassung' from public.app_config c
                where c.key = 'read_from'), '') = 'an' then
    perform public.e7_notation_dispo_schalten(true);
  end if;
end $e7k26$;
