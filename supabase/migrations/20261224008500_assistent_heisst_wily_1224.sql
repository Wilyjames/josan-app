-- =============================================================================
-- 20261224008500 · SRV2 (24.12.2026, compte 4) — L'ASSISTANT S'APPELLE WILY : LES TEXTES DU SERVEUR (ordre du Chef, 16:21).
-- ÉCRITE SEULEMENT : COORD la pose, avec le lot de S5 (l'app) ou après.
--
-- CE QUI CHANGE : trois titres de cloche ; les libellés de rechte_katalog, zwilling_katalog, jumeau_katalog_1216, zwilling_schutz_regler ; les mêmes noms
--   s'ils sont déjà rangés dans tagesbericht_ablaeufe.
-- CE QUI RESTE « Josan » : l'entreprise et l'app (« Josan / Fremdfirma », « Josan-Formular Übergabe/Rückgabe », « Josan Cockpit », Josan GmbH, factures, mails) ;
--   les clés, tables et fonctions ; ce qui est déjà arrivé (cloches envoyées, historiques).
-- PAS À L'AVEUGLE : chaque texte est écrit en entier, avant et après. Aucun droit, aucun niveau, aucune protection ne change. Rejouable.
-- INVERSE : supabase/rollback/20261224008500_assistent_heisst_wily_1224_inverse.sql
-- BANC : src/__tests__/audit-serveur-1224/wily-texte-pglite.test.js
-- =============================================================================
do $do$
declare
  r record; v_def text; v_n int; v_zahl int; v_summe int := 0;
begin
  drop table if exists pg_temp.wily_paare_1224;
  create temp table wily_paare_1224 (tabelle text, spalte text, alt text, neu text);
  insert into pg_temp.wily_paare_1224 values
  ('rechte_katalog', 'label', 'Josan-Bilanz sehen und anlegen', 'Wily-Bilanz sehen und anlegen'),
  ('rechte_katalog', 'label', 'Menü: Josan-Assistent', 'Menü: Wily'),
  ('rechte_katalog', 'erklaerung', 'Schaltet im Josan-Assistenten die KI (Umformulierung durch das Sprachmodell) für alle ein oder aus. Wirkt nur, wenn der Schalter „smart.ki_knopf“ an ist.', 'Schaltet in Wily die KI (Umformulierung durch das Sprachmodell) für alle ein oder aus. Wirkt nur, wenn der Schalter „smart.ki_knopf“ an ist.'),
  ('rechte_katalog', 'erklaerung', 'Sieht den Menüpunkt „Josan-Assistent“ und kann die Seite öffnen.', 'Sieht den Menüpunkt „Wily“ und kann die Seite öffnen.'),
  ('rechte_katalog', 'erklaerung', 'Sieht in der Lage die Bilanz „Was hat Josan verhindert?“ und legt Momentaufnahmen an.', 'Sieht in der Lage die Bilanz „Was hat Wily verhindert?“ und legt Momentaufnahmen an.'),
  ('zwilling_katalog', 'bildschirm', 'Josan-Assistent', 'Wily'),
  ('zwilling_katalog', 'bildschirm', 'Josan-Assistent (Mitarbeiter)', 'Wily (Mitarbeiter)'),
  ('zwilling_katalog', 'bildschirm', 'Josan-Assistent · Auftrag', 'Wily · Auftrag'),
  ('zwilling_katalog', 'bildschirm', 'Josan-Assistent · Frage', 'Wily · Frage'),
  ('zwilling_katalog', 'bildschirm', 'Josan-Assistent · Heute', 'Wily · Heute'),
  ('zwilling_katalog', 'bildschirm', 'Josan-Band (auf jedem Schirm)', 'Wily-Band (auf jedem Schirm)'),
  ('zwilling_katalog', 'bildschirm', 'Josan-Vorwarnung', 'Wily-Vorwarnung'),
  ('zwilling_katalog', 'ausloeser', 'Frage eines Kollegen über Josan', 'Frage eines Kollegen über Wily'),
  ('zwilling_katalog', 'ausloeser', 'Satz an Josan', 'Satz an Wily'),
  ('zwilling_katalog', 'erklaerung', 'Josan a préparé un ordre côté serveur ; la personne l''accepte ou le refuse.', 'Wily a préparé un ordre côté serveur ; la personne l''accepte ou le refuse.'),
  ('zwilling_katalog', 'erklaerung', 'Josan avertit d''un point à venir et ouvre l''écran où il se traite.', 'Wily avertit d''un point à venir et ouvre l''écran où il se traite.'),
  ('zwilling_katalog', 'erklaerung', 'Josan ouvre la chaîne de remplacement pour une personne absente.', 'Wily ouvre la chaîne de remplacement pour une personne absente.'),
  ('zwilling_katalog', 'erklaerung', 'Josan ouvre pour l''employé le formulaire pré-rempli ; l''employé l''envoie lui-même.', 'Wily ouvre pour l''employé le formulaire pré-rempli ; l''employé l''envoie lui-même.'),
  ('zwilling_katalog', 'erklaerung', 'Josan prépare la décision de logement pour un chantier.', 'Wily prépare la décision de logement pour un chantier.'),
  ('zwilling_katalog', 'erklaerung', 'Josan prépare un ordre (écrire au plan, rappel, message) ; rien ne part sans le oui de la personne.', 'Wily prépare un ordre (écrire au plan, rappel, message) ; rien ne part sans le oui de la personne.'),
  ('zwilling_katalog', 'erklaerung', 'Josan relaie une question à la personne compétente, qui répond dans la cloche.', 'Wily relaie une question à la personne compétente, qui répond dans la cloche.'),
  ('zwilling_katalog', 'erklaerung', 'Josan signale sur l''écran courant un point à traiter ; la personne le traite ou le remet à plus tard.', 'Wily signale sur l''écran courant un point à traiter ; la personne le traite ou le remet à plus tard.'),
  ('zwilling_katalog', 'erklaerung', 'La Lage liste les questions relayées par Josan qui attendent la réponse de la personne.', 'La Lage liste les questions relayées par Wily qui attendent la réponse de la personne.'),
  ('zwilling_katalog', 'erklaerung', 'La personne annule un ordre exécuté par Josan (retrait du plan) ; un message déjà parti ne s''efface pas.', 'La personne annule un ordre exécuté par Wily (retrait du plan) ; un message déjà parti ne s''efface pas.'),
  ('zwilling_katalog', 'erklaerung', 'La personne demande à Josan de la prévenir quand un événement se produit.', 'La personne demande à Wily de la prévenir quand un événement se produit.'),
  ('zwilling_katalog', 'erklaerung', 'La personne demande à Josan de préparer quelque chose régulièrement ; chaque préparation attend son oui.', 'La personne demande à Wily de préparer quelque chose régulièrement ; chaque préparation attend son oui.'),
  ('zwilling_katalog', 'erklaerung', 'La personne juge la réponse de Josan ; un non réduit ce type de proposition.', 'La personne juge la réponse de Wily ; un non réduit ce type de proposition.'),
  ('zwilling_katalog', 'erklaerung', 'La personne répond par écrit, dans la cloche, à une question relayée par Josan.', 'La personne répond par écrit, dans la cloche, à une question relayée par Wily.'),
  ('zwilling_katalog', 'erklaerung', 'La personne valide ou corrige la façon dont Josan a compris sa phrase.', 'La personne valide ou corrige la façon dont Wily a compris sa phrase.'),
  ('zwilling_katalog', 'erklaerung', 'Sur oui, Josan demande à un employé s''il est disponible ; la réponse revient à l''Einsatzleitung.', 'Sur oui, Wily demande à un employé s''il est disponible ; la réponse revient à l''Einsatzleitung.'),
  ('zwilling_katalog', 'erklaerung', 'Sur oui, Josan envoie un rappel ou un message à la personne nommée.', 'Sur oui, Wily envoie un rappel ou un message à la personne nommée.'),
  ('zwilling_katalog', 'erklaerung', 'Sur oui, Josan écrit une personne dans une ligne libre d''une vacation du Wochenplan (contrôle ArbZG bloquant).', 'Sur oui, Wily écrit une personne dans une ligne libre d''une vacation du Wochenplan (contrôle ArbZG bloquant).'),
  ('zwilling_katalog', 'erklaerung', 'Un mot proposé pour le vocabulaire de Josan est accepté ou refusé avec motif ; tout le bureau en est informé.', 'Un mot proposé pour le vocabulaire de Wily est accepté ou refusé avec motif ; tout le bureau en est informé.'),
  ('zwilling_katalog', 'erklaerung', 'Un utilisateur propose un mot et son sens pour que Josan le comprenne.', 'Un utilisateur propose un mot et son sens pour que Wily le comprenne.'),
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
  ('jumeau_katalog_1216', 'titel', 'Josan-Assistent: Person auf Schicht einplanen', 'Wily: Person auf Schicht einplanen'),
  ('zwilling_schutz_regler', 'was', 'Filtre de paie de Josan : aucune ligne portant une racine de paie/absence n''est proposée au Tagesbericht', 'Filtre de paie de Wily : aucune ligne portant une racine de paie/absence n''est proposée au Tagesbericht'),
  ('zwilling_schutz_regler', 'was', 'zwilling_autonomie_grenze borne la ligne lue par Josan — lohn 1, ancres paie 2, geld 3, sinon 4', 'zwilling_autonomie_grenze borne la ligne lue par Wily — lohn 1, ancres paie 2, geld 3, sinon 4');

  -- ① les titres que le serveur écrit dans la Glocke
  for r in select * from (values
    ('josan_relais_stellen', '''Frage von Josan, für eine andere Stelle''', '''Frage von Wily, für eine andere Stelle'''),
    ('josan_wachen_pruefen', '''Josan erinnert dich''', '''Wily erinnert dich'''),
    ('smart_dauerauftraege_vorbereiten', '''Josan hat etwas vorbereitet''', '''Wily hat etwas vorbereitet''')
  ) x(fn, vorher, nachher) loop
    if (select count(*) from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = r.fn) <> 1 then
      raise notice '20261224008500 : % fehlt, übersprungen', r.fn; continue;
    end if;
    select replace(pg_get_functiondef(p.oid), E'\r', '') into v_def from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = r.fn;
    v_n := (length(v_def) - length(replace(v_def, r.vorher, ''))) / length(r.vorher);
    if v_n = 0 and position(r.nachher in v_def) > 0 then continue; end if;   -- schon so
    if v_n <> 1 then raise exception '20261224008500 : % steht % mal in %, erwartet 1 : nichts geändert', r.vorher, v_n, r.fn; end if;
    execute replace(v_def, r.vorher, r.nachher);
  end loop;

  -- ② les libellés, texte exact contre texte exact ; une ligne que quelqu'un a réécrite à la main reste la sienne
  for r in select distinct p.tabelle, p.spalte from pg_temp.wily_paare_1224 p order by 1, 2 loop
    if to_regclass('public.' || r.tabelle) is null then raise notice '20261224008500 : % fehlt, übersprungen', r.tabelle; continue; end if;
    execute format('update public.%I t set %I = p.neu from pg_temp.wily_paare_1224 p where p.tabelle = %L and p.spalte = %L and t.%I = p.alt', r.tabelle, r.spalte, r.tabelle, r.spalte, r.spalte);
    get diagnostics v_zahl = row_count; v_summe := v_summe + v_zahl;
  end loop;

  -- ③ les Abläufe du catalogue déjà rangés parmi ceux du Netz : nom et titre des pas. Leur classe de protection tient à une empreinte du nom :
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
      update public.netz_schutz_klassen k set fingerabdruck = md5((n.v ->> 'funktion_id') || '|' || (n.v ->> 'titel'))
        from jsonb_array_elements(r.schritte) with ordinality s(v, o) join jsonb_array_elements(r.schritte_neu) with ordinality n(v, o) on n.o = s.o
       where s.v ->> 'titel' is distinct from n.v ->> 'titel' and k.art = 'schritt' and k.element = r.id || '#' || (s.v ->> 'nr')
         and k.fingerabdruck = md5((s.v ->> 'funktion_id') || '|' || (s.v ->> 'titel'));
      update public.tagesbericht_ablaeufe a set name = coalesce(r.name_neu, a.name), schritte = coalesce(r.schritte_neu, a.schritte) where a.id = r.id;
      v_summe := v_summe + 1;
    end loop;
  end if;
  drop table pg_temp.wily_paare_1224;
  raise notice '20261224008500 : % Texte geändert', v_summe;
end
$do$;
