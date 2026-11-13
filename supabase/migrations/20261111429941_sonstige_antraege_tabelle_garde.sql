-- =============================================================================
-- M2 · zéro Lohn serveur · FAUTE a-2 (MINEURE, latente, 12.11.2026) — la table
-- public.sonstige_antraege reçoit une garde de DÉCISION Vorschuss et de MOIS DE
-- PAIE CLOS — derrière l'interrupteur
-- read_from["antraege.sonstige_tabelle_garde"] = 'ein' (AUS par défaut :
-- comportement de la prod inchangé).
-- =============================================================================
-- CONSTAT (banc src/__tests__/m2-zero-lohn-srv/a-abzuege-und-rejeu-mois-clos-
-- pglite.test.js, tests « FAUTE a-2 ») : septembre clos ; Einsatzleiter,
-- Verwaltung et Lohn changent abzug_monat / abzug_betrag d'une ligne retenue
-- sur septembre ; Einsatzleiter et Verwaltung créent un Vorschuss « genehmigt »
-- retenu sur septembre. La RLS sonstige_antraege_insert / _update ne demande
-- que antraege.sonstige.write (Admin, Einsatzleiter, Lohn, Verwaltung) : ni
-- garde de décision, ni garde de mois. LATENT : l'app ne lit pas la table tant
-- que read_from.antraege = 'kv' (la paie lit state:sonstige_antraege, gardée
-- par trg_17_app_state_vorschuss + 20261111429940).
--
-- RÈGLES (EIN ; tout profil sauf service_role et sessions sans claims — même
-- périmètre que la garde Kraftstoff 20261107152900 et que 20261111429940) :
--  (1) passer un Vorschuss en statut décidé (genehmigt / abgelehnt /
--      abgezogen) — statut changé, ou typ changé en vorschuss sur une ligne
--      décidée — ou en CRÉER un déjà décidé exige
--      antraege.vorschuss_entscheiden (Admin, GF, Lohn) → 42501, message de
--      app_state_vorschuss_garde.
--  (2) créer, changer ou effacer abzug_monat / abzug_betrag quand l'ANCIEN
--      OU le NOUVEAU mois (7 premiers caractères) est clos
--      (lohnmonat_geschlossen(…, ''), même source que la garde Kraftstoff) →
--      42501 « Monat … ist abgeschlossen — zuerst den Monat wieder öffnen ».
--      Une ligne qui porte une retenue sur mois clos ne change pas non plus
--      de typ, de personne (mitarbeiter_id) ni d'état corbeille (deleted_at
--      posé / ôté) : ce serait retirer ou déplacer la retenue.
--  (3) DELETE d'une ligne portant une retenue sur mois clos → 42501, même
--      message. Les suppressions EN CASCADE (pg_trigger_depth() > 1 : fiche
--      mitarbeiter supprimée, FK on delete cascade) ne sont pas jugées ici.
--  Ce qui n'est PAS jugé : les autres colonnes (grund, notiz, betreff…), les
--  autres types d'Antrag sans retenue, la décision d'un Vorschuss par un
--  porteur du droit sur mois ouvert, l'Antrag « beantragt » du Mitarbeiter.
--
-- MÉCANISME — un déclencheur NEUF, DÉCLARÉ : trg_17_sonstige_antraege_garde
-- (BEFORE INSERT OR UPDATE OR DELETE, ligne, sur public.sonstige_antraege).
-- Pourquoi pas une greffe : les deux seuls déclencheurs de la table appellent
-- des fonctions COMMUNES à des dizaines de tables — setze_updated_at()
-- (trg_90, BEFORE UPDATE seulement : ni INSERT ni DELETE) et audit_zeile()
-- (trg_99, AFTER, journal de toutes les tables auditées). Y greffer une règle
-- propre à une table changerait le corps du journal de toutes les autres.
-- Le banc c-eventlog compte les déclencheurs de public.app_state : il ne
-- bouge PAS (aucun déclencheur ajouté sur app_state).
--  ① sonstige_antraege_tabelle_garde_an() : l'interrupteur.
--  ② sonstige_antraege_tabelle_garde() : la fonction du déclencheur ; rend la
--     ligne telle quelle à la première instruction si l'interrupteur est AUS.
--  ③ le déclencheur.
--
-- ÉCRIVAINS LÉGITIMES DE LA TABLE (vérifiés) :
--  · uebernahme_sonstige_antraege() (20260912210000, reprise KV → table) :
--    SECURITY DEFINER, exécutable par service_role seulement → session
--    service_role ou sans claims : NON jugée (passe sous EIN).
--  · aucun miroir kvs_* n'écrit cette table (kvs_sonstige_antraege /
--    kv4_spiegeln écrivent antraege_kv_eintraege) ; aucune RPC ; le client
--    n'écrit pas la table (read_from.antraege = 'kv').
--  · profils supprimés : FK « on delete set null » (bearbeitet_von,
--    entfallen_von, umgesetzt_von) = UPDATE sans toucher statut ni retenue :
--    passe. Fiche mitarbeiter supprimée : cascade, non jugée (cf. (3)).
--  · la RLS n'a pas de politique DELETE pour authenticated : (3) ne parle que
--    sur un chemin qui contourne la RLS avec des claims d'utilisateur
--    (fonction SECURITY DEFINER future, rôle propriétaire avec claims).
--
-- AUS = la prod : ② sort à la première ligne, la ligne passe inchangée.
-- EIN : Einsatzleiter, Verwaltung perdent la décision d'un Vorschuss dans la
-- table ; Einsatzleiter, Verwaltung, Lohn, GF, Admin perdent l'écriture d'une
-- retenue sur mois clos dans la table (l'app ne l'écrit pas aujourd'hui).
-- Fiche : docs/schalter/antraege-sonstige-tabelle-garde.md — à poser AVANT
-- toute bascule de read_from.antraege vers la table.
-- Rejouable. Aucune donnée touchée. SPERRE : create trigger sur
-- sonstige_antraege (verrou bref, table non lue par l'app).
-- ROLLBACK : interrupteur AUS (suffit) ; en entier :
--   drop trigger if exists trg_17_sonstige_antraege_garde on public.sonstige_antraege;
--   drop function if exists public.sonstige_antraege_tabelle_garde();
--   drop function if exists public.sonstige_antraege_tabelle_garde_an();
-- DONNÉES INVENTÉES dans les bancs.
-- =============================================================================

create or replace function public.sonstige_antraege_tabelle_garde_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'antraege.sonstige_tabelle_garde' = 'ein'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.sonstige_antraege_tabelle_garde_an() from public, anon, authenticated;
grant execute on function public.sonstige_antraege_tabelle_garde_an() to service_role;
comment on function public.sonstige_antraege_tabelle_garde_an() is
  '20261111429941 : read_from["antraege.sonstige_tabelle_garde"] = ''ein'' — garde de décision Vorschuss et de mois de paie clos sur la table sonstige_antraege.';

create or replace function public.sonstige_antraege_tabelle_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text;
  v_alt_m  text;
  v_neu_m  text;
  v_msg    constant text := 'Keine Berechtigung — einen Vorschuss entscheiden nur Geschäftsführung und Lohn (antraege.vorschuss_entscheiden)';
begin
  if not public.sonstige_antraege_tabelle_garde_an() then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  v_claims := coalesce(current_setting('request.jwt.claims', true), '');
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;

  if tg_op <> 'INSERT' then v_alt_m := nullif(left(btrim(coalesce(old.abzug_monat, '')), 7), ''); end if;
  if tg_op <> 'DELETE' then v_neu_m := nullif(left(btrim(coalesce(new.abzug_monat, '')), 7), ''); end if;

  -- (3) suppression d'une ligne retenue sur mois clos (hors cascade)
  if tg_op = 'DELETE' then
    if pg_trigger_depth() = 1 and public.lohnmonat_geschlossen(v_alt_m, '') then
      raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen', v_alt_m using errcode = '42501';
    end if;
    return old;
  end if;

  -- (1) décider un Vorschuss (ou le créer décidé)
  if new.typ = 'vorschuss'
     and new.status in ('genehmigt', 'abgelehnt', 'abgezogen')
     and (tg_op = 'INSERT' or old.status is distinct from new.status or old.typ is distinct from new.typ)
     and not public.authorize('antraege.vorschuss_entscheiden') then
    raise exception '%', v_msg using errcode = '42501';
  end if;

  -- (2) retenue créée / changée / effacée sur un mois clos
  if tg_op = 'INSERT' then
    if (new.abzug_monat is not null or new.abzug_betrag is not null)
       and public.lohnmonat_geschlossen(v_neu_m, '') then
      raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen', v_neu_m using errcode = '42501';
    end if;
  else
    if old.abzug_monat is distinct from new.abzug_monat or old.abzug_betrag is distinct from new.abzug_betrag then
      if public.lohnmonat_geschlossen(v_alt_m, '') then
        raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen', v_alt_m using errcode = '42501';
      end if;
      if public.lohnmonat_geschlossen(v_neu_m, '') then
        raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen', v_neu_m using errcode = '42501';
      end if;
    end if;
    -- la ligne retenue sur mois clos ne change ni de typ, ni de personne, ni d'état corbeille
    if (old.typ is distinct from new.typ or old.mitarbeiter_id is distinct from new.mitarbeiter_id
        or (old.deleted_at is null) <> (new.deleted_at is null))
       and public.lohnmonat_geschlossen(v_alt_m, '') then
      raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen', v_alt_m using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.sonstige_antraege_tabelle_garde() from public, anon, authenticated;
comment on function public.sonstige_antraege_tabelle_garde() is
  '20261111429941 : trg_17_sonstige_antraege_garde — décision Vorschuss réservée à antraege.vorschuss_entscheiden ; retenue (abzug_monat / abzug_betrag) sur mois de paie clos refusée (42501) — interrupteur read_from["antraege.sonstige_tabelle_garde"] = ''ein'', sinon sans effet.';

do $do$
begin
  if to_regclass('public.sonstige_antraege') is null then
    raise notice '20261111429941 : déclencheur non posé — public.sonstige_antraege absente de cette base';
    return;
  end if;
  execute 'drop trigger if exists trg_17_sonstige_antraege_garde on public.sonstige_antraege';
  execute 'create trigger trg_17_sonstige_antraege_garde before insert or update or delete on public.sonstige_antraege '
       || 'for each row execute function public.sonstige_antraege_tabelle_garde()';
end
$do$;
