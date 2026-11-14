-- =============================================================================
-- 20261113433745 · P3 P101 partie 1 (A.mig, 14.11.2026, train 42) — « Alle Mitarbeiter » : la DIRECTION
-- retire un message abusif. Retrait = MASQUAGE MARQUÉ (état + auteur + heure, au journal), JAMAIS un DELETE.
-- SOUS AUS. Décidé par M4 (12:12Z). Partie client : RAPPELS.
-- =============================================================================
-- CONSTAT : le fil « Alle Mitarbeiter » (public.team_alle_nachrichten, 202200) n'a qu'une modération :
--   team_alle_zurueckziehen(id), l'auteur retire SON message (zurueckgezogen_am = now()). Personne d'autre
--   ne peut retirer un message, même abusif.
--   Tous les lecteurs savent déjà masquer un message retiré : team_alle_lesen et team_alle_lesen_seite rendent
--   text = null, frist = null, « zurueckgezogen »: true ; team_alle_zitate rend une citation sans texte,
--   « zurueckgezogen »: true ; team_alle_zitat_senden refuse de citer un message retiré.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée réécrite ; aucun DELETE ; aucun lecteur greffé) :
--   ⓐ deux colonnes sur public.team_alle_nachrichten, nulles pour toutes les lignes existantes :
--       entfernt_von uuid (→ profiles, on delete set null) : QUI de la direction a retiré ;
--       entfernt_am  timestamptz                           : QUAND.
--     Une ligne retirée par la direction a donc : zurueckgezogen_am (masque), entfernt_von, entfernt_am.
--     Une ligne retirée par son auteur garde entfernt_von/entfernt_am nuls (comme aujourd'hui).
--   ⓑ public.team_alle_entfernen(p_id text, p_grund text default null) returns boolean — fonction NEUVE.
--       • interrupteur AUS → 42501 « ausgeschaltet » (rien n'est lu ni écrit d'autre) ;
--       • appelant sans session, ou sans rôle administrator / geschaeftsfuehrung (public.aktuelle_rollen())
--         → 42501 ;
--       • p_grund : facultatif, 1-500 signes après btrim, sinon 22023 ; il va AU JOURNAL seulement ;
--       • UPDATE de la seule ligne p_id, si elle n'est pas déjà retirée par la direction :
--           zurueckgezogen_am = coalesce(zurueckgezogen_am, now()), entfernt_von = auth.uid(), entfernt_am = now() ;
--         le texte reste en base (preuve), il n'est plus rendu à personne par les lecteurs existants ;
--       • journal : public.log_event('team.alle.entfernt', 'team_alle_nachrichten', null,
--           { id, autor (uuid de l'auteur), entfernt_von, grund, schon_zurueckgezogen }) — event_log garde
--           aussi akteur et l'heure ;
--       • rend true si la ligne vient d'être marquée ; false si id inconnue ou déjà retirée par la direction
--         (rejouable, pas de second journal).
--     REVOKE EXECUTE FROM public, anon ; GRANT authenticated, service_role.
-- DROIT : rôles administrator et geschaeftsfuehrung (la « direction »), sans droit nouveau au catalogue.
--   À CONFIRMER par a2-droits (quatre yeux, via CTRL) : si un droit du catalogue est voulu à la place, il se
--   pose dans une migration à part, avec son interrupteur.
-- INTERRUPTEUR : app_config.read_from["chat:alle_entfernen_leitung"] = "an". Clé absente (aujourd'hui) : la
--   fonction refuse ; les deux colonnes restent nulles ; aucun lecteur ne change.
-- ALLUMAGE : après le client RAPPELS (bouton réservé à la direction), staging d'abord.
-- ROLLBACK : immédiat : update public.app_config set value = value - 'chat:alle_entfernen_leitung' where key = 'read_from';
--   complet : drop function if exists public.team_alle_entfernen(text, text);
--   (les colonnes restent : elles portent la trace des retraits faits ; ne PAS les supprimer.)
-- BANC : src/__tests__/t42-sql/p101-alle-entfernen-leitung-pglite.test.js.
-- =============================================================================

-- ⓐ colonnes de marque --------------------------------------------------------
alter table public.team_alle_nachrichten
  add column if not exists entfernt_von uuid references public.profiles (id) on delete set null,
  add column if not exists entfernt_am timestamptz;

-- ⓑ retrait par la direction --------------------------------------------------
create or replace function public.team_alle_entfernen(p_id text, p_grund text default null)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  ich      uuid := auth.uid();
  v_grund  text := nullif(btrim(coalesce(p_grund, '')), '');
  v_autor  uuid;
  v_schon  boolean;
begin
  -- 433745 P101
  if coalesce((select c.value ->> 'chat:alle_entfernen_leitung' = 'an'
                 from public.app_config c
                where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), false) is not true then
    raise exception 'Entfernen durch die Leitung ist ausgeschaltet' using errcode = '42501';
  end if;
  if ich is null or not (coalesce(public.aktuelle_rollen(), '{}'::text[]) && array['administrator', 'geschaeftsfuehrung']) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if v_grund is not null and char_length(v_grund) > 500 then
    raise exception 'Grund zu lang (höchstens 500 Zeichen)' using errcode = '22023';
  end if;
  select n.von, n.zurueckgezogen_am is not null into v_autor, v_schon
    from public.team_alle_nachrichten n
   where n.id = p_id and n.entfernt_am is null
   for update;
  if not found then return false; end if;
  update public.team_alle_nachrichten n
     set zurueckgezogen_am = coalesce(n.zurueckgezogen_am, now()),
         entfernt_von = ich,
         entfernt_am = now()
   where n.id = p_id and n.entfernt_am is null;
  perform public.log_event('team.alle.entfernt', 'team_alle_nachrichten', null,
    jsonb_build_object('id', p_id, 'autor', v_autor, 'entfernt_von', ich, 'grund', v_grund,
                       'schon_zurueckgezogen', v_schon));
  return true;
end $$;
revoke execute on function public.team_alle_entfernen(text, text) from public, anon;
grant execute on function public.team_alle_entfernen(text, text) to authenticated, service_role;
