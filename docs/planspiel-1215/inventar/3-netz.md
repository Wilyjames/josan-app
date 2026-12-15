# Inventar 3 — DAS JOSAN-NETZ (pour l'Abbildung unique du Digitaler Zwilling)

Lecture seule du dépôt `/home/user/josan-app` (15.12.2026). Chaque ligne cite sa source `fichier:ligne`.
Statut : **P** = programmé et allumé en prod (carte `read_from` du 05.12.2026, fixture
`src/lib/zwilling/__tests__/fixtures/carte-prod-20261205-0810.json`) · **P?** = programmé, état prod inconnu (clé postérieure au
05.12 ou absente de la carte) · **P0** = programmé, clé éteinte en prod · **PART** = partiel · **K** = concept seulement (pointillé).

---

## 0. LES CHIFFRES — et la question « 46 ou 185 signaux ? »

| Objet | Nombre exact | Source |
|---|---|---|
| Funktionen | **17** (15 avec Abteilung, 2 sans : `projekt_altlasten_steuer`, `ausschreibung_qm`) | `src/lib/zwilling/katalogModelle-1204.gen.json#funktionen` |
| Abteilungen (rôles porteurs) | **9** utilisées : master, lnb, einsatzleiter, lohn, verwaltung, material, qm, projektmanager, fuhrpark | idem |
| Profils (Cockpit) | **15** | `src/lib/roles.js#DROLE_LABEL` (via `docs/planspiel-1215/listen.json`) |
| Aufgaben ouvertes | **178** (prod 28.11 ; 6 avec fin programmée) | `docs/KONZEPT-JOSAN-NETZ-2026-11-28.md:66` |
| Ablauf-Modelle | **53** = 48 prod 28.11 + 5 Q-E (ausschreibung_angebot, qm_jahresbewertung, steuer_finanzamt, altfall_klaerung, projekt_wochenstatus) | `katalogModelle-1204.gen.json` |
| Schritte | **251** (instantané 1204) / **252** (prod 07.12 après Profil-Verteilung v2) ; 1 à 8 par Ablauf | idem ; `src/modules/tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json` |
| **Signale du registre** | **46** (règles de la file : 33 ENTSCHEIDUNG + 2 SCHALTER + 11 C2) — 33 `zugeordnet`, 5 `ohne_aufgabe`, 4 `ohne_funktion` (dont `kette_schritt_wartet`), 4 `paie` | `src/lib/zwilling/netzKern.gen.json#register`, `signalRegister.js:60` |
| Signaux serveur (en plus, clé) | **2** : `adac_laeuft_ab`, `miete_ende` | `signalRegister.js:47` |
| **Starter serveur** | **8** (S08, S05, S09, S10, B05, S12, S17, S02) | `netzKern.gen.json#starter`, `drahtVorschlaege.js:345` |
| Règles signal→Funktion→Aufgabe (VORRAT) | **38** | `src/modules/tagesbericht/vorrat.js` (VORRAT_STANDARD) |
| **Drähte (liens proposés)** | **183** = 162 catalogue de base (S 78, U 17, F 21, R 38, B 8) + 5 QE + 3 T45 + 1 T15 + 5 T15-bis + 2 LN-Offenbach + 4 NK-Verw + 1 PSA | `drahtVorschlaege.js:29-221`, `drahtT15*.js`, `drahtLnOffenbach1208.js`, `drahtNkVerw1214.js`, `drahtResPsa1214.js` |
| … par effet | startet **134** · meldet **41** · beendet **8** | calcul sur les 183 |
| … par source | glocke 77 · ende 24 · regel 23 · ereignis 23 · schritt 17 · kalender 10 · kette 9 | idem |
| Sources distinctes (« signaux » au sens large) | **165** dans les 183 liens ; **185** dans la table des Schutz-Klassen | `docs/schalter/netz-schutz-erweitert-1202.md:64` |
| Décisions D1 de la propriétaire | **160** liens : 149 « ja / Stufe 1 », 11 « ja / Stufe 0 » (paie) | `src/lib/zwilling/draht-entscheidungen-20261128.json` |
| Faits à créer (FEHLENDE_SIGNALE) | **13** (11 livrés par migrations D2, 2 « hors app ») | `drahtVorschlaege.js:231` |
| Chaînes du code (Ketten) | **10** (abwesenheit, baustellenende, neuer_auftrag, aufnahme, audit_probe, 5 erneuerung_*) | `src/lib/ketten/repository.js`, `katalog.js:59` |
| Fusions modèle↔chaîne (Q-F) | **27** lignes FUSION (8 avec chaîne, 19 « flux du module sans chaîne ») | `src/lib/zwilling/katalog.js:90-125` |
| Conditions de fin (ENDE_FAKT) | **12** glocke (client) ; **21** côté serveur (greffe T1) | `katalog.js:134`, `docs/schalter/netz-schritt-ende-greffe-1204.md` |
| Schutz-Klassen | 53 Abläufe / 251 Schritte / 185 signaux classés | `netz-schutz-erweitert-1202.md:69-71` |
| Catalogue Zwilling | **1535** lignes | `docs/ZWILLING-1213/KATALOG-1213.json`, migration `20261213030000` |
| Migrations Netz/Zwilling/Tagesbericht-G | ~153 (liste `mighead`) dont ~110 `*_netz_*` | `supabase/migrations/` |

**Réponse « 46 ou 185 ? »** : les deux sont vrais, ce ne sont pas les mêmes objets.
- **46** = le *registre* des signaux-règles (la file de décisions / Kompass) qui ont une Funktion/Aufgabe : ce sont les « tours » du Netz.
- **185** = tous les *déclencheurs* qu'on a dû classer (paie/plan/person/…) : les 46 règles + les ~77 types de Glocke + les faits D2
  (`ereignis:*`) + les cadences (`kalender:*`) + les départs de Kette (`kette:*`) + `ende:<ablauf>` + `schritt:<ablauf>#n`.
- **183** = les *rails* (Drähte) qui relient ces déclencheurs aux 53 Abläufe.
- **8** = les starters que le serveur voit lui-même (sans navigateur).
→ À dessiner : 46 tours nommées, les autres déclencheurs comme petites « bornes » sur les quais (glocke / ereignis / kalender / kette / ende / schritt).

---

## A. LES ÉLÉMENTS

### A1. La structure (qui / quoi)

