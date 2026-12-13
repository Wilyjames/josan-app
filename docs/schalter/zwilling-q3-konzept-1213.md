# zwilling:q3_konzept_1213

**Clé** : `read_from["zwilling:q3_konzept_1213"] = "an"` (AUS par défaut). Z1, Q3 (13.12.2026) — le reste du concept,
chapitres 7 et 8 (organes, raccordements, grands groupes), trouvé par le contre-audit Q3
(`docs/z1-rapports/q3-contre-audit-1213.md`). Clé **client** tant qu'aucune ligne ci-dessous ne dit le contraire.

**AUS** (absente, « aus », mal écrite) : les écrans d'hier, au caractère près.

**AN** — une ligne par correction :
- **Onglet actif du Planungs-Assistent lisible en sombre** (défaut vu en Q3) : `.seg button.on` pose le fond bleu nuit et un
  texte blanc, mais `[data-theme="dark"] .chip-pick.on` (pensé pour les pastilles dorées) reprenait le texte #1A1206 :
  contraste 1,03:1, mesuré dans la scène à 2560 / 1920 / 1440 / 390. AN : texte blanc dans ce seul panneau, 12,64:1.
  Fichiers : `src/modules/zwillingRegler/q3/` (`schalter.js`, `stil.js`) ; une ligne existante de
  `einsatzsteuerung/components/AssistentPanel.jsx` (+ l'import sur la ligne d'imports r36).

