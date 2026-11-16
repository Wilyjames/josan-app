-- =============================================================================
-- M2.s-komm · S-KOMM-08 et S-KOMM-09 (11.11.2026) — ce que le DESTINATAIRE peut
-- réécrire dans sa cloche et dans une Mitteilung. DERRIÈRE DEUX INTERRUPTEURS AUS :
-- rien ne change tant qu'ils ne sont pas basculés.
-- =============================================================================
-- S-KOMM-08 · notification_update_schutz (20261010110000_w532_glocke_tabellen.sql:
--  49-80) protège titre, texte, destinataire… mais pas zurueckgezogen_am,
--  sichtbar_ab ni source_id : le destinataire peut ANNULER le retrait d'une cloche
--  (update zurueckgezogen_am = null → elle réapparaît pour lui et pour le bureau),
--  avancer une cloche programmée, changer la clé d'origine.
--  Interrupteur « glocke:empfaenger_schutz » AN → ces trois colonnes rejoignent la
--  liste protégée (42501). Les RPC (glocke_zurueckziehen, glocke_senden) passent
--  par josan.intern et ne sont pas concernées. deadline, abgelehnt_am,
--  ablehnung_grund, gelesen_am, bestaetigt_am restent libres (le client les écrit).
-- S-KOMM-09 · mitteilung_schutz (20260912200000_chat_notif_dateien_je_zeile.sql:277)
--  ne protège que l'identité (source_id, mitarbeiter_id, richtung, gesendet_am) :
--  un Mitarbeiter peut réécrire le TEXTE et l'expéditeur (von_name) d'une
--  Mitteilung que la Dispo lui a envoyée, et se marquer gelesen_dispo.
--  Interrupteur « mitteilungen:ma_schutz » AN → sans le droit mitteilungen.write,
--  seul gelesen_ma (son accusé de lecture) est modifiable sur une Mitteilung de la
--  Dispo ; sur la sienne, il corrige le texte mais ni l'expéditeur ni gelesen_dispo.
-- POURQUOI DES INTERRUPTEURS : la policy UPDATE laisse aujourd'hui ces écritures ;
--  les fermer retire un geste possible (même si aucun écran ne l'offre).
--  Fiches : docs/schalter/glocke-empfaenger-schutz.md, mitteilungen-ma-schutz.md.
-- DROITS : policies et grants inchangés. Aucune donnée écrite par la migration.
-- DÉPEND de 20261111423030 (public.komm_schalter_an).
-- ROLLBACK : rejouer les deux fonctions depuis 20261010110000 et 20260912200000.
-- Banc : src/__tests__/m2-s-komm/lot2-glocke-pglite.test.js (S-KOMM-08, 09)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.notification_update_schutz()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  if public.jwt_rolle() is null
     or coalesce(current_setting('josan.intern', true), '') = 'on' then
    return new;
  end if;
  if new.id               is distinct from old.id
     or new.empfaenger_id is distinct from old.empfaenger_id
     or new.typ           is distinct from old.typ
     or new.prioritaet    is distinct from old.prioritaet
     or new.titel         is distinct from old.titel
     or new.text          is distinct from old.text
     or new.ref_tabelle   is distinct from old.ref_tabelle
     or new.ref_id        is distinct from old.ref_id
     or new.ziel          is distinct from old.ziel
     or new.quelle_id     is distinct from old.quelle_id
     or new.absender_id   is distinct from old.absender_id
     or new.push_gesendet_am       is distinct from old.push_gesendet_am
     or new.push_ergebnis          is distinct from old.push_ergebnis
     or new.push_versuche          is distinct from old.push_versuche
     or new.push_naechster_versuch is distinct from old.push_naechster_versuch
     or new.push_beansprucht_bis   is distinct from old.push_beansprucht_bis
     or new.push_rest              is distinct from old.push_rest
     or new.created_at    is distinct from old.created_at
     -- Wortlaut 532 : le contenu propre de l'avis non plus
     or new.daten         is distinct from old.daten
     or new.an            is distinct from old.an
     -- S-KOMM-08 (interrupteur glocke:empfaenger_schutz) : le destinataire n'annule pas un
     -- retrait, ne déplace pas l'heure de visibilité, ne change pas la clé d'origine
     or (public.komm_schalter_an('glocke:empfaenger_schutz')
         and (new.zurueckgezogen_am is distinct from old.zurueckgezogen_am
           or new.sichtbar_ab       is distinct from old.sichtbar_ab
           or new.source_id         is distinct from old.source_id)) then
    raise exception 'Nur gelesen_am/bestaetigt_am dürfen vom Empfänger geändert werden'
      using errcode = '42501';
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.mitteilung_schutz()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  if public.jwt_rolle() is null then
    return new;
  end if;
  if new.source_id             is distinct from old.source_id
     or new.mitarbeiter_id     is distinct from old.mitarbeiter_id
     or new.mitarbeiter_source_id is distinct from old.mitarbeiter_source_id
     or new.richtung           is distinct from old.richtung
     or new.gesendet_am        is distinct from old.gesendet_am then
    raise exception 'Identität einer Mitteilung ist unveränderlich'
      using errcode = '42501';
  end if;
  -- S-KOMM-09 (interrupteur mitteilungen:ma_schutz) : sans le droit mitteilungen.write, on ne
  -- change d'une Mitteilung que son propre accusé de lecture (gelesen_ma).
  if public.komm_schalter_an('mitteilungen:ma_schutz')
     and not coalesce((select public.authorize('mitteilungen.write')), false) then
    -- une Mitteilung de la Dispo : le destinataire n'écrit que son accusé de lecture
    if old.richtung = 'dispo'
       and (to_jsonb(new) - 'gelesen_ma' - 'updated_at') is distinct from (to_jsonb(old) - 'gelesen_ma' - 'updated_at') then
      raise exception 'Nur die eigene Lesebestätigung darf geändert werden'
        using errcode = '42501';
    end if;
    -- sa propre Mitteilung : il peut la corriger, pas se la dire lue par la Dispo ni changer son auteur
    if old.richtung = 'ma'
       and (new.gelesen_dispo is distinct from old.gelesen_dispo
         or new.created_by    is distinct from old.created_by
         or new.created_at    is distinct from old.created_at
         or new.von_name      is distinct from old.von_name
         or new.von_rolle     is distinct from old.von_rolle) then
      raise exception 'Absender und Lesestand der Disposition sind unveränderlich'
        using errcode = '42501';
    end if;
  end if;
  return new;
end $function$;
