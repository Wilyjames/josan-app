// ============================================================
//  Planspiel 1215 · STADT 3D — Schicht KERN (hinterer Stadtrand, z 0..16).
//  Der Zwilling als Zwillingstürme (Kompass im Browser · Netz auf dem Server), 7 Anschlüsse, 12 Fähigkeiten, Regler (10 Reiter),
//  Leitstand (4 Kacheln), Motor-Uhr (15 Min.) · der Regelkreis (Soll mit 6 Rängen, Vergleich, Hebel, Beobachter, Vorsteuerung,
//  Störung, Alarm, fünfte Schleife) · 7 Organ-Pavillons mit allen 184 Assistenten (Inventar 6) · die Störungswolke ·
//  die Abfahrtstafel der Ausnahmen (ausnahmen.js#OPTIONEN, aktoren.js#OPTION_ZEILE) · der Rangierbahnhof des Katalogs
//  (1535 Zeilen, 11 Verteilregeln, Selbstständigkeit 1–5).
//  Vertrag : docs/planspiel-1215/stadt/AGENTEN.md. Keine Fachzahl wird hier gerechnet : alles kommt aus dem Adapter.
//  Daten der Assistenten : erzeugt aus inventar/6-assistenten.md (Teil A, 184 Zeilen).
// ============================================================
(() => {
  const ZS = window.ZS, T = () => window.THREE, V = (x, y, z) => new (T().Vector3)(x, y, z);
  const AS = [{"id":"J1","n":"Josan-Knopf","o":"STI","s":"ja","a":"7","f":"src/modules/smart/components/JosanKnopf.jsx","fn":"","k":"src/modules/smart/components/JosanKnopf.jsx","key":"smart.ma_pastille","p":"R (compte, contexte)","wo":"jedes Fenster","r":null},{"id":"J2","n":"Frage an Josan","o":"STI","s":"teil","a":"7","f":"src/lib/assistent/faktenraum.js","fn":"frageErkennen","k":"src/modules/assistent/components/AssistentFrage.jsx","key":"—","p":"R (avec sources et limites)","wo":"Josan-Assistent","r":"/assistent"},{"id":"J3","n":"Josan voll","o":"STI","s":"ja","a":"7","f":"src/lib/assistent/wissen/stellen.js","fn":"","k":null,"key":"josan:wissen_voll_1213","p":"R","wo":"Josan-Assistent","r":"/assistent"},{"id":"J4","n":"Josan Kette","o":"STI","s":"ja","a":"7","f":"src/lib/assistent/wissen/gruppe-zwilling-kette.js","fn":"","k":null,"key":"josan:wissen_kette_1213","p":"R","wo":"Josan-Assistent","r":"/assistent"},{"id":"J5","n":"Josan Szenario","o":"SIM","s":"ja","a":"4, 7","f":"src/lib/assistent/wissen/szenario.js","fn":"","k":null,"key":"josan:voll_handeln_1213","p":"S (en heures)","wo":"Josan-Assistent","r":"/assistent"},{"id":"J6","n":"Josan Vorausblick","o":"VOR","s":"ja","a":"7","f":"src/lib/assistent/wissen/vorausblickVoll.js","fn":"","k":null,"key":"josan:voll_handeln_1213","p":"V","wo":"Josan-Assistent","r":"/assistent"},{"id":"J7","n":"Fachfragen","o":"SIM","s":"iso","a":"(4 manque)","f":"src/lib/assistent/fachfragen.js","fn":"","k":null,"key":"—","p":"R, S","wo":"Josan-Assistent","r":"/assistent"},{"id":"J8","n":"Handbuch","o":"STI","s":"aus","a":"—","f":"src/lib/assistent/handbuch.js","fn":"","k":null,"key":"josan.deutsch_zuerst","p":"R (citation)","wo":"Josan-Assistent","r":"/assistent"},{"id":"J9","n":"KI-Umformulierung","o":"STI","s":"aus","a":"—","f":"src/modules/assistent/ki.js","fn":"","k":"src/modules/smart/components/KiSchalter.jsx","key":"smart.kein_modell, smart.ki_knopf, droit sonder.josan_ki","p":"reformulation seulement","wo":"Josan-Assistent","r":"/assistent"},{"id":"J10","n":"Aufträge","o":"HAN","s":"teil","a":"5","f":"src/lib/assistent/auftragKatalog.js","fn":"","k":"src/modules/assistent/components/AuftragKarte.jsx","key":"— ; josan:voll_handeln_1213 rattache chaque ordre à sa ligne du catalogue et à son niveau","p":"A (après « Ja »)","wo":"Josan-Assistent","r":"/assistent"},{"id":"J11","n":"Plan schreiben","o":"HAN","s":"teil","a":"5","f":"src/lib/assistent/planTuer.js","fn":"","k":null,"key":"josan.handeln, josan.arbzg_tor, josan:voll_handeln_1213","p":"A (Schicht écrite, confirmée serveur)","wo":"Josan-Assistent","r":"/assistent"},{"id":"J12","n":"Dauerauftrag","o":"HAN","s":"ja","a":"5","f":"src/lib/assistent/dauerauftraege.js","fn":"","k":"src/modules/assistent/components/VorbereitungenServer.jsx","key":"smart.dauerauftrag_server ; échelle unique : ligne catalogue eb9e8e1432 au niveau 4 (zwilling:alle_sinne_1213)","p":"A préparée « wartet auf Ja »","wo":"Josan-Assistent","r":"/assistent"},{"id":"J13","n":"Veille","o":"SIN","s":"teil","a":"—","f":"src/lib/assistent/veille.js","fn":"","k":null,"key":"—","p":"F → cloche","wo":"Josan-Assistent","r":"/assistent"},{"id":"J14","n":"Josan warnt vor","o":"SIN","s":"teil","a":"7","f":"src/modules/assistent/vorwarnen.js","fn":"","k":"src/modules/assistent/components/JosanVorwarnung.jsx","key":"josan.vorwarnen","p":"F (phrase dans la Lage du profil qui doit agir)","wo":"Lage","r":"/lage"},{"id":"J15","n":"Zuständig","o":"REG","s":"teil","a":"—","f":"src/modules/assistent/zustaendig.js","fn":"","k":null,"key":"josan.zustaendig","p":"routage ; « niemand zuständig » = trou","wo":"übergreifend","r":null},{"id":"J16","n":"Relais / Staffelstab","o":"HAN","s":"teil","a":"5","f":"src/lib/assistent/staffelstab.js","fn":"","k":null,"key":"fiche smart-staffelstab-lage","p":"A (passage de main)","wo":"Lage","r":"/lage"},{"id":"J17","n":"Verfügbarkeit fragen","o":"HAN","s":"iso","a":"—","f":"src/lib/assistent/verfuegbarkeitAntwort.js","fn":"","k":null,"key":"assistent:verfuegbarkeit_fenster_1130","p":"A (question), réponse routée","wo":"Josan-Assistent","r":"/assistent"},{"id":"J18","n":"Lernen","o":"GED","s":"iso","a":"(6 manque)","f":"src/lib/assistent/rueckmeldung.js","fn":"","k":"src/modules/assistent/components/RueckmeldungLeiste.jsx","key":"josan.lernen","p":"M","wo":"Josan-Assistent","r":"/assistent"},{"id":"J19","n":"Gedächtnis","o":"GED","s":"iso","a":"(6 manque)","f":"src/lib/assistent/gedaechtnis.js","fn":"","k":null,"key":"fiche josan-gedaechtnis","p":"M","wo":"Josan-Assistent","r":"/assistent"},{"id":"J20","n":"Dimensionen in der Antwort","o":"STI","s":"teil","a":"7","f":"src/modules/assistent/dimensionen.js","fn":"","k":"src/modules/assistent/components/AntwortDimensionen.jsx","key":"josan.dimensionen","p":"R","wo":"Josan-Assistent","r":"/assistent"},{"id":"J21","n":"Heute-Reiter / Josan des MA","o":"STI","s":"teil","a":"7","f":"src/lib/assistent/heute.js","fn":"abendTagAusKompass","k":"src/modules/assistent/components/HeuteReiter.jsx","key":"josan.ma_heute","p":"R","wo":"Josan-Assistent","r":"/assistent"},{"id":"J22","n":"Stimme","o":"STI","s":"aus","a":"—","f":"src/modules/assistent/stimme.js","fn":"","k":null,"key":"—","p":"entrée / sortie vocale","wo":"Josan-Assistent","r":"/assistent"},{"id":"J23","n":"Woher? / Herkunft","o":"STI","s":"teil","a":"7","f":"src/modules/assistent/woher.js","fn":"","k":"src/modules/smart/components/Herkunft.jsx","key":"josan.woher","p":"R","wo":"überall","r":null},{"id":"J24","n":"Katalog","o":"STI","s":"teil","a":"7","f":"src/lib/smart/katalog.js","fn":"","k":"src/modules/smart/components/KatalogSchirm.jsx","key":"fiche josan-katalog-ziel-1214","p":"R (liste)","wo":"Josan-Assistent","r":"/assistent"},{"id":"J25","n":"Josan im Tagesbericht","o":"VSL","s":"iso","a":"—","f":"src/modules/tagesbericht/josan.js","fn":"","k":"src/modules/tagesbericht/components/JosanAbendKarte.jsx","key":"tagesbericht:josan","p":"P","wo":"Tagesbericht","r":"/tagesbericht"},{"id":"J26","n":"Morgen / Abend","o":"STI","s":"teil","a":"1, 7","f":"src/lib/assistent/morgen.js","fn":"morgenLage","k":null,"key":"smart.morgen_abend","p":"R","wo":"Lage","r":"/lage"},{"id":"S1","n":"Kompass","o":"SIN","s":"ja","a":"1","f":"src/lib/entscheidungen.js","fn":"entscheidungen","k":null,"key":"toujours","p":"F <regel>:<key> avec titulaire, Frist, condition de clôture","wo":"Lage","r":"/lage"},{"id":"S2","n":"Später / Nicht so","o":"GED","s":"iso","a":"(1 manque)","f":"src/lib/smart/aufschub.js","fn":"","k":null,"key":"—","p":"M (report, refus)","wo":"Kompass (jedes Fenster)","r":null},{"id":"S3","n":"„Josan denkt mit\"","o":"STI","s":"teil","a":"7","f":"src/lib/smart/beifahrerPlan.js","fn":"","k":null,"key":"smart.band_sieben","p":"1–3 phrases, chacune avec sa dimension","wo":"jedes Fenster","r":null},{"id":"S4","n":"Lage","o":"STI","s":"ja","a":"6, 7","f":"src/lib/smart/lage.js","fn":"lageFuer","k":"src/modules/smart/components/Lage.jsx","key":"smart.ziele_44","p":"R","wo":"Lage","r":"/lage"},{"id":"S5","n":"Startseite / startTag","o":"STI","s":"teil","a":"7","f":"src/lib/smart/startseite.js","fn":"","k":null,"key":"—","p":"R","wo":"Startseite","r":null},{"id":"S6","n":"Verbunden","o":"STI","s":"teil","a":"7","f":"src/lib/smart/verbunden.js","fn":"","k":"src/modules/smart/components/VerbundenPanel.jsx","key":"smart.verbunden_alle, zwilling:concept_reste_1213","p":"R","wo":"überall","r":null},{"id":"S7","n":"Dossier","o":"GED","s":"teil","a":"6","f":"src/lib/smart/dossier.js","fn":"","k":"src/modules/smart/components/DossierSchirm.jsx","key":"schreib_zeile.dossiers, fiche smart-dossier-link-sicht","p":"M","wo":"Smart-Schicht","r":null},{"id":"S8","n":"Bilanz","o":"GED","s":"ja","a":"6","f":"src/lib/smart/bilanz.js","fn":"","k":"src/modules/smart/components/BilanzWoche.jsx","key":"smart:bilanz_luecke, zwilling:raccord_36_1213, zwilling:bilanz_gemessen_1213","p":"M (cas, heures mesurées)","wo":"Bilanz","r":"/bilanz"},{"id":"S9","n":"Wörterbuch der Maison","o":"GED","s":"iso","a":"(6 manque)","f":"src/lib/smart/woerterbuch.js","fn":"","k":"src/modules/smart/components/WoerterbuchSchirm.jsx","key":"—","p":"M (vocabulaire accepté par l'Admin)","wo":"Smart-Schicht","r":null},{"id":"S10","n":"Radar","o":"SIN","s":"ja","a":"6","f":"src/modules/smart/radarRepository.js","fn":"radarKurz","k":"src/modules/zwillingRegler/r36/RadarKurzKarte.jsx","key":"smart.radar_lage, zwilling:raccord_36_1213","p":"F (score, lacunes)","wo":"Lage","r":"/lage"},{"id":"S11","n":"Ziele","o":"STI","s":"teil","a":"—","f":"src/modules/smart/lageZiele.js","fn":"","k":"src/modules/smart/components/LageZiele.jsx","key":"smart.ziele_44","p":"R","wo":"Lage","r":"/lage"},{"id":"S12","n":"Auftragsbuch Server / Später","o":"GED","s":"teil","a":"5","f":"src/modules/smart/auftragRepository.js","fn":"","k":null,"key":"fiche smart-auftragsbuch-server","p":"M","wo":"Smart-Schicht","r":null},{"id":"S13","n":"Tagesvers","o":"STI","s":"aus","a":"—","f":"src/modules/smart/tagesvers.js","fn":"","k":null,"key":"—","p":"phrase du jour","wo":"Startseite","r":null},{"id":"S14","n":"Dimensionen SMART","o":"REG","s":"ja","a":"—","f":"src/lib/smart/dimensionen.js","fn":"","k":null,"key":"—","p":"étiquette de chaque fait","wo":"übergreifend","r":null},{"id":"P1","n":"Zu tun","o":"SIN","s":"teil","a":"1","f":"src/lib/planung/zuTunGruppen.js","fn":"","k":"src/modules/einsatzsteuerung/components/PlanungsPanel.jsx","key":"—","p":"F","wo":"Wochenplan","r":"/plan"},{"id":"P2","n":"Vorschlag","o":"VSL","s":"ja","a":"2, 3","f":"src/lib/planung/wochenVorschlag.js","fn":"","k":"src/modules/einsatzsteuerung/components/PlanungsPanel.jsx","key":"— ; zwilling:alle_sinne_1213 (manques → file), zwilling:q3_konzept_1213 (Soll de couverture q3/abdeckung.js), zwilling:r","p":"P (brouillon en diff, raisons, 3 suivants)","wo":"Wochenplan","r":"/plan"},{"id":"P3","n":"Kandidaten-Rang","o":"VSL","s":"ja","a":"2, 3, 6","f":"src/lib/planungsAssistent.js","fn":"","k":"src/modules/einsatzsteuerung/components/AssistentPanel.jsx","key":"zwilling:raccord_36_1213, zwilling:ort_im_rang_1213, zwilling:notation_im_rang_1213 (éteinte : décision RH de la proprié","p":"P (rang + pourquoi)","wo":"Wochenplan","r":"/plan"},{"id":"P4","n":"Planungsstil","o":"GED","s":"iso","a":"(6 manque)","f":"src/lib/planungsstil.js","fn":"","k":null,"key":"—","p":"M","wo":"Wochenplan","r":"/plan"},{"id":"P5","n":"Strategie","o":"VSL","s":"iso","a":"—","f":"src/modules/einsatzsteuerung/logic.js","fn":"STRATEGIE_LABEL","k":"src/modules/einsatzsteuerung/components/BaremEditor.jsx","key":"—","p":"réglage","wo":"Wochenplan","r":"/plan"},{"id":"P6","n":"Ersatz vorschlagen / Was wäre wenn / Vergleich / Fairness","o":"SIM","s":"iso","a":"(4 manque)","f":"src/lib/planung/wochenLots.js","fn":"","k":"src/modules/einsatzsteuerung/components/PlanungsVergleich.jsx","key":"—","p":"S (remplaçant avec coût, deux variantes, barre d'équité)","wo":"Wochenplan","r":"/plan"},{"id":"P7","n":"Plan per Satz","o":"HAN","s":"teil","a":"5","f":"src/lib/planung/planSatz.js","fn":"","k":null,"key":"—","p":"P (brouillon)","wo":"Wochenplan","r":"/plan"},{"id":"P8","n":"Diese Woche prüfen","o":"SIM","s":"teil","a":"4","f":"src/modules/einsatzsteuerung/wochePruefen.js","fn":"","k":"src/modules/einsatzsteuerung/components/WochePruefen.jsx","key":"smart.zwilling_woche","p":"S","wo":"Wochenplan","r":"/plan"},{"id":"P9","n":"Zwilling starten","o":"SIM","s":"iso","a":"(4 manque)","f":"src/legacy/App.jsx","fn":"","k":"src/legacy/App.jsx","key":"— (Wortlaut 455)","p":"S (bac à sable, reprise)","wo":"Wochenplan","r":"/plan"},{"id":"P10","n":"Kontingent nach Vertrag","o":"SIN","s":"teil","a":"1","f":"src/lib/planung/vertragsKontingent.js","fn":"","k":"src/modules/einsatzsteuerung/components/KontingentPanel.jsx","key":"planung:vertrag_kontingent_1119, _durchgehend_1120","p":"F (dépassement), Freigabe","wo":"Wochenplan","r":"/plan"},{"id":"P11","n":"Sollbesetzung / ArbZG-Tor / Schutz bestätigter Schicht","o":"SIN","s":"teil","a":"1","f":"src/lib/sollBesetzung.js","fn":"","k":null,"key":"planung:arbzg_streng","p":"F (Schicht rouge), refus d'écriture","wo":"Wochenplan","r":"/plan"},{"id":"P12","n":"Impakt / Konsequenzen / Wirkung vorab","o":"SIM","s":"ja","a":"4, 7","f":"src/lib/impakt.js","fn":"","k":"src/modules/zwillingRegler/etape5/ImpaktVorschau.jsx","key":"zwilling:modul_band_1213, concept:impakt_vor_speichern","p":"S (qui est touché, combien d'heures, quelles conditions pass","wo":"Wochenplan","r":"/plan"},{"id":"P13","n":"Plan senden → Mitgezogen","o":"STO","s":"ja","a":"1, 3","f":"src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx","fn":"","k":"src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx","key":"zwilling:q3_konzept_1213, zwilling:ein_zustand_1213, zwilling:q5_t7_1213","p":"F (ce qui change pour chaque module), événement planaenderun","wo":"Wochenplan","r":"/plan"},{"id":"P14","n":"Autopilot Planung","o":"HAN","s":"ja","a":"5","f":"src/modules/autopilotPlanung/AutopilotPlanKarte.jsx","fn":"","k":"src/modules/autopilotPlanung/AutopilotPlanKarte.jsx","key":"autopilot:plan_1214 + zwilling:autopilot_1214","p":"A seule (main dorée)","wo":"Wochenplan","r":"/plan"},{"id":"P15","n":"Adress-Vorschlag","o":"VSL","s":"iso","a":"—","f":"src/modules/einsatzsteuerung/adressVorschlag.js","fn":"","k":null,"key":"—","p":"P","wo":"Wochenplan","r":"/plan"},{"id":"K1","n":"Ketten","o":"HAN","s":"ja","a":"5","f":"src/lib/ketten/kette.js","fn":"","k":null,"key":"— ; zwilling:alle_sinne_1213 (une seule main : niveau de la ligne <kette>#n) ; zwilling:ablauf_kontrolle_1213 (comparée ","p":"A (étapes)","wo":"Wochenplan","r":"/plan"},{"id":"K2","n":"Ersatz vorbereiten / Ersatz-Simulation / Ersatz abgelehnt","o":"SIM","s":"teil","a":"4, 5, 6","f":"src/modules/ketten/components/ErsatzVorbereiten.jsx","fn":"","k":"src/modules/ketten/components/ErsatzVorbereiten.jsx","key":"ketten:ersatz_abgelehnt_1130","p":"S (« n Konflikte ») puis A","wo":"Wochenplan","r":"/plan"},{"id":"K3","n":"Ketten Neuer Auftrag / Baustellenende / Aufnahme / Audit-Probe","o":"HAN","s":"teil","a":"5","f":"src/lib/ketten/neuerAuftrag.js","fn":"","k":null,"key":"—","p":"A","wo":"Projekte, Stammdaten, Verwaltung, QM","r":null},{"id":"K4","n":"Erneuerung","o":"VSL","s":"teil","a":"—","f":"src/lib/ketten/erneuerung.js","fn":"","k":"src/modules/ketten/components/ErneuerungVorschlaege.jsx","key":"—","p":"P","wo":"Verwaltung","r":null},{"id":"K5","n":"Kette → Kompass","o":"REG","s":"ja","a":"1","f":"src/lib/ketten/ketteKompass.js","fn":"","k":null,"key":"fiche smart-kette-kompass","p":"F","wo":"Kompass (jedes Fenster)","r":null},{"id":"K6","n":"Kette veraltet","o":"SIN","s":"teil","a":"—","f":"src/lib/ketten/veraltet.js","fn":"","k":null,"key":"—","p":"F","wo":"Ketten","r":null},{"id":"Z1","n":"Gemeinsamer Zustand","o":"REG","s":"ja","a":"1","f":"src/modules/zwillingZustand/zustand.js","fn":"useZwillingZustand","k":null,"key":"zwilling:ein_zustand_1213","p":"F (une seule file)","wo":"App-Schale","r":null},{"id":"Z2","n":"Brücke der Assistenten","o":"REG","s":"ja","a":"2","f":"src/modules/zwillingZustand/assistenten.js","fn":"assistentAbgleichen","k":null,"key":"zwilling:ein_zustand_1213, zwilling:alle_sinne_1213","p":"F","wo":"App-Schale","r":null},{"id":"Z3","n":"Ereignisse","o":"STO","s":"ja","a":"1","f":"src/modules/zwillingZustand/n3Emittenten1213.js","fn":"lnAbgelehntEreignisse","k":"src/modules/zwillingRegler/conceptReste/StoerungMelden.jsx","key":"zwilling:ein_zustand_1213, n3:q2_reste_1213, zwilling:q2_konzept_1213, zwilling:concept_reste_1213, autopilot:verw_1214","p":"F « blitz » adressé à tous les profils touchés","wo":"überall","r":null},{"id":"Z4","n":"Kette der Stunde","o":"REG","s":"ja","a":"—","f":"src/modules/zwillingRegler/stundenKette.js","fn":"GLIEDER","k":"src/modules/zwillingRegler/components/StundenKette.jsx","key":"zwilling:stundenkette_1213","p":"F (pertes, goulot, heures bloquées)","wo":"Zwilling-Steuerung","r":"/zwilling_regler"},{"id":"Z5","n":"Messung + Schätzung + Beobachter","o":"VOR","s":"ja","a":"—","f":"src/modules/zwillingRegler/messung/schaetzung.js","fn":"","k":null,"key":"zwilling:messung_alles_1213, zwilling:q6_konzept_1213","p":"V « geschätzt »","wo":"Zwilling-Steuerung","r":"/zwilling_regler"},{"id":"Z6","n":"Leitstand","o":"REG","s":"ja","a":"—","f":"src/modules/zwillingRegler/leitstand/Leitstand.jsx","fn":"","k":"src/modules/zwillingRegler/leitstand/Leitstand.jsx","key":"zwilling:leitstand_voll_1213","p":"F classés + 2–3 options","wo":"Zwilling-Steuerung","r":"/zwilling_regler"},{"id":"Z7","n":"Regler / Eine Seite","o":"REG","s":"ja","a":"—","f":"src/modules/zwillingRegler/etape7/ReglerSeite.jsx","fn":"","k":"src/modules/zwillingRegler/etape7/ReglerSeite.jsx","key":"zwilling:regler_1213, zwilling:regler_eine_seite_1213","p":"réglage","wo":"Zwilling-Steuerung","r":"/zwilling_regler"},{"id":"Z8","n":"Regelschleife","o":"REG","s":"ja","a":"5","f":"src/modules/zwillingRegler/q1Konzept/regelschleife.js","fn":"","k":"src/modules/zwillingRegler/q1Konzept/RegelSchleife.jsx","key":"zwilling:q1_konzept_1213","p":"P / A","wo":"Zwilling-Steuerung","r":"/zwilling_regler"},{"id":"Z9","n":"Engpass führt","o":"REG","s":"ja","a":"3","f":"src/modules/zwillingRegler/q2rest/engpassFuehrt.js","fn":"","k":"src/modules/zwillingRegler/q2rest/EngpassKarte.jsx","key":"n3:q2_reste_1213","p":"priorité","wo":"Lage","r":"/lage"},{"id":"Z10","n":"Gemeinsamer Simulator","o":"SIM","s":"ja","a":"4","f":"src/modules/zwillingRegler/leitstand/simulator.js","fn":"","k":"src/modules/zwillingRegler/q6/HebelRejeu.jsx","key":"zwilling:leitstand_voll_1213, zwilling:q6_konzept_1213, zwilling:q2_konzept_1213","p":"S (deux colonnes « heute / simuliert »)","wo":"Zwilling-Steuerung","r":"/zwilling_regler"},{"id":"Z11","n":"Ersatz nach Wirkung / Ausfall · drei Optionen","o":"VSL","s":"ja","a":"3","f":"src/modules/zwillingRegler/verhalten/ersatzNachWirkung.js","fn":"","k":"src/modules/zwillingRegler/q6/ErsatzOptionen.jsx","key":"zwilling:q6_konzept_1213, zwilling:q2_konzept_1213","p":"P classées","wo":"Leitstand, Abwesenheit","r":null},{"id":"Z12","n":"Alle Vorschläge nach Wirkung","o":"VSL","s":"ja","a":"3","f":"src/modules/zwillingRegler/q3/alleVorschlaege.js","fn":"","k":"src/modules/zwillingRegler/q3/AlleVorschlaege.jsx","key":"zwilling:q3_konzept_1213","p":"P classées","wo":"Wochenplan","r":"/plan"},{"id":"Z13","n":"Vorausblick","o":"VOR","s":"ja","a":"7","f":"src/modules/zwillingRegler/etape6/vorausblick.js","fn":"","k":"src/modules/zwillingRegler/etape6/components/Vorausblick.jsx","key":"zwilling:ablauf_kontrolle_1213 + zwilling:alle_sinne_1213, zwilling:q3_konzept_1213, zwilling:q2_konzept_1213, zwilling:","p":"V","wo":"Lage","r":"/lage"},{"id":"Z14","n":"Ablauf-Kontrolle","o":"SIN","s":"ja","a":"—","f":"src/modules/zwillingRegler/etape6/kontrolle.js","fn":"","k":null,"key":"zwilling:ablauf_kontrolle_1213","p":"F + « Warum? »","wo":"Lage","r":"/lage"},{"id":"Z15","n":"Prognose gegen Ist","o":"GED","s":"ja","a":"6","f":"src/modules/zwillingRegler/q2rest/prognoseIst.js","fn":"","k":"src/modules/zwillingRegler/q2rest/PrognoseIstKarte.jsx","key":"n3:q2_reste_1213, zwilling:leitstand_voll_1213","p":"M + P (facteur de correction, nouveau Soll)","wo":"Zwilling-Steuerung","r":"/zwilling_regler"},{"id":"Z16","n":"Schwellen-Vorschläge","o":"GED","s":"ja","a":"6","f":"src/modules/zwillingRegler/q2rest/schwellenVorschlag.js","fn":"","k":"src/modules/zwillingRegler/q2rest/SchwellenVorschlaege.jsx","key":"n3:q2_reste_1213","p":"P (jamais appliqué sans Ja)","wo":"Zwilling-Steuerung","r":"/zwilling_regler"},{"id":"Z17","n":"Mein Regelkreis","o":"STI","s":"ja","a":"7","f":"src/modules/zwillingRegler/etape4/profilRegelkreis.js","fn":"","k":"src/modules/zwillingRegler/etape4/ProfilRegelkreis.jsx","key":"zwilling:profil_regelkreis_1213","p":"R","wo":"Lage","r":"/lage"},{"id":"Z18","n":"Zwilling-Band","o":"STI","s":"ja","a":"7","f":"src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx","fn":"","k":"src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx","key":"zwilling:modul_band_1213","p":"R","wo":"jedes Modul","r":null},{"id":"Z19","n":"Modul-Verhalten","o":"DIV","s":"ja","a":"2, 7","f":"src/modules/zwillingRegler/verhalten/register.js","fn":"","k":null,"key":"zwilling:modul_verhalten_1213","p":"F / V / P","wo":"alle Module","r":null},{"id":"Z20","n":"Band handeln","o":"HAN","s":"ja","a":"5","f":"src/modules/zwillingRegler/verhalten/bandHandeln.js","fn":"","k":null,"key":"zwilling:modul_verhalten_1213","p":"A (main dorée)","wo":"Band","r":null},{"id":"Z21","n":"Selbstständigkeit 1–5","o":"HAN","s":"ja","a":"5","f":"src/modules/zwillingRegler/selbst/selbst.js","fn":"","k":"src/modules/zwillingRegler/selbst/SelbstWahl.jsx","key":"zwilling:autopilot_1214, zwilling:stufe5_1213","p":"réglage de l'autonomie","wo":"Zwilling-Steuerung","r":"/zwilling_regler"},{"id":"Z22","n":"Übung mit der Vorwoche","o":"SIM","s":"ja","a":"4","f":"src/modules/zwillingRegler/uebung/vorwocheUebung.js","fn":"","k":"src/modules/zwillingRegler/uebung/VorwocheUebung.jsx","key":"zwilling:vorwoche_uebung_1213","p":"S (questions d'entraînement)","wo":"Zwilling-Steuerung","r":"/zwilling_regler"},{"id":"Z23","n":"Übungswelt","o":"SIM","s":"ja","a":"4","f":"src/modules/zwillingRegler/leitstand/uebungswelt.js","fn":"","k":null,"key":"zwilling:leitstand_voll_1213","p":"S (rien n'est écrit)","wo":"Tutorial","r":null},{"id":"Z24","n":"ZwillingAccueil","o":"STI","s":"ja","a":"7","f":"src/modules/zwillingRegler/raccord7/ZwillingAccueil.jsx","fn":"profilGewicht","k":"src/modules/zwillingRegler/raccord7/ZwillingAccueil.jsx","key":"zwilling:raccord_7_1213","p":"R","wo":"Lage","r":"/lage"},{"id":"Z25","n":"StimmeGesamt","o":"STI","s":"ja","a":"7","f":"src/modules/zwillingRegler/raccord7/StimmeGesamt.jsx","fn":"","k":"src/modules/zwillingRegler/raccord7/StimmeGesamt.jsx","key":"zwilling:raccord_7_1213","p":"R + meilleure action","wo":"Schublade","r":null},{"id":"Z26","n":"Vertretung-Vorschlag","o":"VSL","s":"ja","a":"—","f":"src/modules/zwillingRegler/vertretungVorschlag.js","fn":"","k":null,"key":"zwilling:katalog_ueberall_1213","p":"P","wo":"Zwilling-Steuerung","r":"/zwilling_regler"},{"id":"Z27","n":"Eine Verteilung","o":"REG","s":"ja","a":"1","f":"src/lib/entscheidungen.js","fn":"","k":null,"key":"zwilling:eine_verteilung_1213, zwilling:katalog_verteilung_1213","p":"routage","wo":"App-Schale","r":null},{"id":"Z28","n":"Diagnose-Zwilling","o":"SIN","s":"ja","a":"—","f":"src/modules/zwillingRegler/verhalten/diagnoseZwilling.js","fn":"","k":"src/modules/zwillingRegler/verhalten/DiagnoseZwilling.jsx","key":"zwilling:modul_verhalten_1213","p":"F","wo":"Diagnose","r":"/diagnose"},{"id":"Z29","n":"Ereignis-Start","o":"HAN","s":"ja","a":"5","f":"src/modules/zwillingRegler/q2rest/ereignisStart.js","fn":"","k":"src/modules/zwillingRegler/q2rest/EreignisStartKarte.jsx","key":"n3:q2_reste_1213","p":"A (démarrée ou « wartet auf Ja »)","wo":"Lage","r":"/lage"},{"id":"Z30","n":"Bilanz Plan","o":"VOR","s":"ja","a":"7","f":"src/modules/zwillingRegler/q3/bilanzPlan.js","fn":"","k":null,"key":"zwilling:q3_konzept_1213, zwilling:q5_t7_1213, zwilling:q2_konzept_1213","p":"V / R","wo":"Lage","r":"/lage"},{"id":"N1","n":"Signal-Register / Verdrahtung / Katalog-Fusion","o":"REG","s":"ja","a":"1","f":"src/lib/zwilling/signalRegister.js","fn":"","k":null,"key":"zwilling:kette_fusion_1204","p":"signal (sonne une fois par personne)","wo":"Server","r":null},{"id":"N2","n":"Vorschläge des Netzes","o":"VSL","s":"ja","a":"1, 5","f":"src/lib/zwilling/netzLauf.js","fn":"","k":"src/modules/tagesbericht/components/NetzVorschlaege.jsx","key":"tagesbericht:netz","p":"P (démarrer un Ablauf)","wo":"Tagesberichte Team (Netz)","r":"/tagesberichte_team"},{"id":"N3","n":"Stufen 0–3","o":"HAN","s":"ja","a":"5","f":"src/modules/tagesbericht/stufe3Vorschlag.js","fn":"","k":null,"key":"netz:stufe3_vorschlag_1204, netz:pause_fragt_1204 ; échelle unique via zwilling:alle_sinne_1213","p":"A (0 Aus, 1 Vorschlagen, 2 Auto mit Einspruch, 3 Auto)","wo":"Tagesberichte Team (Netz)","r":"/tagesberichte_team"},{"id":"N4","n":"Einstellung testen","o":"SIM","s":"teil","a":"4","f":"src/modules/tagesbericht/rejeuReglage.js","fn":"","k":null,"key":"zwilling:rejeu_reglage_1203, zwilling:rejeu_global_1204","p":"S","wo":"Zwilling-Steuerung","r":"/zwilling_regler"},{"id":"N5","n":"Was wäre, wenn?","o":"SIM","s":"ja","a":"4","f":"src/modules/tagesbericht/wasWaere.js","fn":"","k":null,"key":"zwilling:was_waere_1203, _komplett_1204","p":"S","wo":"Tagesberichte Team (Netz)","r":"/tagesberichte_team"},{"id":"N6","n":"Das Netz lernt","o":"GED","s":"teil","a":"6","f":"src/modules/tagesbericht/zwillingLernen.js","fn":"","k":null,"key":"zwilling:lernen_1203, _komplett_1204","p":"M + P (jamais appliqué seul)","wo":"Tagesberichte Team (Netz)","r":"/tagesberichte_team"},{"id":"N7","n":"Entlastung Einsatzleitung / Mein Teil des Netzes","o":"SIM","s":"teil","a":"4","f":"src/modules/tagesbericht/entlastung.js","fn":"","k":null,"key":"zwilling:qv2_entlastung_1203","p":"S","wo":"Tagesberichte Team (Netz)","r":"/tagesberichte_team"},{"id":"N8","n":"Messung des Netzes","o":"SIN","s":"teil","a":"—","f":"src/modules/tagesbericht/netzMessung.js","fn":"","k":null,"key":"zwilling:messung_1203","p":"F (phrases)","wo":"Tagesberichte Team (Netz)","r":"/tagesberichte_team"},{"id":"N9","n":"Leitstand / Cockpit / Profil-Verteilung / Verteilung","o":"STI","s":"teil","a":"—","f":"src/modules/tagesbericht/netzLeitstand.js","fn":"","k":null,"key":"zwilling:leitstand_1201, netz:cockpit_1202, netz:profil_verteilung_1207, zwilling:verteilung_1204","p":"R","wo":"Tagesberichte Team (Netz)","r":"/tagesberichte_team"},{"id":"N10","n":"Signal-Regler / Kanal / Schwelle / Eskalation / Funktion / Schritt-Steuerung / Tempo","o":"REG","s":"ja","a":"—","f":"src/modules/tagesbericht/signalRegler.js","fn":"","k":null,"key":"zwilling:*_1204, netz:signal_kanal_1204","p":"réglages","wo":"Tagesberichte Team (Netz)","r":"/tagesberichte_team"},{"id":"N11","n":"Mein digitaler Zwilling","o":"STI","s":"ja","a":"7","f":"src/modules/tagesbericht/components/MeinZwilling.jsx","fn":"","k":"src/modules/tagesbericht/components/MeinZwilling.jsx","key":"zwilling:mein_zwilling_1205, zwilling:mein_fokus_1208","p":"R","wo":"Mein digitaler Zwilling","r":"/mein_zwilling"},{"id":"N12","n":"Tagesbericht Lernen","o":"GED","s":"iso","a":"—","f":"src/modules/tagesbericht/lernen.js","fn":"","k":null,"key":"tagesbericht:lernen","p":"P","wo":"Tagesbericht","r":"/tagesbericht"},{"id":"N13","n":"Ziele / Zielgespräch / Fristen / Diktat","o":"STI","s":"iso","a":"—","f":"src/modules/tagesbericht/ziele.js","fn":"","k":null,"key":"tagesbericht:ziele, tagesbericht:diktat","p":"R / M","wo":"Tagesbericht","r":"/tagesbericht"},{"id":"N14","n":"Wochenvorrat","o":"VSL","s":"teil","a":"—","f":"src/modules/tagesbericht/vorrat.js","fn":"","k":"src/modules/tagesbericht/components/WochenVorrat.jsx","key":"tagesbericht:vorrat_ruhe","p":"P","wo":"Tagesberichte Team (Netz)","r":"/tagesberichte_team"},{"id":"N15","n":"Vertretung / Übergabe","o":"HAN","s":"teil","a":"5","f":"src/modules/tagesbericht/vertretungQuelle.js","fn":"","k":null,"key":"—","p":"A (passage)","wo":"Tagesberichte Team (Netz)","r":"/tagesberichte_team"},{"id":"N16","n":"Draht-Vorschläge","o":"VSL","s":"iso","a":"—","f":"src/lib/zwilling/drahtVorschlaege.js","fn":"","k":null,"key":"—","p":"P à la propriétaire","wo":"ohne eigenes Fenster (Fragen an die Inhaberin)","r":null},{"id":"L1","n":"Lohn-Prüfassistent","o":"SIN","s":"ja","a":"2","f":"src/modules/lohn/pruefassistent.js","fn":"PRUEF_URSACHE","k":"src/modules/lohn/components/PruefassistentPanel.jsx","key":"lohn:pruef_vorschuss_faellig, lohn:pruefassistent_mineurs ; zwilling:lohn_pruefung_1213 + alle_sinne + ein_zustand","p":"F (code + rôle, jamais un montant)","wo":"Lohn","r":"/lohn"},{"id":"L2","n":"Klärung","o":"SIN","s":"iso","a":"—","f":"src/modules/lohn/klaerung.js","fn":"","k":null,"key":"—","p":"F","wo":"Lohn","r":"/lohn"},{"id":"L3","n":"Büro-Plausi","o":"SIN","s":"iso","a":"—","f":"src/modules/lohn/bueroPlausi.js","fn":"","k":null,"key":"lohn:algo_okt_1114","p":"F","wo":"Lohn","r":"/lohn"},{"id":"L4","n":"Vormonatsvergleich","o":"SIN","s":"iso","a":"—","f":"src/modules/lohn/vormonatVergleich.js","fn":"","k":null,"key":"—","p":"F","wo":"Lohn","r":"/lohn"},{"id":"L5","n":"Lohn ≈","o":"VOR","s":"iso","a":"—","f":"src/lib/lohnWocheSchaetzung.js","fn":"","k":null,"key":"—","p":"V","wo":"Wochenplan","r":"/plan"},{"id":"LN1","n":"LN-Prüfscore","o":"SIN","s":"ja","a":"2","f":"src/modules/ln/pruefscore.js","fn":"","k":"src/modules/ln/components/LnPruefPanel.jsx","key":"zwilling:ein_zustand_1213","p":"F","wo":"Leistungsnachweise","r":"/ln"},{"id":"LN2","n":"LN Postfach-Radar","o":"SIN","s":"ja","a":"2","f":"src/modules/ln/postfachRadar.js","fn":"","k":"src/modules/ln/components/LnPostfach.jsx","key":"zwilling:ein_zustand_1213","p":"F ln_fehlt → maillon 5","wo":"Leistungsnachweise","r":"/ln"},{"id":"LN3","n":"LN abgelehnt","o":"STO","s":"ja","a":"1","f":"src/modules/ln/components/LnPruefPanel.jsx","fn":"","k":"src/modules/ln/components/LnPruefPanel.jsx","key":"zwilling:ein_zustand_1213","p":"F « blitz »","wo":"Leistungsnachweise","r":"/ln"},{"id":"LN4","n":"LN Vorbereitung","o":"HAN","s":"teil","a":"5","f":"src/modules/ln/components/LnwVorbereitung.jsx","fn":"","k":"src/modules/ln/components/LnwVorbereitung.jsx","key":"ln:vorbereitet_nur_auf_wunsch","p":"A (brouillon)","wo":"Leistungsnachweise","r":"/ln"},{"id":"LN5","n":"LN-Versand","o":"HAN","s":"teil","a":"(5)","f":"src/modules/projekte/lnVersand/lnMailRegeln.js","fn":"","k":"src/modules/projekte/lnVersand/LnVersandSchirm.jsx","key":"ln:mail_ms_1203, ln:versand_vorschau_voll_1212","p":"A seule (main dorée)","wo":"Projekte","r":"/projekte"},{"id":"LN6","n":"LN-Optimierung","o":"VSL","s":"iso","a":"—","f":"src/lib/lnOptimierung.js","fn":"","k":null,"key":"constantes nommées","p":"P","wo":"Leistungsnachweise","r":"/ln"},{"id":"LN7","n":"Rechnung-Abgleich","o":"VSL","s":"iso","a":"—","f":"src/modules/ln/components/RechnungAbgleich.jsx","fn":"","k":"src/modules/ln/components/RechnungAbgleich.jsx","key":"—","p":"P 1:1","wo":"Leistungsnachweise","r":"/ln"},{"id":"LN8","n":"LN-Abruf-Vorschlag","o":"VSL","s":"teil","a":"—","f":"src/lib/lv/lnAbrufTabelle.js","fn":"","k":"src/modules/projekte/components/AbrufVorschlaege.jsx","key":"projekte:ln_abruf_vorschlag_1204","p":"P","wo":"Projekte","r":"/projekte"},{"id":"PJ1","n":"LV-Wächter / Alarm-Zentrale","o":"SIN","s":"ja","a":"2, 3","f":"src/modules/projekte/components/LvWaechter.jsx","fn":"","k":"src/modules/projekte/components/LvWaechter.jsx","key":"concept:lv_waechter_1214 + alle_sinne + ein_zustand","p":"F lv_alarm","wo":"Projekte","r":"/projekte"},{"id":"PJ2","n":"Soll aus LV-Gruppen","o":"REG","s":"teil","a":"—","f":"src/modules/projekte/sollLvGruppen1212.js","fn":"","k":"src/modules/projekte/components/SollLvMatrix.jsx","key":"projekte:soll_lv_gruppen_1212","p":"Soll / Ist par fonction","wo":"Projekte","r":"/projekte"},{"id":"PJ3","n":"Nachtrag-Tracker / NT-Vorschlag / Nachtrag-Kandidaten","o":"VOR","s":"teil","a":"—","f":"src/modules/projekte/tracker.js","fn":"","k":"src/modules/projekte/components/TrackerAlarm.jsx","key":"trackerSchalter1204, n3:q2_reste_1213","p":"V + P","wo":"Projekte","r":"/projekte"},{"id":"PJ4","n":"Machbarkeit prüfen","o":"SIM","s":"teil","a":"4, 6","f":"src/lib/zwilling/machbarkeit.js","fn":"","k":"src/modules/projekte/components/MachbarkeitPanel.jsx","key":"— ; « Aus der Erfahrung » sous zwilling:raccord_36_1213","p":"S + M (variante)","wo":"Projekte","r":"/projekte"},{"id":"PJ5","n":"Projekte-Zwilling","o":"VOR","s":"ja","a":"7","f":"src/modules/zwillingRegler/verhalten/projekteZwilling.js","fn":"","k":null,"key":"zwilling:modul_verhalten_1213","p":"V","wo":"Projekte","r":"/projekte"},{"id":"PR1","n":"Sicherungsplan einlesen","o":"SIN","s":"teil","a":"—","f":"src/modules/projektierung/siplaLesen.js","fn":"","k":"src/modules/projektierung/components/PlanungAusSipla.jsx","key":"—","p":"F (lignes)","wo":"Projektierung","r":"/projektierung"},{"id":"PR2","n":"Besetzungsvorschlag / Besetzungsabgleich","o":"VSL","s":"ja","a":"2","f":"src/modules/projektierung/besetzungVorschlag.js","fn":"","k":"src/modules/projektierung/components/SchichtProjektierung.jsx","key":"zwilling:alle_sinne_1213","p":"P + F besetzung_abweichung","wo":"Projektierung","r":"/projektierung"},{"id":"PR3","n":"Lageplan automatique / Prüfungen / heute zu tun / Bedarf","o":"VSL","s":"teil","a":"7","f":"src/modules/projektierung/lageplanAuto.js","fn":"","k":null,"key":"— ; comportement projektierung_bedarf","p":"P / F","wo":"Projektierung","r":"/projektierung"},{"id":"PR4","n":"KI-Hilfe","o":"VSL","s":"iso","a":"—","f":"src/modules/projektierung/kiHilfe.js","fn":"","k":"src/modules/projektierung/components/LeseberichtAbschnitt.jsx","key":"haus.ki (éteinte)","p":"P","wo":"Projektierung","r":"/projektierung"},{"id":"PR5","n":"Kalkulation","o":"SIM","s":"iso","a":"(4 manque)","f":"src/modules/projektierung/kalkulation.js","fn":"","k":"src/modules/projektierung/components/KalkulationAbschnitt.jsx","key":"—","p":"S","wo":"Projektierung","r":"/projektierung"},{"id":"KS1","n":"Plausibilität","o":"SIN","s":"ja","a":"2","f":"src/modules/kraftstoff/plausibilitaet.js","fn":"","k":"src/modules/kraftstoff/components/LeitstandAnfragen.jsx","key":"zwilling:alle_sinne_1213","p":"F kraftstoff_plausibilitaet","wo":"Kraftstoff","r":"/fuel"},{"id":"KS2","n":"Verbrauchsschätzung / Wochenprognose / Server-Alarm","o":"VOR","s":"teil","a":"7","f":"src/modules/kraftstoff/verbrauchSchaetzung.js","fn":"","k":"src/modules/kraftstoff/components/VerbrauchWoche.jsx","key":"zwilling:verlauf_ehrlich_1213 ; Vorausblick zwilling:q3_konzept_1213","p":"V + F (cloche)","wo":"Kraftstoff","r":"/fuel"},{"id":"KS3","n":"Doppelbeleg","o":"SIN","s":"iso","a":"—","f":"src/modules/kraftstoff/doppelbeleg.js","fn":"","k":null,"key":"—","p":"F","wo":"Kraftstoff","r":"/fuel"},{"id":"KS4","n":"Zuordnung-Vorwahl / Start-Vorschlag / OCR","o":"VSL","s":"iso","a":"—","f":"src/modules/kraftstoff/zuordnungVorwahl.js","fn":"","k":null,"key":"—","p":"P","wo":"Kraftstoff","r":"/fuel"},{"id":"KS5","n":"Lexoffice-Versand + Geld-Autopilot","o":"HAN","s":"ja","a":"5","f":"src/modules/kraftstoff/lexofficeStatus.js","fn":"","k":null,"key":"kraftstoff:lexoffice_status_1201, autopilot:geld_1214","p":"A (après Freigabe, puis seul)","wo":"Kraftstoff","r":"/fuel"},{"id":"KS6","n":"Kraftstoff-Zwilling","o":"SIN","s":"ja","a":"7","f":"src/modules/zwillingRegler/verhalten/kraftstoffZwilling.js","fn":"","k":null,"key":"zwilling:modul_verhalten_1213","p":"F / V","wo":"Kraftstoff","r":"/fuel"},{"id":"KS7","n":"Szenario Kraftstoffpreis €/l","o":"SIM","s":"iso","a":"(4 manque)","f":"src/legacy/App.jsx","fn":"","k":"src/legacy/App.jsx","key":"—","p":"S","wo":"Finanzen","r":null},{"id":"FG1","n":"Vorschläge","o":"VSL","s":"teil","a":"3, 5","f":"src/modules/fahrgemeinschaft/logic.js","fn":"","k":"src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx","key":"— ; recalcul après envoi du plan (q3/nachziehen.js) ; analyse lancée par l'autopilote (autopilotRessourcen/haende.js)","p":"P","wo":"Fahrgemeinschaft","r":"/fahrgemeinschaft"},{"id":"FG2","n":"Szenarien A–D","o":"SIM","s":"ja","a":"4","f":"src/modules/fahrgemeinschaft/szenarien.js","fn":"","k":"src/modules/fahrgemeinschaft/components/FgSzenarien.jsx","key":"zwilling:q6_konzept_1213","p":"S","wo":"Fahrgemeinschaft","r":"/fahrgemeinschaft"},{"id":"FG3","n":"Nicht optimiert","o":"SIN","s":"teil","a":"—","f":"src/modules/fahrgemeinschaft/indikator.js","fn":"","k":null,"key":"—","p":"F","wo":"Wochenplan","r":"/plan"},{"id":"FG4","n":"Probleme","o":"SIN","s":"ja","a":"2","f":"src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx","fn":"","k":"src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx","key":"zwilling:alle_sinne_1213","p":"F fahrgemeinschaft_problem (heures estimées)","wo":"Fahrgemeinschaft","r":"/fahrgemeinschaft"},{"id":"U1","n":"Unterkunft-Entscheidung / Tankgeld oder Unterkunft","o":"VSL","s":"teil","a":"3","f":"src/modules/unterkunft/entscheidung.js","fn":"","k":null,"key":"—","p":"P","wo":"Unterkunft","r":"/unterkunft"},{"id":"U2","n":"Automatische Prüfung / Neubewertung / Bedarf aus dem Plan","o":"SIN","s":"ja","a":"2","f":"src/modules/unterkunft/pruefung.js","fn":"","k":"src/modules/unterkunft/components/UnterkunftWaechter.jsx","key":"zwilling:alle_sinne_1213","p":"F unterkunft_fehlt","wo":"Unterkunft","r":"/unterkunft"},{"id":"U3","n":"Leerstand","o":"SIN","s":"ja","a":"2","f":"src/modules/unterkunft/components/UnterkunftWaechter.jsx","fn":"","k":"src/modules/unterkunft/components/UnterkunftWaechter.jsx","key":"zwilling:objekt_unterkunft_1213","p":"F unterkunft_leerstand","wo":"Unterkunft","r":"/unterkunft"},{"id":"U4","n":"Erfahrung Unterkunft","o":"GED","s":"iso","a":"(6 manque)","f":"src/modules/unterkunft/erfahrung.js","fn":"","k":null,"key":"—","p":"M","wo":"Unterkunft","r":"/unterkunft"},{"id":"U5","n":"Übersicht","o":"VSL","s":"iso","a":"—","f":"src/modules/unterkunft/components/UnterkunftUebersicht.jsx","fn":"","k":"src/modules/unterkunft/components/UnterkunftUebersicht.jsx","key":"—","p":"P","wo":"Unterkunft","r":"/unterkunft"},{"id":"M1","n":"Nachbestell-Radar / Vorschläge des Radars / Wächter / Lagerwarnung","o":"SIN","s":"ja","a":"2","f":"src/modules/material/logic.js","fn":"nachbestellRadar","k":"src/modules/material/components/MaterialVorschlaege.jsx","key":"zwilling:alle_sinne_1213","p":"P + F bestand_niedrig","wo":"Material","r":"/material"},{"id":"M2","n":"Material-Zwilling","o":"VOR","s":"ja","a":"3, 6","f":"src/modules/zwillingRegler/verhalten/materialZwilling.js","fn":"","k":null,"key":"zwilling:modul_verhalten_1213, zwilling:material_*_1213","p":"V / P","wo":"Material","r":"/material"},{"id":"F1","n":"Was der Fuhrpark unnötig kostet","o":"VSL","s":"iso","a":"—","f":"src/modules/fuhrpark/components/FuhrparkBereich.jsx","fn":"","k":"src/modules/fuhrpark/components/FuhrparkBereich.jsx","key":"—","p":"P","wo":"Fuhrpark","r":"/fzteam"},{"id":"F2","n":"Fuhrpark-Zwilling","o":"VSL","s":"ja","a":"3","f":"src/modules/zwillingRegler/verhalten/fuhrparkZwilling.js","fn":"","k":null,"key":"zwilling:modul_verhalten_1213, zwilling:q3_konzept_1213","p":"P / F","wo":"Fuhrpark","r":"/fzteam"},{"id":"ST1","n":"Kosten-Zuordnung-Vorschlag","o":"VSL","s":"teil","a":"7","f":"src/modules/statistik/logic.js","fn":"","k":null,"key":"—","p":"P (chantier proposé)","wo":"Finanzen","r":"/finanzen"},{"id":"ST2","n":"Befunde","o":"SIN","s":"teil","a":"—","f":"src/modules/statistik/befunde.js","fn":"","k":null,"key":"—","p":"F","wo":"Finanzen","r":"/finanzen"},{"id":"ST3","n":"Entscheidungscenter","o":"GED","s":"ja","a":"2","f":"src/modules/statistik/entscheidungen.js","fn":"","k":"src/modules/statistik/components/WirtschaftCockpit.jsx","key":"zwilling:alle_sinne_1213","p":"M + F statistik_massnahme","wo":"Finanzen","r":"/finanzen"},{"id":"ST4","n":"Wirtschaftlichkeit gemessen und vorhergesagt","o":"VOR","s":"ja","a":"7","f":"src/modules/zwillingRegler/verhalten/geldZwilling.js","fn":"","k":"src/modules/zwillingRegler/verhalten/FinanzenWirtschaft.jsx","key":"zwilling:modul_verhalten_1213","p":"V","wo":"Finanzen","r":"/finanzen"},{"id":"NO1","n":"Notenvorschlag","o":"VSL","s":"ja","a":"2, 3","f":"src/modules/notation/logic.js","fn":"","k":"src/modules/notation/components/StellungnahmeBereich.jsx","key":"zwilling:alle_sinne_1213 ; dans le rang : zwilling:notation_im_rang_1213 (éteinte)","p":"P + F (nombres seulement)","wo":"Notation","r":"/notation"},{"id":"VW1","n":"Vorschau","o":"VOR","s":"ja","a":"1, 7","f":"src/lib/vorschauAblauf.js","fn":"","k":null,"key":"— ; événements nachweis_ablauf (n3:q2_reste_1213)","p":"V","wo":"Verwaltung","r":null},{"id":"VW2","n":"Dokument anfordern automatisch","o":"HAN","s":"ja","a":"5","f":"src/modules/verwaltung/autopilot/dokumentAnfordernAuto.js","fn":"","k":null,"key":"autopilot:verw_1214 niveau ≥ 4","p":"A seule (main dorée)","wo":"Verwaltung","r":null},{"id":"VW3","n":"Sicherheitsrisiko","o":"STO","s":"ja","a":"1","f":"src/modules/verwaltung/autopilot/sicherheit.js","fn":"","k":"src/modules/verwaltung/autopilot/SicherheitsAlarm.jsx","key":"autopilot:verw_1214","p":"F rouge à la GF seule","wo":"Verwaltung und Geschäftsführung","r":null},{"id":"VW4","n":"Pflichten-Deckung","o":"SIN","s":"ja","a":"2","f":"src/lib/pflichten/deckung.js","fn":"","k":"src/modules/pflichten/components/PflichtenDeckung.jsx","key":"concept:lv_waechter_1214 + alle_sinne + ein_zustand","p":"F","wo":"Verwaltung / QM","r":null},{"id":"VW5","n":"Audit-Probe / Compliance-Radar / Nichtkonformitäten / Auditmappe","o":"SIN","s":"ja","a":"6","f":"src/lib/audit/probe.js","fn":"","k":null,"key":"— ; comportements nk_wirksamkeit, mappe_ursache","p":"F + boucle fermée","wo":"QM-Cockpit","r":"/qmcockpit"},{"id":"VW6","n":"QM Nachfassen / Parcours / QM-Lage","o":"SIN","s":"teil","a":"—","f":"src/modules/audit/nachfassen.js","fn":"","k":null,"key":"audit:parcours_gefuehrt","p":"F (signale sans ordonner)","wo":"QM-Cockpit","r":"/qmcockpit"},{"id":"VW7","n":"Kennzahlen-Schirm","o":"STI","s":"iso","a":"—","f":"src/modules/kennzahlenSchirm/KennzahlenSchirm.jsx","fn":"","k":"src/modules/kennzahlenSchirm/KennzahlenSchirm.jsx","key":"audit:kennzahlen_schirm","p":"R","wo":"Cockpit","r":"/cockpit"},{"id":"VW8","n":"Cockpit Metier","o":"STI","s":"teil","a":"1","f":"src/modules/cockpitMetier/CockpitMetier.jsx","fn":"","k":"src/modules/cockpitMetier/CockpitMetier.jsx","key":"cockpit:metier","p":"R","wo":"Lage","r":"/lage"},{"id":"VW9","n":"Funktionsliste","o":"VSL","s":"iso","a":"—","f":"src/modules/verwaltung/components/FunktionsListe.jsx","fn":"","k":"src/modules/verwaltung/components/FunktionsListe.jsx","key":"—","p":"P","wo":"Stammdaten","r":"/stamm"},{"id":"VW10","n":"Aushang-Risiko / Unterweisung, PSA, Vorsorge vor der Schicht / Nachweis gegen Plan","o":"SIN","s":"ja","a":"7","f":"src/modules/zwillingRegler/q2/aushangRisiko.js","fn":"","k":null,"key":"zwilling:q2_konzept_1213, zwilling:modul_verhalten_1213","p":"F (condition rouge avant la Schicht)","wo":"Anschläge, Verwaltung","r":null},{"id":"T1","n":"Glocke / Notifications / Push","o":"STI","s":"teil","a":"—","f":"src/modules/notifications/ereignisse.js","fn":"","k":null,"key":"—","p":"F → cloche","wo":"überall","r":null},{"id":"T2","n":"Server-Wächter","o":"SIN","s":"teil","a":"(2 partiel)","f":"supabase/migrations (pg_cron, rund 50 Aufgaben)","fn":"","k":null,"key":"divers","p":"F / A (cloche, rappel)","wo":"Server","r":null},{"id":"T3","n":"Todo Erinnerungs-Wächter / Server-Erinnerung","o":"HAN","s":"teil","a":"1","f":"src/modules/todo/erinnerungsWaechter.js","fn":"","k":null,"key":"—","p":"A (rappel)","wo":"Aufgaben","r":"/todos"},{"id":"T4","n":"Problem melden","o":"STO","s":"ja","a":"1","f":"src/modules/zwillingRegler/q2/chatProblem.js","fn":"","k":null,"key":"zwilling:q2_konzept_1213","p":"F « blitz »","wo":"Nachrichten","r":"/msgs"},{"id":"T5","n":"Sentinelle","o":"SIN","s":"iso","a":"—","f":"src/lib/sentinelle.js","fn":"","k":null,"key":"—","p":"F technique","wo":"App-Schale","r":null},{"id":"T6","n":"Diagnose","o":"SIN","s":"teil","a":"—","f":"src/modules/diagnose/clientFehler.js","fn":"","k":null,"key":"—","p":"F","wo":"Diagnose","r":"/diagnose"},{"id":"T7","n":"Suche","o":"STI","s":"iso","a":"—","f":"src/lib/globalSuche.js","fn":"","k":null,"key":"—","p":"R","wo":"überall","r":null},{"id":"T8","n":"Datencenter « Zu klären »","o":"VSL","s":"iso","a":"—","f":"src/modules/datencenter/components/DatencenterSituationen.jsx","fn":"","k":"src/modules/datencenter/components/DatencenterSituationen.jsx","key":"—","p":"P","wo":"Datencenter","r":"/datencenter"},{"id":"T9","n":"Plan geändert","o":"SIN","s":"iso","a":"—","f":"src/modules/phasec/planVeraltetSicht.js","fn":"","k":"src/modules/phasec/PlanVeraltetLeiste.jsx","key":"—","p":"F","wo":"Wochenplan","r":"/plan"},{"id":"T10","n":"Postfach pro Domäne","o":"STI","s":"iso","a":"—","f":"src/modules/postfachDomaenen/logik.js","fn":"","k":"src/modules/postfachDomaenen/DomaenenPostfach.jsx","key":"—","p":"R","wo":"Postfach","r":"/postfach"},{"id":"T11","n":"Autopilot Kommunikation","o":"HAN","s":"ja","a":"5","f":"src/modules/tagesbericht/kommAutopilot.js","fn":"","k":null,"key":"autopilot:komm_1214","p":"A seule","wo":"Tagesbericht","r":null},{"id":"T12","n":"Autopilot Ressourcen","o":"HAN","s":"ja","a":"5","f":"src/modules/autopilotRessourcen/RessourcenAutopilot.jsx","fn":"","k":"src/modules/autopilotRessourcen/RessourcenAutopilot.jsx","key":"autopilot:res_1214","p":"A seule (ou après 24 h d'Einspruch)","wo":"Ressourcen","r":null},{"id":"T13","n":"Autopilot Terrain","o":"HAN","s":"ja","a":"5","f":"src/modules/maHeute/autopilotTerrain/selbst.js","fn":"","k":null,"key":"autopilot:terrain_1214","p":"réglage","wo":"Mitarbeiter-App","r":null},{"id":"T14","n":"Autopilot (lecteur commun)","o":"HAN","s":"ja","a":"5","f":"src/lib/autopilot/autopilot.js","fn":"","k":null,"key":"zwilling:autopilot_1214","p":"autorisation","wo":"App-Schale","r":null},{"id":"MA1","n":"Mein Stand","o":"STI","s":"ja","a":"7","f":"src/modules/zwillingMa/kette.js","fn":"","k":"src/modules/zwillingMa/ZwillingMaAnsicht.jsx","key":"zwilling:ma_erweitert_1208","p":"R","wo":"Mitarbeiter-App, Personalliste","r":null},{"id":"MA2","n":"MaZwilling","o":"STI","s":"ja","a":"7","f":"src/modules/zwillingRegler/raccord7/MaZwilling.jsx","fn":"maStand","k":"src/modules/zwillingRegler/raccord7/MaZwilling.jsx","key":"zwilling:raccord_7_1213, ma-zwilling-einfach-1213","p":"R (une prochaine action)","wo":"Mitarbeiter-App › Heute","r":null},{"id":"MA3","n":"Lage MA / Beifahrer MA / Vorschau MA / Pastille","o":"STI","s":"teil","a":"7","f":"src/lib/smart/lageMitarbeiter.js","fn":"","k":null,"key":"smart.ma_pastille","p":"R / V","wo":"Mitarbeiter-App","r":null},{"id":"MA4","n":"Tutorial","o":"SIM","s":"ja","a":"4","f":"src/modules/tutorial/TutorialStart.jsx","fn":"","k":"src/modules/tutorial/TutorialStart.jsx","key":"— ; zwilling:leitstand_voll_1213 pour le simulateur","p":"S (entraînement)","wo":"alle Fenster","r":null},{"id":"MA5","n":"DeinStand / Heute","o":"STI","s":"teil","a":"7","f":"src/modules/maHeute/components/DeinStand.jsx","fn":"","k":"src/modules/maHeute/components/DeinStand.jsx","key":"maEinfachAn","p":"R","wo":"Mitarbeiter-App","r":null}];

  // ---------------- Grundtabellen (aus dem Code gelesen, nicht gerechnet) ----------------
  const ORGAN = {
    SIN: { id: "org.sinne", name: "Sinne", farbe: "#5FD0E8", rolle: "misst das Ist und meldet, wenn etwas abweicht", form: "Sensoren an den Gleisen", ans: 2 },
    VOR: { id: "org.voraus", name: "Vorausschau", farbe: "#A18CFF", rolle: "schaut voraus oder schätzt, was noch nicht gemessen ist (geschätzt)", form: "Leuchttürme, durchsichtig", ans: null },
    VSL: { id: "org.vorschlag", name: "Vorschläge", farbe: "#FFB86B", rolle: "rechnet Optionen für den Regler und reiht sie nach Wirkung", form: "Schalter, die Karten reichen", ans: 3 },
    SIM: { id: "org.sim", name: "Simulation", farbe: "#6FE3B5", rolle: "spielt eine Option vorher auf einer Kopie durch", form: "Probebahnhof", ans: 4 },
    HAN: { id: "org.haende", name: "Hände", farbe: "#E9C979", rolle: "führt aus, mit Spur und Rückweg", form: "Depot der goldenen Hände", ans: 5 },
    GED: { id: "org.gedaechtnis", name: "Gedächtnis", farbe: "#D9A46A", rolle: "bewahrt Entscheidungen und Lehren und holt sie wieder hervor", form: "Bibliothek", ans: 6 },
    STI: { id: "org.stimme", name: "Stimme", farbe: "#FF8FB1", rolle: "zeigt den Stand und spricht mit dem Profil (Josan)", form: "Josan mit seinen Glocken", ans: 7 },
    REG: { id: "zw.tuerme", name: "Turm (Regler)", farbe: "#E9C979", rolle: "gehört zum Turm selbst: File, Kette, Soll, Engpass, Verteilung", form: "Turmhof", ans: 1 },
    STO: { id: "stoer", name: "Störung", farbe: "#7CC0FF", rolle: "meldet eine Störung (blauer Blitz)", form: "unter der Wolke", ans: 1 },
  };
  const SIM_ISO = ["J7", "P6", "P9", "K2", "PJ4", "PR5", "KS7"];          // Inventar 6 · B5 : Simulatoren für sich
  const GED_ISO = ["J18", "J19", "S9", "S2", "P4", "U4", "N12"];          // Inventar 6 · B7 : Gedächtnisse, die niemand liest
  const LOHN_AS = ["L1", "L2", "L3", "L4", "L5"];                         // Lohn : grau, ohne Link
  const PROD = { F: "Befund", P: "Vorschlag", V: "Prognose", S: "Simulation", A: "Aktion", M: "Gedächtnis", R: "Antwort" };
  const AS_BEZUG = {   // Inventar 6 · B3 / C4 : wohin ein Sinn oder eine Hand im Stadtplan wirkt
    LN1: ["g5"], LN2: ["g5"], LN3: ["g5", "stoer.ln_abgelehnt"], LN4: ["g5"], LN5: ["g5"], LN8: ["g7"], Z20: ["g5"],
    L1: ["g6"], PJ1: ["g7", "g1"], PJ2: ["g1", "rk.ziel"], PJ3: ["g1"], PJ5: ["g7"], P10: ["g1"], P1: ["g2"], P2: ["g2"], P3: ["g2"], P11: ["g2"], P13: ["g2", "stoer.planaenderung"], P14: ["g2"],
    U1: ["bed.unterkunft"], U2: ["bed.unterkunft"], U3: ["bed.unterkunft"], U4: ["bed.unterkunft"], U5: ["bed.unterkunft"],
    M1: ["bed.material"], M2: ["bed.material"], FG1: ["bed.fahrt"], FG2: ["bed.fahrt"], FG3: ["bed.fahrt"], FG4: ["bed.fahrt"],
    F1: ["bed.fahrzeug"], F2: ["bed.fahrzeug"], KS1: ["bed.kraftstoff"], KS2: ["bed.kraftstoff"], KS3: ["bed.kraftstoff"], KS4: ["bed.kraftstoff"], KS5: ["bed.kraftstoff"], KS6: ["bed.kraftstoff"], KS7: ["bed.kraftstoff"],
    VW1: ["bed.person_regel", "stoer.ablauf"], VW2: ["bed.person_regel"], VW3: ["rk.alarm", "prof.chefin", "stoer.sicherheitsrisiko"], VW4: ["bed.einweisung"], VW5: ["bed.einweisung"], VW6: ["bed.einweisung"], VW10: ["bed.person_regel"],
    T5: ["bed.system"], T6: ["bed.system"], T4: ["stoer.sperrpause"], Z3: ["stoer"], Z4: ["g1", "g2", "g3", "g4", "g5", "g6", "g7"], Z5: ["rk.beobachter", "g4", "g5", "g7"], Z6: ["zw.leitstand"], Z7: ["zw.regler"],
    Z8: ["rk.hebel", "aus.schleife"], Z9: ["g3"], Z11: ["stoer.krank"], Z13: ["rk.vorsteuerung"], Z15: ["rk.lernen"], Z16: ["rk.lernen"], Z21: ["auto.1", "auto.2", "auto.3", "auto.4", "auto.5"], Z27: ["kat"],
    T14: ["auto.4"], N3: ["auto.4"], J12: ["auto.4"], S8: ["g7"], ST1: ["g7"], ST3: ["g7"], ST4: ["g7"], Z30: ["g6"], K5: ["kat"], N1: ["kat"],
  };
  const SICHT = { "sicht.leitstand": "Leitstand", "sicht.mein": "Mein Zwilling", "sicht.regler": "Regler" };
  const PLAN = { "plan.stunde": "Die Stunde", "plan.organisation": "Die Organisation", "plan.dinge": "Die Dinge" };

  // Anschlüsse : im Code geprüft (15.12.) — Statut ici = code, pas le concept (voir le rapport : stadt-daten.mjs à corriger).
  const ANSCHLUSS = [
    { nr: 1, t: "Ein Zustand", st: "an", code: "zwillingZustand/zustand.js · zwilling_fakten (Schalter zwilling:ein_zustand_1213)", s: "Kompass im Browser und Netz auf dem Server lesen dieselbe File auf dem Server." },
    { nr: 2, t: "Alle Sinne schreiben hinein", st: "teil", code: "zwillingZustand/assistenten.js · useAssistentMelden (zwilling:alle_sinne_1213)", s: "Die Sinne schreiben ihre Befunde in die File; sieben Befunde zählen noch nicht in den Stunden der Kette." },
    { nr: 3, t: "Eine Reihung", st: "an", code: "r36/klassement.js · q3/alleVorschlaege.js (zwilling:raccord_36_1213)", s: "Vorschläge mehrerer Module stehen in einer Liste, nach Wirkung auf die Kette gereiht." },
    { nr: 4, t: "Ein Simulator", st: "teil", code: "leitstand/simulator.js · SIM_ARTEN (zwilling:leitstand_voll_1213)", s: "Der gemeinsame Simulator rechnet sechs Arten; sieben Simulatoren rechnen noch auf eigener Kopie." },
    { nr: 5, t: "Eine Hand", st: "teil", code: "lib/ketten/eineHand.js · lib/autopilot/autopilot.js (zwilling:alle_sinne_1213, autopilot_1214)", s: "Ketten, Daueraufträge, Netz und Autopiloten folgen einer Stufe je Katalogzeile; LN-Versand, Relais und Server-Erinnerungen noch nicht." },
    { nr: 6, t: "Ein Gedächtnis", st: "teil", code: "r36/gedaechtnis.js · bilanzGemessen.js (zwilling:raccord_36_1213)", s: "Die Erfahrung wird von Machbarkeit, Ketten und Planung gelesen; sieben Gedächtnisse liest noch niemand." },
    { nr: 7, t: "Eine Stimme", st: "teil", code: "raccord7/* · etape5/ZwillingStimme.jsx (zwilling:raccord_7_1213)", s: "Josan spricht für den Zwilling; das Band „Josan denkt mit“ und der Leitstand des Netzes sprechen noch daneben." },
  ];
  const FAEHIG_CODE = {   // Fähigkeit → wo im Code
    "Sehen": "Kompass · lib/entscheidungen.js", "Verstehen": "conceptReste/warum.js · drill.js", "Ablauf prüfen": "Ablauf-Kontrolle (Z14)", "Vorhersehen": "etape6/vorausblick.js · q6/prognose.js",
    "Ungewöhnliches erkennen": "etape6/vorausblick.js#ungewoehnlich (nur Teil)", "Empfehlen": "r36/klassement.js · Regelschleife", "Simulieren": "leitstand/simulator.js", "Optimieren": "kein Optimierer im Code",
    "Handeln": "lib/ketten/eineHand.js · autopilot", "Zurückspielen": "q2/wocheNachspielen.js", "Lernen": "leitstand/lernen.js · q5t7/tempo.js", "Antworten und üben": "Josan · Übungswelt (Z23)",
  };
  const REGLER_TABS = [   // etape7/ReglerSeite.jsx:177
    ["ziele", "Ziele", "zwilling:regler_1213", "Ein Ziel: Ist der letzten 4 Wochen, Soll mit Herkunft, erreichbar, jede Frist durchgespielt."],
    ["glieder", "Glieder", "zwilling:leitstand_voll_1213", "Jedes Glied der Kette: Ist gegen Soll, erreichbar, Stellschrauben und worauf sie wirken."],
    ["fristen", "Fristen", "zwilling:fristen_wirken_1213", "Fünf Arten von Fristen, je Firma, Projekt oder Profil; vor dem Speichern durchgespielt."],
    ["szenarien", "Szenarien", "zwilling:regler_1213", "Ersatz-Simulation auf dem ganzen Katalog, als Übung oder Entwurf."],
    ["vergleich", "Vergleich", "zwilling:leitstand_voll_1213", "Sechs Arten von „Was wäre, wenn“, A und B nebeneinander."],
    ["autonomie", "Selbstständigkeit", "zwilling:regler_1213 · autopilot_1214", "Stufe 1 bis 5 je Bereich oder je Katalogzeile; Lohn immer Stufe 1."],
    ["uebersicht", "Übersicht", "zwilling:regler_1213", "Matrix der Profile: Träger, Vertretung, eigene Fristen, Stufen."],
    ["verlauf", "Verlauf", "zwilling:regler_1213 · concept_reste_1213 (Dossier)", "Jede Einstellung: vorher, nachher, wer, wann, warum."],
    ["einstellen", "Einstellen", "zwilling:q6_konzept_1213", "Eine Karte je Profil, höchstens drei Einstellungen."],
    ["schwellen", "Schwellen", "n3:q2_reste_1213", "Vorschläge für engere Fristen und Soll aus den besten Wochen, erst nach Ja."],
  ];
  const SOLL_RANG = [   // stundenKette.js:135 SOLL_QUELLEN
    ["Leitung", "Von der Leitung festgelegt", "zwilling_soll (glied:n, bedingung:x)"],
    ["Vertrag", "Aus dem Vertrag (LV)", "q1Konzept.js#vertragSoll"],
    ["Fristen", "Aus bekannten Fristen", "q1Konzept.js#fristenSoll"],
    ["Gesamt-Soll", "Aus dem Gesamt-Soll abgeleitet", "q1Konzept.js#gesamtAbgeleitet"],
    ["Historie", "Bester gehaltener Wert (Historie)", "stundenKette.js#historienSoll"],
    ["Startwert", "Startwert des Konzepts", "stundenKette.js#STARTWERTE"],
  ];
  const AUSNAHME = [   // leitstand/ausnahmen.js:19 OPTIONEN (+ Q1 konto_fehlt) · q1Konzept/aktoren.js OPTION_ZEILE · REGEL_GLIED
    ["schicht_problem", "Problem mit einer Schicht", ["einsatzleiter"], null, 2, [["Ersatz vorschlagen", "plan", "7b53b1dddf"], ["Schicht umplanen", "plan", "fcc3ef068a"], ["Kunde informieren", "projekte", "6671fab705"]]],
    ["ma_nicht_planbar", "Mitarbeiter nicht planbar", ["verwaltung"], "person_regel", 2, [["Akte vervollständigen", "dokumente", "7366d95638"], ["Ersatz einplanen", "plan", "0903859721"]]],
    ["schicht_unbestaetigt", "Schicht nicht bestätigt", ["einsatzleiter"], null, 3, [["Bestätigung nachfassen", "unbest", "0f78b2a649"], ["Ersatz vorschlagen", "plan", "7b53b1dddf"]]],
    ["abwesenheit_offen", "Abwesenheit ungeklärt", ["einsatzleiter", "chefin"], null, 2, [["Abwesenheit klären", "abwesenheiten", "7844a79b37"], ["Ersatz einplanen", "plan", "0903859721"]]],
    ["einweisung_fehlt", "Einweisung fehlt", ["qm"], "einweisung", 4, [["Einweisung festhalten", "durchfuehrung", "991b283ab2"], ["Person tauschen", "plan", "7b53b1dddf"]]],
    ["pflicht_vor_einsatz", "Pflicht nicht gedeckt vor dem Einsatz", ["verwaltung"], "person_regel", 2, [["Nachweis erneuern", "dokumente", "7366d95638"], ["Person tauschen", "plan", "7b53b1dddf"]]],
    ["nachweis_laeuft_ab", "Nachweis läuft ab", ["verwaltung"], "person_regel", 2, [["Nachweis erneuern", "dokumente", "7366d95638"], ["Einsatz prüfen", "plan", "8edaba26d8"]]],
    ["unterkunft_fehlt", "Unterkunft fehlt", ["unterkunft"], "unterkunft", 2, [["Unterkunft entscheiden", "unterkunft", "fd63bfef84"], ["Tankgeld statt Bett", "unterkunft", "fd63bfef84"]]],
    ["fahrt_nach_planaenderung", "Fahrt nach Planänderung offen", ["fahrgemeinschaft"], "fahrt", 2, [["Gruppe neu bilden", "fahrgemeinschaft", "8a0bd763f2"], ["Plan prüfen", "plan", "7e4e2400c6"]]],
    ["material_nicht_bereit", "Material nicht bereit", ["material"], "material", 2, [["Bereitstellung klären", "material", "c31efc3c4f"], ["Schicht verschieben", "plan", "fcc3ef068a"]]],
    ["ln_fehlt", "Leistungsnachweis fehlt", ["lnb"], null, 5, [["LN vorbereiten", "ln", "f4cbdba847"], ["Sakra erinnern", "ln", "ad821d01a3"]]],
    ["ln_abgelehnt", "LN abgelehnt", ["lnb"], null, 5, [["Korrektur anfordern", "ln", "08099938b4"], ["Projekt informieren", "projekte", null]]],
    ["lv_alarm", "LV-Budget fast ausgeschöpft", ["projektmanager", "chefin"], null, 7, [["Nachtrag erfassen", "projekte", "b1f574de96"], ["Machbarkeit prüfen", "projekte", "b87759d370"]]],
    ["kraftstoff_offen", "Kraftstoff-Anfrage offen", ["kraftstoff"], "kraftstoff", null, [["Anfrage entscheiden", "fuel", "6c57baae85"], ["Rückfrage stellen", "fuel", null]]],
    ["aufgabe_ueberfaellig", "Aufgabe überfällig", ["teamleiter"], null, null, [["Aufgabe übernehmen", "todosall", "d2ce10573c"], ["Neu zuweisen", "todosall", "9963932999"]]],
    ["aufgabe_blockiert", "Aufgabe blockiert", ["teamleiter"], null, null, [["Blockade lösen", "todosall", "96b4f57ba1"], ["Neu zuweisen", "todosall", "9963932999"]]],
    ["konto_fehlt", "Eingeplant ohne Konto", ["master"], "system", 3, [["Konto anlegen", "konto", "069dfd0446"], ["Ersatz einplanen", "plan", "0903859721"]]],
  ];
  const SCHLEIFE = [   // q1Konzept/regelschleife.js · RegelSchleife.jsx:29
    ["vorschlag", "Vorschlag", "Der Regler schlägt den Hebel vor, der dem Engpass am meisten hilft."],
    ["laeuft", "Läuft — wird neu gemessen", "Ein Mensch hat „Hebel starten“ gedrückt; die Lücke beim Start ist gemerkt."],
    ["wirkt", "Wirkt", "Die neue Messung zeigt eine kleinere Lücke."],
    ["wirktnicht", "Wirkt nicht — nächster Hebel", "Drei Messungen ohne Rückgang: der nächste Hebel wird vorgeschlagen."],
    ["geschlossen", "Lücke geschlossen", "Die Lücke ist zu: die Schleife ruht."],
    ["ohnehebel", "Kein Hebel", "Für dieses Ziel gibt es keinen Hebel im Katalog."],
  ];
  const DOMAENE = [   // Katalog nach Bereich; Aufteilung Entscheidung / Aktion / Meldung aus inventar/4-profile.md A2 (KATALOG-1213.json)
    ["kommunikation", "Kommunikation", 47, 162, 22], ["ablaeufe", "Abläufe", 71, 130, 14], ["planung", "Planung", 64, 71, 45], ["konformitaet", "Konformität", 57, 94, 27],
    ["leistung", "Leistung", 49, 83, 31], ["ressourcen", "Ressourcen", 43, 72, 47], ["terrain", "Terrain", 31, 63, 67], ["geld", "Geld", 71, 41, 20], ["zentral", "Zentral", 56, 49, 8],
  ];
  const ART = { entscheidung: { t: "Entscheidung", f: "#FFB547" }, aktion: { t: "Aktion", f: "#5FD9A4" }, meldung: { t: "Meldung", f: "#7CC0FF" } };
  const REGEL_PROF = [   // Verteilregeln (ch. 10) → Profile (inventar/4-profile.md A3)
    null, null, ["lohn"], ["chefin"], ["teamleiter"], ["master"], ["qm"], ["fuhrpark", "verwaltung", "einsatzleiter", "qm"], ["cockpit"], ["mitarbeiter", "sakra"], null,
  ];
  const REGEL_CODE = [
    "zwilling_verteilung() · Spalte profile", "zwilling_ereignis_profile · Zeilen mit mehreren Profilen", "Zeilen lohn · ohne Betrag", "Zeilen chefin", "Zeilen teamleiter",
    "Zeilen master", "Zeilen qm", "Arbeitsunfall: feste Liste (mig 20261213170000)", "76 Zeilen an cockpit", "betroffene_person: true", "zwilling_vertretung · zwilling_vertreten_von",
  ];
  const AUTO = [   // etape7/stand.js:95 STUFEN · Grenzen zwilling_autonomie_grenze · eineHand.js · autopilot.js
    { n: 1, t: "Informieren", r: "Der Zwilling meldet.", st: "an", code: "Start für Meldung und Entscheidung · Lohn bleibt immer hier (Grenze 1)" },
    { n: 2, t: "Vorschlagen", r: "Der Zwilling schlägt Optionen vor.", st: "an", code: "Start für jede Aktion · geschützte Fakten (Lohn, Abwesenheit) höchstens 2" },
    { n: 3, t: "Nach Ja ausführen", r: "Der Zwilling führt nach deinem Ja aus.", st: "an", code: "eineHand.js HAND_NOETIG_SAMMEL = 3 · ein Ja für die ganze Kette · Geld höchstens 3 (ohne Autopilot)" },
    { n: 4, t: "Selbst in Grenzen", r: "Der Zwilling führt selbst aus, mit Einspruch.", st: "an", code: "eineHand.js HAND_NOETIG_ALLEIN = 4 · Daueraufträge, Netz „Auto“, Autopiloten" },
    { n: 5, t: "Lernt selbst", r: "Stellt eigene Schwellen nach.", st: "teil", code: "stufe5/ (zwilling:stufe5_1213): nur 3 Zeilen; sonst Refus 0A000 „Stufe 5 gibt es noch nicht“" },
  ];

  // ---------------- Helfer ----------------
  const ruhig = () => ZS.ruhig();
  const hat = (id) => !!(id && (ZS.wo(id) || ZS.OBJ.has(id)));
  const nur = (l) => [...new Set(l.filter(hat))];
  const mit = (prefix) => [...ZS.PLATZ.keys()].filter((k) => k.startsWith(prefix));
  const A_ = () => window.PlanspielAdapter;
  const gold = (rid) => { try { const A = A_(); return A && A.goldwert ? A.goldwert(rid) : null; } catch { return null; } };
  const st = () => { try { return A_().stadt() || {}; } catch { return {}; } };
  const kz = () => (st().konzept || {});
  const zahl = (x) => { try { return A_().zahl(x); } catch { return String(x); } };
  const lohnAs = (a) => LOHN_AS.includes(a.id);
  const asIso = (a) => a.s === "iso" || SIM_ISO.includes(a.id) || GED_ISO.includes(a.id);
  const organOf = (a) => (a.o === "DIV" ? "REG" : a.o);
  const FONT = 'Inter, "Segoe UI", Roboto, system-ui, sans-serif';

  // Tafel mit Canvas-Text (lisible de près, ne chevauche rien) — draw(c, W, H) ; w,h en unités
  function tafel(w, h, draw, o = {}) {
    const px = o.px || 128, W = Math.min(2048, Math.round(w * px)), H = Math.min(1024, Math.max(16, Math.round(h * px)));
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d");
    if (o.grund !== false) { c.fillStyle = o.grund || "rgba(12,17,24,0.94)"; c.fillRect(0, 0, W, H); }
    if (o.rand) { c.strokeStyle = o.rand; c.lineWidth = Math.max(2, H * 0.03); c.strokeRect(c.lineWidth / 2, c.lineWidth / 2, W - c.lineWidth, H - c.lineWidth); }
    draw(c, W, H);
    const tex = new (T().CanvasTexture)(cv); tex.anisotropy = 4;
    const m = new (T().Mesh)(new (T().PlaneGeometry)(w, h), new (T().MeshBasicMaterial)({ map: tex, transparent: true, side: T().DoubleSide, depthWrite: o.depthWrite !== false }));
    return m;
  }
  function text(c, s, x, y, size, farbe = "#EEF2F7", o = {}) {
    c.font = `${o.gewicht || 600} ${size / 16}rem ${FONT}`; c.fillStyle = farbe; c.textAlign = o.align || "left"; c.textBaseline = o.base || "middle";
    let t = String(s); if (o.max) { while (c.measureText(t).width > o.max && t.length > 3) t = t.slice(0, -2) + "…"; }
    c.fillText(t, x, y);
  }
  function passend(c, s, max, size, gewicht = 700) { let z = size; c.font = `${gewicht} ${z / 16}rem ${FONT}`; while (c.measureText(s).width > max && z > 8) { z -= 1; c.font = `${gewicht} ${z / 16}rem ${FONT}`; } return z; }
  const mat = (farbe, o = {}) => ZS.mat(ZS.farbe(farbe), o);
  function kasten(w, h, d, farbe, o = {}) { const m = new (T().Mesh)(new (T().BoxGeometry)(w, h, d), mat(farbe, o)); m.castShadow = !!o.schatten; return m; }
  function strich(pts, farbe, o = {}) {
    const l = new (T().Line)(new (T().BufferGeometry)().setFromPoints(pts), ZS.linienMat(ZS.farbe(farbe), { gestrichelt: o.gestrichelt, deckkraft: o.deckkraft ?? 0.9, strich: o.strich, luecke: o.luecke }));
    if (o.gestrichelt) l.computeLineDistances(); return l;
  }
  function kanten(geo, farbe, o = {}) {
    const l = new (T().LineSegments)(new (T().EdgesGeometry)(geo), ZS.linienMat(ZS.farbe(farbe), { gestrichelt: o.gestrichelt !== false, deckkraft: o.deckkraft ?? 0.95, strich: o.strich ?? 0.18, luecke: o.luecke ?? 0.12 }));
    l.computeLineDistances(); return l;
  }
  function rohr(pts, r, farbe, o = {}) {
    const k = new (T().CatmullRomCurve3)(pts, false, "catmullrom", 0.2);
    const m = new (T().Mesh)(new (T().TubeGeometry)(k, Math.max(16, pts.length * 8), r, 6, false), mat(farbe, { leucht: ZS.farbe(farbe), leuchtStaerke: o.leucht ?? 1.2, deckkraft: o.deckkraft }));
    m.userData.kurve = k; return m;
  }
  function schloss(x, y, z, s = 1) {   // cadenas : garde-fou
    const g = new (T().Group)(); const m = mat("#C9D2DE", { metall: 0.6, rau: 0.35 });
    const k = new (T().Mesh)(new (T().BoxGeometry)(0.36 * s, 0.3 * s, 0.14 * s), m); g.add(k);
    const b = new (T().Mesh)(new (T().TorusGeometry)(0.12 * s, 0.035 * s, 6, 12, Math.PI), m); b.position.y = 0.15 * s; g.add(b);
    g.position.set(x, y, z); return g;
  }
  function lab(g, html, x, y, z, o) { const L = ZS.label(html, x, y, z, o); g.add(L); return L; }
  const esc = ZS.esc;

  // ---------------- Positionen ----------------
  const TURM = { k: 46.5, n: 53.5, z: 7, h: 18, b: 4 };
  const BRUECKE_Y = (i) => 3.2 + i * 2.2;
  const FAEHIG_Y = (i) => 2.6 + i * 1.95;
  const PAV = {   // Rechteck jedes Organ-Pavillons : x0, z0, Spalten
    GED: { x0: 31.6, z0: 0.6, sp: 7 }, SIN: { x0: 31.6, z0: 4.6, sp: 12 }, VOR: { x0: 31.6, z0: 9.6, sp: 6 },
    SIM: { x0: 57.4, z0: 0.6, sp: 9 }, HAN: { x0: 57.4, z0: 4.6, sp: 12 }, VSL: { x0: 57.4, z0: 8.7, sp: 12 },
    STI: { x0: 44.0, z0: 12.3, sp: 12, vorne: true },
  };
  const DX = 0.82, DZ = 0.85;
  const asOrdnung = { ja: 0, teil: 1, aus: 2, iso: 3 };
  const NACH_ORGAN = {}; AS.forEach((a) => { const o = organOf(a); (NACH_ORGAN[o] = NACH_ORGAN[o] || []).push(a); });
  Object.values(NACH_ORGAN).forEach((l) => l.sort((a, b) => (asIso(a) - asIso(b)) || (asOrdnung[a.s] - asOrdnung[b.s])));
  const ASPOS = {};
  function pavMasse(o) { const P = PAV[o], n = NACH_ORGAN[o].length, rows = Math.ceil(n / P.sp); return { w: P.sp * DX + 0.6, d: 1.1 + rows * DZ + 0.5, rows }; }
  function platzeAssistenten() {
    Object.keys(PAV).forEach((o) => {
      const P = PAV[o], M = pavMasse(o);
      NACH_ORGAN[o].forEach((a, i) => { const c = i % P.sp, r = Math.floor(i / P.sp); const x = P.x0 + 0.3 + DX / 2 + c * DX; const z = P.vorne ? P.z0 + 0.45 + DZ / 2 + r * DZ : P.z0 + 1.1 + DZ / 2 + r * DZ; ASPOS[a.id] = [x, z]; });
      P.w = M.w; P.d = M.d;
    });
    NACH_ORGAN.REG.forEach((a, i) => { ASPOS[a.id] = [49.05 + (i % 3) * 0.95, 5.0 + Math.floor(i / 3) * 0.9]; });
    NACH_ORGAN.STO.forEach((a, i) => { ASPOS[a.id] = [83 + i * 1.6, 0]; });
  }
  const WOLKE = V(86, 23.5, 2.5);
  const EREIG = () => {
    const e = (kz().ereignisse || []).map((x) => ({ id: x.id, t: x.t, bed: x.bed || [], glieder: x.glieder || [], an: x.an || [], kette: x.kette, alarm: !!x.alarm, quelle: "Konzept Kap. 13 · zwilling_ereignis_profile" }));
    return e.concat([   // conceptReste/reglerReste.js:67 STOERUNGEN (Störung melden)
      { id: "sperrpause", t: "Sperrpause entfällt", bed: [], glieder: [2, 4], an: ["einsatzleiter", "projektmanager", "fahrgemeinschaft", "unterkunft", "lnb"], bs: true, quelle: "conceptReste/reglerReste.js#STOERUNGEN · „Störung melden“" },
      { id: "panne", t: "Panne am Fahrzeug", bed: ["fahrzeug"], glieder: [], an: ["fuhrpark", "einsatzleiter", "fahrgemeinschaft"], quelle: "conceptReste/reglerReste.js#STOERUNGEN · „Störung melden“" },
      { id: "sicherheitsrisiko", t: "Sicherheitsrisiko", bed: [], glieder: [], an: ["chefin"], alarm: true, bs: true, quelle: "conceptReste/reglerReste.js#STOERUNGEN · verwaltung/autopilot/sicherheit.js" },
    ]);
  };
  const EPOS = (i, n) => { const a = (i / n) * Math.PI * 2 + 0.3; return V(WOLKE.x + Math.cos(a) * 5.2, 19.6 + (i % 2) * 0.6, WOLKE.z + 1.5 + Math.sin(a) * 2.2); };
  const AUS_Y = (i) => 10.6 - i * 0.56;
  const KAT = { x0: 79.0, z: (i) => 2.0 + i * 1.28 };
  const SPOS = [[26, 8.6], [30.2, 10.2], [30.2, 12.6], [26, 14.4], [21.8, 12.6], [21.8, 10.2]];
  const DIAL = { x: 85, z: 15.4, r: 2.7, y: 0.5 };
  const dialPunkt = (n, r = DIAL.r) => { const a = Math.PI - ((n - 0.5) / 5) * Math.PI; return V(DIAL.x + Math.cos(a) * r, DIAL.y + Math.sin(a) * r, DIAL.z); };

  // ---------------- Texte (info) ----------------
  function asInfo(a) {
    const O = ORGAN[organOf(a)], lohn = lohnAs(a);
    const zust = lohn ? "nm" : asIso(a) ? "nm" : a.s === "ja" ? "ok" : a.s === "teil" ? "zb" : "nm";
    const zt = lohn ? "Lohn · grau" : SIM_ISO.includes(a.id) ? "eigener Simulator" : GED_ISO.includes(a.id) ? "Gedächtnis ungelesen" : a.s === "iso" ? "allein im Modul" : a.s === "ja" ? "verbunden" : a.s === "teil" ? "teilweise verbunden" : "bewusst außerhalb";
    const ans = a.a && a.a !== "—" ? a.a.replace(/manque/g, "fehlt") : null;
    let lage = a.s === "ja" ? `Mit dem Zwilling verbunden${ans ? ` (Anschluss ${ans})` : ""}; der Code ist da, hinter seinem Schalter.` :
      a.s === "teil" ? `Nur teilweise verbunden${ans ? ` (Anschluss ${ans})` : ""}.` : a.s === "aus" ? "Bewusst außerhalb der Schleife: liest den Zustand nicht." : "Arbeitet noch allein in seinem Modul — darum gestrichelt.";
    if (SIM_ISO.includes(a.id)) lage = "Rechnet auf eigener Kopie, nicht im gemeinsamen Simulator — darum gestrichelt.";
    if (GED_ISO.includes(a.id)) lage = "Ein Gedächtnis, das der Zwilling noch nicht liest — darum gestrichelt.";
    if (a.id === "P9") lage += " Achtung: gleicher Name, aber nur ein Sandkasten des Wochenplans, nicht der Zwilling.";
    if (lohn) lage = "Lohn bleibt außen: grau, ohne Link; nie ein Betrag.";
    const produkt = (a.p || "").split(/[ (/]/)[0].split("").filter((ch) => PROD[ch]).map((ch) => PROD[ch]).join(", ");
    return {
      name: `${a.id} · ${a.n}`, art: `Assistent · Organ ${O.name}`, gruppe: "Assistenten", zustand: zust, zustandText: zt, lohn,
      satz: `${a.n} gehört zum Organ ${O.name}: es ${O.rolle}. ${lage}`,
      fakten: [["Fenster", a.wo || "—"], ["Anschluss", ans || "keiner"], ["Liefert", produkt || "—"], ["Schalter", a.key || "—"], ["Organ", `${O.name} (${O.form})`]],
      schluessel: a.key && a.key !== "—" ? a.key : null, datei: a.f, funktion: a.fn || "",
    };
  }
  function ausnahmeDaten(i) {
    const [regel, text, prof, bed, glied, opt] = AUSNAHME[i];
    let faelle = "nicht gelesen";
    try { if (bed) { const b = A_().bedingungen().find((x) => x.key === bed); if (b) faelle = `${b.offen} offene Fälle (Bedingung „${b.label}“)`; } } catch { /* nicht gelesen */ }
    return { regel, text, prof, bed, glied, opt, faelle };
  }

  function info(id) {
    const A = A_(); if (!A) return null;
    if (id.startsWith("as.")) { const a = AS.find((x) => "as." + x.id === id); return a ? asInfo(a) : null; }
    const K = (() => { try { return A.kette(); } catch { return null; } })();
    if (id === "zw.tuerme") return { name: "Der Zwilling", art: "Zwillingstürme · Herz der Stadt", gruppe: "Zwilling", zustand: "ok", zustandText: "programmiert, hinter Schaltern",
      satz: "Die zwei Türme sind der Zwilling: links der Kompass im Browser, rechts das Netz auf dem Server. Sieben Brücken verbinden sie, oben sitzt der Regler, unten der Leitstand.",
      fakten: [["Anschlüsse", "7 Brücken: " + ANSCHLUSS.map((x) => `${x.nr} ${x.st === "an" ? "voll" : "teilweise"}`).join(" · ")], ["Fähigkeiten", "12 Lichter"], ["Assistenten", `${AS.length} in 7 Organen`], ["Motor", "Server-Lauf alle 15 Min."]],
      datei: "src/modules/zwillingZustand/zustand.js", funktion: "File auf dem Server (zwilling_fakten)" };
    if (id === "zw.kompass") return { name: "Kompass", art: "Zwillingsturm · im Browser", gruppe: "Zwilling", zustand: "ok", zustandText: "läuft im Browser",
      satz: "Der Kompass rechnet im Browser jedes Profils: 52 Regeln sind in der Produktion an (33 der Liste, 2 Schalter, 11 aus C2, 4 aus N3, 1 aus Q2, 1 Zeitbefund LN); sie lesen die Daten und legen die Entscheidungs-Liste an. Dazu kommen 2 Signale, die der Server selbst rechnet. Was er misst, schreibt er höchstens einmal pro Minute auf den Server.",
      fakten: [["Code", "src/lib/entscheidungen.js"], ["Schreibt", "zwilling_fakten_melden (≤ 1 pro Minute)"]], datei: "src/lib/entscheidungen.js", funktion: "entscheidungenFuer" };
    if (id === "zw.netz") return { name: "Netz", art: "Zwillingsturm · auf dem Server", gruppe: "Zwilling", zustand: "ok", zustandText: "läuft auf dem Server",
      satz: "Das Netz läuft auf dem Server: Signale starten Abläufe, Funktionen bekommen Schritte, Erinnerungen eskalieren. Der Motor dreht alle 15 Minuten eine Runde.",
      fakten: [["Code", "src/lib/zwilling/netzKern.gen.json · netzBasis.js"], ["Takt", "pg_cron alle 15 Min."]], datei: "src/lib/zwilling/netzBasis.js", funktion: "netzBauen" };
    if (id === "motor.uhr") return { name: "Motor-Uhr · alle 15 Minuten", art: "Server-Takt", gruppe: "Zwilling", zustand: "ok", zustandText: "läuft",
      satz: "Die Uhr pulsiert bei jedem Lauf des Server-Motors: Daueraufträge, Erinnerungen und Autopiloten werden alle 15 Minuten abgearbeitet.",
      fakten: [["Takt", "alle 15 Min. (pg_cron)"], ["Spur", "zwilling_autopilot_uhr: an_seit, letzter_lauf, letzte_zaehler"]], datei: "src/lib/autopilot/autopilot.js", funktion: "zwilling_autopilot_uhr" };
    const an = /^anschl\.(\d)$/.exec(id); if (an) { const x = ANSCHLUSS[+an[1] - 1]; const kon = (kz().anschluesse || []).find((y) => y.nr === x.nr);
      return { name: `Anschluss ${x.nr} · ${x.t}`, art: "Brücke zwischen den Türmen", gruppe: "Anschlüsse", zustand: x.st === "an" ? "ok" : "zb", zustandText: x.st === "an" ? "programmiert" : "teilweise programmiert",
        satz: `${x.s} ${x.st === "an" ? "Die Brücke ist voll: der Code ist da." : "Die Brücke ist nur halb gebaut: ein Teil fehlt noch."}`,
        fakten: [["Im Code", x.code], ["Konzept sagt", kon ? (kon.status === "an" ? "programmiert" : kon.status === "teil" ? "in Teilen" : "noch nicht") : "—"]], schluessel: (/\((zwilling:[^,)]+)/.exec(x.code) || [])[1] || null, datei: x.code.split(" · ")[0] }; }
    const fa = /^faehig\.(\d+)$/.exec(id); if (fa) { const f = (kz().faehigkeiten || [])[+fa[1] - 1]; if (!f) return null; const [t, s] = f;
      return { name: `Fähigkeit · ${t}`, art: "Licht am Turm", gruppe: "Fähigkeiten", zustand: s === "an" ? "ok" : s === "teil" ? "zb" : "nm", zustandText: s === "an" ? "kann es" : s === "teil" ? "kann es zum Teil" : "noch nicht",
        satz: `${t}: ${s === "an" ? "der Zwilling kann das heute." : s === "teil" ? "der Zwilling kann das zum Teil." : "noch nicht programmiert — darum ist das Licht aus und gestrichelt."}`, fakten: [["Im Code", FAEHIG_CODE[t] || "—"], ["Quelle", "Konzept Kap. 5"]] }; }
    if (id === "zw.regler") return { name: "Regler", art: "Krone der Türme · Regler & Simulation", gruppe: "Regler", zustand: "ok", zustandText: "10 Reiter",
      satz: "Oben auf den Türmen sitzt der Regler: ein Ziel, alle Stellschrauben, vorher auf den letzten vier Wochen durchgespielt. Von hier fallen die goldenen Soll-Kabel zu den sieben Bahnhöfen.",
      fakten: [["Reiter", REGLER_TABS.map((x) => x[1]).join(" · ")], ["Schalter", "zwilling:regler_1213"]], schluessel: "zwilling:regler_1213", register: ["Z-ABL-01", "Z-ABL-02", "Z-REG-01", "Z-REG-03"], datei: "src/modules/zwillingRegler/etape7/ReglerSeite.jsx", funktion: "ReglerSeite · TABS" };
    const rt = /^regler\.(\w+)$/.exec(id); if (rt) { const x = REGLER_TABS.find((y) => y[0] === rt[1]); if (!x) return null;
      const reg = x[0] === "ziele" ? ["Z-ABL-01", "Z-ABL-02", "Z-ABL-03", "Z-ABL-04", "Z-ABL-05", "Z-ABL-06", "Z-ABL-07", "Z-ABL-08", "Z-ABL-09"] : x[0] === "autonomie" ? ["Z-REG-01", "Z-REG-02"] : x[0] === "szenarien" || x[0] === "fristen" ? ["Z-REG-03"] : undefined;
      return { name: `Regler › ${x[1]}`, art: "Reiter des Reglers", gruppe: "Regler", zustand: "ok", zustandText: "programmiert", satz: `Reiter „${x[1]}“: ${x[3]}`, fakten: [["Schalter", x[2]], ["Fenster", "Zwilling-Steuerung › " + x[1]]], schluessel: x[2], register: reg }; }
    if (id === "zw.leitstand") return { name: "Leitstand", art: "Tafel am Fuß der Türme", gruppe: "Leitstand", zustand: "eng", zustandText: "es hakt",
      satz: `Der Leitstand zeigt auf einen Blick: wie viele Stunden fehlen, wo es hakt, wie viele Fälle offen sind und welche Ausnahmen eine Handlung haben. Übungswelt: ${K ? zahl(K.luecke) + " Std. fehlen" : "nicht gelesen"}.`,
      fakten: [["Kacheln", "Lücke · Engpass · Bedingungen · Ausnahmen"], ["Zeit", "Vorwoche · Diese Woche · Nächste Woche"]], register: ["Z-LEI-01", "Z-LEI-02", "Z-LEI-03", "Z-LEI-04", "Z-LEI-05", "Z-LEI-06", "Z-LEI-07", "Z-LEI-08", "Z-LEI-09", "Z-LEI-10", "Z-LEI-11", "Z-LEI-12", "Z-LEI-13"],
      datei: "src/modules/zwillingRegler/leitstand/ausnahmen.js", funktion: "zustandKacheln" };
    const ka = /^kachel\.(\w+)$/.exec(id); if (ka) return kachelInfo(ka[1], A, K);
    const sr = /^soll\.rang\.(\d)$/.exec(id); if (sr) { const x = SOLL_RANG[+sr[1] - 1];
      return { name: `Soll-Rang ${sr[1]} · ${x[0]}`, art: "Stufe der Soll-Treppe", gruppe: "Regelkreis", zustand: "ok", zustandText: +sr[1] >= 2 && +sr[1] <= 4 ? "unter Schalter q1" : "programmiert",
        satz: `${x[1]}: Gibt es keinen höheren Rang, gilt dieser für das Soll eines Bahnhofs. Die Treppe wird von oben nach unten gelesen; der erste vorhandene Rang gewinnt.`, fakten: [["Im Code", x[2]], ["Reihenfolge", "Leitung → Vertrag → Fristen → Gesamt-Soll → Historie → Startwert"]], datei: "src/modules/zwillingRegler/stundenKette.js", funktion: "sollAbleiten" }; }
    if (id === "rk.ziel") return { name: "Soll", art: "Regelkreis · das Ziel der Kette", gruppe: "Regelkreis", zustand: "ok", zustandText: "6 Ränge",
      satz: `${kz().sollSatz || "Jede beauftragte Stunde kommt bis ans Ende der Kette."} Das Soll kommt aus sechs Rängen und läuft als goldenes Kabel vom Regler zu jedem Bahnhof.`,
      fakten: [["Ränge", SOLL_RANG.map((x) => x[0]).join(" → ")], ["Startwerte", "Geplant 100 % · Bestätigt 97 % · Durchgeführt 97 % · Nachgewiesen 95 % · Freigegeben 95 % · Bilanz 95 %"]], datei: "src/modules/zwillingRegler/stundenKette.js", funktion: "sollAbleiten · SOLL_QUELLEN" };
    if (id === "rk.vergleich") return { name: "Vergleich", art: "Regelkreis · Soll gegen Ist", gruppe: "Regelkreis", zustand: "eng", zustandText: "Abweichung",
      satz: `Hier wird Soll gegen Ist gelegt. Die rote Abweichung steigt von jedem Bahnhof, der Stunden verliert, zum Regler hoch. Übungswelt: ${K ? zahl(K.luecke) + " Std. Lücke" : "nicht gelesen"}, am meisten bei ${K ? (A.glied(K.engpass) || {}).label : "—"}.`,
      fakten: [["Im Code", "q1Konzept.js#sollLuecken · kettePremium/wahrheit.js#ketteWahrRechnen"], ["Ampel", "grün ≥ Soll · orange bis 5 Punkte darunter · rot"]], register: ["Z-LEI-07", "Z-LEI-08", "Z-REG-04"], datei: "src/modules/zwillingRegler/q1Konzept/q1Konzept.js", funktion: "sollLuecken · engpassNachSoll" };
    if (id === "rk.hebel") return { name: "Hebel", art: "Regelkreis · die Stellglieder", gruppe: "Regelkreis", zustand: "ok", zustandText: "ein Mensch startet",
      satz: "Der Hebel ist der Weg zurück in die Kette: jede Option der Ausnahmen nennt ihre Zeile im Katalog. Die Regelschleife schlägt den Hebel vor, der dem Engpass am meisten hilft; starten muss ein Mensch.",
      fakten: [["Im Code", "q1Konzept/aktoren.js#OPTION_ZEILE · regelschleife.js#schleifeSchritt"], ["Regel", "Kein Ziel ohne Hebel (aktoren.js#zielSollGrund)"]], register: ["Z-REG-04", "Z-REG-05"], datei: "src/modules/zwillingRegler/q1Konzept/regelschleife.js", funktion: "schleifeSchritt" };
    if (id === "rk.beobachter") return { name: "Beobachter", art: "Regelkreis · schätzt, was noch fehlt", gruppe: "Regelkreis", zustand: "zb", zustandText: "geschätzt",
      satz: "Der Beobachter schätzt Glieder, deren Messung noch nicht da ist (Durchgeführt, Nachgewiesen, LV-Hülle). Seine Lichter sind durchsichtig und zählen nie in Lücke oder Engpass. Der Weg ist blau gestrichelt: Schätzung, kein Messwert.",
      fakten: [["Im Code", "q6/beobachter.js · messung/schaetzung.js · kettePremium/lvBeobachter.js"], ["Mindestens", "8 reife Schichten; 4 Wochen Verlauf"]], datei: "src/modules/zwillingRegler/q6/beobachter.js", funktion: "beobachterSchaetzen" };
    if (id === "rk.vorsteuerung") return { name: "Vorsteuerung", art: "Regelkreis · handeln, bevor es kippt", gruppe: "Regelkreis", zustand: "zb", zustandText: "teilweise",
      satz: "Das Vorsignal leuchtet, bevor das Ist abweicht: Vorwarnung, wenn eine Frist heute oder morgen fällt; drei Ersatz-Optionen bei einem Ausfall; Bedingungen 28 Tage im Voraus. Die Vorhersage „was heute rot wird“ fehlt noch.",
      fakten: [["Im Code", "zwilling_vorwarnung_melden · zwilling_ersatz_optionen"], ["Fehlt", "Sofort-Vorhersage (Konzept)"]], datei: "src/modules/zwillingRegler/leitstand/laden.js", funktion: "zwilling_vorwarnung_melden" };
    if (id === "rk.stoerung") return { name: "Störung", art: "Regelkreis · Störgröße von außen", gruppe: "Regelkreis", zustand: "zb", zustandText: "kommt von außen",
      satz: "Störungen kommen von außen in die Kette: Krankmeldung, Planänderung, Panne, ein Nachweis läuft ab. Der Pfad ist blau gestrichelt; die Störungswolke über dem Katalog zeigt jede einzeln.",
      fakten: [["Melden", "„Störung melden“ (Sperrpause, Panne, Sicherheitsrisiko)"], ["File", "zwilling_fakten · quelle = ereignis"]], datei: "src/modules/zwillingRegler/conceptReste/reglerReste.js", funktion: "STOERUNGEN" };
    if (id === "rk.alarm") return { name: "Alarm → GF", art: "Regelkreis · Alarm direkt an die Geschäftsführung", gruppe: "Regelkreis", zustand: "eng", zustandText: "ohne Umweg",
      satz: "Arbeitsunfall und Sicherheitsrisiko gehen ohne Stufen und ohne Umweg direkt zur Geschäftsführung, mit Glocke. Die rote Linie läuft am Turm vorbei.",
      fakten: [["Im Code", "verwaltung/autopilot/sicherheit.js · Verhalten arbeitsunfall_gf_alarm"], ["Empfänger", "Geschäftsführung"]], datei: "src/modules/verwaltung/autopilot/sicherheit.js", funktion: "Sicherheitsrisiko → GF" };
    if (id === "rk.lernen") return { name: "Fünfte Schleife", art: "Regelkreis · lernt jeden Monat", gruppe: "Regelkreis", zustand: "ok", zustandText: "schlägt vor, entscheidet nicht",
      satz: "Der langsame Ring um die ganze Stadt: einmal im Monat vergleicht der Zwilling seine Vorhersage mit dem Ist, korrigiert seinen Faktor und schlägt der Leitung ein neues Soll vor. Entscheiden tut die Leitung.",
      fakten: [["Im Code", "leitstand/lernen.js#lernenMonat · q5t7/tempo.js#monatsLernen"], ["Faktor", "zwischen 0,5 und 1,5; ab 2 Wochen"]], datei: "src/modules/zwillingRegler/leitstand/lernen.js", funktion: "lernenMonat" };
    if (ORGAN_ID[id]) { const o = ORGAN_ID[id], O = ORGAN[o], l = NACH_ORGAN[o], c = (s) => l.filter((a) => (s === "iso" ? asIso(a) : !asIso(a) && a.s === s)).length;
      return { name: `Organ ${O.name}`, art: `Pavillon · ${O.form}`, gruppe: "Organe", zustand: c("iso") > 0 ? "zb" : "ok", zustandText: `${l.length} Assistenten`,
        satz: `Das Organ ${O.name} ${O.rolle}. Hier stehen alle ${l.length} Assistenten dieses Organs: ${c("ja")} verbunden, ${c("teil")} teilweise, ${c("iso")} allein (gestrichelt)${c("aus") ? `, ${c("aus")} bewusst außerhalb` : ""}.`,
        fakten: [["Anschluss", O.ans ? `${O.ans} · ${ANSCHLUSS[O.ans - 1].t}` : "keiner eigener"], ["Gestrichelt", l.filter(asIso).map((a) => a.id).join(", ") || "keiner"]] }; }
    if (id === "stoer") return { name: "Die Störungswolke", art: "Himmel · Störungen", gruppe: "Störungen", zustand: "zb", zustandText: `${EREIG().length} Arten`,
      satz: "Aus der Wolke fallen die Störungen als blaue Blitze auf Bahnhöfe, Bedingungen und Baustellen: acht Ereignisse des Konzepts und drei Arten von „Störung melden“.",
      fakten: [["Ereignisse", EREIG().map((e) => e.t).join(" · ")], ["File", "zwilling_fakten · zwilling_ereignis_melden"]], datei: "src/modules/zwillingZustand/n3Emittenten1213.js", funktion: "Ereignisse → File" };
    const se = /^stoer\.(\w+)$/.exec(id); if (se) { const e = EREIG().find((x) => x.id === se[1]); if (!e) return null; const pl = (() => { try { return A.profile(); } catch { return {}; } })();
      return { name: `Störung · ${e.t}`, art: "Blauer Blitz", gruppe: "Störungen", zustand: e.alarm ? "eng" : "zb", zustandText: e.alarm ? "Alarm" : "Störung",
        satz: `${e.t}: der Blitz trifft ${[...e.bed.map((b) => "die Bedingung " + b), ...e.glieder.map((g) => "Bahnhof " + g)].join(", ") || (e.bs ? "die Baustelle" : "die Geschäftsführung")} und geht an ${e.an.map((p) => pl[p] || p).join(", ")}.${e.alarm ? " Alarm ohne Umweg an die Geschäftsführung." : ""}`,
        fakten: [["Quelle", e.quelle], ["Kette", e.kette || "keine eigene"]] }; }
    if (id === "aus") return { name: "Ausnahmen · Abfahrtstafel", art: "Tafel des Leitstands", gruppe: "Ausnahmen", zustand: "zb", zustandText: `${AUSNAHME.length} Regeln mit Optionen`,
      satz: "Die Abfahrtstafel der Ausnahmen: Fälle der File nach Regel gebündelt, nach Stunden in Gefahr gereiht. Jede trägt zwei bis drei Fahrkarten (Optionen), jede eine Zeile des Katalogs; eine Karte fliegt zum Profil. Im Leitstand stehen höchstens sechs.",
      fakten: [["Im Code", "leitstand/ausnahmen.js#ausnahmen · OPTIONEN"], ["Höchstens", "6 im Leitstand · 2–3 Optionen je Ausnahme"]], datei: "src/modules/zwillingRegler/leitstand/ausnahmen.js", funktion: "ausnahmen" };
    const au = /^aus\.(\d+)$/.exec(id); if (au) { const d = ausnahmeDaten(+au[1] - 1); if (!d.regel) return null; const pl = (() => { try { return A.profile(); } catch { return {}; } })();
      return { name: `Ausnahme · ${d.text}`, art: "Zeile der Abfahrtstafel", gruppe: "Ausnahmen", zustand: d.faelle.startsWith("nicht") ? "nm" : "zb", zustandText: d.faelle.startsWith("nicht") ? "nicht gelesen" : "offen",
        satz: `${d.text}: geht an ${d.prof.map((p) => pl[p] || p).join(" und ")}${d.glied ? ` und hilft Bahnhof ${d.glied}` : ""}. Optionen: Jetzt lösen, ${d.opt.map((o) => o[0]).join(", ")}.`,
        fakten: [["Fälle (Übungswelt)", d.faelle], ["Regel", d.regel], ["Bedingung", d.bed || "keine"]], datei: "src/modules/zwillingRegler/leitstand/ausnahmen.js", funktion: `OPTIONEN.${d.regel}` }; }
    const tk = /^aus\.(\d+)\.(\d)$/.exec(id); if (tk) { const d = ausnahmeDaten(+tk[1] - 1); if (!d.regel) return null; const k = +tk[2];
      const o = k === 1 ? ["Jetzt lösen", "Kompass", null] : d.opt[k - 2]; if (!o) return null;
      return { name: `Option · ${o[0]}`, art: `Fahrkarte · ${d.text}`, gruppe: "Optionen", zustand: o[2] || k === 1 ? "ok" : "nm", zustandText: o[2] ? `Katalogzeile ${o[2]}` : k === 1 ? "Tür des Kompass" : "ohne eigene Zeile",
        satz: `Option „${o[0]}“ für „${d.text}“: ${k === 1 ? "öffnet die Tür des Kompass für genau diesen Fall." : `öffnet das Fenster „${o[1]}“${o[2] ? ` und nennt die Katalogzeile ${o[2]}` : "; diese Option hat noch keine eigene Katalogzeile (wird nicht erfunden)"}.`}`,
        fakten: [["Fenster", k === 1 ? "Kompass" : o[1]], ["Katalogzeile", o[2] || (k === 1 ? "die Zeile der Regel" : "keine")]], datei: "src/modules/zwillingRegler/q1Konzept/aktoren.js", funktion: "optionZeile" }; }
    if (id === "aus.schleife") return { name: "Regelschleife · Wirkung nachverfolgt", art: "Schleife hinter der Tafel", gruppe: "Ausnahmen", zustand: "ok", zustandText: "6 Zustände",
      satz: "Nach der Wahl verfolgt die Schleife die Wirkung: Vorschlag → läuft → wirkt oder wirkt nicht → geschlossen. Gemessen wird bei jeder Lesung, spätestens nach 20 Std.; drei Messungen ohne Rückgang holen den nächsten Hebel.",
      fakten: [["Im Code", "q1Konzept/regelschleife.js#schleifeSchritt"], ["Abstand", "20 Std. · 3 Messungen"]], register: ["Z-REG-04", "Z-REG-05"], datei: "src/modules/zwillingRegler/q1Konzept/regelschleife.js", funktion: "schleifeSchritt" };
    const ss = /^aus\.s\.(\w+)$/.exec(id); if (ss) { const x = SCHLEIFE.find((y) => y[0] === ss[1]); if (!x) return null;
      return { name: `Regelschleife · ${x[1]}`, art: "Halt der Regelschleife", gruppe: "Ausnahmen", zustand: x[0] === "wirktnicht" || x[0] === "ohnehebel" ? "eng" : x[0] === "wirkt" || x[0] === "geschlossen" ? "ok" : "zb", zustandText: x[1], satz: x[2], fakten: [["Im Code", "regelschleife.js · RegelSchleife.jsx"]], register: ["Z-REG-04", "Z-REG-05"] }; }
    if (id === "kat") { let n = null; try { n = A.katalog(); } catch { /* */ }
      return { name: "Katalog", art: "Rangierbahnhof · alle Stellglieder", gruppe: "Katalog", zustand: "ok", zustandText: "1535 Zeilen",
        satz: `Der Katalog ist die eine Verteiltabelle: jede Zeile ist eine Meldung, Entscheidung oder Aktion der App, mit den Profilen, die sie bekommen. Hier stehen alle ${n ? Object.values(n.nachDomaene).reduce((a, b) => a + b, 0) : "—"} Zeilen als Wagen, nach Bereich und Art.`,
        fakten: [["Nach Art", n ? Object.entries(n.nachArt).map(([k, v]) => `${v} ${ART[k] ? ART[k].t : k}`).join(" · ") : "nicht gelesen"], ["Entscheidung der Inhaberin", `${n ? n.inhaberin : "—"} Zeilen (nur die Geschäftsführung ändert sie)`]], datei: "docs/ZWILLING-1213/KATALOG-1213.json", funktion: "zwilling_katalog · zwilling_verteilung()" }; }
    const kd = /^kat\.dom\.(\w+)$/.exec(id); if (kd) { const d = DOMAENE.find((x) => x[0] === kd[1]); if (!d) return null; let n = null; try { n = A.katalog().nachDomaene[d[0]]; } catch { /* */ }
      return { name: `Katalog · Bereich ${d[1]}`, art: "Gleis im Rangierbahnhof", gruppe: "Katalog", zustand: "ok", zustandText: `${n ?? "—"} Zeilen`,
        satz: `Gleis ${d[1]}: ${n ?? "—"} Zeilen des Katalogs — ${d[2]} Entscheidungen (bernstein), ${d[3]} Aktionen (grün), ${d[4]} Meldungen (blau).`, fakten: [["Zeilen", String(n ?? "nicht gelesen")], ["Quelle", "KATALOG-1213.json · Feld d"]] }; }
    const kar = /^kat\.art\.(\w+)$/.exec(id); if (kar) { let n = null; try { n = A.katalog().nachArt[kar[1]]; } catch { /* */ }
      return { name: `Katalog · ${ART[kar[1]].t}`, art: "Wagenfarbe", gruppe: "Katalog", zustand: "ok", zustandText: `${n ?? "—"} Zeilen`,
        satz: `${ART[kar[1]].t}: ${n ?? "—"} Zeilen des Katalogs haben diese Farbe. ${kar[1] === "aktion" ? "Eine Aktion startet auf Stufe 2 (Vorschlagen)." : "Startet auf Stufe 1 (Informieren)."}`, fakten: [["Start-Stufe", kar[1] === "aktion" ? "2" : "1"], ["Quelle", "zwilling_autonomie_stufe"]] }; }
    const kr = /^kat\.regel\.(\d+)$/.exec(id); if (kr) { const i = +kr[1] - 1, t = (kz().verteilung || [])[i]; if (!t) return null;
      return { name: `Verteilregel ${i + 1}`, art: "Weichenhebel", gruppe: "Verteilung", zustand: "ok", zustandText: "programmiert",
        satz: `Weiche ${i + 1}: ${t}. So entscheidet der Katalog, welches Profil eine Zeile bekommt.`, fakten: [["Im Code", REGEL_CODE[i]], ["Wer stellt", "Geschäftsführung, Administrator"]], datei: "supabase/migrations/20261213030000_zwilling_katalog_verteilung.sql", funktion: "zwilling_verteilung()" }; }
    const au5 = /^auto\.(\d)$/.exec(id); if (au5) { const x = AUTO[+au5[1] - 1]; if (!x) return null; const kon = (kz().autonomie || [])[x.n - 1];
      return { name: `Selbstständigkeit Stufe ${x.n} · ${x.t}`, art: "Kerbe des Autonomie-Rads", gruppe: "Selbstständigkeit", zustand: x.st === "an" ? "ok" : "zb", zustandText: x.st === "an" ? "programmiert" : "nur 3 Zeilen",
        satz: `Stufe ${x.n} „${x.t}“: ${x.r} ${x.n === 3 ? "Hier steht das „Ja“." : x.n === 4 ? "Hier arbeitet die goldene Hand." : x.n === 1 ? "Lohn bleibt immer auf Stufe 1 (Schloss)." : x.n === 5 ? "Fast nur Konzept: gestrichelt." : ""}`.trim(),
        fakten: [["Im Code", x.code], ["Konzept sagt", kon ? (kon.status === "an" ? "programmiert" : kon.status === "teil" ? "in Teilen" : "noch nicht") : "—"]], register: ["Z-REG-01", "Z-REG-02"], schluessel: x.n === 5 ? "zwilling:stufe5_1213" : "zwilling:regler_1213", datei: "src/modules/zwillingRegler/etape7/stand.js", funktion: "STUFEN" }; }
    if (id === "auto.verlauf") return { name: "Verlauf für eine höhere Stufe", art: "Messstreifen am Rad", gruppe: "Selbstständigkeit", zustand: "ok", zustandText: "28 Tage",
      satz: "Höher als Stufe 2 nur mit gemessenem Verlauf der letzten 28 Tage: Stufe 3 braucht 10 Ausführungen mit höchstens 10 % Korrekturen, Stufe 4 braucht 30 mit höchstens 5 % und keinen Fehler.",
      fakten: [["Im Code", "zwilling_autonomie_verlauf · zwilling_autonomie_messung"], ["Refus", "„Noch zu wenig gemessener Verlauf für diese Stufe.“"]], register: ["Z-REG-01", "Z-REG-02"], datei: "supabase/migrations/20261213090000_zwilling_regler.sql", funktion: "zwilling_autonomie_verlauf" };
    if (SICHT[id]) { const s = (kz().sichten || []).find((x) => "sicht." + x.id === id) || {};
      return { name: `Blick · ${SICHT[id]}`, art: "Einer der drei Blicke", gruppe: "Blicke", zustand: "ok", zustandText: "programmiert", satz: `${SICHT[id]}: ${s.s || ""} In der Stadt leuchtet, was diese Sicht zeigt.`,
        fakten: [["Fenster", id === "sicht.leitstand" ? "Lage › Leitstand" : id === "sicht.mein" ? "Mein digitaler Zwilling" : "Zwilling-Steuerung"]],
        register: id === "sicht.leitstand" ? ["Z-LEI-07", "Z-LEI-08", "Z-LEI-13"] : id === "sicht.mein" ? ["Z-MZ-01"] : ["Z-ABL-01", "Z-REG-01"] }; }
    if (PLAN[id]) { const t = { "plan.stunde": "Plan A: die Kette der Stunde mit Soll, Ist, Bedingungen, Engpass und Regelkreis.", "plan.organisation": "Plan B: Profile, Funktionen, Abläufe, Signale, Katalog und Verteilung.", "plan.dinge": "Plan C: das Gelände — Baustellen, Fahrzeuge, Unterkünfte, Material und die Sinne, die sie messen." }[id];
      return { name: `Plan · ${PLAN[id]}`, art: "Einer der drei Pläne", gruppe: "Pläne", zustand: "ok", zustandText: "Ansicht", satz: `${t} Ein Klick hebt alles hervor, was dazugehört.`, fakten: [["Quelle", "PLANSPIEL-KONZEPT-1215 §2"]] }; }
    return null;
  }
  function kachelInfo(k, A, K) {
    const bed = (() => { try { return A.bedingungen().filter((b) => b.key !== "kraftstoff").reduce((a, b) => a + b.offen, 0); } catch { return null; } })();
    const g = K ? A.glied(K.engpass) : null;
    const T_ = {
      luecke: ["Kachel 1 · Lücke der Woche", K ? `${zahl(K.luecke)} Std.` : "nicht gemessen", "eng", `Beauftragt, aber nicht bis zum Ende der Kette: ${K ? zahl(K.luecke) + " Std." : "nicht gemessen"} in der Übungswelt.`, ["Z-LEI-07", "Z-LEI-13"]],
      engpass: ["Kachel 2 · Engpass", g ? g.label : "—", "eng", `Hier hakt es am meisten: ${g ? `${g.label}, ${zahl(g.verlust)} Std. verloren` : "nicht gemessen"} in der Übungswelt.`, ["Z-LEI-08", "Z-LEI-12"]],
      bedingungen: ["Kachel 3 · Bedingungen", bed == null ? "nicht gelesen" : `${bed} offene Fälle`, "zb", `Fälle, die Stunden festhalten (ohne Kraftstoff, eigene Einheit): ${bed == null ? "nicht gelesen" : bed + " offen"}; in Stunden noch nicht gemessen.`, undefined],
      ausnahmen: ["Kachel 4 · Ausnahmen", "nicht gelesen", "nm", "Ausnahmen mit einer Handlung: die Übungswelt hat keine Fallliste, darum „nicht gelesen“ — keine falsche Null.", undefined],
      selbst: ["Kachel 5 · Heute selbst erledigt", "nicht gemessen", "nm", "Was der Zwilling heute selbst getan hat: steht im Konzept, ist noch keine Kachel — darum gestrichelt. Die Spur gäbe es (zwilling_eine_hand_spur).", ["Z-REG-02"]],
    }[k]; if (!T_) return null;
    return { name: T_[0], art: "Kachel des Leitstands", gruppe: "Leitstand", zustand: T_[2], zustandText: T_[1], satz: T_[3], fakten: [["Im Code", k === "selbst" ? "nicht in zustandKacheln (Konzept)" : "leitstand/ausnahmen.js#zustandKacheln"], ["Welt", "Übungswelt (erfunden)"]], register: T_[4], datei: "src/modules/zwillingRegler/leitstand/ausnahmen.js", funktion: "zustandKacheln" };
  }
  const ORGAN_ID = {}; Object.entries(ORGAN).forEach(([k, o]) => { if (o.id.startsWith("org.")) ORGAN_ID[o.id] = k; });

  // ---------------- bezug ----------------
  const GL = (n) => (n ? ["g" + n] : []);
  function bezug(id) {
    const out = [];
    const prof = (l) => l.map((p) => "prof." + p);
    if (id === "zw.tuerme") out.push("zw.kompass", "zw.netz", "zw.regler", "zw.leitstand", "motor.uhr", ...ANSCHLUSS.map((x) => "anschl." + x.nr), ...Array.from({ length: 12 }, (_, i) => "faehig." + (i + 1)), ...Object.keys(ORGAN_ID), "rk.ziel", "rk.vergleich");
    if (id === "zw.kompass" || id === "zw.netz") out.push("zw.tuerme", ...ANSCHLUSS.map((x) => "anschl." + x.nr), ...mit("sig."), "as.S1", "as.Z1", "as.N1");
    if (id === "motor.uhr") out.push("zw.netz", "as.T14", "as.T2", "as.J12", "auto.4");
    const an = /^anschl\.(\d)$/.exec(id); if (an) { const n = an[1]; out.push("zw.kompass", "zw.netz", ...AS.filter((a) => (a.a || "").split(/[^0-9]+/).includes(n)).map((a) => "as." + a.id)); Object.entries(ORGAN).forEach(([, o]) => { if (String(o.ans) === n && o.id.startsWith("org.")) out.push(o.id); }); }
    if (/^faehig\./.test(id)) out.push("zw.tuerme");
    if (id === "zw.regler" || id === "sicht.regler") out.push("zw.regler", ...REGLER_TABS.map((x) => "regler." + x[0]), "rk.ziel", ...SOLL_RANG.map((_, i) => "soll.rang." + (i + 1)), "rk.hebel", ...AUTO.map((x) => "auto." + x.n), "auto.verlauf", "as.Z7", "as.Z21", "as.Z16", "as.Z22", ...mit("g"));
    const rt = /^regler\.(\w+)$/.exec(id); if (rt) { out.push("zw.regler"); if (rt[1] === "ziele" || rt[1] === "glieder") out.push("rk.ziel", ...mit("g")); if (rt[1] === "autonomie") out.push(...AUTO.map((x) => "auto." + x.n), "auto.verlauf", "as.Z21", "kat"); if (rt[1] === "szenarien" || rt[1] === "vergleich") out.push("org.sim", ...NACH_ORGAN.SIM.map((a) => "as." + a.id)); if (rt[1] === "fristen") out.push("rk.vorsteuerung", "soll.rang.3"); if (rt[1] === "schwellen") out.push("rk.lernen", "as.Z16"); if (rt[1] === "uebersicht" || rt[1] === "einstellen") out.push(...mit("prof."), ...mit("ver.")); }
    if (id === "zw.leitstand" || id === "sicht.leitstand") out.push("zw.leitstand", "kachel.luecke", "kachel.engpass", "kachel.bedingungen", "kachel.ausnahmen", "kachel.selbst", "rk.vergleich", "aus", ...AUSNAHME.map((_, i) => "aus." + (i + 1)), ...mit("g"), ...mit("bed."), "luecke", "as.Z6");
    if (id === "kachel.luecke") out.push("zw.leitstand", "luecke", ...mit("g"), "rk.vergleich");
    if (id === "kachel.engpass") out.push("zw.leitstand", (() => { try { return "g" + A_().kette().engpass; } catch { return "g3"; } })(), "rk.vergleich");
    if (id === "kachel.bedingungen") out.push("zw.leitstand", ...mit("bed."));
    if (id === "kachel.ausnahmen") out.push("zw.leitstand", "aus", ...AUSNAHME.map((_, i) => "aus." + (i + 1)));
    if (id === "kachel.selbst") out.push("zw.leitstand", "org.haende", "auto.4", "as.T14");
    if (id === "rk.ziel" || /^soll\.rang/.test(id)) out.push("rk.ziel", ...SOLL_RANG.map((_, i) => "soll.rang." + (i + 1)), "zw.regler", "regler.ziele", "regler.glieder", ...mit("g"), "as.PJ2");
    if (id === "rk.vergleich") out.push("rk.ziel", "rk.hebel", "zw.leitstand", "kachel.luecke", "kachel.engpass", ...mit("g"), "luecke");
    if (id === "rk.hebel") out.push("rk.vergleich", "aus", "aus.schleife", "kat", ...SCHLEIFE.map((x) => "aus.s." + x[0]), "as.Z8");
    if (id === "rk.beobachter") out.push("g4", "g5", "g7", "lv", "as.Z5", "rk.vergleich");
    if (id === "rk.vorsteuerung") out.push("rk.hebel", "as.Z11", "as.Z13", "as.VW1", ...mit("bed."));
    if (id === "rk.stoerung" || id === "stoer") out.push("stoer", "rk.stoerung", ...EREIG().map((e) => "stoer." + e.id), ...NACH_ORGAN.STO.map((a) => "as." + a.id));
    if (id === "rk.alarm") out.push("prof.chefin", "stoer.unfall", "stoer.sicherheitsrisiko", "as.VW3", "as.T13");
    if (id === "rk.lernen") out.push("rk.ziel", "as.Z15", "as.Z16", "regler.schwellen", "g7");
    if (ORGAN_ID[id]) { const o = ORGAN_ID[id]; out.push(...NACH_ORGAN[o].map((a) => "as." + a.id)); if (ORGAN[o].ans) out.push("anschl." + ORGAN[o].ans); out.push("zw.tuerme"); }
    if (id.startsWith("as.")) { const a = AS.find((x) => "as." + x.id === id); if (a) { out.push(ORGAN[organOf(a)].id); (a.a || "").split(/[^0-9]+/).filter(Boolean).forEach((n) => out.push("anschl." + n)); out.push(...(AS_BEZUG[a.id] || [])); } }
    const se = /^stoer\.(\w+)$/.exec(id); if (se) { const e = EREIG().find((x) => x.id === se[1]); if (e) { out.push("stoer", "rk.stoerung", ...e.bed.map((b) => "bed." + b), ...e.glieder.map((g) => "g" + g), ...prof(e.an)); if (e.bs) out.push(...mit("bs.")); if (e.kette) out.push(...mit("kette." + e.kette)); if (e.alarm) out.push("rk.alarm"); out.push("ev." + e.id); } }
    if (id === "aus" || id === "kachel.ausnahmen") out.push("aus.schleife", ...AUSNAHME.map((_, i) => "aus." + (i + 1)), "zw.leitstand", "rk.hebel");
    const au = /^aus\.(\d+)(?:\.(\d))?$/.exec(id); if (au) { const d = ausnahmeDaten(+au[1] - 1); if (d.regel) { out.push("aus", "aus." + au[1], "aus." + au[1] + ".1", ...d.opt.map((_, k) => `aus.${au[1]}.${k + 2}`), ...prof(d.prof), ...GL(d.glied), "kat", "aus.schleife", "rk.hebel"); if (d.bed) out.push("bed." + d.bed); } }
    if (id === "aus.schleife" || /^aus\.s\./.test(id)) out.push("aus.schleife", ...SCHLEIFE.map((x) => "aus.s." + x[0]), "rk.hebel", "rk.vergleich", "as.Z8", "aus");
    if (id === "kat") out.push(...DOMAENE.map((d) => "kat.dom." + d[0]), ...Object.keys(ART).map((a) => "kat.art." + a), ...Array.from({ length: 11 }, (_, i) => "kat.regel." + (i + 1)), ...AUTO.map((x) => "auto." + x.n), "auto.verlauf", "rk.hebel", "as.Z27");
    if (/^kat\.(dom|art)\./.test(id)) out.push("kat");
    const kr = /^kat\.regel\.(\d+)$/.exec(id); if (kr) { const i = +kr[1] - 1; out.push("kat"); if (REGEL_PROF[i]) out.push(...prof(REGEL_PROF[i])); else if (i === 10) out.push(...mit("ver.")); else out.push(...mit("prof.")); }
    if (/^auto\./.test(id)) out.push("kat", "regler.autonomie", "as.Z21", "as.T14", ...AUTO.map((x) => "auto." + x.n), "auto.verlauf", ...(id === "auto.1" ? ["prof.lohn", "g6"] : []), ...(id === "auto.4" ? ["org.haende", "motor.uhr"] : []));
    if (id === "sicht.mein") out.push(...mit("prof."), "as.N11", "as.Z17", "as.Z24", "as.MA2", "org.stimme");
    if (id === "plan.stunde") out.push(...mit("g"), ...mit("bed."), ...mit("bs."), "luecke", "lv", "rk.ziel", "rk.vergleich", "rk.hebel", "rk.beobachter", "rk.vorsteuerung", "rk.stoerung", "zw.leitstand", ...mit("kette."));
    if (id === "plan.organisation") out.push(...mit("prof."), ...mit("fn."), ...mit("abl."), ...mit("sig."), "kat", ...Array.from({ length: 11 }, (_, i) => "kat.regel." + (i + 1)), ...mit("ver."));
    if (id === "plan.dinge") out.push(...mit("bs."), "bed.fahrzeug", "bed.unterkunft", "bed.material", "bed.kraftstoff", "org.sinne", ...NACH_ORGAN.SIN.map((a) => "as." + a.id), ...mit("mod."));
    // Rückwege : ids anderer Schichten
    const gm = /^g(\d)$/.exec(id); if (gm) { const n = +gm[1]; out.push("rk.ziel", "rk.vergleich", ...AUSNAHME.map((x, i) => (x[4] === n ? "aus." + (i + 1) : null)).filter(Boolean), ...EREIG().filter((e) => e.glieder.includes(n)).map((e) => "stoer." + e.id), ...AS.filter((a) => (AS_BEZUG[a.id] || []).includes(id)).map((a) => "as." + a.id)); if (n >= 4) out.push("rk.beobachter"); }
    const bm = /^bed\.(\w+)$/.exec(id); if (bm) out.push(...AUSNAHME.map((x, i) => (x[3] === bm[1] ? "aus." + (i + 1) : null)).filter(Boolean), ...EREIG().filter((e) => e.bed.includes(bm[1])).map((e) => "stoer." + e.id), ...AS.filter((a) => (AS_BEZUG[a.id] || []).includes(id)).map((a) => "as." + a.id), "kachel.bedingungen");
    const pm = /^prof\.(\w+)$/.exec(id); if (pm) { const p = pm[1]; out.push(...AUSNAHME.map((x, i) => (x[2].includes(p) ? "aus." + (i + 1) : null)).filter(Boolean), ...EREIG().filter((e) => e.an.includes(p)).map((e) => "stoer." + e.id), ...REGEL_PROF.map((l, i) => (l && l.includes(p) ? "kat.regel." + (i + 1) : null)).filter(Boolean)); if (p === "chefin") out.push("rk.alarm"); if (p === "lohn") out.push("auto.1"); }
    if (/^bs\./.test(id)) out.push(...EREIG().filter((e) => e.bs).map((e) => "stoer." + e.id));
    return nur(out.filter((x) => x !== undefined));
  }

  // ---------------- plaetze ----------------
  function plaetze() {
    platzeAssistenten();
    ZS.platz("zw.tuerme", 50, 10, TURM.z); ZS.platz("zw.kompass", TURM.k, 0, TURM.z); ZS.platz("zw.netz", TURM.n, 0, TURM.z);
    ZS.platz("zw.regler", 50, TURM.h + 1.6, TURM.z); ZS.platz("zw.leitstand", 50, 0, 11.2); ZS.platz("motor.uhr", TURM.n, 15.0, TURM.z + 2.05);
    ANSCHLUSS.forEach((x, i) => ZS.platz("anschl." + x.nr, 50, BRUECKE_Y(i), TURM.z));
    for (let i = 0; i < 12; i += 1) ZS.platz("faehig." + (i + 1), i < 6 ? TURM.k - 1.6 : TURM.n + 1.6, FAEHIG_Y(i % 6), TURM.z + 2.05);
    REGLER_TABS.forEach((x, i) => ZS.platz("regler." + x[0], 44.6 + i * 1.2 + 0.55, TURM.h + 1.4, TURM.z + 2.45));
    ["luecke", "engpass", "bedingungen", "ausnahmen", "selbst"].forEach((k, i) => ZS.platz("kachel." + k, 45.15 + i * 2.42, 2.2, 11.2));
    ZS.platz("rk.ziel", 6.2, 3.4, 3.6); SOLL_RANG.forEach((_, i) => ZS.platz("soll.rang." + (i + 1), 2.8 + i * 1.32, 3.2 - i * 0.5, 3.6));
    ZS.platz("rk.vergleich", 14.6, 2.3, 3.6); ZS.platz("rk.hebel", 18.6, 1, 4.2); ZS.platz("rk.beobachter", 3.6, 1.4, 10.4); ZS.platz("rk.vorsteuerung", 8.8, 2, 10.4);
    ZS.platz("rk.stoerung", 13.6, 1.6, 10.4); ZS.platz("rk.alarm", 18.6, 1.5, 10.4); ZS.platz("rk.lernen", -9, 0.3, 32);
    Object.entries(ORGAN).forEach(([k, o]) => { if (!o.id.startsWith("org.")) return; const P = PAV[k]; ZS.platz(o.id, P.x0 + P.w / 2, 0.5, P.z0 + P.d / 2); });
    AS.forEach((a) => { const p = ASPOS[a.id]; if (!p) return; const o = organOf(a); ZS.platz("as." + a.id, p[0], o === "STO" ? 21.2 : 0.4, o === "STO" ? WOLKE.z - 1.4 : p[1]); });
    ZS.platz("stoer", WOLKE.x, WOLKE.y, WOLKE.z); const E = EREIG(); E.forEach((e, i) => { const p = EPOS(i, E.length); ZS.platz("stoer." + e.id, p.x, p.y, p.z); });
    ZS.platz("aus", 26.2, 5, 4.5); AUSNAHME.forEach((_, i) => { ZS.platz("aus." + (i + 1), 24.6, AUS_Y(i), 4.6); for (let k = 1; k <= 3; k += 1) ZS.platz(`aus.${i + 1}.${k}`, 27.4 + (k - 1) * 0.98 + 0.45, AUS_Y(i), 4.62); });
    ZS.platz("aus.schleife", 26, 0.3, 11.5); SCHLEIFE.forEach((x, i) => ZS.platz("aus.s." + x[0], SPOS[i][0], 0.4, SPOS[i][1]));
    ZS.platz("kat", 87, 0, 8); DOMAENE.forEach((d, i) => ZS.platz("kat.dom." + d[0], 88, 0.4, KAT.z(i)));
    Object.keys(ART).forEach((a, i) => ZS.platz("kat.art." + a, 80.5 + i * 8.2, 2.2, 0.4));
    for (let i = 0; i < 11; i += 1) ZS.platz("kat.regel." + (i + 1), 73.6, 0.6, 1.9 + i * 1.08);
    AUTO.forEach((x) => { const p = dialPunkt(x.n, DIAL.r * 0.8); ZS.platz("auto." + x.n, p.x, p.y, p.z); }); ZS.platz("auto.verlauf", 95.2, 1, DIAL.z);
    plaetzeB();
  }

  // ---------------- bauen ----------------
  function bauen(ctx) {
    const G = ctx.gruppe, A = ctx.A;
    const K = (() => { try { return A.kette(); } catch { return null; } })();
    const add = (o, id, opt) => { if (id) ZS.kennung(o, id, opt); G.add(o); return o; };
    const P = (id) => ZS.wo(id);

    // ===== Boden des Kernviertels =====
    G.add(ZS.boden(0, 0, 100, 16.6, "#141B24"));
    const saum = strich([V(0, 0.02, 16.6), V(100, 0.02, 16.6)], "zw-gold", { deckkraft: 0.35 }); G.add(saum);
    lab(G, "Kern · der Zwilling", 50, TURM.h + 6.4, TURM.z, { cls: "gross", lod: 1, k: "zw.tuerme" });

    // ===== 1 · Zwillingstürme =====
    [["k", "zw.kompass", "Kompass · im Browser"], ["n", "zw.netz", "Netz · auf dem Server"]].forEach(([s, id, name]) => {
      const x = TURM[s], g = new (T().Group)();
      const koerper = new (T().Mesh)(new (T().BoxGeometry)(TURM.b, TURM.h, TURM.b), mat("#1F2733", { metall: 0.55, rau: 0.3, leucht: ZS.farbe("zw-gold").clone().multiplyScalar(0.06) }));
      koerper.position.set(x, TURM.h / 2, TURM.z); koerper.castShadow = true; g.add(koerper);
      const kant = new (T().LineSegments)(new (T().EdgesGeometry)(new (T().BoxGeometry)(TURM.b + 0.04, TURM.h, TURM.b + 0.04)), ZS.linienMat(ZS.farbe("zw-gold"), { deckkraft: 0.9 })); kant.position.copy(koerper.position); g.add(kant);
      // Fassade : Name + Fähigkeiten (Canvas)
      const offs = s === "k" ? 0 : 6, fae = (kz().faehigkeiten || []).slice(offs, offs + 6);
      const FH = 12.5, FY0 = 1.5, links = s === "k";
      const fas = tafel(3.2, FH, (c, W, H) => {
        fae.forEach(([t, s2], i) => { const y = H - (FAEHIG_Y(i) - FY0) / FH * H; const f = s2 === "an" ? "#F3DC9A" : s2 === "teil" ? "#FFB547" : "#8A94A3"; const ax = links ? 12 : W - 12, al = links ? "left" : "right";
          text(c, t, ax, y - 8, Math.min(40, passend(c, t, W - 24, 40, 700)), f, { align: al, gewicht: 700 }); text(c, s2 === "an" ? "kann es" : s2 === "teil" ? "zum Teil" : "noch nicht", ax, y + 30, 26, "#AEB8C6", { align: al }); });
      }, { grund: false, px: 64 });
      fas.position.set(links ? x + 0.3 : x - 0.3, FY0 + FH / 2, TURM.z + TURM.b / 2 + 0.05); g.add(fas);
      const zeilen = links ? [name] : [name, "Motor alle 15 Min."];
      const schild = tafel(TURM.b - 0.2, 0.95, (c, W, H) => { if (zeilen.length === 1) text(c, name, W / 2, H / 2, passend(c, name, W - 20, 52, 800), "#E9C979", { align: "center", gewicht: 800 }); else { text(c, zeilen[0], W / 2, H * 0.33, passend(c, zeilen[0], W - 20, 44, 800), "#E9C979", { align: "center", gewicht: 800 }); text(c, zeilen[1], W / 2, H * 0.76, 28, "#AEB8C6", { align: "center", gewicht: 600 }); } }, { grund: "rgba(12,17,24,0.92)", rand: "rgba(233,201,121,0.7)", px: 96 });
      schild.position.set(x, 16.95, TURM.z + TURM.b / 2 + 0.06); g.add(schild);
      if (links) {   // Kompassrose
        const rose = new (T().Group)(); const rr = new (T().Mesh)(new (T().RingGeometry)(1.0, 1.12, 40), mat("zw-gold", { leucht: ZS.farbe("zw-gold"), leuchtStaerke: 1.4 })); rose.add(rr);
        const nd = new (T().Mesh)(new (T().ConeGeometry)(0.16, 0.9, 4), mat("#F3DC9A", { leucht: "#F3DC9A", leuchtStaerke: 1.5 })); nd.position.y = 0.42; rose.add(nd);
        const sd = new (T().Mesh)(new (T().ConeGeometry)(0.16, 0.9, 4), mat("#8A94A3")); sd.rotation.z = Math.PI; sd.position.y = -0.42; rose.add(sd);
        rose.position.set(x, 15.0, TURM.z + TURM.b / 2 + 0.06); g.add(rose);
        if (!ruhig()) ZS.tick((dt, tt) => { rose.rotation.z = 0.15 * Math.sin(tt * 0.7); });
      }
      add(g, id);
    });
    // 7 Brücken = Anschlüsse
    ANSCHLUSS.forEach((x, i) => {
      const y = BRUECKE_Y(i), g = new (T().Group)(), w = TURM.n - TURM.k - TURM.b;
      if (x.st === "an") { const b = kasten(w, 0.55, 1.4, "zw-gold", { leucht: ZS.farbe("zw-gold"), leuchtStaerke: 0.9, metall: 0.6, rau: 0.3 }); b.position.set(50, y, TURM.z); g.add(b); }
      else { const b = kasten(w / 2, 0.55, 1.4, "z-zb", { leucht: ZS.farbe("z-zb"), leuchtStaerke: 0.7 }); b.position.set(50 - w / 4, y, TURM.z); g.add(b); const r = kanten(new (T().BoxGeometry)(w / 2, 0.55, 1.4), "z-zb"); r.position.set(50 + w / 4, y, TURM.z); g.add(r); }
      const sch = tafel(w - 0.1, 0.55, (c, W, H) => { text(c, `${x.nr} · ${x.t}`, W / 2, H * 0.38, passend(c, `${x.nr} · ${x.t}`, W - 12, 26, 800), "#11161D", { align: "center", gewicht: 800 }); text(c, x.st === "an" ? "programmiert" : "teilweise", W / 2, H * 0.78, 18, "#2A2108", { align: "center" }); }, { grund: x.st === "an" ? "rgba(243,220,154,0.96)" : "rgba(255,181,71,0.92)", px: 96 });
      sch.position.set(50, y, TURM.z + 0.72); g.add(sch);
      add(g, "anschl." + x.nr);
    });
    // 12 Lichter = Fähigkeiten
    (kz().faehigkeiten || []).forEach(([t, s], i) => {
      const p = P("faehig." + (i + 1)); if (!p) return;
      let o;
      if (s === "nein") { o = new (T().Group)(); const r = new (T().Mesh)(new (T().RingGeometry)(0.22, 0.3, 24), mat("z-nm", { deckkraft: 0.8 })); o.add(r); const l = kanten(new (T().BoxGeometry)(0.5, 0.5, 0.05), "z-nm"); o.add(l); }
      else o = ZS.kugel(0, 0, 0, 0.28, s === "an" ? "zw-gold" : "z-zb", { leuchtStaerke: s === "an" ? 2.2 : 1.4 });
      o.position.set(p.x, p.y, p.z + 0.08); add(o, "faehig." + (i + 1));
      if (s !== "nein" && !ruhig()) { const m = o.material; ZS.tick((dt, tt) => { m.emissiveIntensity = (s === "an" ? 1.8 : 1.1) + 0.5 * Math.sin(tt * 1.3 + i); }); }
    });
    // Motor-Uhr (Netz-Turm)
    { const g = new (T().Group)(), p = P("motor.uhr");
      const blatt = new (T().Mesh)(new (T().CircleGeometry)(1.15, 40), mat("#0E141C", { leucht: "#1B2430" })); g.add(blatt);
      const ring = new (T().Mesh)(new (T().RingGeometry)(1.08, 1.22, 48), mat("zw-gold", { leucht: ZS.farbe("zw-gold"), leuchtStaerke: 1.6 })); ring.position.z = 0.01; g.add(ring);
      for (let i = 0; i < 4; i += 1) { const m = kasten(0.08, 0.26, 0.02, "zw-gold", { leucht: ZS.farbe("zw-gold") }); const a = i * Math.PI / 2; m.position.set(Math.sin(a) * 0.88, Math.cos(a) * 0.88, 0.02); m.rotation.z = -a; g.add(m); }
      const zeiger = kasten(0.07, 0.85, 0.02, "#F3DC9A", { leucht: "#F3DC9A", leuchtStaerke: 1.4 }); zeiger.geometry.translate(0, 0.42, 0); zeiger.position.z = 0.03; g.add(zeiger);
      const puls = new (T().Mesh)(new (T().RingGeometry)(1.25, 1.4, 48), mat("zw-gold", { leucht: ZS.farbe("zw-gold"), leuchtStaerke: 2, deckkraft: 0.0 })); puls.position.z = 0.015; g.add(puls);
      g.position.set(p.x, p.y, p.z); add(g, "motor.uhr");
      if (!ruhig()) ZS.tick((dt, tt) => { zeiger.rotation.z = -(tt % 6) / 6 * Math.PI * 2; const u = (tt % 6) / 6; const k = u < 0.18 ? 1 - u / 0.18 : 0; puls.material.opacity = k * 0.9; puls.scale.setScalar(1 + (1 - k) * 0.25); });
    }
    // Krone : Regler mit 10 Reitern
    { const g = new (T().Group)(), y0 = TURM.h, w = 12.2, h = 3.4, d = 4.9;
      const k = kasten(w, h, d, "#1A222D", { metall: 0.6, rau: 0.35, leucht: ZS.farbe("zw-gold").clone().multiplyScalar(0.05) }); k.position.set(50, y0 + h / 2, TURM.z); g.add(k);
      const kt = new (T().LineSegments)(new (T().EdgesGeometry)(new (T().BoxGeometry)(w, h, d)), ZS.linienMat(ZS.farbe("zw-gold"), { deckkraft: 1 })); kt.position.copy(k.position); g.add(kt);
      const dach = kasten(w + 0.4, 0.18, d + 0.4, "zw-gold", { leucht: ZS.farbe("zw-gold"), leuchtStaerke: 1.2, metall: 0.6 }); dach.position.set(50, y0 + h + 0.09, TURM.z); g.add(dach);
      const titel = tafel(w - 0.4, 0.62, (c, W, H) => text(c, "REGLER & SIMULATION · ein Ziel, alle Stellschrauben", W / 2, H / 2, passend(c, "REGLER & SIMULATION · ein Ziel, alle Stellschrauben", W - 20, 44, 800), "#E9C979", { align: "center", gewicht: 800 }), { grund: "rgba(12,17,24,0.95)", px: 96 });
      titel.position.set(50, y0 + h - 0.45, TURM.z + d / 2 + 0.02); g.add(titel);
      add(g, "zw.regler");
      REGLER_TABS.forEach((x, i) => {
        const p = P("regler." + x[0]);
        const t = tafel(1.08, 1.75, (c, W, H) => { c.fillStyle = "rgba(233,201,121,0.16)"; c.fillRect(0, 0, W, H * 0.22); text(c, String(i + 1), W / 2, H * 0.11, 30, "#E9C979", { align: "center", gewicht: 800 }); c.save(); c.translate(W / 2, H * 0.6); c.rotate(-Math.PI / 2); text(c, x[1], 0, 0, passend(c, x[1], H * 0.7, 40, 700), "#EEF2F7", { align: "center", gewicht: 700 }); c.restore(); }, { grund: "rgba(18,26,36,0.96)", rand: "rgba(233,201,121,0.55)", px: 96 });
        t.position.set(p.x, y0 + 1.15, TURM.z + d / 2 + 0.03); add(t, "regler." + x[0]);
      });
      lab(G, "Regler · 10 Reiter", 50, y0 + h + 1.2, TURM.z, { cls: "pill", lod: 2, k: "zw.regler" });
    }
    // Leitstand : Tafel mit 4 Kacheln (+ 5. gestrichelt)
    { const g = new (T().Group)(), z = 11.2, y0 = 0.5, hh = 3.0, W_ = 12.4;
      [-W_ / 2 + 0.3, W_ / 2 - 0.3].forEach((dx) => { const bein = kasten(0.16, y0 + 0.2, 0.16, "#3A4554"); bein.position.set(50 + dx, (y0 + 0.2) / 2, z - 0.1); g.add(bein); });
      const rahmen = kasten(W_, hh + 0.5, 0.18, "#121922", { metall: 0.4 }); rahmen.position.set(50, y0 + (hh + 0.5) / 2, z - 0.12); g.add(rahmen);
      const kopf = tafel(W_ - 0.2, 0.42, (c, W, H) => text(c, "LEITSTAND · Übungswelt " + (A.welt ? A.welt().kw : ""), W / 2, H / 2, passend(c, "LEITSTAND · Übungswelt", W - 20, 30, 800), "#E9C979", { align: "center", gewicht: 800 }), { grund: false, px: 96 });
      kopf.position.set(50, y0 + hh + 0.22, z); g.add(kopf); add(g, "zw.leitstand");
      const bedN = (() => { try { return A.bedingungen().filter((b) => b.key !== "kraftstoff").reduce((a, b) => a + b.offen, 0); } catch { return null; } })();
      const gE = K ? A.glied(K.engpass) : null;
      const KACH = [
        ["luecke", "Lücke der Woche", K ? `${zahl(K.luecke)} Std.` : "nicht gemessen", "beauftragt, nicht am Ende", "#FF6B60"],
        ["engpass", "Engpass", gE ? gE.label : "nicht gemessen", gE ? `${zahl(gE.verlust)} Std. verloren` : "", "#FF6B60"],
        ["bedingungen", "Bedingungen", bedN == null ? "nicht gelesen" : `${bedN} offen`, "Fälle · Std. nicht gemessen", "#FFB547"],
        ["ausnahmen", "Ausnahmen", "nicht gelesen", "keine Fallliste in der Übung", "#8A94A3"],
        ["selbst", "Heute selbst erledigt", "nicht gemessen", "Konzept · noch keine Kachel", "#8A94A3"],
      ];
      KACH.forEach(([k, t, w, u, f], i) => {
        const p = P("kachel." + k), dash = k === "selbst";
        const m = tafel(2.3, 2.6, (c, W, H) => {
          c.fillStyle = f; c.fillRect(0, 0, W * 0.035, H);
          text(c, t, 22, H * 0.15, passend(c, t, W - 30, 30, 700), "#AEB8C6", { gewicht: 700 });
          text(c, w, 22, H * 0.47, passend(c, w, W - 30, 52, 800), dash || k === "ausnahmen" ? "#8A94A3" : f, { gewicht: 800 });
          text(c, u, 22, H * 0.78, passend(c, u, W - 30, 24, 500), "#AEB8C6", { gewicht: 500 });
        }, { grund: dash ? "rgba(12,17,24,0.35)" : "rgba(16,23,32,0.97)", px: 110 });
        m.position.set(p.x, y0 + hh / 2 - 0.05, z); add(m, "kachel." + k);
        if (dash) { const r = kanten(new (T().BoxGeometry)(2.3, 2.6, 0.02), "z-nm", { strich: 0.2 }); r.position.set(p.x, y0 + hh / 2 - 0.05, z + 0.02); add(r, "kachel." + k); }
        if (k === "engpass" && !ruhig()) { const pul = new (T().Mesh)(new (T().PlaneGeometry)(2.42, 2.72), mat("z-eng", { leucht: ZS.farbe("z-eng"), deckkraft: 0.3 })); pul.position.set(p.x, y0 + hh / 2 - 0.05, z - 0.02); add(pul, "kachel.engpass"); ZS.tick((dt, tt) => { pul.material.opacity = 0.15 + 0.35 * Math.abs(Math.sin(tt * 2.4)); }); }
      });
      lab(G, "Leitstand", 50, y0 + hh + 1.5, z, { cls: "t", lod: 2, k: "zw.leitstand" });
    }
    // Turmhof (REG) — Plattform zwischen den Türmen
    { const hof = new (T().Mesh)(new (T().BoxGeometry)(13.2, 0.16, 6.6), mat("#18212C", { metall: 0.3 })); hof.position.set(50, 0.08, TURM.z); add(hof, "zw.tuerme");
      const r = strich([V(43.4, 0.18, 3.7), V(56.6, 0.18, 3.7), V(56.6, 0.18, 10.3), V(43.4, 0.18, 10.3), V(43.4, 0.18, 3.7)], "zw-gold", { deckkraft: 0.6 }); G.add(r); }

    // ===== Soll-Kabel (gold, abwärts) und Abweichung (rot, aufwärts) =====
    { const top = V(50, TURM.h + 0.2, TURM.z + 2.5);
      for (let n = 1; n <= 7; n += 1) {
        const g = P("g" + n); if (!g) continue; const ziel = V(g.x, (g.y || 0) + 2.6, g.z - 0.6);
        const mid = top.clone().lerp(ziel, 0.5); mid.y = Math.max(ziel.y + 3, top.y - 7);
        const k = new (T().QuadraticBezierCurve3)(top, mid, ziel);
        const kab = rohr(k.getPoints(30), 0.04, "zw-gold", { leucht: 0.35, deckkraft: 0.75 }); add(kab, "rk.ziel");
        const tropf = ZS.kugel(ziel.x, ziel.y, ziel.z, 0.16, "zw-gold"); add(tropf, "rk.ziel");
        const gl = A.glied(n);
        if (gl && gl.verlust > 0) {
          const off = V(0.5, 0, 0); const k2 = new (T().QuadraticBezierCurve3)(ziel.clone().add(off), mid.clone().add(off), top.clone().add(V(0.3, 0, 0)));
          const rot = strich(k2.getPoints(30), "z-eng", { deckkraft: 0.8 }); add(rot, "rk.vergleich");
          const li = ZS.lichter(k2, { anzahl: Math.max(2, Math.min(6, Math.round(gl.verlust / 10))), farbe: "z-eng", tempo: 0.08, groesse: 0.12, hebung: 0 }); add(li, "rk.vergleich");
        }
      }
    }

    // ===== 2 · Regelkreis (x 1..20) =====
    lab(G, "Regelkreis", 10.5, 8.5, 6.5, { cls: "gross", lod: 1, k: "rk.ziel" });
    G.add(ZS.boden(0.6, 0.8, 20, 13.6, "#16202B"));
    // Soll-Treppe : 6 Ränge
    SOLL_RANG.forEach((x, i) => {
      const h = 3.2 - i * 0.5, px = 2.8 + i * 1.32, g = new (T().Group)();
      const st_ = kasten(1.22, h, 2.4, "zw-gold", { leucht: ZS.farbe("zw-gold").clone().multiplyScalar(0.3), metall: 0.6, rau: 0.35 }); st_.position.set(px, h / 2, 3.6); st_.castShadow = true; g.add(st_);
      const top = tafel(1.18, 2.3, (c, W, H) => { text(c, String(i + 1), W / 2, H * 0.22, 64, "#1E1708", { align: "center", gewicht: 800 }); c.save(); c.translate(W / 2, H * 0.62); c.rotate(-Math.PI / 2); text(c, x[0], 0, 0, passend(c, x[0], H * 0.6, 34, 800), "#1E1708", { align: "center", gewicht: 800 }); c.restore(); }, { grund: "rgba(243,220,154,0.95)", px: 64 });
      top.rotation.x = -Math.PI / 2; top.position.set(px, h + 0.01, 3.6); g.add(top);
      add(g, "soll.rang." + (i + 1));
    });
    { const satzT = kz().sollSatz || "";
      const s = tafel(8.2, 1.3, (c, W, H) => { text(c, "SOLL · woher es kommt (der erste Rang, den es gibt, gilt)", 14, H * 0.2, 26, "#E9C979", { gewicht: 800 }); const w = satzT.split(" "); let z1 = "", z2 = ""; w.forEach((t) => { if (c.measureText(z1 + t).width < W * 0.95 && !z2) z1 += t + " "; else z2 += t + " "; }); text(c, z1, 14, H * 0.52, 22, "#EEF2F7", { gewicht: 500 }); text(c, z2, 14, H * 0.8, 22, "#EEF2F7", { gewicht: 500, max: W - 28 }); }, { grund: "rgba(12,17,24,0.92)", rand: "rgba(233,201,121,0.5)", px: 110 });
      s.rotation.x = -Math.PI / 3.2; s.position.set(6.1, 0.55, 5.6); add(s, "rk.ziel"); }
    lab(G, "Soll · 6 Ränge", 6.1, 4.3, 3.6, { cls: "t", lod: 2, k: "rk.ziel" });
    // Vergleich Σ
    { const g = new (T().Group)(), p = P("rk.vergleich");
      const sockel = kasten(1.6, 0.6, 1.6, "#2A3340"); sockel.position.set(p.x, 0.3, p.z); g.add(sockel);
      const ring = new (T().Mesh)(new (T().TorusGeometry)(1.1, 0.13, 10, 40), mat("zw-gold", { leucht: ZS.farbe("zw-gold"), leuchtStaerke: 1.2, metall: 0.6 })); ring.position.set(p.x, 2, p.z); g.add(ring);
      const s = tafel(1.9, 1.9, (c, W, H) => { c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 2, 0, Math.PI * 2); c.fillStyle = "rgba(12,17,24,0.95)"; c.fill(); text(c, "Σ", W / 2, H * 0.36, 80, "#E9C979", { align: "center", gewicht: 800 }); text(c, "Soll − Ist", W / 2, H * 0.66, 26, "#FF6B60", { align: "center", gewicht: 800 }); }, { grund: false, px: 96 });
      s.position.set(p.x, 2, p.z + 0.05); g.add(s); add(g, "rk.vergleich");
      lab(G, "Vergleich", p.x, 3.6, p.z, { cls: "t", lod: 2, k: "rk.vergleich" });
      if (K) lab(G, `− ${zahl(K.luecke)} Std.`, p.x, 3.0, p.z + 0.4, { cls: "rot", lod: 3, k: "rk.vergleich" });
    }
    // Hebel
    { const g = new (T().Group)(), p = P("rk.hebel");
      const sockel = kasten(1.4, 0.5, 1.0, "#2A3340"); sockel.position.set(p.x, 0.25, p.z); g.add(sockel);
      const stange = kasten(0.12, 2.0, 0.12, "zw-gold", { leucht: ZS.farbe("zw-gold"), metall: 0.6 }); stange.geometry.translate(0, 1, 0); stange.position.set(p.x, 0.5, p.z); stange.rotation.z = -0.45; g.add(stange);
      const knopf = ZS.kugel(0, 0, 0, 0.22, "z-eng"); knopf.position.set(p.x + Math.sin(0.45) * 2, 0.5 + Math.cos(0.45) * 2, p.z); g.add(knopf);
      add(g, "rk.hebel"); lab(G, "Hebel", p.x, 3.4, p.z, { cls: "t", lod: 2, k: "rk.hebel" });
      if (!ruhig()) ZS.tick((dt, tt) => { stange.rotation.z = -0.45 + 0.12 * Math.sin(tt * 0.8); knopf.position.set(p.x + Math.sin(-stange.rotation.z) * 2, 0.5 + Math.cos(stange.rotation.z) * 2, p.z); });
    }
    // Soll → Vergleich → Hebel (goldene Röhren) ; Hebel → Ausnahmen
    { const z = 3.6; add(rohr([V(10.4, 1.0, z + 1.4), V(12.4, 1.6, z + 1.4), V(13.6, 2.0, z + 0.5)], 0.06, "zw-gold"), "rk.ziel");
      add(rohr([V(15.7, 2.0, z), V(17.0, 1.6, z + 0.4), V(18.0, 0.9, z + 0.6)], 0.06, "zw-gold"), "rk.hebel");
      const k = new (T().CatmullRomCurve3)([V(19.3, 0.6, 4.2), V(20.8, 0.9, 4.8), V(22.2, 1.2, 5.0)]); add(rohr(k.getPoints(10), 0.05, "zw-gold", { deckkraft: 0.8 }), "rk.hebel"); }
    // Beobachter (Fernrohr, durchsichtig = geschätzt ; Weg blau gestrichelt)
    { const g = new (T().Group)(), p = P("rk.beobachter");
      [-0.4, 0.4].forEach((dx) => { const bein = kasten(0.07, 1.3, 0.07, "#8A94A3"); bein.position.set(p.x + dx, 0.6, p.z); bein.rotation.z = dx * 0.5; g.add(bein); });
      const rohrM = new (T().Mesh)(new (T().CylinderGeometry)(0.22, 0.34, 2.0, 16), mat("z-blau", { leucht: ZS.farbe("z-blau"), leuchtStaerke: 0.6, deckkraft: 0.35 })); rohrM.position.set(p.x + 0.3, 1.6, p.z - 0.2); rohrM.rotation.z = -1.1; rohrM.rotation.x = -0.3; g.add(rohrM);
      add(g, "rk.beobachter"); lab(G, "Beobachter", p.x, 3.0, p.z, { cls: "blau", lod: 2, k: "rk.beobachter" });
      add(strich([V(p.x + 1, 1.6, p.z - 0.4), V(8, 1.4, 7.4), V(13.4, 1.6, 4.6)], "z-blau", { gestrichelt: true }), "rk.beobachter");
      const g4 = P("g4"); if (g4) add(ZS.bogen(V(p.x + 1, 2.2, p.z), V(g4.x, 3, g4.z), { farbe: "z-blau", gestrichelt: true, hoehe: 6, deckkraft: 0.55 }), "rk.beobachter");
    }
    // Vorsteuerung (Vorsignal)
    { const g = new (T().Group)(), p = P("rk.vorsteuerung");
      g.add(ZS.mast(p.x, p.z, 2.8, "#C9D2DE"));
      const arm = kasten(1.2, 0.22, 0.08, "z-zb", { leucht: ZS.farbe("z-zb"), leuchtStaerke: 0.8 }); arm.position.set(p.x + 0.55, 2.5, p.z); arm.rotation.z = 0.5; g.add(arm);
      const lamp = ZS.kugel(p.x, 2.95, p.z, 0.2, "z-zb"); g.add(lamp);
      add(g, "rk.vorsteuerung"); lab(G, "Vorsteuerung", p.x, 3.8, p.z, { cls: "blau", lod: 2, k: "rk.vorsteuerung" });
      add(strich([V(p.x + 0.2, 1.2, p.z - 0.3), V(14, 1.2, 7.6), V(18.4, 0.8, 4.9)], "z-blau", { gestrichelt: true }), "rk.vorsteuerung");
      if (!ruhig()) ZS.tick((dt, tt) => { lamp.material.emissiveIntensity = Math.sin(tt * 3) > 0 ? 2.2 : 0.4; });
    }
    // Störgröße
    { const g = new (T().Group)(), p = P("rk.stoerung");
      const ico = new (T().LineSegments)(new (T().EdgesGeometry)(new (T().IcosahedronGeometry)(0.55, 0)), ZS.linienMat(ZS.farbe("z-blau"), { gestrichelt: true, strich: 0.15, luecke: 0.1 })); ico.computeLineDistances(); ico.position.set(p.x, 1.6, p.z); g.add(ico);
      const kern_ = ZS.kugel(p.x, 1.6, p.z, 0.2, "z-blau"); g.add(kern_);
      add(g, "rk.stoerung"); lab(G, "Störung", p.x, 2.8, p.z, { cls: "blau", lod: 2, k: "rk.stoerung" });
      add(strich([V(p.x, 2.1, p.z - 0.3), V(p.x + 0.4, 2.3, 6.4), V(14.8, 2.4, 4.4)], "z-blau", { gestrichelt: true }), "rk.stoerung");
      add(ZS.bogen(V(p.x, 2.2, p.z), V(WOLKE.x - 6, WOLKE.y - 2, WOLKE.z), { farbe: "z-blau", gestrichelt: true, hoehe: 3, deckkraft: 0.35 }), "rk.stoerung");
      if (!ruhig()) ZS.tick((dt, tt) => { ico.rotation.y = tt * 0.6; });
    }
    // Alarm (rot, direkt zur Geschäftsführung)
    { const g = new (T().Group)(), p = P("rk.alarm");
      g.add(ZS.mast(p.x, p.z, 2.2, "#C9D2DE"));
      const glocke = new (T().Mesh)(new (T().ConeGeometry)(0.42, 0.6, 16, 1, true), mat("z-eng", { leucht: ZS.farbe("z-eng"), leuchtStaerke: 1.4, metall: 0.4 })); glocke.material.side = T().DoubleSide; glocke.position.set(p.x, 2.35, p.z); g.add(glocke);
      add(g, "rk.alarm"); lab(G, "Alarm → GF", p.x, 3.3, p.z, { cls: "rot", lod: 2, k: "rk.alarm" });
      const ch = P("prof.chefin");
      if (ch) { const linie = ZS.bogen(V(p.x, 2.6, p.z), V(ch.x, (ch.y || 0) + 2.5, ch.z), { farbe: "z-eng", hoehe: 4, deckkraft: 0.95 }); add(linie, "rk.alarm"); add(ZS.lichter(linie.userData.kurve, { anzahl: 4, farbe: "z-eng", tempo: 0.12, groesse: 0.13, hebung: 0 }), "rk.alarm"); }
      if (!ruhig()) ZS.tick((dt, tt) => { glocke.rotation.z = 0.25 * Math.sin(tt * 5); });
    }
    // Fünfte Schleife : langsamer Ring um die ganze Stadt
    { const x0 = -9.5, x1 = 109.5, z0 = -9.5, z1 = 74.5, r = 6, pts = [];
      const ecke = (cx, cz, a0) => { for (let i = 0; i <= 8; i += 1) { const a = a0 + (i / 8) * Math.PI / 2; pts.push(V(cx + Math.cos(a) * r, 0.25, cz + Math.sin(a) * r)); } };
      ecke(x1 - r, z0 + r, -Math.PI / 2); ecke(x1 - r, z1 - r, 0); ecke(x0 + r, z1 - r, Math.PI / 2); ecke(x0 + r, z0 + r, Math.PI); pts.push(pts[0].clone());
      const kurve = ZS.polylinie(pts);
      add(strich(pts, "zw-gold", { deckkraft: 0.45 }), "rk.lernen");
      add(ZS.lichter(kurve, { anzahl: 22, farbe: "zw-gold", tempo: 0.004, groesse: 0.22, hebung: 0.1 }), "rk.lernen");
      lab(G, "Fünfte Schleife · lernt jeden Monat", -9.5, 1.2, 32, { cls: "klein", lod: 3, k: "rk.lernen" });
    }

    // ===== 3 · Organ-Pavillons + 184 Assistenten =====
    const GEO = {
      SIN: new (T().ConeGeometry)(0.2, 0.62, 10), VOR: new (T().CylinderGeometry)(0.16, 0.22, 0.6, 12), VSL: new (T().BoxGeometry)(0.42, 0.5, 0.06),
      SIM: new (T().BoxGeometry)(0.44, 0.36, 0.44), HAN: new (T().BoxGeometry)(0.36, 0.42, 0.16), GED: new (T().BoxGeometry)(0.46, 0.14, 0.34),
      STI: new (T().SphereGeometry)(0.22, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), REG: new (T().OctahedronGeometry)(0.26, 0), STO: new (T().TetrahedronGeometry)(0.3, 0),
    };
    const MATC = {};
    const asMat = (o, s) => { const k = o + s; if (MATC[k]) return MATC[k]; const O = ORGAN[o];
      const c = s === "aus" ? ZS.FARBE["z-nm"] : s === "teil" ? ZS.farbe(O.farbe).clone().lerp(ZS.FARBE["z-zb"], 0.35) : ZS.farbe(O.farbe);
      MATC[k] = ZS.mat(c, { leucht: c, leuchtStaerke: s === "ja" ? 1.1 : s === "teil" ? 0.55 : 0.15, metall: o === "HAN" ? 0.6 : 0.2, rau: 0.4, deckkraft: o === "VOR" ? 0.45 : undefined }); return MATC[k]; };
    const LOHNMAT = ZS.mat(ZS.FARBE["z-nm"], { rau: 0.9 });
    AS.forEach((a) => {
      const o = organOf(a), p = P("as." + a.id); if (!p) return;
      const geo = GEO[o]; let m;
      if (asIso(a)) { m = new (T().LineSegments)(new (T().EdgesGeometry)(geo), ZS.linienMat(ZS.farbe(ORGAN[o].farbe).clone().lerp(ZS.FARBE["z-nm"], 0.5), { gestrichelt: true, strich: 0.08, luecke: 0.06 })); m.computeLineDistances(); }
      else m = new (T().Mesh)(geo, lohnAs(a) ? LOHNMAT : asMat(o, a.s));
      const hy = o === "GED" ? 0.3 : o === "STI" ? 0.28 : o === "STO" ? 0 : 0.42;
      m.position.set(p.x, p.y + hy, p.z); if (o === "STI") m.rotation.x = Math.PI;
      if (o === "GED") m.rotation.y = (a.id.length % 3) * 0.2;
      add(m, "as." + a.id, lohnAs(a) ? { lohn: true } : undefined);
      if (o === "SIN" && a.s === "ja" && !asIso(a)) { const sp = ZS.kugel(p.x, p.y + 0.82, p.z, 0.07, "z-blau"); add(sp, "as." + a.id); }
    });
    Object.entries(PAV).forEach(([o, Pv]) => {
      const O = ORGAN[o], l = NACH_ORGAN[o], g = new (T().Group)();
      const platte = new (T().Mesh)(new (T().BoxGeometry)(Pv.w, 0.14, Pv.d), mat("#18202B", { rau: 0.8 })); platte.position.set(Pv.x0 + Pv.w / 2, 0.07, Pv.z0 + Pv.d / 2); g.add(platte);
      const c = ZS.farbe(O.farbe), x0 = Pv.x0, x1 = Pv.x0 + Pv.w, z0 = Pv.z0, z1 = Pv.z0 + Pv.d;
      g.add(strich([V(x0, 0.16, z0), V(x1, 0.16, z0), V(x1, 0.16, z1), V(x0, 0.16, z1), V(x0, 0.16, z0)], O.farbe, { deckkraft: 0.85 }));
      [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].forEach(([x, z]) => { const s = kasten(0.1, 1.0, 0.1, O.farbe, { leucht: c, leuchtStaerke: 1.2 }); s.position.set(x, 0.5, z); g.add(s); });
      // Schautafel : alle Namen (schräg, nach Süden)
      const tz = Pv.vorne ? z1 - 0.3 : z0 + 0.5, th = 1.5, cols = Math.ceil(l.length / 6);
      const sch = tafel(Pv.w - 0.3, th, (cc, W, H) => {
        text(cc, `${O.name.toUpperCase()} · ${l.length} Assistenten · ${O.form}`, 10, H * 0.08, passend(cc, `${O.name.toUpperCase()} · ${l.length} Assistenten · ${O.form}`, W - 20, 30, 800), O.farbe, { gewicht: 800 });
        const rows = Math.ceil(l.length / cols), cw = (W - 20) / cols, rh = (H * 0.82) / rows;
        l.forEach((a, i) => { const ci = Math.floor(i / rows), ri = i % rows; const f = lohnAs(a) || a.s === "aus" ? "#8A94A3" : asIso(a) ? "#8A94A3" : a.s === "teil" ? "#FFCF8A" : "#EEF2F7";
          text(cc, `${a.id} ${a.n}${asIso(a) ? " ┄" : ""}`, 10 + ci * cw, H * 0.2 + rh * (ri + 0.5), Math.min(22, rh * 0.8), f, { gewicht: 600, max: cw - 8 }); });
      }, { grund: "rgba(12,17,24,0.93)", rand: O.farbe, px: 150 });
      sch.rotation.x = Pv.vorne ? -Math.PI / 3 : -Math.PI / 2.8; sch.position.set(Pv.x0 + Pv.w / 2, 0.5, tz); g.add(sch);
      add(g, O.id);
      lab(G, `${O.name} · ${l.length}`, Pv.x0 + Pv.w / 2, 1.9, Pv.z0 + Pv.d / 2, { cls: "t", lod: 2, k: O.id });
    });
    // Hände : goldene Hand nur wo der Code selbst handelt (Autopilot T14) ; gestrichelt wo nicht (J17 Verfügbarkeit fragen)
    { const t14 = P("as.T14"), j17 = P("as.J17"); if (t14) add(ZS.hand(t14.x, 0.9, t14.z, {}), "as.T14"); if (j17) add(ZS.hand(j17.x, 0.9, j17.z, { gestrichelt: true }), "as.J17"); }
    // Simulation : Glaskuppel über den gemeinsamen Simulatoren (Probebahnhof)
    { const Pv = PAV.SIM, kup = new (T().Mesh)(new (T().SphereGeometry)(2.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat("#BDEBFF", { deckkraft: 0.12, leucht: "#6FE3B5", leuchtStaerke: 0.2 })); kup.scale.set(1.5, 0.55, 0.6); kup.position.set(Pv.x0 + 2.6, 0.1, Pv.z0 + Pv.d / 2 + 0.3); kup.material.depthWrite = false; add(kup, "org.sim"); }
    // Turmhof-Schild

    // ===== 4 · Störungswolke =====
    { const g = new (T().Group)(), wm = mat("#5B6B82", { deckkraft: 0.55, leucht: "#2B3A52", leuchtStaerke: 0.6, rau: 1 }); wm.depthWrite = false;
      [[0, 0, 0, 2.8], [2.6, -0.3, 0.4, 2.2], [-2.6, -0.2, 0.2, 2.3], [4.8, -0.6, -0.2, 1.6], [-4.8, -0.6, 0, 1.6], [1.2, 1.2, -0.3, 2.0], [-1.4, 1.0, 0.2, 1.9], [0.4, -0.8, 1.2, 1.7]].forEach(([x, y, z, r]) => { const s = new (T().Mesh)(new (T().SphereGeometry)(r, 16, 12), wm); s.scale.y = 0.62; s.position.set(WOLKE.x + x, WOLKE.y + y, WOLKE.z + z); g.add(s); });
      add(g, "stoer"); lab(G, "Störungen", WOLKE.x, WOLKE.y + 2.8, WOLKE.z, { cls: "blau", lod: 1, k: "stoer" });
      const E = EREIG();
      E.forEach((e, i) => {
        const p = P("stoer." + e.id), kug = ZS.kugel(p.x, p.y, p.z, 0.32, e.alarm ? "z-eng" : "z-blau"); add(kug, "stoer." + e.id);
        const ziele = [...e.bed.map((b) => "bed." + b), ...e.glieder.map((n) => "g" + n), ...(e.bs ? ["bs.A"] : [])].map(P).filter(Boolean);
        ziele.forEach((q) => { const b = ZS.blitz(V(p.x, p.y - 0.3, p.z), V(q.x, (q.y || 0) + 1.6, q.z)); b.material.opacity = 0.55; b.material.userData.basis = 0.55; add(b, "stoer." + e.id); });
        if (e.alarm) { const ch = P("prof.chefin"); if (ch) add(ZS.bogen(V(p.x, p.y, p.z), V(ch.x, (ch.y || 0) + 2.5, ch.z), { farbe: "z-eng", hoehe: 2, deckkraft: 0.6, gestrichelt: false }), "stoer." + e.id); }
      });
      const ban = tafel(9.6, 3.4, (c, W, H) => { text(c, "STÖRUNGEN · blaue Blitze", 14, H * 0.07, 28, "#7CC0FF", { gewicht: 800 }); const half = Math.ceil(E.length / 2);
        E.forEach((e, i) => { const col = i < half ? 0 : 1, row = i < half ? i : i - half; text(c, `${e.alarm ? "⚠ " : "ϟ "}${e.t}`, 14 + col * W / 2, H * 0.2 + row * (H * 0.8 / half) + 12, 22, e.alarm ? "#FF6B60" : "#EEF2F7", { gewicht: 600, max: W / 2 - 24 }); }); }, { grund: "rgba(12,17,24,0.82)", rand: "rgba(124,192,255,0.6)", px: 110 });
      ban.position.set(WOLKE.x, WOLKE.y - 6.6, WOLKE.z - 1.6); add(ban, "stoer");
      NACH_ORGAN.STO.forEach((a) => { const p = P("as." + a.id); if (p) add(strich([V(p.x, p.y + 0.3, p.z), V(p.x, WOLKE.y - 1.2, p.z)], "z-blau", { deckkraft: 0.4 }), "as." + a.id); });
    }

    // ===== 5 · Abfahrtstafel der Ausnahmen (x 22..30.4) =====
    lab(G, "Ausnahmen", 26.2, 13.4, 4.5, { cls: "gross", lod: 1, k: "aus" });
    { const g = new (T().Group)(), z = 4.5, top = AUS_Y(0) + 1.3;
      [21.9, 30.6].forEach((x) => { const pf = kasten(0.22, top + 0.3, 0.22, "#3A4554", { metall: 0.4 }); pf.position.set(x, (top + 0.3) / 2, z - 0.1); g.add(pf); });
      const rueck = kasten(8.9, top - 0.3, 0.12, "#0E141C"); rueck.position.set(26.25, (top + 0.3) / 2 + 0.15, z - 0.12); g.add(rueck);
      const kopf = tafel(8.6, 0.9, (c, W, H) => { text(c, "AUSNAHMEN · Abfahrt nach Stunden in Gefahr", 12, H * 0.34, passend(c, "AUSNAHMEN · Abfahrt nach Stunden in Gefahr", W * 0.98, 36, 800), "#E9C979", { gewicht: 800 }); text(c, "Regel · Profil · Fälle (Übungswelt)                         Fahrkarten = Optionen (Katalogzeile)", 12, H * 0.76, 20, "#AEB8C6", { gewicht: 500, max: W - 20 }); }, { grund: "rgba(12,17,24,0.97)", px: 110 });
      kopf.position.set(26.25, AUS_Y(0) + 0.8, z); g.add(kopf); add(g, "aus");
      const pl = (() => { try { return A.profile(); } catch { return {}; } })();
      AUSNAHME.forEach((x, i) => {
        const d = ausnahmeDaten(i), y = AUS_Y(i);
        const offen = !d.faelle.startsWith("nicht"), n0 = offen && /^0 /.test(d.faelle);
        const row = tafel(5.0, 0.5, (c, W, H) => {
          c.fillStyle = i % 2 ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.0)"; c.fillRect(0, 0, W, H);
          text(c, String(i + 1).padStart(2, "0"), 10, H / 2, 24, "#E9C979", { gewicht: 800 });
          text(c, d.text, 52, H * 0.36, passend(c, d.text, W * 0.56, 24, 700), "#EEF2F7", { gewicht: 700 });
          text(c, d.prof.map((p) => pl[p] || p).join(", ") + (d.glied ? ` · Bahnhof ${d.glied}` : ""), 52, H * 0.78, 16, "#AEB8C6", { gewicht: 500, max: W * 0.58 });
          text(c, offen ? d.faelle.split(" (")[0] : "nicht gelesen", W - 10, H / 2, 20, offen && !n0 ? "#FFB547" : "#8A94A3", { align: "right", gewicht: 700 });
        }, { grund: "rgba(16,22,30,0.98)", px: 128 });
        row.position.set(24.65, y, z); add(row, "aus." + (i + 1));
        const tickets = [["Jetzt lösen", "Kompass", "Regel"], ...d.opt];
        tickets.slice(0, 3).forEach((o, k) => {
          const t = tafel(0.92, 0.42, (c, W, H) => { text(c, o[0], W / 2, H * 0.4, passend(c, o[0], W - 10, 22, 700), "#1E1708", { align: "center", gewicht: 700 }); text(c, o[2] && o[2] !== "Regel" ? o[2] : k === 0 ? "Kompass" : "ohne Zeile", W / 2, H * 0.78, 14, "#5A4A1E", { align: "center" }); }, { grund: o[2] || k === 0 ? "rgba(255,244,214,0.97)" : "rgba(200,200,200,0.55)", px: 128 });
          t.position.set(27.4 + k * 0.98 + 0.45, y, z + 0.02); t.rotation.y = -0.08; add(t, `aus.${i + 1}.${k + 1}`);
        });
      });
      // fliegende Karten zu den Profilen
      const profs = [...new Set(AUSNAHME.flatMap((x) => x[2]))];
      profs.forEach((p, i) => { const q = P("prof." + p); if (!q) return; const von = V(30.4, AUS_Y(Math.min(16, i * 2)) + 0.2, 4.7); add(ZS.karte(von, V(q.x, (q.y || 0) + 2.2, q.z), { start: i / profs.length, hoehe: 5 }), "aus." + (AUSNAHME.findIndex((x) => x[2].includes(p)) + 1)); });
    }
    // Regelschleife (Nachverfolgung)
    { const pts = SPOS.map(([x, z]) => V(x, 0.12, z)).concat([V(SPOS[0][0], 0.12, SPOS[0][1])]);
      const kreis = new (T().CatmullRomCurve3)(SPOS.map(([x, z]) => V(x, 0.12, z)), true, "catmullrom", 0.5);
      const gl = ZS.gleis(kreis.getPoints(60).map((p) => [p.x, p.z]), { farbe: "zw-gold" }); add(gl, "aus.schleife");
      add(ZS.zug(gl.userData.kurve, { farbe: "#C9D2DE", tempo: 0.03, zustand: "zb", wagen: 2 }), "aus.schleife");
      SCHLEIFE.forEach((x, i) => { const [px, pz] = SPOS[i]; const f = x[0] === "wirktnicht" || x[0] === "ohnehebel" ? "z-eng" : x[0] === "wirkt" || x[0] === "geschlossen" ? "z-ok" : "z-zb";
        const g = new (T().Group)(); const sk = kasten(0.7, 0.5, 0.7, "#2A3340"); sk.position.set(px, 0.25, pz); g.add(sk); const lp = ZS.kugel(px, 0.75, pz, 0.2, f); g.add(lp); add(g, "aus.s." + x[0]);
        lab(G, x[1].split(" — ")[0], px, 1.35, pz, { cls: "klein", lod: 4, k: "aus.s." + x[0] }); });
      void pts;
      lab(G, "Regelschleife", 26, 1.2, 11.5, { cls: "t", lod: 3, k: "aus.schleife" });
    }

    // ===== 6 · Rangierbahnhof des Katalogs (x 72..98) =====
    lab(G, (() => { try { const z = A.zaehler().katalog; return `Katalog · ${z.ist} Zeilen`; } catch { return "Katalog"; } })(), 86, 4.6, 0.6, { cls: "gross", lod: 1, k: "kat" });
    G.add(ZS.boden(71.4, 0.8, 28.2, 13.8, "#151D27"));
    { const kat = (() => { try { return A.katalog(); } catch { return null; } })();
      const box = new (T().BoxGeometry)(0.2, 0.19, 0.72), dm = new (T().Matrix4)(), col = new (T().Color)();
      DOMAENE.forEach((d, i) => {
        const z = KAT.z(i), n = kat ? kat.nachDomaene[d[0]] : d[2] + d[3] + d[4];
        const gl = ZS.gleis([[KAT.x0 - 0.4, z], [98.6, z]], { farbe: "#6C7A8C", breit: 1.0 }); add(gl, "kat.dom." + d[0]);
        const liste = []; for (let k = 0; k < d[2]; k += 1) liste.push("entscheidung"); for (let k = 0; k < d[3]; k += 1) liste.push("aktion"); for (let k = 0; k < d[4]; k += 1) liste.push("meldung");
        const im = new (T().InstancedMesh)(box, ZS.mat("#FFFFFF", { rau: 0.5, metall: 0.2, leucht: "#202020", leuchtStaerke: 0.4 }), liste.length);
        liste.forEach((art, k) => { const ci = Math.floor(k / 3), ti = k % 3; dm.makeTranslation(KAT.x0 + 0.15 + ci * 0.25, 0.22 + ti * 0.21, z); im.setMatrixAt(k, dm); col.set(ART[art].f); im.setColorAt(k, col); });
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.castShadow = true;
        add(im, "kat.dom." + d[0]);
        const sch = tafel(2.6, 0.9, (c, W, H) => { text(c, d[1], 10, H * 0.34, passend(c, d[1], W - 20, 34, 800), "#EEF2F7", { gewicht: 800 }); text(c, `${n} Zeilen`, 10, H * 0.76, 24, "#E9C979", { gewicht: 700 }); }, { grund: "rgba(12,17,24,0.9)", px: 96 });
        sch.rotation.x = -Math.PI / 2; sch.position.set(KAT.x0 - 1.85 + 0.3, 0.03, z); sch.position.x = 77.4; add(sch, "kat.dom." + d[0]);
      });
      Object.entries(ART).forEach(([a, x]) => { const p = P("kat.art." + a), n = kat ? kat.nachArt[a] : null;
        const w = kasten(0.5, 0.4, 0.9, x.f, { leucht: ZS.farbe(x.f), leuchtStaerke: 0.5 }); w.position.set(p.x - 1.6, 0.25, p.z + 0.2); add(w, "kat.art." + a);
        lab(G, `${n ?? "nicht gelesen"} ${x.t}`, p.x, 1.1, p.z, { cls: "zahl", lod: 3, k: "kat.art." + a }); });
      add(new (T().Group)(), "kat");
    }
    // 11 Weichenhebel = Verteilregeln
    { const fr = kasten(2.2, 0.4, 12.4, "#222B36", { metall: 0.4 }); fr.position.set(73.6, 0.2, 7.3); add(fr, "kat");
      (kz().verteilung || []).forEach((t, i) => {
        const p = P("kat.regel." + (i + 1)), g = new (T().Group)();
        const st_ = kasten(0.1, 1.2, 0.1, "#C9D2DE", { metall: 0.5 }); st_.geometry.translate(0, 0.6, 0); st_.position.set(p.x, 0.4, p.z); st_.rotation.z = i % 2 ? 0.35 : -0.35; g.add(st_);
        const kn = ZS.kugel(p.x + Math.sin(-st_.rotation.z) * 1.2, 0.4 + Math.cos(st_.rotation.z) * 1.2, p.z, 0.15, i === 2 ? "z-nm" : "zw-gold"); g.add(kn);
        const nr = tafel(0.5, 0.5, (c, W, H) => text(c, String(i + 1), W / 2, H / 2, 40, "#1E1708", { align: "center", gewicht: 800 }), { grund: "rgba(243,220,154,0.95)", px: 96 }); nr.rotation.x = -Math.PI / 2; nr.position.set(p.x - 0.75, 0.42, p.z); g.add(nr);
        add(g, "kat.regel." + (i + 1));
      });
      const sch = tafel(5.2, 3.0, (c, W, H) => { text(c, "11 VERTEILREGELN · Weichen des Katalogs", 12, H * 0.06, 24, "#E9C979", { gewicht: 800 });
        (kz().verteilung || []).forEach((t, i) => text(c, `${i + 1}  ${t}`, 12, H * 0.15 + i * (H * 0.84 / 11) + 8, 17, i === 2 ? "#AEB8C6" : "#EEF2F7", { gewicht: 600, max: W - 20 })); }, { grund: "rgba(12,17,24,0.93)", rand: "rgba(233,201,121,0.5)", px: 128 });
      sch.rotation.x = -Math.PI / 3; sch.position.set(73.4, 0.9, 15.3); add(sch, "kat");
      lab(G, "Verteilregeln · 11", 73.6, 2.4, 7.3, { cls: "t", lod: 2, k: "kat" });
    }
    // Rad der Selbstständigkeit 1–5
    { AUTO.forEach((x) => {
        const g = new (T().Group)(), a0 = Math.PI - (x.n / 5) * Math.PI, a1 = Math.PI - ((x.n - 1) / 5) * Math.PI;
        const geo = new (T().RingGeometry)(DIAL.r * 0.55, DIAL.r, 16, 1, a0 + 0.02, (a1 - a0) - 0.04);
        const f = x.n === 1 ? "z-nm" : x.n === 2 ? "#7CC0FF" : x.n === 3 ? "z-zb" : x.n === 4 ? "#F3DC9A" : "z-nm";
        if (x.st === "teil") { const l = new (T().LineSegments)(new (T().EdgesGeometry)(geo), ZS.linienMat(ZS.farbe(f), { gestrichelt: true, strich: 0.15, luecke: 0.1 })); l.computeLineDistances(); g.add(l); const sl = new (T().Mesh)(new (T().RingGeometry)(DIAL.r * 0.55, DIAL.r, 4, 1, a0 + 0.02, 0.12), mat(f, { leucht: ZS.farbe(f) })); g.add(sl); }
        else g.add(new (T().Mesh)(geo, mat(f, { leucht: ZS.farbe(f), leuchtStaerke: 0.8, deckkraft: 0.95 })));
        const p = dialPunkt(x.n, DIAL.r * 0.77);
        const nr = tafel(0.9, 0.62, (c, W, H) => { text(c, String(x.n), W / 2, H * 0.32, 36, "#0C1118", { align: "center", gewicht: 800 }); text(c, x.t, W / 2, H * 0.78, passend(c, x.t, W - 8, 18, 700), "#0C1118", { align: "center", gewicht: 700 }); }, { grund: false, px: 128 });
        nr.position.set(p.x - DIAL.x, p.y - DIAL.y, 0.02); g.add(nr);
        g.position.set(DIAL.x, DIAL.y, DIAL.z); add(g, "auto." + x.n);
      });
      const sk = kasten(DIAL.r * 2.3, 0.5, 0.6, "#222B36"); sk.position.set(DIAL.x, 0.25, DIAL.z - 0.1); add(sk, "auto.2");
      // Schlösser : Lohn ≤ 1, geschützt ≤ 2, Geld ≤ 3
      [[1, "Lohn ≤ 1"], [2, "geschützt ≤ 2"], [3, "Geld ≤ 3"]].forEach(([n, t]) => { const p = dialPunkt(n, DIAL.r + 0.45); add(schloss(p.x, p.y, p.z + 0.1, 1), "auto." + n); const q = dialPunkt(n, DIAL.r + 0.45); const pl = tafel(1.5, 0.32, (c, W, H) => text(c, t, W / 2, H / 2, passend(c, t, W - 8, 30, 700), n === 1 ? "#AEB8C6" : "#EEF2F7", { align: "center", gewicht: 700 }), { grund: "rgba(12,17,24,0.85)", px: 110 }); pl.position.set(q.x + (n === 1 ? -1.0 : n === 2 ? -0.9 : 0.95), q.y - 0.05, q.z + 0.12); add(pl, "auto." + n); });
      { const p = dialPunkt(4, DIAL.r + 0.6); add(ZS.hand(p.x - 0.1, p.y - 0.2, p.z + 0.1, {}), "auto.4"); const q = dialPunkt(3, DIAL.r * 0.3); const ja = tafel(0.5, 0.3, (c, W, H) => text(c, "Ja", W / 2, H / 2, 30, "#0C1118", { align: "center", gewicht: 800 }), { grund: "rgba(61,220,151,0.95)", px: 96 }); ja.position.set(q.x, q.y + 0.2, q.z + 0.03); add(ja, "auto.3"); }
      const nadel = kasten(0.08, DIAL.r * 0.9, 0.04, "#EEF2F7", { leucht: "#EEF2F7" }); nadel.geometry.translate(0, DIAL.r * 0.45, 0); nadel.position.set(DIAL.x, DIAL.y, DIAL.z + 0.05); add(nadel, "auto.2");
      if (!ruhig()) ZS.tick((dt, tt) => { nadel.rotation.z = Math.PI / 2 - (0.5 + 1.5 + Math.sin(tt * 0.35) * 1.5) / 5 * Math.PI; });
      else nadel.rotation.z = Math.PI / 2 - 1.5 / 5 * Math.PI;
      lab(G, "Selbstständigkeit 1–5", DIAL.x + 4.6, 1.6, DIAL.z + 0.4, { cls: "t", lod: 2, k: "auto.3" });
      // Verlauf : Messstreifen
      const p = P("auto.verlauf"), vg = new (T().Group)();
      [[0, 10, "z-zb"], [1, 30, "zw-gold"]].forEach(([i, n, f]) => { const s = kasten(0.7, n / 12, 0.5, f, { leucht: ZS.farbe(f), leuchtStaerke: 0.5 }); s.position.set(p.x - 0.6 + i * 1.3, n / 24 + 0.05, p.z); vg.add(s); });
      const vt = tafel(3.4, 1.2, (c, W, H) => { text(c, "Verlauf (28 Tage)", 10, H * 0.18, 24, "#E9C979", { gewicht: 800 }); text(c, "Stufe 3: ≥ 10 Ausführungen, ≤ 10 % korrigiert", 10, H * 0.52, 18, "#EEF2F7", { max: W - 16 }); text(c, "Stufe 4: ≥ 30, ≤ 5 %, kein Fehler", 10, H * 0.82, 18, "#EEF2F7", { max: W - 16 }); }, { grund: "rgba(12,17,24,0.92)", px: 110 });
      vt.rotation.x = -Math.PI / 3.2; vt.position.set(p.x + 0.4, 0.5, p.z + 1.0); vg.add(vt); add(vg, "auto.verlauf");
    }
    bauenB(ctx, add);
  }


  // ============================================================
  //  V9 · Agent B (15.12.) — Kap. 1, 2, 5, 7, 14, Anhang + §F für Turm, Ring, Pavillons, Hände.
  //  Kap. 8 (Vorbilder) ist bewusst NICHT dargestellt (Entscheidung REPRISE) : keine Marke, kein Logo.
  //  Alles hier liest den Adapter (kette, glied, katalog, stadt().konzept) ; gerechnet wird nichts.
  // ============================================================
  // Die Zeilen des Katalogs, an denen die Hände hängen (vollHandeln.js#AUFTRAG_ZEILEN + J12 Dauerauftrag), Wortlaut aus
  // docs/ZWILLING-1213/KATALOG-1213.json (= Seed von 20261213030000_zwilling_katalog_verteilung.sql). Der Adapter liefert
  // heute nur Zählungen und 16 Beispiele ; liefert er später A.katalogZeile(id), wird diese gelesen.
  const KAT_ZEILEN = [{"id":"9c0a071882","d":"terrain","m":"ma-einreichen","b":"MA-App › Einreichen","e":"Tankbeleg einreichen","a":"manuell","h":"mitarbeiter","art":"aktion","v":["mitarbeiter"],"eig":false},{"id":"9b376beb9c","d":"kommunikation","m":"assistent","b":"Josan-Assistent (Mitarbeiter)","e":"Antrag vorbereiten: Urlaub / Krankmeldung / Material — abgeschickt wird erst im Formular","a":"Satz des Mitarbeiters","h":"mitarbeiter","art":"aktion","v":["mitarbeiter"],"eig":false},{"id":"599fa6d9fc","d":"kommunikation","m":"assistent","b":"Josan-Assistent · Auftrag","e":"Ersatz suchen (Ersatz-Kette öffnen)","a":"Satz „such Ersatz …“","h":"Einsatzleitung","art":"aktion","v":["einsatzleiter"],"eig":false},{"id":"756b7f7980","d":"kommunikation","m":"assistent","b":"Josan-Assistent · Auftrag","e":"Wache notieren („sag mir, wenn …“)","a":"Satz „sag mir wenn …“","h":"fragendes Profil","art":"aktion","v":["teamleiter"],"eig":false},{"id":"8636d4653c","d":"kommunikation","m":"assistent","b":"Josan-Assistent · Auftrag","e":"Erinnern / Nachricht senden","a":"Satz „erinnere …“ / „schick …“ + Ja","h":"fragendes Profil","art":"aktion","v":["teamleiter"],"eig":false},{"id":"5cea2bb215","d":"kommunikation","m":"assistent","b":"Josan-Assistent · Auftrag","e":"Nach der Verfügbarkeit fragen — „Ja, fragen“","a":"Satz „frage … ob“ + Ja","h":"Einsatzleitung (Antwort an dispo:einsatzleiter)","art":"aktion","v":["einsatzleiter"],"eig":false},{"id":"eeff4c629a","d":"leistung","m":"ln","b":"LN · Vorbereiten (LNW)","e":"Vorbereitung anlegen","a":"Periode ohne Vorbereitung","h":"master, chefin, lnb (Schreibrecht «ln»)","art":"aktion","v":["lnb"],"eig":false},{"id":"0b90588354","d":"geld","m":"lohn","b":"Lohn › Lohn-Monat › Prüfassistent","e":"Prüfassistent: schwere Punkte offen / abschlussbereit","a":"laufend, je Monat","h":"lohn (Zuständig je Punkt genannt)","art":"meldung","v":["lohn"],"eig":false},{"id":"7b889101aa","d":"kommunikation","m":"assistent","b":"Josan-Assistent · Auftrag","e":"Im Plan schreiben (Person in freie Zeile der Schicht)","a":"Satz „plane …“ + Ja","h":"Profile mit Schreibrecht „plan“ (master, chefin, einsatzleiter)","art":"aktion","v":["master","einsatzleiter"],"eig":false},{"id":"b1feaac1e1","d":"kommunikation","m":"assistent","b":"Josan-Assistent · Auftrag","e":"Unterkunft entscheiden (vorbereiten)","a":"Satz zur Unterkunft + Ja","h":"Profile mit Zugriff Unterkunft","art":"aktion","v":["unterkunft"],"eig":false},{"id":"95d0a1f080","d":"kommunikation","m":"assistent","b":"Josan-Assistent · Frage","e":"Auftrag: „Ja, ausführen“ / „Nein“","a":"Satz an Josan","h":"fragendes Profil","art":"entscheidung","v":["teamleiter"],"eig":false},{"id":"e73f5c47b3","d":"leistung","m":"projekte","b":"Projekte & Nachträge","e":"Neues Projekt anlegen (auch aus Plan-Nummern ohne Projekt übernehmen)","a":"manuell / Nummer im Plan ohne Projekt","h":"Recht «projekte» (master, chefin, statistiker, projektmanager)","art":"aktion","v":["projektmanager"],"eig":false},{"id":"9963932999","d":"ablaeufe","m":"koordination","b":"Team-Koordination / GF-Cockpit › Aufgaben","e":"Aufgabe zuweisen (Abteilung, Titel, Priorität, Frist)","a":"manuell","h":"teamleiter, chefin, master (Auftraggeber)","art":"entscheidung","v":["master","teamleiter"],"eig":true},{"id":"0cbe5a38d1","d":"ressourcen","m":"fuhrpark","b":"Fuhrpark · Zuordnung","e":"Fahrzeug einem Mitarbeiter zuordnen / entziehen (sofort)","a":"manuell","h":"master, chefin, fuhrpark (Schreibrecht „Fuhrpark“)","art":"entscheidung","v":["fuhrpark","material","qm"],"eig":false},{"id":"bdca9bbecc","d":"ressourcen","m":"fahrgemeinschaft","b":"Fahrgemeinschaft · Nicht optimiert","e":"Fahrt anlegen aus erkanntem Vorschlag","a":"erkannte, nicht genutzte Mitfahr-Möglichkeit","h":"master, chefin, einsatzleiter, fuhrpark, fahrgemeinschaft (Schreibrecht „Fahrgemeinschaften“)","art":"entscheidung","v":["fahrgemeinschaft"],"eig":false},{"id":"eb9e8e1432","d":"kommunikation","m":"assistent","b":"Josan-Assistent · Heute","e":"Vom Server vorbereitet — „Ja, vorbereiten“ / „Nein“","a":"fälliger Dauerauftrag","h":"Besitzer des Dauerauftrags","art":"entscheidung","v":["teamleiter"],"eig":false}];
  const AUFTRAG = {   // vollHandeln.js:75 AUFTRAG_ZEILEN (Zeile → Aufträge) ; kurz = Etikett an der Hand
    "9c0a071882": [["tankbeleg-hochladen"], "Tankbeleg"], "9b376beb9c": [["urlaub-beantragen", "krank-melden", "material-anfragen"], "Antrag"],
    "599fa6d9fc": [["ersatz-suchen"], "Ersatz"], "756b7f7980": [["veille-setzen"], "Wache"], "8636d4653c": [["erinnern", "nachricht-senden"], "Erinnern"],
    "5cea2bb215": [["verfuegbarkeit-fragen"], "Verfügbarkeit"], "eeff4c629a": [["ln-vorbereiten"], "LN vorbereiten"], "0b90588354": [["monat-pruefen"], "Lohn-Prüfung"],
    "7b889101aa": [["plan-schreiben"], "Plan schreiben"], "b1feaac1e1": [["unterkunft-buchen"], "Unterkunft"], "95d0a1f080": [["oeffnen"], "Ja / Nein"],
    "e73f5c47b3": [["nachtrag-anlegen"], "Projekt"], "9963932999": [["aufgabe-zuweisen"], "Aufgabe"], "0cbe5a38d1": [["fahrzeug-zuweisen"], "Fahrzeug"],
    "bdca9bbecc": [["fahrgemeinschaft-zusammenstellen"], "Fahrt"], "eb9e8e1432": [["Dauerauftrag (J12)"], "Dauerauftrag"],
  };
  const katZeile = (zid) => { try { const A = A_(); if (A && A.katalogZeile) { const z = A.katalogZeile(zid); if (z) return z; } } catch { /* */ } return KAT_ZEILEN.find((z) => z.id === zid) || null; };
  // Startstufe, wenn der Server nicht gelesen ist (vollHandeln.js#startStufe = zwilling_autonomie_stufe) ; nötig : STUFE_NOETIG (3 = ausführen nach Ja)
  const startStufe = (z) => (z.m === "lohn" ? 1 : z.art === "aktion" ? 2 : 1);
  const noetigStufe = (zid) => (zid === "eb9e8e1432" ? 4 : zid === "95d0a1f080" ? 1 : zid === "0b90588354" ? null : 3);
  const HAENDE = Object.keys(AUFTRAG).map((zid) => { const z = katZeile(zid) || { id: zid, m: "—", art: "aktion" }; return { zid, z, auf: AUFTRAG[zid][0], kurz: AUFTRAG[zid][1], start: startStufe(z), noetig: noetigStufe(zid), lohn: z.m === "lohn" }; });
  // Autopilot-Domänen (lib/autopilot/autopilot.js#AUTOPILOT_DOMAENEN) ; Lohn hat KEINE Domäne
  const AP = [
    ["netz", "Netz (Abläufe)", "E-0579 · Netz folgt dem Hauptschlüssel ; E-0590 Startverteilung: Stufe 3 für Erinnerungen, 2 sonst", "autopilot:netz (Hauptschlüssel zwilling:autopilot_1214)", "Netz"],
    ["plan", "Planung", "E-0580 · „Heute automatisch erledigt: n“ ; Tausch bleibt menschlich", "autopilot:plan_1214", "Plan"],
    ["terrain", "Terrain", "E-0581 · Eskalation an die Geschäftsführung", "autopilot:terrain_1214", "Terrain"],
    ["ln", "LN", "LN-Versand allein (LN5)", "autopilot:ln_1214", "LN"],
    ["geld", "Geld", "E-0589 · Lexoffice nie automatisch, auf keiner Stufe (rotes Schloss)", "autopilot:geld_1214", "Geld"],
    ["res", "Ressourcen", "E-0584 · FG-Analyse, nach 24 Std. Einspruch", "autopilot:res_1214", "Ress."],
    ["verw", "Verwaltung", "Dokument anfordern automatisch (VW2) ab Stufe 4", "autopilot:verw_1214", "Verw."],
    ["komm", "Kommunikation", "E-0586 · „was heute von allein lief“", "autopilot:komm_1214", "Komm."],
  ];
  const NETZ_SKALA = "Netz 0 Aus → Stufe 1 · Netz 1 Vorschlagen → Stufe 2 · Netz 2 Auto mit Einspruch → Stufe 4 · Netz 3 Auto → Stufe 4 · „Ja“ von Josan → Stufe 3 (E-0569, Migration 20261213140000)";
  const VERLAUF_REGEL = "28 Tage: Stufe 3 = ≥ 10 Ausführungen, ≤ 10 % korrigiert ; Stufe 4 = ≥ 30, ≤ 5 %, kein Fehler (zwilling_autonomie_verlauf · E-0572)";

  // Der Ring um den Turm : 6 Stationen + Beobachter auf dem Rückweg (Konzept Kap. 2)
  const RC = { x: 50, y: 20.4, z: 7, r: 10.5 };   // über der Krone : ein Heiligenschein, der die Fassaden frei lässt
  const RING = [
    ["soll", "Soll", -150], ["sigma", "Σ · Abweichung", -90], ["regler", "Regler", -30], ["stell", "Stellglieder", 30],
    ["unternehmen", "Unternehmen", 90], ["ist", "Ist", 150], ["beobachter", "Beobachter", 180],
  ];
  const ringPkt = (deg, r = RC.r, y = RC.y) => { const a = deg * Math.PI / 180; return V(RC.x + Math.cos(a) * r, y, RC.z + Math.sin(a) * r); };
  const RACK = { x: 68.9, z0: 1.0, dz: 0.92 };
  const handPos = (i) => V(RACK.x, 0.55, RACK.z0 + i * RACK.dz);
  let AP_Z = 14.6;
  const apPos = (i) => V(58.3 + i * 1.22, 0.55, AP_Z);

  // Inventar-Zitate (PRUEFUNG.md §7, Schicht kern) : id → [[E-…, kurz]]
  const INV = {
    "ring.soll": [["E-0003", "Soll je Bedingung (0 Std. blockiert oder Wert der Leitung bedingung:<k>)"], ["E-0004", "Soll je Profil (soll_h, budget_h)"], ["E-0005", "Soll-Kaskade Monat → Projekt/Woche → Profil/Tag → Schicht/Stunde"], ["E-0087", "gedeckelt: Soll eines Glieds ≤ Soll des vorigen"], ["E-0088", "Herkunft der Ablauf-Ziele"]],
    "rk.ziel": [["E-0006", "Soll-Gesten: Übernehmen · Abgeleiteten Wert nehmen · Ersetzen · enger stellen"], ["E-0007", "Soll-Bewertung: erreichbar · gehalten → enger (+2 Pkt) · nie erreicht (8 Wo.)"]],
    "ring.unternehmen": [["E-0011", "Strecke = das Unternehmen (die ganze Stadt)"]],
    "ring.sigma": [["E-0015", "Gewicht der Profile in der Gesamtschleife"], ["E-0018", "Summe aller Abweichungen in Std."], ["E-0019", "Drill · Warum? · Faden (Glied → Projekt → Profil → Aktion)"], ["E-0090", "Held-Satz „X liegt am weitesten unter seinem Soll“"]],
    "ring.ist": [["E-0021", "Ist gemessen, nie eingetippt"], ["E-0022", "Weg einer Schicht je Glied: ja · offen · nein · null"], ["E-0023", "Messzustände: gemessen · noch nicht erfasst · nicht gemessen · nicht gelesen · ohne Quelle"], ["E-0069", "Frische der Profilschleife (30 Min.)"], ["E-0071", "Neulesen: File alle 2 Min. · Echtzeit · Fristen 10 Min."]],
    "rk.hebel": [["E-0029", "ZIEL_HEBEL: ohne Hebel kein Ziel"], ["E-0030", "GLIED_VIEW: Hebel je Glied"], ["E-0031", "Querwirkung je Domäne"]],
    "stoer.krank": [["E-0038", "Krankmeldung (geschützt, nie Motiv, nie Name)"], ["E-0039", "Ausfall auf bestätigter Schicht → „noch unsicher“"]],
    "stoer.planaenderung": [["E-0041", "Planänderung nach „Plan senden“"]],
    "stoer.auftrag": [["E-0042", "Neuer Auftrag (bereits angenommen) → Bahnhof 1"]],
    "stoer.ln_abgelehnt": [["E-0046", "LN abgelehnt (Rücklauf) → Bahnhof 5"]],
    "stoer.sperrpause": [["E-0049", "Sperrpause-Änderung (Melden ; automatisch erkannt: gestrichelt)"]],
    "rk.vorsteuerung": [["E-0053", "Vorausblick: Abdeckung 4 Wochen · Ablauf gegen Plan · LV bis Ende · ungewöhnlich"], ["E-0054", "Prognose vom Fakt (< 5 Wochen: zu wenig Verlauf)"], ["E-0055", "Antizipation: was Autopiloten und Netz-Motor schon gestartet haben"], ["E-0074", "Vorwarnung Abfahrt 72 Std."]],
    "faehig.8": [["E-0057", "Optimierung: bester Ersatz + Fahrt + Bett + Fahrzeug (noch nicht programmiert)"]],
    "rk.beobachter": [["E-0062", "Pauschale 8 Std. je Fall „geschätzt“"], ["E-0066", "Tempo des Regelkreises / Totzeit"], ["E-0067", "Totzeit je Geschwindigkeit"]],
    "aus": [["E-0070", "Alter der Ausnahmen (warn ≥ 3 Tage)"], ["E-0146", "Kompass-Fakt / Fall"], ["E-0151", "ausnahmenDeckel ≤ Stunden der Woche"], ["E-0153", "2–3 echte Türen ; 1. = Jetzt lösen"], ["E-0156", "Wirkung einer Option (direkt / Bedingungen / quer)"], ["E-0157", "Autonomie-Meldung: Option gewählt = ausgeführt, sonst korrigiert"]],
    "regler.fristen": [["E-0072", "zwilling_frist: 5 Arten × 3 Portées"], ["E-0073", "Ziel-Fristen (entscheidung_2t, blockiert_2t, plan_bestaetigt …)"], ["E-0075", "Netz-Relance 1 · 2 · 3 · 5 WT"], ["E-0076", "Nachweis 30 T · Nachtrag 14 T · veraltet 24 Std."], ["E-0078", "Frist-Rejeu vor dem Speichern (28 T)"], ["E-0079", "Fristen aus Dokumenten: nicht regelbar, nur Vorlauf"], ["E-0080", "Konzept-Beispiele AU fehlt 3/7/14 T (gestrichelt)"], ["E-0595", "Reiter Fristen"]],
    "kachel.engpass": [["E-0091", "Knappe Ressource zuerst geschützt (noch nicht programmiert)"]],
    "zw.leitstand": [["E-0092", "Leitstand „Gesamter Regelkreis“"]],
    "kat": [["E-0539", "11 Felder je Zeile"], ["E-0540", "91 Zeilen „von der Inhaberin gewählt“"], ["E-0542", "77 Quell-Module"], ["E-0543", "Anker zwilling_anker"], ["E-0546", "zwilling_katalog_verlauf"], ["E-0558", "4 Verteilmechanismen nebeneinander"], ["E-0560", "Rückbau der alten Karten (Etappe 8, gestrichelt)"], ["E-0562", "Geschützter Fakt → nur seine Titulare"]],
    "kat.regel.2": [["E-0548", "Verteilungsregel 2: anderswo betroffen"]], "kat.regel.6": [["E-0552", "Verteilungsregel 6: Administrator"]],
    "kat.regel.10": [["E-0556", "Verteilungsregel 10: Terrain"]], "kat.regel.11": [["E-0557", "Verteilungsregel 11: Vertretung"]],
    "auto.verlauf": [["E-0572", "Verlauf nötig (28 T)"], ["E-0569", "Netz 0–3 → eine Skala"]], "auto.4": [["E-0575", "Netz-Auto-Geste ohne Stufe 4 → „wartet auf Ja“"]],
    "auto.1": [["E-0588", "6 Garde-fous höchstens Stufe 1"]], "regler.autonomie": [["E-0576", "Selbstständigkeit global / je Bereich"], ["E-0598", "Reiter Selbstständigkeit"]],
    "hand": [["E-0591", "18 Josan-Aufträge, je an ihrer Katalogzeile"], ["E-0578", "Autopilot-Leser: alles läuft von allein, außer der Lohn"], ["E-0569", "Netz 0–3 → eine Skala"]],
    "regler.glieder": [["E-0594", "Reiter Glieder"], ["E-0608", "GLIED_PARAMETER (Stellschrauben je Glied)"], ["E-0609", "„wirkt auf“ (Pearson ≥ 0,5 auf ≥ 4 Wochen)"], ["E-0610", "Querwirkung gemessen"]],
    "regler.vergleich": [["E-0597", "Reiter Vergleich (A / B)"], ["E-0612", "Sorte: Personal fällt aus"], ["E-0617", "Sorte: Machbarkeit der Woche"], ["E-0619", "Sorte: Neue Baustelle"]],
    "regler.szenarien": [["E-0621", "Szenario speichern → Entwurf / Training"]], "regler.ziele": [["E-0604", "SollZiele"], ["E-0624", "Hebel-Rejeu (28 T)"], ["E-0625", "Durchspielen 4 Wochen, alt gegen neu"]],
    "zw.regler": [["E-0605", "Erweitert (5 Netz-Karten)"], ["E-0607", "Refus in Klartext"]],
    "org.sim": [["E-0033", "Eine Hand, die exakt das Simulierte ausführt (zum Teil)"], ["E-0626", "Knopf der bestehenden Geste nach der Simulation"], ["E-0628", "„Übernehmen“ = exakt das Simulierte (zum Teil)"], ["E-0648", "Simulatoren abseits (gestrichelt)"]],
    "zw.tuerme": [["E-0638", "~90 Bausteine / 184 Zeilen in 7 Organen"]],
    "anschl.2": [["E-0640", "Anschluss 2: alle Sinne schreiben ein"], ["E-0649", "Fakten außerhalb der Stunden der Kette"]], "anschl.5": [["E-0643", "Anschluss 5: eine Hand"]],
    "anschl.7": [["E-0646", "Zwei Welten noch sichtbar: Netz-Leitstand neben Zwilling-Leitstand"]], "org.sinne": [["E-0650", "Isolierte Assistenten in ihrem Modul"]],
    "ap.geld": [["E-0589", "Lexoffice nie automatisch"]], "ap.netz": [["E-0579", "Domäne netz"], ["E-0590", "Startverteilung Netz"]], "ap.plan": [["E-0580", "Domäne plan"]],
    "ap.terrain": [["E-0581", "Domäne terrain"]], "ap.res": [["E-0584", "Domäne res"]], "ap.komm": [["E-0586", "Domäne komm"]],
  };

  // ---------- Meta (Kapitel, Ebene, programmiert, öffnen) ----------
  const OEFFNEN = {   // §F : „Öffnen“ der Stationen
    "ring.soll": ["Zwilling-Steuerung › Ziele", "/zwilling_regler"], "ring.sigma": ["Lage › Leitstand", "/lage"], "ring.regler": ["Zwilling-Steuerung", "/zwilling_regler"],
    "ring.stell": ["Zwilling-Steuerung › Selbstständigkeit", "/zwilling_regler"], "ring.ist": ["Zwilling-Steuerung › Glieder (die Kette)", "/zwilling_regler"],
    "ring.unternehmen": ["Lage › Leitstand", "/lage"], "ring.beobachter": ["Lage › Leitstand", "/lage"], "ring": ["Lage › Leitstand", "/lage"], "zw.tuerme": ["Lage › Leitstand", "/lage"],
  };
  function gestrichelt(id) {
    if (/^faehig\.(\d+)$/.test(id)) { const f = (kz().faehigkeiten || [])[+id.split(".")[1] - 1]; return !!f && f[1] === "nein"; }
    if (id === "kachel.selbst" || id === "auto.5") return true;
    if (id.startsWith("as.")) { const a = AS.find((x) => "as." + x.id === id); return !!a && asIso(a); }
    return false;
  }
  function meta(id) {
    const m = { kapitel: [], ebene: null };
    const K = (...k) => { m.kapitel = k; };
    if (id === "zw.tuerme") { K(1, 2, 5, 7); m.ebene = "kette"; }
    else if (/^zw\.(kompass|netz)$/.test(id) || id === "motor.uhr") { K(1, 7); m.ebene = "kette"; }
    else if (id === "ring" || id.startsWith("ring.")) { K(2); m.ebene = "kette"; if (id === "ring.stell") K(2, 14, "anhang"); if (id === "ring.beobachter") K(2); }
    else if (/^faehig\./.test(id)) { K(5); m.ebene = "kette"; }
    else if (/^anschl\./.test(id)) { K(7); m.ebene = "organe"; }
    else if (/^org\./.test(id) || id.startsWith("as.") || id === "ki.feder") { K(7); m.ebene = "organe"; }
    else if (id === "hand" || id.startsWith("hand.") || id.startsWith("ap.")) { K(14, "anhang"); m.ebene = "autonomie"; }
    else if (/^auto\./.test(id)) { K(14); m.ebene = "autonomie"; }
    else if (/^(stoer|rk\.stoerung|rk\.vorsteuerung)/.test(id)) { K(2, 13); m.ebene = "signale"; }
    else if (id === "rk.lernen") { K(12); m.ebene = "lernen"; }
    else if (/^rk\.|^soll\.rang/.test(id)) { K(2, 4); m.ebene = "kette"; if (id === "rk.alarm") K(12); }
    else if (/^(zw\.regler|regler\.)/.test(id)) { K(15, 4); m.ebene = "kette"; }
    else if (/^(zw\.leitstand|kachel\.)/.test(id)) { K(15); m.ebene = "kette"; }
    else if (/^aus/.test(id)) { K(15, 10); m.ebene = "verteilung"; }
    else if (/^kat/.test(id)) { K(9, 10, "anhang"); m.ebene = "verteilung"; }
    else if (/^(sicht|plan)\./.test(id)) { K(15); }
    m.programmiert = !gestrichelt(id);
    if (m.programmiert) {
      let o = OEFFNEN[id] ? { label: OEFFNEN[id][0], route: OEFFNEN[id][1] } : null;
      if (!o) { try { const r = A_().motor(id); if (r && r.route && !r.lohn) o = { label: r.schirm, route: r.route }; } catch { /* */ } }
      if (o) m.oeffnen = o;
    }
    return m;
  }
  function infoB(id) {
    const A = A_(); if (!A) return null;
    const K = (() => { try { return A.kette(); } catch { return null; } })();
    const gl = () => (K ? K.glieder : []);
    if (id === "ring") return { name: "Der Regelkreis-Ring", art: "Ring um den Turm · 6 Stationen", gruppe: "Regelkreis", zustand: "ok", zustandText: "läuft",
      satz: "Um den Turm läuft der Regelkreis: Soll → Σ → Regler → Stellglieder → Unternehmen → Ist, und zurück über den Beobachter. Gold = gemessen und programmiert ; blau gestrichelt = geschätzt oder von außen.",
      fakten: [["Stationen", RING.map((r) => r[1]).join(" → ")], ["Im Code", "q1Konzept.js · regelschleife.js · messung/schaetzung.js"]] };
    const rm = /^ring\.(\w+)$/.exec(id); if (rm) {
      const s = rm[1];
      if (s === "soll") return { name: "Station Soll", art: "Regelkreis-Ring · 1", gruppe: "Regelkreis", zustand: "ok", zustandText: "6 Ränge",
        satz: `${kz().sollSatz || "Jede beauftragte Stunde kommt bis ans Ende der Kette."} Das Soll kommt aus sechs Rängen und fällt als goldener Faden zu jedem Bahnhof.`,
        fakten: [["Startwerte", gl().filter((g) => g.nr > 1).map((g) => `${g.label} ${({ 2: 100, 3: 97, 4: 97, 5: 95, 6: 95, 7: 95 })[g.nr]} %`).join(" · ") + " (stundenKette.js#STARTWERTE)"], ["Ränge", SOLL_RANG.map((x) => x[0]).join(" → ")]], datei: "src/modules/zwillingRegler/stundenKette.js", funktion: "sollAbleiten" };
      if (s === "sigma") { const g = K ? A.glied(K.engpass) : null;
        return { name: "Station Σ · Abweichung", art: "Regelkreis-Ring · 2", gruppe: "Regelkreis", zustand: K ? "eng" : "nm", zustandText: K ? `${zahl(K.luecke)} Std.` : "nicht gemessen",
          satz: `Hier wird Soll gegen Ist gelegt. Übungswelt: ${K ? zahl(K.luecke) + " Std. zu prüfen" : "nicht gemessen"}${g ? `, am meisten bei ${g.label}` : ""}. Die Tendenz braucht mehrere Wochen: in der Übungswelt nicht gemessen ; die Prognose ist gestrichelt.`,
          fakten: [["Abweichung", K ? `${zahl(K.luecke)} Std.` : "nicht gemessen"], ["Engpass", g ? `${g.label} (− ${zahl(g.verlust)} Std.)` : "—"], ["Tendenz", "nicht gemessen (eine Woche Übungswelt)"], ["Prognose", "Vorausblick (etape6/vorausblick.js) · hier gestrichelt"]], datei: "src/modules/zwillingRegler/q1Konzept/q1Konzept.js", funktion: "sollLuecken" }; }
      if (s === "regler") return { name: "Station Regler", art: "Regelkreis-Ring · 3 · der Turm", gruppe: "Regelkreis", zustand: "ok", zustandText: "10 Reiter",
        satz: "Der Regler ist der Turm selbst: er reiht die Vorschläge nach Wirkung auf den Engpass, schlägt den Hebel vor und verteilt die Entscheidung an das richtige Profil.",
        fakten: [["Reiter", REGLER_TABS.map((x) => x[1]).join(" · ")], ["Im Code", "etape7/ReglerSeite.jsx · r36/klassement.js"]], datei: "src/modules/zwillingRegler/etape7/ReglerSeite.jsx", funktion: "ReglerSeite" };
      if (s === "stell") return { name: "Station Stellglieder", art: "Regelkreis-Ring · 4 · die Hände", gruppe: "Regelkreis", zustand: "zb", zustandText: "Hände nach Stufe",
        satz: `Die Stellglieder sind die Zeilen des Katalogs (${(() => { try { return A.zaehler().katalog.ist; } catch { return "—"; } })()} Zeilen). Gezeichnet sind die Hände, die der Code wirklich führt: die Aufträge Josans und die acht Autopilot-Domänen, jede mit ihrer Stufe.`,
        fakten: [["Hände", `${HAENDE.length} Katalogzeilen (18 Aufträge + Dauerauftrag) · ${AP.length} Autopilot-Domänen`], ["Skala", NETZ_SKALA]], datei: "src/lib/ketten/eineHand.js", funktion: "HAND_NOETIG_SAMMEL / _ALLEIN" };
      if (s === "unternehmen") return { name: "Station Unternehmen", art: "Regelkreis-Ring · 5 · die Stadt", gruppe: "Regelkreis", zustand: "ok", zustandText: "Übungswelt",
        satz: "Die Regelstrecke ist das Unternehmen: die ganze Stadt mit Kette, Profilen und Modulen. Von außen treffen Störungen (blaue gestrichelte Blitze) hinein.",
        fakten: [["Welt", (() => { try { const w = A.welt(); return `${w.name} · ${w.kw}`; } catch { return "nicht gelesen"; } })()]] };
      if (s === "ist") { const gem = gl().filter((g) => g.gemessen).length, ges = gl().filter((g) => g.geschaetzt).length;
        return { name: "Station Ist", art: "Regelkreis-Ring · 6 · was zurückkommt", gruppe: "Regelkreis", zustand: gem ? "ok" : "nm", zustandText: `${gem} von ${gl().length} gemessen`,
          satz: `Das Ist wird nie eingetippt: es kommt aus den Modulen. Übungswelt: ${gem} Glieder gemessen, ${ges} geschätzt, der Rest nicht gemessen. Stand ${(() => { try { return A.welt().stand; } catch { return "—"; } })()}.`,
          fakten: gl().map((g) => [g.label, g.gemessen ? `gemessen · ${zahl(g.stunden)} Std. · ${g.quelle}` : g.geschaetzt ? "geschätzt" : "nicht gemessen"]), datei: "src/modules/zwillingRegler/stundenKette.js", funktion: "ketteSumme" }; }
      if (s === "beobachter") return { name: "Station Beobachter", art: "Regelkreis-Ring · Rückweg", gruppe: "Regelkreis", zustand: "zb", zustandText: "geschätzt",
        satz: "Auf dem Rückweg schätzt der Beobachter, was noch nicht gemessen ist. Seine Stunden sind durchsichtig, bis die echte Messung sie ersetzt (Beispiel: die LV-Hülle ab dem bestätigten Plan).",
        fakten: [["Im Code", "q6/beobachter.js · messung/schaetzung.js · kettePremium/lvBeobachter.js"]], datei: "src/modules/zwillingRegler/q6/beobachter.js", funktion: "beobachterSchaetzen" };
      return null;
    }
    if (id === "hand") return { name: "Hände · Stellglieder", art: "Depot der Hände", gruppe: "Selbstständigkeit", zustand: "zb", zustandText: `${HAENDE.length} Zeilen`,
      satz: "Jede Hand ist eine Katalogzeile, die der Zwilling selbst ausführen kann. Ihre Lehre zeigt 5 Kerben: gold bis zur Startstufe, grün die Stufe, ab der sie handelt, Kerbe 5 gestrichelt (gibt es fast nicht). Die heutige Stufe kommt vom Server: in der Übungswelt nicht gelesen.",
      fakten: [["Skala", NETZ_SKALA], ["Verlauf", VERLAUF_REGEL], ["Spur", "jede Ausführung → zwilling_eine_hand_spur (Gedächtnis)"]], datei: "src/lib/assistent/wissen/vollHandeln.js", funktion: "AUFTRAG_ZEILEN · autonomieVon" };
    const hm = /^hand\.(\w+)$/.exec(id); if (hm) {
      if (hm[1] === "spur") return { name: "Spur der Hände", art: "Faden ins Gedächtnis", gruppe: "Selbstständigkeit", zustand: "ok", zustandText: "jede Aktion",
        satz: "Jede Aktion des Zwillings hinterlässt eine Spur wie die eines Mitarbeiters: wer, was, wann, auf welcher Stufe. Sie läuft ins Gedächtnis.", fakten: [["Im Code", "zwilling_eine_hand_spur · zwilling_autonomie_messung"]], datei: "supabase/migrations/20261213120000_zwilling_alle_sinne.sql", funktion: "zwilling_eine_hand_spur" };
      const h = HAENDE.find((x) => x.zid === hm[1]); if (!h) return null; const z = h.z; const pl = (() => { try { return A.profile(); } catch { return {}; } })();
      return { name: `Hand · ${z.e}`, art: `Katalogzeile ${z.id}`, gruppe: "Hände", zustand: h.lohn ? "nm" : "ok", zustandText: h.lohn ? "Lohn · grau" : `Start Stufe ${h.start}`, lohn: h.lohn,
        satz: h.lohn ? "Lohn bleibt außen: die Hand ist grau, ohne Link, immer Stufe 1. Kein Betrag, keine Simulation." : `Aufträge: ${h.auf.join(", ")}. Startstufe ${h.start} (Server nicht gelesen) ; handelt ab Stufe ${h.noetig}. Verlauf: Ausführungen, Korrekturen, Fehler — nicht gemessen.`,
        fakten: [["Bereich", z.d], ["Modul", z.m], ["Fenster", z.b || "—"], ["Art", ART[z.art] ? ART[z.art].t : z.art], ["Text", z.e], ["Auslöser", z.a || "—"], ["Heute bekommt es", z.h || "—"],
          ["Zielprofile", (z.v || []).map((p) => pl[p] || p).join(", ")], ["Wahl", z.eig ? "von der Inhaberin gewählt" : "Vorschlag"], ["Stufe", `Start ${h.start} · nötig ${h.noetig ?? "—"} · heute nicht gelesen`], ["Netz", NETZ_SKALA],
          ["Ausführungen", "nicht gemessen"], ["Korrekturen", "nicht gemessen"], ["Fehler", "nicht gemessen"]], datei: "src/lib/assistent/wissen/vollHandeln.js", funktion: "AUFTRAG_ZEILEN" };
    }
    const am = /^ap\.(\w+)$/.exec(id); if (am) { const d = AP.find((x) => x[0] === am[1]); if (!d) return null;
      return { name: `Autopilot · ${d[1]}`, art: "Goldene Hand einer Domäne", gruppe: "Hände", zustand: "ok", zustandText: "ab Stufe 4 allein",
        satz: `Domäne ${d[1]}: handelt allein ab Stufe 4, bereitet bei 3 vor und wartet auf Ja, schlägt bei ≤ 2 nur vor. Schlüssel AUS = das Verhalten von heute. ${d[2]}.`,
        fakten: [["Schlüssel", d[3]], ["Stufe heute", "nicht gelesen (autopilot_stufen_lesen)"], ["Ausführungen", "nicht gemessen"], ["Lohn", "keine Domäne: bleibt menschlich"]], schluessel: d[3], datei: "src/lib/autopilot/autopilot.js", funktion: "autopilotDarf" }; }
    if (id === "ki.feder") { const j9 = AS.find((a) => a.id === "J9");
      return { name: "Die Feder · KI formuliert nur um", art: "Neben der Stimme", gruppe: "Organe", zustand: "nm", zustandText: "bewusst außerhalb",
        satz: "Die KI formuliert nur um (pseudonymisiert, „Verstanden als: …“). Alles andere kommt aus den Regeln. Hinter Schlüssel ; mit smart.kein_modell ganz aus.", fakten: [["Schalter", j9 ? j9.key : "—"], ["Im Code", "src/modules/assistent/ki.js"]], schluessel: "smart.kein_modell", datei: "src/modules/assistent/ki.js", funktion: "kiAnfrage" }; }
    return null;
  }
  function infoGesamt(id) {
    const i = infoB(id) || info(id); if (!i) return null;
    const m = meta(id); Object.assign(i, { kapitel: m.kapitel, ebene: m.ebene, programmiert: m.programmiert });
    if (m.oeffnen && !i.lohn) i.oeffnen = m.oeffnen;
    if (!m.programmiert) { i.zustand = "nm"; i.satz = `${i.satz} — noch nicht programmiert.`; }
    i.fakten = i.fakten || [];
    if (ORGAN_ID[id]) { const O = ORGAN[ORGAN_ID[id]], l = NACH_ORGAN[ORGAN_ID[id]], kon = O.ans ? (kz().anschluesse || [])[O.ans - 1] : null;
      i.fakten.push(["heute", `${l.filter((a) => !asIso(a) && a.s === "ja").length} verbunden · ${l.filter((a) => !asIso(a) && a.s === "teil").length} teilweise · ${l.filter(asIso).length} allein`], ["verbunden", kon ? `${kon.s} (Anschluss ${O.ans}: ${ANSCHLUSS[O.ans - 1].st === "an" ? "programmiert" : "teilweise"})` : "—"]); }
    if (id.startsWith("as.")) { const a = AS.find((x) => "as." + x.id === id); if (a) i.fakten.push(["heute", a.s === "ja" ? "verbunden" : a.s === "teil" ? "teilweise verbunden" : a.s === "aus" ? "bewusst außerhalb" : "allein im Modul"], ["verbunden", ORGAN[organOf(a)].ans ? `über Anschluss ${ORGAN[organOf(a)].ans}` : "—"]); }
    (INV[id] || []).forEach(([e, t]) => i.fakten.push(["Inventar " + e, t]));
    return i;
  }
  function bezugB(id) {
    const out = [];
    if (id === "ring" || id === "zw.tuerme") out.push("ring", ...RING.map((r) => "ring." + r[0]));
    const rm = /^ring\.(\w+)$/.exec(id); if (rm) { out.push("ring");
      ({ soll: ["rk.ziel", ...SOLL_RANG.map((_, i) => "soll.rang." + (i + 1)), ...mit("g"), "regler.ziele"], sigma: ["rk.vergleich", "zw.leitstand", "kachel.luecke", "kachel.engpass", "luecke", ...mit("g")],
        regler: ["zw.tuerme", "zw.regler", ...REGLER_TABS.map((x) => "regler." + x[0])], stell: ["hand", ...HAENDE.map((h) => "hand." + h.zid), ...AP.map((d) => "ap." + d[0]), "kat", "rk.hebel", "org.haende"],
        unternehmen: ["rk.stoerung", "stoer", ...mit("prof."), ...mit("g")], ist: [...mit("g"), "rk.beobachter", "org.sinne"], beobachter: ["rk.beobachter", "g4", "g5", "g7", "lv", "as.Z5"] }[rm[1]] || []).forEach((x) => out.push(x)); }
    if (id === "rk.beobachter") out.push("ring.beobachter"); if (id === "rk.ziel") out.push("ring.soll"); if (id === "rk.vergleich") out.push("ring.sigma"); if (id === "rk.hebel" || id === "kat") out.push("ring.stell", "hand");
    if (id === "rk.stoerung" || id === "rk.vorsteuerung") out.push("ring.unternehmen", "ring.regler");
    if (id === "hand" || id === "org.haende" || /^auto\./.test(id)) out.push("hand", ...HAENDE.map((h) => "hand." + h.zid), ...AP.map((d) => "ap." + d[0]), "hand.spur", "ring.stell");
    const hm = /^hand\.(\w+)$/.exec(id); if (hm) { const h = HAENDE.find((x) => x.zid === hm[1]); out.push("hand", "ring.stell", "org.haende", "anschl.5", "regler.autonomie", "hand.spur", "org.gedaechtnis");
      if (h) { out.push("auto." + h.start); if (h.noetig) out.push("auto." + h.noetig); (h.z.v || []).forEach((p) => out.push("prof." + p)); if (h.lohn) out.push("prof.lohn", "g6"); } }
    const am = /^ap\.(\w+)$/.exec(id); if (am) out.push("hand", "auto.4", "motor.uhr", "as.T14", "ring.stell", "regler.autonomie", ...(am[1] === "geld" ? ["bed.kraftstoff", "prof.kraftstoff", "as.KS5"] : []), ...(am[1] === "res" ? ["as.T12", "bed.fahrt", "bed.unterkunft", "bed.material"] : []), ...(am[1] === "plan" ? ["as.P14", "g2"] : []), ...(am[1] === "komm" ? ["as.T11"] : []), ...(am[1] === "terrain" ? ["as.T13"] : []), ...(am[1] === "verw" ? ["as.VW2", "bed.person_regel"] : []), ...(am[1] === "ln" ? ["as.LN5", "g5"] : []));
    if (id === "ki.feder") out.push("org.stimme", "as.J9", "anschl.7"); if (id === "org.stimme") out.push("ki.feder");
    return out;
  }
  // ---------- Gesten (Vertrag §6) ----------
  function warum(id) {
    let K = null; try { K = A_().kette(); } catch { /* */ }
    const eng = K ? "g" + K.engpass : null;
    const aus4 = (n) => AUSNAHME.map((x, i) => (x[4] === n ? "aus." + (i + 1) : null)).filter(Boolean);
    const T = {
      "ring.sigma": ["ring.sigma", "ring.ist", eng, ...(K ? aus4(K.engpass).slice(0, 2) : []), "stoer.krank"],
      "zw.tuerme": ["zw.tuerme", "ring.sigma", eng, "stoer.krank"], ring: ["ring", "ring.sigma", eng],
      "ring.regler": ["ring.regler", "ring.sigma", "ring.ist", "ring.soll"], "ring.stell": ["ring.stell", "ring.regler", "ring.sigma"], "ring.unternehmen": ["ring.unternehmen", "ring.stell", "rk.stoerung"],
      "ring.ist": ["ring.ist", "ring.unternehmen", "ring.stell"], "ring.soll": ["ring.soll", "rk.ziel", "soll.rang.1"], "ring.beobachter": ["ring.beobachter", "ring.ist", "g5"],
      "rk.vergleich": ["rk.vergleich", eng, ...(K ? aus4(K.engpass).slice(0, 1) : [])], "kachel.engpass": ["kachel.engpass", eng], "kachel.luecke": ["kachel.luecke", "rk.vergleich", eng],
    };
    if (T[id]) return nur(T[id].filter(Boolean));
    if (/^hand\./.test(id)) { const h = HAENDE.find((x) => "hand." + x.zid === id); return nur([id, h ? "auto." + h.start : null, "regler.autonomie", "anschl.5"].filter(Boolean)); }
    if (/^ap\./.test(id)) return nur([id, "auto.4", "regler.autonomie", "motor.uhr"]);
    if (ORGAN_ID[id]) { const O = ORGAN[ORGAN_ID[id]]; return nur([id, O.ans ? "anschl." + O.ans : null, "zw.tuerme"].filter(Boolean)); }
    if (id.startsWith("as.")) { const a = AS.find((x) => "as." + x.id === id); return a ? nur([id, ORGAN[organOf(a)].id, ...(AS_BEZUG[a.id] || []).slice(0, 2)]) : [id]; }
    const se = /^stoer\.(\w+)$/.exec(id); if (se) { const e = EREIG().find((x) => x.id === se[1]); return nur([id, "rk.stoerung", "stoer"].concat(e ? [] : [])); }
    const au = /^aus\.(\d+)$/.exec(id); if (au) { const d = ausnahmeDaten(+au[1] - 1); return nur([id, d.bed ? "bed." + d.bed : null, d.glied ? "g" + d.glied : null, ...EREIG().filter((e) => d.bed && e.bed.includes(d.bed)).map((e) => "stoer." + e.id)].filter(Boolean)); }
    return hat(id) ? [id] : [];
  }
  function verlauf(id) {
    const out = [];
    try { (ZS.SZENARIEN || []).forEach((s) => (s.schritte || []).forEach((st_) => { const ids = [...(st_.licht || []), ...(st_.effekte || []).flatMap((e) => [e.von, e.nach])]; if (ids.includes(id)) out.push({ t: st_.t, text: `${s.titel}: ${st_.text}`, ids: nur(ids) }); })); } catch { /* */ }
    let W = null; try { W = A_().welt(); } catch { /* */ }
    if (id === "zw.tuerme" || id === "motor.uhr" || id === "ring" || id === "ring.regler") out.push({ t: "alle 15 Min.", text: "Lauf des Server-Motors: Daueraufträge, Erinnerungen, Autopiloten. Letzter Lauf: nicht gelesen (zwilling_autopilot_uhr).", ids: ["motor.uhr", "zw.netz"] });
    if (/^ring\.(ist|sigma)$/.test(id) && W) out.push({ t: W.stand, text: `Messung der Übungswelt (${W.kw}).`, ids: ["ring.ist", ...mit("g")] });
    if (/^hand\./.test(id) || /^ap\./.test(id)) out.push({ t: "28 Tage", text: "Ausführungen, Korrekturen, Fehler: nicht gemessen (zwilling_autonomie_messung ist in der Übungswelt leer).", ids: [id, "auto.verlauf"] });
    if (id.startsWith("as.")) { const a = AS.find((x) => "as." + x.id === id); if (a && a.key && a.key !== "—") out.push({ t: "Schlüssel", text: `Hinter ${a.key}.`, ids: [id] }); }
    return out;
  }
  function undWenn(id) {
    if (/^ring\.|^zw\.tuerme$|^ring$/.test(id)) return { text: "Und wenn eine Frist oder ein Hebel anders steht? Der gemeinsame Simulator spielt es auf den letzten vier Wochen durch.", ids: ["org.sim", "regler.vergleich", ...mit("g")], simulator: "as.Z10" };
    if (/^hand\.|^ap\./.test(id)) return { text: "Und wenn diese Hand eine Stufe höher stünde? Der Reiter Selbstständigkeit zeigt Verlauf und Grenze.", ids: [id, "auto.3", "auto.4", "auto.verlauf"], simulator: "as.Z21" };
    if (id === "stoer.krank") return { text: "Und wenn jemand ausfällt? Drei Ersatz-Optionen, nach Wirkung gereiht; bestätigte Schichten bleiben unberührt.", ids: ["stoer.krank", "as.Z11", "g2"], simulator: "as.K2" };
    return null;
  }
  // ---------- innen (1. Klick) ----------
  function innen(id, gruppe) {
    try {
      if (!gruppe) return;
      const A = A_(); let K = null; try { K = A.kette(); } catch { /* */ }
      const tafelAn = (w, h, zeilen, pos, o = {}) => { const t = tafel(w, h, (c, W, H) => { zeilen.forEach((z, i) => text(c, z[0], 14, (i + 0.6) * H / zeilen.length, z[2] || 22, z[1] || "#EEF2F7", { gewicht: i === 0 ? 800 : 600, max: W - 28 })); }, { grund: "rgba(12,17,24,0.94)", rand: o.rand || "rgba(233,201,121,0.7)", px: 128 }); t.position.copy(pos); if (o.flach) t.rotation.x = -Math.PI / 2.6; gruppe.add(t); return t; };
      if (id === "zw.tuerme" || id === "ring") {
        const r2 = rohr(Array.from({ length: 49 }, (_, i) => ringPkt(i * 7.5, RC.r * 1.45, RC.y + 2)), 0.08, "zw-gold", { leucht: 1.4, deckkraft: 0.6 }); gruppe.add(r2);
        const f = kz().faehigkeiten || [];
        tafelAn(9, 4.2, [["DER ZWILLING · Ring vergrößert", "#E9C979", 28], [`Gesamt-Soll: ${kz().sollSatz || "—"}`.slice(0, 120)], [`Σ: ${K ? zahl(K.luecke) + " Std. zu prüfen" : "nicht gemessen"} · Engpass ${K ? (A.glied(K.engpass) || {}).label : "—"}`, "#FF6B60"],
          [`Fähigkeiten an: ${f.filter((x) => x[1] === "an").map((x) => x[0]).join(", ")}`], [`zum Teil: ${f.filter((x) => x[1] === "teil").map((x) => x[0]).join(", ")}`, "#FFB547"], [`noch nicht: ${f.filter((x) => x[1] === "nein").map((x) => x[0]).join(", ")}`, "#8A94A3"],
          ["Letzter Motor-Lauf: nicht gelesen · Takt alle 15 Min. (Daueraufträge, Erinnerungen, Autopiloten)", "#AEB8C6"]], V(RC.x, RC.y + 6.5, RC.z + RC.r * 1.45));
        return;
      }
      const rm = /^ring\.(\w+)$/.exec(id);
      if (rm) { const st0 = RING.find((r) => r[0] === rm[1]); const p = ringPkt(st0[2]); const pos = p.clone().add(V(0, 3.2, 0));
        if (rm[1] === "soll") { const SW = { 2: 100, 3: 97, 4: 97, 5: 95, 6: 95, 7: 95 }; for (let n = 1; n <= 7; n += 1) { const g = ZS.wo("g" + n); if (!g) continue; gruppe.add(ZS.bogen(p, V(g.x, 2.5, g.z), { farbe: "zw-gold", hoehe: 2, deckkraft: 0.9 })); gruppe.add(ZS.label(`<b>${n === 1 ? "Basis" : SW[n] + " %"}</b>`, g.x, 4.2, g.z, { cls: "zahl", lod: 2 })); }
          tafelAn(5.6, 1.6, [["Soll · seine Teile", "#E9C979", 26], ["Startwerte (Rang 6) je Bahnhof ; der erste vorhandene Rang gilt."], ["Leitung → Vertrag → Fristen → Gesamt-Soll → Historie → Startwert"]], pos); }
        if (rm[1] === "sigma") { const g = K ? A.glied(K.engpass) : null; tafelAn(5.6, 1.9, [["Σ · Abweichung und Tendenz", "#FF6B60", 26], [`Abweichung: ${K ? zahl(K.luecke) + " Std. zu prüfen" : "nicht gemessen"}`], [`Engpass: ${g ? `${g.label} − ${zahl(g.verlust)} Std.` : "—"}`], ["Tendenz: nicht gemessen · Prognose: gestrichelt", "#8A94A3"]], pos);
          if (g) { const q = ZS.wo("g" + K.engpass); if (q) gruppe.add(ZS.bogen(V(q.x, 2.5, q.z), p, { farbe: "z-eng", hoehe: 3 })); } }
        if (rm[1] === "regler") tafelAn(6.2, 2.6, [["Regler · Stellschrauben", "#E9C979", 26], ...REGLER_TABS.slice(0, 5).map((x, i) => [`${i + 1} ${x[1]} — ${x[3]}`, "#EEF2F7", 17]), ...REGLER_TABS.slice(5).map((x, i) => [`${i + 6} ${x[1]} — ${x[3]}`, "#EEF2F7", 17])], pos);
        if (rm[1] === "stell") { HAENDE.forEach((h, i) => { if (!h.lohn) gruppe.add(strich([p, handPos(i).clone().setY(1.0)], "zw-gold", { deckkraft: 0.7 })); }); AP.forEach((_, i) => gruppe.add(strich([p, apPos(i).clone().setY(1.0)], "zw-gold", { deckkraft: 0.7 })));
          tafelAn(5.6, 1.5, [["Stellglieder · aktive Hände", "#E9C979", 26], [`${HAENDE.filter((h) => !h.lohn).length} Auftrags-Hände + ${AP.length} Autopilot-Domänen ; Lohn grau, ohne Hand`], ["Heutige Stufen: nicht gelesen (Server)", "#8A94A3"]], pos); }
        if (rm[1] === "ist") tafelAn(6, 2.8, [["Ist · Messung und Frische", "#3DDC97", 26], ...(K ? K.glieder : []).map((g) => [`${g.nr} ${g.label}: ${g.gemessen ? `${zahl(g.stunden)} Std. · Stand ${String(g.stand || "").slice(0, 16).replace("T", " ")}` : g.geschaetzt ? "geschätzt" : "nicht gemessen"}`, g.gemessen ? "#EEF2F7" : "#8A94A3", 17])], pos);
        if (rm[1] === "unternehmen") tafelAn(5.4, 1.4, [["Unternehmen · die Stadt", "#E9C979", 26], ["7 Bahnhöfe, Profile, Module ; Störungen treffen von außen."]], pos);
        if (rm[1] === "beobachter") tafelAn(5.4, 1.4, [["Beobachter · geschätzt", "#7CC0FF", 26], ["Durchsichtig, bis die echte Messung kommt ; zählt nie in Lücke oder Engpass."]], pos, { rand: "rgba(124,192,255,0.7)" });
        return; }
      if (ORGAN_ID[id]) { const o = ORGAN_ID[id], Pv = PAV[o], O = ORGAN[o], l = NACH_ORGAN[o];
        const t = tafel(Pv.w, 3.6, (c, W, H) => { text(c, `${O.name} · Fenster (Bausteine)`, 12, 22, 28, O.farbe, { gewicht: 800 }); const cols = 3, rows = Math.ceil(l.length / cols);
          l.forEach((a, i) => { const ci = Math.floor(i / rows), ri = i % rows; text(c, `${asIso(a) ? "┄ " : a.s === "ja" ? "● " : "◐ "}${a.n}`, 12 + ci * W / cols, 50 + ri * ((H - 60) / rows) + 6, Math.min(20, (H - 60) / rows * 0.8), lohnAs(a) || asIso(a) || a.s === "aus" ? "#8A94A3" : a.s === "teil" ? "#FFCF8A" : "#EEF2F7", { max: W / cols - 16 }); }); }, { grund: "rgba(12,17,24,0.94)", rand: O.farbe, px: 128 });
        t.position.set(Pv.x0 + Pv.w / 2, 4.2, Pv.z0 + Pv.d / 2); gruppe.add(t);
        if (O.ans) { const x = ANSCHLUSS[O.ans - 1]; gruppe.add(ZS.bogen(V(Pv.x0 + Pv.w / 2, 2.4, Pv.z0 + Pv.d / 2), V(Pv.x0 < 50 ? TURM.k : TURM.n, BRUECKE_Y(O.ans - 1), TURM.z), { farbe: x.st === "an" ? "zw-gold" : "z-zb", gestrichelt: x.st !== "an", hoehe: 3 })); }
        return; }
      const hm = /^hand\.(\w+)$/.exec(id), am = /^ap\.(\w+)$/.exec(id);
      if (hm || am) { const i = hm ? HAENDE.findIndex((h) => h.zid === hm[1]) : AP.findIndex((d) => d[0] === am[1]); if (i < 0) return; const p = (hm ? handPos(i) : apPos(i)).clone().add(V(0, 3, 0));
        const inf = infoB(id) || {}; const f = (inf.fakten || []).filter((x) => x[0] !== "Netz");
        tafelAn(6.4, 3.2, [[inf.name || id, "#E9C979", 22], ...f.slice(0, 12).map((x) => [`${x[0]}: ${x[1]}`, "#EEF2F7", 16])], p);
        return; }
    } catch (e) { /* innen darf nie die Seite stören */ }
  }

  function plaetzeB() {
    ZS.platz("ring", RC.x, RC.y, RC.z - RC.r);
    RING.forEach(([k, , deg]) => { const p = ringPkt(deg); ZS.platz("ring." + k, p.x, p.y, p.z); });
    ZS.platz("hand", RACK.x, 0.4, 8); HAENDE.forEach((h, i) => { const p = handPos(i); ZS.platz("hand." + h.zid, p.x, p.y, p.z); });
    if (PAV.VSL.d) AP_Z = Math.min(15.6, PAV.VSL.z0 + PAV.VSL.d + 0.8);
    AP.forEach((d, i) => { const p = apPos(i); ZS.platz("ap." + d[0], p.x, p.y, p.z); });
    ZS.platz("hand.spur", 52, 3, 1); ZS.platz("ki.feder", 55.6, 1.2, 14.2);
  }

  function bauenB(ctx, add) {
    const G = ctx.gruppe, A = ctx.A; let K = null; try { K = A.kette(); } catch { /* */ }
    const P = (id) => ZS.wo(id);
    // --- Kap. 1 : der Turm atmet mit dem Motor (Welle bei jedem Lauf ; Takt der Motor-Uhr) ---
    { const welle = new (T().Mesh)(new (T().RingGeometry)(4.6, 5.0, 64), mat("zw-gold", { leucht: ZS.farbe("zw-gold"), leuchtStaerke: 2, deckkraft: 0.0 })); welle.rotation.x = -Math.PI / 2; welle.position.set(50, 0.22, TURM.z); welle.material.depthWrite = false; add(welle, "motor.uhr");
      const koerper = []; (ZS.OBJ.get("zw.kompass") || []).concat(ZS.OBJ.get("zw.netz") || []).forEach((g) => g.traverse((o) => { if (o.isMesh && o.material && o.material.emissive && !o.material.map) koerper.push(o.material); }));
      const basis = koerper.map((m) => m.emissiveIntensity);
      if (!ruhig()) ZS.tick((dt, tt) => { const u = (tt % 6) / 6, k = u < 0.25 ? 1 - u / 0.25 : 0; welle.scale.setScalar(1 + u * 2.2); welle.material.opacity = (1 - u) * 0.75; koerper.forEach((m, i) => { m.emissiveIntensity = basis[i] * (1 + 1.6 * k); }); }); }
    // --- Kap. 2 : der Ring mit 6 Stationen ---
    { const winkel = []; for (let d = -150; d <= 150; d += 5) winkel.push(d);
      const bahn = rohr(winkel.map((d) => ringPkt(d)), 0.07, "zw-gold", { leucht: 1.2, deckkraft: 0.9 }); add(bahn, "ring");
      add(ZS.lichter(bahn.userData.kurve, { anzahl: 6, farbe: "zw-gold", tempo: 0.05, groesse: 0.17, hebung: 0 }), "ring");
      const rueck = []; for (let d = 150; d <= 210; d += 4) rueck.push(ringPkt(d));
      add(strich(rueck, "z-blau", { gestrichelt: true, deckkraft: 0.9, strich: 0.4, luecke: 0.25 }), "ring.beobachter");
      add(ZS.lichter(ZS.polylinie(rueck), { anzahl: 3, farbe: "zw-gold", tempo: 0.05, groesse: 0.17, hebung: 0, deckkraft: 0.35 }), "ring.beobachter");
      const FARB = { soll: "zw-gold", sigma: K && K.luecke > 0 ? "z-eng" : "z-ok", regler: "zw-gold", stell: "zw-gold", unternehmen: "#C9D2DE", ist: "z-ok", beobachter: "z-blau" };
      RING.forEach(([k, t, deg]) => { const p = ringPkt(deg); const m = ZS.kugel(p.x, p.y, p.z, k === "beobachter" ? 0.42 : 0.55, FARB[k], { leuchtStaerke: 1.6, deckkraft: k === "beobachter" ? 0.45 : undefined }); add(m, "ring." + k);
        const z2 = k === "sigma" ? (K ? `Σ · − ${zahl(K.luecke)} Std.` : "Σ · nicht gemessen") : k === "beobachter" ? "Beobachter · geschätzt" : t;
        lab(G, esc(z2), p.x, p.y + (k === "unternehmen" || k === "stell" ? -1.1 : 1.1), p.z, { cls: k === "sigma" ? "rot" : k === "beobachter" ? "blau" : "pill", lod: 3, k: "ring." + k }); });
      // Σ : Tendenz (nicht gemessen → grau) und Prognose gestrichelt
      { const p = ringPkt(-90); const pfeil = new (T().Mesh)(new (T().ConeGeometry)(0.22, 0.6, 8), mat("z-nm", { deckkraft: 0.6 })); pfeil.position.set(p.x + 0.9, p.y + 0.2, p.z); pfeil.rotation.z = -Math.PI / 2; add(pfeil, "ring.sigma");
        add(strich([V(p.x + 1.2, p.y + 0.2, p.z), V(p.x + 3.2, p.y + 1.0, p.z - 0.4)], "z-eng", { gestrichelt: true, deckkraft: 0.7, strich: 0.25, luecke: 0.18 }), "ring.sigma"); }
      // Regler → Turm ; Unternehmen → Stadt ; Stellglieder → Hände
      { const p = ringPkt(-30); add(strich([p, V(56.1, TURM.h + 1.7, TURM.z - 1)], "zw-gold", { deckkraft: 0.7 }), "ring.regler");
        const u = ringPkt(90); add(strich([u, V(u.x, 0.3, 17.5)], "#C9D2DE", { deckkraft: 0.55 }), "ring.unternehmen");
        const s = ringPkt(30); add(strich([s, V(RACK.x - 0.2, 1.4, 8)], "zw-gold", { deckkraft: 0.6 }), "ring.stell"); }
      // Störungen : blaue gestrichelte Blitze von außen ; Vorsteuerung : blau gestrichelt von der Störung zum Regler
      { const zz = (a, b) => { const pts = []; for (let i = 0; i <= 7; i += 1) { const q = a.clone().lerp(b, i / 7); if (i && i < 7) { q.x += (i % 2 ? 0.6 : -0.6); q.y += (i % 2 ? 0.3 : -0.2); } pts.push(q); } return pts; };
        const u = ringPkt(90), aussen1 = V(63, 32, 22), aussen2 = V(37, 31, 23);
        add(strich(zz(aussen1, u.clone().add(V(0.4, 0.3, 0))), "z-blau", { gestrichelt: true, strich: 0.35, luecke: 0.2 }), "rk.stoerung");
        add(strich(zz(aussen2, u.clone().add(V(-0.4, 0.3, 0))), "z-blau", { gestrichelt: true, strich: 0.35, luecke: 0.2 }), "rk.stoerung");
        const r = ringPkt(-30); add(ZS.bogen(aussen1, r, { farbe: "z-blau", gestrichelt: true, hoehe: 3, deckkraft: 0.75 }), "rk.vorsteuerung");
        lab(G, "Störung von außen", aussen1.x, aussen1.y + 0.8, aussen1.z, { cls: "blau", lod: 3, k: "rk.stoerung" });
        lab(G, "Vorsteuerung", (aussen1.x + r.x) / 2 + 1, Math.max(aussen1.y, r.y) + 2.2, (aussen1.z + r.z) / 2, { cls: "blau", lod: 4, k: "rk.vorsteuerung" }); }
      lab(G, "Regelkreis-Ring", RC.x - RC.r - 1.2, RC.y + 2.0, RC.z - 3, { cls: "t", lod: 2, k: "ring" });
    }
    // --- Kap. 5 : Rest von „Vorhersehen“ gestrichelt (Halo) ---
    (kz().faehigkeiten || []).forEach(([t, s], i) => { if (t !== "Vorhersehen" || s !== "teil") return; const p = P("faehig." + (i + 1)); if (!p) return;
      const h = new (T().LineLoop)(new (T().BufferGeometry)().setFromPoints(Array.from({ length: 24 }, (_, k) => V(Math.cos(k / 24 * Math.PI * 2) * 0.5, Math.sin(k / 24 * Math.PI * 2) * 0.5, 0))), ZS.linienMat(ZS.FARBE["z-nm"], { gestrichelt: true, strich: 0.1, luecke: 0.08 })); h.computeLineDistances(); h.position.set(p.x, p.y, p.z + 0.1); add(h, "faehig." + (i + 1)); });
    // --- Kap. 7 : Drähte der Assistenten (verbunden voll, teilweise gestrichelt, allein ohne Draht, ungelesene Gedächtnisse = Draht durchgeschnitten) ---
    Object.entries(PAV).forEach(([o, Pv]) => {
      const hub = V(Pv.x0 + Pv.w / 2, 2.2, Pv.z0 + Pv.d / 2), voll = [], halb = [];
      NACH_ORGAN[o].forEach((a) => { if (asIso(a) || lohnAs(a) || a.s === "aus") return; const q = P("as." + a.id); if (!q) return; (a.s === "ja" ? voll : halb).push(V(q.x, 0.95, q.z), hub); });
      const seg = (pts, f, g) => { if (!pts.length) return; const l = new (T().LineSegments)(new (T().BufferGeometry)().setFromPoints(pts), ZS.linienMat(ZS.farbe(f), { gestrichelt: g, deckkraft: 0.45, strich: 0.12, luecke: 0.1 })); if (g) l.computeLineDistances(); add(l, ORGAN[o].id); };
      seg(voll, ORGAN[o].farbe, false); seg(halb, ORGAN[o].farbe, true);
      // Brücke vom Pavillon zum Turm = sein Anschluss (voll / halb gestrichelt)
      if (ORGAN[o].ans) { const x = ANSCHLUSS[ORGAN[o].ans - 1], ziel = V(Pv.x0 + Pv.w / 2 < 50 ? TURM.k - TURM.b / 2 : TURM.n + TURM.b / 2, BRUECKE_Y(ORGAN[o].ans - 1), TURM.z + 0.6);
        const kurve = new (T().QuadraticBezierCurve3)(hub, hub.clone().lerp(ziel, 0.5).setY(Math.max(hub.y, ziel.y) + 2), ziel), pts = kurve.getPoints(30);
        if (x.st === "an") add(strich(pts, "zw-gold", { deckkraft: 0.85 }), "anschl." + x.nr);
        else { add(strich(pts.slice(0, 16), "z-zb", { deckkraft: 0.85 }), "anschl." + x.nr); add(strich(pts.slice(15), "z-zb", { gestrichelt: true, deckkraft: 0.85, strich: 0.3, luecke: 0.22 }), "anschl." + x.nr); } }
    });
    { const cut = []; GED_ISO.forEach((id) => { const q = P("as." + id); if (!q) return; const hub = V(PAV.GED.x0 + PAV.GED.w / 2, 2.2, PAV.GED.z0 + PAV.GED.d / 2), a = V(q.x, 0.95, q.z);
        cut.push(a, a.clone().lerp(hub, 0.38), a.clone().lerp(hub, 0.62), hub); });
      if (cut.length) { const l = new (T().LineSegments)(new (T().BufferGeometry)().setFromPoints(cut), ZS.linienMat(ZS.FARBE["z-nm"], { deckkraft: 0.7 })); add(l, "org.gedaechtnis"); }
      lab(G, "ungelesen · Draht durchgeschnitten", PAV.GED.x0 + PAV.GED.w / 2, 2.9, PAV.GED.z0 + 0.4, { cls: "grau", lod: 4, k: "org.gedaechtnis" }); }
    // Feder der KI neben der Stimme (formuliert nur um)
    { const p = P("ki.feder"), g = new (T().Group)(); const fahne = new (T().Mesh)(new (T().ConeGeometry)(0.22, 1.3, 6), mat("#D9CFA8", { deckkraft: 0.8, leucht: "#6B6040", leuchtStaerke: 0.4 })); fahne.scale.z = 0.25; fahne.rotation.z = -0.5; fahne.position.set(p.x, p.y + 0.3, p.z); g.add(fahne);
      g.add(strich([V(p.x - 0.35, p.y - 0.4, p.z), V(p.x + 0.35, p.y + 1.0, p.z)], "#C9D2DE", { deckkraft: 0.9 })); add(g, "ki.feder");
      lab(G, "KI · formuliert nur um", p.x, p.y + 1.6, p.z, { cls: "grau", lod: 4, k: "ki.feder" }); }
    // --- Kap. 14 + Anhang : die Hände mit ihrer Lehre (InstancedMesh) ---
    { const n = HAENDE.length + AP.length, dm = new (T().Matrix4)(), col = new (T().Color)();
      const pos = (i) => (i < HAENDE.length ? handPos(i) : apPos(i - HAENDE.length));
      const istLohn = (i) => i < HAENDE.length && HAENDE[i].lohn;
      const handM = ZS.mat("#FFFFFF", { metall: 0.6, rau: 0.3, leucht: "#3A2E10", leuchtStaerke: 0.6 });
      const palm = new (T().InstancedMesh)(new (T().BoxGeometry)(0.36, 0.3, 0.1), handM, n), finger = new (T().InstancedMesh)(new (T().BoxGeometry)(0.07, 0.24, 0.08), handM, n * 4);
      for (let i = 0; i < n; i += 1) { const p = pos(i); col.set(istLohn(i) ? "#8A94A3" : "#E9C979"); dm.makeTranslation(p.x, p.y, p.z); palm.setMatrixAt(i, dm); palm.setColorAt(i, col);
        for (let f = 0; f < 4; f += 1) { dm.makeTranslation(p.x - 0.13 + f * 0.087, p.y + 0.27, p.z); finger.setMatrixAt(i * 4 + f, dm); finger.setColorAt(i * 4 + f, col); } }
      [palm, finger].forEach((m) => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; add(m, "hand"); });
      // Lehre : Kerben 1–4 (InstancedMesh) ; Kerbe 5 gestrichelt (gibt es fast nicht)
      const kerbe = new (T().InstancedMesh)(new (T().BoxGeometry)(0.2, 0.12, 0.2), ZS.mat("#FFFFFF", { leucht: "#2A2410", leuchtStaerke: 0.5 }), n * 4), k5 = [];
      for (let i = 0; i < n; i += 1) { const p = pos(i), ap = i >= HAENDE.length, h = ap ? null : HAENDE[i];
        for (let s = 1; s <= 4; s += 1) { const x = ap ? p.x - 0.36 + (s - 1) * 0.22 : p.x + 0.42 + (s - 1) * 0.24, z = ap ? p.z + 0.55 : p.z, y = ap ? 0.12 : 0.12;
          dm.makeTranslation(x, y, z); kerbe.setMatrixAt(i * 4 + s - 1, dm);
          const c = istLohn(i) ? (s === 1 ? "#8A94A3" : "#1E252E") : ap ? (s === 4 ? "#3DDC97" : "#2A3340") : s <= h.start ? "#E9C979" : s === h.noetig ? "#3DDC97" : "#2A3340"; col.set(c); kerbe.setColorAt(i * 4 + s - 1, col); }
        const x5 = ap ? p.x - 0.36 + 4 * 0.22 : p.x + 0.42 + 4 * 0.24, z5 = ap ? p.z + 0.55 : p.z; const b = new (T().BoxGeometry)(0.2, 0.12, 0.2); b.translate(x5, 0.12, z5); const e = new (T().EdgesGeometry)(b); const arr = e.attributes.position.array; for (let q = 0; q < arr.length; q += 3) k5.push(V(arr[q], arr[q + 1], arr[q + 2])); }
      kerbe.instanceMatrix.needsUpdate = true; if (kerbe.instanceColor) kerbe.instanceColor.needsUpdate = true; add(kerbe, "auto.verlauf");
      const l5 = new (T().LineSegments)(new (T().BufferGeometry)().setFromPoints(k5), ZS.linienMat(ZS.FARBE["z-nm"], { gestrichelt: true, strich: 0.06, luecke: 0.05 })); l5.computeLineDistances(); add(l5, "auto.5");
      const sockel = kasten(1.9, 0.08, HAENDE.length * RACK.dz + 0.4, "#1C2430"); sockel.position.set(RACK.x + 0.45, 0.04, RACK.z0 + (HAENDE.length - 1) * RACK.dz / 2); add(sockel, "hand");
      HAENDE.forEach((h, i) => { const p = handPos(i); lab(G, esc(h.kurz), p.x - 0.35, p.y + 0.55, p.z, { cls: h.lohn ? "grau" : "klein", lod: 5, k: "hand." + h.zid, lohn: h.lohn }); });
      AP.forEach((d, i) => { const p = apPos(i); lab(G, esc(d[4] || d[1]), p.x, p.y + (i % 2 ? 1.25 : 0.7), p.z, { cls: "klein", lod: 5, k: "ap." + d[0] }); });
      lab(G, "Hände · Lehre 1–5", RACK.x + 0.4, 2.2, RACK.z0 - 0.4, { cls: "t", lod: 2, k: "hand" });
      lab(G, "Autopilot · 8 Domänen (ohne Lohn)", 58.3 + 3.5 * 1.22, 2.6, AP_Z + 0.4, { cls: "t", lod: 3, k: "hand" });
      // Lexoffice : rotes Schloss an der Geld-Hand (nie automatisch)
      { const i = AP.findIndex((d) => d[0] === "geld"), p = apPos(i), s = schloss(p.x + 0.45, 0.6, p.z - 0.1, 0.9); s.traverse((o) => { if (o.isMesh) o.material = mat("z-eng", { leucht: ZS.farbe("z-eng"), leuchtStaerke: 0.8 }); }); add(s, "ap.geld"); }
      // Spur jeder Aktion → Gedächtnis
      { const von = V(RACK.x, 1.2, RACK.z0 + 1), nach = V(PAV.GED.x0 + PAV.GED.w / 2, 1.6, PAV.GED.z0 + 0.4); const b = ZS.bogen(von, nach, { farbe: "zw-gold", hoehe: 4.5, deckkraft: 0.35 }); add(b, "hand.spur");
        add(ZS.lichter(b.userData.kurve, { anzahl: 3, farbe: "zw-gold", tempo: 0.03, groesse: 0.12, hebung: 0 }), "hand.spur"); }
    }
  }

  ZS.schicht({ name: "kern", plaetze, bauen, bezug: (id) => nur([...bezug(id), ...bezugB(id)]), info: (id) => infoGesamt(id), warum, verlauf, undWenn, innen });
})();
