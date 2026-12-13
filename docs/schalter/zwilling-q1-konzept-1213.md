# zwilling:q1_konzept_1213

**Clé** : `read_from["zwilling:q1_konzept_1213"] = "an"` (AUS par défaut). Z1, HF2, contre-audit Q1 du concept 1213
(rapport `docs/z1-rapports/q1-contre-audit-1213.md`, lignes #33, #42, #47, #57 — les quatre MANQUE).
Lue avec `schalterAn` comme les autres clés `zwilling:*` (`src/modules/zwillingRegler/q1Konzept/q1Konzept.js`).
Le Leitstand complet (`zwilling:leitstand_voll_1213`) doit être allumé pour que l'écran montre quelque chose.

**AN** :
- **#47 · Le goulot commande** (ch. 3) : chaque règle de la file porte le maillon qu'elle débloque (`REGEL_GLIED`) ; les
  « Ausnahmen » du Leitstand et les trois actions du jour de chaque profil (« Mein Regelkreis ») qui débloquent le maillon
  goulot de la semaine passent devant ; ensuite l'ordre d'hier (heures, cas, file), inchangé.
- **#42 · La condition « System »** (ch. 3) : une Schicht planifiée d'une personne qui n'a pas de compte actif dans l'app
  (lecture `push_erreichbarkeit`, Leitung seulement, déjà existante) devient le fait « konto_fehlt » sur cette Schicht
  (sid seul, aucun nom) ; la condition System est mesurée en heures bloquées (profil Administrator), l'Ausnahme propose
  « Konto anlegen » (écran des comptes) et « Ersatz einplanen ».
- **#57 · Rang 3 du Soll : les échéances** (ch. 4) : pour les maillons 3 (Bestätigt : X jours avant la Schicht, Frist
  « plan_bestaetigt »), 4 (Durchgeführt : le jour même) et 5 (Nachgewiesen : X jours ouvrés après la semaine, Frist
  « ln_3t »), le Soll = la part des heures planifiées dont l'échéance est passée aujourd'hui (source « fristen », rang 3) ;
  la Leitung (rang 1) et le contrat (rang 2) priment. Les Fristen réglées (`zwilling:fristen_wirken_1213`) agissent.
  **Reste nommé** : le maillon 6 (Freigegeben) n'a pas d'échéance lisible hors de la paie (date du Monatsabschluss) ; il
  garde sa source d'hier.
- **#33 · Le bilan referme la boucle** (ch. 3) : bloc « Bilanz schließt den Kreis » au Leitstand (vue d'hier et les deux
  vues premium) — par projet avec enveloppe (Soll du maillon 1) et Zeitraum, les heures du LV appelées projetées sur la
  part écoulée du Zeitraum : « Hält » ou « Nachtrag nötig », et le plafond d'heures par semaine jusqu'à la fin. Quantités
  seules, jamais un prix.

