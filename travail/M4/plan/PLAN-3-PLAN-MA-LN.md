# PLAN 3 — PLAN · DISPO · MITARBEITER · KOMMUNIKATION · DOKUMENTE (LN, QM, Notation, CSS)

Lecture seule, 14.11. PROD = origin/coord/train-ecrans-5 @86cba9abef. 39 = origin/a/train39b-1113 @536a7f2678.
Sources lues : AUDIT-TRAIN1-37 (C–G), AUDIT-ORDRES-M4, AUDIT-M3-CONTENU, DECOUPE-M4-SYNTHESE, M5-FINI, M3-FINI + M3-fini/, OUBLIS-PAR-CONTENU, ORDRES-LOT-13..19, AUDIT-MIGRATIONS-OUBLIS.
Contrôles faits ici : `git merge-tree --write-tree` contre la prod ET contre le 39 pour 75 branches ; fichiers à jeton par `git diff merge-base..branche` ; nombre de lignes App.jsx / styles.js / backup.js de chaque branche à jeton (toutes à 22520 / 21440 / ≤ 2307 : règle « remplacer, jamais ajouter » tenue).
Mots : « conflit docs » = seulement des registres générés (WORTLAUT, ANKER, LIENS, manifest-abweichungen) : régénérés au gel ou fusion par clé, pas de code à réécrire.

Règle de classement :
- **39** = déjà dans le 39 (dit ce que le 39 apporte), ou « 39+ » : branche rendue pour le 38/39, **0 conflit** contre le 39 (même docs), **aucun jeton**.
- **40** = fini, se fusionne proprement (au plus conflit docs), wagons en parallèle ; s'il touche un fichier à jeton, il passe dans la file des jetons.
- **41** = fini, en conflit de code : réécrire sur la tête du jour, par couloir.
- **42** = jamais écrit, ou WIP, ou écran à fabriquer avant allumage.
- **43** = allumage d'un interrupteur.

Couloirs (zones disjointes, détail en fin de fichier) : **C-PLAN**, **C-MA**, **C-KOMM**, **C-LN**, **C-QM**, **C-CSS**. « — » = pas de couloir (train 39/40/43).

## Comptes
- Train 39 : 17 (10 déjà dans le 39, 7 « 39+ » à ajouter sans conflit ni jeton).
- Train 40 : 19. Train 41 : 52. Train 42 : 22. Train 43 : 13 (dont ArbZG laissé éteint).
- Total : 123 lignes, doublons fusionnés. 6 couloirs, 9 fenêtres. File des jetons : 33 passages.

## Tableau

