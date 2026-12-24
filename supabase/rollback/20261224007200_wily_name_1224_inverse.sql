-- INVERSE de 20261224007200_wily_name_1224 : les mêmes textes, avec leur nom d'avant. Rejouable.
do $do$
declare r record; v_oid oid; v_def text; v_n int;
begin
  -- die drei Glocken : nur der Titel, jede Funktion bleibt sonst Zeichen für Zeichen dieselbe
  for r in select * from (values
    ('public.josan_relais_stellen(text,text,text,jsonb,text,text)', '''Frage von Wily, für eine andere Stelle''', '''Frage von Josan, für eine andere Stelle'''),
    ('public.smart_dauerauftraege_vorbereiten(timestamptz)', '''Wily hat etwas vorbereitet''', '''Josan hat etwas vorbereitet'''),
    ('public.josan_wachen_pruefen(timestamptz)', '''Wily erinnert dich''', '''Josan erinnert dich''')
  ) w(f, alt, neu) loop
    v_oid := to_regprocedure(r.f); if v_oid is null then continue; end if;
    v_def := pg_get_functiondef(v_oid);
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n = 1 then execute replace(v_def, r.alt, r.neu); end if;
  end loop;
  -- die Namen in den Verzeichnissen : genau diese Texte, kein anderer
  for r in select * from (values
    ('jumeau_katalog_1216', 'ablauf_name', 'Einplanung über Wily', 'Einplanung über den Josan-Assistenten'),
    ('jumeau_katalog_1216', 'ablauf_name', 'Wily im Plan handeln lassen', 'Josan im Plan handeln lassen'),
    ('jumeau_katalog_1216', 'ablauf_name', 'Wily lernt aus Rückmeldungen', 'Josan lernt aus Rückmeldungen'),
    ('jumeau_katalog_1216', 'ablauf_name', 'Wily-Auftrag: Entwurf, Ja, Ausführung, Rückgängig', 'Josan-Auftrag: Entwurf, Ja, Ausführung, Rückgängig'),
    ('jumeau_katalog_1216', 'ablauf_name', 'KI-Modell für Wily ein- oder ausschalten (Chefin)', 'KI-Modell für Josan ein- oder ausschalten (Chefin)'),
    ('jumeau_katalog_1216', 'ablauf_name', 'Meldung über Wily senden', 'Meldung über den Josan-Assistenten senden'),
    ('jumeau_katalog_1216', 'ablauf_name', 'Wochenbild der Wily-Bilanz festhalten', 'Wochenbild der Josan-Bilanz festhalten'),
    ('jumeau_katalog_1216', 'titel', 'Frage an Wily im Wochenplan — Wily benachrichtigt', 'Frage an Josan im Wochenplan — Josan benachrichtigt'),
    ('jumeau_katalog_1216', 'titel', 'Wily (Tiroir) handeln lassen: Plan schreiben / zurücknehmen / benachrichtigen', 'Josan (Tiroir) handeln lassen: Plan schreiben / zurücknehmen / benachrichtigen'),
    ('jumeau_katalog_1216', 'titel', 'Wily: Einplanung zurücknehmen', 'Josan-Assistent: Einplanung zurücknehmen'),
    ('jumeau_katalog_1216', 'titel', 'Wily: Meldung senden', 'Josan-Assistent: Meldung senden'),
    ('jumeau_katalog_1216', 'titel', 'Wily: Person auf Schicht einplanen', 'Josan-Assistent: Person auf Schicht einplanen'),
    ('rechte_katalog', 'label', 'Wily-Bilanz sehen und anlegen', 'Josan-Bilanz sehen und anlegen'),
    ('rechte_katalog', 'label', 'Menü: Wily', 'Menü: Josan-Assistent'),
    ('rechte_katalog', 'erklaerung', 'Schaltet bei Wily die KI (Umformulierung durch das Sprachmodell) für alle ein oder aus. Wirkt nur, wenn der Schalter „smart.ki_knopf“ an ist.', 'Schaltet im Josan-Assistenten die KI (Umformulierung durch das Sprachmodell) für alle ein oder aus. Wirkt nur, wenn der Schalter „smart.ki_knopf“ an ist.'),
    ('rechte_katalog', 'erklaerung', 'Sieht den Menüpunkt „Wily“ und kann die Seite öffnen.', 'Sieht den Menüpunkt „Josan-Assistent“ und kann die Seite öffnen.'),
    ('rechte_katalog', 'erklaerung', 'Sieht in der Lage die Bilanz „Was hat Wily verhindert?“ und legt Momentaufnahmen an.', 'Sieht in der Lage die Bilanz „Was hat Josan verhindert?“ und legt Momentaufnahmen an.'),
    ('zwilling_katalog', 'bildschirm', 'Wily', 'Josan-Assistent'),
    ('zwilling_katalog', 'bildschirm', 'Wily (Mitarbeiter)', 'Josan-Assistent (Mitarbeiter)'),
    ('zwilling_katalog', 'bildschirm', 'Wily · Auftrag', 'Josan-Assistent · Auftrag'),
    ('zwilling_katalog', 'bildschirm', 'Wily · Frage', 'Josan-Assistent · Frage'),
    ('zwilling_katalog', 'bildschirm', 'Wily · Heute', 'Josan-Assistent · Heute'),
    ('zwilling_katalog', 'bildschirm', 'Wily-Band (auf jedem Schirm)', 'Josan-Band (auf jedem Schirm)'),
    ('zwilling_katalog', 'bildschirm', 'Wily-Vorwarnung', 'Josan-Vorwarnung'),
    ('zwilling_katalog', 'erklaerung', 'Wily a préparé un ordre côté serveur ; la personne l''accepte ou le refuse.', 'Josan a préparé un ordre côté serveur ; la personne l''accepte ou le refuse.'),
    ('zwilling_katalog', 'erklaerung', 'Wily avertit d''un point à venir et ouvre l''écran où il se traite.', 'Josan avertit d''un point à venir et ouvre l''écran où il se traite.'),
    ('zwilling_katalog', 'erklaerung', 'Wily ouvre la chaîne de remplacement pour une personne absente.', 'Josan ouvre la chaîne de remplacement pour une personne absente.'),
    ('zwilling_katalog', 'erklaerung', 'Wily ouvre pour l''employé le formulaire pré-rempli ; l''employé l''envoie lui-même.', 'Josan ouvre pour l''employé le formulaire pré-rempli ; l''employé l''envoie lui-même.'),
    ('zwilling_katalog', 'erklaerung', 'Wily prépare la décision de logement pour un chantier.', 'Josan prépare la décision de logement pour un chantier.'),
    ('zwilling_katalog', 'erklaerung', 'Wily prépare un ordre (écrire au plan, rappel, message) ; rien ne part sans le oui de la personne.', 'Josan prépare un ordre (écrire au plan, rappel, message) ; rien ne part sans le oui de la personne.'),
    ('zwilling_katalog', 'erklaerung', 'Wily relaie une question à la personne compétente, qui répond dans la cloche.', 'Josan relaie une question à la personne compétente, qui répond dans la cloche.'),
    ('zwilling_katalog', 'erklaerung', 'Wily signale sur l''écran courant un point à traiter ; la personne le traite ou le remet à plus tard.', 'Josan signale sur l''écran courant un point à traiter ; la personne le traite ou le remet à plus tard.'),
    ('zwilling_katalog', 'erklaerung', 'La Lage liste les questions relayées par Wily qui attendent la réponse de la personne.', 'La Lage liste les questions relayées par Josan qui attendent la réponse de la personne.'),
    ('zwilling_katalog', 'erklaerung', 'La personne annule un ordre exécuté par Wily (retrait du plan) ; un message déjà parti ne s''efface pas.', 'La personne annule un ordre exécuté par Josan (retrait du plan) ; un message déjà parti ne s''efface pas.'),
    ('zwilling_katalog', 'erklaerung', 'La personne demande à Wily de la prévenir quand un événement se produit.', 'La personne demande à Josan de la prévenir quand un événement se produit.'),
    ('zwilling_katalog', 'erklaerung', 'La personne demande à Wily de préparer quelque chose régulièrement ; chaque préparation attend son oui.', 'La personne demande à Josan de préparer quelque chose régulièrement ; chaque préparation attend son oui.'),
    ('zwilling_katalog', 'erklaerung', 'La personne juge la réponse de Wily ; un non réduit ce type de proposition.', 'La personne juge la réponse de Josan ; un non réduit ce type de proposition.'),
    ('zwilling_katalog', 'erklaerung', 'La personne répond par écrit, dans la cloche, à une question relayée par Wily.', 'La personne répond par écrit, dans la cloche, à une question relayée par Josan.'),
    ('zwilling_katalog', 'erklaerung', 'La personne valide ou corrige la façon dont Wily a compris sa phrase.', 'La personne valide ou corrige la façon dont Josan a compris sa phrase.'),
    ('zwilling_katalog', 'erklaerung', 'Sur oui, Wily demande à un employé s''il est disponible ; la réponse revient à l''Einsatzleitung.', 'Sur oui, Josan demande à un employé s''il est disponible ; la réponse revient à l''Einsatzleitung.'),
    ('zwilling_katalog', 'erklaerung', 'Sur oui, Wily envoie un rappel ou un message à la personne nommée.', 'Sur oui, Josan envoie un rappel ou un message à la personne nommée.'),
    ('zwilling_katalog', 'erklaerung', 'Sur oui, Wily écrit une personne dans une ligne libre d''une vacation du Wochenplan (contrôle ArbZG bloquant).', 'Sur oui, Josan écrit une personne dans une ligne libre d''une vacation du Wochenplan (contrôle ArbZG bloquant).'),
    ('zwilling_katalog', 'erklaerung', 'Un mot proposé pour le vocabulaire de Wily est accepté ou refusé avec motif ; tout le bureau en est informé.', 'Un mot proposé pour le vocabulaire de Josan est accepté ou refusé avec motif ; tout le bureau en est informé.'),
    ('zwilling_katalog', 'erklaerung', 'Un utilisateur propose un mot et son sens pour que Wily le comprenne.', 'Un utilisateur propose un mot et son sens pour que Josan le comprenne.'),
    ('zwilling_katalog', 'ausloeser', 'Frage eines Kollegen über Wily', 'Frage eines Kollegen über Josan'),
    ('zwilling_katalog', 'ausloeser', 'Satz an Wily', 'Satz an Josan')
  ) w(tab, spalte, alt, neu) loop
    if to_regclass('public.' || r.tab) is null then continue; end if;
    execute format('update public.%I set %I = $1 where %I = $2', r.tab, r.spalte, r.spalte) using r.neu, r.alt;
  end loop;
end
$do$;
