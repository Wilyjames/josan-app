-- =============================================================================
-- M2.s-komm · S-KOMM-13 à S-KOMM-16 (11.11.2026) — tables du chat (nachrichten,
-- konversation_teilnehmer, interne_post_empfaenger). Les trois gardes sont
-- DERRIÈRE UN INTERRUPTEUR AUS (« chat:tabellen_schutz ») : rien ne change tant
-- qu'il n'est pas basculé. Le compteur (S-KOMM-16) est corrigé sans interrupteur.
-- =============================================================================
-- S-KOMM-13 · policy nachrichten_update (20260718500000_p6_chat_schicht.sql:415)
--  = « tout participant », toutes colonnes : un participant réécrit le TEXTE du
--  message d'un AUTRE, change son auteur (autor_id, von_name), le retire — et le
--  fait encore dans un fil ARCHIVÉ (le verrou « nur Lesezugriff » ne garde que
--  l'INSERT, :271).
--  Garde (trigger BEFORE UPDATE, interrupteur AN, session avec jwt_rolle) :
--   · identité immuable pour tous : konversation_id, autor_id, created_at,
--     von_name, von_rolle, von_ma_id, sende_schluessel, source_id ;
--   · qui n'est pas l'auteur (autor_id ≠ auth.uid()) ne change que `gepinnt` ;
--   · fil archivé : aucune modification.
--  Le client ne corrige / ne retire que SES messages (chat/repository.js
--  darfBearbeiten) : aucun geste d'écran n'est retiré.
-- S-KOMM-14 · policy konversation_teilnehmer_lesung (:392) : UPDATE de sa ligne,
--  toutes colonnes → en changeant konversation_id (update sans filtre de colonne)
--  un participant s'INVITE dans un autre fil et le lit.
--  Garde : seul letzte_lesung_am change (ce que le client écrit).
-- S-KOMM-15 · policy interne_post_empfaenger_lesung
--  (20260912200000_chat_notif_dateien_je_zeile.sql:729) : même faute avec post_id
--  → lecture d'un courrier interne adressé à un autre.
--  Garde : seuls gelesen et gelesen_am changent.
-- S-KOMM-16 · chat_ungelesen_tabellen (20261030391000:33) : « n.autor_id <>
--  auth.uid() » écarte les messages dont l'auteur est NULL (compte supprimé,
--  FK on delete set null) : ils ne comptent jamais comme non lus. Corrigé en
--  « is distinct from » (un compteur plus juste ; aucun droit en jeu).
-- POURQUOI UN INTERRUPTEUR (13–15) : la policy laisse aujourd'hui ces écritures.
--  Fiche : docs/schalter/chat-tabellen-schutz.md.
-- DROITS : policies et grants inchangés. Aucune donnée écrite par la migration.
-- DÉPEND de 20261111423030 (public.komm_schalter_an).
-- ROLLBACK :
--   drop trigger if exists trg_05_nachricht_aenderung_schutz on public.nachrichten;
--   drop trigger if exists trg_05_teilnehmer_aenderung_schutz on public.konversation_teilnehmer;
--   drop trigger if exists trg_05_post_empfaenger_aenderung_schutz on public.interne_post_empfaenger;
--   drop function if exists public.nachricht_aenderung_schutz(), public.teilnehmer_aenderung_schutz(), public.post_empfaenger_aenderung_schutz();
--   chat_ungelesen_tabellen : rejouer 20261030391000.
-- Banc : src/__tests__/m2-s-komm/lot3-chat-tabellen-pglite.test.js
-- =============================================================================

create or replace function public.nachricht_aenderung_schutz()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.jwt_rolle() is null or not public.komm_schalter_an('chat:tabellen_schutz') then
    return new;
  end if;
  if new.id                 is distinct from old.id
     or new.konversation_id is distinct from old.konversation_id
     or new.autor_id        is distinct from old.autor_id
     or new.created_at      is distinct from old.created_at
     or new.von_name        is distinct from old.von_name
     or new.von_rolle       is distinct from old.von_rolle
     or new.von_ma_id       is distinct from old.von_ma_id
     or new.sende_schluessel is distinct from old.sende_schluessel
     or new.source_id       is distinct from old.source_id then
    raise exception 'Identität einer Nachricht ist unveränderlich' using errcode = '42501';
  end if;
  if exists (select 1 from public.konversationen k where k.id = old.konversation_id and k.status::text = 'archiviert') then
    raise exception 'Archivierter Chat — nur Lesezugriff' using errcode = '42501';
  end if;
  if old.autor_id is distinct from auth.uid()
     and (to_jsonb(new) - 'gepinnt' - 'updated_at') is distinct from (to_jsonb(old) - 'gepinnt' - 'updated_at') then
    raise exception 'Nur die eigene Nachricht darf geändert werden' using errcode = '42501';
  end if;
  return new;
end $$;
revoke all on function public.nachricht_aenderung_schutz() from public, anon, authenticated;
drop trigger if exists trg_05_nachricht_aenderung_schutz on public.nachrichten;
create trigger trg_05_nachricht_aenderung_schutz before update on public.nachrichten
  for each row execute function public.nachricht_aenderung_schutz();

create or replace function public.teilnehmer_aenderung_schutz()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.jwt_rolle() is null or not public.komm_schalter_an('chat:tabellen_schutz') then
    return new;
  end if;
  if (to_jsonb(new) - 'letzte_lesung_am') is distinct from (to_jsonb(old) - 'letzte_lesung_am') then
    raise exception 'Nur der eigene Lesestand darf geändert werden' using errcode = '42501';
  end if;
  return new;
end $$;
revoke all on function public.teilnehmer_aenderung_schutz() from public, anon, authenticated;
drop trigger if exists trg_05_teilnehmer_aenderung_schutz on public.konversation_teilnehmer;
create trigger trg_05_teilnehmer_aenderung_schutz before update on public.konversation_teilnehmer
  for each row execute function public.teilnehmer_aenderung_schutz();

create or replace function public.post_empfaenger_aenderung_schutz()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.jwt_rolle() is null or not public.komm_schalter_an('chat:tabellen_schutz') then
    return new;
  end if;
  if (to_jsonb(new) - 'gelesen' - 'gelesen_am') is distinct from (to_jsonb(old) - 'gelesen' - 'gelesen_am') then
    raise exception 'Nur die eigene Lesebestätigung darf geändert werden' using errcode = '42501';
  end if;
  return new;
end $$;
revoke all on function public.post_empfaenger_aenderung_schutz() from public, anon, authenticated;
drop trigger if exists trg_05_post_empfaenger_aenderung_schutz on public.interne_post_empfaenger;
create trigger trg_05_post_empfaenger_aenderung_schutz before update on public.interne_post_empfaenger
  for each row execute function public.post_empfaenger_aenderung_schutz();

-- S-KOMM-16 : le compteur de non-lus compte aussi les messages sans auteur.
create or replace function public.chat_ungelesen_tabellen(p_konv uuid[])
returns table(konversation_id uuid, ungelesen integer)
language sql
stable
set search_path = public, pg_temp
as $$
  with ids as (
    select distinct k as id
      from unnest(case when coalesce(cardinality(p_konv), 0) <= 200 then p_konv else '{}'::uuid[] end) as k
     where k is not null
  )
  select ids.id,
         (select count(*)::int
            from public.nachrichten n
           where n.konversation_id = ids.id
             and n.autor_id is distinct from auth.uid()
             and (t.letzte_lesung_am is null or n.created_at > t.letzte_lesung_am))
    from ids
    left join public.konversation_teilnehmer t
      on t.konversation_id = ids.id and t.profil_id = auth.uid()
$$;
