-- =============================================================================
-- 20261224008500 · SRV2 (24.12.2026, compte 4) — L'ASSISTANT S'APPELLE WILY : LES TEXTES DU SERVEUR (ordre du Chef, 16:21).
-- ÉCRITE SEULEMENT : COORD la pose, après 20261224007200.
--
-- CE QUI CHANGE, après 20261224007200 (S5 : cloches et catalogues) : ce qu'elle ne touche pas.
--   ① deux réglages de protection (zwilling_schutz_regler.was) ;
--   ② les mêmes Abläufe s'ils sont déjà rangés dans tagesbericht_ablaeufe : leur nom et leurs pas. Leur classe de protection tient à une empreinte
--     du nom : elle suit dans la même transaction, sinon un Ablauf protégé perdrait sa classe en changeant de nom.
-- CE QUI RESTE « Josan » : l'entreprise et l'app ; les clés, tables et fonctions ; les historiques.
-- PAS À L'AVEUGLE : chaque texte est écrit en entier, avant et après. Aucun droit, aucun niveau, aucune protection ne change. Rejouable.
-- INVERSE : supabase/rollback/20261224008500_assistent_heisst_wily_1224_inverse.sql
-- BANC : src/__tests__/audit-serveur-1224/wily-texte-pglite.test.js
-- =============================================================================
do $do$
declare
  r record; v_zahl int; v_summe int := 0;
begin
  drop table if exists pg_temp.wily_paare_1224;
  create temp table wily_paare_1224 (tabelle text, spalte text, alt text, neu text);
  insert into pg_temp.wily_paare_1224 values
  ('zwilling_schutz_regler', 'was', 'Filtre de paie de Josan : aucune ligne portant une racine de paie/absence n''est proposée au Tagesbericht', 'Filtre de paie de Wily : aucune ligne portant une racine de paie/absence n''est proposée au Tagesbericht'),
  ('zwilling_schutz_regler', 'was', 'zwilling_autonomie_grenze borne la ligne lue par Josan — lohn 1, ancres paie 2, geld 3, sinon 4', 'zwilling_autonomie_grenze borne la ligne lue par Wily — lohn 1, ancres paie 2, geld 3, sinon 4'),
  ('jumeau_katalog_1216', 'ablauf_name', 'Einplanung über den Josan-Assistenten', 'Einplanung über Wily'),
  ('jumeau_katalog_1216', 'ablauf_name', 'Josan im Plan handeln lassen', 'Wily im Plan handeln lassen'),
  ('jumeau_katalog_1216', 'ablauf_name', 'Josan lernt aus Rückmeldungen', 'Wily lernt aus Rückmeldungen'),
  ('jumeau_katalog_1216', 'ablauf_name', 'Josan-Auftrag: Entwurf, Ja, Ausführung, Rückgängig', 'Wily-Auftrag: Entwurf, Ja, Ausführung, Rückgängig'),
  ('jumeau_katalog_1216', 'ablauf_name', 'KI-Modell für Josan ein- oder ausschalten (Chefin)', 'KI-Modell für Wily ein- oder ausschalten (Chefin)'),
  ('jumeau_katalog_1216', 'ablauf_name', 'Meldung über den Josan-Assistenten senden', 'Meldung über Wily senden'),
  ('jumeau_katalog_1216', 'ablauf_name', 'Wochenbild der Josan-Bilanz festhalten', 'Wochenbild der Wily-Bilanz festhalten'),
  ('jumeau_katalog_1216', 'titel', 'Frage an Josan im Wochenplan — Josan benachrichtigt', 'Frage an Wily im Wochenplan — Wily benachrichtigt'),
  ('jumeau_katalog_1216', 'titel', 'Josan (Tiroir) handeln lassen: Plan schreiben / zurücknehmen / benachrichtigen', 'Wily (Tiroir) handeln lassen: Plan schreiben / zurücknehmen / benachrichtigen'),
  ('jumeau_katalog_1216', 'titel', 'Josan-Assistent: Einplanung zurücknehmen', 'Wily: Einplanung zurücknehmen'),
  ('jumeau_katalog_1216', 'titel', 'Josan-Assistent: Meldung senden', 'Wily: Meldung senden'),
  ('jumeau_katalog_1216', 'titel', 'Josan-Assistent: Person auf Schicht einplanen', 'Wily: Person auf Schicht einplanen');

  -- ① deux réglages de protection, texte exact contre texte exact ; une ligne que quelqu'un a réécrite à la main reste la sienne
  for r in select distinct p.tabelle, p.spalte from pg_temp.wily_paare_1224 p where p.tabelle = 'zwilling_schutz_regler' loop
    if to_regclass('public.' || r.tabelle) is null then raise notice '20261224008500 : % fehlt, übersprungen', r.tabelle; continue; end if;
    execute format('update public.%I t set %I = p.neu from pg_temp.wily_paare_1224 p where p.tabelle = %L and p.spalte = %L and t.%I = p.alt', r.tabelle, r.spalte, r.tabelle, r.spalte, r.spalte);
    get diagnostics v_zahl = row_count; v_summe := v_summe + v_zahl;
  end loop;

  -- ② les Abläufe du catalogue déjà rangés parmi ceux du Netz : nom et titre des pas. Leur classe de protection tient à une empreinte du nom :
  --   elle suit, si elle était juste avant ; aucune protection ne se perd, aucune ne se gagne.
  if to_regclass('public.tagesbericht_ablaeufe') is not null then
    for r in select a.id, a.name, a.schritte, (select p.neu from pg_temp.wily_paare_1224 p where p.tabelle = 'jumeau_katalog_1216' and p.spalte = 'ablauf_name' and p.alt = a.name) name_neu,
                    (select jsonb_agg(case when t.neu is null then s.v else jsonb_set(s.v, '{titel}', to_jsonb(t.neu)) end order by s.o)
                       from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) with ordinality s(v, o)
                       left join lateral (select p.neu neu from pg_temp.wily_paare_1224 p where p.tabelle = 'jumeau_katalog_1216' and p.spalte = 'titel' and p.alt = s.v ->> 'titel') t on true) schritte_neu
               from public.tagesbericht_ablaeufe a loop
      if r.name_neu is null and coalesce(r.schritte_neu, r.schritte) is not distinct from r.schritte then continue; end if;
      if r.name_neu is not null then
        update public.netz_schutz_klassen k set fingerabdruck = md5(r.name_neu) where k.art = 'ablauf' and k.element = r.id and k.fingerabdruck = md5(r.name);
      end if;
      if r.schritte_neu is not null then
        update public.netz_schutz_klassen k set fingerabdruck = md5((n.v ->> 'funktion_id') || '|' || (n.v ->> 'titel'))
          from jsonb_array_elements(r.schritte) with ordinality s(v, o) join jsonb_array_elements(r.schritte_neu) with ordinality n(v, o) on n.o = s.o
         where s.v ->> 'titel' is distinct from n.v ->> 'titel' and k.art = 'schritt' and k.element = r.id || '#' || (s.v ->> 'nr')
           and k.fingerabdruck = md5((s.v ->> 'funktion_id') || '|' || (s.v ->> 'titel'));
      end if;
      update public.tagesbericht_ablaeufe a set name = coalesce(r.name_neu, a.name), schritte = coalesce(r.schritte_neu, a.schritte) where a.id = r.id;
      v_summe := v_summe + 1;
    end loop;
  end if;
  drop table pg_temp.wily_paare_1224;
  raise notice '20261224008500 : % Texte geändert', v_summe;
end
$do$;