**Chantier ① « Soll descendu »** (PARTIEL #5, #25, #55, #56, #58, Mission 195) :
- **Rang 4 descendu** : le Soll général G se répartit sur les maillons 2-7 (perte permise 1 − G comme celle des valeurs de
  départ ; 95 % → 97 % confirmées), au lieu d'être copié sur les maillons ≥ 5.
- **Rang 2, le contrat** : le Versandtermin du LN de chaque projet actif (`ln_mail_einstellungen`) fixe le Soll du maillon 5.
- **Tous les appelants** (Leitstand, modèle premium, Mein Regelkreis, Regler, Regler premium) reçoivent les rangs 2 et 3.
- **Objectif du profil** : la perte permise de ses maillons en heures (« Erlaubter Verlust aus dem Gesamtziel ») ; les
  conditions : 0 h bloquée ; le Teamleiter : ses faits portant une Schicht remontent en heures.

**Chantier ② « Fristen »** (PARTIEL #65, #66, #68, #70) — les Fristen réglées n'agissent que si `zwilling:fristen_wirken_1213` est
allumée aussi :
- **Avance d'alerte des documents** : « Vorwarnung · fuhrpark » (TÜV, et l'horizon des Schichten regardées pour le Führerschein),
  « Vorwarnung · nachweis » (Vorschau des Nachweise, avant le réglage des Stammdaten). La validité d'un document ne se règle pas.
  Le texte de la règle « TÜV eines Fahrzeugs läuft ab » dit l'avance qui agit, lue au même endroit que la règle
  (`fuhrparkHorizontTage()`) ; clé AUS ou aucune Frist : « in den nächsten 30 Tagen », le texte d'hier à l'octet.
- **Erinnerung** : « nachtrag » (Nachtrag sans décision à relancer ; le réglage du projet passe devant). **Veraltet nach** :
  « messung » (âge au-delà duquel une mesure du Zwilling est « veraltet »).
- **Avant « Speichern »** (onglets Fristen, d'hier et premium) : Schritt → rejeu serveur des 4 dernières semaines ; Ziel
  « plan_bestaetigt » / « ln_3t » → le Soll du maillon aujourd'hui, actuel contre proposé ; autres sortes : la phrase dit
  qu'il n'y a pas encore de rejeu.

**Chantier ② suite** : **#67** les lecteurs passent profil et projet (la plus précise l'emporte : profil, projet, firma) ;
**#47, décision Z1** : le goulot est le maillon le plus loin sous son Soll (jamais un maillon à Soll 0 %), et chaque Soll est
plafonné par celui du maillon précédent (chaîne cumulative).

**Lectures** (clé AN seulement) : `push_erreichbarkeit` (déjà autorisée par `plan.select`) ; `ln_mail_einstellungen` (projet, actif,
Zeitplan — lecture RLS existante `ln_mail_leser`, seulement si `ln:mail_ms_1203` est allumée). Aucune écriture, aucune
migration, aucune donnée de paie ni de santé.

**AUS** : rien n'est lu, rien n'est rendu ; chaque fonction rend exactement ce qu'elle rendait (paramètres neufs ignorés),
la condition System reste « nicht gemessen » (banc `q1-konzept-1213.test.jsx` ①, ⑥).

**Bancs** : `src/modules/zwillingRegler/__tests__/q1-konzept-1213.test.jsx`, `q1-soll-1213.test.jsx`, `q1-fristen-1213.test.jsx` (UTC et Europe/Berlin) ; les bancs
`q1-kapitel-*-1213` restent les témoins de l'écart clé éteinte.

**Retour** : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes.

**Chantier ③ « Actionneurs »** — #17 : chaque option d'une exception porte `katalog`, la ligne du catalogue du geste
(`q1Konzept/aktoren.js`, table `OPTION_ZEILE` ; « Jetzt lösen » = la ligne de la règle ; un geste sans ligne propre : `null`).
Les quatre leviers du ch. 11 qui nommaient un avis (« meldung ») nomment le geste du même profil (`HEBEL_GESTE`). Clé AUS :
options et leviers d'hier, sans champ neuf. Banc : `q1-aktoren-1213.test.js` ①.
#22 : chaque objectif a ses leviers (`zielHebel`, table `ZIEL_HEBEL`) ; la vue « Meine Ziele » (et sa version premium) les nomme
(« Hebel: … », ou « Kein Hebel im Katalog — dieses Ziel wird nicht geregelt. ») ; « Frist einstellen » refuse un Soll
(sorte « Ziel ») sur un objectif sans levier ou inconnu (`zielOhneHebelGrund`). Clé AUS : aucune ligne neuve, aucun refus neuf.
Banc : `q1-aktoren-1213.test.js` ② ; captures `captures-q1/hebel-*`.
#48 : chaque action et décision du catalogue porte son effet sur les maillons (`q1Konzept/wirkung.js` sur l'extrait engendré
`q1Konzept/katalogAuszug.js` ; régénérer : `node scripts/zwilling/katalog-wirkung.mjs`). Les options d'une exception, après
« Jetzt lösen », sont classées par leur effet sur la boucle générale (`sollLuecke` : l'écart mesuré au Soll de chaque maillon,
goulot double ; sans écart mesuré : 1 par maillon) ; le Leitstand (et sa version premium) dit l'effet de chaque option. Clé AUS :
aucune option ne porte d'effet, l'ordre d'hier. Banc : `q1-aktoren-1213.test.js` ③ ; captures `captures-q1/wirkung-*`.
#3 : « Regelkreis schließt die Lücke » (Leitstand, vue d'hier, premium et ultra) : l'écart mesuré du goulot, le levier qui l'aide
le plus, « Hebel starten » (ouvre la vue — rien ne s'exécute seul), puis à chaque lecture : Wirkt / Wirkt nicht → levier suivant /
Lücke geschlossen / Kein Hebel. Mémoire du levier lancé sur ce poste (`localStorage` « zwilling:q1_regelschleife » ; illisible :
la boucle repart de la mesure). Clé AUS : le bloc n'est pas monté. Banc : `q1-aktoren-1213.test.js` ④ ; captures `schleife-*`.
#10 : chaque maillon agit — sans option d'exception qui aide le goulot, la boucle propose le levier du ch. 11 du profil qui tient
le maillon (`gliedHebel`, vue du maillon `GLIED_VIEW`). Banc : `q1-aktoren-1213.test.js` ⑤ ; capture `schleife-glied-*`.

### #9 — cloches routées par leur ligne (HF2, Z1 15:22) et restes nommés
Sous la clé, `glockeZeileQ1` (`q1Konzept/glockeAnker.js`, `Q1_GLOCKE_ANKER`) rattache **37** types de cloche réellement envoyés
à **22** lignes « Glocke » du catalogue ; la migration additive `20261213740100_zwilling_q1_glocke_anker` pose les mêmes 37
rattachements (`insert … on conflict do nothing`, aucune ligne `eig = true` touchée, inverse sans effacement). Le serveur
(`zwilling_glocke_ziele`) rend alors leurs destinataires selon la règle de `zwilling_verteilung` (profils + Vertretung du jour).
Clé AUS : `glockeZeile` d'hier, aucun client ne nomme ces lignes. Règle de tri : routé seulement si le texte de la cloche
correspond sans ambiguïté à une ligne et que ses destinataires sont des profils de l'app ; sinon l'adresse d'hier reste.
Garde : `katalog-ueberall-1213-pglite` compte 140 rattachements + exactement ces 37 nommés (témoin : une 38e ⇒ rouge) ;
`q1-aktoren-1213` ⑥.

**Restes nommés (142 types, adresse d'hier gardée) :**

- **Texte ambigu : aucune ligne « Glocke » qui nomme cet événement sans ambiguïté** (80) :
  - `anschlag` — Neuer Aushang an MA ; keine Glocke-Zeile, nur die Aktion „Aushang veröffentlichen“ (Lesebestätigung fehlt = anschlag_erinnerung)
  - `antrag_entschieden` — MA erfährt die Entscheidung ; zwei Zeilen passen (antraege e160846c85 / abwesenheit 1dfa228635), Sender in beiden Modulen
  - `antrag_geloescht` — MA-Glocke der Anträge ; „gelöscht/zurückgezogen“ steht nicht im Label
  - `aufgabe_geloescht` — Nur Aktionszeile „Aufgabe löschen“ ; keine Empfangszeile
  - `aufgabe_geprueft` — Aktionszeile „Abschließen (geprüft)“ ; Empfänger = Besitzer-Abteilung
  - `aufgabe_organisation_ok` — Aktionszeile „Organisation akzeptieren“ ; Glocke informiert den Vorschlagenden
  - `aufgabe_organisation_zurueckgezogen` — Aktionszeile „Übernahme der Organisation zurücknehmen“
  - `aufgabe_pruefung_aufgehoben` — Aktionszeile „Prüfung aufheben“
  - `backup_erstellt` — Info an Chefin ; nur Diagnose-Zeile Backup (Aktion)
  - `backup_wiederhergestellt` — Info an Chefin nach Wiederherstellung ; Diagnose-Zeile Backup
  - `backup_wiederherstellung_abgebrochen` — Abbruch der Wiederherstellung ; Diagnose-Zeile Backup
  - `baustelle_geloescht` — MA: Baustelle aus dem Plan entfernt ; nächste MA-Glocke „storniert — bitte ansehen“
  - `buero_geprueft` — MA erfährt Validierung ; nur Aktionszeile „Büro-Stunden validieren“
  - `buero_monat_geoeffnet` — Aktionszeile „Büro-Monat schließen / wieder öffnen“
  - `buero_monat_geschlossen` — Aktionszeile „Büro-Monat schließen / wieder öffnen“
  - `buero_pruefung` — MA: Büro-Stunden korrigiert ; Aktionszeile Validierung
  - `checkin_korrigiert` — MA erfährt Korrektur ; nur Aktionszeile „Check-in korrigieren“
  - `dashboards_zurueckgesetzt` — Info Chefin ; Diagnose-Zeile nennt „Alle Dashboards zurücksetzen“ (Aktion)
  - `dokument_freigegeben` — EL/Lohn: Pflichtdokument geprüft ; Aktionszeile „Dokument prüfen ✓“ (MA-Glocke bb94197cfd zielt auf MA)
  - `dokument_geloescht` — Aktionszeile „Dokument löschen“
  - `dokument_wiederhergestellt` — Aktionszeile „Dokument wiederherstellen“
  - `dokumentation` — Dokumentation „Senden an …“ ; Glocke an gewählten Empfänger
  - `dokumentregister_vorschlag` — Vorgeschlagener Zeiger wartet auf Bestätigung ; Datencenter-Vorschlag bestätigen/verwerfen
  - `dokumentregister_zeiger` — Zuordnung zurückgenommen/geöffnet ; nächste Datencenter-Zeile
  - `dokumenttyp_wiederhergestellt` — Aktionszeile „Dokumenttyp wiederherstellen“
  - `dossier_entschieden` — Aktionszeile Dossier „Entscheiden“ ; Glocke informiert Profile
  - `ersatz_information` — Kette Abwesenheit/Ersatz Schritt 3 „Betroffene informieren“ ; Schrittzeile, keine Glocke
  - `funktionen_bestaetigt` — Aktionszeile „Vorschlag des Systems übernehmen“ (Funktionen)
  - `kosten_wiederhergestellt` — Aktionszeile „Kostenposition löschen / wiederherstellen“
  - `lehre_geschlossen` — Aktionszeile „Lehre mit Grund schließen“
  - `lehre_wiedergeoeffnet` — Aktionszeile „Lehre wieder öffnen“
  - `ln_akzeptanz_zurueck` — Aktionszeile „Entscheidung zurücknehmen“ ; MA wird informiert
  - `ln_akzeptiert` — Glocke ln „LN akzeptiert“, aber Zeile zielt aufs Büro (abrechenbar), hier Empfänger MA
  - `ln_eingereicht` — LN-Büro muss akzeptieren/ablehnen ; Entscheidungszeile „Akzeptieren“
  - `ln_entkoppelt` — Aktionszeile „Baustelle entfallen — entkoppeln“ ; MA informiert
  - `ln_korrigiert` — Korrigierter LN wartet auf Prüfung ; Entscheidungszeile „Akzeptieren“
  - `material_nicht_erhalten_zurueckgezogen` — Aktionszeile „Material nicht erhalten melden / zurückziehen“
  - `material_uebergabe_bestaetigt` — Gleiche Glocke-Familie, aber „bestätigt“ nicht im Label
  - `material_vorschlag_entschieden` — EL erfährt Entscheidung ; Aktionszeile Radar-Vorschlag annehmen/ablehnen
  - `mehrleistung_bestaetigt` — Aktionszeile „Mehrleistung bestätigen“ ; PM informiert
  - `mitteilung` — „Neue Mitteilung“ an MA ; nur Sende-Aktion (auch Erinnerungen der Bestätigung)
  - `nachtrag_entschieden` — PM: Nachtrag eingereicht → Kundenentscheid erfassen ; Entscheidungszeile
  - `nachweis_erzeugt` — MA: Stundenzettel bereit ; Aktionszeile „Nachweis erzeugen“
  - `protokolle_geloescht` — Info Chefin ; Diagnose-Zeile „Protokolle leeren“ (Aktion)
  - `psa_artikel_wiederhergestellt` — Aktionszeile PSA löschen/wiederherstellen
  - `psa_bestellung_wiederhergestellt` — Aktionszeile PSA löschen/wiederherstellen
  - `psa_lieferung_storniert` — Aktionszeile „Lieferung stornieren“
  - `qm_freigabe` — Aktionszeile QM-Freigabe ; Glocke informiert Profile
  - `rechnung_zugeordnet` — Aktionszeile „Rechnung zuordnen“
  - `schicht_entfernt` — MA: aus Schicht entfernt ; nächste MA-Plan-Glocke
  - `schicht_nicht_durchgefuehrt` — Gleiche Glocke, aber Label sagt „durchgeführt“
  - `schicht_uhrzeit_geaendert` — MA: Uhrzeit geändert ; MA-Plan-Glocke „Schicht geändert — ansehen“
  - `schulung_abgesagt` — Aktionszeile „Schulung anlegen / bearbeiten“
  - `schulung_angekuendigt` — Aktionszeile „Schulung anlegen / bearbeiten“
  - `schulung_wiederhergestellt` — Aktionszeile „Schulung löschen / wiederherstellen“
  - `schulung_zugewiesen` — Aktionszeile dispoteam „Schulung zuweisen“
  - `startpunkt_geaendert` — Aktionszeile MA „Startpunkt speichern (Änderung melden)“
  - `statistik_kosten_zurueck` — Aktionszeile „Eigene Kosten … wiederherstellen“
  - `statistik_nicht_zugeordnet` — Wirtschafts-Alarm, Art nicht im Label
  - `statistik_regeln` — Aktionszeile „Wirtschafts-Regeln … zurücksetzen“
  - `statistik_zeitraum_geaendert` — Aktionszeile „Leistungszeitraum übernehmen / ändern“
  - `statistik_zeitraum_zurueck` — Aktionszeile „Leistungszeitraum … zurücksetzen“
  - `statistik_zuordnungen_entschieden` — Aktionszeile Sammel-Entscheid Kosten-Zuordnung
  - `statistik_zuordnungen_zurueck` — Aktionszeile „Alle Zuordnungen zurücksetzen“
  - `stellungnahme_entschieden` — MA: Stellungnahme abgeschlossen ; Entscheidungszeile Schuldfrage
  - `tausch_kollege` — Antragsteller: Kollege sagt zu/ab ; MA-Antragsglocke, nicht im Label
  - `tausch_zurueckgezogen` — Aktionszeile „Tausch-Antrag zurückziehen“ ; Kollege informiert
  - `unterkunft_kuendigungsfrist` — Postfach-Zeile „Vertrag endet am …“, keine Glocke-Zeile
  - `unterkunft_vertrag_ablauf` — Postfach-Zeile „Vertrag endet am …“
  - `unterkunft_vertrag_beendet` — Aktionszeile „Vertrag beenden / stornieren / wieder öffnen“
  - `unterkunft_vertrag_storniert` — Aktionszeile „Vertrag … stornieren“
  - `unterkunft_vertrag_wieder_geoeffnet` — Aktionszeile „Vertrag … wieder öffnen“
  - `unterkunft_zahlung_faellig` — Postfach-Zeile „Zahlung offen/überfällig“
  - `unterkunft_zahlung_ueberfaellig` — Postfach-Zeile „Zahlung offen/überfällig“
  - `unterkunft_zuordnung_beendet` — Aktionszeile „Zuordnung beenden“
  - `unterkunft_zuordnung_geaendert` — Aktionszeile „Unterkunft einer Baustelle zuordnen“
  - `unterkunft_zuordnung_wieder_geoeffnet` — Aktionszeile „Zuordnung … wieder öffnen“
  - `werksreset` — Info Chefin ; Diagnose-Zeile „Werksreset ausführen?“ (Aktion)
  - `woerterbuch_entschieden` — Aktionszeile „Wort-Vorschlag annehmen / ablehnen“
  - `ziel_bewertet` — Aktionszeile Ziel abschließen/bewerten ; Abteilung informiert
- **Ligne qui va au profil Lohn** (1) :
  `antrag_entfallen`.
- **Cloche à la personne seule (ligne sans profil du bureau)** (19) :
  `antrag_wiederhergestellt`, `bestaetigung_zurueckgenommen`, `dokument_angefordert`, `fahrzeug_entzogen`, `fahrzeug_zugeordnet`, `material_ausgegeben`, `material_rueckgabe_abgelehnt`, `material_rueckgabe_akzeptiert`, `material_storno`, `material_verlust_ma_abgelehnt`, `material_verlust_ma_uebernommen`, `nicht_planbar`, `schicht_erfasst`, `tausch_umgesetzt`, `unterkunft_beendet`, `unterkunft_freigegeben`, `unterkunft_problem_erledigt`, `unterkunft_problem_status`, `unterkunft_zugewiesen`.
- **Paie, absences, santé, Kraftstoff (jamais routés)** (40) :
  `azk_einstellung`, `azk_korrektur`, `ist_nach_abrechnung`, `kraftstoff_anfrage_abgelehnt`, `kraftstoff_anfrage_angenommen`, `kraftstoff_anfrage_revision`, `kraftstoff_aufrechnung`, `kraftstoff_belegverlust`, `kraftstoff_bewegung_storno`, `kraftstoff_fehlendes_geld`, `kraftstoff_freigabe_korrigiert`, `kraftstoff_rueckzahlung_ausnahme`, `krank_aus_durchfuehrung`, `krank_aus_durchfuehrung_zurueck`, `krank_im_urlaub`, `lohn_abrechnung`, `lohn_freigabe`, `lohn_kondition`, `lohn_monat_geschlossen`, `lohn_monat_wieder_geoeffnet`, `lohn_regel`, `lohn_sonderfall`, `ma_ist_lohn_korrigiert`, `ma_zeit_abgerechnet`, `statistik_lohn_vorlaeufig`, `tankbeleg_differenz`, `tankbeleg_doppelt_verworfen`, `tankbeleg_geprueft`, `tankbeleg_korrektur`, `tankbeleg_wiederhergestellt`, `tankbeleg_zuordnung_freigegeben`, `unterkunft_kaution`, `urlaub_freigabe`, `urlaub_kuerzung`, `urlaub_storniert`, `urlaub_uebertrag_verfall_aufgehoben`, `vorschuss_abgezogen`, `vorschuss_genehmigt`, `zeitbefund_gemeldet`, `zeitbefund_nachtrag`.
- **Destinataires hors des profils du bureau (ligne « cockpit »)** (1) :
  `dispo_nachricht`.
- **Aucune ligne du catalogue** (1) :
  - `dokument_gesendet` — Dokument per App an Empfänger (lib/dokument/teilen) ; keine passende Katalogzeile

### #21 — pas d'objectif sans mesure fraîche, à toutes les portes (HF2)
Migration `20261213740200_zwilling_q1_soll_garde` : `zwilling_soll_setzen` (corps de 20261213060000) reçoit, sous la clé
(`zwilling_q1_konzept_an()`), la garde que seul le Leitstand avait : maillon sans semaine mesurée dans les 5 dernières, « gesamt »
sans chaîne mesurée, et toute `bedingung:*` (aucune mesure côté serveur) → refus 23514, rien écrit ; « zuruecksetzen » reste
permis. Clé AUS : le corps d'hier (hors du bloc, au caractère près). Inverse : le corps de 060000, n'efface rien.
L'onglet Ziele (`KettenZiele.jsx`) : sous la clé, un maillon non mesuré n'offre aucune saisie, la raison est dite
(« Kein Soll ohne Messung — es lässt sich festlegen, sobald eine Woche gemessen ist. ») ; « Wieder ableiten » reste.
Bancs : `q1-soll-garde-1213-pglite.test.js`, `q1-aktoren-1213.test.js` ⑦ ; captures `soll-ohne-messung-*`.

### Une condition, un chiffre — « Meine Ziele » et le Leitstand (HF2, Z1 13.12 16:22)
Sous `fix:stundenkette_wahrheit_1213` (la clé de HF1, 347e8eb0f3), les conditions de « Meine Ziele » (`ProfilZieleVoll.jsx`,
`profilBedingungen`) se mesurent sur la même source que le Leitstand : les Schichten à venir (`bedingungsEinsaetze`). Avant, le
profil comptait les jours échus de la semaine : son poids dans le Gesamtziel divergeait du Leitstand pour la même condition.
Clé éteinte : l'appel d'hier à l'identique. Banc `profil-leitstand-gleich-1213.test.js` ; l'égalité avec le Leitstand réel de HF1
(woche et monat) vérifiée sur z1/hotfix-kette-1213 + ce changement, UTC et Berlin. Captures `profil-gleich-*`
(clé AN : « Gewicht im Gesamtziel » apparaît pour la condition Unterkunft d'un jour à venir).
