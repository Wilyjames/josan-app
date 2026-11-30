-- =============================================================================
-- AUDIT L6 · VAGUE 2 (30.11.2026) · C17 — KAUTION → LOHN : LA PROPOSITION A UNE RÉPONSE.
-- =============================================================================
-- CONSTAT (code, base m3/lot-l6 @467730b66a) :
--  · « Lohnabzug vorschlagen » (unterkunft/kautionSchluessel.js) pose une PROPOSITION sur la
--    Buchung et sonne chez dispo:lohn (quelle uk-kaution-lohnabzug:<buchungId>, typ unterkunft_kaution,
--    ziel {"view":"lohn"}). Le Lohn n'a AUCUN geste pour l'accepter ou la refuser : la proposition
--    reste « vorgeschlagen » pour toujours et l'Unterkunft ne sait jamais ce qu'il en est advenu.
--
-- CE QUE POSE CETTE MIGRATION (sur le modèle fuhrpark/abzugTuer.js : le domaine PROPOSE, le Lohn DÉCIDE) :
--  · le Lohn décide DANS SA CLOCHE (notifications/logic.js, sous la même clé) : « Vorschlag annehmen »
--    (bestaetigt_am) ou « Ablehnen » avec motif (bestaetigt_am + abgelehnt_am + ablehnung_grund) — les
--    gestes ordinaires de la cloche, sur SA ligne (RLS du destinataire) ;
--  · public.unterkunft_kaution_entscheid_melden() + trg_85_kaution_lohn_entscheid (AFTER UPDATE OF
--    bestaetigt_am, WHEN : typ unterkunft_kaution, quelle uk-kaution-lohnabzug:%, bestaetigt_am qui passe
--    de NULL à une date — toute autre réécriture de cloche n'exécute rien) : la première décision d'une ligne uk-kaution-lohnabzug:% sonne en retour chez
--    dispo:unterkunft (quelle uk-kaution-entscheid:<buchungId>, typ unterkunft_kaution,
--    ziel {"view":"unterkunft"}), on conflict do nothing (une seule réponse, jamais réécrite).
--  · INTERRUPTEUR : read_from["unterkunft:kaution_lohn_entscheid_1130"] = "an". AUS (défaut) : inerte.
-- CE QU'ELLE NE FAIT PAS : AUCUN Abzug, aucune écriture dans une clé de paie, aucun calcul de paie
--  changé (« annehmen » dit seulement au domaine que le Lohn reprend la retenue dans SON outil) ;
--  aucune lecture ni écriture de state:unterkunft* ; le texte de retour ne recopie ni nom ni montant ;
--  aucun DELETE ; aucun droit nouveau.
-- DROITS : SECURITY DEFINER, search_path '' ; la fonction n'est exécutable par personne (déclencheur).
-- Rejouable : create or replace ; drop trigger if exists.
-- ROLLBACK : supabase/rollback/20261130161300_unterkunft_kaution_lohn_entscheid_inverse.sql
-- Banc : src/__tests__/audit-l6/l6-v2-kaution-lohn-pglite.test.js
-- =============================================================================

create or replace function public.unterkunft_kaution_entscheid_melden()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_buchung text;
  v_nein    boolean;
  v_intern  text := current_setting('josan.intern', true);   -- rendu tel quel en sortie
  e         uuid;
begin
  if not coalesce((select c.value ->> 'unterkunft:kaution_lohn_entscheid_1130' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return null;   -- AUS : comme aujourd'hui
  end if;
  if new.typ is distinct from 'unterkunft_kaution' or new.quelle_id is null
     or new.quelle_id not like 'uk-kaution-lohnabzug:%'
     or old.bestaetigt_am is not null or new.bestaetigt_am is null
     or new.zurueckgezogen_am is not null then
    return null;
  end if;
  v_buchung := substr(new.quelle_id, length('uk-kaution-lohnabzug:') + 1);
  if coalesce(v_buchung, '') = '' then return null; end if;
  v_nein := new.abgelehnt_am is not null;
  perform set_config('josan.intern', 'on', true);
  for e in select * from public.glocke_empfaenger('dispo:unterkunft') loop
    insert into public.notifications as n
      (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
    values (e, 'dispo:unterkunft', 'unterkunft_kaution', 'info'::public.notification_prioritaet,
            case when v_nein then 'Lohnabzug abgelehnt (Kaution)' else 'Lohnabzug angenommen (Kaution)' end,
            case when v_nein
                 then 'Der Lohn hat den vorgeschlagenen Abzug aus der Kaution abgelehnt'
                      || coalesce(': ' || nullif(left(btrim(coalesce(new.ablehnung_grund, '')), 200), ''), '') || '.'
                 else 'Der Lohn übernimmt den vorgeschlagenen Abzug aus der Kaution.' end,
            '{"view": "unterkunft"}'::jsonb,
            left('uk-kaution-entscheid:' || v_buchung, 160), null)
    on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing;
  end loop;
  perform set_config('josan.intern', coalesce(v_intern, ''), true);
  return null;
end $$;
comment on function public.unterkunft_kaution_entscheid_melden() is
  'Audit L6 v2 (30.11.2026) : sous read_from["unterkunft:kaution_lohn_entscheid_1130"] = "an", la première décision du Lohn sur une cloche uk-kaution-lohnabzug:<buchungId> (annehmen / ablehnen) sonne en retour chez dispo:unterkunft. Aucun Abzug, aucune donnée de paie.';
revoke all on function public.unterkunft_kaution_entscheid_melden() from public, anon, authenticated, service_role;

drop trigger if exists trg_85_kaution_lohn_entscheid on public.notifications;
create trigger trg_85_kaution_lohn_entscheid
  after update of bestaetigt_am on public.notifications
  for each row
  when (new.typ = 'unterkunft_kaution' and new.quelle_id like 'uk-kaution-lohnabzug:%'
        and old.bestaetigt_am is null and new.bestaetigt_am is not null)
  execute function public.unterkunft_kaution_entscheid_melden();
