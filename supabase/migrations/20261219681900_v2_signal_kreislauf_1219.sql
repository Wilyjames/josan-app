-- ============================================================
--  K-R4 (plan 1217, compte 3, 19.12.2026) — LE CYCLE COMPLET D'UN SIGNAL V2 : QUI ET QUAND, PAR ÉTAT
--  (LISTE-RESTE-V2-1218 §E R4 ; concept V2 §12.3 règle 3 : lu, pris en charge, exécuté, vérifié = quatre états distincts).
--  Déjà là (20261218170000 v2_signal_marken + 20261218595400 F39 B2, dates posées par la BASE) : la date de chaque état,
--  mais un seul « geaendert_von » (le dernier geste). Le déclencheur des dates (595400) n'est PAS réécrit : « qui » a son propre déclencheur.
--  Ici : pour CHAQUE état, le compte qui l'a posé (`<état>_von`, auth.uid()) et sa fiche Mitarbeiter (`<état>_ma`,
--  profiles.mitarbeiter_id au moment du geste), posés par la BASE au premier passage de l'état, jamais par le client,
--  jamais réécrits ensuite (vers l'avant, comme les dates). Le client (clé concept:v2_signal_kreislauf_1219) en tire
--  « wer » : vrai nom pour un profil du bureau, « Du » pour soi-même, sinon « eine Person » — jamais un identifiant.
--  Aucune donnée nouvelle de personne n'est copiée (seulement la référence déjà portée par profiles), aucun motif, aucune paie.
--  Droits : ceux de la table (inchangés). Aucune fonction serveur ne lit de clé.
--  Inverse : supabase/rollback/20261219681900_v2_signal_kreislauf_1219_inverse.sql
--  ÉCRITE SEULEMENT — jamais appliquée par la fenêtre K-R4 (liste NACH de vertretung-pglite).
-- ============================================================

alter table public.v2_signal_marken
  add column if not exists gelesen_von           uuid,
  add column if not exists gelesen_ma            text,
  add column if not exists uebernommen_von       uuid,
  add column if not exists uebernommen_ma        text,
  add column if not exists ausgefuehrt_von       uuid,
  add column if not exists ausgefuehrt_ma        text,
  add column if not exists ergebnis_geprueft_von uuid,
  add column if not exists ergebnis_geprueft_ma  text;

-- « qui » par état : un déclencheur À PART. Le déclencheur des dates (v2_signal_marken_vorwaerts, corps de 20261218595400,
-- F39 B2 : la date d'une marque vient de la BASE) n'est PAS touché. Même moment (BEFORE), nom plus loin dans l'ordre
-- alphabétique (trg_v2_signal_marken_wer > trg_v2_signal_marken_vorwaerts) : PostgreSQL l'exécute APRÈS, sur des dates
-- déjà posées par la base.
create or replace function public.v2_signal_marken_wer()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_ma  text := (select p.mitarbeiter_id from public.profiles p where p.id = auth.uid());
begin
  if tg_op = 'UPDATE' then
    new.gelesen_von := old.gelesen_von; new.gelesen_ma := old.gelesen_ma;
    new.uebernommen_von := old.uebernommen_von; new.uebernommen_ma := old.uebernommen_ma;
    new.ausgefuehrt_von := old.ausgefuehrt_von; new.ausgefuehrt_ma := old.ausgefuehrt_ma;
    new.ergebnis_geprueft_von := old.ergebnis_geprueft_von; new.ergebnis_geprueft_ma := old.ergebnis_geprueft_ma;
    if old.gelesen_am is null and new.gelesen_am is not null then new.gelesen_von := v_uid; new.gelesen_ma := v_ma; end if;
    if old.uebernommen_am is null and new.uebernommen_am is not null then new.uebernommen_von := v_uid; new.uebernommen_ma := v_ma; end if;
    if old.ausgefuehrt_am is null and new.ausgefuehrt_am is not null then new.ausgefuehrt_von := v_uid; new.ausgefuehrt_ma := v_ma; end if;
    if old.ergebnis_geprueft_am is null and new.ergebnis_geprueft_am is not null then new.ergebnis_geprueft_von := v_uid; new.ergebnis_geprueft_ma := v_ma; end if;
  else
    new.gelesen_von := null; new.gelesen_ma := null; new.uebernommen_von := null; new.uebernommen_ma := null;
    new.ausgefuehrt_von := null; new.ausgefuehrt_ma := null; new.ergebnis_geprueft_von := null; new.ergebnis_geprueft_ma := null;
    if new.gelesen_am is not null then new.gelesen_von := v_uid; new.gelesen_ma := v_ma; end if;
    if new.uebernommen_am is not null then new.uebernommen_von := v_uid; new.uebernommen_ma := v_ma; end if;
    if new.ausgefuehrt_am is not null then new.ausgefuehrt_von := v_uid; new.ausgefuehrt_ma := v_ma; end if;
    if new.ergebnis_geprueft_am is not null then new.ergebnis_geprueft_von := v_uid; new.ergebnis_geprueft_ma := v_ma; end if;
  end if;
  return new;
end;
$$;
revoke all on function public.v2_signal_marken_wer() from public, anon, authenticated;
drop trigger if exists trg_v2_signal_marken_wer on public.v2_signal_marken;
create trigger trg_v2_signal_marken_wer
  before insert or update on public.v2_signal_marken
  for each row execute function public.v2_signal_marken_wer();

comment on column public.v2_signal_marken.gelesen_von is 'K-R4 : compte qui a posé « gelesen » (base, premier passage ; jamais réécrit).';
