-- ============================================================
--  V2-RACCORD R4 (plan 1217, 18.12.2026) — LES QUATRE MARQUES D'UN SIGNAL V2 (concept V2 §12.3 règle 3 :
--  « L'accusé de lecture, la prise en charge, l'action exécutée et le résultat vérifié sont quatre états distincts »).
--  Le moteur (src/modules/v2/propagation/benachrichtigung.js `signaleBilden`) lit déjà ces marques par
--  « dossierId|profil » ; personne ne les gardait. Un signal V2 s'adresse à un PROFIL, jamais à une personne :
--  la marque est celle du profil (qui l'a posée et quand : gardé).
--  Droits (règle 4e, aucun rôle nommé) : lire et poser une marque seulement si le compte a la vue « plan »
--  (hat_recht('ansicht.plan')) ET porte le profil marqué (rolle_aus_drole(profil) ∈ rollen_von(auth.uid()),
--  Vertretung comprise). Aucune suppression. Une marque ne recule jamais (déclencheur) : poser « ausgeführt »
--  n'efface pas « gelesen » ; une date déjà posée reste.
--  Aucune donnée de personne, aucun motif, aucune paie : un identifiant de dossier (dossier:schicht:schicht|<Schicht>)
--  et un profil. Aucune fonction serveur ne lit de clé : c'est le client qui, sous sa clé de la V2 (fiche
--  docs/schalter/concept-v2-signal-zustaende-1218.md), lit et écrit ; clé AUS : la table n'est ni lue ni écrite.
--  Inverse : supabase/rollback/20261218170000_v2_signal_marken_inverse.sql
-- ============================================================

create table if not exists public.v2_signal_marken (
  dossier_id           text        not null check (length(dossier_id) between 1 and 300),
  profil               text        not null check (length(profil) between 1 and 40),
  gelesen_am           timestamptz,
  uebernommen_am       timestamptz,
  ausgefuehrt_am       timestamptz,
  ergebnis_geprueft_am timestamptz,
  version              int         not null default 0 check (version >= 0),
  geaendert_von        uuid,   -- posé par le déclencheur (auth.uid()), jamais par le client
  geaendert_am         timestamptz not null default pg_catalog.now(),
  primary key (dossier_id, profil)
);
comment on table public.v2_signal_marken is
  'V2-RACCORD R4 : les quatre marques (gelesen, übernommen, ausgeführt, Ergebnis geprüft) d''un signal V2, par dossier et par profil. Concept V2 12.3.';

-- le profil marqué est-il porté par le compte courant (Vertretung comprise) ?
create or replace function public.v2_signal_profil_meins(p_profil text)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select coalesce(public.rolle_aus_drole('', p_profil)::text = any (coalesce(public.rollen_von(auth.uid()), '{}')), false);
$$;
revoke all on function public.v2_signal_profil_meins(text) from public, anon;
grant execute on function public.v2_signal_profil_meins(text) to authenticated, service_role;

-- une marque ne recule jamais ; qui et quand : posés par la base
create or replace function public.v2_signal_marken_vorwaerts()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if tg_op = 'UPDATE' then
    new.gelesen_am           := coalesce(old.gelesen_am, new.gelesen_am);
    new.uebernommen_am       := coalesce(old.uebernommen_am, new.uebernommen_am);
    new.ausgefuehrt_am       := coalesce(old.ausgefuehrt_am, new.ausgefuehrt_am);
    new.ergebnis_geprueft_am := coalesce(old.ergebnis_geprueft_am, new.ergebnis_geprueft_am);
    new.version              := greatest(old.version, new.version);
  end if;
  new.geaendert_von := auth.uid();
  new.geaendert_am  := pg_catalog.now();
  return new;
end;
$$;
revoke all on function public.v2_signal_marken_vorwaerts() from public, anon, authenticated;
drop trigger if exists trg_v2_signal_marken_vorwaerts on public.v2_signal_marken;
create trigger trg_v2_signal_marken_vorwaerts
  before insert or update on public.v2_signal_marken
  for each row execute function public.v2_signal_marken_vorwaerts();

alter table public.v2_signal_marken enable row level security;
revoke all on table public.v2_signal_marken from public, anon;
grant select, insert, update on table public.v2_signal_marken to authenticated;
grant all on table public.v2_signal_marken to service_role;

drop policy if exists v2_signal_marken_lesen on public.v2_signal_marken;
create policy v2_signal_marken_lesen on public.v2_signal_marken
  for select to authenticated
  using (public.hat_recht('ansicht.plan') and public.v2_signal_profil_meins(profil));

drop policy if exists v2_signal_marken_setzen on public.v2_signal_marken;
create policy v2_signal_marken_setzen on public.v2_signal_marken
  for insert to authenticated
  with check (public.hat_recht('ansicht.plan') and public.v2_signal_profil_meins(profil));

drop policy if exists v2_signal_marken_aendern on public.v2_signal_marken;
create policy v2_signal_marken_aendern on public.v2_signal_marken
  for update to authenticated
  using (public.hat_recht('ansicht.plan') and public.v2_signal_profil_meins(profil))
  with check (public.hat_recht('ansicht.plan') and public.v2_signal_profil_meins(profil));
