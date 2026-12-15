# Inventar 6 — Tous les assistants et briques smart, et leur place dans le Zwilling

Relevé en lecture seule, dépôt `/home/user/josan-app`, branche `reprise/planspiel-maquette-1215`, tête `26dba996dc` (15.12.2026).
Rien n'a été modifié dans le dépôt. Sources : le code (`src/`), les fiches `docs/schalter/*.md`, les rapports `docs/z1-rapports`, `docs/z1-audits`,
et les deux documents de référence `z/SMART-INVENTAR-1213.md` et `z/KONZEPT-ZWILLING-1213.md` (ch. 3, 7, 13).

**Ce qui a changé depuis le relevé du 13.12 (SMART-INVENTAR) :** le Zwilling a été très largement câblé entre le 13 et le 14.12
(lots Z1, Q1–Q6, N1–N5, R36, Raccord 7, AUTO-1214). Plusieurs assistants dits « isolés » le 13.12 publient maintenant dans la file
commune (Lohn-Prüfassistent, LN-Prüfscore, Postfach-Radar, Plausibilität, Fahrgemeinschaft, Unterkunft, Material, Statistik,
Notation, Projektierung, Planungsassistent, LV-Wächter, Pflichten-Deckung). Le tableau ci-dessous dit l'état du code **aujourd'hui**.

**Réserve importante (à dire au dessinateur) :** chaque raccordement est derrière une clé `read_from` « an », **AUS par défaut**.
Le dépôt ne contient **aucune liste des clés allumées en prod** (constat écrit dans `docs/z1-rapports/integration-ecrans-1213.md` l. 38).
« Relié » ci-dessous veut donc dire « le code du raccord existe et est monté » ; l'allumage en prod est à vérifier clé par clé.

---

## 0. Légende

### Les 7 organes (concept ch. 7) + 2 éléments ajoutés pour le dessin
| Code | Organe | Rôle dans la boucle |
|---|---|---|
| **SIN** | Sinne (les sens) | mesurent l'Ist, détectent un écart |
| **VOR** | Vorausschau (prévision / observateur) | donnent l'Ist des semaines à venir, ou l'estiment (« geschätzt ») |
| **VSL** | Vorschläge (propositions) | calculent les options du régulateur |
| **SIM** | Simulation | testent une option sur une copie, entraînent |
| **HAN** | Hände (mains) | exécutent, avec trace et retour |
| **GED** | Gedächtnis (mémoire) | gardent décisions et leçons, les ressortent |
| **STI** | Stimme und Gesicht (voix, visage) | montrent l'état, parlent au profil |
| **REG** | *(ajouté)* Regler / tour du Zwilling | file commune, chaîne de l'heure, Soll, goulot, distribution |
| **STÖ** | *(ajouté)* Störung | émetteurs de perturbations (événements ch. 13) |

### Les 7 Anschlüsse (concept ch. 7) et leurs clés dans le code
| N° | Anschluss | Clé(s) qui le portent | Fichiers principaux |
|---|---|---|---|
| **1** | Ein Zustand — une seule file, serveur | `zwilling:ein_zustand_1213` | `src/modules/zwillingZustand/zustand.js`, `laden.js` (RPC `zwilling_fakten_lesen` / `_melden` / `zwilling_ereignis_melden` / `zwilling_ausfall_melden`) |
| **2** | Alle Sinne schreiben in die File | `zwilling:alle_sinne_1213` (+ `zwilling:lohn_pruefung_1213`, `zwilling:objekt_unterkunft_1213`, `concept:lv_waechter_1214`) | `src/modules/zwillingZustand/assistenten.js` (`useAssistentMelden` l.48, `useSinnMelden`, `sinnAbgleichen`) |
| **3** | Ein Klassement — par effet sur la chaîne | `zwilling:raccord_36_1213`, `zwilling:q3_konzept_1213`, `zwilling:ort_im_rang_1213`, `zwilling:notation_im_rang_1213` | `zwillingRegler/r36/klassement.js`, `q3/alleVorschlaege.js`, `q3/mitziehen.js`, `q3/nachziehen.js` |
| **4** | Ein Simulator — même copie | `zwilling:leitstand_voll_1213`, `zwilling:q6_konzept_1213`, `zwilling:q2_konzept_1213`, `josan:voll_handeln_1213` | `zwillingRegler/leitstand/simulator.js`, `q6/*`, `etape5/WasWaerePanel.jsx`, `leitstand/uebungswelt.js` |
| **5** | Eine Hand — mêmes actions du catalogue, une échelle | `zwilling:alle_sinne_1213` (partie 2), `zwilling:regler_1213`, `zwilling:stufe5_1213`, `zwilling:autopilot_1214` + `autopilot:<domaine>_1214`, `josan:voll_handeln_1213` | `lib/ketten/eineHand.js`, `lib/autopilot/autopilot.js`, `zwillingRegler/selbst/selbst.js`, `lib/assistent/wissen/vollHandeln.js` |
| **6** | Ein Gedächtnis | `zwilling:raccord_36_1213`, `zwilling:bilanz_gemessen_1213` | `zwillingRegler/r36/gedaechtnis.js`, `LehrenNebenan.jsx`, `RadarKurzKarte.jsx`, `BilanzGemessen.jsx` |
| **7** | Eine Stimme | `zwilling:raccord_7_1213`, `josan:wissen_voll_1213`, `josan:wissen_kette_1213`, `zwilling:modul_band_1213` | `zwillingRegler/raccord7/*`, `etape5/ZwillingStimme.jsx`, `lib/assistent/wissen/*` |

