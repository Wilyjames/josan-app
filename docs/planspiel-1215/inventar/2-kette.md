# Inventar 2 — Die Kette der Stunde und alles, was an ihr hängt

Stand : code de `/home/user/josan-app` (lecture seule) le 15.12.2026, concept `KONZEPT-ZWILLING-1213.md` ch. 3, 6, 13, 14, 16 et `PLANSPIEL-KONZEPT-1215-EXISTANT.md`.
Chemins relatifs à `src/`. `ZR/` = `src/modules/zwillingRegler/`. `LK/` = `src/lib/ketten/`.

Légende statut : **P** = programmé et monté · **P(clé)** = programmé derrière une clé `read_from` (AUS par défaut, seul « an » allume) · **T** = partiel (une partie mesurée, une partie « nicht gemessen ») · **K** = concept seulement (rien dans le code).

Règle transversale (vaut pour tout le dessin) : un chiffre a trois états possibles en plus de sa valeur — **gemessen**, **geschätzt** (observateur, jamais compté dans Lücke/Engpass), **nicht gemessen / nicht gelesen** (jamais un 0). Chaque valeur porte sa **Quelle** et son **Stand** (fraîcheur ; > 24 h = « veraltet »).

---

## A. LES ÉLÉMENTS

### A1. La chaîne elle-même

