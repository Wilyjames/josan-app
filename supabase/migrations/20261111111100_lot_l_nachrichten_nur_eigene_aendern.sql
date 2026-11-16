-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · 2 — Schicht-Chat : on ne réécrit pas la parole
-- d'autrui par la porte REST.
--
-- La politique nachrichten_update (20260718500000) ouvre l'UPDATE à tout
-- PARTICIPANT du fil, sur toutes les colonnes, et le trigger nachricht_basis ne
-- tourne qu'à l'INSERT. Mesuré (banc l2) : un participant change le texte du
-- message d'un autre, s'en attribue l'auteur, ou écrit dans un fil archivé.
-- L'écran, lui, ne l'a jamais permis (src/modules/chat/logic.js darfBearbeiten :
-- « il est À MOI », fil non archivé) — la règle n'existait qu'à l'écran.
--
-- Correction : un trigger BEFORE UPDATE qui ne juge QUE l'écriture directe du
-- client (current_user = 'authenticated' : dans une fonction SECURITY DEFINER
-- ou sous service_role, current_user est le propriétaire → rien ne change pour
-- les fonctions du serveur, les reprises, konto_loeschen…) :
--   ① la ligne est celle de l'appelant (autor_id = auth.uid(), posé par le
--      serveur à l'envoi) ;
--   ② l'identité du message ne bouge pas (fil, auteur, expéditeur, date, clefs) ;
--   ③ le fil n'est pas archivé (même phrase que nachricht_basis).
-- Les deux écritures de l'écran (corriger : text, bearbeitet_am, bearbeitet_von ;
-- retirer : text, datei_id, datei_name, zurueckgezogen*) passent telles quelles.
-- La fenêtre de 30 minutes reste une règle d'écran (inchangée).
--
-- NOM (11.11, fusion du train 32a) : la fonction s'appelle lot_l_nachricht_aenderung_schutz — et
-- NON nachricht_aenderung_schutz, que 20261111423210 (M2.s-komm, S-KOMM-13, même faute, derrière
-- « chat:tabellen_schutz ») définit pour son déclencheur trg_05. Deux noms : aucune des deux
-- migrations n'écrase le corps de l'autre, quel que soit l'ordre de pose ; chaque garde suit son
-- propre interrupteur (AUS = rien n'est jugé).
-- INTERRUPTEUR (ordre de A, 11.11 : aucun droit retiré sans interrupteur AUS) :
-- read_from.nachrichten_nur_eigene = 'ein' → ①②③ jugés ; absent / autre valeur
-- (AUS, défaut) → le déclencheur rend la ligne sans rien juger (comme avant).
-- La clé read_from d'app_config est lisible par authenticated (fonction INVOKER).
-- ROLLBACK : bascule AUS (update public.app_config set value = value - 'nachrichten_nur_eigene' where key = 'read_from').
-- Idempotente. Aucune donnée touchée. Pas de droit retiré à un geste de l'écran.
-- =============================================================================

create or replace function public.lot_l_nachricht_aenderung_schutz()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_claims text;
  v_uid    text;
begin
  -- Seule l'écriture DIRECTE du client est jugée ici.
  if current_user <> 'authenticated' then
    return new;
  end if;
  -- INTERRUPTEUR AUS (read_from.nachrichten_nur_eigene absent ou <> 'ein') :
  -- rien n'est jugé, l'UPDATE passe comme avant.
  if coalesce((select c.value ->> 'nachrichten_nur_eigene' from public.app_config c
                where c.key = 'read_from'), '') <> 'ein' then
    return new;
  end if;
  -- L'identité du JWT, lue comme auth.uid() la lit, sans dépendre du schéma
  -- auth (cette fonction tourne avec les droits de l'appelant).
  v_claims := nullif(current_setting('request.jwt.claims', true), '');
  v_uid := coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
                    case when v_claims is not null then v_claims::jsonb ->> 'sub' end);
  if v_uid is null or old.autor_id is null or old.autor_id::text <> v_uid then
    raise exception 'Nachricht gehört nicht zum eigenen Konto' using errcode = '42501';
  end if;
  if new.id                 is distinct from old.id
     or new.konversation_id is distinct from old.konversation_id
     or new.autor_id        is distinct from old.autor_id
     or new.von_ma_id       is distinct from old.von_ma_id
     or new.von_name        is distinct from old.von_name
     or new.von_rolle       is distinct from old.von_rolle
     or new.created_at      is distinct from old.created_at
     or new.sende_schluessel is distinct from old.sende_schluessel
     or new.source_id       is distinct from old.source_id then
    raise exception 'Identität einer Nachricht ist unveränderlich' using errcode = '42501';
  end if;
  if exists (select 1 from public.konversationen k
              where k.id = old.konversation_id and k.status = 'archiviert') then
    raise exception 'Konversation archiviert — nur Lesezugriff' using errcode = '42501';
  end if;
  return new;
end $$;

revoke all on function public.lot_l_nachricht_aenderung_schutz() from public, anon, authenticated;

drop trigger if exists trg_03_aenderung_schutz on public.nachrichten;
create trigger trg_03_aenderung_schutz before update on public.nachrichten
  for each row execute function public.lot_l_nachricht_aenderung_schutz();