| n° | item (ce que ça fait) | sources | conflit avec la prod | fichiers (zone) | jeton ? | migration ? | interrupteur | écran à fabriquer / contrôler (CSS) | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| P01 | T48 Bautagebuch v2 : le journal de chantier par entrée, côté serveur | m3/t48-38-1113 @417d1ba4af (dans le 39 c7399935ec) ; doublon ancien m1/ba-20-t48-v2-1113 @5eb5aae7b2 (432260, remplacée) | — (dans le 39) | src/modules/bautagebuch | non | oui : 432760 t48_bautagebuch_eintrag (dans le 39) | doku:bautagebuch AUS | Bautagebuch Büro + bouton MA, 390/1280, clair/sombre | — | 39 | — | M |
| P02 | T01 : la déclaration d'Arbeitsunfall part en file d'attente hors ligne | m3/t01-warteschlange-38-1113 @3023b2b2ae (39 d3f671a8a5) | — | src/modules/arbeitsunfall | non | non | ma:arbeitsunfall AUS (déjà livré) | ArbeitsunfallMelden hors ligne | — | 39 | — | P |
| P03 | D11 mineurs : « Abmelden » par ancre schale-abmelden ; marque « réaction vue » sans e-mail + CSS mort .dt-push (dispoteam m-k/m-l) ; ANC1 m-4 ; K2 témoin ⑥ ; ln-ml1 option (i) ; faul n-2 | m2/d11-39-1113 @95dd62a6b1 (39 c28e43e91e) | — | dispoteam, ln/management.js, App.jsx (jeton n°3 déjà posé) | déjà posé | non | — | coque téléphone (Abmelden) | — | 39 | — | P |
| P04 | lot j : TeamChat et MitteilungenZentrale en nurLesen={false} explicite | m2/lot-j-39 @cbc4410971 (39 c28e43e91e) | — | chat | déjà posé | non | — | — | — | 39 | — | P |
| P05 | ba-01-ma V-18/19 : « Heute » transmet abschnitt, onTeamGruppe, onBrett (Heute ouvre Team et Brett) | m1/ba-01-ma-39-1113 @c59c229e75 (39 ef9e8c791d) | — | App.jsx (jeton n°8 posé) | déjà posé | non | — | MA Heute → Team / Brett | — | 39 | — | P |
| P06 | A2-ma-19 et ANCIENS A3 : au téléphone, le Bereich ouvert revient dans le cadre de la rangée | m1/a2-ma-fix-1113 @83b62c0d26 ; m1/a2-ma-anciens-39-1114 @e7a7347fe5 (39 536a7f2678) | — | gemeinsam/ModulBereiche | non | non | — | rangée des Bereiche à 390 (nav37 fait) | — | 39 | — | P |
| P07 | T36 W3 : MsgsView sort d'App.jsx ; ✎/🗑 seulement sur ses propres messages | m3/t36-w3-38-1113 @495ece9540 (39 354fa246b7) | — | src/modules/mitteilungen | déjà posé | non | komm:nur_eigene_nachrichten AUS | Mitteilungen, fil ouvert | — | 39 | — | M |
| P08 | D10 Stunden v5 du MA : banc témoin, le code est déjà couvert par maDesign2 | m1/d10-stunden-v5-1113 @0a613eb054 (39 974e2ca0ca) ; ancien coord/ma-v22-dispo | — | maDesign2 (banc) | non | non | — | — | — | 39 | — | P |
| P09 | D25 ba-06 aup-uk-01/02, dt-01, B3 | m3/ba06-b3-38-1113 @59dc6c7b3d (39 783a1d0973) | — | modules (ba-06) | non | non | — | — | — | 39 | — | P |
| P10 | Josan G3 : portes d'Antrag (ANTRAG_TUER_ARTEN) — partagé avec le plan Josan | m3/josan-g3-38-1113 @df757e4e47 (39 11726733ea) | — | App.jsx (jeton n°10 posé) | déjà posé | non | josan.antrag_arten AUS | Anträge | — | 39 | — | P |
| P11 | Zentrale à 390 px : bande sans débordement (voile collant, bagues remises à zéro) — le « CSS LN bloqué » | m4/hotfix-zentrale-390-1114 @8d266b1e65 | non (0 contre prod et 39) | gemeinsam/ZentraleBand.jsx + .css | non | non | — | Zentrale 390 (« défauts vus : 0 » déjà fait) | — | 39+ | — | P |
| P12 | V-19 à 1440 : la section PSA dépliée vient à l'écran | m1/ba-01-ma-39-1113 @24ddf42099 | non (0/0) | ma (MaPlan) | non | non | — | MA Plan › PSA à 1440 | P05 | 39+ | — | P |
| P13 | T28 : 25 listes vides disent « nicht geladen » quand la source tombe | m3/t28-39-1114 @96ccacf84f (contient t28-37, t28-38) | non (0/0) | statistik, GfCockpit, quelleGefallen.js | non | non | — | états vides, réseau coupé | — | 39+ | — | M |
| P14 | T31/T32 reste : étiquettes reliées aux champs, lignes au clavier | m3/t31-t32-reste-38-1113 @133a11abf9 | non (0/0) | gemeinsam/barrierefrei, ZentraleKopf, antraege, fuhrpark, kraftstoff | non | non | ui:barrierefrei, ui:zentrale_kopf AUS | clavier + lecteur d'écran | — | 39+ | — | M |
| P15 | l-revue-b n°48–59 : correction sans ligne refusée (zeilenIndex) ; même nom = même responsable ; retour garde le 1er auteur ; placeholder remesuré ; refus du canal dit ; « Ost »/« Ost 2 » ; heure ≠ nom ; rôle inconnu ≠ original ; instants comparés ; immatriculation bornée ; passwortFehlerText unique ; n°39/41 sous interrupteur | m2/l-revue-b-39-1113 @9a17bb3528 ; doublons a/l-revue-b-1111 @4751b27e6e, m2/train33-candidat-1111 @5bef8e723a (n°48–54), m2/zero-pr-dispo-l-04-1111 @fb45682837 (n°48–54) | non contre le 39 (0) ; oui contre la prod (docs) | src/lib/dokument, champs, temps réel | non | non | dokumente:schon_unterwegs_streng AUS | Dokumente (correction, Versenden, Rückmeldung) | — | 39+ | — | M |
| P16 | Stammdaten à 390 px : tableaux Funktionen en cartes ; plus de toast par-dessus « Baustelle → Büro » ; 2 tailles en jeton + virgule allemande (design-stamm-5) — partagé avec le plan Stammdaten | m2/a2-stamm-39-1114 @a485d738d5 ; m2/a2-durch-a1-1114 @bf1a0b78dc ; m3/design-stamm5-39-1113 @568eb9e620 | non contre le 39 (0, et 0 entre elles) | stammdaten/StammdatenSchirm.jsx | non | non | — | Stammdaten 390 | — | 39+ | — | P |
| P17 | A6 : ErloesSchirm en cartes à 390 px (une carte par jour) | m2/a6-erloes-karten-39-1113 @bfa73a1ede | non (0) | ln/components/ErloesSchirm.jsx | non | non | — (déjà fait sous EIN par ErloesMehrfach) | Erlös 390 | — | 39+ | — | P |
| P18 | D5 ma-erreichbarkeit + hotfix Schicht mi-5 : « Plan senden » exact par cellule (state:wa_ohne, reçu par cellule, homonymes, « ohne Akte », marques « nicht gesendet »/« Änderung nicht gesendet ») ; MaPlan et Bestätigung par maId ; refus journalisés ; « Letzte Erinnerung gesendet am » ; Urlaub-Freigaben « wird geprüft / Prüfung nicht möglich » ; renommage emporte wa_ohne ; wa_ohne dans BACKUP_KEYS | m1/ba-22-d5-39-1113 @a25007278a + m1/ba-18-d5-mig-39-1113 @119849b2d2 ; remplace coord/ma-erreichbarkeit-t25b @bd4bb0f556, coord/hotfix-schicht-mi5-t25b @b978a16a34, coord/ma-erreichbarkeit*, coord/hotfix-schicht-mi5*, coord/notif-a3, coord/mae-pose* | docs seulement (manifest, ANKER, rechte-saat, fixture) ; contre le 39 : manifest seul | einsatzsteuerung, bestaetigung, ma, verwaltung/hooks, App.jsx, backup.js | **App.jsx + backup.js** | oui : 432940 wa_ohne_schluessel, 432950 wa_ohne_umbenennen | mae:client AUS | Wochenboard (marques), liste WhatsApp, MaPlan, renommage | — | 40 | — | G |
| P19 | E7 QCM serveur : « Meine Dokumente » (le MA voit ses pièces dans « Meine Nachweise ») ; vue Dispo de state:notation = résumé sans texte ; le serveur refuse de changer un Notenpunkt sans sonder.note_korrigieren ; + 432990 Büro-Überlappung (paie) et 433010 K1 session MA par type de compte (droits) | m1/e7-qcm-1113 @b6f33ab042 (reprend feat/qcm-nb1, fix/cockpit-k4-k26, feat/qcm-los-b2, fix/ma-schutz-mitarbeiter, fix/k3-ma-dokumente part 04-1) | docs seulement ; contre le 39 : manifest seul | migrations, ma-profil (Meine Nachweise) | non | oui : 432970, 432980, 432990, 433010, 433050 | — | MA Profil › Meine Nachweise ; Wochenplan sous profil Material (comparaison de candidats) | — | 40 | — | M |
| P20 | T05 Heures du MA : « Tag nachmelden », « Reklamieren », « Zeiten bestreiten », liste « Meine Meldungen », décision au bureau | m1/ba-21-T05-37-1113 @2fc7d0d5d7 ; ancien m1/ba-13-t05-1112 @edf999fc08 (même fonction) | docs seulement | maDesign2/stunden (Stunden.jsx, ZeitMeldung.jsx) | non | non | — | MA Stunden, Meine Meldungen ; bureau (Dispo, Lohn) | — | 40 | — | M |
| P21 | A2-plan-14 « Kästen neu zuordnen » : après un « Kasten duplizieren » fini en « anders », la copie est retrouvée par ses sids | m2/a2-plan-14-1113 @117606bb42 | non (0/0) | lib/duplikatNeuZuordnen.js, App.jsx | **App.jsx** | non | planung:duplikat_neu_zuordnen AUS | Wochenplan, Duplizieren | — | 40 | — | M |
| P22 | T51 W1 : pastille Projekt·Los sur le Kasten et facette « Projekt » du filtre du Wochenplan | a/u-app3-t51w1-1112 @4d9eb12055 (le doublon m1/ba-23-T51-37 ne se reprend pas) | non (0/0) | einsatzsteuerung, App.jsx | **App.jsx** | non | — | Wochenplan (Kasten, filtre), 390/1280 | — | 40 | — | P |
| P23 | Plan senden : l'avis d'affectation pointe sur le premier JOUR travaillé (F-PLAN-11) | m1/ba-02-avis-tag-1111 @07776d297c (même règle dans m2/l-audit-mix-39, laissée au plan Stammdaten) | non (0/0) | einsatzsteuerung/planStille.js | non | non | — | avis MA | — | 40 | — | P |
| P24 | Entscheidungen : « Unvollständig gezählt » nomme la source muette par le libellé du menu (BA07-F6) | m1/ba-02-f6-quelle-1111 @b50ebcd30f | non (0/0) | koordination/Entscheidungsfeld, quelleLabel.js | non | non | — | Entscheidungen | — | 40 | — | P |
| P25 | Schicht ajoutée après l'envoi : le client juge comme le serveur (plus confirmable par le MA) | m2/fix-nach-versand-client-1111 @6578e2aa0a | non (0/0) | bestaetigung, planSenden.js, maDesign2/plan | non | non | schicht:nach_versand_streng (clé serveur, lue par le client) | MA Plan, SchichtBestaetigung | — | 40 | — | P |
| P26 | HOTFIX-ECRANS bureau lot 3 : champs et petits gestes à 44 px | a/hotfix-ecrans-bureau-1111 @d478431b3a | non (0/0) | src/styles/bueroEcrans.js | non | non | — | bureau 1280 + tablette | — | 40 | — | P |
| P27 | perf-plan-2 : une lecture de domaine du Verlauf réutilise la lecture entière en vol (Wochenplan) | a/perf-plan-2-verlauf-1111 @78bc3693bc | non (0/0) | lib/verlaufTabelle.js | non | non | — | — | — | 40 | — | P |
| P28 | lot j : le rappel WhatsApp nomme la section PARAMETER (et non ZUGRIFF) | a/u-app1-j-1111 @a00889dcc4 | non (0/0) | App.jsx | **App.jsx** | non | — | — | — | 40 | — | P |
| P29 | Anträge et Tausch : un refus motivé ne se rouvre pas sans motif ; un Tausch rejoué relance le balayage « entfallen » | m1/c-antraege-1111 @4ddda92845 | banc seul (lauf500.familie10) | antraege | non | non | — | Anträge | — | 40 | — | P |
| P30 | Team au téléphone : le geste Retour ferme le fil et reste dans Team | m2/zero-p077-2-team-retour-1111 @578709f1b7 | banc seul | dispoteam/komm | non | non | — | Team 390 | — | 40 | — | P |
| P31 | Sonde « 15 fils × 390/820/1440 sans débordement » | a/rev-mateam-1111 @ebbae51d4b | non (0/0) | bancs | non | non | — | — | — | 40 | — | P |
| P32 | Nachweis-Paket : dit la période réellement couverte ; case « alle Wochen dieser Baustelle im Zeitraum » (BA06-B4) ; + B5 kontoNeu (paie) | m1/ba-06-buero-1111 @507bf01d02 | banc seul | datencenter/Nachweis-Paket, verwaltung | non | non | — | Datencenter › Nachweis-Paket | — | 40 | — | P |
| P33 | u-app3-e : MA « Tankbelege konnten nicht gelesen werden » au lieu du silence ; abandon du motif de Storno remet l'ancien statut ; ZertPflege demande avant de supprimer un Nachweis | a/u-app3-e-1111 @8e6e0f5c5e | non (OUBLIS §1) | App.jsx, verlauf/aktionen.js | **App.jsx** | non | plan:storno_grund_pflicht AUS | MA Heute (Tank), Plan (Storno) | — | 40 | — | P |
| P34 | Push : le lien profond /?notif=<id> encode l'id (+ & #) | m2/zero-n2-push-1111 @60693b6cce | non | supabase/functions/push-dispatch | non | non (Edge à redéployer par le propriétaire) | — | ouvrir une cloche depuis le push | — | 40 | — | P |
| P35 | Fil d'Ariane plus facile à la souris (17,8 → 24 px) | m3/css-navfaden-1112 @f14222bbc0 | non (0/0) | composant NavFaden + feuille | non | non | — | fil d'Ariane 1280 | — | 40 | — | P |
| P36 | « Gemeldet als » à 390 px : équipe du Kasten en 2 colonnes, .nwahl-refus borné | m2/s-wagons37b-gemeldet390-38-1113 @faf9dfb1ab | non (0/0) | styles.js (1 ligne), dispo.js | **styles.js** | non | — | Kasten 390 | — | 40 | — | P |
| P37 | Wochenplan dispo-saldo : grille sans hauteur bornée (plus de poignée .wm-resize) ; Kasten ouvert collé en bas dès 600 px ; « HEUTE » dans sa case ; Saldo lisible clair/sombre ; bouton J ne couvre plus le Kasten | coord/dispo-saldo-wochenplan @561e628e7f (base 08.11) | **oui** (App.jsx, styles.js) | App.jsx, styles.js | **App.jsx + styles.js** | non | — | Wochenplan 390, 600, 667×375, 1280, clair/sombre ; 173 boutons du Kasten non couverts | — | 41 | C-PLAN (+ jeton) | M |
| P38 | Plan senden au téléphone : le dépliant s'ouvre seul quand quelqu'un attend ; signal « 📨 Plan noch nicht gesendet (n) » qui mène au bouton | m1/ba-02-plan-gesendet-1111 @2e4974398f ; doublon m1/ba-02-dispo-1111 @f5d21f9261 (+ BA07-F6 = P24) | **oui** (PlanSendenKnopf.jsx) | einsatzsteuerung/components | non | non | — | Plan senden 390 | P18 (même composant) | 41 | C-PLAN | P |
| P39 | Phrase d'aide « Planen ist still — senden ist dein Klick » sur le bouton d'envoi (5 langues) | hotfix-plan-senden-ux @f3ed775a8f | **oui** | PlanSendenKnopf.jsx, styles.js (.plansend-h), i18n | **styles.js** | non | — | barre du haut du Plan 1280 | P38 | 41 | C-PLAN (+ jeton) | P |
| P40 | Plansperre côté client : case posée sur le type ÉCRIT au magasin (F-PLAN-01) ; homme sans fonction = Helfer (02) ; retour arrière d'une Zuordnung de Rechnung (08) ; kiFluss au jour de Berlin (T-04) ; refus « nicht_planbar » des tables et de la voie KV en phrase allemande | m2/fix-plan-1111 @93d48d7f6d ; m2/fix-plansperre-client-2-1111 @b7cd07dc23 (contient fix-plansperre-client-1111 @52fd805ddb) | **oui** (planung.js, plansperreLage.js, verwaltung/repository.js, kiFluss.js) | data/repositories/planung.js, verwaltung/plansperreLage.js, assistent/kiFluss.js | non | non | plan.sperre_serveur, plansperre.je_funktion, funktion.code_normalisieren AUS (P96) | écran « PLANSPERRE — JE FUNKTION », refus au Wochenplan | — | 41 | C-PLAN | M |
| P41 | Semaine archivée côté client : ne revient ni par plan:index ni par la copie KV ; texte « Diese Woche ist archiviert… » | m2/zero-plan-woche-archiv-1112 @a3d89a4320 ; m2/t14-union-archiv-1112 @efc1a78605 | **oui** (planung.js) | data/repositories/planung.js | non | **NE PAS fusionner** 429970 (remplacée par 402100 + 432890 posées) | planung:archivierte_woche_gesperrt (déjà au catalogue) | Wochenplan, semaine archivée | P40 (même fichier, à la suite) | 41 | C-PLAN | P |
| P42 | A2-plan-09 : règle de nuit légale ArbZG (23–6 h Berlin, > 2 h, moyenne 4 semaines) — code posé ÉTEINT | m2/a2-plan-09-nacht-1113 @a51c55cd1f | **oui** (arbzgSchreiben.js, arbzgZelle.js, vorwarnen.js) | src/lib/arbzg*, assistent | non | non | clés ArbZG : restent AUS (ordre du propriétaire) | aucun (rien ne s'allume) | P21 (FAUTE-14 déjà dans P21) | 41 | C-PLAN | M |
| P43 | W1 perf : une seule lecture du Verlauf à l'ouverture du Wochenplan (porte serveur verlauf_seite_brut) | a/w1-verlauf-lib-1112 @3600fbe41b ; m3/perf-w1-verlauf-1112 @2331a52873 | **oui** (verlaufTabelle.js, manifest) | lib/verlaufTabelle.js, migration | non | oui : verlauf_seite_brut, **numéro neuf** (431200 réservé, jamais posé) | — | ouverture Wochenplan (mesure) | P27 | 41 | C-PLAN | M |
| P44 | PlanungsPanel et assistant : statusVon passé au Planungsassistent (refus de la semaine) ; kontoId = compte qui demande ; verlaufAkteur d'un compte bureau porte maId ; Bereitschaft reçoit les conducteurs possibles (RETEST-216) ; session MA porte maId (T-08) ; mot de passe 10 caractères (T-02) | a/u-app3-h-1111 @b58306c489 (contient f @cfbed27255 et g @41c9d8a499) ; a/u-app3-d-1111 @204b040fc4 (AV-18, A#41 : autres plans) | **oui** (App.jsx ; echtzeitKarte.js à ne pas toucher) | App.jsx (PlanEdit, PasswordModal), einsatzsteuerung | **App.jsx** | non | lecture read_from (mot de passe) | Planungsassistent, Bereitschaft | — | 41 | C-PLAN (+ jeton) | M |
| P45 | addWeek demande confirmation (année + KW) pour une semaine à plus de 12 mois | a/u-app1-wochejahr-1111 @f2a35d32b1 | **oui** (App.jsx) | App.jsx | **App.jsx** | non | read_from (nom sur la branche) | Wochenplan › neue Woche | — | 41 | jeton seul | P |
| P46 | Cockpit/Plan (l4c-d1) : puce de présence colorée selon l'état ; suppression de ligne refusée = arrêt avant le geste ; retrait de confirmation : cloche à id stable ; antworten sans objet arrive à la garde | l4c-d1 @17d296bb40 (l4c-d1-b = doublon) | **oui** | App.jsx (Cockpit, PlanEdit, WhatsAppExport), zeitbefund/logic.js, einsatzsteuerung/repository.js | **App.jsx** | non | — | Cockpit Dispo, Plan | — | 41 | C-PLAN (+ jeton) | M |
| P47 | qcm-p1 : « offen » en orange au tableau des confirmations ; profil lecture seule voit « qui planifie » ; option « ouvrir sur le Wochenplan » ; phrase de conservation des messages Dispo ; liste des remplaçants sous le plan | feat/qcm-p1 @0f9e1de2c1 | **oui** | bestaetigung, einsatzsteuerung (praesenzSchlag, ErsatzListe), schale/startWahl, chat/postAufbewahrung, App.jsx, roles.js | **App.jsx + roles.js** | non | — (startWahl désactivé par défaut) | UnbestaetigtBoard, Wochenplan, Profil Dispo | — | 41 | C-PLAN (+ jeton) | M |
| P48 | Bestätigung : une absence sur un jour FUTUR confirmé met la mission en « abgelehnt » | feat/qcm-m1 (part absenz) | **oui** | bestaetigung/absenz.js, repository.js | non | non | — | Bestätigung / Wochenplan | P18 | 41 | C-PLAN | P |
| P49 | Cloche « Schicht » sans cible : seulement « Im Plan öffnen » | fix/cockpit-k11-schichtglocke @1db3e476be | **oui** (1 fichier) | notifications/logic.js | non | non | — | cloche MA « Neue Schicht » | — | 41 | C-KOMM | P |
| P50 | Scripts du plan : notes de case qui changent de semaine (sauvegarde, comptage) ; identité des personnes dans les cases par étapes | feat/qcm-los-d2 (notizenWochenwechsel, personenIdentitaet) | **oui** | src/lib/planung, scripts/qcm | non | non (backfill 123400 : abandonné) | — | aucun (scripts) | — | 41 | C-PLAN | M |
| P51 | Import d'une semaine Dispo sans créer de fiche (option anlegen:false) | w-kw44-dispo | **oui** | lib/dispo/wocheErsetzenPlan.js, scripts/dispo | non | non | option anlegen | aucun (outil) | — | 41 | C-PLAN | P |
| P52 | Verlauf : akteur = la personne (adresseGeaendert, fahrzeug_dokument_angelegt, kanal senden) ; demande de correction « feld » sous le droit dateien | t10-gs-audit | **oui** | einsatzsteuerung/repository.js, fuhrpark/repository.js, ln/kanalRepository.js, lib/dokument/ablage.js | non | non | — | Verlauf, Dokumente | P15 (ablage.js) | 41 | C-PLAN puis C-LN | P |
| P53 | Ancres de test manquantes (Kasten nommer, konto-passwort, ma-profil-foto, Papierkorb Anträge, notation-key…) | l4c-anc1, l4c-anc1-b, l4c-anc2 @8b5d5c553e | **oui** | App.jsx, StammdatenSchirm, SonstigeAntraege, StellungnahmeBereich | **App.jsx** | non | — | aucun | — | 41 | jeton seul (+ C-QM pour notation) | P |
| P54 | Baustelle renommée dans le Wochenplan : coordonnées vérifiées et adresse du Kasten suivent — partagé Stammdaten | a/u-app1-adrfelder-1111 @bfd3fd892d (+ VT2609 #15 de m2/l-audit-mix-39) | **oui** (App.jsx) | App.jsx (PlanEdit) | **App.jsx** | non | — | Wochenplan › renommer | — | 41 | jeton seul | P |
| P55 | MA-Anträge : « Zurückziehen » d'une demande ouverte ; motif du refus/Rückfrage lu + « Antworten » ouvre le fil ; « Bis » ≥ « Von » ; formulaire Urlaub téléchargé dans l'app installée | fix/k3-ma-antraege @f46eb0af62 | **oui** | abwesenheit (maAntragListe, MaAntragAktionen), App.jsx (MaAntraege, AntragModal), styles.js (.ma-antrag-aktionen) | **App.jsx + styles.js** | non (porte MA serveur à vérifier : 428510, 420200) | — | MA › Anträge, 390 | — | 41 | C-MA (+ jeton) | M |
| P56 | AU nachreichen : le MA dépose l'AU de sa Krankmeldung ; cloche « AU eingegangen » ; une AU posée n'est jamais remplacée | fix/ma-au @c051df0b05 = 02-H1 de fix/k3-ma-antraege | **oui** | abwesenheit (maAu, MaAuNachreichen), App.jsx (MaAntraege, chemin hors ligne) | **App.jsx** | non (trg_15 le permet) | — | MA › Anträge › Krankmeldung sans AU | P55 | 41 | C-MA (+ jeton) | P |
| P57 | Profil MA : mot de passe en allemand ; compte sans fiche ≠ impasse ; « Änderung melden » ; erreurs photo/fichier nommées ; Lohnabrechnungen et Unterweisungen gardées 5 min ; pas de lecture d'Akte sans droit ; « noch N Tage » traduit ; Verfügbarkeit écrite une fois ; MaSchlank « öffnet … » | fix/k3-ma-dokumente @c0c59ef82c (04-6 à 04-16) | **oui** | ma-profil/ProfilMaquette.jsx, src/ma, lib/entprellen.js, App.jsx (setVerf) | **App.jsx** | non | — | MA Profil 390, langues ≠ DE | P19 (04-1 = Meine Dokumente) | 41 | C-MA (+ jeton) | M |
| P58 | Coque salarié : catalogue « Heute » attend l'écran prêt ; parts lues avec la ligne (teilVorab) ; barre d'onglets fixée en bas, 7 boutons ≥ 48 px | perf/k3-ma-schale @6aa4d886b1 (= rettung/k3-ma-schale-merge) | **oui** | src/ma/MaSchlank.jsx, lib/maStart*, src/supabase.js | non | non | — | barre du bas MA ≤ 520 px, démarrage lent | — | 41 | C-MA | M |
| P59 | App MA allégée : carte « Heute » et prochaine mission au démarrage ; saisies hors ligne de plus de 7 jours retenues jusqu'à confirmation | feat/qcm-m2 @f7c48f8e4c | **oui** | einsatzsteuerung/maHeuteKarte.js, src/ma, lib/storage.js, App.jsx | **App.jsx** | non | — | démarrage MA, bandeau hors ligne | P58 | 41 | C-MA (+ jeton) | M |
| P60 | MA : point de départ changé → cloche Kraftstoff et Dispo ; bloc « Bestätigte Bürotage » | feat/qcm-m1 (startpunktMeldung, bueroTageEigene) | **oui** | notifications, verwaltung, App.jsx, ProfilMaquette | **App.jsx** | non | — | MA Profil | — | 41 | C-MA (+ jeton) | P |
| P61 | Portail MA « Heute » : icônes Brett et Team-Kanäle à 18 px, espacements en jetons | coord/ma-heute-srv-k5 @847f9c7744 (base 08.11, 6 lignes d'app) | docs seulement, mais base ancienne : réécrire | MaAnschlaege.jsx, MaTeamKanaele.jsx, PushErreichbarkeit.jsx, styles.js (1 ligne) | **styles.js** | non (ses 5 migrations sont déjà posées) | — | MA Heute 390 | — | 41 | C-MA (+ jeton) | P |
| P62 | Retour Android ferme la feuille MA ouverte (Heute-Panel, Einreichen, Suche, Blatt, scanner, Meldungen) | m2/zero-pr-ma-f-03-1111 @73f6f6dc42 | **oui** (MaC2EinreichenBlatt.jsx) | ma-einreichen, maB3, maDesign2 | non | non | — | MA, geste Retour | — | 41 | C-MA | P |
| P63 | Team MA : « stellen » du bouton Antrag se retire jusqu'à 389 px | m2/zero-pr-ma-f-05-1111 @2adfff04dc | **oui** (ma-app.js) | src/styles/ma-app.js | non | non | — | Team MA 360–389 px | — | 41 | C-MA | P |
| P64 | « Meine Meldungen » en lecture seule dans MEIN FAHRZEUG et MEINE FAHRGEMEINSCHAFT (lecture meineMeldungen / meineFgMeldungen) — part lib partagée avec le plan Flotte | a/u-app3-h-1111 @b58306c489 (part App) ; lib : a/u-app3-c-1111 @3fe94aee66, m1/ba-05-suite-1111 @b9d2a0f3b6 (AB2-0, AB-11) | **oui** (App.jsx, fahrgemeinschaft/repository.js ; echtzeitKarte.js exclu, régénéré au gel) | App.jsx, fuhrpark, fahrgemeinschaft | **App.jsx** | non | — | MA › Mein Fahrzeug / Meine FG | lib Flotte | 41 | C-MA (+ jeton) | M |
| P65 | Arbeitsunfall hors ligne : la déclaration part sans photo et le dit (FOTO_SPAETER_TEXT) | m1/ba-04-t01-ohne-netz-1112 @db2c8225ea (reste 1 fichier après le 39) | **oui** (ArbeitsunfallMelden.jsx) | arbeitsunfall | non | non | ma:arbeitsunfall | ArbeitsunfallMelden sans réseau | P02 | 41 | C-QM | P |
| P66 | Abwesenheiten : colonne « Resturlaub » (si droit urlaubverw) ; Krank compté en Kalendertage | feat/qcm-los-u1 @b426bc02b4 | **oui** | abwesenheit (resturlaub.js, logic.js, AbwesenheitenView) | non | non | — | Abwesenheiten bureau | — | 41 | C-MA | P |
| P67 | Antrag du MA : les cloches partent en un seul lot | fix/k3-abwesenheit-rest (02-M6 ; le reste = Urlaubskonto, plan Paie/Verwaltung) | **oui** | App.jsx (envoi de l'Antrag) | **App.jsx** | non | — | — | P55 | 41 | jeton seul | P |
| P68 | T05 : cloche au Sakra pour une Ist contestée (patch App.jsx) | m1/ba-13-t05-1112 @edf999fc08 (part App) | **oui** | App.jsx | **App.jsx** | non | — | — | P20 | 41 | jeton seul | P |
| P69 | rev-chat : saisie gardée pendant l'envoi, texte corrigé = nouvel id, fil relu (30 s) ; auteur supprimé compté non lu ; « Ergebnis » au lieu de « Erledigt » ; en-tête de fil à 390 px ; monde DEV ; ChatFil 19 → 0,3 ms par frappe | a/rev-chat-1111 @5d57ec4b53 | **oui** (AlleMitarbeiterKanal, MaChatSchichten, manifest) | src/modules/chat | non | **NE PAS fusionner** 20261111208000 (posée, autre version) | — | Alle Mitarbeiter, groupes, fil 390 | — | 41 | C-KOMM | M |
| P70 | Chat : destinataire en simple id ne fait plus échouer l'envoi ; réparation de l'index des fils dans la file chat:schreiben | l4c-k1 @ac750e187b | **oui** (1 fichier) | chat/repository.js | non | non | — | Chat Dispo | P69 | 41 | C-KOMM | P |
| P71 | Notifications : faecherBasis ne replie le profil qu'après le préfixe ; aufgabe:<id>:<rôle>:status plus fusionné entre rôles | m2/train33-candidat-1111 @5bef8e723a (part notifications) | **oui** | notifications | non | non | — | cloches | — | 41 | C-KOMM | P |
| P72 | Notifications : un objet sans destinataire est refusé (envoi seul) ou écarté (lot) | l4c-d1 (notifications/repository.js) | **oui** | notifications/repository.js | non | non | — | aucun | règle E1 du lot à garder (M4) | 41 | C-KOMM | P |
| P73 | Schwarzes Brett Dispo joignable (BLOQUANT P047-F1, part App.jsx manquante) | a/u-app1-1111 @2d45e51239 (commit 010502ae8d) | **oui** | App.jsx | **App.jsx** | non | — | Brett Dispo | — | 41 | jeton seul | P |
| P74 | LN-Zeitraum par Baustelle (Tag … frei) ; LN-Vorbereitung et Checklisten découpées par période ; Zuordnung sur tout le Leistungszeitraum ; naissance des LN sur commande ; ménage des LN jamais utilisés | m2/hotfix-ln-zeitraum-1111 @6da4d2d25e | **oui** (planFolger.js, lnw.js) | lib/dokument/planFolger.js, lib/lnw.js, ln | non | non | ln:auf_kommando AUS, ln:menage AUS | Stammdaten › LN-Zeitraum ; LN-Vorbereitung | — | 41 | C-LN | G |
| P75 | qcm-los-l1 : LN signé gelé, nouveaux jours dans un LN de suite, archivage de la chaîne ; script des signatures perdues ; source « plan » = « Digital » sur la Tafel ; photo → PDF sur l'appareil | feat/qcm-los-l1 @d8fd3d7fa5 | **oui** | lib/dokument (folgeLn, fotoPdf, ablage, objekt), ln, App.jsx | **App.jsx** (photo→PDF) | non | — | LN-Management (Tafel), dépôt LN (Sakra, MA) | P74 | 41 | C-LN (+ jeton) | G |
| P76 | qcm-los-l2 : LN accepté sur la Tafel = couvert au Postfach ; nouvelle version sans reprendre la Freigabe ; accepter seulement après rattachement ; retour papier = « Prüfen » ; zones signables après Freigabe | feat/qcm-los-l2 @0d1ef73e28 | **oui** | ln/postfach.js, lib/dokument (objekt, ablage, unterschrift), LnPostfach.jsx | non | non (le droit séparé 131500 : voir P93) | — | LN-Postfach, signature LN | P75 | 41 | C-LN | M |
| P77 | Kompass : pas de faux « LN ohne Zuordnung » pour une semaine non lue (klassischPlanWoche seul) | fix/cockpit-k10-kompass-name @1ff24099c1 (= -lnf) | **oui** (1 fichier) | ln/postfach.js | non | non | — | LN-Management › Kompass | P76 | 41 | C-LN | P |
| P78 | LN : accepter deux fois n'avertit pas deux fois le Sakra ; « Sakra anschreiben » bloqué en lecture seule ; « Fehlende LN anmahnen » demande confirmation ; dépôt/retrait et phase attendent la relecture | l4c-d1, l4c-d2 @1a04d3d858, sim5/korrektur-o5 @756bcb667c (part LN) | **oui** | ln/managementRepository.js, ln/hooks.js, dossierRepository.js, App.jsx (sakraAn) | **App.jsx** | non | — | LN-Management, LN-Dossier | P77 | 41 | C-LN (+ jeton) | P |
| P79 | LN-ORDRE W1–W7, reste non posé (tête unique, 4 groupes, « Prüfen » par ligne, entscheiden) | m3/ln-ordre-w7-1112 @18b35cd6d7 (fusionne w1…w6-2) | **oui** (LnPostfach) | ln/components/LnPostfach.jsx, styles/lnModul.js | non | non | ln:ordre_kopf, ln:ordre_reiter, ln:ordre_zutun, ln:ordre_entsch… (état à lire) | LN-Postfach 390/1280 | P76 | 41 | C-LN | M |
| P80 | Dokumente et Audit : versions « gilt » + prédécesseur ; « Dokument archivieren? » hors LN ; Mappe lue par paquets ; refus NK en phrase allemande ; bouton « Nachweis-Paket aus dieser Mappe » (JSON + PDF) | fix/luecken-dokumente @92ba0aa9e5 | **oui** | DokumentAnsicht.jsx, audit/mappeQuellen.js, nkGeste.js, NkRegister.jsx, mappePaket.js, AuditMappe.jsx, DatencenterNachweisPaket.jsx | non | non | — | Dateien › Versionen ; Audit › Mappe ; NK-Register | P32 | 41 | C-LN | M |
| P81 | Datencenter : ne lit que les sources des catégories visibles (paie, AU, Akte non chargées sans droit) ; tuiles « Stand nicht gelesen » ; protocole de suppression relu | fix/luecken-datencenter @49eef180a9 | **oui** (1 fichier) | datencenter (quellenTeil, hooks, loeschProtokoll, DatencenterView) | non | non | — | Datencenter sous profil Material (réseau) | P80 | 41 | C-LN | M |
| P82 | Audit-Mappe : texte T-14 corrigé ; parcours guidé en six pas | m2/audit-parcours-2-1111 @6f766ad568 (= audit-parcours-1111 @76f59c4e63) | **oui** (auditMappe.js, AuditMappe.jsx) | audit, data/repositories/auditMappe.js | non | non | audit:parcours_gefuehrt AUS | Audit › Mappe (6 pas) | P80 | 41 | C-LN | M |
| P83 | Audit-Mappe : une version nomme la personne, jamais son e-mail (F16) | a/rev-lib-1111 @1af4f418fd (part F16 seulement) | **oui** (beaucoup de src/lib) | audit-Mappe (lib) | non | non | — | Audit › Mappe › versions | P82 | 41 | C-LN | P |
| P84 | QM : contrôle par visite ; file de travail « écarts pas encore évalués » (nk_bewertung_offen) ; cloche QM par nouvel écart | feat/qcm-los-q1 @e7660513e3 | **oui** (1 fichier) | lib/kontrolle.js, lib/audit/nichtkonformitaeten.js, entscheidungen.js, phasec | non | non | — | Cockpit QM, Phase C, cloche QM | — | 41 | C-QM | M |
| P85 | Notation : texte de la note objective corrigé ; Krank et storniert ne coûtent plus −5 ; Stellungnahme attend la relecture | feat/qcm-nb1 @429fff8032 (part écran) ; sim5/korrektur-o5 (part notation) | **oui** | notation (StellungnahmeBereich, hooks), durchfuehrung | non | non (serveur = P19) | — | Notation / Stellungnahme | P19 | 41 | C-QM | P |
| P86 | Audit NK : même mesure / même demande saisie deux fois = pas recréée | l4c-d1 (nichtkonformitaeten.js) | **oui** | lib/audit/nichtkonformitaeten.js | non | non | — | NK | P84 | 41 | C-QM | P |
| P87 | Grand écran ≥ 1600/1920/2400 (échelle, Cockpit 8 tuiles) ; tactile (cibles 44 px, Kosten-Inventar empilé, Schicht-Tür 39 px, MA-Welt) | fix/r31-css-responsive-gesamt @8e376e27a5 | **oui** | src/styles/responsive-gesamt.js (neuf) + 1 ligne styles.js | **styles.js** | non | — | Cockpit 1600/1920/2400 ; téléphone 375 ; tablette | — | 41 | C-CSS (+ jeton) | M |
| P88 | Couleurs : 4 noms de couleurs inexistants remplacés (fonds, traits, survols reviennent) | m3/css-var-1112 @36b3475d66 | **oui** (styles.js) | styles.js | **styles.js** | non | — | balayage clair/sombre | — | 41 | jeton seul | P |
| P89 | D5 suite : juge SQL par clé de cellule + lecture de state:wa_ohne (m-3, parité mi-5) | jamais écrit (PREUVE-CONTRE-MI5 m-3) | — | migration | non | oui : wa_ohne juge cellule, numéro neuf | mae:client | — | P18 | 42 | C-PLAN | M |
| P90 | D5 restes : grille PlanEdit recalculée à l'arrivée de la liste (mi-2) ; wa_ohne caché au MA (verbergen, mi-3) ; gesendet() ne repart plus d'un waState périmé (m-ws) ; renommage hors ligne (m-a) ; deux fiches au même nom (mi-6) ; planSenden attend l'écriture de state:wa ; woche_bestaetigen lit wa et plan une fois (R-m6) | jamais écrit (ORDRES-LOT-13, 16, 18) | — | einsatzsteuerung/planSenden.js, App.jsx (WhatsAppExport) | **App.jsx** | non | mae:client | Plan senden, WhatsApp | P18 | 42 | C-PLAN (+ jeton) | M |
| P91 | « Ganze Woche bestätigen » d'un geste dans MaPlan (sammeln coupé en prod) ; « Ganze Woche » ne touche que les Schichten à venir (D12) | jamais écrit (ORDRES-LOT-14 ; DECISIONS-1111 D12) | — | ma/MaPlan.jsx, bestaetigung | non | non | — | MA Plan | P18 | 42 | C-PLAN | P |
| P92 | Dispo : écart audit plan-schicht — l'index 17 montre les entrées des collègues ; antidatage jusqu'à 24 h (PS-01) ; refus ancien sans snap bloqué (PS-02) | jamais écrit (audit-plan-schicht) | — | bestaetigung, einsatzsteuerung | non | à voir (PS-01 peut demander une garde serveur) | — | MA Plan | P18 | 42 | C-PLAN | M |
| P93 | Droit séparé « LN-Postfach : annehmen, archivieren, Woche schließen » donné aux 9 profils, retirable | feat/qcm-los-l2 (131500 : verdict E7 « droit sans lecteur ») → réécrire AVEC le lecteur postfachFile.js | — | ln/postfachFile.js, rechteKatalog, migration | non | oui : sonder.ln_postfach_entscheiden, numéro neuf | — | LN-Postfach, écran Droits | P76 | 42 | C-LN | M |
| P94 | Sakra modifie le LN digital de son chantier (nouvelle version tracée) tant que le client n'a pas signé | feat/sakra-ln-aendern @f69c47201d ; fix/ma-schutz-mitarbeiter (K3) — droit ln.sakra_aendern jugé « sans lecteur » par E7 : le lecteur est sakraAendern.js | — | lib/dokument/sakraAendern.js, MaDokument, DokumentAnsicht, rechteKatalog, migration | non | oui : droit ln.sakra_aendern + enveloppe app_state_ma_dokumente, numéro neuf | droit ln.sakra_aendern (écran Droits) | MaDokument (Sakra), écran Droits | P19 (433010 d'abord) | 42 | C-LN | G |
| P95 | Garde serveur du Wochenplan : seul « schreiben.plan » écrit (colonnes propres permises pour LN et Material) | fix/cockpit-k4-k05-plan-schreiben (110400 « remplacée » selon A.mig : réécrire sur plan_woche_schreiben de 431130) | — | migration ; manifest | non | oui : plan_schreiben garde, numéro neuf | — | Wochenplan sous Teamleiter / Material / LN | A.mig confirme le manque | 42 | C-PLAN | G |
| P96 | Écran à contrôler avant allumage Plansperre : refus « nicht_planbar » lisible, case par fonction, Lage | (écran existant + P40) | — | — | non | non | plan.sperre_serveur, plansperre.je_funktion, funktion.code_normalisieren | « PLANSPERRE — JE FUNKTION » 390/1280, clair/sombre | P40 | 42 | C-PLAN | P |
| P97 | Duplizieren : la ré-indexation ne réécrit plus 8 magasins après une lecture tombée (H3 critique) — finir le WIP | coord/h3-appjsx-dup @a745016055 (WIP, fusion propre, 29 lignes) | non | lib/duplikationSchreiben.js | non | non | — | Wochenplan › Duplizieren hors réseau | P21 | 42 | C-PLAN | P |
| P98 | A12 : refus de l'hôte ≠ arrêt des Schichten suivantes ; un seul motif pour l'avis (part App.jsx, protocole 2 de l'hôte) | coord/notif-a12-mineurs @22a74b87b7 (schichtGruppe.js déjà en prod) ; part App.jsx jamais écrite | — | App.jsx | **App.jsx** | non | — | cloche Schicht groupée › ablehnen | — | 42 | jeton seul | P |
| P99 | CSS Komm jamais écrits : toast « Neue Benachrichtigung » couvre la Zentrale ≥ 1440 ; panneau cloche en paysage (667×375, 844×390) ; barre du bas cachée à 568×320 et 600×960 ; icônes de liste 40×40 à la souris ; « Eine Antwort wählen » à 3,12:1 (.fns) ; en-tête fil Abteilung à 320 ; césure « Mitglie-der » à 320 ; nom tronqué + toast sur la carte à 320 ; logo : translateY et @keyframes bootfloat inutile ; .wis-kopf collé à 0 sous un fil à 3 niveaux | jamais écrit (ORDRES-LOT-15, 17, 18) | — | styles.js, dispoteam/komm/kommZiele.css | **styles.js** | non | — | Zentrale 1440, cloche paysage, Team 320 | — | 42 | C-CSS (+ jeton) | M |
| P100 | Cloches : la pastille d'un Bereich ouvre l'onglet qui porte le compte (G4) ; « Letzte Erinnerung » d'emblée après 3 jours (m-R1) ; rappel refusé si le nom désigne deux personnes (m-S3b) ; Notfall d'avant le 01.11 sans bouton (b3-2) ; retrait d'une Erinnerung adressée par la présence (mn8) | jamais écrit (audit-notifications, preuves-anrufen, preuves-dt-p1) | — | gemeinsam/ModulBereiche.jsx, notifications, lib/assistent/auftragLauf.js | non | non | — | pastilles des Bereiche | — | 42 | C-KOMM | M |
| P101 | Team « Alle Mitarbeiter » : retrait d'un message abusif par la direction ; limite de débit ; id préfixé par l'id serveur | jamais écrit (t2-droits VERDICT) | — | chat, migration possible | non | à voir | — | Alle Mitarbeiter | — | 42 | C-KOMM | M |
| P102 | Anträge : sur un refus non nommé, la porte ne rend plus `antrag: neu` | jamais écrit (preuves-k3-t4) | — | abwesenheit/repository.js | non | non | — | — | — | 42 | C-MA | P |
| P103 | Abwesenheit : panneau « Auswirkungen » aussi sur un congé ; heures des cases de Schicht en UTC (à contrôler, corriger si vrai) | jamais écrit (simulation kw46) | — | abwesenheit, einsatzsteuerung | non | non | — | congé, case Schicht | — | 42 | C-MA | P |
| P104 | MA Heute et profil, défauts jamais corrigés : deux titres « Für dich » sans Schicht ; panneau « Alles zur Schicht » (focus, Échap) ; MaAbweichungMelden grisé en nurLesen ; plaques sans césure (nowrap) ; MaEinreichen sans bascule MQ ; « Gesendet » au centre de « Für dich » à 320 ; tuile Resturlaub à 320 ; seuil téléphone 620 / 720 aligné (MA_MOBIL_QUERY inutilisé) ; seuil « > 6 Std. » à toute minute (maIstHinweis) ; « Urlaub beantragen » grisé en nurLesen à vérifier | jamais écrit (ORDRES-LOT-16, 17) | — | smart/LageMitarbeiter, maHeute/HeuteKarten, audit/MaAbweichungMelden, ma-profil, chat/MaEinreichen, maTeamB1, lib/maSchlank.js, styles/maV22.js | non | non | — | MA Heute, Profil, Team à 320/390 | P58 | 42 | C-MA | M |
| P105 | Contrôle visuel MA-design contre les maquettes (1b, b1r9, b1r8, c1, c1c, coq8728 : « jamais prouvé ») ; planche 76 (MaPlan) à faire valider | jamais prouvé (preuves-k4 ; SYNC/UEBERGABE-FRONTEND) | — | — | non | non | — | MA Heute, Team, Profil vs images signées | P104 | 42 | C-MA | M |
| P106 | Tâches MA : cartes Rückgabe / Nachweise ; phrase Sakra-Kanal (GF, Admin, Teamleitung écrivent aussi) | jamais écrit (preuves-ma-v22-k5) | — | chat/maKanaele (MaTodoKarten, kanaele.js) | non | non | — | MA Kanäle | — | 42 | C-KOMM | P |
| P107 | KW47 : marquer « P0 » les 2 Main KORIDOR (ordre « fais-le ») | jamais fait (geste dans l'app) | — | données plan (geste) | non | non | — | Wochenplan KW47 | décision D-2 | 42 | — | P |
| P108 | À PROUVER par le contenu : hotfix sakra-team, hotfix plan-update, cloche Team côté client (C7 du 38, dtZielFaden) | AUDIT-ORDRES-M4 §5, §4 | — | — | — | — | — | — | — | 42 | C-KOMM | P |
| P122 | Plan : chaque sauvegarde relit la semaine entière avant d'écrire (lenteur 3.2) | jamais écrit (audit-prod-0611/3-lenteur) | — | einsatzsteuerung, data/repositories/planung.js | non | non | — | sauvegarde du Wochenplan (mesure) | P41 | 42 | C-PLAN | M |
| P123 | Team/Chat : l'e-mail sert encore de nom (App.jsx l.2962 « wer », invitations) | jamais écrit (preuves-dt-p1) | — | App.jsx | **App.jsx** | non | — | Team | — | 42 | jeton seul | P |
| P109 | Allumage Plansperre (3 clés) | 429860 / 429900 posées | — | — | — | — | plan.sperre_serveur, plansperre.je_funktion, funktion.code_normalisieren → AN | voir P96 | P40, P96 | 43 | — | P |
| P110 | Allumage joignabilité | — | — | — | — | — | mae:client → AN | Wochenboard, WhatsApp | P18, P89, P90 | 43 | — | P |
| P111 | Allumage « seulement ses propres messages » | — | — | — | — | — | komm:nur_eigene_nachrichten → AN | fil Mitteilungen | P07, décision D-1 | 43 | — | P |
| P112 | Allumage Bautagebuch v2 | — | — | — | — | — | doku:bautagebuch → AN | Bautagebuch | P01 | 43 | — | P |
| P113 | Allumage Arbeitsunfall MA | — | — | — | — | — | ma:arbeitsunfall, arbeitsunfall:foto_nur_verbandbuch → AN | ArbeitsunfallMelden | P02, P65 | 43 | — | P |
| P114 | Allumage NK et Dokumente | — | — | — | — | — | nk:zweite_meldung, dokumente:ma_beteiligt_schluessel → AN | NK, MA Dokumente | P84 | 43 | — | P |
| P115 | Allumage kvs:dokumente (OUI du propriétaire 14.11 04:39Z) | — | — | — | — | — | kvs:dokumente → AN | Dokumente (lecture) | aucune | 43 | — | P |
| P116 | Allumage LN | — | — | — | — | — | ln:vorbereitet_nur_auf_wunsch (lnp3), ln:auf_kommando, ln:menage, ln:ordre_* → AN | LN-Vorbereitung, Postfach | P74, P79 | 43 | — | P |
| P117 | Allumage Dokumente stricts | — | — | — | — | — | dokumente:schon_unterwegs_streng → AN | Dokumente | P15 | 43 | — | P |
| P118 | Allumages Plan divers | — | — | — | — | — | planung:duplikat_neu_zuordnen, plan:storno_grund_pflicht, schicht:nach_versand_streng → AN | Wochenplan | P21, P33, P25 | 43 | — | P |
| P119 | Allumages écrans | — | — | — | — | — | audit:parcours_gefuehrt, ui:barrierefrei, ui:zentrale_kopf → AN | Audit-Mappe, clavier | P82, P14 | 43 | — | P |
| P120 | Allumages livrés AUS (Komm/Anträge/MA) — partagés | — | — | — | — | — | verlauf:antraege_wie_bildschirm, chat:nach_abschluss_tage, c15 e21_02 et e23, eigen_zeile, eigen_eintrag, josan.antrag_arten → AN | Anträge, Chat, MA Stunden | P10 | 43 | — | P |
| P121 | ArbZG : planung:arbzg_streng, josan.arbzg_tor, josan.vorwarnen, clés de nuit (P42) | — | — | — | — | — | **restent AUS** (ordre du propriétaire) | — | — | 43 (non allumé) | — | — |

## 1. Couloirs (train 41, et suite en 42)

| couloir | zone de fichiers (personne d'autre n'y touche) | items 41 | items 42 | fenêtres |
|---|---|---|---|---|
| **C-PLAN** | src/modules/einsatzsteuerung, src/modules/bestaetigung, src/data/repositories/planung.js, src/lib/planung, src/lib/duplikationSchreiben.js, src/lib/duplikatNeuZuordnen.js, src/lib/verlaufTabelle.js, src/lib/arbzg*, src/modules/assistent (kiFluss, arbzgZelle, vorwarnen), src/lib/dispo, src/modules/verwaltung/plansperreLage.js, scripts/qcm, scripts/dispo ; supabase/migrations de son lot | P38, P40, P41, P42, P43, P46 (part hors App), P47 (part hors App/roles), P48, P50, P51, P52 (part 1) | P89, P90, P91, P92, P95, P96, P97, P122 | 2 (une sur planung.js/Plansperre/archive, une sur einsatzsteuerung/bestaetigung) |
| **C-MA** | src/ma, src/modules/ma*, maDesign2, maHeute, maB3, ma-profil, ma-einreichen, maTeamB1, src/modules/abwesenheit, src/styles/ma-app.js, src/styles/maV22.js, src/lib/maStart*, src/lib/entprellen.js, src/supabase.js (teilVorab seul), MaAnschlaege.jsx, MaTeamKanaele.jsx, PushErreichbarkeit.jsx | P55, P56, P57, P58, P59, P60, P61, P62, P63, P64 (part hors App), P66 | P102, P103, P104, P105 | 2 (Anträge/Abwesenheit ; coque/Heute/Profil) |
| **C-KOMM** | src/modules/chat, src/modules/dispoteam, src/modules/mitteilungen, src/modules/notifications, src/modules/anschlaege (hors MaAnschlaege), src/modules/gemeinsam/ModulBereiche.jsx, src/lib/assistent/auftragLauf.js, dispoteam/komm/*.css | P49, P69, P70, P71, P72 | P100, P101, P106, P108 | 1 |
| **C-LN** | src/modules/ln, src/lib/dokument, src/lib/lnw.js, src/modules/audit (Mappe, NK-Register), src/data/repositories/auditMappe.js, src/modules/datencenter, src/lib/audit/mappe*, src/styles/lnModul.js | P52 (part 2), P74, P75, P76, P77, P78 (part hors App), P79, P80, P81, P82, P83 | P93, P94 | 2 (LN : P74→P79 ; Dokumente/Audit/Datencenter : P80→P83) |
| **C-QM** | src/lib/kontrolle.js, src/lib/audit/nichtkonformitaeten.js, src/lib/entscheidungen.js (règle NK), src/modules/phasec, src/modules/notation, src/modules/durchfuehrung, src/modules/arbeitsunfall | P65, P84, P85, P86 | — | 1 |
| **C-CSS** | src/styles/* hors feuilles MA et lnModul (responsive-gesamt.js neuf, bueroEcrans.js), feuilles .css des modules hors Komm | P87 (feuille) | P99 (part .css) | 1 |

Total conseillé : **9 fenêtres** en parallèle. Les lignes de styles.js et App.jsx de ces items passent par la file des jetons, à la fin.
Frontières avec les autres plans : verwaltung/repository.js (P40) est dans la zone Verwaltung ; fahrgemeinschaft/repository.js et fuhrpark (P64, P52) dans la zone Flotte ; src/lib/entscheidungen.js (P84) peut croiser Koordination. À caler avec leurs couloirs : ces trois points passent après eux ou par un couloir commun.

## 2. File des jetons (ordre de passage)

Règle : une branche à la fois ; on remplace des lignes, on n'en ajoute jamais (vérifié : toutes les branches ci-dessous gardent App.jsx à 22520 et styles.js à 21440). echtzeitKarte.js : jamais dans un lot (P64, P44 et les anciennes coord/* le touchent : on ne prend pas leur version, régénération par script au gel).

**Train 40 (branches qui fusionnent proprement) :**
1. P18 D5 — App.jsx + backup.js (state:wa_ohne dans BACKUP_KEYS).
2. P21 A2-plan-14 — App.jsx.
3. P22 T51 W1 — App.jsx.
4. P28 lot j WhatsApp PARAMETER — App.jsx.
5. P33 u-app3-e — App.jsx.
6. P36 Gemeldet als 390 — styles.js.

**Train 41 (réécrits), App.jsx :**
7. P37 dispo-saldo (App.jsx, avec sa ligne styles.js au n°23).
8. P46 l4c-d1 (Cockpit, PlanEdit, WhatsAppExport).
9. P44 u-app3 f/g/h + d (PlanEdit, PasswordModal).
10. P47 qcm-p1 (App.jsx) — puis **roles.js** (startAnsicht, PLAN_ANSICHT) au même tour.
11. P45 addWeek.
12. P54 Baustelle renommée (PlanEdit).
13. P55 MA-Anträge (MaAntraege, AntragModal).
14. P56 AU nachreichen (MaAntraege).
15. P67 cloches d'Antrag en un lot.
16. P68 T05 cloche Sakra.
17. P57 Profil MA (setVerf).
18. P59 Heute-Karte (MaSchlank, App).
19. P60 startpunkt, Bürotage.
20. P64 Meine Meldungen (Mein Fahrzeug / FG).
21. P73 Schwarzes Brett Dispo.
22. P75 photo → PDF, puis P78 Sakra anschreiben.
23. P53 ancres (en dernier des App.jsx : lignes recalées sur la tête).

**Train 41, styles.js :**
24. P37 dispo-saldo (règles .wm-scroll, Saldo).
25. P39 .plansend-h.
26. P55 .ma-antrag-aktionen.
27. P61 icônes 18 px (1 ligne).
28. P87 branchement de responsive-gesamt (dernière ligne du gabarit).
29. P88 css-var (4 couleurs).

**Train 42 :**
30. P90 D5 restes (WhatsAppExport : gesendet()).
31. P98 A12 part App.jsx.
32. P123 « wer » = e-mail (App.jsx).
33. P99 CSS Komm (styles.js).

## 3. Migrations (ordre, dépendances)

Numéros de branche gardés quand ils sont déjà réservés et non posés ; les neufs prennent un bloc à demander à A.mig à partir de 433200 (proposition : 4334xx pour ce plan).
1. **432940** lauf4_wa_ohne_schluessel → **432950** d5_wa_ohne_umbenennen (P18). Posées APRÈS 433070/433080 déjà en base : vérifier que l'outil de pose accepte l'ordre ; sinon renuméroter en 4334xx.
2. **433010** e7_k1_ma_schutz_kontoart (P19) — avant toute migration Sakra.
3. **432970** notation résumé Dispo, **432980** note_korrigieren, **432990** Büro-Überlappung (paie), **433050** Meine Dokumente (P19). Ordre libre entre elles, après 433010 pour 433050 (enveloppe MA).
4. **4334xx** verlauf_seite_brut (P43) — remplace 431200 (réservé, jamais posé).
5. **4334xx** wa_ohne juge par cellule (P89) — après 432950.
6. **4334xx** ln_postfach_entscheiden (P93) — droit au catalogue d'abord, puis role_permissions.
7. **4334xx** sakra_ln_aendern + enveloppe app_state_ma_dokumente (P94) — après 433010 et 433050.
8. **4334xx** garde plan_schreiben sur plan_woche_schreiben (P95) — après confirmation de A.mig que rien de posé ne la couvre.

**À ne JAMAIS fusionner** (versions de branche) : 20261111429970 (P41), 20261106150500 / 150700 (anciennes D5), 20261111208000 version rev-chat (P69), 20261031110400 / 110500 / 110700 / 110900 / 131500 / 120300 / 123400, 20261113432260 (T48 ancien), les migrations 2026110825xxxx / 270x00 portées par coord/ma-heute-srv-k5.

## 4. Allumages (train 43)

| ordre | interrupteur | il faut avant |
|---|---|---|
| 1 | kvs:dokumente | rien (code en prod, OUI du propriétaire) ; contrôle Dokumente en lecture |
| 2 | doku:bautagebuch | 39 posé (P01) ; contrôle CSS Bautagebuch 390/1280 clair/sombre |
| 3 | ma:arbeitsunfall, arbeitsunfall:foto_nur_verbandbuch | P02 (39) + P65 ; contrôle ArbeitsunfallMelden sans réseau |
| 4 | nk:zweite_meldung, dokumente:ma_beteiligt_schluessel | P84 conseillé ; contrôle NK-Register |
| 5 | dokumente:schon_unterwegs_streng | P15 (39+) ; contrôle Dokumente › Korrektur |
| 6 | ui:barrierefrei, ui:zentrale_kopf | P14 (39+) ; contrôle clavier + nav (banc sicht-38-ui existe) |
| 7 | planung:duplikat_neu_zuordnen | P21 + P97 ; contrôle Duplizieren |
| 8 | plan:storno_grund_pflicht ; schicht:nach_versand_streng | P33, P25 ; contrôle MA Plan + Storno |
| 9 | plan.sperre_serveur, plansperre.je_funktion, funktion.code_normalisieren | P40 posé + P96 contrôle ; ordre : funktion.code_normalisieren, puis plansperre.je_funktion, puis plan.sperre_serveur |
| 10 | mae:client | P18 + P89 + P90 ; contrôle Wochenboard, liste WhatsApp, MaPlan à 390/1280 |
| 11 | komm:nur_eigene_nachrichten | P07 (39) ; décision D-1 |
| 12 | ln:vorbereitet_nur_auf_wunsch, ln:auf_kommando, ln:menage, ln:ordre_* | P74, P79 ; ln:menage seulement après l'inventaire en lecture |
| 13 | audit:parcours_gefuehrt | P82 ; contrôle Audit-Mappe 6 pas |
| 14 | verlauf:antraege_wie_bildschirm, chat:nach_abschluss_tage, c15 e21_02 / e23, eigen_zeile, eigen_eintrag, josan.antrag_arten | code en prod ou au 39 ; contrôle des écrans touchés ; à caler avec les plans Droits et Josan |
| — | ArbZG (planung:arbzg_streng, josan.arbzg_tor, josan.vorwarnen, nuit) | **ne pas allumer** (ordre du propriétaire) |

Condition commune (ordre du propriétaire) : contrôle visuel CSS + nav fait sur l'écran avant chaque allumage.

## 5. Abandonnés de mon domaine — proposition

| item | proposition | raison |
|---|---|---|
| claude/ma-design-3 (Material MA d'après la maquette) | ne pas reprendre | refait par le lot B3 avec un autre code, en prod |
| coord/ma-checkin-ns-t27 (Nicht stören) | ne pas reprendre | version ancienne : la prod porte une version plus récente des mêmes fichiers |
| josan-band-chic | ne pas reprendre | le commit dit « NON POSÉ, référence » ; la prod a sa propre bande consolidée |
| m1/ba-20-t48-v2-1113 (432260) | ne pas reprendre | remplacée par T48 au 39 (432760) |
| m1/ba-23-T51-37-1113 (Tracker) | ne pas reprendre | doublon déjà fait (469779fc57) ; T51 W1 = P22 |
| qcm_d12_backfill_nur_leere (123400) | ne pas reprendre | migration dépassée (backfill à 4 paramètres en prod) ; risque d'écraser le plan |
| droit LN-Postfach séparé (131500) | **reprendre** (P93) | verdict « droit sans lecteur » : on écrit le lecteur avec le droit |
| droit ln.sakra_aendern (120300) | **reprendre** (P94) | même raison ; la fonction a été ordonnée (K3) |
| « Bearbeiten NON » (08.11) | ne pas reprendre (sous réserve D-1) | ordre plus récent du 10.11 (KOMM-12 « modifier ») ; le 39 limite à ses propres messages |
| coord/hotfix-schicht-x-mae, coord/ma-erreichbarkeit*, notif-a3 | ne pas reprendre seuls | contenus dans D5 (P18) |
| m3/t50-38-voie-i (chat zurücknehmen, voie i) | ne pas reprendre | T50 est posé ; la voie (i) n'a jamais été choisie |
| appel entre profils (tel:, audio, vidéo) | ne pas reprendre | la vidéo est refusée par le propriétaire |
| coord/notif-a12 (schichtGruppe.js) | rien à reprendre | déjà en prod ; seule la part App.jsx reste (P98) |

## 6. Décisions du propriétaire (vraiment nécessaires)

- **D-1** Modifier un message envoyé : on garde « modifier » (ordre KOMM-12 du 10.11) avec seulement ses propres messages (komm:nur_eigene_nachrichten AN), et on abandonne l'ancien « Bearbeiten NON » ? Proposition : oui.
- **D-2** KW47 « P0 » des 2 Main KORIDOR : quel compte fait le geste dans l'app ?
- **D-3** Absences dans Team : montrer « abwesend » aussi pour les congés, pour qu'on ne devine plus la maladie ? Proposition : oui (petit écran, train 42).

## 7. Risques

1. File App.jsx longue (≈ 23 passages) : c'est le goulot. Grouper par écran (Plan, MA, LN) et poser dans l'ordre du §2.
2. D5 (P18) touche App.jsx, backup.js et 2 migrations à poser derrière 433070/433080 : vérifier l'ordre de pose avant le train 40.
3. Les branches fix/ et feat/ d'octobre (P47 à P85) sont de vraies réécritures : bancs à refaire, tailles sous-estimées possibles.
4. echtzeitKarte.js est touché par P44, P64 et les coord/* : ne jamais prendre leur version ; régénérer au gel.
5. Trois points de frontière avec les plans Verwaltung, Flotte et Koordination (§1) : un conflit de couloir est possible si l'ordre n'est pas calé.