- **G5 (ch. 8, Kinaxis) — le plan envoyé tire les autres modules ensemble** : après un envoi RÉUSSI de « Plan an alle
  senden », la carte « Mit dem Plan mitgezogen » relit ENSEMBLE, pour les chantiers de la semaine envoyée, ce que
  Unterkunft (Betten fehlen), Material (nicht bereit), Fahrgemeinschaft (Fahrten neu ordnen) et Projekte (LV-Rahmen im
  Alarm) en déduisent déjà depuis le plan (monde mesuré de la bande, même juge `ortsLage` que le Planungsassistent).
  Source sans réponse : « nicht gemessen », jamais 0. Fuhrpark : aucune source liée au plan dans l'app → « nicht gemessen ».
  Aucun nom de personne gardé (semaine + chantiers). Fichiers : `q3/mitziehen.js`, `q3/mitgezogenStand.js`,
  `q3/Mitgezogen.jsx` ; deux lignes existantes de `einsatzsteuerung/components/PlanSendenKnopf.jsx` (un `.then` placé
  AVANT celui de `planGesendetMelden`, dont la ligne reste à l'identique) + l'import.

- **A1 (ch. 7) — le Planungsassistent reçoit le Soll de couverture de la boucle** : dans l'onglet « Vorschlag », sous
  « Lücke in Stunden », la carte « Abdeckung gegen das Soll » met la semaine, brouillon compris, en face du Soll du maillon 2
  « Geplant » lu dans la boucle (`zwilling_soll_lesen`, lecture seule, une fois par séance) : Soll de la Leitung
  (`glied:2`, en part) sinon Startwert du concept (100 %), dans l'ordre de `sollAbleiten` ; l'origine est écrite, une
  lecture tombée aussi (« Soll der Leitung gerade nicht lesbar »). Mesure = celle de la chaîne : maillon 1 = Schichten du
  plan avec nom + postes encore ouverts de la semaine entière ; maillon 2 = Schichten qui comptent (`geplanteSchicht`) +
  postes que le brouillon pourvoit ; heures du plan (`stundenSumme`, pause non déduite). Un poste sans heures → « nicht
  gemessen », jamais 0. Rien n'est écrit : le Soll se règle dans le Leitstand. Fichiers : `q3/abdeckung.js`,
  `q3/AbdeckungSoll.jsx` ; une ligne existante de `einsatzsteuerung/components/PlanungsPanel.jsx` (+ l'import sur la ligne
  d'imports r36). Rôles : la lecture passe par la garde serveur existante (`zwilling_soll_garde`, tout compte bureau) ;
  clé de la chaîne éteinte → 55000 → Startwert, dit.

- **R3 (ch. 7) — Unterkunft et Fahrgemeinschaft connaissent le plan proposé avant qu'il soit écrit** : quand le
  Planungsassistent a rangé son brouillon de la semaine (le même classement `vorschlaegeNachWirkung` que l'onglet
  « Vorschlag » ; calculé ici si la clé raccord_36 est éteinte), il en dépose en mémoire un résumé PAR CHANTIER, sans nom :
  personnes posées, long trajet (un lit, et si l'Unterkunft du lieu manque déjà), pas de lit, non mesuré ; état de la
  Fahrgemeinschaft du lieu. Unterkunft et Fahrgemeinschaft montrent en tête la carte « Im Vorschlag des
  Planungsassistenten » (« noch nicht im Plan »). Rien n'est écrit, rien ne part au serveur ; même brouillon = pas de
  redépôt. Fichiers : `q3/entwurf.js`, `q3/entwurfStand.js`, `q3/ImVorschlag.jsx` ; une ligne existante de
  `PlanungsPanel.jsx` (le hook après le classement r36), de `unterkunft/components/UnterkunftBereich.jsx` et de
  `fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` (+ l'import sur une ligne d'imports existante chacun).

- **A8 (ch. 7) — les propositions suivent le plan** : un changement de plan prévenait les profils (Planänderung) sans
  rien faire relire. Après un envoi RÉUSSI de « Plan an alle senden », les lectures dont dépendent les propositions sont
  invalidées par leur racine ciblée — `["fahrgemeinschaft","vorschlaege"]` (Fahrgemeinschaft recalcule à l'ouverture ;
  la recomposition de F5b, lecture pure, suit ces données), `["unterkunft","entscheidung-roh"]`, `["material"]`,
  `["kraftstoff","leitstand"]`, `["fuhrpark","uebersicht"]` (147/169) — et la carte « Mit dem Plan mitgezogen » écrit « Vorschläge neu gelesen: … ». Aucune
  écriture, aucun recalcul serveur. Fuhrpark : aucune proposition liée au plan dans l'app, rien à relire (dit dans G5).
  Fichiers : `q3/nachziehen.js` ; `q3/mitgezogenStand.js` (appel dans `sendungMelden`, déjà posé à l'envoi par G5) ;
  `q3/Mitgezogen.jsx`. Aucun hôte de plus.

- **O2 (ch. 7) — la prévision donne l'Ist des semaines à venir : Machbarkeit et Wochenprognose Kraftstoff** : sous le
  Vorausblick de la Lage, la carte « Machbarkeit und Kraftstoff » pour les semaines du plan à venir (au plus 4) :
  Machbarkeit par KW = le juge de « Diese Woche prüfen » (`wochePruefen` → `machbarkeit`), postes ouverts et lacunes,
  rien d'écrit ; Kraftstoff par KW = la Wochenprognose du Kraftstoff-Manager (`wochenPrognose`, prix des Stammdaten,
  mêmes lectures : distances, parc, logements, Weg-Toleranz), sans résolution des liens de carte (« geschätzt », dit).
  Source muette → « nicht gemessen ». AUS : la fabrique du Vorausblick d'hier, rien chargé. Fichiers : `q3/vorausO2.js`,
  `q3/vorausO2Laden.js`, `q3/VorausO2.jsx` ; `etape6/components/Vorausblick.jsx` (import, une ligne dans le calcul, la
  fabrique enveloppée, la carte après la carte d'hier — premium compris).

- **Lignes 147 / 169 (ch. 7 raccordement 3, ch. 8 Kinaxis) — le plan changé fait relire le Fuhrpark** : G5 disait
  « Fuhrpark : nicht gemessen ». Le lien existe : la case « Auto » du Wochenplan est un besoin de véhicule
  (`fuhrpark/planBedarf.js`). AN : à l'envoi, les besoins « Auto » de la semaine envoyée sont gardés en mémoire
  (Mitarbeiter-ID, jour, chantier, places — aucun nom) ; l'envoi invalide aussi `["fuhrpark","uebersicht"]` (A8) ; la carte
  « Mit dem Plan mitgezogen » relit les affectations (même lecture, même clé de cache que le module) et dit, par chantier
  envoyé, combien d'Auto-Tage n'ont pas de véhicule fahrbereit (règles de `fahrzeugBedarf` : véhicule affecté ce jour-là,
  roulant, TÜV, places ; permis non lu ici, dit). Fuhrpark illisible → « nicht gemessen ». Fichiers : `q3/fuhrparkMit.js` ;
  `q3/mitgezogenStand.js`, `q3/nachziehen.js`, `q3/Mitgezogen.jsx`. Aucun hôte de plus.

- **Ligne 167 (ch. 8 Celonis) — une Schicht relie personne, chantier, position du LV, LN et heures** : la position du LV
  n'était reliée que par les alarmes LV. AN : dans le drill-down de la « Kette der Stunde » (Leitstand, glied → projet), sous
  les profils, la carte « Schichten und LV-Position » liste les Schichten du chantier jusqu'à aujourd'hui (personne, fonction,
  heures, LN) avec leur projet, leur Los, la lettre du LN et la position du LV. Aucune règle neuve : `gehoertZuProjekt`
  (Projekt-Nr, A-Nr, Baustelle rattachée), `losFuerLn`, la surcharge `lnwBuchstabe` de la Schicht sinon `rollenCodeFuer`
  sur le Kunde réglé (`kundeEntscheidung` : jamais la proposition incertaine), `ABRUF_TABELLE` (décision 102 ; K seulement
  sous `projekte:ln_stand_massgeblich_1211`), puis présence dans le LV du Los. Sinon le motif, en allemand (« Kunde ohne
  LN-Vorlage », « Position nicht im LV des Loses » …) ; projets non lus → « nicht gemessen ». Lecture, une fois par séance :
  `state:projekte` et, des Stammdaten, `kundenStammdaten` seul. Rien d'écrit, aucune donnée de paie. Fichiers :
  `q3/schichtLv.js`, `q3/SchichtLv.jsx` ; `conceptReste/KetteReste.jsx` (l'import et une ligne). Scène :
  `zwillingRegler/__tests__/browser/concept-reste.html?t=kette&q3=1` (`&lv=0` : projets non lus).

- **Ligne 138 / O6 (ch. 7, organe mémoire) — la Bilanz compte des heures mesurées, plus seulement des cas** : « Gerettete
  Stunden » (r36, `zwilling:raccord_36_1213`) disait « nicht messbar — n Fälle » dès qu'un fait fermé ne portait pas ses
  heures. AN : chaque cas « angenommen und erledigt » est mesuré par la règle unique du jumeau (`stundenFuerFakt`,
  conceptReste/effekt.js — celle du drill-down et du tri par effet) : les heures du fait, sinon les heures planifiées des
  Schichten qu'il nomme (sid, betroffen, personne, chantier + jour) ; sans Schicht trouvée, le cas reste « nicht messbar »,
  jamais un zéro, jamais estimé. Une ligne dit l'origine (« Gemessen: x Std. aus n Fällen selbst · y Std. aus den
  Schichten des Plans · k ohne Schicht im Plan »). Plan lu une fois par séance par `conceptPlanLesen` (même lecture que le
  reste du concept, −2 à +4 semaines) ; non lu → la Bilanz d'hier, et c'est dit. Fichiers : `q3/bilanzPlan.js`,
  `q3/BilanzPlan.jsx` ; `r36/BilanzStunden.jsx` (import, crochet, calcul, ligne) ; `premium/R36Premium.jsx`
  (`GerettetPremium` accepte `zusatz`, absent = hier). Scène : `raccord36.html?v=lage&q3=1` (`&prem=1`, `&plan=0`).

- **Lignes 135 et O3 (ch. 7, organe « propositions classées pour le régulateur ») — une seule liste, rangée par effet** :
  N4 rangeait les Vorschläge Material par effet dans le module Material (`material/vorschlagEffekt.js`, fusionné ici le
  13.12, 704e3ca947) ; le Planungsassistent ne rangeait que le personnel. AN : dans l'onglet « Vorschlag », après la carte
  A1, « Alle Vorschläge nach Wirkung » met dans UNE liste les lignes du brouillon (candidat proposé ou poste vide, heures de
  la Schicht, `stundenSumme`), les Vorschläge Material (mesure de N4 telle quelle : Schichten planifiées des 14 jours au
  chantier) et les Fahrgemeinschaften encore proposées dans les 14 jours (Schichten planifiées du chantier ce jour-là),
  rangées par `nachEffektSortieren` (le tri du jumeau). Une source non lue = « nicht gelesen », jamais zéro ; plan non lu =
  heures inconnues, rangées après. Lectures : `conceptPlanLesen`, `["material","inventar"]`,
  `["fahrgemeinschaft","vorschlaege"]` (les clés des modules, relues par A8 à l'envoi). **Netz** (suite, décision Z1 14:43) : la
  migration `20261213730600_q3_netz_wirkung.sql` pose `zwilling_q3_netz_wirkung()` — LECTURE SEULE, mêmes droits que
  `tagesbericht_netz_vorschlaege_lesen()` (qu'elle appelle), clé Q3 lue au serveur (`zwilling_q3_konzept_an`) : pour chaque
  proposition visible, la Schicht que nomme la Glocke de son Anlass (`notifications.ref_tabelle` = `schichten` ou
  `zuweisungen`, ou l'objet = id de Schicht), ses heures von → bis (minuit compris), sa Baustelle et son jour ; horaire
  absent = heures inconnues ; Schicht stornée ignorée ; autre objet = « Anlass ohne Schicht — nicht messbar ». Aucun nom,
  aucun texte de Glocke. La carte lit cette fonction comme 4ᵉ source (« Netz ») ; refus, droit absent ou fonction absente =
  « nicht gelesen ». Inverse : `supabase/rollback/20261213730600_q3_netz_wirkung_inverse.sql` (les deux fonctions tombent,
  rien d'effacé). Banc : `q3-netz-wirkung-pglite.test.js` ; liste de `vertretung-pglite`. **Notation** reste une limite
  nommée : une proposition y décide d'une Stellungnahme, sans Schicht (non touchée, décision Z1).
  Une seule clé : le tri par effet DANS le module Material (N4, `material/vorschlagEffekt.js`, « Betrifft n Schichten ·
  h Std. ») suit lui aussi `zwilling:q3_konzept_1213` (`MATERIAL_KLASSEMENT_SCHALTER`) ; `zwilling:material_klassement_1213`
  n'allume plus rien et sort de la pose 2. Fichiers : `q3/alleVorschlaege.js`, `q3/AlleVorschlaege.jsx` ;
  `einsatzsteuerung/components/PlanungsPanel.jsx` (l'import accolé à celui d'A1, la carte après A1). Scène :
  `raccord36.html?v=vorschlag&q3=1` (`&quellen=0` : rien de lu).

**Bancs** : `src/modules/zwillingRegler/__tests__/q3-konzept-1213.test.jsx`. Scènes : `zwillingRegler/__tests__/browser/raccord36.html?v=assistent&q3=1`, `raccord36.html?v=vorschlag&q3=1` (`&soll=start` : lecture tombée), `zwillingRegler/__tests__/browser/q3.html?v=mitgezogen|imvorschlag` (`&dark=1`, `&an=0`).
Scène O2 : `zwillingRegler/etape6/__tests__/browser/vorausblick.html?s=o2`.
Captures : `docs/z1-rapports/captures-q3k-1213/`.

**Retour** : retirer la clé de `read_from`.
