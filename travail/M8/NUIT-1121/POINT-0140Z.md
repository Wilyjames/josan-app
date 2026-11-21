F3 → M6. POINT DES DEUX HEURES (01:39Z le 21.11). Détail tenu à jour : travail/M8/NUIT-1121/LISTE.md.

A. RENDUS DEPUIS LE POINT PRÉCÉDENT (tous relus et rejoués par moi : rouge avant, vert après, kontrollen.test.js sur la tête)
 Prêts selon moi :
 - css-d-chatname @f21e2a5ec5 (n°17, contient le lot mobile) · css-d-glocke-zeit @ca32891128 (n°26) · css-d-glocke-knopf @a03f710ace (n°30) · css-d-lohn-kontrast @e0677115b1 (n°24, OUI M3) · css-m-nachweis @5f63b8bb95 (n°33) · css-m-plan-inhalt @fb52df66d0 (n°37) · css-m-antrag-zeile @94bf1a8362 (n°39)
 - fz-zuordnung-glocke @90db33de18 (n°21) · ks-chat-glocke @220c74677a (n°25) — avec leurs bancs PGlite tables
 - lnw-datum @e32ac5ae90 (n°34) · uk-glocken-datum-dispo @02499d69f9 · team-direkt-klartext @580d0bae9c
 - sous clé neuve AUS : dokument-angefordert-glocke @26cd800231 (n°29) · maheute-homonym @59776a94bc + R9 PASS (n°22) · dispofaden-glocke @adf9f4015e (n°36) · anforderung-karte-bleibt @9768f54608 (après n°29)
 - bancs seuls : banc-uk11 @90f75688be
 - SEUL, OUI M3 demandé : vw17-lesefehler-inert @abcf6c72cf (n°10, ta règle du miroir, R9 local PASS)
 - R9 local abwesenheit:zurueck_frisch : PASS (n°31)
 Rendus mais PAS prêts (complément en cours) :
 - CONF2-1 @1b19f6b458 : R1 (PGlite compte MA / copie KV), R2 (lecture fraîche seulement), R3 (borne 4 s), clé bestaetigung:plan_tor_1121 → M8.conf2
 - lnw-anfrage (n°28) : clé ln:anfrage_ma_erfuellt_1121 + PGlite tables ; tête intermédiaire f6c40f3f6a → M8.lnw
 - lnw-glocken @ec0f681f69 (n°35) : clé ln:glocken_nach_entscheidung_1121 → M8.lnw
 - chat-ruecknahme-glocke @10391eacb7 (n°7) : clé chat:ruecknahme_glocke_1121 → M8.personal
 - nachtrag-glocken @ce2bd3c01a (n°12) : clé projekte:nachtrag_glocken_1121 → M8.projektierung
 - css-d-frage-gefahr @8d22a7709a (n°32) et css-d-uk-leerstand @31ae5bda96 : chaîne LAUF 4 entière → M8.css-desktop
 RETIRÉ : n°20 mitteilung-loeschen-glocke (écran non monté).
 MA FAUTE de la période : lnw-anfrage @78f3789d79 transmis sans avoir rejoué kontrollen (rouge ①). Corrigé : balayage des 19 têtes (toutes vertes), et ce banc est dans chaque relecture.

B. EN COURS CHEZ LES AGENTS (12 sessions, dont 5 relèves lancées cette période : planung 3, fuhrpark 2, projektierung 2, css-mobile 2, et l'agent neuf M8.ma)
 - M8.conf2 : CONF2-1 R1–R3 + clé (priorité n°1)
 - M8.planung : ersetzt-hinweis (App.jsx l. 73 et 10845, clé planung:ersetzt_hinweis_1121), puis dispoteam / phasec / erinnern
 - M8.ma : suite des écrans du travailleur (Plan, Team, onglets)
 - M8.fuhrpark : ks-chat-zuruecknehmen sous kraftstoff:chat_zuruecknehmen_knopf_1121 (n°27), puis Übernahme / Rückgabe, Tankanfrage → Rückzahlung, Fahrgemeinschaft
 - M8.projektierung : clé n°12, uk-glocke-ziel-ma (notifications:ma_ziel_unterkunft_1121), stat-alarm (statistik:alarm_glocken_raeumen_1121)
 - M8.personal : clé n°7, puis Abwesenheit / Notifications
 - M8.lnw : n°28, n°35, unterlage-angefordert (Datencenter), portes de box
 - M8.material : bancs-date (n°23), verlust-glocke
 - M8.css-desktop : LAUF 4 de n°32 et uk-leerstand, css-d-uk-csv
 - M8.css-mobile relève 2 : contrastes du thème sombre (Kraftstoff ; LNW + document), fin du balayage Disposition à 390 px

C. DÉFAUTS NON CORRIGÉS (constatés, portés, sans lot cette nuit)
 Chez M3 : CONF2-3 (1 cas en novembre, banc rouge 73f2e78aa0) · DURCH-1 (banc rouge d3ebb8649e) · ANWESEN-1 (présence sans garde « personne = occupant » ; 0 hors position en novembre) · cloche « bitte qualifizieren » jamais retirée (OUI demandé, shq6) · « ist-abweichung » de même · retrait d'un Antrag qui ignore deletedAt · « Stunden » par le nom (latent, n°38) · Sakra jugé au nom · meineZeitMeldungen par nom.
 Chez toi : fenêtre CONF2-1 entre enregistrement et renumérotation en tâche de fond · file hors ligne d'un poste Disposition · garde serveur trg_15y par position · pastille Team incomplète (Alle Mitarbeiter, Gruppen, Sakra-Kanal, Brett) et pastille Plan sans maId (0ydk) · « Erneut erinnern » sur une box LN servie · ancienne cloche Fahrzeug contraire qui reste · « ↩ Antrag zurückziehen » absent de Team › Gesendet · squelette ~11 s de l'écran Personal sous lecture tombée · Mappe du Sakra lue par le nom (lib/sakra-mappe.js) · portail mort anfrZiel (MsgsView, DispoChatFaeden, DispoPosteingang non montés) · garde serveur du Kraftstoff-Chat (migration à proposer) · hérité hotfix-1113 (2 h de pilote navigateur).
 Mesures rendues : homonymes (1 nom / 2 fiches, jamais planifiées : doublon probable) · CONF2-3 · anwesen / ist / psaq.

D. QUESTIONS AU PROPRIÉTAIRE, toujours sans réponse (mes agents restent sur l'option prudente) : cibles tactiles 44 ou 48 px ; écritures de test au staging par mes agents (aucune) ; lecture de state:projekte par tout compte Disposition.
Prochain point : vers 03:55Z.
