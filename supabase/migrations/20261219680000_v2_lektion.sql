-- ============================================================
--  K-R9 (compte 3, 19.12.2026) — LES LEÇONS D'ENGAGEMENTS VÉRIFIÉS (concept V2 §15.2, §15.3 ; LISTE-RESTE-V2-1218 R9).
--  ÉCRITE SEULEMENT, JAMAIS APPLIQUÉE par ce lot (pose décidée par COORD2). Moteur : src/modules/v2/gedaechtnis/lernen1219.js.
--  Une ligne = la leçon d'un engagement VÉRIFIÉ : le type de cas et ses conditions comparables, la prévision, le résultat
--  (erfuellt / nicht_erfuellt), l'écart en Std. s'il est mesuré, la source. Aucune personne, aucun nom, aucun montant,
--  aucun motif : un identifiant d'engagement et des libellés de source.
--  Le Chef (profil chefin ou master, Vertretung comprise) accepte ou rejette ; une décision ne se reprend pas. Rien n'est
--  exécuté : aucune fonction, aucun déclencheur n'agit sur une autre table.
--  Clé serveur concept:v2_lernen_1219 (app_config.read_from) : AUS (défaut) → aucune écriture possible (lecture vide).
--  Droits (aucun rôle nommé dans les règles de lecture) : lire et noter avec la vue « plan » (hat_recht('ansicht.plan')) ;
--  décider : chefin ou master. Aucune suppression. Qui et quand : posés par la base.
--  Inverse : supabase/rollback/20261219680000_v2_lektion_inverse.sql
-- ============================================================

create or replace function public.v2_lernen_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'concept:v2_lernen_1219' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_lernen_an() from public, anon;
grant execute on function public.v2_lernen_an() to authenticated, service_role;

create table if not exists public.v2_lektion (
  id              uuid        primary key default gen_random_uuid(),
  engagement_id   text        not null check (length(engagement_id) between 1 and 300),
  vorfall         text        not null check (vorfall ~ '^[a-z0-9_]{1,80}$'),
  vorfall_text    text        check (vorfall_text is null or length(vorfall_text) between 1 and 200),
  bedingungen     jsonb       not null default '{}'::jsonb check (jsonb_typeof(bedingungen) = 'object'),
  ergebnis        text        not null check (ergebnis in ('erfuellt', 'nicht_erfuellt')),
  prognose        jsonb       not null check (jsonb_typeof(prognose) = 'object' and length(coalesce(prognose ->> 'text', '')) between 1 and 300),
  abweichung_std  numeric(8, 1),
  quelle          jsonb       not null check (jsonb_typeof(quelle) = 'object' and length(coalesce(quelle ->> 'art', '')) between 1 and 120),
  am              date        not null,
  entscheidung    text        not null default 'offen' check (entscheidung in ('offen', 'angenommen', 'abgelehnt')),
  erfasst_von     uuid,
  erfasst_am      timestamptz not null default pg_catalog.now(),
  entschieden_von uuid,
  entschieden_am  timestamptz,
  unique (engagement_id, vorfall)
);
comment on table public.v2_lektion is
  'K-R9 : la leçon d''un engagement vérifié (prévision, résultat, écart, source) ; proposée dans un cas semblable, acceptée ou rejetée par le Chef ; jamais exécutée. Concept V2 15.2.';

-- le compte courant porte-t-il chefin ou master (Vertretung comprise) ?
create or replace function public.v2_lektion_entscheider()
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(public.rolle_aus_drole('', 'chefin')::text = any (coalesce(public.rollen_von(auth.uid()), '{}'))
               or public.rolle_aus_drole('', 'master')::text = any (coalesce(public.rollen_von(auth.uid()), '{}')), false);
$$;
revoke all on function public.v2_lektion_entscheider() from public, anon;
grant execute on function public.v2_lektion_entscheider() to authenticated, service_role;

-- à l'insertion : « offen », qui et quand par la base ; à la mise à jour : seule la décision change, une fois.
create or replace function public.v2_lektion_garde()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if tg_op = 'INSERT' then
    new.entscheidung := 'offen'; new.entschieden_von := null; new.entschieden_am := null;
    new.erfasst_von := auth.uid(); new.erfasst_am := pg_catalog.now();
    return new;
  end if;
  if (new.engagement_id, new.vorfall, new.vorfall_text, new.bedingungen, new.ergebnis, new.prognose, new.abweichung_std, new.quelle, new.am,
      new.erfasst_von, new.erfasst_am, new.id)
     is distinct from
     (old.engagement_id, old.vorfall, old.vorfall_text, old.bedingungen, old.ergebnis, old.prognose, old.abweichung_std, old.quelle, old.am,
      old.erfasst_von, old.erfasst_am, old.id) then
    raise exception 'Eine Lektion wird nicht geändert, nur entschieden' using errcode = '42501';
  end if;
  if old.entscheidung <> 'offen' or new.entscheidung not in ('angenommen', 'abgelehnt') then
    raise exception 'Schon entschieden oder Antwort nicht gelesen' using errcode = '22023';
  end if;
  new.entschieden_von := auth.uid(); new.entschieden_am := pg_catalog.now();
  return new;
end;
$$;
revoke all on function public.v2_lektion_garde() from public, anon, authenticated;
drop trigger if exists trg_v2_lektion_garde on public.v2_lektion;
create trigger trg_v2_lektion_garde before insert or update on public.v2_lektion
  for each row execute function public.v2_lektion_garde();

alter table public.v2_lektion enable row level security;
revoke all on table public.v2_lektion from public, anon, authenticated;
grant select, insert, update (entscheidung) on table public.v2_lektion to authenticated;
grant all on table public.v2_lektion to service_role;

drop policy if exists v2_lektion_lesen on public.v2_lektion;
create policy v2_lektion_lesen on public.v2_lektion for select to authenticated
  using (public.v2_lernen_an() and public.hat_recht('ansicht.plan'));

drop policy if exists v2_lektion_notieren on public.v2_lektion;
create policy v2_lektion_notieren on public.v2_lektion for insert to authenticated
  with check (public.v2_lernen_an() and public.hat_recht('ansicht.plan'));

drop policy if exists v2_lektion_entscheiden on public.v2_lektion;
create policy v2_lektion_entscheiden on public.v2_lektion for update to authenticated
  using (public.v2_lernen_an() and public.hat_recht('ansicht.plan') and public.v2_lektion_entscheider())
  with check (public.v2_lernen_an() and public.v2_lektion_entscheider());
