-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · 1 — deux politiques RLS dont la sous-requête
-- comparait la table des destinataires À ELLE-MÊME (capture de nom).
--
-- 20260912160000 écrivait :
--     exists (select 1 from sakra_kanal_empfaenger e where e.nachricht_id = id …)
--     exists (select 1 from ln_anfrage_empfaenger  e where e.anfrage_id = anfrage_id …)
-- Dans la sous-requête, `id` / `anfrage_id` sans qualificatif se résolvent sur
-- la table INTERNE (e.id, e.anfrage_id), pas sur la ligne jugée. Mesuré sur la
-- base reconstruite (pg_policies) :
--   · sakra_kanal_nachrichten : `e.nachricht_id = e.id` n'est jamais vrai, donc
--     « not exists (…) » est TOUJOURS vrai → tout compte rattaché à une fiche
--     Mitarbeiter lit TOUS les messages du canal, y compris ceux adressés
--     nommément à d'autres (et, par sakra_kanal_dateien / _lesungen qui suivent
--     la visibilité du message, leurs pièces et leurs lectures) ;
--   · ln_anfrage_mahnungen : `e.anfrage_id = e.anfrage_id` est TOUJOURS vrai →
--     un Mitarbeiter destinataire d'UNE demande lit les relances de TOUTES.
--
-- Correction : la colonne de la ligne jugée est nommée avec sa table. Rien
-- d'autre ne change (mêmes branches, mêmes droits de bureau, même rôle).
-- Seconde cause, même effet (mesurée au banc l1) : « ce message a-t-il des
-- destinataires nommés ? » se demandait SOUS la RLS de sakra_kanal_empfaenger,
-- où un Mitarbeiter ne voit que ses propres lignes — le message adressé à un
-- autre lui paraissait « sans destinataire », donc pour tout le canal. La
-- question passe par un juge SECURITY DEFINER (motif de la maison :
-- ist_eigene_zuweisung, interne_post_ist_empfaenger) qui ne rend qu'un booléen.
-- Aucun écran ne lit ces deux tables en direct (grep src : aucun `.from` sur
-- sakra_kanal_* ni ln_anfrage_mahnungen) : rien ne se retire à un écran.
-- Le destinataire nommé garde sa lecture (branche ① désormais juste) ; le
-- message SANS destinataire nommé reste lisible par tout le canal (branche ②).
--
-- NON TOUCHÉ, volontairement : ln_anfragen_select porte la même faute
-- (`e.anfrage_id = e.id`), mais dans le sens FERMÉ (le destinataire ne voit
-- pas sa demande). La réparer ÉLARGIT une lecture : décision du propriétaire.
--
-- INTERRUPTEUR (ordre de A, 11.11 : aucun droit retiré sans interrupteur AUS) :
-- read_from.rls_namensfang_fest = 'ein' → la correction ; absent / autre valeur
-- (AUS, défaut) → chaque politique garde, en OU, sa règle d'avant mot pour mot,
-- qui contient la nouvelle : rien ne change avant la bascule par A. La lecture
-- d'app_config (clé read_from, lisible par authenticated) est une sous-requête
-- scalaire : évaluée une fois par requête, pas par ligne.
-- 20261111421000 (S-CHANTIER-01, posée en prod le 11.11) met la MÊME politique
-- sakra_kanal_nachrichten_select derrière read_from["sakra:empfaenger_nur"] = 'an'
-- et ne la remplace pas si celle-ci est déjà là : la politique d'ici honore donc
-- les DEUX interrupteurs (l'un ou l'autre allumé = la correction ; les deux
-- éteints = avant), quel que soit l'ordre de pose.
-- ROLLBACK : bascule AUS (update public.app_config set value = value - 'rls_namensfang_fest' where key = 'read_from').
-- Idempotente (drop policy if exists + create). Aucune donnée touchée.
-- =============================================================================

create or replace function public.sakra_kanal_hat_empfaenger(p_nachricht uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.sakra_kanal_empfaenger e where e.nachricht_id = p_nachricht)
$$;
revoke all on function public.sakra_kanal_hat_empfaenger(uuid) from public, anon;
grant execute on function public.sakra_kanal_hat_empfaenger(uuid) to authenticated, service_role;

drop policy if exists sakra_kanal_nachrichten_select on public.sakra_kanal_nachrichten;
create policy sakra_kanal_nachrichten_select on public.sakra_kanal_nachrichten
  for select to authenticated
  using (
    (select public.authorize('ln.kanal.select'))
    or autor_id = (select auth.uid())
    or exists (select 1 from public.sakra_kanal_empfaenger e
                where e.nachricht_id = sakra_kanal_nachrichten.id
                  and e.mitarbeiter_id = (select public.eigene_mitarbeiter_id()))
    -- un message sans destinataire nommé s'adresse à TOUT le canal : un Sakra
    -- (un compte rattaché à une fiche Mitarbeiter) le lit.
    or (not public.sakra_kanal_hat_empfaenger(sakra_kanal_nachrichten.id)
        and (select public.eigene_mitarbeiter_id()) is not null)
    -- INTERRUPTEUR AUS (read_from.rls_namensfang_fest absent ou <> 'ein', ET
    -- read_from["sakra:empfaenger_nur"] <> 'an', l'interrupteur de 20261111421000
    -- pour cette même politique) : la règle d'AVANT, mot pour mot (20260912160000)
    -- — `id` sans qualificatif se résout, comme avant, sur e.id. Elle contient la
    -- nouvelle : AUS = avant. L'un OU l'autre interrupteur allumé = la correction.
    or ((select coalesce((select c.value ->> 'rls_namensfang_fest' from public.app_config c
                  where c.key = 'read_from'), '') <> 'ein'
            and coalesce((select c.value ->> 'sakra:empfaenger_nur' from public.app_config c
                  where c.key = 'read_from'), '') <> 'an')
        and (exists (select 1 from public.sakra_kanal_empfaenger e
                      where e.nachricht_id = id
                        and e.mitarbeiter_id = (select public.eigene_mitarbeiter_id()))
             or (not exists (select 1 from public.sakra_kanal_empfaenger e where e.nachricht_id = id)
                 and (select public.eigene_mitarbeiter_id()) is not null)))
  );

drop policy if exists ln_anfrage_mahnungen_select on public.ln_anfrage_mahnungen;
create policy ln_anfrage_mahnungen_select on public.ln_anfrage_mahnungen
  for select to authenticated
  using (
    (select public.authorize('ln.select'))
    or exists (select 1 from public.ln_anfrage_empfaenger e
                where e.anfrage_id = ln_anfrage_mahnungen.anfrage_id
                  and e.mitarbeiter_id = (select public.eigene_mitarbeiter_id()))
    -- INTERRUPTEUR AUS : la règle d'AVANT, mot pour mot (`anfrage_id` → e.anfrage_id).
    or ((select coalesce((select c.value ->> 'rls_namensfang_fest' from public.app_config c
                  where c.key = 'read_from'), '') <> 'ein')
        and exists (select 1 from public.ln_anfrage_empfaenger e
                     where e.anfrage_id = anfrage_id
                       and e.mitarbeiter_id = (select public.eigene_mitarbeiter_id())))
  );