| # | Élément (DE) | Ce que c'est | Source (fichier:ligne) | Données | États | Statut |
|---|---|---|---|---|---|---|
| 1 | **Funktion** | poste de travail (17) ; porte des Aufgaben et des Schritte | `netzBasis.js:37` (normFunktion), `katalogModelle-1204.gen.json` | `tagesbericht_funktionen` | aktiv / archiviert ; « ohne Abteilung » | P |
| 2 | **Abteilung** | regroupement de fonctions = rôle (`rolle`) | `tagesbericht_funktion_abteilungen` ; `netzLeitstand.js:47` | idem | — | P |
| 3 | **Titular (haupt)** | personne principale d'une Funktion | `src/modules/tagesbericht/traegerAm.js:1-30` (zuordnungen art « haupt ») | Stamm `zuordnungen` | gültig_ab/bis, archiviert | P (`tagesbericht:vertretung` an) |
| 4 | **Vertretung** | remplaçants avec rang, « Kann nicht vertreten » | `traegerAm.js` (raenge, kannNicht) ; `zwilling_vertretung` (`20261213030000`) | Stamm + table | rang 1..n ; kann nicht | P |
| 5 | **Träger des Tages** | qui porte la Funktion ce jour (titulaire présent → remplaçant plus petit rang → personne) | `traegerAm.js` = jumeau de `tagesbericht_traeger_am` ; serveur `netz_motor_traeger` ; N1 `20261213696000` (lit `zwilling_verteil_profile`) | fenêtres d'absence, statut du jour, fériés RP | porteur / vertreten / **kein_traeger** | P |
| 6 | **Aufgabe** | tâche continue d'une Funktion (178) | `netzBasis.js:51` (normAufgabe) | `tagesbericht_themen` | aktiv / archiviert / vorbei (gueltig_bis) / noch nicht (gueltig_ab) ; « geteilt » si 2+ fonctions | P |
| 7 | **Signal (Regel)** | fait typé de la file → Funktion/Aufgabe | `signalRegister.js:60` ; `netzKern.gen.json` | ENTSCHEIDUNG/SCHALTER/C2_REGELN + VORRAT | routing : zugeordnet / ohne_aufgabe / ohne_funktion / **paie** ; vie : neu → in_arbeit → erledigt / verworfen (`signalAusEintrag`, :165) | P |
| 8 | **Signal serveur** | adac_laeuft_ab, miete_ende (tick serveur) | `signalRegister.js:47` | `fuhrpark_adac_ticken`, `material_miete_ende_ticken` | clé AN/AUS | P? |
| 9 | **Kanal (doublon)** | Glocke/TodoEcke/Material/Postfach qui doublent un signal (17 paires) | `signalRegister.js:128` KANAL_VORSCHLAEGE ; repli `signalEinmal.js` | notifications | « Auch gemeldet » replié | P? (`netz:signal_einmal_1204` pas dans la carte) |
| 10 | **Starter** | déclencheur vu par le serveur (8) | `drahtVorschlaege.js:345` T2_STARTER | Glocke antrag_neu + art ; kette ; regel | clé AN | P (antrag_art, kette_start, regel_server, urlaub_storno an) |
| 11 | **Draht / Verbindung** | rail X → Ablauf (183) | `drahtVorschlaege.js:24-221` | code (seule source) + décision en base `tagesbericht_draht_entscheidungen` | proposé → offen / ja / nein / verwaist ; Stufe 0/1 ; `wenn` (condition lue), `frage` | P |
| 12 | **Quelle (sorte de déclencheur)** | regel, glocke, ereignis, frist, kalender, kette, ende, schritt | `verdrahtungKern.js:62` QUELLE | — | — | P (frist : K, aucun lien n'en utilise) |
| 13 | **Kalender** | cadence woechentlich / monatlich / quartal / halbjaehrlich / jaehrlich | `verdrahtungKern.js:64` | jour ouvré RP | dû au 1er jour ouvré | P |
| 14 | **Ereignis (fait D2)** | fait serveur par groupe (fuhrpark, rechnung, verwaltung, projektierung, plan, material, fuehrerschein, psa, kette, regel) | `netzLauf.js` NETZ_EREIGNIS_GRUPPEN ; migrations `20261128900400…800`, `20261129900200`, `20261204200150`, `…201300`, `…202100-140`, `20261214170100` | `tagesbericht_netz_ereignisse_<groupe>()` | clé par fait | P (sauf material/fuehrerschein/plan/psa : P?) |
| 15 | **Ablauf-Modell (Ablaufvorlage)** | liste fermée 1–8 Schritte, sans retour ni récursion (P5) | `src/modules/tagesbericht/ablauf.js:1-20` ; `netzBasis.js:62` | `tagesbericht_ablaeufe` | aktiv / archiviert ; version ; « Ergänzung zur Kette » (5) | P |
| 16 | **Schritt** | étape n : Funktion, titre, Frist en Werktagen, ancre Aufgabe, profil, parties | `ablauf.js` ; `netzBasis.js:64` | idem | ancre fest / titel / vorschlag / ohne ; umgezogen ; archiviert | P |
| 17 | **Anker (Schritt→Aufgabe)** | ancrage étape ↔ Aufgabe (`aufgabe_id`, sinon titre exact, sinon ressemblance ≥ 0.5 / 0.75) | `verdrahtungKern.js:117` ; migration `20261128900100` | `aufgabe_id` facultatif | 81/227 sûrs au 28.11 | PART |
| 18 | **Teil (partie parallèle)** | une étape coupée en parties, chacune à un profil ; suite quand toutes faites | `docs/schalter/netz-profil-teile-1206.md` ; `20261207070500` ; `netz_schritt_teile_erledigt` | | offen / erledigt par partie | P? |
| 19 | **Profil-Empfänger** | une étape adressée à un PROFIL (tous ses comptes ; premier qui fait clôt) | `profilEmpfang.js` ; `20261206120500` | | profil sans membre → GF | P? |
| 20 | **Kette (chaîne du code)** | exécutant (portes, droits) d'un Ablauf fusionné | `src/lib/ketten/*.js` ; `katalog.js:59` | `state:ketten` | — | P |
| 21 | **Fusion (Q-F)** | une ligne, deux faces : modèle décrit / chaîne exécute (`zu` : étape de chaîne → n° étape) | `katalog.js:90` ; `katalogFusion.js` (clé `zwilling:kette_fusion_1204`) | | avec chaîne (8) / sans chaîne (19) | PART (clé fusion pas dans la carte : P?) |
| 22 | **Katalog-Zeile (Zwilling)** | ligne du catalogue 1535 : qui reçoit quoi ; ancre modell/regel/glocke/ereignis | `src/modules/zwillingRegler/anker.js` ; `20261213030000`, `20261213110000` | `zwilling_katalog`, `zwilling_anker` | sicher / doublon | P? |
| 23 | **Lien « ergaenzt »** | Ablauf → Kette | `netzBasis.js:26` ; `ablaufNetz.js:349` | `verknuepfungen` (déclaré) sinon catalogue | — | PART |

### A2. Le vivant (ce qui roule)

| # | Élément | Ce que c'est | Source | Données | États | Statut |
|---|---|---|---|---|---|---|
| 24 | **Dossier (`funktion_folge`)** | un Ablauf en cours = un train : copie figée du modèle, Anlass | `ablauf.js:13-20`, `ablaufKette.js` | `state:ketten` | laeuft / wartet / ueberfaellig / erledigt / abgebrochen (`ablaufNetz.js:135`) | P |
| 25 | **Schritt-Aufgabe (todo)** | tâche `kette:<dossier>:folge_<nr>` adressée au Träger du jour, Frist = relais + Werktage | `ablauf.js:17-19` | `state:koordination.todos` | offen / erledigt / storniert ; « wartet auf Weitergabe » | P |
| 26 | **Vorgang (étape suivie)** | étape que le moteur suit (herkunft dossier ou motor) ; porteur, échéance, fermeture | `20261201001000` ⑤ ; unique par identité `20261208020500` | `netz_motor_vorgaenge` | offen / geschlossen (grund : erledigt, fakt_da, signal_weg, abgebrochen) | P |
| 27 | **Aktion (geste du moteur)** | journal + file : starten / schliessen / weitergeben / erinnern | `20261201001000` ⑥ | `netz_motor_aktionen` | vorgeschlagen, wartet, ausgefuehrt, eingespruch, abgelehnt, simuliert, hinfaellig, kein_empfaenger | P |
| 28 | **Vorschlag (proposition)** | tun starten/melden/beenden, ablauf, nr, anlass `typ:objet`, draht_id, stufe ≤1 | `20261128900300` ① ; edge `supabase/functions/netz-vorschlaege/index.ts` | `tagesbericht_netz_vorschlaege` | offen / angenommen / verworfen ; une par Anlass ; une par protocole (`20261208014700`) | P |
| 29 | **Lage** | ce que le passage voit (Glocken type+objet, dossiers, cadences, faits D2) | `tagesbericht_netz_lage` (`20261128900300` ④) | | aus / nichts / neu | P |
| 30 | **Uhr / Stand** | état du passage (dernier, motif, compteurs) | `tagesbericht_netz_uhr`, `netz_motor_uhr`, `20261129900700` | | an_seit, echt_seit | P |
| 31 | **Glocke `netz_motor`** | la cloche d'un geste (une par geste et destinataire) | `notification_upsert`, `quelle_id netz:motor:<id>` | notifications | s'éteint quand le fait disparaît (`20261214120500`) | P |
| 32 | **Fakt (file unique)** | fait ouvert/fermé du Zwilling ; les étapes ouvertes du Netz y sont recopiées | `20261213050000` | `zwilling_fakten`, `zwilling_fakt_klingel` | ouvert / fermé ; sonne 1× par personne | P? |
| 33 | **Ausfall-Fakt** | « Schicht découverte » sans motif | `20261213110500` | | | P? |
| 34 | **Auftrag (GF → Funktion)** | commandement adressé à une FONCTION (todo `tba-…`) avec Frist et quittance | `src/modules/tagesbericht/auftrag.js`, `auftragDienst.js` ; `20261125260000` | `tagesbericht_auftraege`, `_auftrag_empfang` | offen → übernommen (in_arbeit) → erledigt | P (`tagesbericht:auftrag` an) |
| 35 | **Josan-Auftrag (livre des ordres)** | ordres de l'assistant → lignes proposées au Tagesbericht le soir | `src/modules/tagesbericht/josan.js` ; `lib/assistent/auftraege.js` | appareil | proposé / repris | P (`tagesbericht:josan` an) |
| 36 | **Dauerauftrag** | ordre permanent préparé par le serveur (15 min), « oui à chaque fois » | `20261112420400` ; cron `smart-dauerauftraege */15` | `smart_dauerauftraege`, `smart_vorbereitungen` | wartet_auf_ja / ja / nein | P? (`smart.dauerauftrag_server`) |
| 37 | **Frist D5** | échéance récurrente par tâche (monatlich, woechentlich, quartal…) | `src/modules/tagesbericht/fristen.js` ; `20261126120000` | `tagesbericht_fristen` | due / faite | P |
| 38 | **Aufgabe-Eskalation (Koordination)** | Aufgabe sans réponse 24 h → poseur + GF | `20261130131000` | todos | | P? |
| 39 | **Lern-Vorschlag (Tagesbericht G3)** | texte répété 3 jours/28 dans Erledigt/Geplant → proposer une Aufgabe fixe | `src/modules/tagesbericht/lernen.js` ; `20261125230000` | `tagesbericht_lernentscheide` | offen / angenommen / abgelehnt (motif) | P |
| 40 | **Netz-Lernen (« Das Netz lernt »)** | propose Frist = médiane mesurée (≥5 cas), paliers d'escalade, étape déplaçable | `src/modules/tagesbericht/zwillingLernen.js:1-15,222` | `netz_messung(30)` | brouillon → simuler → übernehmen | P (`zwilling:lernen_1203` an) |

### A3. Les règles et les réglages

| # | Élément | Contenu exact | Source | Statut |
|---|---|---|---|---|
| 41 | **Stufe 0–3** | 0 Aus · 1 Vorschlagen · 2 mit Einspruch (délai `einspruch_stunden` 24 h) · 3 Automatisch | `verdrahtungKern.js:35` ; `20261201001000` | P |
| 42 | **STUFE_FREIGEGEBEN = 1** | plafond côté NOYAU client/edge : un lien ne fait que proposer | `verdrahtungKern.js:37` | P (mais le MOTEUR serveur honore 2/3, voir 45) |
| 43 | **SCHUTZ (noyau)** | paie → 0 · person → 2 · geld → 1 · kunde → 1 · unumkehrbar → 1 | `verdrahtungKern.js:42-48` | P |
| 44 | **SCHUTZ_ARTEN (catalogue)** | paie, person, signatur, kunde, geld, unumkehrbar ; + « plan » côté serveur ; NIVEAU_SCHUTZ_MAX 1 | `katalog.js:74-76` ; `SCHUTZ_ABLAUF/FUNKTION/SCHRITT` `katalog.js:153-200` | P |
| 45 | **Décisions de niveau** | 30.11 Q-A : niveaux 2/3 ouverts ; 02.12 « echt_alles » : Stufe 3 pour tous les Abläufe, paie = 1 ; 04.12 T0 : argent ≤ 1 ; T14 « tout au 3 sauf Lohn et Geld » ; « kunde » niveau 3 sauf facturation | `KONZEPT…:330-338` ; `docs/schalter/netz-echt-alles-1202.md` ; `20261204200000`, `…200300-320`, `20261206110300` | P (echt_alles, stufen, geld_stufe1 an ; testmodus aus) |
| 46 | **Schutz-Klassen** | (art, element) → paie/plan/person/signatur/kunde/geld/unumkehrbar/frei + empreinte md5 ; « neu » ≤ 1 si changé | `20261202000480` ; `docs/schalter/netz-schutz-erweitert-1202.md` | P |
| 47 | **Motor-Einstellungen** | testmodus, einspruch_stunden 24, stufe_max 3, stufen_standard, **paliers {erinnerung 1, vertretung 2, leitung 3, gf 5}** jours ouvrés après échéance, leitung_funktion einsatzleitung, max 25 actions/10 Glocken par passage, 3 Glocken/personne/jour, schritt_ende, schutz_extra | `20261201001000:14-30` | P |
| 48 | **Eskalationskette par étape/Ablauf** | 1–4 paliers Erinnerung→Vertretung→Leitung→GF, « nach N Werktagen » 1–60 ; étape non « frei » : seulement Erinnerung/Leitung | `eskalationKette.js:1-15` ; `20261204100050`, `…201900`, `…201910` | P (`zwilling:eskalation_1204` an) |
| 49 | **Verantwortliche Funktion** | palier « Leitung » = Träger de la fonction responsable de l'Ablauf ; si c'est elle qui est en retard → GF | `eskalationVerantwortung.js` ; `20261204201320`, `…201950` | P? |
| 50 | **Signal-Schwelle** | Wartezeit 0–168 h avant départ automatique | `signalSchwelle.js` ; `20261204100000` | P |
| 51 | **Signal-Regler** | paliers en jours (TÜV 60/30/7, Beleg 3/7/14…) + priorité niedrig/normal/hoch | `signalRegler.js` ; `20261204200700` | P? |
| 52 | **Signal-Kanal** | glocke / digest (7 h) / still + Ruhezeiten ; escalade ≥3 sonne toujours | `signalKanal.js` ; `20261204200800` | P? |
| 53 | **Höchstlast (Funktion)** | n débuts d'étape max par jour ouvré par fonction (file) | `funktionRegler.js` ; `20261204200900` | P? |
| 54 | **Schritt-Steuerung** | ordre, classe, Endbedingung, automatisme par geste | `schrittSteuerung.js` ; `20261204201000` | P? |
| 55 | **Steuerung (centrale)** | brouillon + motif → Simulieren (4 semaines) → Übernehmen → versions → Zurücksetzen | `netzSteuerung.js` ; `20261201003100…003900`, `20261205100700…101100` | P |
| 56 | **Testmodus / Echtbetrieb** | tout simulé vs réel ; `netz:echtbetrieb_freigabe` | `20261201004100` | P (réel) |
| 57 | **Pause « fragt vorher »** | ⏸ plafond à 1, ▶ restaure | `pauseFragt.js` ; `20261204201110` | P |
| 58 | **Verteilung (décharge EL)** | liste fixe de 18 changements de porteur, übernehmen/zurück | `entlastung.js`, `zwillingVerteilung.js` ; `20261204200500` ; Profil-Verteilung v2/v3 `20261207120700`, `20261208000700` | P? |
| 59 | **Selbstständigkeit 1–5** | réglage unique du Zwilling ; Netz autopilote si domaine Abläufe ≥ 4 ; Stufe 5 « Beobachter » ajuste ses seuils | `zwillingRegler/selbst/selbst.js` ; `20261214120000-120200`, `20261213775000` | P? |
| 60 | **Frist minimale / Vorgänger** | transition minimale ; un dossier en avance n'escalade pas | `20261208021000`, `…022000` | P? |
| 61 | **Q-V (qui voit quoi)** | GF tout ; Einsatzleitung la partie planning ; chaque Abteilung ses fonctions — filtré serveur | `20261201002000:22-35` | P |

### A4. Le calcul (le cerveau pur et le jumeau)

| # | Élément | Ce qu'il fait | Source | Statut |
|---|---|---|---|---|
| 62 | **netzBauen** | sources → réseau (KNOTEN 6 : funktion, aufgabe, ablauf, schritt, signal, kette ; KANTE 6 : traegt, fuehrt, schritt, startet, meldet, ergaenzt) ; « nichtGelesen » | `netzBasis.js:14,28,91` | P |
| 63 | **netzPruefen** | 12 BEFUND : nicht_gelesen, schritt_funktion_fehlt, signal_funktion_fehlt, signal_aufgabe_fehlt, signal_ohne_aufgabe, signal_ohne_ablauf, ablauf_ohne_ausloeser, ablauf_ohne_folge, verknuepfung_ungueltig, kreislauf, funktion_ohne_aufgabe, funktion_ungenutzt | `ablaufNetz.js:39,83` | P |
| 64 | **verdrahten** | signal suit son Aufgabe (porteur du JOUR) ; étape s'ancre ; meldet dérivé ; startet ; 11 DRAHT_BEFUND ; empreinte FNV | `verdrahtungKern.js:73,159` | P |
| 65 | **verdrahtungDiff** | ce qui a bougé (signal_funktion, schritt_funktion, schritt_aufgabe, meldet_neu/weg, befund_neu/weg) | `verdrahtungKern.js:~318` | P |
| 66 | **stufeVon** | niveau effectif = réglage ↓ SCHUTZ ↓ STUFE_FREIGEGEBEN, avec « gruende » | `verdrahtungKern.js:353` | P |
| 67 | **reaktion** | pour UN fait : melden / starten / beenden ; jamais 2 Abläufe pour le même objet | `verdrahtungKern.js:371` | P |
| 68 | **draehteMitEntscheidung** | proposé ∧ « ja » = geltend ; verwaist | `verdrahtungKern.js:414` | P |
| 69 | **netzLauf** | un passage edge : Lage → lignes de propositions (stufe ≤ 1) | `netzLauf.js:228` | P |
| 70 | **netzStand** | état de chaque dossier (folgeLage) + charge par fonction {offen, ueberfaellig, wartet} | `ablaufNetz.js:144` | P |
| 71 | **simuliereSignal** | cascade datée (Werktage RP), profondeur 6, ausfall, unter (sous-Abläufe), kapazitaet, verfuegbar ; rend zeitlinie, blockiert, kreise, last, ende | `ablaufNetz.js:186-326` | P (`zwilling:was_waere_*` an) |
| 72 | **ausfallWirkung** | si la Funktion manque : par Ablauf l'étape qui bloque + nb derrière + signaux de fin | `ablaufNetz.js:329` | P |
| 73 | **ausfuehrendeKette** | Ablauf → chaîne qui l'exécute | `ablaufNetz.js:349` | P |
| 74 | **reglerSimulation(Schnell)** | REJOUE 4 semaines réelles passage par passage (15 min) avec ancien/nouveau réglage | `reglerSimulation.js:1-40`, `reglerSimulationSchnell.js` ; RPC `netz_zwilling_verlauf` `20261201003000` | P |
| 75 | **Rejeu réglages** | Schwelle, Kanal, Regler, Eskalation, Verantwortung, Funktion-Regler, Schritt-Steuerung : chacun rejoué sur 4 semaines | fichiers A3 | P/P? |
| 76 | **Messung** | délai réel par étape/fonction, part dans les temps, goulots, fermés automatiquement | `netzMessung.js` ; `20261203000100` | P |
| 77 | **Q3 Netz-Wirkung** | une proposition mesurée en heures de Schicht | `20261213730600` | P? |

### A5. Les écrans

| # | Écran | Où | Source | Statut |
|---|---|---|---|---|
| 78 | **NetzCockpit** | « Tagesberichte · Team » (Leitung) : phrase d'état, Wartet auf dich, Läuft gerade (barre), Probleme ; « Lohn entscheidest immer du » ; repli « Das Netz lernt, Was wäre, wenn? … » | `components/NetzCockpit.jsx` ; `netzCockpit.js` | P |
| 79 | **CockpitFuenf** | « Einstellungen des Netzes » ouvertes : 5 cartes (Steuerung, Verbindungen, FunktionRegler, SignalKanal, PauseFragt) | `src/modules/zwillingRegler/cockpitFuenf/CockpitFuenf.jsx` | P? |
| 80 | NetzLeitstand | feux vert/orange/rouge, 4 motifs, 5 niveaux, mesures 90 j | `components/NetzLeitstand.jsx`, `netzLeitstand.js:11-14` | P |
| 81 | NetzVorschlaege | Annehmen / Verwerfen des propositions | `components/NetzVorschlaege.jsx` | P |
| 82 | NetzLeitung | Entscheidungen des Motors (Ausführen / Ablehnen / Nicht mehr verfolgen) | `components/NetzLeitung.jsx` | P |
| 83 | NetzVerbindungen | les 183 liens : Ja / Nein / Zurücknehmen | `components/NetzVerbindungen.jsx` | P |
| 84 | NetzSteuerung | centrale de réglages | `components/NetzSteuerung.jsx` | P |
| 85 | NetzSchutzEinstufung / -Liste | classer un élément | `components/NetzSchutz*.jsx` | P |
| 86 | NetzRegelTest | tester une règle | `components/NetzRegelTest.jsx` | P |
| 87 | NetzSchrittErledigt | « Erledigt » du porteur | `components/NetzSchrittErledigt.jsx` | P |
| 88 | NetzQvLesen / NetzCockpitLesen | Cockpit en lecture pour EL et Abteilungen | `components/NetzQvLesen.jsx`, `NetzCockpitLesen.jsx` | P |
| 89 | MeineAblaufSchritte | « Mein Tagesbericht » : mes étapes | `components/MeineAblaufSchritte.jsx` | P |
| 90 | AblaufVerwaltung / QeAnlegen | éditer les modèles | `components/AblaufVerwaltung.jsx` | P |
| 91 | Stufe3VorschlagKarte, SignalSchwelleTeil, SignalReglerTeil, SignalKanalKarte, FunktionReglerKarte, SchrittSteuerung, EskalationKetteTeil, EskalationVerantwortungKarte, KetteFusionKarte, LernKarte, EntlastungKarte, ProfilVerteilungKarte, NetzPauseFragtKarte | cartes de réglage | `components/*.jsx` | P/P? |
| 92 | AblaeufeNeu | onglet « Entscheidungen & Abläufe » | `zwillingRegler/ablaeufeNeu/AblaeufeNeu.jsx` | P? |
| 93 | AuftraegeBlock / AuftraegeLeitung | Aufträge GF | `components/Auftraege*.jsx` | P |
| 94 | Fristen, LernVorschlaege, Signale | Fristen D5, Lernen G3, signaux du Tagesbericht | `components/` | P |
| 95 | netzBerichtDruck | imprimer le rapport du Netz | `netzBerichtDruck.js` | P |

### A6. Le serveur (le « dépôt » des trains)

| # | Élément | Rôle | Source | Cadence | Statut |
|---|---|---|---|---|---|
| 96 | **Edge `netz-vorschlaege`** | lit Lage + groupes D2 + carte → `netzLauf` → écrit les propositions | `supabase/functions/netz-vorschlaege/index.ts` | `tagesbericht_netz_ticken` toutes les 15 min (pg_net), « nichts » = aucun appel | P |
| 97 | **`netz_motor_ticken`** | ⓐ départ ⓑ observer ⓒ fermer observé ⓓ fermer proposition disparue ⓔ démarrer (≥2) ⓕ escalader ⓖ exécuter | `20261201001100:13-40` (+ réécritures 001400…004000, 0400 perf, 200230, 201990…) | pg_cron 15 min (posé par M3) | P |
| 98 | `netz_motor_ausfuehren` | exécute un geste ; RELAIS au porteur du jour de l'étape suivante | idem ② | | P |
| 99 | `netz_motor_stufe` / `_schutz` | niveau effectif / garde-fous côté serveur | `20261201001000` ③④ | | P |
| 100 | `netz_motor_fakt_da` | le fait est-il là ? true/false/null (jamais fermer sur null) | ⑧ | | P |
| 101 | `netz_leitstand(p_stichtag)` | feux, motifs, 5 niveaux, mesures | `20261201002000` | à la lecture | P |
| 102 | `netz_cockpit_teil` | cockpit lecture par profil | `20261204201100` | | P |
| 103 | `netz_zwilling_verlauf(28)` | historique pour le jumeau (sans noms) | `20261201003000` | | P |
| 104 | Fonctions D2 `tagesbericht_netz_ereignisse_*` | faits serveur | voir A1#14 | | P/P? |
| 105 | Autres crons voisins | zwilling-kette-woche-mahnen (6:23 ouvrés), smart-dauerauftraege, tagesbericht-auto-erinnerung (6:30-7 / 14-15), komm-autopilot, geld-lexoffice | migrations `20261213650300`, `20261112420400`… | | P? |

---

## B. LES INTERACTIONS — « X —(verbe, ce qui passe, déclencheur)→ Y · réf »

### B1. Structure (statique)
1. Funktion —(appartient à)→ Abteilung · `tagesbericht_funktion_abteilungen`
2. Funktion —(traegt, KANTE.TRAEGT)→ Aufgabe · `netzBasis.js:103`
3. Titular / Vertretung (rang) —(règle D1, chaque jour)→ Träger des Tages · `traegerAm.js` / `tagesbericht_traeger_am`
4. Absence (fenêtre, statut urlaub/krank/frei, « Kann nicht », Abwesenheit approuvée) —(rend absent)→ Titular → bascule vers Vertretung · `traegerAm.js`, `20261213110000` ③④
5. Profil (Träger choisi / principal / secondaire) —(zwilling_verteil_profile)→ Träger du Netz · `20261213696000`, `20261213121300`
6. Signal (Regel) —(fuehrt, routage VORRAT)→ Funktion + Aufgabe · `netzBasis.js:104`, `signalRegister.js:74`
7. Signal —(suit son AUFGABE, recalculé à chaque appel)→ Funktion qui la porte AUJOURD'HUI ; si déplacée : befund `signal_umgezogen` · `verdrahtungKern.js:182-200`
8. Signal de paie —(reste un NOM, jamais routé)→ ∅ · `verdrahtungKern.js:185`
9. Ablauf —(schritt n)→ Schritt —(porté par)→ Funktion · `netzBasis.js:105`
10. Schritt —(Anker fest/titel/vorschlag)→ Aufgabe · `verdrahtungKern.js:117`
11. Signal —(meldet DÉRIVÉ : même Aufgabe)→ Schritt · `verdrahtungKern.js:223-240`
12. Aufgabe « geteilt » (2+ fonctions) —(sichtbarFuer)→ toutes ces fonctions voient · `verdrahtungKern.js:165-180`
13. Ablauf-Modell —(ergaenzt / Fusion Q-F, `zu`)→ Kette du code (étape de chaîne ↔ n° d'étape) · `katalog.js:90`, `ablaufNetz.js:349`
14. Kanal (Glocke, TodoEcke, Material, Postfach) —(double)→ Signal unique (17 paires) · `signalRegister.js:128`
15. Draht —(décision ja/nein + Stufe)→ geltend · `verdrahtungKern.js:414`, `tagesbericht_draht_entscheidungen`
16. Ablauf / Schritt / Signal —(classé)→ Schutz-Klasse —(plafonne)→ Stufe · `20261202000480`
17. Katalog-Zeile —(ancre modell/regel/glocke/ereignis)→ Ablauf / Signal / Glocke → profils destinataires · `zwillingRegler/anker.js`, `20261213030000`, `…110000`
18. Katalog —(droit de fermer : porteur OU profil de la ligne OU sa Vertretung ; jamais paie/geld)→ Schritt · `20261213100000`

### B2. Démarrer (« startet », 134 rails)
19. Regel (navigateur) —(startet, propose, quand la file tourne)→ Ablauf · 23 liens `regel:` (ex. S40 ln_fehlt→ln_anforderung) · `drahtVorschlaege.js`
20. Glocke —(startet, type + objet seulement)→ Ablauf · 77 liens `glocke:` (ex. S07 arbeitsunfall, S60 fz_panne→fahrzeug_schaden)
21. Glocke antrag_neu + **art** (urlaub/krank/vorschuss/gespraech) —(startet, Starter serveur)→ urlaub_antrag / abwesenheit_ersatz / vorschuss / mitarbeitergespraech · `drahtVorschlaege.js:345`
22. Ereignis D2 —(startet)→ Ablauf · 23 liens (ex. S63 bussgeld→strafzettel, S96 tuev_faellig→fahrzeug, S104 plan:schicht_problem→problem_baustelle)
23. Kalender —(startet, 1er jour ouvré du créneau)→ Ablauf · 10 liens (S01 woechentlich→wochenplan_bestaetigung, S46/47/48/67 monatlich, S49/S32/S98 jaehrlich, S56 halbjaehrlich, S99)
24. Kette (départ d'une chaîne) —(startet, « Ergänzung »)→ Ablauf · 9 liens (S04, S12, S17, S21, S29, S30, S51, S55, S85)
25. **Schritt ouvert** —(startet sous-Ablauf, U01–U17)→ Ablauf ; **fin du sous-Ablauf —(renseigne « erledigt »)→ l'étape mère** · `drahtVorschlaege.js:118-137`, `verdrahtungKern.js:59`
26. **Fin d'Ablauf (`ende:`)** —(startet le suivant, F01–F24, souvent sous condition `wenn`)→ Ablauf · `drahtVorschlaege.js:139-161` ; moteur T1 `20261204200400`
27. Fait —(ne rouvre jamais le même Ablauf pour le même objet)→ ∅ (« un Ablauf par objet ») · `verdrahtungKern.js:395-398`, `netzLauf.js:274-288`
28. Proposition « starten » —(Annehmen de la GF → départ existant `ablaufGesten.starten`)→ Dossier · `netzVorschlaege.js:1-15`
29. Proposition « starten » —(niveau ≥ 2, après Schwelle et Einspruch 24 h ; niveau 3 tout de suite)→ départ par le moteur (Vorgang herkunft motor, étape 1 sonnée) · `20261201001100` ⓔⓖ, `20261204100000`

### B3. Renseigner, avancer, fermer
30. Fait —(meldet, R01–R41)→ étape `ablauf#n` du dossier ouvert pour le même objet (avancée / retard / blocage) · `drahtVorschlaege.js:164-204`
31. Fait (ENDE_FAKT, 12 client / 21 serveur) —(fermeture OBSERVÉE, schliessen, Stufe 3 par défaut)→ Vorgang fermé · `katalog.js:134`, `20261204201990`, `20261208010500`
32. Porteur —(« Erledigt melden und an ‹Funktion› weitergeben »)→ étape suivante (RELAIS PAR GESTE, sinon « wartet auf Weitergabe ») · `ablauf.js:19`
33. Moteur —(weitergeben : sonne le Träger du jour de la fonction suivante)→ Träger · `20261201001100` ②
34. Toutes les Teile faites —(débloque)→ étape suivante · `netz-profil-teile-1206.md`
35. Fait disparu —(beendet, B01–B08 ; ou ⓓ signal_weg)→ Ablauf / proposition fermés · `drahtVorschlaege.js:206-215`, `20261201001100` ⓓ
36. Dossier abgebrochen / storniert —(ferme)→ Vorgänge · ⓒ
37. Dernière étape fermée —(produit `ende:<ablauf>`)→ signal de fin → B2#26 · `20261204200400`
38. Cloche du Netz —(s'éteint quand son fait a disparu)→ Glocke retirée · `20261214120500`

### B4. Escalader (Erinnerung → Vertretung → Leitung → GF)
39. Échéance + 1 Werktag —(erinnern palier 1)→ Träger du jour · `20261201001000` paliers
40. + 2 Werktage —(palier 2)→ Vertretung présente, sans « Kann nicht », plus petit rang (lit `tagesbericht_abwesend_am`) · `20261201001300`
41. + 3 Werktage —(palier 3)→ Träger de `leitung_funktion` (einsatzleitung) ou de la fonction RESPONSABLE de l'Ablauf ; si c'est elle → GF · `20261204201320`, `…201950`
42. + 5 Werktage —(palier 4)→ Geschäftsführung · idem
43. Étape garde-fou (paie, geld, kunde…) —(refuse)→ paliers Vertretung et GF (seulement Erinnerung / Leitung) · `eskalationKette.js:7-9`
44. Signal-Kanal / Ruhezeiten —(retient ou replie)→ Glocke (digest 7 h, still) ; escalade ≥3 sonne toujours · `signalKanal.js`
45. Plafonds —(limitent)→ 25 gestes / 10 Glocken par passage, 3 Glocken / personne / jour · `20261201001000`
46. Aufgabe (Koordination) sans réponse 24 h —(eskaliert, kritisch)→ poseur + GF · `20261130131000`

### B5. Régler (Steuerung) et garde-fous
47. Leitung —(Stufe par Ablauf / étape / signal / geste)→ `netz_motor_stufen` —(plafonné par Schutz-Klasse, stufe_max, clé `netz:stufen_1201`)→ niveau effectif · `20261201001000` ②④
48. Réglage —(Simulieren : rejeu 4 semaines, ancien vs nouveau)→ différence —(Übernehmen, version)→ Motor-Einstellungen —(Zurücksetzen)→ version d'avant · `netzSteuerung.js:1-15`
49. Paie —(Stufe 0 au noyau ; 1 sous « echt_alles »)→ jamais automatique · `verdrahtungKern.js:43`, `netz-echt-alles-1202.md`
50. Argent —(≤ 1)→ proposer seulement · `20261204200000`
51. ⏸ Pause —(plafond 1)→ tout « fragt vorher » ; ▶ —(restaure)→ · `pauseFragt.js`
52. Testmodus —(tout « simuliert »)→ Aktionen sans effet · `20261201004100`
53. Selbstständigkeit (domaine Abläufe ≥ 4) —(autopilote)→ niveau du Netz · `20261214120100`
54. Verteilung —(change le porteur d'étapes EL → Sicherung / Fuhrpark)→ Schritt.funktion · `20261204200500`

### B6. Voir et décider (profils)
55. Moteur —(proposition « fliegende Karte »)→ Leitung (NetzVorschlaege, Wartet auf dich) —(Annehmen / Verwerfen)→ moteur · `20261128900300` ⑥⑦
56. Moteur niveau 1 / Einspruch niveau 2 —(Ausführen / Ablehnen / Nicht mehr verfolgen)→ Leitung · `netzLeitung.js`
57. Leitstand —(filtré Q-V)→ GF (tout), Einsatzleitung (planning), Abteilung (ses fonctions) · `20261201002000`
58. Étape —(tâche au Träger ; ou au PROFIL : tous ses comptes, premier qui fait clôt ; profil vide → GF)→ « Meine Ablauf-Schritte » · `profilEmpfang.js`
59. Étapes ouvertes du Netz —(recopiées)→ file unique `zwilling_fakten` → Kompass / Lage / bande Zwilling · `20261213050000`
60. GF —(Auftrag adressé à une FONCTION, Frist)→ Träger / Abteilung —(Übernehmen = quittance)→ todo in_arbeit · `auftrag.js`
61. Josan (livre d'ordres) —(propose le soir)→ Tagesbericht (Erledigt / Geplant), jamais écrit sans geste · `josan.js`
62. Dauerauftrag —(préparé à l'échéance, 15 min)→ préparation « wartet_auf_ja » → compte (oui / non) · `20261112420400`

### B7. Mesurer, simuler, apprendre
63. Vorgänge fermés —(délais réels)→ Messung (par étape, fonction ; goulots ; fermés automatiquement) · `20261203000100`
64. Messung —(médiane ≥ 5 cas)→ Netz-Lernen —(brouillon Frist / paliers / étape déplaçable)→ Steuerung · `zwillingLernen.js`
65. Tagesbericht (Erledigt / Geplant répétés 3 j / 28) —(Lern-Vorschlag)→ GF —(annehmen)→ nouvelle Aufgabe fixe de la Funktion · `lernen.js`
66. Signal fictif + date —(simuliereSignal)→ cascade datée (Abläufe, étapes, charge par fonction, date de fin, blocages, cycles) · `ablaufNetz.js:196`
67. Funktion absente —(ausfallWirkung)→ Abläufe bloqués à l'étape i + nb derrière · `ablaufNetz.js:329`
68. Changement d'Aufgabe —(verdrahtungDiff)→ liste de ce qui a bougé · `verdrahtungKern.js`
69. netzPruefen / verdrahten —(befunde)→ lacunes : ablauf_ohne_start (3 Abläufe sans aucun rail : altfall_klaerung, ausschreibung_angebot, steuer_finanzamt), schritt_ohne_signal, kreislauf · `ablaufNetz.js:83`
70. Stufe 5 « Beobachter » —(ajuste seuls 3 seuils : aufgabe_eskalation h, nachtrag j, nachweis j)→ Fristen · `20261213775000`

### B8. Liens du Netz vers les autres mondes du Zwilling
71. Proposition du Netz —(mesurée en heures de Schicht ; sinon « nicht messbar »)→ Q3 / liste des options du Regler · `20261213730600`
72. Ablauf —(rattaché à un maillon de la Kette der Stunde ou à une Bedingung ; VORSCHLAG à confirmer)→ 1 Beauftragt (neue_baustelle, ausschreibung_angebot, nachtrag, projekt_controlling, projekt_wochenstatus, altfall_klaerung) · 2–3 Geplant/Bestätigt (wochenplan_bestaetigung, schicht_tausch, fahrgemeinschaft_ausfall, abwesenheit_ersatz, urlaub_antrag) · 4 Durchgeführt (sicherungsplan, problem_baustelle, qualitaet_baustelle, arbeitsunfall, baustellenende) · 5 Nachgewiesen (ln_anforderung, audit_probe) · 6 Freigegeben (monatsabschluss_lohn, vorschuss) · 7 Bilanz (einsatz_zur_rechnung, rechnung_verfolgung, storno_ausgangsrechnung, eingangsrechnung, ust_bwa, steuer_finanzamt, jahresabschluss) · Person in Regel (nachweis_ablauf, neueinstellung, austritt, mitarbeitergespraech, strafzettel, auslagen) · Eingewiesen (unterweisung_schulung, nichtkonformitaet, prozess_verbesserung, qm_jahresbewertung) · Fahrzeug & Fahrer (fahrzeug, fahrzeug_nehmen, fahrzeug_rueckgabe, fahrzeug_schaden, fuehrerschein_kontrolle) · Unterkunft (4) · Material (4) · Kraftstoff (tankbeleg, tank_kontrolle, tank_beleg_fehlt) · `docs/planspiel-1215/listen.json#rattachement` — **K/PART : « von der Inhaberin zu bestätigen »**
73. Signal (Regel) —(alimente)→ Bedingung (8) : Person in Regel ← pflicht_vor_einsatz, nachweis_laeuft_ab, ma_nicht_planbar ; Eingewiesen ← einweisung_fehlt ; Fahrzeug ← fahrzeug_tuev_laeuft_ab, fuehrerschein_laeuft_ab, fahrzeug_bedarf ; Fahrt ← fahrt_nach_planaenderung ; Unterkunft ← unterkunft_fehlt ; Material ← material_nicht_bereit, material_rueckgabe_ueberfaellig, bestand_niedrig ; Kraftstoff ← kraftstoff_offen, beleg_fehlt ; System ← — · `docs/planspiel-1215/daten.json#bedingungen`
74. Goulot de la Kette (maillon le plus sous son Soll) —(réordonne)→ listes des Abläufe (Ablauf-Kontrolle, Engpass je Träger, Vom Ereignis gestartet) ; jamais paie/absence · `zwillingRegler/q2rest/engpassFuehrt.js`
75. Ablauf réel —(écart à son modèle, « Warum? »)→ Ablauf-Kontrolle · `zwillingRegler/etape6/kontrolle.js`, `20261213080000`
76. Regler « Schritte fristgerecht » —(Ist 4 sem., Soll, atteignable)→ Frist d'étape · `20261213090000`
77. Événement (Krankmeldung, Planänderung…) / Ausfall —(prévient ses profils)→ file Zwilling (et peut être un fait D2 du Netz) · `20261213050000`, `…110500`
78. Kette d'escalade de la Kette der Stunde (Woche mahnen) —(cron 6:23)→ profils · `20261213650300` (voisin, hors Netz strict)
79. Ketten exécutées —(une seule main : mesurer exécution/erreur)→ autonomie · `20261213120000` ③

---

## C. EXEMPLES RÉELS À MONTRER

**C1. Signaux (tours), un par famille**
- `ln_fehlt` → ln_ausgang « LN-Anforderungen senden und anmahnen » → startet `ln_anforderung` (S40)
- `kraftstoff_offen` → tank_ln → `tankbeleg` (S64) ; `beleg_fehlt` → `tank_beleg_fehlt` (S65)
- `fahrzeug_tuev_laeuft_ab` → lager_fuhrpark « Fuhrpark — Anmeldung, TÜV, Wartung » → `fahrzeug` (S50, + jumeau serveur S96)
- `nk_bewertung_offen` → qm → `nichtkonformitaet` (S27) ; Ablauf le plus démarré : nichtkonformitaet (8 rails entrants)
- `tausch_offen` → einsatzleitung « Abwesenheiten und Ersatz einplanen » → `schicht_tausch` (S02, starter serveur)
- paie (nom seulement) : `abwesenheit_offen`, `lohn_ist_abweichung`, `lohn_abrechnung_ungesehen`, `monat_nicht_abschliessbar`
- sans porteur : `aufgabe_ueberfaellig`, `bericht_kritisch`, `aufgabe_blockiert`, `kette_schritt_wartet`

**C2. Chaînes d'étapes (rails internes d'un train)**
- `arbeitsunfall` « Arbeitsunfall eines Mitarbeiters » : einsatzleitung (0 j, Unfallmeldung aufnehmen) → sicherung (1, Unfallort prüfen) → verwaltung (3, Unfallanzeige an die BG — **unumkehrbar**) → qm (3, als Nichtkonformität bewerten → U05 sous-Ablauf nichtkonformitaet) → personal_lohn (5, Ausfallzeit — **paie**)
- `neue_baustelle` (Ergänzung zur Kette neuer_auftrag) : rechnungswesen 2 → sicherung 3 (U01 → sicherungsplan) → fuhrpark_uebergabe 1 (U02 → fahrzeug_nehmen) → rechnung_unterkunft 3 (U03 → unterkunft) → qm 1 (U04 → qualitaet_baustelle) → einsatzleitung 1 → ausschreibung_qm 5 ; fin → F21 mietmaterial
- `einsatz_zur_rechnung` (8 étapes, 6 fonctions) : einsatzleitung → ln_ausgang → tank_ln → rechnungswesen (kunde) → rechnung_unterkunft → ln_ausgang (R06 rechnung_fehlt) → buchhaltung (fin observée `rechnung_zugeordnet`) → steuer (unumkehrbar) ; fin → F08 rechnung_verfolgung
- `urlaub_antrag` : antrag_neu(art urlaub) S08 → verwaltung → einsatzleitung (R38 Einsatz-Freigabe) → verwaltung → personal_lohn ; storno → B05 beendet ; fin → F02 abwesenheit_ersatz (si Schichten planifiées)
- `wochenplan_bestaetigung` : kalender:woechentlich S01 ; R33 bestaetigung_offen J+1/J+3 ; U13 → fahrzeug_nehmen, U12 → unterkunft_einzug

**C3. Cascade simulée (concept §12, prod 28.11)** : accident du travail mardi 01.12, toutes suites conditionnelles réalisées → **9 Abläufe, 39 étapes, fin 09.02.2027** ; charge Einsatzleitung 7, QM 7, Verwaltung 5, Buchhaltung 4. **Sans la Verwaltung : tout s'arrête à l'étape 3 d'`arbeitsunfall`, rien derrière ne démarre.** (`KONZEPT…:288-296`)

**C4. Point de fragilité** : Einsatzleitung porte 38 étapes dans 35 des 53 Abläufe ; Buchhaltung 26 étapes / 23 Abläufe ; Verwaltung 20/14 ; rechnung_unterkunft 20/13 (calcul sur `katalogModelle-1204.gen.json`).

**C5. Cycle dessiné** : `nichtkonformitaet` → F13 `unterweisung_schulung` / F14 `prozess_verbesserung` / F15 `audit_probe` ; `qualitaet_baustelle` → F10 → `nichtkonformitaet` (aucun cycle : banc `draht_kreis`).

**C6. Escalade réelle** : étape `tank_beleg_fehlt#1` (Frist 2 j) non faite : J+1 ouvré rappel au porteur tank_ln → J+2 Vertretung → J+3 Leitung (einsatzleitung) → J+5 GF ; mais étape paie/geld (#3) : seulement Erinnerung et Leitung.

**C7. Les 3 Abläufe sans aucun rail d'entrée** (démarrage seulement à la main) : `altfall_klaerung`, `ausschreibung_angebot`, `steuer_finanzamt`.

---

## D. PROPOSITION DE DESSIN — « la ville-réseau ferroviaire du Netz »

**Grammaire** (imposée) : lumière dorée = une heure · train = un dossier · lumière qui monte à la tour = un signal · éclair bleu =
perturbation · carte volante = décision envoyée à un profil · main dorée = action que le jumeau fait seul · gare qui pulse = goulot ·
transparence = estimé · pointillé = concept non programmé.

### D1. Plan général (couches de bas en haut)
1. **Le sol = la ville des Abteilungen** : 9 quartiers (Disposition/Einsatzleiter, LN-Büro, Verwaltung, Lohn, Material, Fuhrpark, QM,
   Projektmanager, Master/Buchhaltung) + 1 terrain vague « ohne Abteilung » (projekt_altlasten_steuer, ausschreibung_qm).
2. **Les 17 gares = les Funktionen**, chacune dans son quartier. Taille = nombre d'étapes portées (Einsatzleitung la plus grande, gare
   centrale). Sur le quai : le **chef de gare du jour** (Träger des Tages) ; derrière lui, en file, les remplaçants numérotés (rang) ;
   un remplaçant barré = « Kann nicht ». Gare sans chef = lanterne rouge « kein Träger ».
3. **Les entrepôts de la gare = les Aufgaben** (178 caisses étiquetées ; une caisse partagée posée sur deux quais = « geteilt »).
4. **Les 53 lignes de train = les Ablauf-Modelle** : chaque ligne passe de gare en gare dans l'ordre des Schritte ; la longueur d'un
   tronçon = Frist en Werktagen. Couleur de ligne = maillon de la Kette der Stunde / Bedingung (rattachement B8#72, en transparence car
   « à confirmer »).
5. **Les 46 tours de signal** au bord des voies, chacune reliée par un câble à SA gare et SA caisse (Aufgabe). 4 tours grises
   « paie » sans câble (un nom). 4 tours sans câble « ohne Funktion ». Autour : petites bornes = Glocken (77), cadrans d'horloge =
   Kalender (10), boîtes D2 = Ereignisse (23), aiguillages de Kette (9).
6. **Les 183 rails d'aiguillage (Drähte)** : vert plein = « startet » (134), fin trait = « meldet » (41) vers un QUAI précis
   (`ablauf#n`), rouge = « beendet » (8). Un rail porte une étiquette `wenn`. Les 8 Starters serveur = rails éclairés en continu.
7. **Le dépôt / la tour de contrôle (au centre)** = serveur : edge `netz-vorschlaege` et `netz_motor_ticken` qui battent toutes les
   15 min (une pulsation lumineuse qui parcourt le réseau). À côté : **la centrale « Steuerung »** (pupitre avec curseurs Stufe 0–3,
   bouton ⏸ Pause, clé Testmodus, sélecteur Selbstständigkeit 1–5).
8. **Les sous-sols** = les 10 Ketten du code (voies souterraines sous les lignes fusionnées, « le modèle décrit, la chaîne exécute »).

### D2. Ce qui bouge
- **Train = Dossier** : un wagon par étape, le wagon de tête allumé = étape en cours. Couleur : vert laeuft, orange ueberfaellig/
  verspätet, rouge blockiert (4 plaques : verspätet · kein Träger · wartet auf Mensch · wartet auf Ereignis).
- **Lumière qui monte à la tour = signal** : un fait (cloche, fait D2, horloge, fin de train) monte du sol vers sa tour ; la tour
  lance soit un rail vert (startet → nouveau train), soit un rayon vers un wagon (meldet), soit un rail rouge (beendet).
- **Carte volante = décision** : de la tour de contrôle vers le profil (Leitung : « Wartet auf dich » ; Abteilung ; porteur) —
  propositions Stufe 1, Einspruch Stufe 2 (la carte a un sablier 24 h), Aufträge GF, Lern-Vorschläge, Daueraufträge « oui ? ».
- **Main dorée = le jumeau agit seul** (Stufe 3 / autopilote) : fermer une étape quand le fait est là, passer le relais, sonner un
  rappel, démarrer un sous-Ablauf. **Jamais sur la voie Lohn** (voie grise, cadenas « Lohn entscheidest immer du ») ; voie Geld = main
  à demi (≤ 1, proposer). Les 21 conditions de fin = petits capteurs dorés sur les quais.
- **Escalade = 4 cloches en escalier** au-dessus d'un wagon en retard : J+1 chef de gare → J+2 remplaçant → J+3 tour Leitung/fonction
  responsable → J+5 GF (étage le plus haut). Sur voie protégée, les marches 2 et 4 sont murées.
- **Éclair bleu = perturbation** : absence (le chef de gare disparaît), Ausfall de Schicht, panne, accident, Krankmeldung — l'éclair
  tombe sur la gare et la ligne se fige derrière (ausfallWirkung).
- **Gare qui pulse = goulot** (Messung : fonctions avec le plus d'étapes ouvertes en retard ; aujourd'hui Einsatzleitung 35/53).
- **Lumière dorée = heures** : les propositions mesurées en heures de Schicht (Q3) et les trains rattachés aux maillons de la Kette ;
  le reste « nicht messbar » sans lumière (jamais un faux zéro).

### D3. Les blocages à 5 niveaux (zoom)
Wagon (étape) → train (Ablauf) → gare (Funktion) → quartier (Abteilung) → ville (Betrieb). À chaque niveau, une ampoule 3 couleurs et
le compteur des 4 motifs. Q-V : la GF voit la ville entière, l'Einsatzleitung les lignes qui passent par ses gares, chaque Abteilung
ses quais (calques).

### D4. Le jumeau « Was wäre wenn » (calque fantôme, transparent)
Un train fantôme lancé d'une tour avec une date (simuliereSignal) : il trace sa cascade datée sur 6 niveaux de profondeur, avec une
ombre par fonction absente ; les réglages en essai (Steuerung) sont rejoués sur « 4 semaines de rails fantômes » avant/après.

### D5. Pointillés (concept ou non prouvé en prod)
- Rattachement Ablauf → maillon de la Kette (à confirmer par la propriétaire).
- Signaux à créer restés « hors app » : `ereignis:antrag:auslagen` (S11), `ereignis:rechnung:eingang` (S45).
- Quelle « frist » (aucun rail).
- Fusion Q-F pour les 19 lignes « sans chaîne ».
- Anker Schritt→Aufgabe pour les étapes non ancrées (seulement 81/227 sûres le 28.11).
- Liens des clés postérieures au 05.12 (profil_empfang/teile/verteilung, ende_fakten, signal_einmal/kanal/regler, NK-Verw R40/R41/
  S110/S111, PSA S112, LN-Offenbach R39/S109, autopilote 1214) : dessinés pleins mais avec un petit « ? » (état prod non lu ici).
- Les 3 Abläufe sans aucun rail d'entrée : lignes en cul-de-sac, démarrage manuel (une main humaine sur le levier).

### D6. Légende à mettre dans l'image (rien n'oublier)
17 gares · 9 quartiers · 46 tours (+2 serveur) · 8 starters · 183 rails (134/41/8) · 53 lignes · 251 quais · 10 voies souterraines ·
4 niveaux Stufe (0–3) + plafond paie/geld · 4 motifs de blocage · 5 niveaux de zoom · 4 paliers d'escalade (1/2/3/5 Werktage) ·
pulsation 15 min · 4 semaines de rejeu · « Lohn entscheidest immer du ».