| # | Élément (nom app) | Ce que c'est | Où (fichier : fonction) | Source de données | États possibles | Statut |
|---|---|---|---|---|---|---|
| A1.0 | **Kette der Stunde** (titre `KP_TITEL`) | L'écran de direction : « Jede beauftragte Stunde auf ihrem Weg bis zur Bilanz — gemessen, nie eingetippt. » | `ZR/kettePremium/KettePremium.jsx` ; vue d'hier `ZR/components/StundenKette.jsx` ; en tête du Leitstand premium `ZR/leitstandPremium/KetteKopf.jsx` (frise horizontale, flèches) | voir A1.1–A1.9 | « wird gemessen … » / « Wochenplan konnte nicht gelesen werden » / affichée | P(clé `zwilling:stundenkette_1213`, `zwilling:kette_premium_1213`, `hotfix:kette_kopf_1215`) |
| A1.1 | **Glied 1 · Beauftragt** | Heures commandées (base = 100 %). Profil Projektmanager, module Projekte | `ZR/stundenKette.js:GLIEDER` ; mesure `wocheMessen` / `ketteWahrMessen` (`ZR/kettePremium/wahrheit.js`) | Wochenplan : toutes les Schichten (Ausfälle compris, « Kein Bestellung » exclu) ; sous HF1 ligne 26 : **Soll du LV par projet et par Funktion, au prorata** (`kettePremium/vertrag.js:vertragFenster`) ; sous `messung_alles` : plan = base, LV = **Hülle** à côté | gemessen · geschätzt (part LV au prorata) · `mehr` (plan > Soll : « über dem Soll geplant ») | P / T |
| A1.2 | **Glied 2 · Geplant** | Heures posées dans le plan (`geplanteSchicht` : ni storniert ni Ausfall). Einsatzleitung, Einsatzsteuerung | idem | Wochenplan | ja / nein (perte « nicht geplant ») | P |
| A1.3 | **Glied 3 · Bestätigt** | Schichten confirmées par l'employé. Einsatzleitung, Bestätigung | `schichtWeg` | Wochenplan (`e.unbestaetigt`) | ja / nein | P |
| A1.4 | **Glied 4 · Durchgeführt** | Schichten constatées. Einsatzleitung (+ Sakra), Durchführung | `schichtWeg` (wahrheit.js:87) | `state:durchfuehrung` (constat), sinon `state:ist` (Ist-Zeit von/bis), `state:anwesen` (Präsenz « anwesend »), ou LN prouvé | ja / offen (« noch nicht erfasst ») / nein (« nicht durchgeführt » ou « abwesend ») / nicht gelesen | P |
| A1.5 | **Glied 5 · Nachgewiesen** | LN prouvé. LN-Management (`lnb`), Leistungsnachweise | `schichtWeg` | `state:ln` : st ∈ {akzeptiert, unterschrieben, abgeleitet} ou case « LN » cochée | ja / offen / nicht gelesen. **Jamais « nein »** (un LN manquant peut encore arriver) | P |
| A1.5a | **LN-Schritte** (sous-étapes du maillon 5) | Répartit Ist+offen du maillon 5 par étape du LN | `wahrheit.js:lnStufenMessen`, `LN_STUFEN` ; rendu `KettePremium.jsx` (`data-anker="zwilling.stundenkette.ln_stufen"`) | RPC `zwilling_messung_ln_stufen` (étapes seules, par sid) via `stundenKetteLaden.js:lnStufenLesen` | 9 étapes : Rücklauf geprüft · Rücklauf da, zu prüfen · Versendet, Rücklauf ausstehend · Freigegeben, nicht versendet · Büro unterschrieben, nicht freigegeben · Vorbereitet · In Korrektur · Abgelehnt · Ohne LN-Dokument | P(clé `zwilling:messung_alles_1213`) |
| A1.5b | **LN-Fakten** (Prüfscore, Postfach-Radar) | Dit POURQUOI les heures du maillon 5 ne sont pas prouvées et à qui les rendre | `kettePremium/lnFakten.js:lnFaktenMessen` ; `VertragListe.jsx:LnFaktenListe` | RPC `zwilling_fakten_lesen` (faits `ln_pruefscore`, `ln_fehlt`) | heures par fait / reste sans fait | P(clé `fix:stundenkette_wahrheit_1213`) |
| A1.6 | **Glied 6 · Freigegeben** | Ist-Zeit libérée, mois clos. Lohnbuchhaltung, Zeitbefund/Abschluss. **Boîte noire de la paie** : seul le STATUT est lu | `wahrheit.js:freigabeStufe` ; `leitstand/kette.js` (même règle) | `state:ist[e.id].st === "ok"` (statut seul) ; `state:monatsabschluss` réduit au statut (`nurAbschlussStatus`) → `abgeschlossen` h | ja / offen / ohne_quelle (« nicht gemessen »). Jamais d'heure, de montant ni de taux de paie | T (statut seul ; vue d'hier : `null`) |
| A1.7 | **Glied 7 · Bilanz** | Consommation de l'enveloppe LV. Projektmanager (+ Statistiker) | `wahrheit.js:bilanzEinrechnen` ; `leitstand/lvAbrufe.js:bilanzStunden` | Abrufe des LN au LV-Tracker, positions en heures seulement (`BILANZ_QUELLE` = « LV-Tracker (Abrufe der LN, nur Mengen) »), bornées par le maillon 5 | ja / offen (Abruf peut venir) / nicht gemessen | P(clé `messung_alles`) |
| A1.7a | **LV-Hülle / Beobachter** | Enveloppe LV **estimée** dès le plan confirmé : abgerufen (mesuré) + vergangen erwartet + geplant ; unbestätigt montré non compté | `kettePremium/lvBeobachter.js:lvBeobachten`, `lvHuelle` ; rendu « Beobachter — LV-Hülle aus dem bestätigten Plan » | projets (`state:projekte`), Wochenplan à venir, Totzeit (`conceptReste/totzeit.js`) | ton : `ueber` (rouge) / `knapp` (orange) / ok ; toujours « geschätzt » ; n'entre jamais dans Lücke/Engpass | P(clé `messung_alles`) |
| A1.8 | **Hülle (Glied 1)** | Soll LV du projet (somme des postes, pool compté une fois) en face du plan, sans créer de perte | `wahrheit.js:ketteBerechnen` (`huelle`) ; `vertrag.js:sollPosten`, `fensterAnteil` ; `VertragListe.jsx` | `projekte/sollLvGruppen1212.js`, `sollStunden` du projet, Zeitraum du projet | projet avec Soll+Zeitraum / sans (le plan reste maillon 1) | P(clé) |
| A1.9 | **Schicht (heure qui coule)** | L'unité qui traverse : une Schicht = `net/60` h, un chemin `weg[1..7]` | `wahrheit.js:schichtWeg`, `ketteWahrMessen` ; `stundenKette.js:wocheMessen` | Wochenplan (`weekEinsaetze`), sid du jour | par maillon : ja / offen / nein / null (déjà perdue) | P |
| A1.10 | **Ist / offen / Verlust par Glied** | Ist = heures « ja » ; offen = en route ; Verlust = perdues À ce maillon | `ketteWahrRechnen` (wahrheit.js:262) ; légende « Ist · noch nicht erfasst · Verlust · Soll » | dérivé | gemessen / nicht_erfasst / nicht_gelesen / ohne_quelle (`STATUS_TEXT`) | P |
| A1.11 | **Je Baustelle / Verlust je Projekt** | Détail par chantier d'un maillon (ja, offen, −verlust) | `ketteWahrRechnen` → `teile`, `jeProjekt` ; `ketteSumme` | dérivé | trié perte ↓ | P |
| A1.12 | **Lücke (festgestellt)** | Σ des pertes affichées = beauftragt + mehr − (Ist+offen du dernier maillon mesuré) ; arrondie une fois | `ketteWahrRechnen` ; vue d'hier `ketteRechnen` (télescopique) | dérivé | >0 rouge / 0 ok / null (nicht gemessen) | P |
| A1.13 | **Engpass** (goulot) | Maillon mesuré qui perd le plus ; sous Q1 : **plus grand écart au Soll** (`engpassNachSoll`, jamais une estimation) | `ketteWahrRechnen` ; `q1Konzept/q1Konzept.js:engpassNachSoll`, `ketteMitSollEngpass` | dérivé + Soll | maillon nr / « keiner » ; texte « „X" bremst die Kette am stärksten » (`reglerPremium/GliederPremium.jsx:142`) | P (Q1 : P(clé `zwilling:q1_konzept_1213`)) |
| A1.14 | **Angekommen** | Part arrivée au dernier maillon mesuré | `KettePremium.jsx` tuile 2 | dérivé | % de beauftragt | P |
| A1.15 | **Zeitraum / Stand** | « KW 49–50 · 07.12.–15.12.2026 », « Stand 08:14 Uhr » ; futur des conditions « KW 51 – KW 2 » | `wahrheit.js:zeitraum`, `standText` ; `stundenKette.js:frische` | horloge Berlin | frisch / veraltet (> 24 h, Frist « veraltet/messung ») / unbekannt | P |
| A1.16 | **Soll je Glied** | Part visée de la base (0..1), repère doré sur la barre | `stundenKette.js:sollAbleiten`, `SOLL_QUELLEN`, `STARTWERTE` {2:1, 3:.97, 4:.97, 5:.95, 6:.95, 7:.95} ; `leitstand/kette.js:sollJeGliederVoll` | 6 sources par rang : 1 Leitung (`zwilling_soll_lesen`) · 2 Vertrag (LN-Versandtermin, `q1Konzept.vertragSoll`) · 3 Fristen (`fristenSoll`) · 4 Gesamt-Soll descendu (`gesamtAbgeleitet`) · 5 Historie (médiane des 4 meilleures sur 12 semaines) · 6 Startwert | origine nommée ; « gedeckelt » (≤ Soll du maillon précédent) ; `erreichbar`, `gehalten` → `vorschlag` (resserrer ≤ +2 pts), `nieErreicht` (8 sem.) | P / Q1 P(clé) |
| A1.17 | **Soll-Gesten** | « Übernehmen » · « Abgeleiteten Wert nehmen » · « Neues Soll … Ersetzen » · « enger stellen » | `KettePremium.jsx:334-339` ; `Leitstand.jsx:266-273` ; RPC `zwilling_soll_setzen` / `zwilling_leitstand_soll_setzen` + Verlauf `zwilling_soll` | Leitung (chefin, master) ; refus 42501 « Nur die Geschäftsführung oder der Administrator… » | ok / Fehler | P |
| A1.18 | **Ampel je Glied** (feu) | vert ≥ Soll, orange ≤ 5 pts sous, rouge au-delà ; tendance + prévision « geschätzt » | `conceptReste/ampel.js` ; `ketteReste1214/KetteResteKarte.jsx` (#15) | dérivé + historique | grün/orange/rot/kein Feu | P(clé `concept:leitstand_kette_reste_1214`) |
| A1.19 | **Schätzung (observateur) des maillons 4-6** | Maillon manquant estimé depuis le passage habituel (médiane 4 semaines) | `messung/schaetzung.js:ketteSchaetzen`, `istSchaetzung` | `zwilling_kette_woche` | geschätzt (« Schätzung: üblicher Übergang der letzten n Wochen, x % ») / nicht gemessen (< 2 sem.) | P(clé `messung_alles`) |
| A1.20 | **Historie der Kette** | Une ligne par semaine close (maillons mesurés, sans offen) | `leitstand/kette.js:wochenZeile` ; `leitstand/laden.js:vorwocheSichern` → RPC `zwilling_kette_woche_schreiben` | Leitstand à l'ouverture | écrite une fois / déjà là | P(clé `zwilling:leitstand_voll_1213`) |
| A1.21 | **Prognose der Woche + 5. Schleife (lernen)** | Prévision maillons 1-3 de la semaine suivante ; comparaison mensuelle → facteur, nouveau Soll général proposé ; **Querwirkung** mesurée (taux de transmission g→j) | `leitstand/laden.js:prognoseSichern` ; `leitstand/lernen.js:lernenMonat`, `querwirkung` ; `ReglerF2b.jsx:LernenKarte` | RPC `zwilling_prognose_schreiben`, `zwilling_lernen_lesen` | proposé (niveau 2), jamais appliqué seul | P(clé leitstand_voll) |
| A1.22 | **Totzeit / Tempo des Regelkreises** | Délais mesurés Schicht→Durchführung, Schicht→LN, LN→Rücklauf ; médiane, P90, en attente | `conceptReste/totzeit.js` ; `leitstandPremium/TotzeitKlar.jsx` (« älteste wartet 79,5 Tage — über Grenze (3 Tage) ») | plan + `state:durchfuehrung` + `state:ln` | im Takt / über Grenze / nicht gemessen | P(clé `zwilling:concept_reste_1213`) |
| A1.23 | **Bilanz-Schluss** (« Le bilan referme la boucle ») | Par projet : hält / Nachtrag nötig, projection, plafond h/semaine | `q1Konzept/q1Konzept.js:bilanzSchluss` ; `q1Konzept/BilanzSchluss.jsx` | `projektSoll`, `bilanzStunden`, Zeitraum | `haelt` / `nachtrag` (tolérance 5 %) / `nicht_gemessen` (« die Bilanz wartet auf den ersten LN ») | P(clé Q1) |

### A2. Les 8 Bedingungen

`ZR/stundenKette.js:BEDINGUNGEN` — horizon : Schichten planifiées de **heute+1 à heute+28 jours** (`BEDINGUNG_TAGE = 28`, réglable par la Frist `vorwarnung/bedingung_vorlauf`, 1–90 j, `leitstand/fristenWirken.js:bedingungVorlauf`). Mesure : `wahrheit.js:bedingungenWahr` (premium) / `stundenKette.js:bedingungenMessen` (Leitstand). Lecteur commun « ce fait bloque cette Schicht » : `stundenKette.js:faktTrifft` (sid ; chantier+jour(+personne) ; clé AN : `betroffen[]`, personne `ma_nicht_planbar` sans jour → toutes ses Schichten).
États : **blockiert** (h) · **faelle** (Fälle, sans lien au plan) · **ok** (« in Ordnung ») · **nicht_gemessen** (« Keine Regel misst diese Bedingung bisher » / « Aufgabenliste nicht gelesen »). Ordre d'affichage `bedingungenOrdnen`. Bas d'écran : « Geprüft an N geplanten Schichten (KW…) ».

| Bedingung (label) | Profil | Règles de la file (`regeln`) | Unité | Stellschrauben (`bedingungParameter.js`) | Statut |
|---|---|---|---|---|---|
| Person in Regel | verwaltung | pflicht_vor_einsatz, nachweis_laeuft_ab, ma_nicht_planbar | h | Vorlauf, Dringlichkeit vor Schichtbeginn (`vorwarnung/abfahrt` 72 h) | P |
| Person eingewiesen | qm | einweisung_fehlt | h | idem | P |
| Fahrzeug und Fahrer | fuhrpark | fahrzeug_tuev_laeuft_ab, fuehrerschein_laeuft_ab, fahrzeug_bedarf | h | idem | P |
| Fahrt | fahrgemeinschaft | fahrt_nach_planaenderung | h | idem | P |
| Unterkunft | unterkunft | unterkunft_fehlt | h | idem | P |
| Material | material | material_nicht_bereit, material_rueckgabe_ueberfaellig, bestand_niedrig | h | idem | P |
| Kraftstoff | kraftstoff | kraftstoff_offen, beleg_fehlt | Fälle (h sous `fix:stundenkette_wahrheit_1213` si le fait nomme sa Schicht) | + « Tankbeleg geprüft » 48 h | P / T |
| System | master | aucune → « nicht gemessen » ; sous Q1 : `konto_fehlt` (« Eingeplant ohne Konto in der App — kann weder bestätigen noch unterschreiben ») en h | h ou nicht gemessen | + Frist eines Ablaufschritts | T (Q1 P(clé)) |

Compléments :
- **Heures distinctes** : une Schicht bloquée par 2 conditions = 8 h dans la tuile, pas 16 (`leitstand/stundenEinmal.js:bedingungenEinmal`, clé `hotfix:stunden_einmal_1215`). Lever un blocage laisse les 8 h menacées.
- **Soll d'une condition** : 0 h bloquée permise (Q1 #5) ou valeur de la Leitung `bedingung:<clé>` en h/semaine (`eineSeite/sollZieleRein.js:bedingungSollKarte`, HF1 ligne 13).
- **Organisation** (Teamleiter : `kette_schritt_wartet`, `aufgabe_blockiert`, `aufgabe_ueberfaellig`) = pseudo-condition en heures (`q1Konzept/rechnen.js:organisationBedingung`, `TEAMLEITER_REGELN`) — P(clé Q1).
- **Concept** : « Kraftstoff : Tankgeld-Anfrage bloquée pour un trajet planifié », « Système : compte ou droit manquant » — droits manquants **K** (seul « Konto fehlt » est codé).

### A3. Kompass-Fakten, REGEL_GLIED, Ausnahmen, Optionen

| Élément | Ce que c'est | Où | États | Statut |
|---|---|---|---|---|
| **Kompass-Fakt / Fall** | Un fait de la file de décisions : `{ id, regel, text, sid?, baustelle?, tag?, person?, betroffen?, anzahl, verantwortlich, aktion:{view, anker}, stunden? }` | `lib/entscheidungen.js` (entscheidungenFuer) ; passé au Leitstand par la Lage (`smart/components/Lage.jsx:432`, `k.aufgaben`, `null` = nicht gelesen) | lu / non lu | P |
| **REGEL_GLIED** | Le maillon que chaque règle débloque | `q1Konzept/q1Konzept.js:42` | voir C2 | P(clé Q1) |
| **nachEngpass** | Tri stable : ce qui débloque le goulot passe devant, chez tous les profils | `q1Konzept.js:nachEngpass` ; `q2rest/engpassFuehrt.js:useEngpassMelden` (vers les listes des Abläufe) | — | P(clé) |
| **Ausnahmen** (« Ausnahmen · nach Stunden ») | Faits regroupés par règle, classés par heures en jeu (plan, sinon forfait 8 h « geschätzt », sinon Fälle), max 6 ; sans `aktion.view` : pas montré ; plafond = max(beauftragt, geplant) (« höchstens die Stunden der Woche ») | `leitstand/ausnahmen.js:ausnahmen`, `ausnahmenDeckel` ; heures `leitstand/ziele.js:stundenVoll` ; rendu `Leitstand.jsx:282` | h / ≤h (gedeckelt) / Fälle ; `stundenArt` plan / geschätzt | P(clé leitstand_voll) |
| **Optionen** | 2–3 portes réelles par règle ; la 1re = « Jetzt lösen » (porte du Kompass) ; sinon « In die Aufgabenliste » | `ausnahmen.js:OPTIONEN`, `Q1_OPTIONEN` | — | P |
| **OPTION_ZEILE** | Chaque option → id de ligne du catalogue (action « a » / décision « e ») ; `null` = « keine eigene Zeile » | `q1Konzept/aktoren.js:11`, `optionZeile` ; catalogue `q1Konzept/katalogAuszug.js` (`[sorte, domaine, profils]`) | ligne / null | P(clé Q1) |
| **Wirkung einer Option** | Effet de la ligne : `direkt` (maillons des profils v ; profil de condition → maillon 4), `bedingungen`, `quer` (table QUER par domaine : hilft / belastet) ; poids `wirkungGewicht` (écarts au Soll des maillons aidés, goulot ×2, −0,5 par charge) ; texte « Wirkt auf Geplant, Durchgeführt · belastet Unterkunft, LV » | `q1Konzept/wirkung.js` | — | P(clé Q1) |
| **Autonomie-Meldung** | Choisir l'option du Zwilling (i=0) = « ausgefuehrt », une autre = « korrigiert » → historique d'autonomie de la ligne | `Leitstand.jsx:176` → RPC `zwilling_autonomie_melden` | — | P |
| **RegelSchleife** (régulateur qui agit jusqu'à ce que l'écart disparaisse) | Écart du goulot → meilleur levier (`besterHebel`, sinon `gliedHebel` via `GLIED_VIEW`) → « Hebel starten » → remesuré | `q1Konzept/regelschleife.js:schleifeSchritt` ; `RegelSchleife.jsx` | ruhig · vorschlag · laeuft · wirkt · wirkt_nicht (2 mesures sans recul → levier suivant) · geschlossen · ohne_hebel | P(clé Q1) ; mémoire = localStorage du poste |
| **GLIED_VIEW** | Vue d'action par maillon | `regelschleife.js:37` : 1 projekte · 2 plan · 3 unbest · 4 durchfuehrung · 5 ln · 6 lohnmonat · 7 bilanz | — | P |
| **HEBEL (ch. 11)** | Leviers par profil avec ligne du catalogue | `leitstand/ziele.js:76` | — | P |
| **Störung melden** | Perturbation déclarée : Sperrpause entfällt (Schicht), Panne am Fahrzeug (Fahrzeug), Sicherheitsrisiko (→ GF direct) | `conceptReste/reglerReste.js:STOERUNGEN`, `stoerungMelden` ; `conceptReste/StoerungMelden.jsx` → RPC `zwilling_ereignis_melden` | gemeldet / Fehler | P(clé concept_reste ; Sicherheitsrisiko : `autopilot:verw_1214`+`zwilling:autopilot_1214`) |

### A4. Leitstand

| Élément | Ce que c'est | Où | États | Statut |
|---|---|---|---|---|
| **Leitstand** (« Gesamter Regelkreis ») | Écran GF/Admin en tête de la Lage, remplace la Kette d'hier | `leitstand/Leitstand.jsx` ; premium `leitstandPremium/LeitstandPremium.jsx` + `modell.js:leitstandRechnen` ; héros `heldSatz` | — | P(clé `zwilling:leitstand_voll_1213`, `_premium_1213`) |
| **Zeitraum-Schieber** (période) | Vorwoche (« nachgespielt ») · Diese Woche (jours échus ; sous hotfix : jusqu'à hier) · Nächste Woche (« Vorschau: geplant und bestätigt — noch nichts ist fällig ») ; + semaine close libre (Q2) | `ausnahmen.js:ZEITRAEUME`, `zeitraumFenster` ; `q2/wocheNachspielen.js` | vorwoche / woche / naechste / frei | P |
| **4 Kacheln** | Lücke der Woche (h) · Engpass (maillon ; « X Std. unter Soll ») · Bedingungen (h ou Fälle, « N offen · ohne Stundenbezug ») · Ausnahmen (h, « N mit Handlung ») ; jamais additionnées entre elles | `ausnahmen.js:zustandKacheln` | gefahr / warn / ok / nicht gemessen / « Fälle nicht gelesen » | P |
| **Verlust je Projekt / Profil / Ursache** | Clic sur un maillon : Schichten perdues À ce maillon, rangées par profil et par règle (heure partagée entre ses causes, « Kein Fall in der Liste ») | `leitstand/kette.js:verlusteJeGlied` (maillons 2–6) | — | P |
| **Gewicht der Profile** | Poids de chaque profil = (perte + blocage au-delà de son Soll) / total ; soll_h, ist_h, verlust_h, budget_h, blockiert_h | `leitstand/kette.js:profilSollAusGesamt` ; `q1Konzept.verlustBudget` | trié ↓ ; « Noch kein Verlust zu verteilen » | P |
| **Kette-Reste-Karte** | Sous la Kette du Leitstand premium : feux (#15), Vertrag (#26), LN-Schritte (#30), Quelle/Stand (#54) | `ketteReste1214/KetteResteKarte.jsx` | — | P(clé) |
| **Kette im Leitstand** (détail maillon) | LvBeobachter (7), LnFaktenListe (5), SchichtLv (2–6), RegelkreisFrische | `leitstandPremium/KetteImLeitstand.jsx` | — | P(clé `concept:kette_im_leitstand_1214`) |
| **GfKette** | La Kette + Ausnahmen dans le Zahlen-Cockpit GF | `verhalten/GfKette.jsx` (registre `gf_kette`) | — | P(clé + Leitstand) |
| **Regler-Tabs** | Fristen · Glieder (Ist, Soll, erreichbar, Stellschrauben `GLIED_PARAMETER`, effets croisés) · Vergleich (deux scénarios) · Durchspielen (rejeu 4 semaines) · Selbstständigkeit (NetzStufe 0–3 ↔ niveaux 1–4) | `leitstand/ReglerVoll.jsx`, `ReglerF2b.jsx`, `WeitereStellschrauben.jsx`, `NetzStufe.jsx`, `q1Konzept/FristDurchspielen.jsx` | — | P(clés) |
| **Übungswelt** | Mode exercice : tout résultat = « Übung: mit Beispieldaten gerechnet, lässt sich nie übernehmen. » | `leitstand/uebungswelt.js` | training / réel | P |

### A5. Le Zwilling dans chaque module

| Élément | Ce que c'est | Où | États | Statut |
|---|---|---|---|---|
| **ZwillingModulBand** | Bande sous chaque écran de module : nb de faits ici, le pire, heures en jeu (si connues), meilleure action, « Was hier ansteht », phrase du ch. 6 | `etape5/ZwillingModulBand.jsx`, `gesten.js:bandStand`, `modulKarte.js:MODUL_KARTE` ; monté `legacy/App.jsx:5683` | phrase « fait » / « geplant » (`verhalten/register.js:satzStand`) ; écran de paie : avancement seul | P(clé `zwilling:modul_band_1213`) |
| **Warum?** | Chaîne des causes (constat, depuis quand, échéance, ce qu'il touche en Schichten/h, état vécu de la Schicht) | `etape5/gesten.js:warumKette` ; vivant `conceptReste/warum.js` | maillon inconnu non écrit | P |
| **Verbunden / Faden** | Fil de l'objet (Schicht, Baustelle ; personne/projet sous concept_reste) | `gesten.js:fadenObjekt` ; `conceptReste/faden.js` | — | P |
| **Was wäre wenn?** | Simulateur commun sur une copie : Personal fällt aus · Baustelle fällt aus · Büro fehlt · Funktion im Ablauf fehlt ; « Nur simuliert — nichts wird geändert. » ; heute / simuliert | `etape5/WasWaerePanel.jsx`, `wasWaereJeAnsicht.js`, `leitstand/simulator.js` | nicht anwendbar (paie, Verlauf, Notation) / nicht gelesen | P(clé `zwilling:was_waere_ueberall_1213`) |
| **ImpaktVorschau** | Avant d'enregistrer : Schichten, heures, profils touchés, ce qui s'ouvre/se ferme dans la file | `etape5/ImpaktVorschau.jsx`, `impakt.js` (bestätigung, tausch, plan senden ; freigabe prêt non posé) ; App.jsx:10947, 13596 | — | P(clé modul_band) |
| **WirkungVorab** | « + Mitarbeiter » : Wirkung sur la semaine « comme si », avant le clic | `vorSpeichern/WirkungVorab.jsx` ; App.jsx:10948 | — | P(clé `concept:impakt_vor_speichern_1214`) |
| **ZwillingStimme** | Le Josan-Knopf répète l'état de la bande | `etape5/ZwillingStimme.jsx`, `zwillingStand.js` | — | P |
| **Band handeln** (« eine Hand ») | La meilleure action part seule si sa ligne est au niveau ≥ 3 (première reliée : « Unterschrift anfordern ») | `verhalten/bandHandeln.js`, `bandHandlungLn.js`, `LK/eineHand.js` | — | P(clé `zwilling:band_handeln_1213`) |
| **Verhalten-Register** | 60 comportements du ch. 6 : codiert / monté / clé | `verhalten/register.js:VERHALTEN`, `VERHALTEN_JE_VIEW` | fait / geplant ; seul `dokumentation_leitfaeden` codiert:false | P(clé `zwilling:modul_verhalten_1213`) |

### A6. Wochenplan « ⟳ Zwilling »

| Élément | Ce que c'est | Où | États | Statut |
|---|---|---|---|---|
| **⟳ Zwilling** (Kasten / ligne de Baustelle) | « Zwilling: diese Baustelle neu durchspielen — nichts wird ohne dein Ja eingetragen » : ouvre le brouillon du Planungsassistent sur cette ligne seule | `legacy/App.jsx:6844` (grille), `9980` (en-tête du Kasten ouvert) → `zwillingAuftrag` (8919) | — | P |
| **⟳** (un jour d'un Kasten) | Même brouillon, périmètre une case | App.jsx:6711, 10074 | — | P |
| **⟳ Zwilling aktiv · N stumm** | Bulle armée : aucune notification tant que pas « fertig » (photo `zwillingFoto`) | App.jsx:6837 | aktiv / läuft (« erst fertig stellen ») | P |
| **✓ Zwilling fertig** | Diff avant/après : seuls ceux dont la case a changé ET dont le plan est envoyé sont notifiés (`schichtAenderungNotif`) | App.jsx:6840, 9977 → `zwillingFertig` | « N Person(en) benachrichtigt — nur was sich geändert hat » / « nichts geändert, niemand benachrichtigt » | P |

### A7. Handlungsketten (`src/lib/ketten/`)

Mécanique commune (`LK/kette.js`) : étape = `{nr, code, tor (porte existante), bereich, umkehrbar, grundOhneUmkehr, traeger, mitTraeger, vorbedingungen, bedingungCode, kern, zugewiesen, zielTor, zielUnumkehrbar}`. **Aucun effet sans oui** (`freigabe` tracée : von, rolle, am, rang). Un seul **Kernschritt** par chaîne ; bouton « Ersatz bestätigen und Kette starten » ; `SAMMEL_JA_ERLAUBT = false` (décision ouverte de la propriétaire). Sous `zwilling:alle_sinne_1213` (**eine Hand**) : une autre étape est couverte par le oui unique si sa ligne catalogue est au niveau ≥ 3 ; niveau 4 = seule.
États d'étape `SCHRITT_STAND` : offen · zu_genehmigen · erledigt · fehlgeschlagen · blockiert. États de chaîne `KETTE_STAND` : vorbereitet · teilweise · erledigt · abgebrochen. Refus `SCHRITT_REFUS` (ohne_freigabe, falsche_rolle, vorbedingung_offen, basis_veraendert, vorgaenger_offen, schon_erledigt, nicht_umkehrbar…). Dossier fermé seulement si chaque `bedingungCode` est **observé vrai** (`dossierAbschluss` ; non lu ⇒ ouvert). Porte : `LK/repository.js:kettenRepository` (vorschau, vorbereiten, freigeben, starten, abbrechen), magasin `state:ketten`. Kompass : `LK/ketteKompass.js:ketteWartetAuf` → l'étape en cours attend une **Freigabe** (l'ouvreur) ou une **Antwort** (le traeger). Chaînes > 30 j sans mouvement : « veraltet » (`veraltet.js`, liste en lecture seule).

| Kette (code) | Déclencheur / écran | Étapes : nr · code · traeger · zielTor · bedingungCode | Statut |
|---|---|---|---|
| **abwesenheit** « Ersatz vorbereiten » | Krankmeldung / absence ; `modules/ketten/components/ErsatzKetteHost.jsx` (Wochenplan, Abwesenheiten) | 1 plan_ersetzen · acteur · `planungRepository.writeWeekZusammengefuehrt` · — (**kern**, vorbedingungen abwesenheit_belegt, ersatz_planbar, plan_basis_frisch) ; 2 bestaetigung_anfordern · `notificationsRepository.sende` · bestaetigung_erhalten ; 3 informationen · `sendeAlle` · — (**unumkehrbar** : Nachricht) ; 4 dokumente_pruefen · `dokumentAblage.nachfuehren` · — (unumkehrbar : Version) ; 5 unterkunft_fahrt · **unterkunft** (+fahrgemeinschaft) · todo → `unterkunftRepository.zuordnen / fahrgemeinschaft` · unterkunft_geprueft ; 6 kundeninformation · **teamleiter** · todo → `dokumentAblage.versenden` (zielUnumkehrbar kunde) · kunde_entschieden | P |
| — garde-fous | ① la Bestätigung de l'absent ne passe pas au remplaçant ; ② signatures non reprises sur doc modifié ; ③ **aucune conséquence paie** (`lohnFolgeDerAbwesenheit` → aenderung:false) ; ④ remplaçant « im Plan, unbestätigt » visible ; refus du remplaçant → `ersatz_abgelehnt` + suivant (`ersatzAbgelehnt.js`, clé `ketten:ersatz_abgelehnt_1130`) | P |
| **baustellenende** | Akte du projet (`projekte/components/AkteAnsicht.jsx:893`, « Abschluss der Baustelle vorbereiten ») | 1 ln_abschliessen · lnb · LN-Postfach · ln_abgeschlossen (**kern**) ; 2 material_zuruecknehmen · material · `materialRepository.rueckgabe` · material_zurueck ; 3 unterkunft_beenden · unterkunft · unterkunft_beendet ; 4 unterlagen_nachfordern · verwaltung · unterlagen_vollstaendig ; 5 abschluss_vorbereiten · teamleiter · Akte · abschluss_vorbereitet | P |
| **neuer_auftrag** | Akte (`AkteAnsicht.jsx:906`, « Baustelle aus dem Auftrag anlegen ») | 1 baustelle_anlegen · einsatzleiter · « Wochenplan · Neue Baustelle » (**kern**) ; 2 machbarkeit_entscheiden · projektmanager · `lib/zwilling/machbarkeit.js` ; 3 posten_eroeffnen · einsatzleiter · plan ; 4 material_planen · material ; 5 unterkunft_pruefen · unterkunft · `kandidatHinzufuegen` ; 6 einweisung_vorbereiten · einsatzleiter · Schicht-Detail · Einweisung | P |
| **aufnahme** | Verwaltung (`VerwaltungBereich.jsx:1277`, « Aufnahme starten ») | 1 stammdaten_anlegen · verwaltung (**kern**) ; 2 pflichtdokumente_einholen · verwaltung ; 3 unterweisungen_zuweisen · verwaltung ; 4 konto_einladen · master (zielUnumkehrbar : Einladung) ; 5 planbar_pruefen · einsatzleiter · `maPlanbar` · planbar | P |
| **audit_probe** | Akte (`AkteAnsicht.jsx:834`) | 1 probe_ziehen · qm (**kern**) ; 2 luecken_schliessen · verwaltung · Datencenter ; 3 nachweis_paket_erstellen · qm ; 4 meldung_vorbereiten · qm · **« ohne Tür »** | P |
| **erneuerung_nachweis / _tuev / _fuehrerschein / _material** | Proposées par échéance dans l'horizon 30 j (`erneuerung.js:erneuerungVorschlaege`, écran `ketten/components/ErneuerungVorschlaege.jsx`, clé `smart.vorschau_kette`) | 1 *_erneuern · verwaltung / fuhrpark / fuhrpark / material · erneuert (**kern**) ; 2 *_einsaetze_sichern · einsatzleiter · « Wochenplan · Schicht » · einsaetze_gesichert | P(clé) |
| **ersatz_schichten** | idem | 1 ersatz_schichten_suchen · einsatzleiter · Planungsassistent · ersatz_gefunden (**kern**) ; 2 ersatz_nachweis_pruefen · verwaltung · nachweis_geprueft | P(clé) |
| **funktion_folge** (Tagesbericht G2) | séquentielle (`folge: true`) | — | P(clé `tagesbericht:ablauf`) — hors scope |
| Concept ch. 13 : « LN refusé au Rücklauf », « Arbeitsunfall », « Changement de planning » comme chaînes | pas de `ketteDefinition` (Arbeitsunfall = alarme directe GF ; LN refusé = règle `ln_abgelehnt` + options) | — | K (comme chaîne) |

---

## B. LES INTERACTIONS

Format : **X —(verbe · ce qui coule · déclencheur)→ Y** · réf.

### B1. Le flux des heures (le chemin d'une Schicht)
1. Wochenplan (Kasten, jour, personne) —(produit · 1 Schicht = net/60 h · chaque lecture)→ Glied 1 Beauftragt · `wahrheit.js:ketteWahrMessen`.
2. Projekt (LV, Soll je Funktion, Zeitraum) —(fixe · Soll au prorata des jours ouvrés · lecture `state:projekte`)→ Glied 1 (ou Hülle à côté sous `messung_alles`) · `vertrag.js:vertragFenster`, `wahrheit.js:265-283 / 434-438`.
3. Glied 1 —(Soll > plan : perd l'écart « nicht geplant » · Plan > Soll : `mehr`)→ Glied 2 · `ketteWahrRechnen:276-279`.
4. Schicht —(passe si `geplanteSchicht` · storniert/Ausfall = perte)→ Glied 2 · `schichtWeg:90`.
5. Schicht —(passe si pas `unbestaetigt`)→ Glied 3 · `schichtWeg:94`.
6. Durchführung-Konstat / Ist-Zeit / Präsenz « anwesend » / LN prouvé —(prouve la Durchführung)→ Glied 4 ja ; « nicht durchgeführt » / « abwesend » → nein ; rien → offen · `schichtWeg:105-107`.
7. LN (st akzeptiert/unterschrieben/abgeleitet, ou case « LN ») —(prouve)→ Glied 5 ja ; sinon offen (jamais perdu) · `schichtWeg:112`.
8. Zeitbefund (statut `ok`) —(libère, statut seul)→ Glied 6 ja ; sinon offen · `freigabeStufe`.
9. Monatsabschluss (« geschlossen ») —(compte `abgeschlossen` h)→ Glied 6 · `ketteWahrMessen:140`.
10. LV-Abrufe des LN (positions en h) —(appelle, borné par Glied 5)→ Glied 7 ja ; reste offen · `bilanzEinrechnen`.
11. Glied n —(cède ses heures non passées : Verlust)→ Lücke (Σ) · `ketteWahrRechnen`.
12. Glied le plus perdant / le plus sous Soll —(devient)→ Engpass · `ketteWahrRechnen:308` / `engpassNachSoll`.
13. Glied 5 (ja+offen) —(se répartit par étape du LN)→ LN-Schritte · `lnStufenMessen`.
14. Faits `ln_pruefscore` / `ln_fehlt` —(expliquent, sans changer l'Ist)→ Glied 5 offen/nein · `lnFakten.js`.
15. Plan confirmé à venir + Abrufe + Totzeit —(estime, « geschätzt »)→ LV-Hülle-Beobachter (Glied 7) · `lvBeobachter.js`.
16. Historie (`zwilling_kette_woche`) —(estime le maillon manquant)→ Glied 4–6 « geschätzt » · `messung/schaetzung.js`.
17. Semaine close —(écrit sa ligne)→ Historie · `vorwocheSichern` ; Historie —(nourrit)→ Soll rang 5, `sollBewertung`, `lernen.querwirkung`.
18. Semaine suivante (Glied 1–3 en Vorschau) —(écrit sa prévision)→ `zwilling_prognose_woche` —(comparée à l'Ist chaque mois)→ facteur + Soll général proposé · `lernen.js`.
19. Glied 7 (Abrufe cumulés) + Zeitraum du projet —(projette)→ Bilanz-Schluss « hält / Nachtrag nötig » + plafond h/semaine —(corrige)→ plan des semaines suivantes (proposé, pas écrit) · `bilanzSchluss`.

### B2. Le Soll qui descend
20. Leitung (chefin/master) —(fixe · Soll général / Soll glied:n / bedingung:<k> · geste « Übernehmen / Ersetzen / zurücksetzen / enger »)→ `zwilling_soll` (+Verlauf) · `sollSetzen`.
21. Soll général G —(descend · `gesamtAbgeleitet` : 95 % → 100/97/97/95 %)→ Soll Glied 2–7 (rang 4) · `q1Konzept.js:140`.
22. Fristen `plan_bestaetigt` (2 j), `ln_3t` (3 j ouvrés) —(fixent l'échéance)→ Soll rang 3 des Glieder 3, 4, 5 · `fristenSoll`.
23. LN-Versandtermin du projet (`ln_mail_einstellungen`) —(fixe)→ Soll rang 2 du Glied 5 · `vertragSoll`.
24. Soll Glied n −1 —(plafonne)→ Soll Glied n (« gedeckelt ») · `sollJeGliederVoll:360`.
25. Soll × Glied 1 —(devient)→ soll_h, budget_h du profil qui tient le maillon · `profilSollAusGesamt`, `verlustBudget`.
26. Perte + blocage au-delà du Soll —(pèse)→ Gewicht du profil · `profilSollAusGesamt:450`.

### B3. Les Bedingungen
27. Kompass-Fakt (regel ∈ Bedingung.regeln) —(nomme · sid / chantier+jour(+personne) / betroffen / personne nicht planbar)→ Schichten des 28 jours à venir · `faktTrifft`.
28. Bedingung —(bloque · heures distinctes des Schichten nommées · horizon `bedingung_vorlauf`)→ **Glied 2–4 futur** (heures menacées, pas encore perdues) · `bedingungenWahr`.
   - `REGEL_GLIED` : toutes les règles de condition débloquent **Glied 2** (konto_fehlt → 3, einweisung_fehlt → 4) ; `katalogWirkung` : un profil de condition agit sur **Glied 4**. Les deux lectures coexistent (à dessiner : la condition alimente la chaîne « par en dessous » entre 2 et 4).
29. konto_fehlt (personne active sans compte) —(bloque Bestätigung et LN)→ Bedingung System · `systemFaelle`.
30. Bedingungen —(heures distinctes)→ Kachel « Bedingungen » ; détail par condition garde ses heures · `stundenEinmal.js`.
31. Bedingung —(blockiert_h)→ Gewicht du profil de condition · `profilSollAusGesamt:413-417`.
32. Frist `bedingung_vorlauf` (Regler › Glieder › Weitere Stellschrauben) —(élargit / réduit)→ horizon 28 j des 8 conditions + plan lu · `fristenWirken.js:bedingungVorlauf`.

### B4. Ausnahmen → Optionen → Katalog → Profil
33. Kompass-Fakten —(groupés par règle, heures du plan ou forfait 8 h)→ Ausnahme · `ausnahmen()`.
34. Engpass —(fait passer devant)→ Ausnahmen dont `REGEL_GLIED[regel] === engpass` · `nachEngpass`.
35. Ausnahme —(propose)→ 2–3 Optionen (« Jetzt lösen » + `OPTIONEN[regel]`).
36. Option —(pointe)→ ligne du catalogue (`OPTION_ZEILE`) —(porte)→ profils v de la ligne (ex. 7b53b1dddf → einsatzleiter, fuhrpark, material, unterkunft, fahrgemeinschaft).
37. Ligne du catalogue —(effet direct/quer)→ maillons aidés / conditions chargées · `katalogWirkung` ; —(poids)→ ordre des options 2–3.
38. Clic option —(ouvre la vue · `onGehZu({view, anker})`)→ écran du module (plan, unbest, dokumente, unterkunft, ln, projekte, fuel, todosall, konto…).
39. Clic option —(mesure · ausgefuehrt si option 1 / korrigiert sinon)→ historique d'autonomie de la ligne (`zwilling_autonomie_melden`) —(permet de monter)→ niveau 3/4.
40. RegelSchleife : Engpass + écart —(choisit)→ meilleur levier —« Hebel starten »→ profil/vue —(remesure à chaque lecture)→ wirkt / wirkt nicht → levier suivant / geschlossen.

### B5. Leitstand, Schieber, Kacheln
41. Zeitraum-Schieber —(change la fenêtre · Vorwoche/Woche/Nächste)→ toute la chaîne, Ausnahmen (heures limitées à la fenêtre), Kacheln ; Bedingungen restent sur les 28 j à venir (sauf Vorwoche) · `Leitstand.jsx:133-151`.
42. Kette/Bed/Aus —(résumés)→ 4 Kacheln · `zustandKacheln`.
43. Clic Glied —(ouvre)→ Verlust je Projekt / Profil / Ursache + Soll (+ LvBeobachter, LnFakten, SchichtLv, RegelkreisFrische) · `verlusteJeGlied`, `KetteImLeitstand.jsx`.
44. Engpass —(est poussé)→ listes des Abläufe (`useEngpassMelden`).
45. Lage —(passe la file, `null` = non lue)→ Leitstand · `Lage.jsx:432`.

### B6. Modules (ZwillingModulBand / Verhalten) → Glied / Bedingung
46. File de décisions —(filtrée par écran et profil, triée par heures)→ Band (compte, pire, meilleure action) —(dépose l'état)→ ZwillingStimme, ImpaktVorschau · `gesten.js:bandStand`, `zwillingStand.js`.
47. Band « Warum? » —(rebâtit)→ chaîne des causes jusqu'à la Schicht touchée et son état dans la Kette (confirmée, constatée, LN).
48. Band « Was wäre wenn? » —(simule sur copie)→ heute/simuliert Geplant/Bestätigt, Schichten sans personne.
49. Band beste Aktion (ligne ≥ niveau 3) —(part seule, golden hand)→ geste du module (ex. Unterschrift anfordern → Glied 5) · `bandHandeln.js`.
50. Comportements (`verhalten/register.js`) → maillon/condition qu'ils servent :
   - Glied 1 / 7 : `projekte_huelle` (LV-Hülle bis Ende, Nachtrag, Funktion außerhalb LV), `projektierung_bedarf`, `bilanz_verhindert`, `finanzen_wirtschaftlichkeit`, `kosten_*`, `wirtschaftlichkeit_prognose`, `defizit_ursache_kette`, `periode_prognose`.
   - Glied 2 : `plan_wirkung_vor_speichern`, `plan_abdeckung` (4 semaines), `plan_ersatz_wirkung` (3 remplaçants serveur), `plan_ablauf`, `plan_auffaellig`, `urlaub_wirkung`, `abwesenheit_ersatz` (14 j libérés), `antr_tausch_vorschuss`, `stamm_nachweis_ein_austritt`.
   - Glied 3 : `bestaetigung_risiko`, `bestaetigung_erinnerung` (WhatsApp, heure habituelle), `bestaetigung_akte_risiko`, `listen_nach_stunden`, `aushang_vor_schicht`.
   - Glied 4 : `durchfuehrung_abgleich` (contradictions plan/Ist).
   - Glied 5 : `ln_vorbereitet_geprueft`, `ln_postfach_erwartet`, `tagesbericht_vorbelegt`, `tagesbericht_ist_checkin`.
   - Glied 6 (avancement seul) : `zeitbefund_abgleich` (Freigabe proposée), écrans Lohn = `band` seulement.
   - Person in Regel : `nachweis_gegen_plan`, `unterweisung_vor_schicht`, `psa_vor_schicht`, `vorsorge_vor_schicht` ; Eingewiesen : `unterweisung_vor_schicht` ; Fahrzeug : `fuhrpark_plan`, `fuhrpark_*` ; Fahrt : `fahrgemeinschaft_plan` ; Unterkunft : `unterkunft_plan` ; Material : `material_bestand`, `material_rueckgaben` ; Kraftstoff : `kraftstoff_plan`.
   - Régulation/organisation : `cockpit_stundenkette`, `gf_kette`, `berichte_ursachenkette`, `aufgabe_abweichung`, `aufgaben_wirkung`, `ziele_ist`, `kontrolle_risiko`, `nk_wirksamkeit`, `mappe_ursache`, `diagnose_*` (santé du Zwilling), `verlauf_*`, `speicher_*`.
51. Phrase du ch. 6 d'un écran —(« fait » si tous ses comportements codés+montés+clé, sinon « geplant »)→ Band · `satzStand`.

### B7. Wochenplan ⟳ Zwilling
52. Einsatzleitung —(clique ⟳ Zwilling · ligne de Baustelle ou un jour)→ Planungsassistent (brouillon, `zwillingRef.current({bi,d,baustelle})`) · App.jsx:8919.
53. Bulle « Zwilling aktiv » —(retient · toutes les notifications, compte « stumm »)→ personne n'est prévenu.
54. Chaque ligne du brouillon —(n'écrit qu'avec le Ja, ligne par ligne)→ Wochenplan —(nouvelles Schichten)→ Glied 1–2.
55. ✓ Zwilling fertig —(diff photo avant/après · seulement cellules changées et plan envoyé)→ cloche au Mitarbeiter (`schichtAenderungNotif`) —(redemande)→ Glied 3 (Bestätigung à refaire pour qui porte la case).

### B8. Handlungsketten
56. Krankmeldung / Abwesenheit —(ouvre · « Ersatz vorbereiten »)→ Kette abwesenheit (vorschau : étapes, effets, droits, irréversibles AVANT le oui).
57. Einsatzleitung —(Ja · « Ersatz bestätigen und Kette starten » = Kernschritt)→ plan_ersetzen —(porte existante `writeWeekZusammengefuehrt`)→ Wochenplan —→ Glied 2.
58. bestaetigung_anfordern —(cloche)→ remplaçant —(bedingungCode bestaetigung_erhalten observé)→ Glied 3 ; refus → ersatz_abgelehnt → candidat suivant.
59. informationen —(sendeAlle, irréversible)→ profils (Fahrgemeinschaft, Unterkunft, LN…).
60. unterkunft_fahrt —(tâche assignée)→ Unterkunft + Fahrgemeinschaft —(bedingung unterkunft_geprueft)→ conditions Unterkunft / Fahrt.
61. kundeninformation —(tâche assignée)→ Teamleiter —(lui seul franchit `dokumentAblage.versenden`, irréversible)→ client.
62. Étape assignée —(devient tâche / Kompass-Fakt du traeger, art « antwort »)→ Mein Zwilling du traeger · `ketteKompass.js`.
63. eine Hand : niveau de la ligne ≥ 3 —(couvre l'étape par le oui unique) ; ≥ 4 —(exécute seule)→ ; chaque exécution —(mesurée)→ `zwilling_autonomie_verlauf` · `eineHand.js`.
64. Abwesenheit —(jamais)→ paie (garde-fou ③) · `lohnFolgeDerAbwesenheit`.
65. Échéance (Nachweis, TÜV, Führerschein, Material) dans 30 j touchant une Schicht —(propose)→ Kette erneuerung_* —(étape 2)→ Einsatzleitung sécurise les Schichten → Bedingung Person in Regel / Fahrzeug / Material.
66. Akte « Baustelle aus dem Auftrag anlegen » —(ouvre)→ neuer_auftrag —→ Baustelle → Glied 1 (posten_eroeffnen → Glied 2), Material, Unterkunft, Einweisung.
67. Akte « Abschluss … vorbereiten » —(ouvre)→ baustellenende —(ln_abschliessen, kern)→ Glied 5 → Glied 7 (Bilanz du chantier).
68. Verwaltung « Aufnahme starten » —→ aufnahme —(konto_einladen)→ supprime konto_fehlt (System) ; (planbar_pruefen)→ Person in Regel.
69. Akte « Audit-Probe als Kette » —→ audit_probe —→ QM / Verwaltung (Datencenter) ; condition de gestion (pas d'heures).
70. Chaîne > 30 j immobile —(listée)→ LN-Management, en lecture seule · `veraltet.js`.

### B9. Perturbations
71. Störung melden (Sperrpause entfällt / Panne / Sicherheitsrisiko) —(événement de la file unique, routé serveur)→ profils listés dans `hinweis` (Sicherheitsrisiko → GF directe avec cloche) · `reglerReste.js`.
72. Krankmeldung (Mitarbeiter-App) —(perturbation)→ Glied 2/3 de ses Schichten + Kette abwesenheit (ch. 16, 05:40).
73. Concept ch. 13 propagation « Changement de planning → Unterkunft, Material, Fahrgemeinschaft, Fuhrpark ; projet recalcule l'enveloppe » : partiellement par les comportements (fahrgemeinschaft_plan, material_bestand, unterkunft_plan) et la file ; pas d'événement unique « Planänderung » diffusé → **T**.

---

## C. ÉTIQUETTES ET VALEURS RÉELLES À MONTRER

### C1. Textes d'écran
- Titre : « Kette der Stunde » · sous-titre « Jede beauftragte Stunde auf ihrem Weg bis zur Bilanz — gemessen, nie eingetippt. »
- Tuiles : « Beauftragt » · « Angekommen » (« bis „Nachgewiesen“ · 87 % ») · « Lücke (festgestellt) » · « Engpass » (« − 42 Std. · Einsatzleitung » / « keiner — Kein Glied verliert Stunden »).
- Légende : « Ist » · « noch nicht erfasst » · « Verlust » · « Soll ».
- Flèche : « − 12 Std. seit Bestätigt » / « kein Verlust ».
- Marques : « Engpass » · « 6 Std. noch nicht erfasst » · « Einträge stehen noch aus » · « Quelle nicht gelesen » · « keine Quelle » · « Soll 95 % · Leitung » · « geschätzt » · « nie erreicht ».
- Phrases : « Dieses Glied wird noch nicht gemessen — es zählt weder als Verlust noch als erfüllt. » · « Lücke = beauftragt minus das letzte gemessene Glied; was noch nicht erfasst ist, zählt nicht als Verlust. » · « Eine Schätzung ist keine Messung: sie zählt nicht in Lücke und Engpass. » · « Vier Wochen gehalten — Vorschlag: enger stellen auf 97 %. » · « In den letzten Wochen nie erreicht — Soll prüfen oder die Ursache beheben. » · « „Bestätigt“ bremst die Kette am stärksten. »
- Bedingungen : « 8 Std. blockiert » · « 2 Fälle » · « nicht gemessen » · « 6 Bedingungen in Ordnung » · « Geprüft an 143 geplanten Schichten (KW 51 – KW 2) » · « nächste 4 Wochen ».
- Kacheln : « Lücke der Woche — beauftragt, aber nicht bis zum Ende der Kette » · « Bedingungen — 2 offen · ohne Stundenbezug » · « Ausnahmen — 3 mit Handlung · höchstens die Stunden der Woche » · « Fälle nicht gelesen ».
- Schieber : « Vorwoche — Die vergangene Woche, nachgespielt. » · « Diese Woche — nur die Tage bis heute. » · « Nächste Woche — Vorschau: geplant und bestätigt — noch nichts ist fällig. »
- Bilanz : « Nachtrag nötig: im bisherigen Tempo 1.260 Std. statt 1.100 h. Ohne Nachtrag höchstens 40 Std. je Woche einplanen. » / « Hält: 420 Std. von 1.100 Std. abgerufen. »
- Wochenplan : « ⟳ Zwilling » · « ⟳ Zwilling aktiv · 3 stumm » · « ✓ Zwilling fertig » · toast « Zwilling fertig — 2 Person(en) benachrichtigt — nur was sich geändert hat ».
- Ketten : « Ersatz bestätigen und Kette starten » · « Ohne ausdrückliches Ja wird dieser Schritt nicht ausgeführt. » · « Dieser Schritt ist nicht umkehrbar: eine gesendete Nachricht und eine geleistete Unterschrift werden nicht gelöscht. » · tâches « Leistungsnachweise der Baustelle abschließen », « TÜV-Termin für das Fahrzeug vereinbaren », « Ersatz für die betroffenen Schichten suchen ».
- Was wäre wenn : « Personal fällt aus » (« drei Sipo krank ») · « Baustelle fällt aus » · « Büro fehlt » · « Funktion im Ablauf fehlt » · « Nur simuliert — nichts wird geändert. »
- Störung : « Sperrpause entfällt » · « Panne am Fahrzeug » · « Sicherheitsrisiko — Geht sofort direkt an die Geschäftsführung, mit Glocke. »

### C2. Tables de code
- `STARTWERTE` : Glied 2 100 % · 3 97 % · 4 97 % · 5 95 % · 6 95 % · 7 95 %.
- `REGEL_GLIED` : Glied 2 ← schicht_problem, ma_nicht_planbar, abwesenheit_offen, pflicht_vor_einsatz, nachweis_laeuft_ab, unterkunft_fehlt, fahrt_nach_planaenderung, material_nicht_bereit, fahrzeug_tuev_laeuft_ab, fuehrerschein_laeuft_ab · Glied 3 ← schicht_unbestaetigt, konto_fehlt · Glied 4 ← einweisung_fehlt · Glied 5 ← ln_fehlt, ln_abgelehnt · Glied 7 ← lv_alarm.
- `OPTIONEN` (exemples) : schicht_problem → Ersatz vorschlagen / Schicht umplanen / Kunde informieren · unterkunft_fehlt → Unterkunft entscheiden / Tankgeld statt Bett · ln_fehlt → LN vorbereiten / Sakra erinnern · lv_alarm → Nachtrag erfassen / Machbarkeit prüfen · konto_fehlt → Konto anlegen / Ersatz einplanen.
- `OPTION_ZEILE` → catalogue : 7b53b1dddf (e, planung : einsatzleiter, fuhrpark, material, unterkunft, fahrgemeinschaft) « Ersatz vorschlagen » · fd63bfef84 (e, ressourcen : kraftstoff, unterkunft) « Unterkunft/Tankgeld » · f4cbdba847 (a, leistung : lnb) « LN vorbereiten » · b1f574de96 (a, leistung : projektmanager) « Nachtrag erfassen » · 069dfd0446 (a, konformitaet : chefin, verwaltung) « Konto anlegen » · « Projekt informieren », « Rückfrage stellen » = null.
- `QUER` : planung belastet Unterkunft, Fahrt, Einweisung, Glied 1 (« Ein Ersatz von weit verbraucht die LV-Hülle schneller ») · ressourcen hilft Glied 4 · konformitaet hilft Glied 4 · terrain hilft Glied 5 · leistung hilft Glied 7 (« Ein versendeter Nachweis wird zur Bilanz ») · geld hilft 7 et 1 (« Ein Nachtrag vergrößert die Hülle »).
- `GLIED_PARAMETER` : 2 ← Dringlichkeit vor Schichtbeginn 72 h, Plan vor Wochenbeginn bestätigt 2 j · 3 ← plan_bestaetigt, abwesenheit_tag 1 j · 4 ← abwesenheit_tag · 5 ← ln_3t 3 j ouvrés, ruecklauf_2t 2 j · 6 ← vorschuss_2t · 7 ← ln_3t.
- `GLIED_VIEW` : 1 projekte · 2 plan · 3 unbest · 4 durchfuehrung · 5 ln · 6 lohnmonat · 7 bilanz.
- Seuils : fraîcheur 24 h · horizon conditions 28 j (1–90) · forfait exception 8 h « geschätzt » · Bilanz tolérance 5 % · Erneuerung horizon 30 j · Kette veraltet 30 j · RegelSchleife re-mesure 20 h, 2 mesures sans recul · Historie 4 meilleures / 12 semaines · nie erreicht 8 semaines · lernen facteur 0,5–1,5.
- Exemple du concept ch. 16 (Planspiel, Übungswelt) : 05:40 Sipo malade (Ledermuseum) → 05:41 trois remplaçants → 05:43 une carte à l'Einsatzleitung, option A → 05:44 plan, notification, Fahrgemeinschaft, Unterkunft, LN, Lohn → 05:52 confirmation, Leitstand au vert.
- Bug réel montré par la prod (HF1) : « Lücke 1.052,1 h » > « 1.052 h beauftragt » ; « Durchgeführt 0 h » ; « System in Ordnung » — corrigés : à ne pas reproduire.

---

## D. PROPOSITION DE DESSIN (ville / chemin de fer)

Grammaire : lumière dorée = une heure · train = un dossier · lumière qui monte à la tour = un signal · éclair bleu = une perturbation · carte volante = décision envoyée à un profil · main dorée = action que le Zwilling fait seul · gare qui pulse = goulot · transparence = estimé · pointillé = concept non programmé.

### D1. La ligne principale : 7 gares
- **Une voie ferrée de gauche à droite, 7 gares** : 1 Beauftragt (gare-entrepôt du Projektmanager, avec le **réservoir LV** = Hülle) → 2 Geplant (aiguillage du Wochenplan) → 3 Bestätigt (quai des confirmations) → 4 Durchgeführt (chantier) → 5 Nachgewiesen (bureau de poste des LN, 9 guichets = LN-Schritte) → 6 Freigegeben (**coffre fermé, opaque** : boîte noire de la paie ; on ne voit que la lampe « ok » allumée ou non) → 7 Bilanz (château d'eau qui se remplit = Abrufe ; jauge LV).
- Chaque gare porte : nom allemand, profil gardien (petit personnage), compteur **Ist** (lumière pleine), **offen** (lumière hachurée orange qui attend sur le quai), **Verlust** (lumière qui tombe de la voie dans un ravin rouge entre deux gares, chiffre « − 12 Std. seit Bestätigt » sur le talus), **Soll** (trait doré vertical sur le quai).
- **Les heures** : particules de lumière dorée qui roulent de gare en gare ; leur densité = heures. Une Schicht = un petit wagon de 8 points de lumière qu'on peut suivre (`schichtWeg`).
- **Lücke** : le ravin sous toute la ligne, compteur cumulé à droite.
- **Engpass** : la gare qui **pulse en rouge** (rond = sans perte, losange = perte, carré rouge = Engpass, pointillé = nicht gemessen — reprendre KetteKopf).
- **nicht gemessen** : gare grise, quai en pointillé, panneau « nicht gemessen » (jamais 0).
- **geschätzt** : gares 4–6 estimées et la Hülle LV-Beobachter en **transparence** ; la jauge LV avec une zone translucide (Schätzung) au-dessus du plein (abgerufen) et une fourchette.
- **mehr** (plan > Soll) : lumière débordant du réservoir LV, ambrée.
- **Fraîcheur** : horloge sur chaque gare « Stand 08:14 Uhr » ; > 24 h, l'horloge jaunit « veraltet ».

### D2. Sous la voie : les 8 Bedingungen
- **8 sous-stations / feux de passage** sous la ligne, entre les gares 2 et 4 (une condition bloque des heures FUTURES) : Verwaltung (bureau), QM (école), Fuhrpark (garage), Fahrgemeinschaft (arrêt de bus), Unterkunft (hôtel), Material (entrepôt), Kraftstoff (pompe), System (antenne).
- Barrière baissée + lumière dorée **retenue** derrière = « 8 Std. blockiert » ; feu orange avec compteur = « 2 Fälle » ; feu vert replié en une ligne = « in Ordnung » ; feu en pointillé = « nicht gemessen ».
- Un **rail de 28 jours** (fenêtre réglable, molette = Frist `bedingung_vorlauf`) devant la ligne : les Schichten futures y attendent ; la barrière s'abaisse sur les wagons nommés par le fait.
- Une même Schicht bloquée par deux barrières : un seul wagon, deux barrières (heures distinctes).
- System : antenne avec `konto_fehlt` (programmé sous Q1) ; « droits manquants » en **pointillé**.
- Organisation (Teamleiter) : petit poste d'aiguillage en heures (P clé Q1).

### D3. Au-dessus : la tour de contrôle (Leitstand)
- **Tour de contrôle** au centre-haut : les **4 Kacheln** sur sa façade (Lücke, Engpass, Bedingungen, Ausnahmen), le **curseur de temps** en cadran (Vorwoche / Diese Woche / Nächste Woche, + semaine libre).
- Signaux : chaque perte, chaque barrière, chaque fait de la file = **lumière qui monte** vers la tour.
- **Soll** : le Soll général est un phare doré au sommet ; il **descend** par des câbles dorés vers chaque quai (rangs 1–6, étiquette d'origine « Leitung / Vertrag / Fristen / Gesamt / Historie / Start »), plafonné d'une gare à l'autre.
- **Gewicht der Profile** : balances sur la tour.
- **Historie / Prognose / lernen** : archive à côté de la tour ; une fois par semaine un rouleau y entre ; une fois par mois, la tour **propose** (carte volante vers la GF) un nouveau Soll général — jamais appliqué seul.
- **Bilanz-Schluss** : du château d'eau (gare 7) un câble revient vers la gare 1 : « hält » vert / « Nachtrag nötig » rouge + plafond h/semaine affiché sur le réservoir LV (boucle fermée).
- **Totzeit** : chronomètres sur les tronçons 3→4, 4→5, 5→« Rücklauf » ; « über Grenze » en rouge.

### D4. Ausnahmen, options, décisions
- Les Ausnahmen = **wagons rouges en attente** sur une voie de garage à côté de la tour, rangés par heures (le plus lourd devant ; ceux qui débloquent l'Engpass passent devant) ; « ≤ » quand plafonnés.
- Clic : 2–3 **cartes volantes** partent vers les profils (`OPTION_ZEILE` → profils de la ligne du catalogue) ; chaque carte montre « Wirkt auf … · belastet … » (Q1).
- Choix de l'option 1 = badge « ausgefuehrt », autre = « korrigiert » → compteur d'autonomie sur la ligne (escalier 1→4).
- **RegelSchleife** : un petit robot-aiguilleur sur l'Engpass : « Hebel starten » → « läuft » → « wirkt » / « wirkt nicht » (change de levier) → « geschlossen » (la gare cesse de pulser).

### D5. Perturbations et Handlungsketten
- **Éclair bleu** : Krankmeldung, Störung (Sperrpause entfällt, Panne, Sicherheitsrisiko — ce dernier frappe directement la tour GF avec cloche), échéance (Nachweis/TÜV/Führerschein/Material dans 30 j).
- L'éclair crée un **train-dossier** (Handlungskette) sur une voie parallèle ; chaque wagon = une étape (nr, code, traeger). Un seul wagon doré = **Kernschritt** (« Ersatz bestätigen und Kette starten »).
- Chaque wagon traverse une **porte existante** (péage : `writeWeekZusammengefuehrt`, `sende`, `sendeAlle`, `todoSpeichern`→zielTor) ; porte avec un **cadenas rouge** = irréversible (Nachricht, Version, Kunde, Einladung) ; « ohne Tür » = wagon sans porte (pointillé).
- Pas d'effet sans **Ja** : barrière fermée « wartet auf Ja » devant chaque wagon ; le oui = poinçon (von, Rolle, Zeit, Rang).
- Étape assignée = **carte volante** vers le traeger (Unterkunft + Fahrgemeinschaft ; Teamleiter → client) ; elle revient en lumière quand le `bedingungCode` est observé (« bestaetigung_erhalten »…). Non lu = point d'interrogation, le dossier reste ouvert.
- **Main dorée** : wagon couvert par la ligne du catalogue au niveau 3 (oui unique) ou 4 (seule) — `eineHand`, `bandHandeln`.
- Branchements sur la ligne principale : abwesenheit → gare 2 (plan) puis 3 (Bestätigung) ; baustellenende → gare 5 puis 7 ; neuer_auftrag → gare 1/2 ; aufnahme → sous-stations Verwaltung + System ; erneuerung_* → sous-stations Person in Regel / Fahrzeug / Material ; audit_probe → QM (unité propre, pas d'heures).
- Train refusé par le remplaçant → aiguillage « ersatz_abgelehnt » vers le candidat suivant. Train immobile > 30 j → garé, grisé, « veraltet ».
- Garde-fou paie : un mur entre le train Abwesenheit et le coffre gare 6 (« keine Lohnfolge »).

### D6. Les quartiers des modules (ZwillingModulBand)
- Autour de la ligne, chaque **quartier** = un écran de module ; sur sa façade la **bande** : nombre de faits, le pire, heures en jeu, meilleure action (main dorée si niveau ≥ 3), boutons « Warum? » (fil qui descend jusqu'à la Schicht et à son état dans la Kette) et « Was wäre wenn? » (maquette translucide du quartier : heute / simuliert).
- Phrase du ch. 6 : pleine si « fait », **pointillée** si « geplant » (`satzStand`) — seul `dokumentation_leitfaeden` reste pointillé dans le registre ; quartiers de paie : façade opaque, avancement seul.
- Chaque quartier est relié par un câble à la gare ou sous-station qu'il sert (liste B6-50).

### D7. Wochenplan ⟳ Zwilling
- Dans le quartier Wochenplan (aiguillage gare 2) : un bouton ⟳ sur chaque ligne de Baustelle et chaque case ; il ouvre une **bulle de verre** autour de la ligne (« Zwilling aktiv · N stumm » : les cloches sont muettes, la lumière ne sort pas) ; les propositions du Planungsassistent y apparaissent translucides ; chaque Ja les rend dorées ; « ✓ Zwilling fertig » fait éclater la bulle et envoie des **cartes volantes** seulement aux personnes dont la case a changé → retour à la gare 3 (reconfirmer).

### D8. Ce qui doit apparaître en pointillé (concept non programmé ou partiel)
- Glied 6 : heures réelles libérées (seul le statut est lu) ; Glied 7 : Wirtschaftlichkeit dans la chaîne (existe dans les comportements Statistik, pas comme maillon) ; Glied 1 : Soll LV pour les chantiers sans projet / sans Zeitraum (plan seul).
- Condition System : droits manquants ; Kraftstoff : « Tankgeld-Anfrage bloquée » en heures sans Schicht nommée.
- Propagation ch. 13 comme événement unique « Planänderung » ; chaînes « LN refusé au Rücklauf » et « Arbeitsunfall » comme Handlungsketten.
- Ch. 13 « Simuler puis exécuter exactement le simulé » et niveau d'autonomie 5 (ajuste ses seuils seul) ; oui collectif (`SAMMEL_JA_ERLAUBT = false`).
- Tout ce qui est derrière une clé AUS par défaut peut être marqué d'un petit interrupteur sur l'élément (P(clé)).
