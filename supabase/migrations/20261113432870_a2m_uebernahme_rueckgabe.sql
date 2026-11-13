-- =============================================================================
-- M2.a2-sql (13.11.2026) — MINEURE FAUTE-A2-sql-07 (audit docs/AUDIT-1113/sql.md) :
-- les retours arrière de reprise, encore exécutables par service_role, effacent trop.
--
-- Constat : uebernahme_zuruecknehmen (20260912200000 l.1279) fait `delete from
-- notification_quittungen` et `delete from baustellen_fotos` SANS filtre (les quittungen du
-- miroir vivant kvs_notifstatus partiraient aussi) ; uebernahme_ln_und_rechnungen_zuruecknehmen
-- (20260912160000 l.1635) efface `leistungsnachweise where source_key like 'kv:%'`, plus large que
-- le préfixe de la reprise. Contraire à « jamais de DELETE en prod, on archive ».
-- Proposition de l'audit : retirer EXECUTE à service_role. C'est un RETRAIT : il passe donc par un
-- interrupteur AUS (règle du propriétaire). Ce fichier pose le VERROU sous
--   read_from["uebernahme:rueckgabe_gesperrt"] = "an"  → les deux fonctions refusent (42501) AVANT
--   toute écriture ; absent ou autre valeur (AUS, défaut) → mot pour mot comme aujourd'hui.
-- Fiche : docs/schalter/uebernahme-rueckgabe-gesperrt.md ; ligne dans docs/schalter/ETAT-CIBLE.json.
-- Aucun appelant (ni écran, ni miroir, ni cron) : le basculer n'enlève rien à l'app.
--
-- GREFFES (pg_get_functiondef + motif exact, une fois ; même façon que 20261111429530) : les corps
-- ne sont pas recopiés ; une seule ligne « begin » reçoit la garde. Grants inchangés.
-- Rejouable : la marque « 20261113432490 FAUTE-A2-sql-07 » arrête un second passage.
-- ROLLBACK : la clé (update public.app_config set value = value - 'uebernahme:rueckgabe_gesperrt'
--   where key = 'read_from') ; complet : rejouer les deux fonctions de leurs fichiers source.
-- =============================================================================

do $do$
declare
  v_def text := pg_get_functiondef(to_regprocedure('public.uebernahme_zuruecknehmen()'));
  v_alt text := $g$begin
  delete from public.notification_quittungen;$g$;
  v_neu text := $g$begin
  -- 20261113432490 FAUTE-A2-sql-07 : verrou sous interrupteur (AUS = aujourd'hui ; "an" = refus, RIEN n'est effacé)
  if coalesce((select c.value ->> 'uebernahme:rueckgabe_gesperrt' from public.app_config c
                where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), '') = 'an' then
    raise exception 'Rücknahme der Übernahme gesperrt (read_from uebernahme:rueckgabe_gesperrt)' using errcode = '42501';
  end if;
  delete from public.notification_quittungen;$g$;
begin
  if v_def is null then raise exception 'uebernahme_zuruecknehmen() introuvable'; end if;
  if position('20261113432490 FAUTE-A2-sql-07' in v_def) > 0 then return; end if;   -- rejouable
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'greffe 07 (uebernahme_zuruecknehmen()) : motif absent ou multiple';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;

do $do$
declare
  v_def text := pg_get_functiondef(to_regprocedure('public.uebernahme_ln_und_rechnungen_zuruecknehmen()'));
  v_alt text := $g$begin
  delete from public.tankbeleg_zuordnungen $g$;
  v_neu text := $g$begin
  -- 20261113432490 FAUTE-A2-sql-07 : verrou sous interrupteur (AUS = aujourd'hui ; "an" = refus, RIEN n'est effacé)
  if coalesce((select c.value ->> 'uebernahme:rueckgabe_gesperrt' from public.app_config c
                where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), '') = 'an' then
    raise exception 'Rücknahme der Übernahme gesperrt (read_from uebernahme:rueckgabe_gesperrt)' using errcode = '42501';
  end if;
  delete from public.tankbeleg_zuordnungen $g$;
begin
  if v_def is null then raise exception 'uebernahme_ln_und_rechnungen_zuruecknehmen() introuvable'; end if;
  if position('20261113432490 FAUTE-A2-sql-07' in v_def) > 0 then return; end if;   -- rejouable
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'greffe 07 (uebernahme_ln_und_rechnungen_zuruecknehmen()) : motif absent ou multiple';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
