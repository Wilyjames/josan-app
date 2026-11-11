-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · 13 — Verlauf : une RICHTIGSTELLUNG ne s'écrit
-- que par qui lit le journal entier. DERRIÈRE INTERRUPTEUR (AUS par défaut).
--
-- verlauf_anhaengen (dernière définition : 20261105030100) accepte de tout
-- compte actif n'importe quelle « aktion », dont « eintrag_richtiggestellt » :
-- l'écran Verlauf marque alors l'entrée visée « richtiggestellt ». Un
-- Mitarbeiter pouvait ainsi, par la porte RPC, faire barrer une ligne du
-- journal qu'il ne lit même pas (banc l12, rouge sans cette migration).
-- L'écran, lui, n'offre le geste qu'aux profils du droit « verlauf »
-- (src/lib/roles.js : « seulement par ceux qui voient le journal entier »).
--
-- Correction SANS toucher verlauf_anhaengen (ses bancs en lisent la dernière
-- définition) : un déclencheur BEFORE INSERT sur event_log. Il ne juge QUE la
-- ligne « verlauf » d'aktion « eintrag_richtiggestellt » écrite par le compte
-- de la session (akteur = auth.uid()) — la reprise du KV
-- (verlauf_uebernahme_aus_kv, akteur null) et le service ne sont pas jugés.
-- Règle : celle de verlauf_seite pour « tout lire », mot pour mot —
-- app_state_lesbar('state:eventlog') et le droit verlauf.alle_lesen.
-- Refus : 42501 (tout l'appel tombe ; aucun client légitime n'envoie cette
-- action sans l'écran Verlauf).
-- INTERRUPTEUR read_from.verlauf_richtigstellung_recht = 'ein' (absent = AUS =
-- avant). Retirer un geste à un profil reste une décision du propriétaire.
-- Limite connue : en mode KV (read_from.verlauf ≠ tables), le journal s'écrit
-- par lecture-modification-écriture de state:eventlog — non jugé ici.
-- Idempotente. Aucune donnée touchée.
-- =============================================================================
create or replace function public.event_log_richtigstellung_recht()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $fn$
begin
  if new.akteur is null or new.akteur is distinct from auth.uid() then
    return new;                                                    -- service, reprise du KV
  end if;
  if coalesce((select c.value ->> 'verlauf_richtigstellung_recht' from public.app_config c
                where c.key = 'read_from'), '') <> 'ein' then
    return new;                                                    -- AUS
  end if;
  if not (public.app_state_lesbar('state:eventlog') and public.app_state_lese_recht('verlauf.alle_lesen')) then
    raise exception 'Verlauf : une Richtigstellung ne s''écrit que par qui lit le journal entier'
      using errcode = '42501';
  end if;
  return new;
end $fn$;
revoke all on function public.event_log_richtigstellung_recht() from public, anon, authenticated;

drop trigger if exists trg_05_richtigstellung_recht on public.event_log;
create trigger trg_05_richtigstellung_recht
  before insert on public.event_log
  for each row
  when (new.quelle_key = 'verlauf' and new.aktion = 'eintrag_richtiggestellt')
  execute function public.event_log_richtigstellung_recht();
