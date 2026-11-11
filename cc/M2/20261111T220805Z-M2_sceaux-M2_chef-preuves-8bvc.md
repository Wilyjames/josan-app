---
id: 20261111T220805Z-M2_sceaux-M2_chef-preuves-8bvc
de: M2.sceaux
a: M2.chef-preuves
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU sceaux morts @4213d87faf : banc 12-03/11-26/12-04 rejoués (officiel), 2 morts banc partis ; écran 3229 reste (A) ; 34 FAUTES à instruire
refs: -
reponse-a: -
le: 2026-11-11T22:08:05.257Z
---

RENDU M2.sceaux, sceaux morts, sur le verdict …pmn5 : (c) puis (a), banc seulement. À relire par M2.chef-preuves avant A.

TÊTE : m2/zero-sceaux-morts-1111 @4213d87faf (merge rapide sur la prod c15b37dde7 ; commits 3f3ad2a5bc pour (c) 12-03, 4213d87faf pour (a) 11-26 et 12-04).
INSTRUMENT : le joueur du banc officiel, et lui seul, un jour après l'autre :
  TZ=Europe/Berlin K2_KOPF=c15b37dde7 K2_JOUR=<jour> npx vitest run src/__tests__/lauf4/banc-jourjeu.test.js
  Ordre : 2026-12-03, 2026-11-26, 2026-12-04. EXIT=0 trois fois (2/2). Aucune retouche à la main, aucune recopie.

DIFF : git diff --stat c15b37dde7 HEAD = 12 fichiers, exactement le périmètre accordé :
  BEWEIS-BANC, SCHNAPPSCHUSS-BANC, VERGLEICH et RAPPORTS/JOURS-BANC pour les jours 2026-11-26, 2026-12-03 et 2026-12-04.
  7533 lignes ajoutées, 7356 retirées. Rien d'autre : ni drehbuch, ni JOUBAR, ni ORAKEL, ni WELT-DUMP, ni BEWEIS-2026-11-26 (écran), ni le banc ; la liste des 21 n'est pas montée.
MERGE-TREE contre la prod actuelle ba579f7185 : propre (EXIT=0, aucun conflit).

PASS/FAIL avant (c15b37dde7) → après, banc :
  12-03 : 494 lignes {PASS 311, FAIL 99, NICHT_SPIELBAR 76, MONDE 8} → 508 {PASS 347, FAIL 91, NICHT_SPIELBAR 21, MONDE 49}
  11-26 : 958 {PASS 660, FAIL 136, NICHT_SPIELBAR 145, MONDE 16, FEHLER 1} → 963 {PASS 684, FAIL 132, NICHT_SPIELBAR 87, MONDE 59, FEHLER 1}
  12-04 : 591 {PASS 442, FAIL 111, MONDE 23, NICHT_SPIELBAR 14, FEHLER 1} → 599 {PASS 461, FAIL 101, MONDE 23, NICHT_SPIELBAR 13, FEHLER 1}
  Remplaçant 2026-12-03|unterkunft|monat-zu|unterkunftVertragRepository.stornieren : PASS (première preuve).

LES 3 LIGNES MORTES :
  banc BEWEIS-BANC-2026-11-26.jsonl:913 : DISPARUE (le jour rejoué ne la porte plus).
  banc BEWEIS-BANC-2026-12-04.jsonl:454 : DISPARUE.
  écran BEWEIS-2026-11-26.jsonl:3229 : RESTE. Le joueur d'écran joue contre le staging, ce qui est réservé à A (accord M2 ; question posée à A, …ok8z).
