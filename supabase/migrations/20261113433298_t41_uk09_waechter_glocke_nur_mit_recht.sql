-- =============================================================================
--  T41 · UK-09 (14.11.2026, couloir SQL M1.a3-sql, compte M5) — SANS NUMÉRO : M4 numérote.
--  LES CLOCHES DES GARDIENS NE S'ÉCRIVENT QU'AVEC LE DROIT DU DOMAINE, SOUS AUS.
-- =============================================================================
--  Source : fix/k3-waechter-server @a1bd382c70, 20261031121000 (jamais en prod).
--  Réécrite sur la prod d'aujourd'hui :
--   · le client ne lance les gardiens qu'avec le droit (waechterGate.js : Unterkunft
--     = darfSchreiben("unterkunft"), Kraftstoff = kraftstoff.bearbeiten) ; le serveur,
--     lui, laisse glocke_senden écrire ces cloches pour tout compte Dispo ;
--   · familles liées (même table que la source) :
--       uk-pruefung:, uk-bedarf:, uk-leerstand:, uk-freigabe:  → schreiben.unterkunft
--       ks-beleg-mahnung:                                       → kraftstoff.bearbeiten
--  CE QUE CE FICHIER LIE : l'ÉCRITURE seulement — INSERT, et UPDATE qui change le
--  contenu (an, typ, prioritaet, titel, text, ziel, daten, deadline, quelle_id) ou qui
--  REMET une cloche retirée (zurueckgezogen_am non nul → nul). Sans le droit : la ligne
--  reste telle quelle (le déclencheur rend NULL ; le reste du lot passe).
--  CE QUI RESTE LIBRE (écart voulu avec la source) :
--   · le RETRAIT (zurueckgezogen_am posé) : kraftstoff/repository.js:3276 retire les
--     relances ks-beleg-mahnung quand un Tankbeleg arrive — un Teamleiter ou un LNB
--     (sonder.postfach_tankbeleg, sans kraftstoff.bearbeiten) le fait. Le lier
--     laisserait la relance en place. La garde du retrait reste celle de
--     glocke_zurueckziehen (20261107170100) ;
--   · le Lesestand du destinataire (gelesen_am, bestaetigt_am …) et les colonnes push ;
--   · les appels sans compte (service_role, cron, Edge Function) ;
--   · toutes les autres cloches.
--  INTERRUPTEUR : read_from["waechter:glocke_nur_mit_recht"] = "an". Clé absente
--  (standard) = AUS = comportement d'aujourd'hui, ligne pour ligne.
--  Les droits viennent de role_permissions (authorize) ; aucun profil n'est écrit ici.
--  Aucune fonction existante modifiée, aucune donnée, aucun DELETE. Rejouable.
--  Banc : src/__tests__/t41-sql/uk09-waechter-glocke-pglite.test.js.
--  ROLLBACK : immédiat : update public.app_config set value = value - 'waechter:glocke_nur_mit_recht' where key = 'read_from';
--    complet : drop trigger if exists trg_10_waechter_recht on public.notifications;
--              drop function if exists public.notifications_waechter_schutz();
--              drop function if exists public.waechter_glocke_recht(text);
-- =============================================================================

create or replace function public.waechter_glocke_recht(p_quelle text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when p_quelle is null then null
    when p_quelle like 'uk-pruefung:%' or p_quelle like 'uk-bedarf:%'
      or p_quelle like 'uk-leerstand:%' or p_quelle like 'uk-freigabe:%' then 'schreiben.unterkunft'
    when p_quelle like 'ks-beleg-mahnung:%' then 'kraftstoff.bearbeiten'
  end
$$;
revoke execute on function public.waechter_glocke_recht(text) from public, anon;
grant execute on function public.waechter_glocke_recht(text) to authenticated, service_role;

create or replace function public.notifications_waechter_schutz()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_recht text;
begin
  if not coalesce((select c.value ->> 'waechter:glocke_nur_mit_recht' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return new;   -- AUS : comme aujourd'hui
  end if;
  if auth.uid() is null then
    return new;   -- service_role, cron, Edge Function
  end if;
  if tg_op = 'INSERT' then
    v_recht := public.waechter_glocke_recht(new.quelle_id);
  else
    v_recht := coalesce(public.waechter_glocke_recht(old.quelle_id), public.waechter_glocke_recht(new.quelle_id));
    -- retrait, Lesestand, push : libres. Seuls le contenu et la remise d'une cloche retirée sont liés.
    if v_recht is not null
       and (new.quelle_id, new.an, new.typ, new.prioritaet, new.titel, new.text, new.ziel, new.daten, new.deadline)
           is not distinct from
           (old.quelle_id, old.an, old.typ, old.prioritaet, old.titel, old.text, old.ziel, old.daten, old.deadline)
       and not (old.zurueckgezogen_am is not null and new.zurueckgezogen_am is null) then
      return new;
    end if;
  end if;
  if v_recht is null or public.authorize(v_recht) then
    return new;
  end if;
  return null;   -- sans le droit : la ligne reste telle quelle
end
$$;
revoke execute on function public.notifications_waechter_schutz() from public, anon, authenticated;

drop trigger if exists trg_10_waechter_recht on public.notifications;
create trigger trg_10_waechter_recht before insert or update on public.notifications
  for each row execute function public.notifications_waechter_schutz();

comment on function public.waechter_glocke_recht(text) is
  'T41 UK-09 (14.11.2026, d''après 20261031121000) : le droit qu''une cloche de gardien (préfixe de quelle_id) demande pour être ÉCRITE ; NULL = non liée.';
comment on function public.notifications_waechter_schutz() is
  'T41 UK-09 (14.11.2026) : sous read_from["waechter:glocke_nur_mit_recht"] = "an", les cloches de gardien (uk-*, ks-beleg-mahnung) ne s''écrivent qu''avec le droit du domaine ; retrait et Lesestand libres. AUS = aujourd''hui.';
