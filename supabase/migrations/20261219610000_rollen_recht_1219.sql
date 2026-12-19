-- =============================================================================
-- 20261219610000_rollen_recht_1219.sql — DROITS PAR NOM DE RÔLE (fenêtre V2-RECETTE, plan 1217, 19.12.2026).
-- Trois portes de la V2 jugeaient un droit sur une liste de profils écrite dans le code, sans aucun droit
-- role_permissions de même porteurs (mesuré en PGlite sur toutes les migrations). Elles deviennent des droits NOMMÉS :
--   sonder.v2_betraege_sehen            ← anschluss/sicht.js GELD_PROFILE, propagation/geldAuftrag.js RECHNUNG_LESER
--                                          (chefin, statistiker, projektmanager) — montants de la V2, jamais de paie ;
--   sonder.v2_auftrag_aenderung_sehen   ← propagation/geldAuftrag.js AUFTRAG_LESER
--                                          (chefin, einsatzleiter, projektmanager, fahrgemeinschaft, unterkunft, lnb) ;
--   sonder.v2_gruende_alle_sehen        ← ansicht/mz/modell.js VOLLER_BLICK
--                                          (chefin, master, einsatzleiter, teamleiter, projektmanager).
-- La saat reprend 1:1 les porteurs d'aujourd'hui (+ l'Administrator, voir plus bas), UNE fois (droit absent du catalogue).
-- ADMINISTRATOR : règle du propriétaire (27.10.2026, trg_rechte_katalog_nachziehen, 20261028030000) « master/administrator
--   hat immer alles » — le déclencheur lui donne tout droit semé. GELD et AUFTRAG ne le nommaient pas : sous la clé AN et
--   la table lue, l'Administrator les porte (standard et unentziehbar disent master, comme tout droit qu'il tient).
-- Le client ne lit ces droits que sous read_from["fix:rollen_recht_1219"] = "an" (src/lib/rollenRecht1219.js) ;
-- AUS, ou tant que cette migration n'est pas jouée : la liste du code, à l'octet.
-- NE TOUCHE PAS : aucune fonction, aucune policy, aucune table, aucun droit existant, aucune clé lue, aucune paie.
-- Rejouable (on conflict do nothing ; saat seulement au premier passage).
-- BANC : src/__tests__/rechte/rollen-recht-1219.test.js
-- INVERSE : supabase/rollback/20261219610000_rollen_recht_1219_inverse.sql
-- =============================================================================
do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog
                             where recht in ('sonder.v2_betraege_sehen', 'sonder.v2_auftrag_aenderung_sehen', 'sonder.v2_gruende_alle_sehen'));
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('sonder.v2_betraege_sehen', 'sonder', 'Steuerung', 'V2: Beträge sehen',
       'Sieht in der V2 (Vergleich, Krise, Rechnungs-Ereignisse) Euro-Beträge und Summen. Ohne dieses Recht steht dort „Betrag nicht freigegeben“. Nie Lohnbeträge. Wirkt nur mit dem Schalter fix:rollen_recht_1219.',
       array['master', 'chefin', 'statistiker', 'projektmanager']::text[], array['master']::text[]),
      ('sonder.v2_auftrag_aenderung_sehen', 'sonder', 'Steuerung', 'V2: Auftragsänderungen sehen',
       'Sieht in der V2 die Ereignisse „Auftrag geändert“ (genehmigte Nachträge, ohne Betrag). Wirkt nur mit dem Schalter fix:rollen_recht_1219.',
       array['master', 'chefin', 'einsatzleiter', 'projektmanager', 'fahrgemeinschaft', 'unterkunft', 'lnb']::text[], array['master']::text[]),
      ('sonder.v2_gruende_alle_sehen', 'sonder', 'Steuerung', 'V2: alle Gründe einer Personal-Lage sehen',
       'Sieht in der V2 (Maßnahmen-Zentrale) alle Gründe einer Personal-Lage, nicht nur die des eigenen Bereichs. Abwesenheitsgründe bleiben verborgen. Wirkt nur mit dem Schalter fix:rollen_recht_1219.',
       array['master', 'chefin', 'einsatzleiter', 'teamleiter', 'projektmanager']::text[], array['master']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster and to_regclass('public.role_permissions') is not null then
    insert into public.role_permissions (rolle, permission) values
      ('administrator', 'sonder.v2_betraege_sehen'),
      ('geschaeftsfuehrung', 'sonder.v2_betraege_sehen'),
      ('statistiker', 'sonder.v2_betraege_sehen'),
      ('projektmanager', 'sonder.v2_betraege_sehen'),
      ('administrator', 'sonder.v2_auftrag_aenderung_sehen'),
      ('geschaeftsfuehrung', 'sonder.v2_auftrag_aenderung_sehen'),
      ('einsatzleiter', 'sonder.v2_auftrag_aenderung_sehen'),
      ('projektmanager', 'sonder.v2_auftrag_aenderung_sehen'),
      ('fahrgemeinschaft', 'sonder.v2_auftrag_aenderung_sehen'),
      ('unterkunft', 'sonder.v2_auftrag_aenderung_sehen'),
      ('ln_manager', 'sonder.v2_auftrag_aenderung_sehen'),
      ('administrator', 'sonder.v2_gruende_alle_sehen'),
      ('geschaeftsfuehrung', 'sonder.v2_gruende_alle_sehen'),
      ('einsatzleiter', 'sonder.v2_gruende_alle_sehen'),
      ('teamleiter', 'sonder.v2_gruende_alle_sehen'),
      ('projektmanager', 'sonder.v2_gruende_alle_sehen')
    on conflict do nothing;
  end if;
end
$do$;