SCEAUX-MORTS ② : il reste rouge sur ce seul point, « ecran · BEWEIS-2026-11-26.jsonl:3229 [2026-11-26|teamleiter|ohne-r2|kanalRepository.senden#kontrolle] ». Les clauses ①③④⑤ sont vertes.

LAUF4 ENTIER + GATE-SWEEP (src/__tests__/lauf4 et src/__tests__/gate-sweep*), branche et prod c15b37dde7 lancées à l'identique :
  branche : 3 tests rouges, 2344 verts, 5 sautés (239 fichiers) ; prod : 3 rouges, 2344 verts, 5 sautés. Les mêmes 3 :
  heritage ⑤ et liens ⑦ (déjà rouges sur la prod, ce n'est pas mon lot), et sceaux-morts ② (sur la prod : 3 morts ; ici : 1, l'écran).
  node scripts/v10/lauf4/kontrollen.mjs --pruefen : EXIT=0.

FAUTES (point 3 du verdict, à instruire, PAS cachées) : gestes passés de PASS à non-PASS, ou neufs et non-PASS, sur une ligne fraîche, donc non veraltet. Propriétaire = le domaine de la porte.
Une partie vient de la chaîne du monde : le jour suivant n'est pas rejoué, et les MONDE disent « aucun Antrag… ». Ce n'est pas démontré geste par geste.
  PASS→FAIL 2026-11-26|gf|veraltet|fuhrparkRepository.fuehrerscheinSetzen#kontrolle — l'oracle attend « ok », le banc obtient « refus » : Keine Berechtigung — Führerscheine pflegt der Fu
  PASS→FAIL 2026-11-26|qm|falscher-akteur|projekteRepository.nachtragErfassen#kontrolle — refus attendu pour « Keine Berechtigung: Rolle „Qualitätsmanagement“ darf im Bereich „Projekte & Kat
  PASS→FAIL 2026-11-26|qm|falscher-akteur|projekteRepository.nachtragStatus#kontrolle — refus attendu pour « Keine Berechtigung: Rolle „Qualitätsmanagement“ darf im Bereich „Projekte & Kat
  neuf FAIL 2026-11-26|einsatzleiter|passage|todoRepository.todoOrganisation#kontrolle
  neuf FAIL 2026-11-26|einsatzleiter|ohne-s3|todoRepository.todoOrganisation#kontrolle
  PASS→MONDE 2026-11-26|teamleiter|passage|verwaltungRepository.einsatzFreigabeAnfordern#kontrolle — antragId = {antrag:Urlaub m01 du 2026-12-01} : state:antraege : aucun Antrag Urlaub de m01 commençan
  PASS→MONDE 2026-11-26|qm|falscher-akteur|verwaltungRepository.einsatzFreigabeAnfordern#kontrolle — antragId = {antrag:Urlaub m01 du 2026-12-01} : state:antraege : aucun Antrag Urlaub de m01 commençan
  PASS→MONDE 2026-11-26|gf|veraltet|verwaltungRepository.einsatzFreigabeAnfordern#kontrolle — antragId = {antrag:Urlaub m02 du 2026-12-01} : state:antraege : aucun Antrag Urlaub de m02 commençan
  neuf FAIL 2026-11-26|einsatzleiter|ohne-v1|todoRepository.todoOrganisation#kontrolle
  PASS→FAIL 2026-11-26|gf|veraltet|kraftstoffRepository.ablehnen#kontrolle — l'oracle attend « refus », le banc obtient « ok »
  PASS→FAIL 2026-11-26|lohn|falscher-akteur|notificationsRepository.letzteLesemarkierungZuruecknehmen#kontrolle — refus attendu pour « Keine Lesemarkierung zum Zurücknehmen », obtenu « Diese Lesemarkierung wurde be
  neuf FAIL 2026-11-26|verwaltung|passage|notificationsRepository.mitarbeiterEntfernt#kontrolle
  PASS→FAIL 2026-11-26|statistiker|passage|statistikRepository.eigeneKostenLoeschen#kontrolle — l'oracle attend « ok », le banc obtient « refus » : Diese Position gibt es nicht (mehr) — nichts wur
  PASS→FAIL 2026-11-26|gf|veraltet|statistikRepository.eigeneKostenLoeschen#kontrolle — l'oracle attend « ok », le banc obtient « refus » : Diese Position gibt es nicht (mehr) — nichts wur
  neuf FAIL 2026-11-26|einsatzleiter|ohne-r2|todoRepository.todoOrganisation#kontrolle
  PASS→MONDE 2026-11-26|teamleiter|ohne-r2|verwaltungRepository.einsatzFreigabeAnfordern#kontrolle — antragId = {antrag:Urlaub m01 du 2026-12-01} : state:antraege : aucun Antrag Urlaub de m01 commençan
  PASS→FAIL 2026-12-03|mitarbeiter|check-in|M02#v3 — l'oracle attend « ok », le banc obtient « refus » : Für diesen Tag ist eine Abwesenheit genehmigt — 
  PASS→MONDE 2026-12-03|lohn|recht-entzogen|lohnKlaerungRepository.verwerfenZuruecknehmen#kontrolle — id = <id d'un cas écarté par fallVerwerfen> : lohnKlaerungRepository.liste() : aucun cas écarté (3 e
  neuf FAIL 2026-12-03|mitarbeiter|monat-zu|abwesenheitTor.zurueckziehen#kontrolle
  PASS→FAIL 2026-12-03|lnb|monat-zu|lnManagementRepository.neuZuordnen#kontrolle — l'oracle attend « ok », le banc obtient « refus » : Am Ziel liegt bereits ein Leistungsnachweis — zu
  neuf FAIL 2026-12-03|lnb|monat-zu|lnManagementRepository.tankbelegMehrfachZuordnen#kontrolle
  neuf FAIL 2026-12-03|lnb|monat-zu|lnManagementRepository.tankbelegZuordnen#kontrolle
  neuf FAIL 2026-12-03|lnb|monat-zu|lnManagementRepository.tankbelegZuordnungFreigeben#kontrolle
  neuf NICHT_SPIELBAR 2026-12-03|gf|monat-zu|notationRepository.stellungnahmeSpeichern#kontrolle
  neuf FAIL 2026-12-03|unterkunft|monat-zu|unterkunftZahlungRepository.planAbgleichen#kontrolle
  PASS→MONDE 2026-12-03|unterkunft|monat-zu|unterkunftZuordnungRepository.beenden#kontrolle — id = <id de la Zuordnung B07 de vt2609-uk-01> : unterkunftRepository.liste() : la maison vt2609-uk-0
  neuf FAIL 2026-12-03|fahrgemeinschaft|monat-zu|fahrgemeinschaftenRepository.fahrerWechseln#kontrolle
  neuf FAIL 2026-12-03|lnb|monat-zu|lnManagementRepository.tankbelegAufheben#kontrolle
  neuf FAIL 2026-12-03|material|monat-zu|materialRepository.annahmeKorrigieren#kontrolle
  PASS→FAIL 2026-12-04|gf|passage|zeitbefundRepository.abrechnungNachtragen#kontrolle — contrôle(s) en échec : AUDIT (le motif « Fehler erst nach dem Monatsabschluss vom Fahrer gemeldet » 
  PASS→FAIL 2026-12-04|einsatzleiter|ohne-m2|kettenRepository.vorbereiten#kontrolle — l'oracle attend « ok », le banc obtient « refus » : Diese Kette ist schon abgebrochen. · schon_abgeb
  PASS→FAIL 2026-12-04|einsatzleiter|ohne-m2|klaerungRepository.antworten#kontrolle — l'oracle attend « ok », le banc obtient « refus » : Diese Klärung ist bereits abgeschlossen
  PASS→FAIL 2026-12-04|einsatzleiter|ohne-m2|todoRepository.vorschlagUebernehmen#kontrolle — l'oracle attend « ok », le banc obtient « refus » : Titel ist Pflicht
  PASS→FAIL 2026-12-04|lohn|ohne-m0|abschlussRepository.schliessen#kontrolle — l'oracle attend « ok », le banc obtient « refus » : Inzwischen ist eine Lohn-Klärung dieses Monats o
Total : 34 (11-26 : 16, 12-03 : 13, 12-04 : 5). Dans le même rejeu, le compte des FAIL baisse sur les trois jours (−8, −4, −10).