### Codes d'état
- **JA** = relié au Zwilling (le code du raccord est monté, sous clé).
- **TEIL** = relié en partie (ex. lu par le Kompass local mais pas publié au serveur, ou publie mais n'entre pas dans les heures de la chaîne).
- **ISO** = isolé : travaille seul dans son module.
- **—** = hors boucle par conception (ex. KI qui ne fait que reformuler, Tagesvers).

---

## A. Tableau de tous les assistants

Colonnes : nom allemand tel qu'à l'écran · module / vue (`view` dans `legacy/App.jsx`) · fichier(s):ligne · ce qu'il lit · ce qu'il produit
(**F** fait/constat, **P** proposition, **V** prévision, **S** simulation, **A** action, **M** mémoire, **R** réponse) · organe · clé · relié ? · Anschluss.
Chemins relatifs à `src/`.

### A1. Josan-Assistent (vue `assistent`, plus le bouton sur chaque écran) — 26 briques

| # | Nom (UI) | Module / vue | Fichier(s):ligne | Lit | Produit | Organe | Clé | Relié | Anschl. |
|---|---|---|---|---|---|---|---|---|---|
| J1 | **Josan-Knopf** (+ Pastille, Tiroir) | chaque écran | `modules/smart/components/JosanKnopf.jsx:40`, `JosanTiroir.jsx:39`, `lib/smart/tiroir.js`, `modules/smart/maPastille.js` | la file de l'écran (`entscheidungenFuer`) | R (compte, contexte) | STI | `smart.ma_pastille` | JA : le tiroir porte la bande Zwilling (`etape5/ZwillingStimme.jsx:28`) et sur les écrans sans bande la file entière du profil (`raccord7/StimmeGesamt.jsx`) | 7 |
| J2 | **Frage an Josan** (Faktenraum, 6 langues) | `assistent` | `lib/assistent/faktenraum.js:169` (`frageErkennen`), `grammatik.js`, `lesart.js`, `formulierung.js`, `modules/assistent/components/AssistentFrage.jsx` | plan, `state:*`, file | R (avec sources et limites) | STI | — | TEIL | 7 |
| J3 | **Josan voll** (80 domaines lus) | `assistent` | `lib/assistent/wissen/stellen.js`, `gruppe-betrieb.js`, `gruppe-kaufmaennisch.js`, `gruppe-ressourcen.js`, `gruppe-zwilling.js`, `modules/assistent/wissen/quellen-*.js` | tous les modules + Zwilling (`stundenKette`, `kontrolle`, `vorausblick`) | R | STI | `josan:wissen_voll_1213` | JA | 7 |
| J4 | **Josan Kette** (« Was ist der Engpass? », « Soll und Ist der Kette? ») | `assistent` | `lib/assistent/wissen/gruppe-zwilling-kette.js` | chaîne de l'heure, conditions, goulot | R | STI | `josan:wissen_kette_1213` | JA | 7 |
| J5 | **Josan Szenario** (« Was wäre wenn X ausfällt / Baustelle stoppt ») | `assistent` | `lib/assistent/wissen/szenario.js` | `stundenKette`, RPC `zwilling_szenario_vorschau` | S (en heures) | SIM | `josan:voll_handeln_1213` | JA (lit le simulateur commun) | 4, 7 |
| J6 | **Josan Vorausblick** (« Was droht, was kommt ») | `assistent` | `lib/assistent/wissen/vorausblickVoll.js` | `bedarfsprognose`, documents et Schulungen | V | VOR | `josan:voll_handeln_1213` | JA | 7 |
| J7 | **Fachfragen** : Vergleichen, Simulieren, Anomalien, Prozeduren | `assistent` | `lib/assistent/fachfragen.js:64`, `vergleichen.js:157`, `simulieren.js:86`, `anomalien.js:68`, `prozeduren.js:152` | plan, lots | R, S | SIM / SIN | — | **ISO** : simulateur propre, pas la copie commune | (4 manque) |
| J8 | **Handbuch** « Wie mache ich…? » | `assistent` | `lib/assistent/handbuch.js:43`, `handbuchIndex.js` | `docs/handbuch` | R (citation) | STI | `josan.deutsch_zuerst` | — (ne lit pas l'état) | — |
| J9 | **KI-Umformulierung** « Verstanden als: … » + KI-Schalter | `assistent` | `modules/assistent/ki.js:28`, `kiFluss.js`, `lib/ki/kiVertrag.js`, `pseudonym.js`, edge `supabase/functions/assistent-ki`, `modules/smart/components/KiSchalter.jsx:17` | phrase pseudonymisée | reformulation seulement | STI (oreille) | `smart.kein_modell`, `smart.ki_knopf`, droit `sonder.josan_ki` | — (par décision : ne répond ni n'écrit) | — |
| J10 | **Aufträge** (18 ordres : plan-schreiben, ersatz-suchen, verfuegbarkeit-fragen, ln-vorbereiten, monat-pruefen, erinnern, nachricht-senden, aufgabe-zuweisen, veille-setzen, oeffnen, krank-melden, urlaub-beantragen, tankbeleg-hochladen, material-anfragen, fahrzeug-zuweisen, fahrgemeinschaft-zusammenstellen, unterkunft-buchen, nachtrag-anlegen) | `assistent` | `lib/assistent/auftragKatalog.js:298`, `auftragLauf.js:77`, `auftragAusSatz.js`, `auftraege.js`, `AuftragKarte.jsx:60`, `AuftraegeListe.jsx:46`, `lib/assistent/wissen/vollHandeln.js` | droits, portes des modules | A (après « Ja ») | HAN | — ; `josan:voll_handeln_1213` rattache chaque ordre à sa ligne du catalogue et à son niveau | TEIL | 5 |
| J11 | **Plan schreiben** (porte du plan, ArbZG, undo) | `assistent` → `plan` | `lib/assistent/planTuer.js:139`, `planZurueck.js`, `modules/assistent/handeln.js:63`, `handelnTueren.js`, `vollHandelnTueren.js`, `planBestaetigt.js` | semaines, Stammdaten, ArbZG | A (Schicht écrite, confirmée serveur) | HAN | `josan.handeln`, `josan.arbzg_tor`, `josan:voll_handeln_1213` | TEIL | 5 |
| J12 | **Dauerauftrag** (« Freitag 15 Uhr LN vorbereiten ») | `assistent` | `lib/assistent/dauerauftraege.js:58`, `modules/assistent/dauerauftragServer.js:23`, `components/VorbereitungenServer.jsx:47`, pg_cron `smart-dauerauftraege` | horloge serveur | A préparée « wartet auf Ja » | HAN | `smart.dauerauftrag_server` ; échelle unique : ligne catalogue `eb9e8e1432` au niveau 4 (`zwilling:alle_sinne_1213`) | JA | 5 |
| J13 | **Veille** « Sag mir, wenn … » | `assistent` | `lib/assistent/veille.js:90`, `modules/smart/gedaechtnisRepository.js` | conditions posées par l'utilisateur | F → cloche | SIN | — | TEIL (cloche, pas file) | — |
| J14 | **Josan warnt vor** | Lage, bande | `modules/assistent/vorwarnen.js:79`, `vorwarnQuellen.js`, `bandVorwarnen.js`, `components/JosanVorwarnung.jsx:39` | veilles, anomalies, indicateurs d'audit, écarts ArbZG | F (phrase dans la Lage du profil qui doit agir) | SIN / STI | `josan.vorwarnen` | TEIL (local, pas publié au serveur) | 7 |
| J15 | **Zuständig** (matrice de responsabilité) | transversal | `modules/assistent/zustaendig.js:60`, `lib/zustaendigkeit.js` | matrice | routage ; « niemand zuständig » = trou | REG (aiguillage) | `josan.zustaendig` | TEIL (le Zwilling a son propre moteur de distribution : `zwilling:eine_verteilung_1213`) | — |
| J16 | **Relais / Staffelstab** | Lage du profil compétent | `lib/assistent/staffelstab.js`, `modules/smart/relaisRepository.js` | refus faute de droit | A (passage de main) | HAN | fiche `smart-staffelstab-lage` | TEIL | 5 |
| J17 | **Verfügbarkeit fragen** | `assistent` → MA | `lib/assistent/verfuegbarkeitAntwort.js:25` | notification au MA | A (question), réponse routée | HAN | `assistent:verfuegbarkeit_fenster_1130` | ISO | — |
| J18 | **Lernen** « War das hilfreich? Ja/Nein » | `assistent` | `lib/assistent/rueckmeldung.js:84`, `modules/assistent/lernenRepository.js:22`, `components/RueckmeldungLeiste.jsx` | jugement de l'utilisateur | M | GED | `josan.lernen` | **ISO** (mémoire non lue par le Zwilling) | (6 manque) |
| J19 | **Gedächtnis** (Verlauf, Favoriten, Wachen) | `assistent` | `lib/assistent/gedaechtnis.js:45`, `modules/smart/gedaechtnisRepository.js` | questions posées | M | GED | fiche `josan-gedaechtnis` | **ISO** | (6 manque) |
| J20 | **Dimensionen in der Antwort** (Vorschau / Erfahrung / Verbunden sous la réponse) | `assistent` | `modules/assistent/dimensionen.js:38`, `components/AntwortDimensionen.jsx:53` | Vorschau, Erfahrung, Verbunden | R | STI | `josan.dimensionen` | TEIL | 7 |
| J21 | **Heute-Reiter / Josan des MA** (Morgen-Briefing, Abendbericht) | `assistent`, MA « Heute » | `lib/assistent/heute.js:25` (`abendTagAusKompass`), `components/HeuteReiter.jsx:41`, `modules/assistent/maHeute.js:37` | Kompass | R | STI | `josan.ma_heute` | TEIL | 7 |
| J22 | **Stimme** (dicter, lire à voix haute) | `assistent` | `modules/assistent/stimme.js:27` | micro du navigateur | entrée / sortie vocale | STI | — | — | — |
| J23 | **Woher? / Herkunft** (« d'où vient ce nombre ») | partout | `modules/assistent/woher.js:41`, `lib/smart/herkunft.js:294`, `modules/smart/components/Herkunft.jsx:40` | table, date, filtre | R | STI / GED | `josan.woher` | TEIL (le « Warum? » du Zwilling est une autre chaîne : `etape5/gesten.js` `warumKette`) | 7 |
| J24 | **Katalog** « Was kann ich dich fragen? » | `assistent` | `lib/smart/katalog.js`, `katalogZiel1214.js`, `modules/smart/components/KatalogSchirm.jsx:53` | profil | R (liste) | STI | fiche `josan-katalog-ziel-1214` | TEIL | 7 |
| J25 | **Josan im Tagesbericht** (proposition du soir « In den Tagesbericht ») | `tagesbericht` | `modules/tagesbericht/josan.js`, `components/JosanAbendKarte.jsx:34` | livre des ordres | P | VSL | `tagesbericht:josan` | ISO | — |
| J26 | **Morgen / Abend** (« par où commencer », « fait / ouvert / demain ») | Lage | `lib/assistent/morgen.js:141` (`morgenLage`), `abend.js:51`, `modules/smart/morgenAbend.js` | Kompass du profil | R | STI | `smart.morgen_abend` | TEIL (lit la file ; donc la file serveur si clé 1 allumée) | 1, 7 |

### A2. Couche Smart (vue `lage`, `bilanz`, Kompass, Dossier, etc.) — 14 briques

| # | Nom (UI) | Module / vue | Fichier(s):ligne | Lit | Produit | Organe | Clé | Relié | Anschl. |
|---|---|---|---|---|---|---|---|---|---|
| S1 | **Kompass** (Entscheidungs-File, ~36 règles) | `lage`, chaque écran | `lib/entscheidungen.js:1303` (`entscheidungen`), `:1361` (`entscheidungenFuer`), `lib/kompass.js` | toutes les sources de l'app | F `<regel>:<key>` avec titulaire, Frist, condition de clôture | SIN (moyeu) | toujours | **JA — c'est le cœur de la file** ; fusionnée avec la file serveur | 1 |
| S2 | **Später / Nicht so** | Kompass | `lib/smart/aufschub.js` | geste de l'utilisateur | M (report, refus) | GED | — | **ISO** (gardé sur l'appareil) | (1 manque) |
| S3 | **„Josan denkt mit"** (bande / Beifahrer) | chaque écran | `lib/smart/beifahrerPlan.js:170`, `beifahrer.js`, `beifahrerMitarbeiter.js`, `modules/smart/bandSieben.js:108` | Kompass, Erfahrung, plan | 1–3 phrases, chacune avec sa dimension | STI | `smart.band_sieben` | TEIL (doublée par la bande Zwilling `ZwillingModulBand`) | 7 |
| S4 | **Lage** (écran d'accueil par profil) | `lage` | `lib/smart/lage.js:141` (`lageFuer`), `modules/smart/components/Lage.jsx:376`, `LageKetten.jsx:27`, `LageZiele.jsx:53`, `LageMitarbeiter.jsx` | Kompass, horizons, Ketten, Ziele | R | STI | `smart.ziele_44` | **JA** : héberge ZwillingAccueil, Mein Regelkreis, Radar court, Ablauf-Kontrolle | 6, 7 |
| S5 | **Startseite / startTag** | accueil | `lib/smart/startseite.js:26`, `startTag.js` | journée | R | STI | — | TEIL | 7 |
| S6 | **Verbunden** (8 objets) → **Faden des Objekts** | partout | `lib/smart/verbunden.js:1197`, `modules/smart/components/VerbundenPanel.jsx:106`, `VerbundenKnopf.jsx`, `zwillingRegler/conceptReste/faden.js` | personne, Baustelle, Schicht, LN, Fahrzeug, Monat, Dossier, Dokument | R | STI / GED | `smart.verbunden_alle`, `zwilling:concept_reste_1213` | TEIL | 7 |
| S7 | **Dossier** (Entscheidungsdossier : offen / aufgeschoben / erledigt) | Smart | `lib/smart/dossier.js:307`, `dossierBestand.js`, `modules/smart/components/DossierSchirm.jsx:294` | un fait | M | GED | `schreib_zeile.dossiers`, fiche `smart-dossier-link-sicht` | TEIL (le concept veut toute décision du régulateur dans un dossier) | 6 |
| S8 | **Bilanz** « Was hat Josan diese Woche verhindert? » + **Gerettete Stunden** | `bilanz` | `lib/smart/bilanz.js:88`, `bilanzWoche.js`, `modules/smart/components/BilanzWoche.jsx:29`, `zwillingRegler/r36/BilanzStunden.jsx`, `r36/bilanzGemessen.js`, `r36/BilanzGemessen.jsx:90` | photos hebdo de la file ; `state:ist` confirmé | M (cas, heures mesurées) | GED | `smart:bilanz_luecke`, `zwilling:raccord_36_1213`, `zwilling:bilanz_gemessen_1213` | JA | 6 |
| S9 | **Wörterbuch der Maison** | Smart | `lib/smart/woerterbuch.js`, `modules/smart/woerterbuchRepository.js`, `components/WoerterbuchSchirm.jsx:25` | propositions de mots | M (vocabulaire accepté par l'Admin) | GED | — | **ISO** (aucun lecteur hors de son écran trouvé) | (6 manque) |
| S10 | **Radar** (dimension, dernier Audit-Probe par chantier) | `lage` | `modules/smart/radarRepository.js:22`, `zwillingRegler/r36/RadarKurzKarte.jsx`, `r36/gedaechtnis.js` (`radarKurz`) | serveur, Audit-Probe | F (score, lacunes) | SIN | `smart.radar_lage`, `zwilling:raccord_36_1213` | JA (« Le Radar entre dans la Lage ») | 6 |
| S11 | **Ziele** (Lage) | `lage` | `modules/smart/lageZiele.js`, `components/LageZiele.jsx:53` | objectifs | R | STI | `smart.ziele_44` | TEIL (le Soll vit aussi dans le Regler : deux endroits) | — |
| S12 | **Auftragsbuch serveur / Später** | Smart | `modules/smart/auftragRepository.js` | ordres | M | GED / HAN | fiche `smart-auftragsbuch-server` | TEIL | 5 |
| S13 | **Tagesvers** | accueil | `modules/smart/tagesvers.js:12` | rien | phrase du jour | STI (décor) | — | — | — |
| S14 | **Dimensionen SMART** (7 dimensions : Zwilling, Vorschau, Assistent, Erfahrung, Kompass, Kette, Radar) | transversal | `lib/smart/dimensionen.js` | règles | étiquette de chaque fait | REG | — | JA (chaque règle a sa dimension) | — |

### A3. Planungsassistent et Disposition (vue `plan`) — 15 briques

| # | Nom (UI) | Module / vue | Fichier(s):ligne | Lit | Produit | Organe | Clé | Relié | Anschl. |
|---|---|---|---|---|---|---|---|---|---|
| P1 | **Zu tun** (onglet du Planungsassistent) | `plan` | `lib/planung/zuTunGruppen.js:32`, `modules/einsatzsteuerung/sollZuTun.js`, `components/PlanungsPanel.jsx:63` | semaine, absences, documents, Sollbesetzung, adresses | F | SIN | — | TEIL (entre dans le Kompass) | 1 |
| P2 | **Vorschlag** (Woche / Tag / Schicht vorschlagen) | `plan` | `lib/planung/wochenVorschlag.js:62`, `PlanungsPanel.jsx:63`, `vorschlagZeilen.js` | dispo, documents, distances, stratégie | P (brouillon en diff, raisons, 3 suivants) | VSL | — ; `zwilling:alle_sinne_1213` (manques → file), `zwilling:q3_konzept_1213` (Soll de couverture `q3/abdeckung.js`), `zwilling:raccord_36_1213` (« Lücke in Stunden ») | **JA** | 2, 3 |
| P3 | **Kandidaten-Rang** (AssistentPanel, onglet « Wirkung ») | `plan` (Kasten) | `lib/planungsAssistent.js`, `planungsErklaerung.js`, `planungsVorschlaege.js`, `modules/einsatzsteuerung/components/AssistentPanel.jsx:130` (publie l.195), `zwillingRegler/r36/klassement.js`, `notationImRang.js` | candidats, trajet, lit, matériel, LV, notation, leçons | P (rang + pourquoi) | VSL | `zwilling:raccord_36_1213`, `zwilling:ort_im_rang_1213`, `zwilling:notation_im_rang_1213` (éteinte : décision RH de la propriétaire) | **JA** | 2, 3, 6 |
| P4 | **Planungsstil** (le style du planificateur) | `plan` | `lib/planungsstil.js:112` | 4 semaines de choix | M | GED | — | **ISO** (lu seulement par `planungsVorschlaege.js`) | (6 manque) |
| P5 | **Strategie** (Ausgewogen, Zuerst wer sich gemeldet hat, die erfahrensten, die günstigsten, Gleichmäßig, Plan möglichst wenig ändern, Eigene Gewichtung) + **Reihenfolge der Vorschläge** | `plan` | `modules/einsatzsteuerung/logic.js:4144` (`STRATEGIE_LABEL`), `lib/planung/dispoReihenfolge.js`, `components/BaremEditor.jsx` | — | réglage | VSL (réglage) | — | ISO (pas dans le Regler) | — |
| P6 | **Ersatz vorschlagen / Was wäre wenn / Vergleich / Fairness** | `plan` | `lib/planung/wochenLots.js:59`, `components/PlanungsVergleich.jsx:29` | plan | S (remplaçant avec coût, deux variantes, barre d'équité) | SIM | — | **ISO** (simulateur propre ; le concept veut la copie commune) | (4 manque) |
| P7 | **Plan per Satz** (« Plane Hanau am Montag, 22 bis 6 … ») | `plan`, Josan | `lib/planung/planSatz.js:38`, `satzPost.js` | phrase | P (brouillon) | HAN | — | TEIL (via Josan) | 5 |
| P8 | **Diese Woche prüfen** (Zwilling-Blase) | `plan` | `modules/einsatzsteuerung/wochePruefen.js:35`, `components/WochePruefen.jsx:69`, `zwillingBlase.js`, `zwillingWocheSchalter.js` | postes ouverts → `lib/zwilling/machbarkeit.js` | S | SIM | `smart.zwilling_woche` | TEIL (réutilisé par le Vorausblick `q3/vorausO2.js`) | 4 |
| P9 | **Zwilling starten** (mode simulation du Wochenplan : « Änderungen wirken sofort » / « Zwilling aktiv — keine Benachrichtigungen, bis du fertig stellst ») | `plan` | `legacy/App.jsx:11846` (`simulationAnlegen`, `simulationMarkieren`), `modules/einsatzsteuerung/zwillingBlase.js` | copie du plan | S (bac à sable, reprise) | SIM | — (Wortlaut 455) | **ISO — homonyme !** Ce « Zwilling » est un bac à sable du plan, pas le jumeau | (4 manque) |
| P10 | **Kontingent nach Vertrag** | `plan` | `lib/planung/vertragsKontingent.js:77`, `components/KontingentPanel.jsx:32` | contrat, semaine | F (dépassement), Freigabe | SIN | `planung:vertrag_kontingent_1119`, `_durchgehend_1120` | TEIL (le Vertrag est une source du Soll du maillon 1) | 1 |
| P11 | **Sollbesetzung / ArbZG-Tor / Schutz bestätigter Schicht** | `plan` | `lib/sollBesetzung.js:28`, `lib/arbzgSchreiben.js`, `lib/planung/bestaetigteSchichtSchutz.js` | fonctions, ArbZG | F (Schicht rouge), refus d'écriture | SIN / garde-fou des mains | `planung:arbzg_streng` | TEIL (faits dans le Kompass) | 1 |
| P12 | **Impakt / Konsequenzen / Wirkung vorab** (aperçu avant d'enregistrer) | `plan`, formulaires | `lib/impakt.js:28`, `lib/konsequenzen.js:30`, `zwillingRegler/etape5/impakt.js`, `ImpaktVorschau.jsx`, `vorSpeichern/WirkungVorab.jsx`, `impaktMehr/impaktMehr.js` | changement en cours | S (qui est touché, combien d'heures, quelles conditions passent au rouge) | SIM | `zwilling:modul_band_1213`, `concept:impakt_vor_speichern` | JA | 4, 7 |
| P13 | **Plan senden → Mitgezogen** (Kinaxis : le plan envoyé fait relire Unterkunft, Material, FG, Fuhrpark, Projekte) | `plan` | `components/PlanSendenKnopf.jsx`, `zwillingRegler/q3/mitziehen.js`, `nachziehen.js`, `fuhrparkMit.js`, `Mitgezogen.jsx`, `q5t7/planLv.js` | plan envoyé | F (ce qui change pour chaque module), événement `planaenderung` | STÖ + VSL | `zwilling:q3_konzept_1213`, `zwilling:ein_zustand_1213`, `zwilling:q5_t7_1213` | JA | 1, 3 |
| P14 | **Autopilot Planung** « Heute automatisch erledigt: n » ; Tausch automatique | `plan` | `modules/autopilotPlanung/AutopilotPlanKarte.jsx:63`, `tauschAuto.js` (`TAUSCH_AUTO_FREIGEGEBEN = false`), `schalter.js` | RPC `autopilot_planung_heute` | A seule (main dorée) | HAN | `autopilot:plan_1214` + `zwilling:autopilot_1214` | JA (le Tausch reste humain par décision du 11.08) | 5 |
| P15 | **Adress-Vorschlag** | `plan` | `modules/einsatzsteuerung/adressVorschlag.js` | adresse saisie | P | VSL | — | ISO | — |

### A4. Ketten (Handlungsketten) — 6 briques

| # | Nom (UI) | Module / vue | Fichier(s):ligne | Lit | Produit | Organe | Clé | Relié | Anschl. |
|---|---|---|---|---|---|---|---|---|---|
| K1 | **Ketten** (un « Ja » → étapes gardées ; Abbrechen, Schritt wiederholen) | Lage, `plan` | `lib/ketten/kette.js:152`, `repository.js` (`state:ketten`), `eineHand.js`, `modules/ketten/steuerung.js` | dossier, garde-fous | A (étapes) | HAN | — ; `zwilling:alle_sinne_1213` (une seule main : niveau de la ligne `<kette>#n`) ; `zwilling:ablauf_kontrolle_1213` (comparée à son modèle) | JA | 5 |
| K2 | **Ersatz vorbereiten / Ersatz-Simulation / Ersatz abgelehnt** | `plan` | `modules/ketten/components/ErsatzVorbereiten.jsx:78`, `ErsatzSimulation.jsx:20`, `ErsatzAbgelehnt.jsx`, `lib/ketten/abwesenheit.js`, `planErsatz.js`, `ersatzAbgelehnt.js` | absence → 6 étapes | S (« n Konflikte ») puis A | SIM + HAN | `ketten:ersatz_abgelehnt_1130` | TEIL (lit les leçons via `r36/LehrenNebenan` ; simulation propre) | 4, 5, 6 |
| K3 | **Ketten Neuer Auftrag / Baustellenende / Aufnahme / Audit-Probe** | Projekte, Stammdaten, Verwaltung, QM | `lib/ketten/neuerAuftrag.js`, `baustellenende.js`, `aufnahme.js`, `auditProbe.js` | événement | A | HAN | — | TEIL (les événements démarrent les Abläufe du Netz, pas ces Ketten) | 5 |
| K4 | **Erneuerung** (un document qui expire propose sa chaîne) | Verwaltung | `lib/ketten/erneuerung.js:143`, `components/ErneuerungVorschlaege.jsx:28` | échéances | P | VSL | — | TEIL | — |
| K5 | **Kette → Kompass** (`kette_schritt_wartet`) | Kompass | `lib/ketten/ketteKompass.js:80` | étapes | F | REG | fiche `smart-kette-kompass` | JA | 1 |
| K6 | **Kette veraltet** | Ketten | `lib/ketten/veraltet.js` | dossier ancien | F | SIN | — | TEIL | — |

### A5. Le Zwilling lui-même (vues `zwilling_regler`, `mein_zwilling`, Lage) — 30 briques

| # | Nom (UI) | Module / vue | Fichier(s):ligne | Lit | Produit | Organe | Clé | Relié | Anschl. |
|---|---|---|---|---|---|---|---|---|---|
| Z1 | **Gemeinsamer Zustand** (file serveur commune) | coque | `modules/zwillingZustand/zustand.js` (`faktAlsEintrag` l.37), `laden.js` (`useZwillingZustand`) | `zwilling_fakten_lesen` toutes les 2 min + temps réel | F (une seule file) | REG | `zwilling:ein_zustand_1213` | cœur | 1 |
| Z2 | **Brücke der Assistenten** (constats → file, empreinte, ids hachés) | coque | `modules/zwillingZustand/assistenten.js:24` (`assistentAbgleichen`), `:48` (`useAssistentMelden`), `sinnAbgleichen` | constats des assistants | F | REG | `zwilling:ein_zustand_1213`, `zwilling:alle_sinne_1213` | cœur | 2 |
| Z3 | **Ereignisse** (Störungen du ch. 13) : Neuer Auftrag, Baustellenende, Aufnahme, Nachweis läuft ab, Planänderung, Ausfall (Schicht découverte), LN abgelehnt, Problem im Chat, Störung melden (Sperrpause / Panne), Sicherheitsrisiko, Arbeitsunfall | partout | `zwillingZustand/n3Emittenten1213.js`, `planAenderung.js`, `ausfall.js`, `assistenten.js` (`lnAbgelehntEreignisse`), `zwillingRegler/q2/chatProblem.js`, `conceptReste/StoerungMelden.jsx`, `verwaltung/autopilot/sicherheit.js` | gestes des écrans | F « blitz » adressé à tous les profils touchés | STÖ | `zwilling:ein_zustand_1213`, `n3:q2_reste_1213`, `zwilling:q2_konzept_1213`, `zwilling:concept_reste_1213`, `autopilot:verw_1214` | JA | 1 |
| Z4 | **Kette der Stunde** (7 maillons Beauftragt → Geplant → Bestätigt → Durchgeführt → Nachgewiesen → Freigegeben → Bilanz) + **8 Bedingungen** | `zwilling_regler`, Lage | `zwillingRegler/stundenKette.js:32` (`GLIEDER`), `:43` (`BEDINGUNGEN`), `components/StundenKette.jsx:244` | plan, LN, Soll (6 sources) | F (pertes, goulot, heures bloquées) | REG | `zwilling:stundenkette_1213` | cœur | — |
| Z5 | **Messung + Schätzung + Beobachter** (observateur : LV dès le plan confirmé ; maillons 4–5 estimés) | Regler | `zwillingRegler/messung/*.js`, `messung/schaetzung.js`, `kettePremium/lvBeobachter.js`, `q6/beobachter.js`, `conceptReste/totzeit.js` | historique `zwilling_kette_woche`, temps mort | V « geschätzt » | VOR | `zwilling:messung_alles_1213`, `zwilling:q6_konzept_1213` | JA | — |
| Z6 | **Leitstand** (4 tuiles, exceptions par heures, curseur Vorwoche / diese / nächste Woche) | `zwilling_regler` | `zwillingRegler/leitstand/Leitstand.jsx:337`, `ausnahmen.js`, `leitstandPremium/*` | file, chaîne | F classés + 2–3 options | REG / STI | `zwilling:leitstand_voll_1213` | cœur | — |
| Z7 | **Regler / Eine Seite** (Soll, Fristen, Szenarien, Selbstständigkeit sur une page) | `zwilling_regler` | `etape7/ReglerSeite.jsx`, `eineSeite/EineSeite.jsx:50`, `reglerPremium/*` | Soll, paramètres | réglage | REG | `zwilling:regler_1213`, `zwilling:regler_eine_seite_1213` | cœur | — |
| Z8 | **Regelschleife** (le levier qui aide le goulot, jusqu'à disparition de l'écart) + **Aktoren** (chaque option nomme sa ligne du catalogue) | Regler | `q1Konzept/regelschleife.js`, `RegelSchleife.jsx:48`, `q1Konzept/aktoren.js` | goulot mesuré | P / A | REG / HAN | `zwilling:q1_konzept_1213` | JA | 5 |
| Z9 | **Engpass führt** (le goulot réordonne les listes des Abläufe) | Lage | `q2rest/engpassFuehrt.js`, `EngpassKarte.jsx` | goulot | priorité | REG | `n3:q2_reste_1213` | JA | 3 |
| Z10 | **Gemeinsamer Simulator** : Frist, Vertretung, Personal fällt aus (« drei Sipo krank »), Baustelle fällt aus, Ablauf-Ausfall (Netz), Fahrgemeinschaft, Neue Baustelle ; « Und wenn? » depuis chaque écran ; Hebel-Rejeu, Frist-Rejeu, Woche nachspielen, Einstellen | `zwilling_regler`, chaque bande | `leitstand/simulator.js`, `q2/neueBaustelle.js`, `q6/simAbsicht.js`, `q6/HebelRejeu.jsx:18`, `q2/FristRejeu.jsx:76`, `q2/WocheNachspielen.jsx:36`, `q6/einstellen.js`, `etape5/WasWaerePanel.jsx:138`, `etape5/wasWaereRechnen.js` | copie du plan, RPC `zwilling_szenario_vorschau` | S (deux colonnes « heute / simuliert ») | SIM | `zwilling:leitstand_voll_1213`, `zwilling:q6_konzept_1213`, `zwilling:q2_konzept_1213` | JA | 4 |
| Z11 | **Ersatz nach Wirkung / Ausfall · drei Optionen** | Leitstand, Abwesenheit | `zwillingRegler/verhalten/ersatzNachWirkung.js`, `q6/ErsatzOptionen.jsx`, `q6/AusfallUebernehmen.jsx:20`, `q2/abwesenheitErsatz.js`, RPC `zwilling_ersatz_optionen` | absence, charge de la semaine | P classées | VSL | `zwilling:q6_konzept_1213`, `zwilling:q2_konzept_1213` | JA | 3 |
| Z12 | **Alle Vorschläge nach Wirkung** (une liste unique de plusieurs modules) | `plan` (onglet Vorschlag) | `q3/alleVorschlaege.js`, `q3/AlleVorschlaege.jsx` | propositions ouvertes | P classées | VSL | `zwilling:q3_konzept_1213` | JA | 3 |
| Z13 | **Vorausblick** (4 semaines de couverture, pièces qui expirent avant une Schicht, LV bis Ende, Machbarkeit, Kraftstoff, absences prévues, « du fait à la prévision ») | Lage, Regler | `etape6/vorausblick.js`, `etape6/components/Vorausblick.jsx:105`, `q3/vorausO2.js`, `q2/abwesenheitPrognose.js`, `q6/prognose.js`, `q6/vorausblick.js` | `bedarfsprognose`, `vorschauAblauf`, `alarmZentrale`, `wochePruefen`, `wochenPrognose` | V | VOR | `zwilling:ablauf_kontrolle_1213` + `zwilling:alle_sinne_1213`, `zwilling:q3_konzept_1213`, `zwilling:q2_konzept_1213`, `zwilling:q6_konzept_1213` | JA | 7 |
| Z14 | **Ablauf-Kontrolle** (étape sautée, en retard, titulaire absent sans Vertretung) | Lage | `etape6/kontrolle.js`, RPC `zwilling_ablauf_kontrolle` | Abläufe et Ketten | F + « Warum? » | SIN | `zwilling:ablauf_kontrolle_1213` | JA | — |
| Z15 | **Prognose gegen Ist** + **Fünfte Schleife · lernt jeden Monat** + **Querwirkung** | Regler | `q2rest/prognoseIst.js`, `PrognoseIstKarte.jsx`, `leitstand/lernen.js`, `leitstand/ReglerF2b.jsx` | prévisions gardées, `zwilling_kette_woche` | M + P (facteur de correction, nouveau Soll) | GED | `n3:q2_reste_1213`, `zwilling:leitstand_voll_1213` | JA | 6 |
| Z16 | **Schwellen-Vorschläge** (« Vier Wochen gehalten — Vorschlag: enger stellen auf ») | Regler | `q2rest/schwellenVorschlag.js`, `SchwellenVorschlaege.jsx` | rejeu 4 semaines | P (jamais appliqué sans Ja) | GED / VSL | `n3:q2_reste_1213` | JA | 6 |
| Z17 | **Mein Regelkreis** (boucle du profil, 3 actions par heures débloquées) | Lage | `etape4/profilRegelkreis.js`, `ProfilRegelkreis.jsx:64` | file du profil | R | STI | `zwilling:profil_regelkreis_1213` | JA | 7 |
| Z18 | **Zwilling-Band** + 6 gestes (état, aperçu d'impact, tri par effet, « Warum? », « Und wenn? », fil de l'objet) | chaque module | `etape5/ZwillingModulBand.jsx:122`, `gesten.js`, `modulKarte.js`, `regelAusloeser.js`, `zwillingStand.js` | monde mesuré déposé par la coque | R | STI | `zwilling:modul_band_1213` | JA | 7 |
| Z19 | **Modul-Verhalten** — 67 comportements « Zwilling · … » du ch. 6 (registre) | tous les modules | `zwillingRegler/verhalten/register.js` (67 entrées ; `dokumentation_leitfaeden` = `codiert: false`) | chacun son module | F / V / P | divers | `zwilling:modul_verhalten_1213` | JA (66/67 codés) | 2, 7 |
| Z20 | **Band handeln** (la bande agit : ex. `ln_fehlt` → première demande de LN seule) | bande | `verhalten/bandHandeln.js`, `bandHandlungLn.js`, `useBandHandeln.js` | fait de la file | A (main dorée) | HAN | `zwilling:modul_verhalten_1213` | JA | 5 |
| Z21 | **Selbstständigkeit 1–5** (un réglage par domaine ; Lohn toujours 1) + **Stufe 5 Beobachter** | Regler | `zwillingRegler/selbst/selbst.js`, `SelbstWahl.jsx:81`, `stufe5/stand.js`, `Stufe5Zeile.jsx:46` | RPC `zwilling_selbststaendigkeit_*` | réglage de l'autonomie | HAN / REG | `zwilling:autopilot_1214`, `zwilling:stufe5_1213` | JA | 5 |
| Z22 | **Übung mit der Vorwoche** | Regler | `uebung/vorwocheUebung.js`, `VorwocheUebung.jsx:45`, `vorwocheEntscheidungen.js` | chaîne mesurée de la semaine close | S (questions d'entraînement) | SIM | `zwilling:vorwoche_uebung_1213` | JA | 4 |
| Z23 | **Übungswelt** (tutoriel ↔ simulateur unique, mode « training ») | Tutorial | `zwillingRegler/leitstand/uebungswelt.js`, `lib/tutorial/welt.js` | monde de démo | S (rien n'est écrit) | SIM | `zwilling:leitstand_voll_1213` | JA | 4 |
| Z24 | **ZwillingAccueil** (poids du profil dans la boucle générale + Mein Zwilling dans la Lage) | Lage | `zwillingRegler/raccord7/ZwillingAccueil.jsx`, `raccord7/stimme.js` (`profilGewicht`) | file entière | R | STI | `zwilling:raccord_7_1213` | JA | 7 |
| Z25 | **StimmeGesamt** (Josan-Knopf sur un écran sans bande) | tiroir | `raccord7/StimmeGesamt.jsx` | file du profil | R + meilleure action | STI | `zwilling:raccord_7_1213` | JA | 7 |
| Z26 | **Vertretung-Vorschlag** (profil voisin du même domaine) | Regler | `zwillingRegler/vertretungVorschlag.js` | catalogue | P | VSL | `zwilling:katalog_ueberall_1213` | JA | — |
| Z27 | **Eine Verteilung** (qui reçoit quel fait : catalogue, Vertretung, profil principal seul) | coque | `lib/entscheidungen.js:1410`, fiches `zwilling-eine-verteilung-1213`, `zwilling-katalog-verteilung-1213` | catalogue | routage | REG | `zwilling:eine_verteilung_1213`, `zwilling:katalog_verteilung_1213` | JA | 1 |
| Z28 | **Diagnose-Zwilling** (santé du Zwilling : fraîcheur, erreurs, prévision contre réel) | `diagnose` | `zwillingRegler/verhalten/diagnoseZwilling.js`, `DiagnoseZwilling.jsx` | mesures | F | SIN | `zwilling:modul_verhalten_1213` | JA | — |
| Z29 | **Ereignis-Start** (« Vom Ereignis gestartet » : l'Ablauf démarré par un événement) | Lage | `q2rest/ereignisStart.js`, `EreignisStartKarte.jsx`, migration `20261213661000` | journal des événements | A (démarrée ou « wartet auf Ja ») | HAN | `n3:q2_reste_1213` | JA | 5 |
| Z30 | **Bilanz Plan** / **Tempo** / **Ziele des Tages** / **Abschluss-Hindernisse** (ce qui bloquera le Monatsabschluss) | Regler, Lage | `q3/bilanzPlan.js`, `q5t7/tempo.js`, `q2/zieleDesTages.js`, `q2/abschlussHindernisse.js` | chaîne, file | V / R | VOR / STI | `zwilling:q3_konzept_1213`, `zwilling:q5_t7_1213`, `zwilling:q2_konzept_1213` | JA | 7 |

### A6. Josan-Netz (serveur) et Tagesbericht (vues `tagesberichte_team`, `tagesbericht`, `mein_zwilling`) — 16 briques

| # | Nom (UI) | Module / vue | Fichier(s):ligne | Lit | Produit | Organe | Clé | Relié | Anschl. |
|---|---|---|---|---|---|---|---|---|---|
| N1 | **Signal-Register / Verdrahtung / Katalog-Fusion** (48 Abläufe + 81 Ketten du code) | serveur | `lib/zwilling/signalRegister.js`, `verdrahtungKern.js`, `katalog.js`, `katalogFusion.js`, `signalEinmal.js` | règles du Kompass + `VORRAT_STANDARD` | signal (sonne une fois par personne) | REG | `zwilling:kette_fusion_1204` | JA (le Netz est devenu le moteur ; file commune via clé 1) | 1 |
| N2 | **Vorschläge des Netzes** | `tagesberichte_team` | `lib/zwilling/netzLauf.js`, edge `supabase/functions/netz-vorschlaege`, `modules/tagesbericht/components/NetzVorschlaege.jsx:31`, `netzVorschlaege.js` | `tagesbericht_netz_lage` | P (démarrer un Ablauf) | VSL | `tagesbericht:netz` | JA | 1, 5 |
| N3 | **Stufen 0–3** / « Alles auf Stufe 3 außer Lohn » / **Pause fragt** | Netz | `modules/tagesbericht/stufe3Vorschlag.js`, `pauseFragt.js`, RPC `netz_motor_stufe` | niveau par Ablauf | A (0 Aus, 1 Vorschlagen, 2 Auto mit Einspruch, 3 Auto) | HAN | `netz:stufe3_vorschlag_1204`, `netz:pause_fragt_1204` ; échelle unique via `zwilling:alle_sinne_1213` | JA | 5 |
| N4 | **Einstellung testen** (Rejeu 4 semaines réelles, deux réglages) | Netz, Regler | `modules/tagesbericht/rejeuReglage.js`, `rejeuGlobal.js`, `lib/zwilling/reglerSimulation.js`, `reglerSimulationSchnell.js`, `modules/zwillingRechner/*.worker.js` | `netz_zwilling_verlauf` pseudonymisé | S | SIM | `zwilling:rejeu_reglage_1203`, `zwilling:rejeu_global_1204` | TEIL (repris en lignes par `simulator.js` `einstellungZeilen`) | 4 |
| N5 | **Was wäre, wenn?** (Netz : quelqu'un tombe) | Netz | `modules/tagesbericht/wasWaere.js`, `wasWaereKomplett.js` | catalogue + Vertretung | S | SIM | `zwilling:was_waere_1203`, `_komplett_1204` | JA (sorte `ablauf_ausfall` du simulateur commun) | 4 |
| N6 | **Das Netz lernt** (retards médians, escalades, étapes déplaçables → brouillons) | Netz | `modules/tagesbericht/zwillingLernen.js`, `zwillingLernenKomplett.js`, `zwillingEntwurf.js` | historique | M + P (jamais appliqué seul) | GED | `zwilling:lernen_1203`, `_komplett_1204` | TEIL | 6 |
| N7 | **Entlastung Einsatzleitung / Mein Teil des Netzes** | Netz | `entlastung.js`, `qvLesen.js`, `zwillingQv2.js` | étapes EL | S | SIM | `zwilling:qv2_entlastung_1203` | TEIL | 4 |
| N8 | **Messung des Netzes** | Netz | `netzMessung.js` | `netz_messung` | F (phrases) | SIN | `zwilling:messung_1203` | TEIL | — |
| N9 | **Leitstand / Cockpit / Profil-Verteilung / Verteilung** (Netz) | Netz | `netzLeitstand.js`, `netzCockpit.js`, `profilVerteilung.js`, `zwillingVerteilung.js`, `cockpitAlle.js` | serveur | R | STI / REG | `zwilling:leitstand_1201`, `netz:cockpit_1202`, `netz:profil_verteilung_1207`, `zwilling:verteilung_1204` | TEIL (deuxième poste de contrôle à côté du Leitstand Z6) | — |
| N10 | **Signal-Regler / Kanal / Schwelle / Eskalation / Funktion / Schritt-Steuerung / Tempo** | Netz | `signalRegler.js`, `signalKanal.js`, `signalSchwelle.js`, `eskalationKette.js` (Erinnerung → Vertretung → Leitung → GF), `funktionRegler.js`, `schrittSteuerung.js`, `steuerungTempo.js` | — | réglages | REG | `zwilling:*_1204`, `netz:signal_kanal_1204` | JA | — |
| N11 | **Mein digitaler Zwilling** (+ Fokus, Tag) | `mein_zwilling` | `modules/tagesbericht/components/MeinZwilling.jsx:64`, `meinZwillingFokus.js`, `meinZwillingTag.js` | fonctions du jour | R | STI | `zwilling:mein_zwilling_1205`, `zwilling:mein_fokus_1208` | JA (monté dans la Lage par Z24) | 7 |
| N12 | **Tagesbericht Lernen** (textes récurrents → tâches fixes proposées) | `tagesbericht` | `modules/tagesbericht/lernen.js` | champs Erledigt / Geplant | P | GED | `tagesbericht:lernen` | ISO | — |
| N13 | **Ziele / Zielgespräch / Fristen / Diktat** (Tagesbericht) | `tagesbericht` | `ziele.js`, `zielgespraech.js`, `fristen.js`, `diktat.js` | — | R / M | STI / GED | `tagesbericht:ziele`, `tagesbericht:diktat` | ISO (objectifs distincts du Soll du Regler) | — |
| N14 | **Wochenvorrat** « Vorschläge aus dem Cockpit » | `tagesberichte_team` | `modules/tagesbericht/vorrat.js`, `components/WochenVorrat.jsx`, `vorratRuhe.js` | cockpit | P | VSL | `tagesbericht:vorrat_ruhe` | TEIL | — |
| N15 | **Vertretung / Übergabe** (Tagesbericht D) | `tagesberichte_team` | `vertretungQuelle.js`, `uebergabe.js`, `uebergabeQuittung.js` | fenêtres d'absence | A (passage) | HAN | — | TEIL | 5 |
| N16 | **Draht-Vorschläge** (liens proposés à la propriétaire, oui / non / correction) | — | `lib/zwilling/drahtVorschlaege.js` | recherche 28.11 | P à la propriétaire | VSL | — | **pointillé** (questions, rien n'est appliqué) | — |

### A7. Assistants des modules métier — 58 briques

| # | Nom (UI) | Module / vue | Fichier(s):ligne | Lit | Produit | Organe | Clé | Relié | Anschl. |
|---|---|---|---|---|---|---|---|---|---|
| **Lohn** | | | | | | | | | |
| L1 | **Lohn-Prüfassistent** (~18 types de causes, rôle responsable, ne corrige jamais) | `lohn` (Lohnprüfung) | `modules/lohn/pruefassistent.js:512` (`PRUEF_URSACHE`), `components/PruefassistentPanel.jsx:38` (publie l.101), `zwillingZustand/lohnPruefung.js` | données de paie du mois (lues par l'écran seul) | F (code + rôle, **jamais un montant**) | SIN | `lohn:pruef_vorschuss_faellig`, `lohn:pruefassistent_mineurs` ; `zwilling:lohn_pruefung_1213` + `alle_sinne` + `ein_zustand` | **JA** (règle protégée `lohn_pruefung` : seulement ses titulaires) | 2 |
| L2 | **Klärung** (cas à résoudre avec l'EL) | `lohn` | `modules/lohn/klaerung.js` | mois | F | SIN | — | ISO (paie : hors boucle voulu) | — |
| L3 | **Büro-Plausi** (avant que l'argent bouge) | `lohn` | `modules/lohn/bueroPlausi.js:43` | heures, dates | F | SIN | `lohn:algo_okt_1114` | ISO | — |
| L4 | **Vormonatsvergleich** | `lohn` | `modules/lohn/vormonatVergleich.js:9` | mois précédent | F | SIN | — | ISO | — |
| L5 | **Lohn ≈** (bandeau d'estimation du Wochenplan) | `plan` | `lib/lohnWocheSchaetzung.js` | plan | V | VOR | — | ISO | — |
| **LN et Projekte** | | | | | | | | | |
| LN1 | **LN-Prüfscore** (seulement les écarts, priorité, potentiel de recette) | `ln` | `modules/ln/pruefscore.js:53`, `components/LnPruefPanel.jsx:38` (publie l.75) | LN vs plan / Durchführung | F | SIN | `zwilling:ein_zustand_1213` | **JA** | 2 |
| LN2 | **LN Postfach-Radar** (LN attendus non arrivés) | `ln` | `modules/ln/postfachRadar.js:92`, `components/LnPostfach.jsx:136` (publie l.235) | Schichten confirmées | F `ln_fehlt` → maillon 5 | SIN | `zwilling:ein_zustand_1213` | **JA** | 2 |
| LN3 | **LN abgelehnt** (événement) | `ln` | `LnPruefPanel.jsx:76` | statut LN | F « blitz » | STÖ | `zwilling:ein_zustand_1213` | JA | 1 |
| LN4 | **LN Vorbereitung** (seulement sur demande) | `ln` | `components/LnwVorbereitung.jsx:83`, `lib/lnPapier.js` | plan, Durchführung | A (brouillon) | HAN | `ln:vorbereitet_nur_auf_wunsch` | TEIL (comportement `ln_vorbereitet_geprueft`) | 5 |
| LN5 | **LN-Versand** (envoi automatique planifié, lundi 08:00, aperçu complet) | `projekte` | `modules/projekte/lnVersand/*`, edge `ln-mail`, pg_cron `ln-mail` | LN libérés | A seule (main dorée) | HAN | `ln:mail_ms_1203`, `ln:versand_vorschau_voll_1212` | TEIL (pas rattaché à l'échelle unique, à vérifier) | (5) |
| LN6 | **LN-Optimierung** (7 propositions tirées du rejeu de 117 LN) | `ln` | `lib/lnOptimierung.js` | LN 2026 | P | VSL | constantes nommées | ISO | — |
| LN7 | **Rechnung-Abgleich** « Vorschläge (passt zur Baustelle) » | `ln` | `modules/ln/components/RechnungAbgleich.jsx` | facture ↔ Baustelle | P 1:1 | VSL | — | ISO | — |
| LN8 | **LN-Abruf-Vorschlag** | `projekte` | `lib/lv/lnAbrufTabelle.js:104`, `modules/projekte/components/AbrufVorschlaege.jsx:100` | LN freigegeben | P | VSL | `projekte:ln_abruf_vorschlag_1204` | TEIL (les Abrufe mesurent le maillon 7 : `leitstand/lvAbrufe.js`) | — |
| PJ1 | **LV-Wächter / Alarm-Zentrale** (alarme à 25 %) | `projekte` | `modules/projekte/components/LvWaechter.jsx:26` (publie l.31), `alarmZentrale.js:40`, `lvWaechterSinn1214.js` | enveloppe LV | F `lv_alarm` | SIN | `concept:lv_waechter_1214` + `alle_sinne` + `ein_zustand` | **JA** (lu aussi par le rang r36 et le Vorausblick) | 2, 3 |
| PJ2 | **Soll aus LV-Gruppen** | `projekte` | `modules/projekte/sollLvGruppen1212.js:80`, `SollLvMatrix.jsx` | LV | Soll / Ist par fonction | REG (source du Soll, maillon 1) | `projekte:soll_lv_gruppen_1212` | TEIL | — |
| PJ3 | **Nachtrag-Tracker / NT-Vorschlag / Nachtrag-Kandidaten** (Behinderungen du Bautagebuch) | `projekte` | `modules/projekte/tracker.js`, `nachtragModell.js` (D7 NT-Vorschlag), `behinderungKandidaten.js`, `TrackerAlarm.jsx` | LV, LN, factures, Bautagebuch | V + P | VOR / VSL | `trackerSchalter1204`, `n3:q2_reste_1213` | TEIL (le Vorausblick lit le tracker) | — |
| PJ4 | **Machbarkeit prüfen** + Variante tracée | `projekte` | `lib/zwilling/machbarkeit.js:208`, `variante.js`, `modules/projekte/components/MachbarkeitPanel.jsx:90`, `machbarkeitPaar1215.jsx` | nouvel Auftrag, plan | S + M (variante) | SIM / VOR | — ; « Aus der Erfahrung » sous `zwilling:raccord_36_1213` | TEIL (lit les leçons ; pas encore la copie commune) | 4, 6 |
| PJ5 | **Projekte-Zwilling** (LV-Hülle bis Ende, Nachtrag rechtzeitig) | `projekte` | `zwillingRegler/verhalten/projekteZwilling.js`, `projekteLvZuordnung.js` | LV | V | VOR | `zwilling:modul_verhalten_1213` | JA | 7 |
| **Projektierung** | | | | | | | | | |
| PR1 | **Sicherungsplan einlesen** (SiPla / BeTra → lignes) | `projektierung` | `modules/projektierung/siplaLesen.js`, `betraLesen.js`, `components/PlanungAusSipla.jsx:50` | PDF | F (lignes) | SIN | — | TEIL | — |
| PR2 | **Besetzungsvorschlag / Besetzungsabgleich** | `projektierung` | `besetzungVorschlag.js`, `besetzungAbgleich.js`, `components/SchichtProjektierung.jsx:169` (publie l.222) | lignes, plan | P + F `besetzung_abweichung` | VSL / SIN | `zwilling:alle_sinne_1213` | **JA** | 2 |
| PR3 | **Lageplan automatique / Prüfungen / heute zu tun / Bedarf** | `projektierung` | `lageplanAuto.js`, `pruefungen.js`, `heuteZuTun.js`, `bedarf.js`, `bedarfGesamt.js` | lignes | P / F | VSL | — ; comportement `projektierung_bedarf` | TEIL | 7 |
| PR4 | **KI-Hilfe** « Vorschläge der KI holen » | `projektierung` | `modules/projektierung/kiHilfe.js:44`, `components/LeseberichtAbschnitt.jsx` | texte noirci | P | VSL | `haus.ki` (éteinte) | ISO | — |
| PR5 | **Kalkulation** « Was wäre wenn: Geschwindigkeit ± km/h » | `projektierung` | `modules/projektierung/kalkulation.js`, `components/KalkulationAbschnitt.jsx` | paramètres | S | SIM | — | **ISO** | (4 manque) |
| **Kraftstoff** | | | | | | | | | |
| KS1 | **Plausibilität** (score par demande) | `fuel` | `modules/kraftstoff/plausibilitaet.js`, `components/LeitstandAnfragen.jsx:624` (publie l.639) | demande, reçu, Schicht, véhicule | F `kraftstoff_plausibilitaet` | SIN | `zwilling:alle_sinne_1213` | **JA** (mais la règle n'est pas dans la condition « Kraftstoff » de la chaîne) | 2 |
| KS2 | **Verbrauchsschätzung / Wochenprognose / Server-Alarm** | `fuel` | `verbrauchSchaetzung.js`, `wochenPrognose.js:60`, `schaetzLauf.js`, edge `ks-schaetz-waechter`, `components/VerbrauchWoche.jsx:127`, `prognoseVerlauf.js` | `state:fuelwk` | V + F (cloche) | VOR | `zwilling:verlauf_ehrlich_1213` ; Vorausblick `zwilling:q3_konzept_1213` | TEIL | 7 |
| KS3 | **Doppelbeleg** | `fuel` | `doppelbeleg.js:79`, `doppelServer.js` | reçus | F | SIN | — | ISO | — |
| KS4 | **Zuordnung-Vorwahl / Start-Vorschlag / OCR** | `fuel` | `zuordnungVorwahl.js:9`, `startVorschlag.js`, `ocr.js`, `vorschlagRegel.js` | reçu, profil | P | VSL | — | ISO | — |
| KS5 | **Lexoffice-Versand + Geld-Autopilot** | `fuel` | `lexofficeStatus.js`, `lexofficeTab1212.js`, edge `lexoffice-tankbeleg`, `geldAutopilot1214.js`, `geldAutopilotLauf1214.js`, pg_cron `geld-lexoffice-auto-*` | reçus libérés | A (après Freigabe, puis seul) | HAN | `kraftstoff:lexoffice_status_1201`, `autopilot:geld_1214` | JA | 5 |
| KS6 | **Kraftstoff-Zwilling** | `fuel` | `zwillingRegler/verhalten/kraftstoffZwilling.js` | plan | F / V | SIN | `zwilling:modul_verhalten_1213` | JA | 7 |
| KS7 | **Szenario Kraftstoffpreis €/l** | finances | `legacy/App.jsx:17628` | prix | S | SIM | — | **ISO** | (4 manque) |
| **Fahrgemeinschaft** | | | | | | | | | |
| FG1 | **Vorschläge** (détour, économie ; validation avec motif) | `fahrgemeinschaft` | `modules/fahrgemeinschaft/logic.js`, `components/FgVorschlaege.jsx:40` | plan, adresses | P | VSL | — ; recalcul après envoi du plan (`q3/nachziehen.js`) ; analyse lancée par l'autopilote (`autopilotRessourcen/haende.js`) | TEIL | 3, 5 |
| FG2 | **Szenarien A–D** | `fahrgemeinschaft` | `szenarien.js:108`, `components/FgSzenarien.jsx:84`, `zwillingRegler/q6/FgSzenarioUebernehmen.jsx` | groupes | S | SIM | `zwilling:q6_konzept_1213` | **JA** (sorte `fahrgemeinschaft` du simulateur commun) | 4 |
| FG3 | **Nicht optimiert** (indicateur) | `plan` | `indikator.js:49` | Schicht | F | SIN | — | TEIL | — |
| FG4 | **Probleme** (Fahrer ausgefallen, Fahrzeug-Problem…) → file | `fahrgemeinschaft` | `components/FahrgemeinschaftBereich.jsx:121` | cas ouverts | F `fahrgemeinschaft_problem` (heures estimées) | SIN | `zwilling:alle_sinne_1213` | **JA** (règle hors condition « Fahrt » de la chaîne) | 2 |
| **Unterkunft** | | | | | | | | | |
| U1 | **Unterkunft-Entscheidung / Tankgeld oder Unterkunft** | `unterkunft` | `modules/unterkunft/entscheidung.js:141`, `tankgeld.js:90` | besoin, coût, urgence | P | VSL | — | TEIL (axe « Unterkunft » du rang r36) | 3 |
| U2 | **Automatische Prüfung / Neubewertung / Bedarf aus dem Plan** | `unterkunft` | `pruefung.js:129`, `neubewertung.js`, `planBedarf.js`, `components/UnterkunftWaechter.jsx:73` (publie l.256) | plan | F `unterkunft_fehlt` | SIN | `zwilling:alle_sinne_1213` | **JA** (condition « Unterkunft » → heures bloquées) | 2 |
| U3 | **Leerstand** (lit payé vide) | `unterkunft` | `UnterkunftWaechter.jsx:244` | réservations | F `unterkunft_leerstand` | SIN | `zwilling:objekt_unterkunft_1213` | JA | 2 |
| U4 | **Erfahrung Unterkunft** (bons logements, bilan prévu contre réel) | `unterkunft` | `modules/unterkunft/erfahrung.js:38` | séjours | M | GED | — | **ISO** (mémoire séparée de l'Erfahrung commune) | (6 manque) |
| U5 | **Übersicht** « Vorschläge, keine Entscheidungen: zusammenlegen, kündigen oder so lassen » | `unterkunft` | `components/UnterkunftUebersicht.jsx` | occupation | P | VSL | — | ISO | — |
| **Material** | | | | | | | | | |
| M1 | **Nachbestell-Radar / Vorschläge des Radars / Wächter / Lagerwarnung** | `material` | `modules/material/logic.js:544` (`nachbestellRadar`), `bestandslage.js:54`, `components/MaterialVorschlaege.jsx:43`, `MaterialWaechter.jsx:21` (publie l.22), `LagerWarnung.jsx` | stock, minimum, historique | P + F `bestand_niedrig` | SIN / VSL | `zwilling:alle_sinne_1213` | **JA** (condition « Material ») | 2 |
| M2 | **Material-Zwilling** (besoin depuis le plan, retours à la fin du chantier) + leçons / classement / warum | `material`, `matverfolgung` | `zwillingRegler/verhalten/materialZwilling.js` ; fiches `zwilling-material-lehren`, `-klassement`, `-warum-1213` | plan | V / P | VOR / VSL | `zwilling:modul_verhalten_1213`, `zwilling:material_*_1213` | JA | 3, 6 |
| **Fuhrpark** | | | | | | | | | |
| F1 | **Was der Fuhrpark unnötig kostet** | `fzteam` | `modules/fuhrpark/components/FuhrparkBereich.jsx:508` | coûts du parc | P | VSL | — | ISO | — |
| F2 | **Fuhrpark-Zwilling** (véhicule proposé depuis le plan ; TÜV, Führerschein) + **Fuhrpark mit dem Plan** | `fzteam` | `zwillingRegler/verhalten/fuhrparkZwilling.js`, `fuhrparkGeldZwilling.js`, `q3/fuhrparkMit.js` | plan, cases « Auto » | P / F | VSL / SIN | `zwilling:modul_verhalten_1213`, `zwilling:q3_konzept_1213` | JA | 3 |
| **Statistik** | | | | | | | | | |
| ST1 | **Kosten-Zuordnung-Vorschlag** | `finanzen` | `modules/statistik/logic.js:165`, comportement `kosten_zuordnung_vorschlag` | coût | P (chantier proposé) | VSL | — | TEIL | 7 |
| ST2 | **Befunde** (cause confirmée vs hypothèse) | `finanzen` | `modules/statistik/befunde.js`, `befundGlockeZiel.js` | chiffres | F | SIN | — | TEIL | — |
| ST3 | **Entscheidungscenter** (décisions suivies jusqu'à l'effet mesuré) | `finanzen` | `modules/statistik/entscheidungen.js`, `components/WirtschaftCockpit.jsx:71` (publie l.82) | décisions | M + F `statistik_massnahme` | GED | `zwilling:alle_sinne_1213` | **JA** | 2 |
| ST4 | **Wirtschaftlichkeit gemessen und vorhergesagt** | `finanzen` | `zwillingRegler/verhalten/geldZwilling.js`, `FinanzenWirtschaft.jsx` | coûts / heures | V | VOR | `zwilling:modul_verhalten_1213` | JA | 7 |
| **Notation** | | | | | | | | | |
| NO1 | **Notenvorschlag** (fiabilité → note proposée) | `notation` | `modules/notation/logic.js:76`, `components/StellungnahmeBereich.jsx:622` (publie l.658) | taux de confirmation, ponctualité | P + F (nombres seulement) | VSL | `zwilling:alle_sinne_1213` ; dans le rang : `zwilling:notation_im_rang_1213` (éteinte) | **JA** | 2, 3 |
| **Verwaltung, QM, Pflichten** | | | | | | | | | |
| VW1 | **Vorschau** (documents / TÜV / Führerschein / matériel qui expirent, 1–365 jours) | Verwaltung | `lib/vorschauAblauf.js:167`, `lib/vorschau/fuhrpark.js`, `material.js`, `lohn.js`, `lib/smart/vorschauMitarbeiter.js` | échéances | V | VOR | — ; événements `nachweis_ablauf` (`n3:q2_reste_1213`) | **JA** (Vorausblick, événements) | 1, 7 |
| VW2 | **Dokument anfordern automatisch** | Verwaltung | `modules/verwaltung/autopilot/dokumentAnfordernAuto.js` | événement `nachweis_ablauf` | A seule (main dorée) | HAN | `autopilot:verw_1214` niveau ≥ 4 | JA | 5 |
| VW3 | **Sicherheitsrisiko** → GF | Verwaltung, GF | `modules/verwaltung/autopilot/sicherheit.js`, `SicherheitsAlarm.jsx:22` | signalement | F rouge à la GF seule | STÖ | `autopilot:verw_1214` | JA | 1 |
| VW4 | **Pflichten-Deckung** (registre → 7 résultats) | Verwaltung / QM | `lib/pflichten/deckung.js`, `registre.js`, `modules/pflichten/components/PflichtenDeckung.jsx:98` (publie l.132) | obligations | F | SIN | `concept:lv_waechter_1214` + `alle_sinne` + `ein_zustand` | **JA** | 2 |
| VW5 | **Audit-Probe / Compliance-Radar / Nichtkonformitäten / Auditmappe** | `qmcockpit`, `auditmappe` | `lib/audit/probe.js:360`, `kennzahlen.js`, `nichtkonformitaeten.js`, `auditMappe.js` | 6 points par chantier | F + boucle fermée | SIN | — ; comportements `nk_wirksamkeit`, `mappe_ursache` | JA (Radar dans la Lage) | 6 |
| VW6 | **QM Nachfassen / Parcours / QM-Lage** | `qmcockpit` | `modules/audit/nachfassen.js:52`, `parcours.js`, `qmLage.js` | constats | F (signale sans ordonner) | SIN | `audit:parcours_gefuehrt` | TEIL | — |
| VW7 | **Kennzahlen-Schirm** | `cockpit` | `modules/kennzahlenSchirm/KennzahlenSchirm.jsx:19`, `logik.js` | indicateurs d'audit | R | STI | `audit:kennzahlen_schirm` | ISO (ne lit pas la file) | — |
| VW8 | **Cockpit Metier** | sous la Lage | `modules/cockpitMetier/CockpitMetier.jsx:24`, `logik.js` (lit `entscheidungenFuer`) | file, Todos | R | STI | `cockpit:metier` | TEIL | 1 |
| VW9 | **Funktionsliste** « Vorschläge des Systems » | `stamm` | `modules/verwaltung/components/FunktionsListe.jsx` | fiches MA | P | VSL | — | ISO | — |
| VW10 | **Aushang-Risiko / Unterweisung, PSA, Vorsorge vor der Schicht / Nachweis gegen Plan** | Anschläge, Verwaltung | `zwillingRegler/q2/aushangRisiko.js`, `verhalten/aushangVorSchicht.js`, `personalZwilling.js` | lecture, plan | F (condition rouge avant la Schicht) | SIN | `zwilling:q2_konzept_1213`, `zwilling:modul_verhalten_1213` | JA | 7 |

### A8. Transversal, communication, autopilotes — 14 briques

| # | Nom (UI) | Module / vue | Fichier(s):ligne | Lit | Produit | Organe | Clé | Relié | Anschl. |
|---|---|---|---|---|---|---|---|---|---|
| T1 | **Glocke / Notifications / Push** | partout | `modules/notifications/ereignisse.js`, `waechterUhr.js:55`, `glockeNoetig.js`, `push.js`, pg_cron `waechter-uhr`, `push-uhr` | événements du plan | F → cloche | STI | — | TEIL (canal commun, pas la file) | — |
| T2 | **Server-Wächter** (≈ 50 tâches pg_cron : `dokumente-ablauf`, `fuhrpark-tuev-60`, `fuhrpark-fs-60`, `fuhrpark-adac`, `material-bestand`, `material-miete-ende`, `ln-offenbach-ln-fehlt`, `n3-ln-kw-fehlt-alle`, `n3-lv-verbrauch`, `n3-bg-frist`, `l1-abgelehnt-ohne-ersatz`, `l3-klaerung-fristen`, `ma-fristen-glocken`, `unterkunft-fristen-glocken`, `planungsfall-offen-erinnern`, `psa-ausgabe-erinnern`, `bestaetigung-ep-erinnern`, `team-anforderung-auto-erinnern`, `au-fehlt-server`, `zwilling-kette-woche-mahnen`, `tagesbericht-auto-erinnerung-*`…) | serveur | `supabase/migrations/*` (51 fichiers avec `cron.schedule`) | tables | F / A (cloche, rappel) | SIN (capteurs sur les voies) | divers | TEIL (beaucoup sonnent la cloche sans écrire un fait dans la file) | (2 partiel) |
| T3 | **Todo Erinnerungs-Wächter / Server-Erinnerung** | `todos` | `modules/todo/erinnerungsWaechter.js`, `serverErinnerung.js` | Fristen des tâches | A (rappel) | HAN | — | TEIL (règles `aufgabe_ueberfaellig` / `aufgabe_blockiert` dans le Leitstand) | 1 |
| T4 | **Problem melden** (chat → événement de la boucle) | `msgs` | `zwillingRegler/q2/chatProblem.js`, `verhalten/msgsZwilling.js` | messages « problem » | F « blitz » | STÖ | `zwilling:q2_konzept_1213` | JA | 1 |
| T5 | **Sentinelle** (invariants de l'app, témoin de planifiabilité) | coque | `lib/sentinelle.js:70`, `lib/planbarkeitMelder.js` | état de l'app | F technique | SIN | — | **ISO** (technique) | — |
| T6 | **Diagnose** (santé du système, Admin) | `diagnose` | `modules/diagnose/*` | journaux | F | SIN | — | TEIL (via Z28) | — |
| T7 | **Suche** (module et globale) | partout | `lib/globalSuche.js:53`, `modules/suche` | index | R | STI | — | ISO | — |
| T8 | **Datencenter « Zu klären »** (rattachement proposé sans l'inventer) | `datencenter` | `modules/datencenter/components/DatencenterSituationen.jsx` | imports | P | VSL | — | ISO | — |
| T9 | **Plan geändert** (Phase C, plan périmé) | `plan` | `modules/phasec/planVeraltetSicht.js`, `PlanVeraltetLeiste.jsx` | versions du plan | F | SIN | — | ISO | — |
| T10 | **Postfach pro Domäne** | `postfach` | `modules/postfachDomaenen/logik.js`, `DomaenenPostfach.jsx` | messages par domaine | R | STI | — | ISO | — |
| T11 | **Autopilot Kommunikation** « ce qui s'est fait seul aujourd'hui » | Tagesbericht | `modules/tagesbericht/kommAutopilot.js`, pg_cron `komm-autopilot-1214` | serveur | A seule | HAN | `autopilot:komm_1214` | JA | 5 |
| T12 | **Autopilot Ressourcen** (FG-Analyse ; inventaire de chaque endroit où le système attend un humain) | Ressourcen | `modules/autopilotRessourcen/RessourcenAutopilot.jsx:36`, `haende.js`, `planer.js`, `inventar.js`, `ausfuehren.js` | état lu des modules | A seule (ou après 24 h d'Einspruch) | HAN | `autopilot:res_1214` | JA | 5 |
| T13 | **Autopilot Terrain** (Eskalation an die GF) | MA | `modules/maHeute/autopilotTerrain/selbst.js` | — | réglage | HAN | `autopilot:terrain_1214` | JA | 5 |
| T14 | **Autopilot (lecteur commun)** — « tout tourne seul sauf la paie » | coque | `lib/autopilot/autopilot.js` | clé maîtresse + domaines | autorisation | HAN / REG | `zwilling:autopilot_1214` | cœur de l'Anschluss 5 | 5 |

### A9. Mitarbeiter-App — 5 briques

| # | Nom (UI) | Module / vue | Fichier(s):ligne | Lit | Produit | Organe | Clé | Relié | Anschl. |
|---|---|---|---|---|---|---|---|---|---|
| MA1 | **Mein Stand** (Zwilling MA : chaîne module → MA) | MA, liste du personnel | `modules/zwillingMa/kette.js`, `quellen.js`, `ZwillingMaAnsicht.jsx`, `Einstieg.jsx` | caches existants | R | STI | `zwilling:ma_erweitert_1208` | JA | 7 |
| MA2 | **MaZwilling** (bande + tiroir dans « Heute » : ma Schicht, mes tâches, ce qui me concerne) | MA « Heute » | `zwillingRegler/raccord7/MaZwilling.jsx`, `raccord7/stimme.js` (`maStand`) | sa chaîne | R (une prochaine action) | STI | `zwilling:raccord_7_1213`, `ma-zwilling-einfach-1213` | JA | 7 |
| MA3 | **Lage MA / Beifahrer MA / Vorschau MA / Pastille** | MA | `lib/smart/lageMitarbeiter.js`, `beifahrerMitarbeiter.js`, `vorschauMitarbeiter.js`, `modules/smart/maPastille.js` | ses données | R / V | STI / VOR | `smart.ma_pastille` | TEIL | 7 |
| MA4 | **Tutorial** (Spieler, intégré, Übungsmodus « Beispieldaten, nichts wird gespeichert ») | tous | `modules/tutorial/TutorialStart.jsx:76`, `TutorialSpieler.jsx`, `modules/tutorial-integriert/*`, `lib/tutorial/*` | monde de démo | S (entraînement) | SIM | — ; `zwilling:leitstand_voll_1213` pour le simulateur | JA (Übungswelt Z23) | 4 |
| MA5 | **DeinStand / Heute** (MA) | MA | `modules/maHeute/components/DeinStand.jsx` | plan du MA | R | STI | `maEinfachAn` | TEIL | 7 |

**Total : 184 lignes** (26 + 14 + 15 + 6 + 30 + 16 + 58 + 14 + 5). Le « ~90 » du concept compte les familles ; ici chaque brique visible est une ligne.
Hors inventaire par choix (pas des assistants) : listes déroulantes (`lib/feldVorschlaege.js`), Empfehlung du Dispoteam (une recommandation écrite par un humain), Import-Vorschau.

---

## B. Les interactions : ce qui circule, d'où, vers où

Notation : `assistant —(ce qui circule, déclencheur)→ cible · réf`.

### B1. Anschluss 1 — la file unique (tout ce qui entre dans la tour)
- Kompass S1 —(faits mesurés dans ce navigateur, ≤ 1/min, quand ils changent)→ **file serveur** · `zwillingZustand/zustand.js`, RPC `zwilling_fakten_melden`
- File serveur —(lecture toutes les 2 min + signal temps réel)→ Kompass, Lage, bande, pastilles, Josan-Knopf · `laden.js` `useZwillingZustand`, `echtzeit.js`
- Netz N1/N2 —(étapes d'Ablauf en attente, `quelle: netz`)→ file · `faktAlsEintrag` (`ic: "kette"`)
- Kette K5 —(`kette_schritt_wartet`)→ Kompass · `lib/ketten/ketteKompass.js:80`
- Eine Verteilung Z27 —(fait → profil(s) titulaire(s), Vertretung, profil principal seul)→ **profil** (carte volante) · `lib/entscheidungen.js:1410`
- Cockpit Metier VW8, Morgen/Abend J26, Heute J21 —(lecture de la file)← file

### B2. Les perturbations (éclairs bleus) et ce qu'elles déclenchent
- Absence accordée sur une Schicht confirmée —(Ausfall, Schicht hachée, jour, `handelt: einsatzleiter`)→ file ; GF + Einsatzleitung alertées · `zwillingZustand/ausfall.js`, RPC `zwilling_ausfall_melden`
  - → **Ausfall · drei Optionen** Z11 (`q6/ErsatzOptionen.jsx`) → « übernehmen » → main de la Kette Ersatz K2
- Plan envoyé —(`planaenderung`, KW)→ file → Unterkunft, Material, Fahrgemeinschaft, Fuhrpark, Projekte (Mitgezogen P13, `q3/nachziehen.js` invalide leurs lectures) ; `q5t7/planLv.js` : heures planifiées ↔ reste LV → Projektmanager
- Projet créé —(`neuer_auftrag`)→ file → Ablauf du Netz démarré (Z29) · `n3Emittenten1213.js` `projektEreignis`, `projekte/repository.js:948`
- Baustelle archivée —(`baustellenende`)→ file → Ablauf · `BaustellenAdressenPanel.jsx:122`
- Fiche MA créée —(`aufnahme`)→ file → Ablauf · `verwaltung/mitarbeiterAnlegen.js:125`
- Vorschau des Nachweise VW1 —(`nachweis_ablauf`, Frist = gültig bis)→ file → Ablauf ; → **Dokument anfordern automatisch** VW2 (main dorée, niveau ≥ 4) · `VerwaltungBereich.jsx:70`
- LN-Prüfpanel —(`ln_abgelehnt`)→ file · `LnPruefPanel.jsx:76`
- Chat « Problem melden » —(événement)→ file · `q2/chatProblem.js`
- « Störung melden » (Schicht → Sperrpause ; véhicule → Panne) —(deux temps)→ file · `conceptReste/StoerungMelden.jsx`
- Sicherheitsrisiko —(fait rouge GF seule, cloche « kritisch »)→ GF · `verwaltung/autopilot/sicherheit.js`
- Arbeitsunfall —(alarme directe GF)→ GF · comportement `arbeitsunfall_gf_alarm` (`verhalten/register.js`)
- Krankmeldung : règle protégée (`GESCHUETZT`, `zustand.js`) ; jamais de motif, jamais de nom.

### B3. Anschluss 2 — les sens écrivent dans la file (lumière qui monte à la tour)
| Assistant | Ce qui monte | Règle | Titulaire | Heures | Entre dans la chaîne de l'heure ? |
|---|---|---|---|---|---|
| LN-Prüfscore LN1 | LN avec n écarts | `ln_pruefscore` | lnb, qm | — | non (maillon 5 mesuré sur LN reçus, pas sur le score) |
| Postfach-Radar LN2 | Schichten confirmées sans LN, par chantier | `ln_fehlt` | lnb | — | **oui** (perte du maillon 5 « Nachgewiesen » ; options « LN vorbereiten », « Sakra erinnern ») |
| Lohn-Prüfassistent L1 | type d'anomalie + rôle | `lohn_pruefung` (protégée) | rôle responsable | jamais | non (« Freigegeben » non mesuré : pas de paie individuelle) ; sert à prévoir ce qui bloque le Monatsabschluss (Z30) |
| Plausibilität KS1 | demande ungewöhnlich / kritisch | `kraftstoff_plausibilitaet` | kraftstoff | durée de la Schicht | **non** : la condition « Kraftstoff » compte `kraftstoff_offen`, `beleg_fehlt` |
| Fahrgemeinschaft FG4 | cas ouvert | `fahrgemeinschaft_problem` | fahrgemeinschaft | personnes × 8 h (geschätzt) | **non** : la condition « Fahrt » compte `fahrt_nach_planaenderung` |
| Unterkunft U2 | besoin non couvert | `unterkunft_fehlt` | unterkunft | personnes × 8 h (geschätzt) | **oui** (condition « Unterkunft ») |
| Leerstand U3 | lit payé vide | `unterkunft_leerstand` | verwaltung, unterkunft | — | non |
| Nachbestell-Radar M1 | article sous le minimum | `bestand_niedrig` | material | non comptées | **oui** (condition « Material », en cas) |
| Statistik ST3 | décision en retard | `statistik_massnahme` | domaine + statistiker | 0 | non |
| Notation NO1 | propositions et Stellungnahmen ouvertes (nombres) | notation | einsatzleiter | 0 | non |
| Projektierung PR2 | rôles manquants par Schicht | `besetzung_abweichung` | einsatzleiter, projektmanager | rôles × durée | non (pas une condition ; visible dans le Leitstand si porte d'action) |
| Planungsassistent P2/P3 | fonction ouverte, Sakra absent (un par jour × Kasten) | `planung_funktion_offen`, `planung_sakra_fehlt` | einsatzleiter | non comptées | indirect (maillon 2 « Geplant » mesuré sur le plan) |
| LV-Wächter PJ1 | enveloppe à 25 % | `lv_alarm` | projektmanager | — | indirect (maillon 7 ; axe LV du rang) |
| Pflichten-Deckung VW4 | obligation non couverte | (sens `pflichten`) | qm / verwaltung | — | non (la condition « Person eingewiesen » compte `einweisung_fehlt`) |

### B4. Anschluss 3 — un seul classement (propositions rangées par effet)
- Monde mesuré de la bande (`zwillingStand`) —(unterkunftFehlt, fahrtNachPlanaenderung, materialNichtBereit, lvAlarm)→ **rang des candidats** P3 · `r36/klassement.js`
- Notation NO1 —(axe « notation »)→ rang P3 · `notationImRang.js` (clé éteinte : décision RH)
- Erfahrung —(leçons du chantier / client / fonction)→ rang P3 et onglet « Wirkung » · `r36/gedaechtnis.js` `lehrenNebenan`
- Soll du maillon 2 —(Soll de couverture)→ Planungsassistent P2 · `q3/abdeckung.js`
- Personal + Unterkunft + Material + FG… —(propositions ouvertes)→ **Alle Vorschläge nach Wirkung** Z12 · `q3/alleVorschlaege.js`
- Goulot Z9 —(priorité)→ listes des Abläufe, exceptions du Leitstand · `q2rest/engpassFuehrt.js`
- Plan envoyé —(invalidation)→ Fahrgemeinschaft FG1, Unterkunft U1, Material M1, Fuhrpark F2 recalculent · `q3/nachziehen.js`, `q3/fuhrparkMit.js`
- **Manque (concept)** : Unterkunft et Fahrgemeinschaft ne voient pas le plan **proposé** avant qu'il soit écrit ; ils suivent le plan **envoyé**.

### B5. Anschluss 4 — un seul simulateur
- Josan Szenario J5 —(« X fällt aus », « Baustelle stoppt »)→ `zwilling_szenario_vorschau` (simulateur commun)
- Netz « Was wäre, wenn » N5 —(sorte `ablauf_ausfall`)→ simulateur commun · `leitstand/simulator.js`
- Fahrgemeinschaft Szenarien FG2 —(sorte `fahrgemeinschaft`)→ simulateur commun ; « übernehmen » → `q6/fgUebernehmen.js`
- Neue Baustelle —(sorte `neue_baustelle`)→ simulateur ; « übernehmen » ouvre « Neues Projekt » prérempli · `q6/weitere.js`
- Einstellung testen N4 —(lignes)→ simulateur (`einstellungZeilen`)
- Übungswelt Z23 / Tutorial MA4 —(mode « training », rien n'est écrit)→ simulateur
- Bande de chaque module —(« Und wenn? »)→ onglet « Szenarien » du Regler · `q6/simAbsicht.js`
- **Restent à part (pointillé)** : Josan Fachfragen « Simulieren / Vergleichen » J7 ; Planungsassistent « Was wäre wenn / Vergleich / Ersatz » P6 ; « Zwilling starten » du plan P9 (homonyme) ; Ersatz-Simulation de la Kette K2 ; Machbarkeit PJ4 (lue par le Vorausblick, mais pas sur la copie commune) ; Kalkulation Projektierung PR5 ; Szenario Kraftstoffpreis KS7.

### B6. Anschluss 5 — une seule main (mains dorées)
- Selbstständigkeit Z21 —(niveau 1–5 par domaine ; Lohn = 1)→ lecteur commun T14 → Planung P14, Verwaltung VW2, Ressourcen T12, Geld KS5, Kommunikation T11, Terrain T13, Netz N3
- Ligne du catalogue `<kette>#n` —(niveau ≥ 3)→ « Ja » unique d'une Kette K1 · `lib/ketten/eineHand.js`
- Ligne `eb9e8e1432` « Vom Server vorbereitet » —(niveau 4)→ Dauerauftrag J12 sans attente
- Ablauf du Netz —(niveau < 4 sur une ligne du modèle)→ retombe à « Vorschlagen » · RPC `netz_motor_stufe`
- Josan Aufträge J10 —(rattachés à leur ligne du catalogue)→ même échelle · `wissen/vollHandeln.js`
- Band handeln Z20 —(`ln_fehlt`)→ première demande de LN, seule
- Regelschleife Z8 —(levier qui aide le goulot)→ option nommée avec sa ligne du catalogue
- **Hors échelle** : envoi planifié des LN LN5 (à vérifier) ; Relais J16 ; Verfügbarkeit fragen J17 ; rappels serveur T2/T3.

### B7. Anschluss 6 — une seule mémoire
- Erfahrung (leçons `state:lehren`) —(« Aus der Erfahrung », ≤ 3 leçons)→ Machbarkeit PJ4, chaque Kette K1/K2 (`ErsatzKetteHost.jsx`), Planungsassistent P3, Lage, aperçu d'impact, Verbunden (`modules/erfahrung/verbundenLehren.js`), Material M2
- Faits « angenommen und erledigt » + `state:ist` confirmé —(heures mesurées)→ Bilanz S8 « Gerettete Stunden » · `r36/bilanzGemessen.js`
- Audit-Probe VW5 —(score, lacunes, chantier le plus faible)→ Lage (Radar court) S10
- Prévisions gardées —(contre l'Ist)→ Fünfte Schleife Z15 → facteur de correction, nouveau Soll proposé
- **Mémoires non lues (pointillé)** : Lernen J18, Gedächtnis J19, Wörterbuch S9, Später / Nicht so S2 (appareil), Planungsstil P4, Erfahrung Unterkunft U4, Tagesbericht Lernen N12, Dossier S7 (ne garde pas toute décision du régulateur).

### B8. Anschluss 7 — une seule voix
- File du profil —(poids dans la boucle, meilleure action, « Warum? »)→ Josan-Knopf J1 (StimmeGesamt Z25) et ZwillingAccueil Z24
- Chaîne de l'heure, conditions, goulot —(réponse)→ Frage an Josan J3/J4
- Mein Zwilling N11 —(monté dans la Lage)→ un seul écran d'accueil
- Chaîne du MA —(bande + tiroir)→ MaZwilling MA2
- **Deux voix encore** : la bande « Josan denkt mit » S3 et la bande Zwilling Z18 coexistent ; le Leitstand du Netz N9 et le Leitstand du Zwilling Z6 coexistent.

### B9. Ce qui n'est pas connecté aujourd'hui (à dessiner en pointillé)
1. **Isolés dans leur module** : Klärung, Büro-Plausi, Vormonatsvergleich (paie, par décision) ; LN-Optimierung ; Rechnung-Abgleich ; KI-Hilfe et Kalkulation de la Projektierung ; Doppelbeleg, Zuordnung-Vorwahl, OCR, Szenario Kraftstoffpreis ; Unterkunft-Übersicht ; « Was der Fuhrpark unnötig kostet » ; Funktionsliste-Vorschläge ; Datencenter « Zu klären » ; Kennzahlen-Schirm ; Sentinelle ; Suche ; Plan geändert ; Josan Handbuch, Verfügbarkeit fragen, Tagesbericht-Josan.
2. **Simulateurs à part** : voir B5.
3. **Mémoires non lues** : voir B7.
4. **Faits publiés mais hors des heures de la chaîne** : Plausibilität, Fahrgemeinschaft-Probleme, Leerstand, Statistik, Notation, Besetzungsabgleich, Pflichten-Deckung (voir B3).
5. **Deux mondes encore visibles** : poste de contrôle du Netz (N9) à côté du Leitstand (Z6) ; objectifs du Tagesbericht (N13) et de la Lage (S11) à côté du Soll du Regler (Z7).
6. **Concept non programmé** : Unterkunft / Fahrgemeinschaft qui voient le plan *proposé* ; maillon 6 « Freigegeben » (non mesuré, pas de paie individuelle) ; condition « System » (aucune règle) ; comportement `dokumentation_leitfaeden` (`codiert: false`).
7. **État des clés en prod inconnu** : tout ce qui est « JA » est sous clé AUS par défaut.

---

## C. Proposition de dessin : la ville-réseau ferré du Zwilling

### C1. Le plan général
- **Au centre, la tour du Zwilling (REG)** : un poste d'aiguillage haut, vitré. Étages, de bas en haut :
  1. *Ein Zustand* (Z1) : la salle des fiches où arrivent toutes les lumières ;
  2. *Eine Verteilung* (Z27) : l'aiguilleur qui envoie les cartes volantes vers les profils ;
  3. *Leitstand* (Z6) : la grande vitre aux 4 tuiles (Lücke, Engpass, Bedingungen, Ausnahmen) et le curseur Vorwoche / diese / nächste Woche ;
  4. *Regler / Eine Seite* (Z7) : le pupitre au sommet, avec la manette Selbstständigkeit 1–5 (Z21) et le bouton Stufe 5 ;
  5. *Regelschleife* (Z8) et *Engpass führt* (Z9) : un faisceau qui part du sommet vers la gare en goulot.
- **La grande ligne de l'heure (Z4)** : une voie principale qui tourne en boucle autour de la tour, avec **7 gares** :
  Beauftragt (Projektmanager) → Geplant (Einsatzleitung) → Bestätigt → Durchgeführt → Nachgewiesen (LN-Management) → Freigegeben (Lohn) → Bilanz (Projektmanager, Statistiker), puis retour à Beauftragt.
  **Lumière dorée = une heure** qui roule sur la voie. Une gare qui perd des heures garde de la lumière sur son quai.
  **Gare qui pulse = le goulot** (Z9). La gare **Freigegeben** est dessinée **en pointillé** (non mesurée).
- **8 lignes d'apport (les conditions)** qui rejoignent la grande ligne par en dessous, chacune avec son petit dépôt :
  Person in Regel (Verwaltung), Person eingewiesen (QM), Fahrzeug und Fahrer (Fuhrpark), Fahrt (Fahrgemeinschaft), Unterkunft, Material, Kraftstoff (en gris : unité propre), System (Administrator, **pointillé** : aucune règle).
  Un signal rouge sur une ligne d'apport retient des lumières dorées sur la grande ligne.
- **Le métro du Netz (A6)** : une ligne souterraine sous la ville, avec ses 48 stations d'Abläufe ; ses wagons remontent à la surface par la salle des fiches (N1). Son ancien poste de contrôle (N9) est une **seconde petite tour**, reliée à la grande par une passerelle (deux mondes qui se rejoignent).
- **Le tramway du terrain (A9)** : une ligne étroite vers les Mitarbeiter, avec MaZwilling (MA2) en abribus à chaque arrêt.

### C2. Où placer chaque famille d'assistants
| Organe | Forme dans la ville | Emplacement |
|---|---|---|
| **SIN** Sinne | **capteurs / signaux** posés le long des voies, chacun avec une petite antenne ; quand il voit un écart, une **lumière monte vers la tour** | sur la voie ou la ligne d'apport de son domaine |
| **VOR** Vorausschau | **phares et girouettes** sur les collines autour de la ville ; leur faisceau éclaire la voie *devant* le train, en **transparence** (estimé) | à l'horizon, côté « nächste Woche » |
| **VSL** Vorschläge | **pavillons d'aiguillage** au pied de la tour ; ils tendent des **cartes** au pupitre (options classées) | anneau intérieur, autour de la tour |
| **SIM** Simulation | **le Probebahnhof** : une maquette de la ville sous une verrière, à côté de la tour, avec ses voies d'essai ; les simulateurs à part sont de **petites maquettes dispersées en pointillé** | à droite de la tour (atelier commun) |
| **HAN** Hände | **grues et locomotives de manœuvre** ; quand le Zwilling agit seul : **main dorée** ; quand il attend un Ja : main ouverte grise | dépôt des locomotives, derrière la tour |
| **GED** Gedächtnis | **la bibliothèque-archive** (rotonde) ; ses rayons envoient des livres vers les pavillons qui les lisent ; mémoires non lues = **rayons en pointillé** sans fil | à gauche de la tour |
| **STI** Stimme | **haut-parleurs, kiosques, panneaux d'affichage** ; le Josan-Knopf est une **cloche** posée sur *chaque* gare et *chaque* bâtiment | partout ; le grand panneau = la Lage, à l'entrée de la ville |
| **STÖ** Störung | **éclairs bleus** qui tombent du ciel sur un objet (Schicht, Baustelle, véhicule, personne, LN) | à l'endroit touché |

### C3. Grammaire visuelle (rappel et usages précis)
| Signe | Sens | Exemples dans ce réseau |
|---|---|---|
| **Lumière dorée** | une heure de sécurisation | wagons sur la grande ligne ; lumière retenue = heure bloquée |
| **Train** | un dossier (Ablauf, Kette, Dossier S7) | la Kette Ersatz K2 = un train de 6 voitures ; les Abläufe du métro |
| **Lumière qui monte vers la tour** | un signal / constat écrit dans la file | les 14 sens de B3 ; épaisseur = heures en jeu ; lumière **grise** si le constat n'entre pas dans les heures de la chaîne |
| **Éclair bleu** | une perturbation | les 11 événements de B2 |
| **Carte volante** | une décision envoyée à un profil | de l'aiguilleur Z27 vers la fenêtre du profil ; protégées (Lohn, Krankmeldung) = carte **scellée** |
| **Main dorée** | action que le Zwilling fait lui-même | P14, VW2, KS5, T11, T12, Z20, N3 (niveau 3), J12 (niveau 4), LN5 |
| **Main ouverte grise** | action préparée qui attend un « Ja » | J10, J11, K1 sous niveau 3, Dauerauftrag sous niveau 4 |
| **Gare qui pulse** | goulot | la gare du maillon le plus loin sous son Soll |
| **Transparence** | estimé (« geschätzt ») | phares VOR, observateur Z5, heures « personnes × 8 h » de FG4 et U2 |
| **Pointillé** | concept non programmé ou non connecté | toutes les briques ISO, les simulateurs à part, les mémoires non lues, la gare Freigegeben, la condition System |

### C4. Placement assistant par assistant
**Autour de la tour (REG)** : Z1 salle des fiches ; Z2 quai d'arrivée des lumières ; Z27 aiguilleur ; Z6 vitre du Leitstand ; Z7 pupitre ; Z21 manette 1–5 ; Z8 faisceau Regelschleife ; Z9 gare qui pulse ; Z14 inspecteur des trains (Ablauf-Kontrolle) qui compare chaque train à son horaire ; Z28 médecin de la tour (Diagnose-Zwilling) ; S14 étiquettes de couleur des 7 dimensions sur chaque lumière ; K5 aiguille qui fait monter les trains en attente sur la file.

**Gare 1 Beauftragt (Projekte)** : PJ2 panneau du Soll ; P10 compteur de contrat ; PJ1 LV-Wächter = **signal** (lumière `lv_alarm`) ; PJ3 Nachtrag-Tracker = **phare** ; PJ4 Machbarkeit = maquette **semi-pointillée** reliée à l'atelier ; éclair « Neuer Auftrag » ; PR1–PR5 Projektierung = un bureau d'études annexe (PR2 envoie sa lumière ; PR4 et PR5 en pointillé) ; LN8 Abruf-Vorschlag = pavillon.

**Gare 2 Geplant (Einsatzleitung)** : le grand pavillon du **Planungsassistent** (P1 Zu tun = tableau ; P2 Vorschlag et P3 rang = guichet qui tend des cartes ; P5 Strategie = cadran ; P4 Planungsstil = carnet **pointillé**) ; P7 Plan per Satz = porte-voix vers Josan ; P11 ArbZG-Tor = **barrière** sur la voie ; P12 aperçu d'impact = lunette avant le départ ; P13 « Plan senden » = coup de sifflet qui fait partir l'éclair « Planänderung » vers les 5 dépôts ; P14 Autopilot Planung = main dorée ; P6 Vergleich et P9 « Zwilling starten » = **deux petites maquettes en pointillé** (P9 étiquetée « homonyme ») ; P8 Diese Woche prüfen = lunette reliée au phare Z13 ; Z11 « drei Optionen » et Z12 « Alle Vorschläge » = pavillon devant la gare ; NO1 Notation = capteur sur le quai, son axe vers P3 en **pointillé** (clé éteinte).

**Gare 3 Bestätigt** : comportement `bestaetigung_risiko` et `bestaetigung_erinnerung` = capteurs ; T2 rappel `bestaetigung-ep-erinnern` = petite cloche automatique.

**Gare 4 Durchgeführt** : comportement `durchfuehrung_abgleich` (Plan gegen Ist) = capteur ; Z5 observateur = **phare transparent** qui estime le quai.

**Gare 5 Nachgewiesen (LN)** : LN1 Prüfscore et LN2 Postfach-Radar = **deux capteurs** (lumière vers la tour ; LN2 retient de la lumière dorée) ; LN3 = éclair « LN abgelehnt » ; LN4 = main grise ; LN5 = **main dorée** (lundi 08:00) avec un trait pointillé vers la manette Z21 (hors échelle) ; LN6, LN7 = pavillons **pointillés** ; Z20 Band handeln = main dorée « première demande ».

**Gare 6 Freigegeben (Lohn), pointillée** : L1 Lohn-Prüfassistent = capteur qui envoie une **carte scellée** (code + rôle, jamais un montant) ; L2–L5 = bâtiment de la paie **fermé, pointillé** (hors boucle par décision) ; Z30 « Abschluss-Hindernisse » = phare.

**Gare 7 Bilanz (Projekte, Statistik)** : ST1 Kosten-Zuordnung = pavillon ; ST2 Befunde = capteur ; ST3 Entscheidungscenter = rayon de la bibliothèque **et** capteur (lumière) ; ST4 Wirtschaftlichkeit = phare ; S8 Bilanz « Gerettete Stunden » = compteur d'heures dorées au retour de la boucle.

**Lignes d'apport (conditions)** :
- *Person in Regel* : VW1 Vorschau = phare ; éclair « Nachweis läuft ab » ; VW2 = main dorée « Dokument anfordern » ; VW9 = pavillon pointillé ; VW10 = capteur « vor der Schicht ».
- *Person eingewiesen* : VW4 Pflichten-Deckung = capteur (lumière grise : hors heures) ; VW5 Audit-Probe et S10 Radar = **tour de guet** dont la lumière va à la Lage ; VW6 QM Nachfassen = garde-voie ; K3 Kette Audit-Probe = train.
- *Fahrzeug* : F2 = capteur + pavillon ; T2 `fuhrpark-tuev-60`, `fs-60`, `adac` = petites cloches automatiques ; F1 = pavillon pointillé.
- *Fahrt* : FG1 = pavillon ; FG2 = voie d'essai **reliée** au Probebahnhof ; FG3 = petit capteur ; FG4 = capteur (lumière grise transparente) ; T12 Autopilot Ressourcen = main dorée « Analyse ».
- *Unterkunft* : U2 = capteur (lumière dorée transparente : heures estimées) ; U3 = capteur ; U1 = pavillon « Bett oder Tankgeld » ; U4 = rayon de mémoire **pointillé** séparé de la bibliothèque ; U5 = pavillon pointillé.
- *Material* : M1 = capteur + pavillon ; M2 = phare + rayon (leçons).
- *Kraftstoff* (grise, unité propre) : KS1 = capteur (lumière grise) ; KS2 = girouette (prévision) ; KS5 = main dorée vers Lexoffice ; KS3, KS4, KS7 = pointillés.
- *System* (pointillée) : T5 Sentinelle = capteur technique pointillé ; T6 Diagnose.

**Atelier Probebahnhof (SIM)**, à droite de la tour : Z10 grande maquette commune (avec les étiquettes Frist, Vertretung, Personal fällt aus, Baustelle fällt aus, Ablauf-Ausfall, Fahrgemeinschaft, Neue Baustelle) ; J5 Josan y pose une question ; N5 et N4 y descendent par l'escalier du métro ; Z22 Übung Vorwoche et Z23 / MA4 Übungswelt = **salle de classe** de l'atelier (rien ne sort) ; à l'extérieur, en pointillé : J7, P6, P9, K2 (Ersatz-Simulation), PJ4, PR5, KS7.

**Bibliothèque-archive (GED)**, à gauche : Erfahrung (rayons qui envoient des livres vers PJ4, K1/K2, P3, Lage, M2) ; S8 Bilanz ; Z15 Fünfte Schleife (cahier des prévisions contre réel) ; Z16 Schwellen ; N6 « Das Netz lernt » ; S7 Dossier (classeurs, un par train) ; **rayons en pointillé, sans fil** : J18 Lernen, J19 Gedächtnis, S9 Wörterbuch, S2 Später / Nicht so (sur un appareil), P4 Planungsstil, U4, N12.

**Dépôt des mains (HAN)**, derrière la tour : T14 lecteur commun = chef de dépôt ; K1 Ketten = trains de manœuvre ; J10 / J11 = grue de Josan (main grise, devient dorée selon le niveau de sa ligne) ; J12 Dauerauftrag = réveil + main ; N3 Stufen du Netz = aiguillages automatiques ; Z29 Ereignis-Start ; J16 Relais = passage de témoin entre deux quais ; J17 = facteur pointillé ; T3 rappels.

**Voix (STI)** : S4 Lage + Z24 ZwillingAccueil + N11 Mein Zwilling = **le grand panneau d'accueil** à l'entrée de la ville ; J1 Josan-Knopf = **cloche sur chaque bâtiment**, son tiroir = petit kiosque (Z25) ; J2–J4, J6 = le **guichet « Frage an Josan »** au pied de la tour, avec son micro (J22) ; J9 KI = interprète derrière une vitre, sans clé de la ville ; S3 « Josan denkt mit » et Z18 bande Zwilling = deux bandeaux lumineux sur chaque gare (dessiner qu'ils sont deux) ; Z17 Mein Regelkreis = fenêtre de chaque profil dans la tour ; J14 Vorwarnen = sirène locale ; T1 Glocke = clocher commun ; S6 Verbunden / Faden = fil rouge qui relie un objet à toute son histoire ; J23 Woher = étiquette sur chaque nombre ; J24 Katalog = plan de la ville au kiosque ; S13 Tagesvers = fresque décorative ; J8 Handbuch = bibliothèque de quartier pointillée.

**Terrain (tram)** : MA1 Mein Stand, MA2 MaZwilling, MA3, MA5 = abribus ; T13 Autopilot Terrain = bouton d'alarme vers la tour (GF).

**Métro du Netz** : N1 = salle des câbles ; N2 = annonces « Vorschläge des Netzes » ; N10 = régulateurs de signaux (Erinnerung → Vertretung → Leitung → GF) ; N7, N8 = capteurs souterrains ; N13, N14, N15, J25 = quartier du Tagesbericht (objectifs propres, **pointillé** vers le Soll du Regler) ; N16 = boîte aux questions de la propriétaire, pointillée.

### C5. Trois scènes à animer (pour montrer que tout est relié)
1. **Krankmeldung, lundi 05:41** : éclair bleu sur une Schicht de la gare 3 → lumière vers la tour (Ausfall) → cartes volantes à GF et Einsatzleitung → pavillon Z11 tend 3 options → maquette Z10 compare → main du dépôt lance le train K2 (Ersatz) → livres d'Erfahrung arrivent au train → la ligne Fahrt et la ligne Unterkunft reçoivent l'éclair « Planänderung » quand le plan part (P13).
2. **LN qui manque** : le capteur LN2 voit des Schichten sans LN → lumière dorée retenue sur le quai de la gare 5 → la gare pulse (goulot) → la Regelschleife Z8 désigne « LN vorbereiten » → main dorée Z20 fait la première demande → la lumière repart vers Freigegeben (pointillé) puis Bilanz.
3. **Nachweis qui expire** : le phare VW1 éclaire la date → éclair « nachweis_ablauf » → main dorée VW2 « Dokument anfordern » → la ligne d'apport « Person in Regel » repasse au vert avant la Schicht.
