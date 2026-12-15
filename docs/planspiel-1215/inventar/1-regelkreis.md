# Inventaire 1 — LE REGELKREIS du Zwilling (Soll, Ist, Abweichung, Regler, Stellglieder, Störungen, Vorsteuerung, Beobachter, Totzeit, Frische, Fristen, Engpass, Ausnahmen, Kacheln, 4 vitesses, boucle lente)

Établi le 15.12.2026, lecture seule du dépôt `/home/user/josan-app` (rien modifié). Chemins relatifs à `src/modules/zwillingRegler/` sauf mention.
Concept : `KONZEPT-ZWILLING-1213.md` (= « K ») ch. 2, 3, 4, 12, 13, 14, 15, 16 ; `PLANSPIEL-KONZEPT-1215-EXISTANT.md` (= « P »).

Légende statut :
- **PROG** = programmé (souvent derrière une clé `app_config`, AUS par défaut ; la clé est nommée) ;
- **PART** = partiel (programmé mais limité / une partie seulement) ;
- **CONC** = concept seulement (pas de code) → à dessiner en POINTILLÉ.

Clés qui portent le Regelkreis (toutes « an » pour allumer, AUS = app d'hier) :
`zwilling:stundenkette_1213` (Kette d'origine), `fix:stundenkette_wahrheit_1213` (vérité des chiffres), `zwilling:kette_premium_1213`, `zwilling:leitstand_voll_1213` (Leitstand complet, Soll déduit, simulateur, lernen), `zwilling:q1_konzept_1213` (goulot au Soll, rangs 2-4 du Soll, Regelschleife, Wirkung), `zwilling:messung_alles_1213` (observateur LV, estimations, Bilanz), `zwilling:q6_konzept_1213` (Beobachter, Vorwarnung, Ersatz-Motor, âge), `zwilling:concept_reste_1213` (Totzeit, Frische, Ampel, Störung melden, Drill, Warum), `zwilling:fristen_wirken_1213` + `zwilling:fristen_portee_1213` + `zwilling:f2b_fristen_1213`, `zwilling:q5_t7_1213` (4 vitesses, boucle lente), `zwilling:ein_zustand_1213` (file unique, Ausfall, Planänderung, Echtzeit), `zwilling:regler_1213` (page Regler), `zwilling:profil_regelkreis_1213` (15 boucles de profil), `hotfix:kette_kopf_1215` (Kette en tête du Leitstand — en prod d'après P §2), `hotfix:stunden_einmal_1215`.

---

## A. LES ÉLÉMENTS

### A1. Soll général (« Gesamt-Soll »)
- **Quoi** : une seule phrase/une part : « Chaque heure commandée est planifiée, confirmée, effectuée, prouvée et validée, dans l'enveloppe du contrat et avec toutes ses conditions en règle » (K §3). Valeur = part 0..1 des heures beauftragt qui doivent arriver au bout.
- **Où** : table `zwilling_soll` ligne `ziel='gesamt'` (migr. `20261213060000_zwilling_soll.sql`, colonnes `wert, einheit ('anteil'|'stunden'|'faelle'), art ('bestaetigt'|'ersetzt'), abgeleitet jsonb`) ; historique `zwilling_soll_verlauf`. Lu par `leitstand/laden.js` (zwilling_soll_lesen), écrit par `zwilling_leitstand_soll_setzen` (laden.js:52).
- **Descente** : `q1Konzept/q1Konzept.js:179 gesamtAbgeleitet(G, STARTWERTE)` → part par maillon 2..7 ; `q5t7/tempo.js:96 sollKaskade` → mois (heures) → projet/semaine → profil/jour → Schicht/heure (« combien de Schichten doivent être confirmées aujourd'hui »).
- **États** : réglé par Leitung (bestaetigt / ersetzt), déduit (Startwert, Historie), proposé par la boucle lente (`sollVorschlag`).
- **Statut** : PROG (clés leitstand_voll + q1 + q5_t7).

### A2. Σ / comparateur (écart = Soll − Ist)
- Écart de la **Kette** (« Lücke ») : `stundenKette.js:66 ketteRechnen` (somme télescopique, invariant Lücke = Σ Verlust = Basis − Ende) ; version vraie `kettePremium/wahrheit.js:262 ketteWahrRechnen` (Lücke = beauftragt + mehr − (Ist + offen) du dernier maillon MESURÉ, arrondie une fois).
- Écart **au Soll** par maillon : `q1Konzept.js:82 sollLuecken` (heures sous « Soll × maillon 1 », jamais sur une estimation).
- Écart par **profil** : `leitstand/kette.js:395 profilSollAusGesamt` → `{soll_h, ist_h, verlust_h, blockiert_h, budget_h, gewicht}` ; `gewicht` = (perte + blocage au-delà du Soll admis) / somme.
- Écart en **feu** : `conceptReste/ampel.js:16 feu` — vert ≥ Soll, orange jusqu'à 5 points sous (`ORANGE_PUNKTE = 0.05`), rouge au-delà ; `lueckenTrend` (ampel.js:49) tendance « steigt / fällt / gleich » + prévision semaine suivante (linéaire, « geschätzt », ≥ 2 semaines).
- **Statut** : PROG. L'addition exacte de TOUS les écarts en heures entre niveaux = CONC (P §15 « intelligence nouvelle », pointillé).

### A3. Ist (mesuré, jamais saisi)
- **Les 7 Glieder** (`stundenKette.js:32 GLIEDER`) : 1 Beauftragt (projektmanager, Projekte) · 2 Geplant (einsatzleiter, Einsatzsteuerung) · 3 Bestätigt (einsatzleiter, Bestätigung) · 4 Durchgeführt (einsatzleiter, Durchführung) · 5 Nachgewiesen (lnb, Leistungsnachweise) · 6 Freigegeben (lohn, Zeitbefund/Abschluss) · 7 Bilanz (projektmanager, Projekte/Statistik).
- **Mesure par Schicht** : `wahrheit.js:87 schichtWeg` → pour chaque Schicht et chaque maillon `ja | offen | nein | null`. Sources : Wochenplan (`state` plan, `geplanteSchicht`, `unbestaetigt`), `state:durchfuehrung`, `state:ist` (statut seul), Anwesenheit, `state:ln` (LN_BELEGT = akzeptiert/unterschrieben/abgeleitet).
  - Maillon 1 : plan (« alle Schichten, auch Ausfälle ») ou Soll du LV (`vertragFenster`, kettePremium/vertrag.js) → `huelle` à côté (wahrheit.js ~430).
  - Maillon 4 : constat EL, sinon Ist-Zeit relevée / présence « anwesend » / LN prouvé.
  - Maillon 5 : LN prouvé ou case « LN » cochée ; sous-étapes `LN_STUFEN` (wahrheit.js:214).
  - Maillon 6 : `freigabeStufe` (wahrheit.js:69) — statut « ok » du Zeitbefund seulement (jamais d'heure ni montant de paie) ; + `abgeschlossen` (Monatsabschluss « geschlossen »).
  - Maillon 7 : `bilanzEinrechnen` (wahrheit.js:169) — Abrufe du LV-Tracker (`BILANZ_QUELLE = "LV-Tracker (Abrufe der LN, nur Mengen)"`), bornés par le maillon 5.
- **États d'un maillon** (`wahrheit.js:51 STATUS_TEXT`) : `gemessen` · `nicht_erfasst` → « noch nicht erfasst » · `nicht_gelesen` → « nicht gemessen » · `ohne_quelle` → « nicht gemessen » ; + `geschaetzt` (A9) ; + `offen` (heures en route, ni perte ni arrivée).
- Historique hebdo : table `zwilling_kette_woche (montag, glied 1-7, stunden|null)` (migr. `20261213140000`), écrite par `wochenZeile` (kette.js:457 ; une part encore offen n'y entre pas), via `zwilling_kette_woche_schreiben` (chefin/master). JAMAIS d'estimation écrite.
- **Statut** : PROG (wahrheit + messung_alles). Maillons 6-7 PART (statut seul / Abrufe seulement).

### A4. Les 8 Bedingungen (conditions de l'heure)
- `stundenKette.js:43 BEDINGUNGEN` : person_regel « Person in Regel » (verwaltung ; règles pflicht_vor_einsatz, nachweis_laeuft_ab, ma_nicht_planbar) · einweisung « Person eingewiesen » (qm ; einweisung_fehlt) · fahrzeug « Fahrzeug und Fahrer » (fuhrpark ; fahrzeug_tuev_laeuft_ab, fuehrerschein_laeuft_ab, fahrzeug_bedarf) · fahrt « Fahrt » (fahrgemeinschaft ; fahrt_nach_planaenderung) · unterkunft (unterkunft ; unterkunft_fehlt) · material (material ; material_nicht_bereit, material_rueckgabe_ueberfaellig, bestand_niedrig) · kraftstoff (kraftstoff ; kraftstoff_offen, beleg_fehlt ; `stunden:false` → en Fälle, sauf clé wahrheit si le fait nomme sa Schicht) · system (master ; aucune règle → « nicht gemessen », sous clé Q1 : `konto_fehlt`, q1Konzept.js:109/116 `systemFaelle`).
- Lecteur unique « ce fait bloque cette Schicht » : `stundenKette.js:277 faktTrifft` (sid ; chantier+jour(+personne) ; `betroffen` ; personne « nicht planbar » → ses Schichten de la fenêtre).
- Mesure : `stundenKette.js:291 bedingungenMessen` / `wahrheit.js:380 bedingungenWahr` sur les Schichten À VENIR (aujourd'hui → +`bedingungVorlauf()` jours, défaut 28, borné 1-90 ; fristenWirken.js:177).
- **États** : `blockiert` (heures) · `faelle` (sans lien Schicht, « ohne Stundenbezug ») · `ok` (« in Ordnung », seulement si la file a été lue) · `nicht_gemessen` (« Keine Regel misst diese Bedingung bisher. » / « Aufgabenliste nicht gelesen. »). Tri `bedingungenOrdnen` (wahrheit.js:406).
- Une heure bloquée par 2 conditions comptée une fois : `leitstand/stundenEinmal.js` (hotfix:stunden_einmal_1215).
- **Statut** : PROG ; System PART (Q1 seulement).

### A5. Regler (le régulateur)
- **Quoi** : classe les écarts, calcule les options, propose le levier, remesure. Pièces :
  - `leitstand/ausnahmen.js:54 ausnahmen` (classe les faits par heures en jeu, options) ;
  - `q1Konzept.js:58 engpassNachSoll` (goulot) + `nachEngpass` (q1Konzept.js:99 : ce qui débloque le goulot passe devant chez tous) ;
  - `q1Konzept/regelschleife.js:52 schleifeSchritt` : machine d'état `ruhig → vorschlag → laeuft → wirkt | wirkt_nicht (levier suivant) | geschlossen | ohne_hebel`. Remesure à chaque lecture ; nouvelle mesure si l'écart change ou 20 h après (`MESS_ABSTAND_MS`) ; 3 mesures sans recul → « Wirkt nicht — nächster Hebel ». Mémoire locale `localStorage zwilling:q1_regelschleife`. Textes `RegelSchleife.jsx:29` : « Vorschlag », « Läuft — wird neu gemessen », « Wirkt », « Wirkt nicht — nächster Hebel », « Lücke geschlossen », « Kein Hebel ».
  - Page **Regler** (`etape7/ReglerSeite.jsx`, titre « Regler & Simulation », phrase « Ein Ziel, alle Stellschrauben — vorher auf den letzten vier Wochen durchgespielt. ») — onglets Ziele, Szenarien, Selbstständigkeit, Übersicht, Verlauf (+ premium : Glieder, Fristen, Vergleich).
- **Statut** : PROG (Q1 + regler_1213). Le Zwilling ne lance rien seul ici : « Hebel starten » = clic humain.

### A6. Stellglieder / Hebel (actionneurs)
- Catalogue `zwilling_katalog` (1535 lignes, niveaux d'autonomie). Options par règle : `ausnahmen.js:19 OPTIONEN` (2-3 portes réelles), ligne du catalogue par option : `q1Konzept/aktoren.js:11 OPTION_ZEILE` (ex. « Ersatz vorschlagen » → 7b53b1dddf).
- Leviers du ch. 11 par profil : `leitstand/ziele.js:76 HEBEL` (ex. einsatzleiter : Ersatz vorschlagen / Ersetzen, Plan senden, Krankmeldung bestätigen / ablehnen, Anwesenheit qualifizieren, Kasten durchgeführt).
- Leviers par objectif : `aktoren.js:58 ZIEL_HEBEL`, `zielHebel` ; règle « pas d'objectif sans levier » : `aktoren.js:126 zielSollGrund` → refus « Für dieses Ziel gibt es keinen Hebel im Katalog: ohne Hebel wird kein Ziel gesetzt. »
- Levier par maillon si aucune exception : `regelschleife.js:37 GLIED_VIEW` {1 projekte, 2 plan, 3 unbest, 4 durchfuehrung, 5 ln, 6 lohnmonat, 7 bilanz}.
- Effet croisé de chaque geste : `q1Konzept/wirkung.js QUER` (ex. planung → belastet Unterkunft « Eine andere Person braucht vielleicht ein Bett », Fahrt, Einweisung, Glied 1 « Ein Ersatz von weit verbraucht die LV-Hülle schneller ») ; `wirkungGewicht` classe les options par effet sur la boucle générale (goulot compté double).
- Autonomie : `etape7/stand.js STUFEN` 1 Informieren · 2 Vorschlagen · 3 Nach Ja ausführen · 4 Selbst in Grenzen (Einspruch) · 5 Lernt selbst = « Noch nicht verfügbar » (CONC). Tables `zwilling_autonomie`, `zwilling_autonomie_messung`, `zwilling_selbststaendigkeit`. Netz 0 Aus / 1 Vorschlagen / 2 Auto mit Einspruch / 3 Auto ; « une seule main » : `zwilling_eine_hand_netz` (migr. 20261213120000) fait retomber à 1 un geste Netz auto dont la ligne n'est pas niveau 4 ; trace `zwilling_eine_hand_spur`.
- Autopilotes (`src/lib/autopilot/autopilot.js`, clé maîtresse `zwilling:autopilot_1214` + domaines `autopilot:plan|res|geld|verw|terrain|komm|lohn_1214`) — « tout läuft von allein, sauf la paie ». Horloge serveur `zwilling_autopilot_uhr (an_seit, letzter_lauf, letzte_zaehler)`. Netz : « Das Netz hat n Vorschläge selbst erledigt. » (`tagesbericht/netzMessung.js:44`).
- **Statut** : PROG ; « une seule main qui exécute exactement le simulé » = CONC (P §15).

### A7. Störungen (perturbations)
- **Concept** (K §2) : Krankmeldung, changement de Sperrpause, panne, Nachweis qui expire ; K §13 : Planänderung, Neuer Auftrag, Baustellenende, Aufnahme, Nachweis/TÜV/Führerschein, LN refusé au Rücklauf, Arbeitsunfall.
- **Code** :
  - geste « Störung melden » : `conceptReste/StoerungMelden.jsx:10` + `conceptReste/reglerReste.js:67 STOERUNGEN` : `sperrpause` « Sperrpause entfällt » (Schicht ; « Einsatzleitung, Projektleitung, Fahrgemeinschaft, Unterkunft und LN werden benachrichtigt. ») · `panne` « Panne am Fahrzeug » (Fahrzeug ; « Fuhrpark, Einsatzleitung und Fahrgemeinschaft… ») · `sicherheitsrisiko` « Sicherheitsrisiko » (« Geht sofort direkt an die Geschäftsführung, mit Glocke. », clés autopilot:verw_1214). Porte `zwilling_ereignis_melden` (`zwillingZustand/laden.js ereignisMelden`) → fait `quelle='ereignis'` dans `zwilling_fakten`.
  - **Ausfall** (Krankmeldung / absence accordée sur Schicht confirmée) : `zwillingZustand/ausfall.js` — fait « Ausfall » (Schicht HACHÉE, date, profil qui agit ; JAMAIS motif/diagnostic/nom), GF + Einsatzleitung alertées (migr. `20261213110500_zwilling_ausfall.sql`). Règle Kompass `abwesenheit_offen` « Abwesenheit ungeklärt » (`src/lib/entscheidungen.js:354`, protégée `ZWILLING_GESCHUETZT` l.1414).
  - **Planänderung** : `zwillingZustand/planAenderung.js` — fait après « Plan senden » (« Planen ist still — senden ist dein Klick »).
  - Expirations (Nachweis, TÜV, Führerschein) : règles Kompass `nachweis_laeuft_ab`, `fahrzeug_tuev_laeuft_ab`, `fuehrerschein_laeuft_ab` (paliers 60/30/7 jours, fristenWirken.js:131-136).
  - Les 10 chaînes de propagation Netz (Abwesenheit, Baustellenende, Neuer Auftrag, Aufnahme, Audit-Probe, Erneuerung Nachweis, TÜV, Führerschein, Material, Ersatz) — hors de ce lot, citées P §5.
- **Statut** : PROG (Störung melden : 3 sortes ; Ausfall ; Planänderung). Changement de Sperrpause automatique (sans geste) = CONC.

### A8. Vorsteuerung / Antizipation (agir avant que l'Ist dévie)
- **Concept** (K §2) : « Un arrêt maladie déclenche le remplacement avant que la Schicht soit à découvert. » P §3 : « ce que les autopilots (Planung, Ressourcen, Geld) et le moteur Netz ont déjà lancé ».
- **Code** :
  - `zwilling_vorwarnung_melden()` (migr. `20261213640400_q6_vorausblick_fakten.sql`, appelée `leitstand/laden.js:170`) : pour chaque fait ouvert dont la Frist est aujourd'hui/demain → fait « vorwarnung » (regel `frist_droht`, orange, mêmes inhaber) ; se ferme quand la source se ferme ou que la Frist passe.
  - Moteur Ersatz serveur `zwilling_ersatz_optionen` / `zwilling_ersatz_offene` (migr. `20261213640300_q6_ersatz_motor.sql`) : 3 options classées (semaine la moins chargée), « une Schicht confirmée n'est jamais défaite » ; client `q2/abwesenheitErsatz.js`, `q6/ErsatzOptionen.jsx`, Kette « Ersatz vorbereiten » (`modules/ketten/components/ErsatzVorbereiten.jsx`).
  - Les conditions mesurées sur les 28 jours À VENIR (A4) = anticipation par construction.
  - Prévisions : `etape6/vorausblick.js` (abdeckung4Wochen, ablaufGegenPlan, lvBisEnde, ungewoehnlich), `q6/prognose.js` (« du fait à la prévision »), `zwilling_vorausblick_fakten` (moyenne 4 semaines ; < 5 semaines « zu_wenig_verlauf »), `zwilling_prognose_woche` (prévisions maillons 1-3 écrites avant chaque semaine).
  - Autopilotes (A6) et Netz (auto-start des Abläufe sur signal).
- **Statut** : PART (préavis + Ersatz-Optionen + autopilots existent ; « prévision immédiate de ce qui passe au rouge aujourd'hui » = CONC, P §15).

### A9. Beobachter (observateur, « geschätzt »)
Trois observateurs, tous marqués `geschaetzt: true`, JAMAIS comptés dans Lücke/Engpass :
1. **Beobachter Q6** (`q6/beobachter.js:72 beobachterSchaetzen`) — maillons 4 « Durchgeführt » et 5 « Leistungsnachweis eingegangen ». Classes : `gemessen` · `belegt` (pas de constat mais LN reçu) · `unterwegs` (plus jeune que le P90 de la Totzeit) · `überfällig` (au-delà : manquant). Schätzung = gemessen + belegt + unterwegs × Quote ; fourchette [gemessen+belegt ; +unterwegs]. Méthodes : `vollstaendig`, `totzeit`, `keine` (grund `keine_totzeit` | `zu_wenig_verlauf` si < `BEOBACHTER_MINDEST = 8` Schichten mûres), `leer`. UI `q6/Beobachter.jsx`.
2. **Schätzung des maillons 4-6 manquants** (`messung/schaetzung.js:40 ketteSchaetzen`) — « üblicher Übergang » = médiane des 4 dernières semaines (`SCHAETZ_WOCHEN = 4`, min `SCHAETZ_MIN = 2`) du ratio maillon/maillon précédent dans `zwilling_kette_woche`. Texte : « Schätzung: üblicher Übergang der letzten n Wochen, x % ». Remplacée dès que la mesure existe.
3. **Observateur de l'enveloppe LV** (`kettePremium/lvBeobachter.js:124 lvBeobachten`) au maillon 7 : abgerufen (mesuré) + vergangen erwartet (Beobachter) + geplant bestätigt ; unbestätigt montré non compté ; `ton` `ueber | knapp (<10 %) | ok`. Texte `lvZeileText` : « abgerufen (gemessen) … · gelaufen, noch nicht abgerufen … · davon erwartet … (Beobachter) · bestätigt geplant … · Spanne … · Rest ≈ … / voraussichtlich überschritten um … ».
+ Maillon 1 « geschätzt » quand il vient de la part hebdo du LV (kette.js:5-8), et heures d'exception au forfait 8 h « geschätzt » (`profilRegelkreis.js:97 STUNDEN_JE_FALL`, supprimé sous clé wahrheit).
- Paie : « Freigegeben » n'est jamais estimé par le Beobachter Q6.
- **Statut** : PROG (q6 + messung_alles).

### A10. Totzeit / temps mort (Wartezeit)
- `conceptReste/totzeit.js:19 TOTZEIT_SCHLEIFEN` (mesuré sur les Schichten réelles, médiane + P90 + en attente + plus vieille attente) :
  - `durchfuehrung` « Schicht → Durchführung festgestellt » (einsatzleiter, maillon 4, limite 24 h) ;
  - `ln` « Schicht → Leistungsnachweis eingegangen » (lnb, maillon 5, limite 72 h) ;
  - `ruecklauf` « Leistungsnachweis → geprüft » (lnb, maillon 5, limite 48 h).
- `beobachter = max(médiane, plus vieille attente) > limite` → la boucle « s'appuie sur l'observateur ». UI `leitstandPremium/TotzeitKlar.jsx` (« älteste wartet 79,5 Tage — über Grenze (3 Tage) »), section « Tempo des Regelkreises » / « Wie schnell es vorangeht » (lageHf1214.js:85).
- Totzeit par vitesse (K §12) : Entreprise semaines · Projet 7-14 j · Profil 1-3 j · Schicht minutes — tableau seulement (CONC en tant que valeurs).
- **Statut** : PROG (3 boucles) ; Totzeit par vitesse = CONC.

### A11. Frische (fraîcheur)
- **Kette** : `stundenKette.js:115 FRISCH_STUNDEN = 24` ; `frische()` → `frisch | veraltet | unbekannt` ; seuil réglable Frist `veraltet/messung` (24 h, `Q1_FRISTEN` fristenWirken.js:145). Textes `frischeText` : « gerade eben », « vor n Min. », « vor n Std. », « vor n Tagen », « Stand unbekannt ». Somme : fraîcheur = celle de la part la plus vieille (stundenKette.js:101). `standText` (wahrheit.js:347) : « Stand 08:14 Uhr » / « Stand 12.12.2026, 18:02 Uhr ». Leitstand : « Stand … » en rouge si veraltet (LeitstandPremium.jsx:136).
- **Boucle de profil** : `conceptReste/frische.js:41 regelkreisFrische` — `REGELKREIS_FRISCH_MIN = 30` min ; états `frisch | veraltet | stumm` (« Quelle antwortet nicht ») | `unbekannt` | `keine` (objectif sans règle). UI `RegelkreisFrische.jsx`.
- **Âge des exceptions** : `q6/alter.js` « seit heute / seit gestern / seit n Tagen » (ton warn ≥ 3 j).
- Relecture : file serveur toutes les 2 min (`zwillingZustand/laden.js:12 LESEN_MS`), Echtzeit Broadcast « zwilling » après chaque écriture (`echtzeit.js`, regroupé 500 ms), Fristen gardées 10 min (`FRISTEN_HALTEN_MS`).
- **Statut** : PROG.

### A12. Soll-Herkunft : les 6 rangs
- `stundenKette.js:135 SOLL_QUELLEN` + `sollAbleiten` (premier rang présent) :
  1. `leitung` « Von der Leitung festgelegt » (zwilling_soll `glied:n`, ou `bedingung:<clé>` en heures admises) ;
  2. `vertrag` « Aus dem Vertrag (LV) » (Q1 #56 `vertragSoll` q1Konzept.js:254 : Versandtermin LN depuis `ln_mail_einstellungen` → maillon 5 ; maillon 1 = Soll LV `projektSoll` kette.js:50) ;
  3. `fristen` « Aus bekannten Fristen » (Q1 #57 `fristenSoll` q1Konzept.js:154 : part des heures dont l'échéance est passée ; maillons 3 (X j avant, `plan_bestaetigt`=2), 4 (le jour même), 5 (X jours ouvrés après le vendredi, `ln_3t`=3) ; 6 n'en reçoit pas) ;
  4. `gesamt` « Aus dem Gesamt-Soll abgeleitet » (`gesamtAbgeleitet`) ;
  5. `historie` « Bester gehaltener Wert (Historie) » (`historienSoll` : médiane des 4 meilleures des 12 dernières semaines ; < 4 semaines → rang suivant) ;
  6. `start` « Startwert des Konzepts » (`STARTWERTE` = {2: 100 %, 3: 97 %, 4: 97 %, 5: 95 %, 6: 95 %, 7: 95 %}).
- Assemblage : `leitstand/kette.js:329 sollJeGliederVoll` ; plafonnement cumulatif (un maillon ne peut viser plus que le précédent, `gedeckelt`, clé Q1).
- Jugement : `kette.js:379 sollBewertung` → `erreichbar`, `gehalten` (4 semaines tenu → `vorschlag` resserrer, max +2 points), `nieErreicht` (≥ 8 semaines jamais atteint).
- Regler (Ablauf-Ziele) : `HERKUNFT` ReglerSeite.jsx:41 « von der Leitung », « aus dem Verlauf (beste Wochen) », « Ausgangswert », « aus dem Ablauf-Modell », « aus dem Vertrag ».
- Profils : `zwilling_profilziel_soll (profil, ziel, wert)` ; `zwilling_regler_soll (objektiv, wert 0..100)`.
- **Statut** : PROG (rangs 2-4 sous Q1 ; hors Q1 : Leitung, Gesamt copié sur ≥5, Historie, Start).

### A13. Fristen (toutes réglables)
- Table `zwilling_frist (art objektiv|schritt|relance|vorwarnung|veraltet, element, portee firma|projekt|profil, portee_ref, wert, einheit werktage|tage|stunden, herkunft leitung|vertrag|abgeleitet)` (migr. `20261213090000`). Lecture `zwilling_fristen_wirksam` ; `fristWirkt` (fristenWirken.js:66) : portée la plus précise (profil > projet > firma), sinon valeur d'hier.
- Catalogue (fristenWirken.js:91 `FRISTEN_KATALOG`) : schritt `<modell>#<nr>` ; vorwarnung `abfahrt` 72 h ; objektiv `entscheidung_2t` 2 WT, `blockiert_2t` 2 T, `plan_bestaetigt` 2 T, `abwesenheit_tag` 1 T, `vorschuss_2t` 2 WT, `ln_3t` 3 WT, `ruecklauf_2t` 2 WT, `beleg_48h` 48 h, `nk_5t` 5 WT.
- F2B (l.121) : relance Netz `erinnerung` 1 WT → `vertretung` 2 → `leitung` 3 → `gf` 5 ; `aufgabe_eskalation` 24 h ; Bestätigung 1/3 T ; TÜV & Führerschein 60/30/7 T.
- Q1 (l.142) : `nachweis` 30 T, `nachtrag` 14 T, `veraltet/messung` 24 h. Conditions : `bedingung_vorlauf` 28 T (l.171).
- Simulation avant validation : `q1Konzept/FristDurchspielen.jsx`, `q2/FristRejeu.jsx`, `zwilling_hebel_rejeu` (28 j) ; `rejeuText` « 3 von 20 zu spät · 85 % fristgerecht ».
- Documents (validité Nachweis, TÜV, contrat) : non réglables, seule l'avance d'alerte se règle (K §4).
- **Statut** : PROG (clés fristen_wirken/portee/f2b/q1).

### A14. Engpass (goulot)
- Hier : le maillon qui perd le plus d'heures (`ketteRechnen`, `ketteWahrRechnen`), seulement parmi les maillons mesurés.
- Clé Q1 (décision Z1) : `engpassNachSoll` (q1Konzept.js:58) = plus grand écart MESURÉ au Soll (jamais estimé, jamais un Soll 0 %) → `engpass`, `engpassLuecke`.
- Il commande : `nachEngpass` réordonne Ausnahmen et actions de chaque profil (via `REGEL_GLIED` q1Konzept.js:42 : schicht_problem…→2, schicht_unbestaetigt/konto_fehlt→3, einweisung_fehlt→4, ln_fehlt/ln_abgelehnt→5, lv_alarm→7).
- Textes : « „Bestätigt“ bremst die Kette am stärksten. » (GliederPremium.jsx:142) ; héros « „X“ liegt am weitesten unter seinem Soll: − n Std. » / « „X“ verliert die meisten Stunden » / « Kein Glied liegt unter seinem Soll. » / « Die Kette hält: keine Stunde geht verloren. » / « Bisher kein Verlust festgestellt — ein Teil ist noch nicht erfasst. » (LeitstandPremium.jsx:128-133).
- « Ressource rare protégée en premier (Sakra qualifiés) » (K §2 règle 4) = CONC.
- **Statut** : PROG.

### A15. Ausnahmen / Optionen
- `ausnahmen.js:54` : faits de la file groupés par règle ; heures en jeu (`stundenVoll` ziele.js:177 : plan de la Schicht, sinon forfait « geschätzt », sinon Fälle) limitées à la fenêtre, plafonnées (`ausnahmenDeckel` = max(beauftragt, geplant), « höchstens die Stunden der Woche ») ; sans porte d'action → pas montrée ; max 6 ; options : « Jetzt lösen » (porte du Kompass) + 1-2 de `OPTIONEN`, sinon « In die Aufgabenliste » ; chacune avec sa ligne du catalogue et son effet (Q1). Profils touchés `profileDerRegel` (catalogue → condition → responsable). Âge (`AusnahmeAlter`).
- **Statut** : PROG.

### A16. Les 4 Kacheln (tuiles d'état)
- `ausnahmen.js:101 zustandKacheln` :
  1. **« Lücke der Woche »** (h) — « beauftragt, aber nicht bis zum Ende der Kette » / « nicht gemessen » ;
  2. **« Engpass »** (label du maillon) — « n Std. unter Soll » / « n Std. verloren » / « Keiner » · « kein Glied unter Soll » ;
  3. **« Bedingungen »** (h ou « n Fälle ») — « n offen » / « n offen · ohne Stundenbezug » / « alle in Ordnung » ;
  4. **« Ausnahmen »** (h ou Fälle) — « n mit Handlung » / « … · höchstens die Stunden der Woche » / « keine offene Ausnahme ».
  File non lue → « Fälle nicht gelesen ». Tons `gefahr | warn | ok`. Les trois heures ne s'additionnent jamais entre elles.
- P §11 propose en 4e tuile « ce que le Zwilling a fait seul aujourd'hui (d'après la trace) » — pas dans `zustandKacheln` → CONC (la donnée existe : Netz « selbst erledigt », `zwilling_eine_hand_spur`, autopilot `letzte_zaehler`).
- Curseur de temps (`ZEITRAEUME` ausnahmen.js:146) : « Vorwoche » (nachgespielt) · « Diese Woche » (jours échus ; hotfix 14.12 : jours clos) · « Nächste Woche » (Vorschau) ; Q6 `Zeitregler` libre.
- **Statut** : PROG (4 tuiles) ; 4e tuile « fait seul » CONC.

### A17. Boucles de profil (15) — lien Soll/Ist au niveau jour
- `etape4/profilRegelkreis.js:32 PROFIL_REGELKREISE` (rôle, maillon/condition, objectifs du ch. 11 + règles). États d'objectif : `erreicht | abweichung | nicht_gemessen | nicht_messbar` ; « Alles erledigt » seulement si tout est « erreicht » (`alleWahr`). 3 actions max triées par heures. Seuils `leitstand/ziele.js:34 SCHWELLEN` (« im Takt » vs en retard). Kompass = la file (`src/lib/entscheidungen.js`, ~36 règles).
- **Statut** : PROG.

### A18. Les 4 vitesses + 5e boucle lente
- `q5t7/tempo.js` : `monatsTempo` (l.65, vitesse Entreprise/mois : part arrivée au dernier maillon MESURÉ, « gemessen bis … ») ; `sollKaskade` (l.96 : Entreprise mois → Projekt semaine → Profil jour → Schicht heure, `mussBestaetigt`, `fehlen`) ; `monatsLernen` (l.160 : prévision faite avant le mois vs réel, seuil corrigé, proposition de Soll général « resserrer » ou « ramener à l'atteignable » en nommant le maillon qui perd le plus) ; UI `TempoKarte.jsx`.
- `leitstand/lernen.js:40 lernenMonat` : prévisions `zwilling_prognose_woche` (maillons 1-3) vs Ist `zwilling_kette_woche` sur 4 semaines → biais, erreur, `faktor` (borné 0,5-1,5, ≥ 2 semaines), `sollVorschlag` (médiane part arrivée maillon 7/6/5) ; `prognoseKorrigiert` ; `querwirkung` (taux de transmission mesurés d'un maillon aux suivants).
- `q2rest/prognoseIst.js` (Prognose gegen Ist, Treffer-Quote). Tout est PROPOSÉ (niveau 2), la Leitung décide.
- Canal d'alarme direct (Arbeitsunfall, Sicherheitsrisiko → GF) : PROG partiel (`sicherheitsrisiko`, autopilot verw).
- **Statut** : PROG (q5_t7, leitstand_voll) ; niveau 5 « ajuste ses propres seuils » CONC.

### A19. Simulation du Regelkreis (avant d'agir)
- `leitstand/simulator.js:28 SIM_ARTEN` : ausfall_personal « Personal fällt aus », plan_baustelle « Baustelle fällt aus », vertretung « Büro fehlt », ablauf_ausfall, fahrgemeinschaft, machbarkeit ; `simulierenGemischt` ; résultat « heute / simuliert ». Übung : « Übung: mit Beispieldaten gerechnet, lässt sich nie übernehmen. » ; refus `0A000` « eine Übung ändert nichts ». Scénarios `zwilling_szenario` (speichern, annehmen, uebernehmen, verwerfen ; `PT409` « Seit dem Durchspielen hat sich die Grundlage geändert »).
- **Statut** : PROG (plusieurs simulateurs) ; simulateur unique sur copie de la minute présente = CONC.

### A20. Bilanz referme la boucle
- `q1Konzept.js:299 bilanzSchluss` : par projet, verbraucht / zeitAnteil → prognose ; `BILANZ_TOLERANZ = 0.05` → « Nachtrag nötig: im bisherigen Tempo X Std. statt Y h. Ohne Nachtrag höchstens Z Std. je Woche einplanen. » / « Hält: … » / « Noch keine abgerufenen Stunden — die Bilanz wartet auf den ersten LN. » ; UI `BilanzSchluss.jsx`. Le plafond hebdo corrige la planification des semaines suivantes.
- **Statut** : PROG (Q1) ; correction automatique du plan = CONC (seulement affiché).

### A21. « Warum? », Drill, Faden (comprendre l'écart)
- `conceptReste/warum.js` (chaîne des causes datée, « erstes Ereignis »), `conceptReste/drill.js` (maillon → projet → profil → action), `leitstand/kette.js:239 verlusteJeGlied` (pertes par profil et par règle ; « Kein Fall in der Liste »), `conceptReste/faden.js` (fil de l'objet), `conceptReste/effekt.js` (heures en jeu d'un fait). PROG.

---

## B. LES INTERACTIONS (X —(verbe, ce qui passe, déclencheur)→ Y · source)

### B1. Descente du Soll
1. Leitung —(règle le Soll général, part, geste « bestätigen/ersetzen »)→ `zwilling_soll[gesamt]` · laden.js:52, migr. 20261213060000
2. Soll général —(descend, `gesamtAbgeleitet`, à chaque lecture du Leitstand)→ Soll de chaque Glied 2..7 (rang 4) · q1Konzept.js:179
3. STARTWERTE —(fournissent la forme de la perte permise)→ `gesamtAbgeleitet` et rang 6 · stundenKette.js:169
4. Contrat (LV, Soll je Funktion) —(fixe)→ Glied 1 « Beauftragt » (`projektSoll`, part hebdo « geschätzt ») · kette.js:50/61
5. Contrat (Versandtermin LN, `ln_mail_einstellungen`) —(fixe l'échéance)→ Soll rang 2 du Glied 5 · q1Konzept.js:254
6. Fristen (`plan_bestaetigt`, `ln_3t`) —(fixent les échéances)→ Soll rang 3 des Glieder 3/4/5 · q1Konzept.js:154
7. Historie (`zwilling_kette_woche`) —(médiane 4 meilleures / 12)→ Soll rang 5 + « erreichbar » · stundenKette.js:155, kette.js:379
8. Soll d'un Glied —(plafonné par)→ Soll du Glied précédent (`gedeckelt`) · kette.js:360-368
9. Soll des Glieder —(× maillon 1 = heures ; différence = perte permise `verlustBudget`)→ Soll (budget_h) du profil titulaire · kette.js:395, q1Konzept.js:200
10. Soll général —(« toutes conditions en règle » → 0 h bloquée permise, ou Soll Leitung `bedingung:<clé>` en h)→ Soll de chaque Bedingung/profil de condition · kette.js:425-447
11. Soll général —(`sollKaskade`)→ mois (h) → projet/semaine (h) → profil/jour (h par Glied) → Schicht/heure (nb Schichten à confirmer) · tempo.js:96
12. Soll —(refusé si aucun levier)→ Regler (« ohne Hebel wird kein Ziel gesetzt ») · aktoren.js:126
13. Soll tenu 4 semaines —(propose resserrer +≤2 pts)→ Leitung ; Soll jamais atteint 8 semaines —(signal « nie erreicht »)→ Leitung · kette.js:379

### B2. Mesure de l'Ist (montée)
14. Wochenplan (Schicht) —(heures `net/60`, à chaque lecture)→ Glied 1 et 2 · wahrheit.js:87/120
15. Bestätigung MA (`unbestaetigt` false) —(→ ja)→ Glied 3
16. Constat Durchführung EL / Ist-Zeit / Anwesenheit / LN prouvé —(→ ja ; « nicht durchgeführt »/« abwesend » → nein)→ Glied 4
17. LN (state:ln akzeptiert/unterschrieben/abgeleitet, ou case LN) —(→ ja, sinon offen)→ Glied 5 ; étapes LN (`zwilling_messung_ln_stufen`) —(répartissent)→ sous-étapes du Glied 5 · wahrheit.js:233
18. Zeitbefund statut « ok » —(→ ja)→ Glied 6 ; Monatsabschluss « geschlossen » —(→ abgeschlossen)→ Glied 6 · wahrheit.js:69
19. LV-Tracker Abrufe —(heures appelées, bornées par Glied 5)→ Glied 7 · wahrheit.js:169
20. Chaque Glied mesuré —(borné par)→ Glied précédent ; perte = différence → Verlust du Glied · stundenKette.js:66 / wahrheit.js:262
21. Σ Verlust —(= Lücke)→ Tuile « Lücke der Woche » + héros · ausnahmen.js:117
22. Glied —(heures `offen`)→ ni Verlust ni Ist (« noch nicht erfasst ») · wahrheit.js:262, kette.js:268
23. Kette de la semaine close —(`wochenZeile`, écrite par chefin/master)→ `zwilling_kette_woche` · kette.js:457
24. Leitstand —(`ketteSumme`)→ somme des projets ; fraîcheur = la plus vieille part · stundenKette.js:92
25. Source non lue —(→ « nicht gemessen », jamais 0)→ Glied/Bedingung/Kachel · partout

### B3. Störung → … → Profil (chaîne complète, ex. Krankmeldung)
26. MA —(se déclare krank dans son app)→ Abwesenheit (Antrag) · K §16 05:40
27. Abwesenheit accordée sur Schicht confirmée —(réconciliation `abwesenheitAbgleichen` à l'ouverture du Wochenplan)→ Schicht « noch unsicher » + fait « Ausfall » (Schicht hachée, date, profil) dans `zwilling_fakten` · zwillingZustand/ausfall.js
28. Abwesenheit non qualifiée sur Schicht —(règle Kompass)→ fait `abwesenheit_offen` « Abwesenheit ungeklärt » (protégé) · lib/entscheidungen.js:354
29. Fait —(Echtzeit Broadcast « zwilling » + relecture 2 min)→ file de chaque poste (Kompass, Lage, bande) · echtzeit.js, laden.js
30. Fait —(`faktTrifft` : sid / chantier+jour / betroffen / personne)→ Schicht(en) bloquée(s) · stundenKette.js:277
31. Schicht bloquée —(heures planifiées, comptées une fois)→ Bedingung (ex. person_regel) « blockiert n h » · wahrheit.js:380
32. Schicht non couverte —(au passé)→ perte au Glied 2 (nicht geplant) ou 3 (unbestätigt) ou 4 (nicht durchgeführt) → Lücke
33. Pertes —(le plus grand écart au Soll)→ Engpass (pulse) · q1Konzept.js:58
34. Fait —(`REGEL_GLIED`)→ rattaché au Glied qu'il débloque ; si = Engpass → passe devant · q1Konzept.js:42/99
35. Fait —(groupé par règle, heures en jeu)→ Ausnahme du Leitstand · ausnahmen.js:54
36. Ausnahme —(OPTIONEN + OPTION_ZEILE)→ 2-3 Optionen, chacune une ligne du Katalog · ausnahmen.js:19, aktoren.js:11
37. Option —(`katalogWirkung` + `wirkungGewicht`)→ classée par effet sur la boucle (goulot ×2, charges −½) · wirkung.js
38. Ligne du Katalog —(`v` = profils cibles, Verteilung, Vertretung si absent)→ carte chez le profil (Einsatzleitung) · K §16 05:43, P §9
39. Ausfall —(serveur `zwilling_ersatz_optionen`)→ 3 remplaçants classés, Schichten confirmées intactes → carte EL · migr. 20261213640300
40. Profil —(clic « Ersatz vorschlagen / Ersetzen », niveau 3 « Nach Ja »)→ Plan → Planänderung (après « Plan senden ») → fait « planaenderung » → Unterkunft, Material, Fahrgemeinschaft, Fuhrpark, Projektmanager · planAenderung.js, K §13
41. Remplaçant —(confirme)→ Glied 3 ja → Lücke baisse → Leitstand repasse au vert · K §16 05:52
42. Événement —(rejoint l'historique)→ `zwilling_fakten` (jamais effacé) → `zwilling_vorausblick_fakten` (prévision) · migr. 20261213640400
43. Störung melden (Sperrpause / Panne / Sicherheitsrisiko) —(geste « Ja, melden », porte `zwilling_ereignis_melden`)→ fait `ereignis` → profils listés dans `hinweis` (GF direct pour Sicherheitsrisiko) · reglerReste.js:67/77
44. Nachweis/TÜV/Führerschein qui expire —(paliers 60/30/7 j, Frist « nachweis » 30 j)→ fait `nachweis_laeuft_ab`/`fahrzeug_tuev_laeuft_ab`/… → bloque toutes les Schichten futures qu'il touche (person_regel / fahrzeug) · fristenWirken.js:131, stundenKette.js:277
45. Personne sans compte (`push_erreichbarkeit().ohne_konto`) —(Q1)→ fait `konto_fehlt` par Schicht → Bedingung System en heures → profil master · q1Konzept.js:116

### B4. Vorsteuerung
46. Fait ouvert dont la Frist = aujourd'hui/demain —(`zwilling_vorwarnung_melden`, à chaque ouverture du Leitstand)→ fait « vorwarnung » (`frist_droht`, orange) aux mêmes inhaber, avant l'écart · migr. 20261213640400, laden.js:170
47. Préavis —(se ferme)→ quand la source se ferme ou la Frist passe (l'écart = le fait source)
48. Conditions —(mesurées sur les 28 j à venir, `bedingung_vorlauf`)→ heures bloquées FUTURES (avant qu'elles soient perdues) · fristenWirken.js:177
49. Vorwarnung `abfahrt` 72 h —(rend un fait « dringend »)→ tri de la file · fristenWirken.js:93
50. Autopilotes / Netz —(lancent seuls, niveau 2-4, avec Einspruch)→ gestes (relances, Abläufe) → trace (`zwilling_eine_hand_spur`, `zwilling_autopilot_uhr.letzte_zaehler`, Netz « selbst erledigt ») · lib/autopilot, migr. 20261213120000
51. Netz Auto dont la ligne n'est pas niveau 4 —(retombe à 1, « wartet auf Ja », `hand`)→ profil · zwilling_eine_hand_netz
52. Prévision hebdo (maillons 1-3) —(écrite avant la semaine)→ `zwilling_prognose_woche` → comparée ensuite (lernen) · laden.js:60

### B5. Beobachter / Totzeit / Frische
53. Schichten échues —(fin → constat / dépôt LN / contrôle)→ Totzeit (médiane, P90, attente) par boucle · totzeit.js:39
54. Totzeit > limite (24 h / 72 h / 48 h) —(marque `beobachter`)→ la boucle s'appuie sur l'observateur · totzeit.js:76
55. P90 Totzeit —(sépare unterwegs / überfällig)→ Beobachter Q6 → Schätzung Glied 4/5 (+ fourchette) · beobachter.js
56. `zwilling_kette_woche` —(üblicher Übergang, médiane 4 sem.)→ estimation des Glieder 4-6 manquants (« Schätzung: … ») · schaetzung.js:40
57. Plan confirmé + Abrufe + Quote du Beobachter —(dès le plan confirmé, sans attendre les LN)→ enveloppe LV estimée au Glied 7 (`ueber/knapp/ok`) · lvBeobachter.js
58. Mesure réelle arrivée —(remplace)→ l'estimation (on n'estime que ce qui manque) · schaetzung.js:46
59. Estimation —(n'entre JAMAIS dans)→ Lücke, Engpass, historique · lvBeobachter.js:18, beobachter.js:18
60. Âge de la mesure > 24 h (Frist `veraltet/messung`) —(→ « veraltet », pied rouge)→ chiffre du héros / Kette · stundenKette.js:116
61. Lecture de la file > 30 min, ou source muette —(→ « veraltet » / « Quelle antwortet nicht »)→ chaque objectif de profil · frische.js:41
62. Plus vieux cas ouvert d'une règle —(→ « seit n Tagen », warn ≥ 3)→ Ausnahme · q6/alter.js

### B6. Régulation (fermer la boucle)
63. Engpass + engpassLuecke —(`schleifeSchritt`, à chaque lecture)→ proposition du meilleur Hebel (option qui aide le plus le goulot, sinon levier ch. 11 du titulaire) · regelschleife.js:21/52
64. Personne —(« Hebel starten »)→ état « laeuft », écart de départ mémorisé · regelschleife.js:85
65. Nouvelle mesure —(écart plus petit)→ « wirkt » ; (écart 0)→ « geschlossen » ; (3 mesures sans recul)→ « wirkt nicht » + levier suivant (essayés exclus) ; aucun → « ohne_hebel »
66. Exécution d'une étape de Kette —(`zwilling_eine_hand_messen`)→ historique mesuré `zwilling_autonomie_messung` → le Regler permet de monter le niveau (« Noch zu wenig gemessener Verlauf für diese Stufe » sinon, 23P01) · stand.js:21
67. Changement de Frist/Soll/Autonomie —(trace)→ `zwilling_regler_verlauf` + Verlauf app (`logEreignis`) · stand.js:39

### B7. Fristen
68. Leitung —(`zwilling_frist_setzen`, portée firma/projekt/profil)→ `zwilling_frist` · stand.js:51
69. `zwilling_frist` —(lue toutes les 10 min, portée la plus précise)→ lecteurs : moteur des Abläufe (schritt), file de décisions (vorwarnung abfahrt), objectifs ch. 11 (objektiv), Netz relances, TÜV/FS, Nachweis, Nachtrag, veraltet, bedingung_vorlauf · fristenWirken.js
70. Frist —(seuil « im Takt »/en retard)→ état de l'objectif du profil · ziele.js:34/128
71. Frist (variante) —(rejouée sur 4 semaines / 28 j, `zwilling_hebel_rejeu`)→ « n von m zu spät · x % fristgerecht » avant validation · FristDurchspielen.jsx, stand.js rejeuText
72. Fristen plan_bestaetigt / ln_3t —(→ échéances)→ Soll rang 3 (B1.6)

### B8. Profil, Kacheln, vitesses, apprentissage
73. Kompass (file du profil) —(règles des objectifs)→ boucle du profil : objectifs erreicht/abweichung, 3 actions max triées par heures · profilRegelkreis.js:129
74. Pertes des Glieder + blocages des Bedingungen —(`gewicht`)→ poids de chaque profil (« 120 von 200 Std Lücke · KW 50 ») · kette.js:395, lesbarHf1215.js
75. kette, bed, aus —(`zustandKacheln`)→ 4 tuiles · ausnahmen.js:101
76. Curseur Vorwoche / Woche / Nächste —(change la fenêtre)→ tout le Leitstand recalculé · ausnahmen.js:155
77. Semaines closes —(mensuel, `monatsTempo`)→ vitesse Entreprise ; (`monatsLernen`/`lernenMonat`)→ facteur de correction des prévisions + Soll général proposé → Leitung (niveau 2) · tempo.js, lernen.js
78. Historique des parts —(`querwirkung`)→ effet mesuré d'une heure gagnée au Glied g sur les Glieder aval · lernen.js:73
79. Bilan (Glied 7) —(`bilanzSchluss`)→ « Nachtrag nötig » + plafond h/semaine → Projektmanager / planification suivante · q1Konzept.js:299
80. Arbeitsunfall / Sicherheitsrisiko —(canal direct, sans niveaux)→ Geschäftsführung (Glocke) · reglerReste.js:71, K §12

---

## C. VALEURS ET TEXTES RÉELS À MONTRER

- Glieder : « 1 Beauftragt · 2 Geplant · 3 Bestätigt · 4 Durchgeführt · 5 Nachgewiesen · 6 Freigegeben · 7 Bilanz ».
- Bedingungen : « Person in Regel · Person eingewiesen · Fahrzeug und Fahrer · Fahrt · Unterkunft · Material · Kraftstoff · System ».
- STARTWERTE : Geplant 100 %, Bestätigt 97 %, Durchgeführt 97 %, Nachgewiesen 95 %, Freigegeben 95 %, Bilanz 95 %. Exemple concept : « Pour prouver 95 % des heures, il faut 97 % de Schichten confirmées deux jours avant. »
- Soll-Quellen : « Von der Leitung festgelegt » · « Aus dem Vertrag (LV) » · « Aus bekannten Fristen » · « Aus dem Gesamt-Soll abgeleitet » · « Bester gehaltener Wert (Historie) » · « Startwert des Konzepts ».
- Statuts : « gemessen » · « noch nicht erfasst » · « nicht gemessen » · « nicht gelesen » · « geschätzt » · « veraltet · vor 3 Std. » · « Quelle antwortet nicht » · « Stand unbekannt » · « Stand 08:14 Uhr ».
- Seuils : Frische 24 h (Kette), 30 min (profil) ; Totzeit 24 h / 72 h / 48 h ; Beobachter min 8 Schichten mûres ; Schätzung 4 semaines (min 2) ; Historie 4 meilleures / 12 ; resserrer après 4 semaines, +2 pts max ; « nie erreicht » 8 semaines ; feu orange 5 pts ; Bilanz tolérance 5 % ; LV « knapp » < 10 % ; Bedingung Vorlauf 28 j (1-90) ; abfahrt 72 h ; lernen 4 semaines, facteur 0,5-1,5 ; Regelschleife 20 h entre mesures, 3 mesures ; Ausnahmen max 6, 2-3 options.
- Fristen défaut : entscheidung_2t 2 WT · blockiert_2t 2 T · plan_bestaetigt 2 T · abwesenheit_tag 1 T · vorschuss_2t 2 WT · ln_3t 3 WT · ruecklauf_2t 2 WT · beleg_48h 48 h · nk_5t 5 WT · Netz Erinnerung 1 / Vertretung 2 / Leitung 3 / GF 5 WT · Aufgabe eskaliert 24 h · Bestätigung 1 / 3 T · TÜV & Führerschein 60 / 30 / 7 T · Nachweis 30 T · Nachtrag 14 T · Messung veraltet 24 h. Concept : « AU manquant : rappel après 3, 7 et 14 jours » ; « Ablauf veraltet après 30 jours » ; « Ersatz bestätigen : 2 heures ».
- Tuiles : « Lücke der Woche » (beauftragt, aber nicht bis zum Ende der Kette) · « Engpass » (n Std. unter Soll) · « Bedingungen » (n offen / alle in Ordnung) · « Ausnahmen » (n mit Handlung / keine offene Ausnahme).
- Héros : « „Bestätigt“ liegt am weitesten unter seinem Soll: − 42 Std. » ; « Die Kette hält: keine Stunde geht verloren. » ; « Von 1.052 Std. beauftragt erreichen 120 Std. das Ende der Kette nicht ».
- Options (exemples) : schicht_problem → « Jetzt lösen », « Ersatz vorschlagen », « Schicht umplanen », « Kunde informieren » ; unterkunft_fehlt → « Unterkunft entscheiden », « Tankgeld statt Bett » ; ln_fehlt → « LN vorbereiten », « Sakra erinnern » ; lv_alarm → « Nachtrag erfassen », « Machbarkeit prüfen ».
- Störungen : « Störung: Sperrpause entfällt » · « Störung: Panne am Fahrzeug » · « Störung: Sicherheitsrisiko » → « Gemeldet — die zuständigen Profile sehen es jetzt in ihrer Liste. »
- Regelschleife : « Vorschlag » · « Läuft — wird neu gemessen » · « Wirkt » · « Wirkt nicht — nächster Hebel » · « Lücke geschlossen » · « Kein Hebel ».
- Autonomie : « 1 Informieren · 2 Vorschlagen · 3 Nach Ja ausführen · 4 Selbst in Grenzen · 5 Lernt selbst (Noch nicht verfügbar) ».
- Curseur : « Vorwoche — Die vergangene Woche, nachgespielt. » · « Diese Woche » · « Nächste Woche — Vorschau: geplant und bestätigt — noch nichts ist fällig. »
- Lundi matin (K §16) : 05:40 Sipo malade (Ledermuseum) · 05:41 trois remplacements · 05:43 une carte EL · 05:44 tout se met à jour · 05:52 confirmation, retour au vert.

---

## D. PROPOSITION DE DESSIN (grammaire : lumière dorée = heure ; train = dossier ; lumière qui monte à la tour = signal ; éclair bleu = perturbation ; carte volante = décision envoyée à un profil ; main dorée = action que le jumeau fait seul ; gare qui pulse = goulot ; transparence = estimé ; pointillé = concept non programmé)

**Décor général** : une **ligne ferroviaire principale horizontale** = la Kette der Stunde, 7 **gares** (Beauftragt → Bilanz). Les **heures** sont des **lumières dorées** qui voyagent de gare en gare. Au-dessus, la **Tour du Regler** (château d'eau / tour de contrôle) avec un **cadran Soll** au sommet. Sous la ligne, **8 sous-stations / aiguillages** = les Bedingungen, reliés à la voie par des **barrières** (feux de passage à niveau).

| Élément | Représentation | Interaction animée |
|---|---|---|
| Soll général | Cadran doré au sommet de la tour, aiguille = part (ex. 95 %), étiquette d'origine (« von der Leitung » / « Startwert ») | La Leitung tourne le cadran → des **rubans de lumière descendent** de la tour vers chaque gare (Soll du Glied, en %) puis vers les maisons-profils (budget en h) et vers les sous-stations (0 h bloquée admise) |
| Soll par Glied (6 rangs) | Sur chaque gare, un **panneau à 6 fentes** ; la fente allumée = le rang qui gagne (Leitung / Vertrag / Fristen / Gesamt / Historie / Start). Rangs 2-4 actifs seulement sous Q1 → fentes 2-4 en trait plein si clé AN | Plafonnement : petite chaîne entre panneaux voisins (« gedeckelt ») ; Historie : petit graphe 12 semaines derrière le panneau ; flèche « resserrer » (+2 pts) / tampon « nie erreicht » |
| Ist par Glied | **Quai éclairé** : nombre de lumières arrivées (h). États : plein = gemessen ; lumières **grises** sur le quai = « offen / noch nicht erfasst » ; quai **gris éteint** = « nicht gemessen » ; Glied 6-7 avec petit cadenas « nur Status / nur Mengen » | Chaque lumière qui n'atteint pas la gare suivante **tombe dans un fossé** sous la voie = Verlust (chiffre rouge au fossé). Σ des fossés = Lücke |
| Σ / Abweichung | Un **bassin rouge** sous la ligne qui recueille les fossés = « Lücke der Woche » ; au-dessus de chaque gare un **feu tricolore** (vert ≥ Soll, orange ≤ 5 pts, rouge) + petite flèche tendance | **La lumière monte à la tour** (signal) depuis chaque feu orange/rouge ; tendance ↗ ↘ ; prévision semaine prochaine en **transparence** |
| Engpass | La gare au plus grand écart au Soll **pulse** (halo rouge battant) + bandeau « „Bestätigt“ bremst die Kette am stärksten » | Les cartes de TOUS les profils qui débloquent ce Glied se placent devant (petite flèche de tri) |
| Bedingungen (8) | Sous-stations avec un **feu de barrière** : rouge « blockiert n h », orange « n Fälle », vert « in Ordnung », gris « nicht gemessen » (System gris sauf Q1 : `konto_fehlt`). Kraftstoff : panneau en unité « Fälle » | Une barrière rouge **retient des lumières dorées FUTURES** (28 jours devant, zone de voie à droite « Vorlauf 28 T ») ; une même lumière tenue par 2 barrières n'est comptée qu'une fois (double cadenas) |
| Störung | **Éclair bleu** qui frappe : une maison MA (Krankmeldung), une Schicht (Sperrpause), un véhicule (Panne), un document (Nachweis/TÜV qui expire), un chantier (Arbeitsunfall → éclair rouge direct à la GF) | Éclair → crée un **fait** (petit drapeau dans la file/tableau des départs) → `faktTrifft` trace un **fil bleu** jusqu'aux lumières des Schichten touchées → elles deviennent rouges et la barrière de la condition se ferme → si non traité, elles tombent au fossé du Glied 2/3/4 |
| Fait / file (Kompass, `zwilling_fakten`) | **Tableau des départs** (gare centrale) listant les faits, avec âge « seit 3 Tagen » | Echtzeit : une **onde** part du tableau vers tous les postes (≤ 2 min, 500 ms) |
| Ausnahmen | Sur le tableau des départs, top 6 lignes **classées par heures en jeu** ; chacune avec 2-3 **billets** (options) | Chaque billet porte un numéro de ligne du Katalog et des petites flèches vertes/rouges vers les gares qu'il aide/charge (QUER) |
| Optionen → Profil | **Carte volante** qui part du billet vers la **maison du profil** (Einsatzleitung, Verwaltung…) ; si titulaire absent → la carte dévie vers la maison de la Vertretung | Profil clique → **train** (dossier/Ablauf) part sur une voie secondaire ; le Plan change → train « Planänderung » distribue des cartes à Unterkunft, Material, Fahrgemeinschaft, Fuhrpark, Projektmanager |
| Regler (tour) | Dans la tour, un **pupitre** avec un écran d'état : Vorschlag → Läuft → Wirkt / Wirkt nicht → Lücke geschlossen | « Hebel starten » : la tour tend un **levier**, envoie une carte ; chaque relecture, un **rayon de mesure** redescend vers le goulot ; 3 mesures sans recul → le levier est barré, le suivant s'allume |
| Stellglieder / Hebel | Un **mur de leviers** au pied de la tour (1535 lignes rangées par module), chaque levier avec sa **pastille d'autonomie** 1-4 (5 en pointillé) | Niveau 1-3 → carte volante ; niveau 4 / Netz Auto / autopilot → **main dorée** qui actionne seule le levier (avec petit drapeau « Einspruch ») ; si la ligne n'est pas niveau 4 → la main se retire et une carte « wartet auf Ja » part |
| Vorsteuerung | **Signal avancé** (sémaphore jaune) placé AVANT chaque gare/sous-station : préavis `frist_droht` (aujourd'hui/demain), Ersatz-Optionen prêtes, autopilots | Un éclair bleu (Krankmeldung) fait **lever le sémaphore** et sortir de la remise 3 **trains de remplacement** (options classées) AVANT que la lumière tombe au fossé ; la « prévision immédiate » et l'« optimisation » en pointillé |
| Beobachter | **Lumières transparentes** (fantômes dorés) sur les quais 4, 5 et 7 + petite **longue-vue** posée sur la tour qui regarde vers la droite de la ligne ; fourchette = halo plus large | Les fantômes deviennent pleins dès que la mesure arrive ; jamais versés dans le bassin Lücke ni dans le pulse du goulot (petit filtre « nicht gezählt ») ; texte « Schätzung: üblicher Übergang der letzten 4 Wochen, 92 % » |
| Totzeit | **Horloges de quai** entre gares 3→4 (24 h), 4→5 (72 h) et sur le guichet LN (48 h) ; aiguille = médiane, zone grise = attente la plus vieille | Si dépassée → horloge rouge + un **fil** relie l'horloge à la longue-vue (« la boucle s'appuie sur l'observateur ») |
| Frische | Chaque chiffre porte une **petite étiquette horaire** ; > 24 h (ou 30 min pour un profil) l'étiquette **jaunit/se fane** (« veraltet ») ; source muette = haut-parleur barré | Rafraîchissement = petit éclat sur l'étiquette |
| Fristen | **Horloges réglables** suspendues : à chaque gare (plan_bestaetigt, ln_3t…), sur les leviers, sur les sous-stations (Vorlauf 28 T, abfahrt 72 h) ; molette avec 3 crans de portée (firma / projekt / profil) | Tourner une molette → **rejeu fantôme** des 4 dernières semaines sur la ligne (« 3 von 20 zu spät ») avant validation ; la molette « Fristen » nourrit le panneau Soll rang 3 |
| 4 Kacheln | **4 grands panneaux** au-dessus de l'entrée de la gare centrale : Lücke · Engpass · Bedingungen · Ausnahmen ; 5e panneau « heute selbst erledigt » en **pointillé** | Chaque panneau relié par un fil fin à sa source (bassin, gare pulsante, sous-stations, tableau des départs) |
| Curseur de temps | **Plaque tournante** à gauche : Vorwoche / Diese Woche / Nächste Woche | Tourner → la ligne entière se rejoue (nächste Woche en transparence : « noch nichts ist fällig ») |
| 4 vitesses | **4 voies parallèles superposées** (ou 4 anneaux concentriques autour de la tour) : Monat/Entreprise (voie lente, grosses lumières), Woche/Projekt, Tag/Profil, Stunde/Schicht (voie rapide, petites lumières) | Le Soll **descend d'une voie à l'autre** (cascade `sollKaskade`) ; chaque voie a son horloge Totzeit (semaines / 7-14 j / 1-3 j / minutes — valeurs en pointillé) |
| 5e boucle lente | **Boucle de retour lente** (voie de garage circulaire) qui part du bassin/de la Bilanz et revient au cadran Soll une fois par mois | Elle compare la prévision (`zwilling_prognose_woche`) au réel, ajuste un **facteur** (0,5-1,5) et pose une **carte « nouveau Soll proposé »** sur le pupitre de la Leitung (niveau 2) ; « niveau 5 ajuste seul » en pointillé |
| Bilanz → retour | De la gare 7, une voie de retour vers la gare 1 : « hält » (vert) / « Nachtrag nötig » (rouge) + plafond h/semaine | Le plafond s'affiche sur la voie Geplant des semaines suivantes |
| Simulation | **Calque fantôme** (mode « Und wenn? ») sur toute la ligne : colonne « heute » / « simuliert » | Übung : calque hachuré « lässt sich nie übernehmen » ; simulateur unique sur copie de la minute = pointillé |
| Canal d'alarme | **Ligne rouge directe** (pneumatique) du chantier à la maison GF, qui court-circuite la tour | Éclair Arbeitsunfall / Sicherheitsrisiko → cloche |

**À marquer en POINTILLÉ (concept, non programmé)** : addition exacte de tous les écarts en heures entre niveaux ; effets croisés calculés pour toutes les actions (seules QUER + querwirkung mesurée existent) ; prévision immédiate « ce qui passe au rouge aujourd'hui » ; optimisation (meilleur combiné remplaçant/trajet/lit/véhicule) ; recommandation classée en heures débloquées sur toute la chaîne ; mesure de l'effet réel de chaque geste (hors Regelschleife locale) ; simulateur unique + une seule main qui exécute le simulé ; table de distribution unique ; autonomie niveau 5 ; Totzeit par vitesse ; protection automatique de la ressource rare (Sakra) ; 4e/5e tuile « heute selbst erledigt » ; Sperrpause détectée sans geste ; correction automatique du plan par la Bilanz.

**À marquer en TRANSPARENCE (estimé)** : Glied 1 issu de la part hebdo du LV ; Glieder 4-6 « Schätzung » ; Beobachter Q6 (4, 5) ; enveloppe LV au Glied 7 ; prévision/tendance de l'Ampel ; Nächste Woche ; forfait 8 h des faits sans Schicht (hors clé wahrheit) ; prévisions Vorausblick.
