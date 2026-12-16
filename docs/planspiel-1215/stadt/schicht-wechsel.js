// ============================================================
//  Planspiel 1215 · Stadt 3D — Schicht WECHSEL : die Wechselwirkungen ZWISCHEN den Vierteln.
//  Nur in der Ansicht « Abhängigkeiten » sichtbar (ZS.ebene(obj, "abh")). Jede Wechselwirkung ist ein Bogen,
//  ein Gleis oder ein Blitz zwischen zwei Vierteln (Kern, Kette, Netz) und ein anklickbares id ww.<n>.
//  Grammatik : goldenes Licht = Stunde · Zug = Vorgang · Licht zum Turm = Signal · blauer Blitz = Störung ·
//  fliegende Karte = Entscheidung an ein Profil · goldene Hand = der Zwilling handelt selbst (nur wo der Code es tut) ·
//  gestrichelt = im Konzept, noch nicht programmiert.
//  Eine Wechselwirkung, die eine andere Schicht schon verbindet (ihr bezug() nennt das Ziel), wird hier NICHT
//  noch einmal gezeichnet (Liste in ZS.WECHSEL, Spalte « bei »). Positionen nur über ZS.wo(id).
//  Quelle der Liste : docs/planspiel-1215/inventar/5-checkliste.md (I…), 6-assistenten.md. Kein Chiffre berechnet.
// ============================================================
(() => {
  const Z = window.ZS;
  const T = () => window.THREE;

  // Bildschirme (aus element-motor.json übernommen)
  const S = {
    kompass: ["Lage › Kompass", "/lage", "src/modules/zwillingRegler/leitstand/Leitstand.jsx", "jedes Büro-Profil"],
    leitstand: ["Lage › Leitstand", "/lage", "src/modules/zwillingRegler/leitstand/Leitstand.jsx", "Geschäftsführung, Administrator"],
    ablaeufe: ["Digitaler Zwilling › Entscheidungen & Abläufe", "/tagesberichte_team", "src/modules/tagesbericht/components/TagesberichteTeam.jsx → AblaufVerwaltung.jsx", "Leitung"],
    eskalation: ["Digitaler Zwilling › Eskalation & Verantwortung", "/tagesberichte_team", "src/modules/tagesbericht/components/EskalationVerantwortungKarte.jsx", "Leitung"],
    plan: ["Wochenplan", "/plan", "src/legacy/App.jsx (Wochenplan)", "Einsatzleitung, Leitung"],
    ketten: ["Lage › Ketten · Vorschläge", "/lage", "src/modules/ketten/components/ErneuerungVorschlaege.jsx", "Einsatzleitung, Verwaltung, Fuhrpark, Material"],
    ersatz: ["Wochenplan › Ersatz vorbereiten", "/plan", "src/modules/ketten/components/ErsatzKetteHost.jsx", "Einsatzleitung"],
    akte: ["Projekte › Akte", "/projekte", "src/modules/projekte/components/AkteAnsicht.jsx", "Projektmanager, Leitung"],
    regler: ["Zwilling-Steuerung › Ziele", "/zwilling_regler", "src/modules/zwillingRegler/etape7/ReglerSeite.jsx", "Geschäftsführung, Administrator"],
    mein: ["Mein digitaler Zwilling", "/mein_zwilling", "src/modules/tagesbericht/components/MeinZwilling.jsx", "jedes Büro-Profil"],
    kraftstoff: ["Kraftstoff › Belege", "/fuel", null, "Kraftstoff"],
    fuhrpark: ["Fuhrpark › Ereignisse", "/fzereignis", null, "Fuhrpark"],
    material: ["Material", "/material", null, "Materialwirtschaft"],
    unterkunft: ["Unterkunft", "/unterkunft", null, "Unterkunft"],
    verwaltung: ["Verwaltung › Dokumente & Scheine", "/dokumente", "src/modules/verwaltung/components/VerwaltungBereich.jsx", "Verwaltung"],
    datencenter: ["Datencenter", "/datencenter", null, "Verwaltung, Administrator"],
    qm: ["QM › Abweichungen", "/abweichungen", null, "Qualitätsmanagement"],
    ln: ["LN › Postfach", "/ln", null, "LN-Management"],
    assistent: ["Josan-Assistent", "/assistent", null, "jedes Profil"],
    lage: ["Lage", "/lage", null, "jedes Profil"],
    koord: ["Koordination", "/koord", null, "Teamleiter"],
    fg: ["Fahrgemeinschaft", "/fahrgemeinschaft", null, "Fahrgemeinschaft"],
    abw: ["Abwesenheiten", "/abwesenheiten", null, "Einsatzleitung, Geschäftsführung"],
  };

  // ---- die Wechselwirkungen (Inventar → Bild). von/nach : Liste von Alternativen ; « as~Wort » = Assistent, dessen Name das Wort trägt.
  // art : stunde | zug | signal | blitz | karte | hand | linie ; code : true = im Code, false = im Konzept (gestrichelt)
  const W = [
    { inv: "I060", name: "Kettenschritt → Kompass", von: ["kette.abwesenheit"], nach: [["zw.tuerme"]], art: "signal", code: true, was: "jeder wartende Kettenschritt wird ein Fakt der Entscheidungs-File (Regel kette_schritt_wartet)", ausl: "sobald ein Schritt auf „Ja“ wartet", datei: "src/modules/zwillingZustand/zustand.js", funktion: "faktAlsEintrag · Regel kette_schritt_wartet", s: "kompass" },
    { inv: "I073 · I050", name: "Ablauf ergänzt Kette · Abwesenheit", von: ["abl.abwesenheit_ersatz"], nach: [["kette.abwesenheit"]], art: "zug", code: true, was: "das Modell beschreibt, die Handlungskette führt aus (ergänzt)", ausl: "Krankmeldung, „Ersatz vorbereiten“", datei: "src/lib/ketten/repository.js", funktion: "KETTEN_DEFINITIONEN · abwesenheit ⟷ abwesenheit_ersatz", s: "ersatz" },
    { inv: "I073 · I052", name: "Ablauf ergänzt Kette · Neuer Auftrag", von: ["abl.neue_baustelle"], nach: [["kette.neuer_auftrag"]], art: "zug", code: true, was: "das Modell beschreibt, die Handlungskette führt aus (ergänzt)", ausl: "angenommener Auftrag, „Baustelle aus dem Auftrag anlegen“", datei: "src/lib/ketten/repository.js", funktion: "KETTEN_DEFINITIONEN · neuer_auftrag ⟷ neue_baustelle", s: "akte" },
    { inv: "I073 · I053", name: "Ablauf ergänzt Kette · Baustellenende", von: ["abl.baustellenende"], nach: [["kette.baustellenende"]], art: "zug", code: true, was: "das Modell beschreibt, die Handlungskette führt aus (ergänzt)", ausl: "Ende der Baustelle", datei: "src/lib/ketten/repository.js", funktion: "KETTEN_DEFINITIONEN · baustellenende", s: "akte" },
    { inv: "I073 · I054", name: "Ablauf ergänzt Kette · Aufnahme", von: ["abl.neueinstellung"], nach: [["kette.aufnahme"]], art: "zug", code: true, was: "das Modell beschreibt, die Handlungskette führt aus (ergänzt)", ausl: "Eintritt einer Person", datei: "src/lib/ketten/repository.js", funktion: "KETTEN_DEFINITIONEN · aufnahme ⟷ neueinstellung", s: "verwaltung" },
    { inv: "I073 · I055", name: "Ablauf ergänzt Kette · Audit-Probe", von: ["abl.audit_probe"], nach: [["kette.audit_probe"]], art: "zug", code: true, was: "das Modell beschreibt, die Handlungskette führt aus (ergänzt)", ausl: "Audit-Probe gezogen", datei: "src/lib/ketten/repository.js", funktion: "KETTEN_DEFINITIONEN · audit_probe", s: "akte" },
    { inv: "I073 · I056", name: "Ablauf ergänzt Kette · Nachweis", von: ["abl.nachweis_ablauf"], nach: [["kette.erneuerung_nachweis"]], art: "zug", code: true, was: "das Modell beschreibt, die Handlungskette führt aus (ergänzt)", ausl: "Nachweis läuft in 30 Tagen ab", datei: "src/lib/ketten/erneuerung.js", funktion: "erneuerung_nachweis ⟷ nachweis_ablauf", s: "ketten" },
    { inv: "I073 · I057", name: "Ablauf ergänzt Kette · TÜV", von: ["abl.fahrzeug"], nach: [["kette.erneuerung_tuev"]], art: "zug", code: true, was: "das Modell beschreibt, die Handlungskette führt aus (ergänzt)", ausl: "TÜV läuft in 30 Tagen ab", datei: "src/lib/ketten/erneuerung.js", funktion: "erneuerung_tuev ⟷ fahrzeug", s: "ketten" },
    { inv: "I073 · I058", name: "Ablauf ergänzt Kette · Führerschein", von: ["abl.fuehrerschein_kontrolle"], nach: [["kette.erneuerung_fuehrerschein"]], art: "zug", code: true, was: "das Modell beschreibt, die Handlungskette führt aus (ergänzt)", ausl: "Führerschein läuft in 30 Tagen ab", datei: "src/lib/ketten/erneuerung.js", funktion: "erneuerung_fuehrerschein ⟷ fuehrerschein_kontrolle", s: "ketten" },
    { inv: "I073 · I059", name: "Ablauf ergänzt Kette · Material", von: ["abl.material_qr", "abl.material_verlust"], nach: [["kette.erneuerung_material"]], art: "zug", code: true, was: "das Modell beschreibt, die Handlungskette führt aus (ergänzt)", ausl: "Materialrückgabe überfällig", datei: "src/lib/ketten/erneuerung.js", funktion: "erneuerung_material ⟷ material_qr / material_verlust", s: "ketten" },
    { inv: "I077", name: "Vorschläge des Netzes → Geschäftsführung", von: ["zw.tuerme"], nach: [["prof.chefin"]], art: "karte", code: true, was: "Vorschläge des Netzes (Stufe 1), die Geschäftsführung nimmt mit einem Klick an", ausl: "Takt des Netz-Motors alle 15 Min.", datei: "src/lib/zwilling/ablaufNetz.js", funktion: "Netz-Motor · Vorschläge (netz-vorschlaege)", s: "ablaeufe" },
    { inv: "I075 · I107", name: "Eskalation → Geschäftsführung", von: ["esk"], nach: [["prof.chefin"], ["prof.teamleiter"]], art: "karte", code: true, was: "Erinnerung → Vertretung → Leitung → Geschäftsführung", ausl: "ein Schritt liegt über seiner Frist", datei: "src/modules/tagesbericht/zwillingEskalation.js", funktion: "Eskalationskette (zwilling:*_1204)", s: "eskalation" },
    { inv: "I013 · Z9", name: "Engpass ordnet die Abläufe", von: ["g3"], nach: [["abl.wochenplan_bestaetigung"]], art: "linie", farbe: "z-eng", code: true, was: "der Engpass der Woche ordnet die Listen der Abläufe neu", ausl: "Engpass gemessen", datei: "src/modules/zwillingRegler/q2rest/engpassFuehrt.js", funktion: "fuehrendesGlied", s: "ablaeufe" },
    { inv: "I160 · P12", name: "Wirkung vor Speichern", von: ["mod.plan"], nach: [["bed.unterkunft"], ["bed.fahrt"], ["bed.material"], ["bed.einweisung"], ["lv"]], art: "linie", farbe: "z-blau", code: true, was: "wer betroffen ist und welche Bedingung rot würde: Unterkunft, Fahrt, Material, Einweisung, LV-Hülle", ausl: "Änderung im Wochenplan, vor dem Speichern (schreibt nichts)", datei: "src/lib/impakt.js", funktion: "schichtAenderungsImpakt", s: "plan" },
    { inv: "I163", name: "Krankmeldung startet die Ersatz-Kette", von: ["mod.abwesenheiten"], nach: [["kette.abwesenheit"]], art: "zug", code: true, was: "die Abwesenheit wird ein Vorgang: Ersatz in sechs Schritten, vor dem „Ja“ geprüft", ausl: "Krankmeldung bestätigt", datei: "src/lib/ketten/abwesenheit.js", funktion: "Kette abwesenheit · plan_ersetzen …", s: "abw" },
    { inv: "I166 · Z3", name: "Problem im Chat → Störung", von: ["mod.msgs", "mod.wa"], nach: [["rk.stoerung", "zw.tuerme"]], art: "blitz", code: true, was: "ein gemeldetes Problem wird eine Störung der Schleife", ausl: "Problem zu einer Schicht gemeldet", datei: "src/modules/zwillingRegler/q2/chatProblem.js", funktion: "problemGemeldetQuelle", s: "lage" },
    { inv: "I170", name: "Unterweisung nicht gelesen → Eingewiesen rot", von: ["mod.schulungen"], nach: [["bed.einweisung"]], art: "linie", farbe: "z-eng", code: true, was: "eine ungelesene Unterweisung macht die Bedingung „Eingewiesen“ vor der Schicht rot", ausl: "Schicht ohne gelesene Unterweisung", datei: "src/modules/zwillingRegler/stundenKette.js", funktion: "BEDINGUNGEN · einweisung", s: "leitstand" },
    { inv: "I171", name: "Bautagebuch → Nachtrag", von: ["mod.berichte", "mod.tagesbericht"], nach: [["prof.projektmanager"]], art: "karte", code: false, was: "eine Behinderung geht an das Projekt: Mehrleistung, Nachtrag", ausl: "Behinderung im Bautagebuch", datei: "src/modules/bautagebuch", funktion: "im Konzept (K Kap. 6), Weg zum Projekt noch nicht programmiert", s: "akte" },
    { inv: "I172", name: "Aufgabe aus einer Abweichung", von: ["mod.koord", "mod.todos"], nach: [["rk.vergleich", "zw.tuerme"]], art: "linie", code: false, was: "eine Aufgabe entsteht aus einer Abweichung und wird zum Abschluss vorgeschlagen, wenn die Abweichung verschwindet", ausl: "Abweichung ≠ 0", datei: "src/modules/koordination", funktion: "im Konzept (K Kap. 6)", s: "koord" },
    { inv: "I174 · L14", name: "LV-Wächter → Nachtrag", von: ["lv"], nach: [["abl.nachtrag"]], art: "signal", code: true, was: "Signal lv_alarm startet den Ablauf nachtrag (Link L14)", ausl: "LV-Hülle mit 25 % Rest", datei: "src/modules/zwillingZustand/conceptLvWaechter1214.js", funktion: "conceptLvWaechterAn · lv_alarm", s: "akte" },
    { inv: "I174", name: "LN freigegeben → LN-Abruf-Vorschlag", von: ["g5"], nach: [["prof.projektmanager"]], art: "karte", code: true, was: "freigegebene LN werden ein Abruf-Vorschlag für das Projekt", ausl: "LN freigegeben", datei: "src/lib/lv/lnAbrufTabelle.js", funktion: "LN-Abruf-Tabelle", s: "akte" },
    { inv: "I175", name: "Sicherungsplan → Vorplanung", von: ["mod.projekte"], nach: [["g2"]], art: "stunde", code: true, was: "Bedarf an Personen, Funktionen und Material wird Vorplanung im Wochenplan", ausl: "Sicherungsplan gelesen", datei: "src/modules/projektierung", funktion: "SiPla lesen · besetzungVorschlag", s: "plan" },
    { inv: "I176 · I119", name: "Tankbeleg → Kraftstoff-Profil", von: ["mod.fuel"], nach: [["prof.kraftstoff"]], art: "karte", code: true, was: "Beleg gegen geplante Fahrt und Fahrzeug, Auffälligkeiten; Versand an Lexoffice nur nach Freigabe, nie automatisch", ausl: "Tankbeleg eingereicht", datei: "src/modules/kraftstoff/plausibilitaet.js", funktion: "Plausibilität · lexofficeVorschau (nie automatisch)", s: "kraftstoff" },
    { inv: "I177", name: "Schaden → Fahrten neu", von: ["mod.fzereignis", "mod.fzliste"], nach: [["bed.fahrt"], ["bed.fahrzeug"]], art: "blitz", code: true, was: "ein Schaden macht das Fahrzeug nicht verfügbar, die Fahrten werden neu gebildet", ausl: "Schaden gemeldet", datei: "src/modules/zwillingRegler/q3/mitziehen.js", funktion: "mitziehen (fuhrparkMit)", s: "fuhrpark" },
    { inv: "I178", name: "Material folgt dem Plan", von: ["mod.material"], nach: [["bed.material"]], art: "linie", code: true, was: "Bedarf aus Plan und Projektierung, Mindestbestand, Rückgabe am Baustellenende", ausl: "Plan gesendet", datei: "src/modules/zwillingRegler/q3/mitziehen.js", funktion: "mitziehen · Material", s: "material" },
    { inv: "I179", name: "Unterkunft folgt dem Plan", von: ["mod.unterkunft"], nach: [["bed.unterkunft"]], art: "linie", code: true, was: "Belegung folgt dem Plan; ein bezahltes, leeres Bett wird gemeldet", ausl: "Plan gesendet", datei: "src/modules/zwillingRegler/q3/mitziehen.js", funktion: "mitziehen · Unterkunft", s: "unterkunft" },
    { inv: "I180", name: "Eintritt → Aufnahme-Kette", von: ["mod.stamm"], nach: [["kette.aufnahme"]], art: "zug", code: true, was: "Eintritt startet die Aufnahme-Kette; Austritt gibt Schichten zur Neuvergabe", ausl: "Mitarbeiter angelegt oder ausgetreten", datei: "src/lib/ketten/aufnahme.js", funktion: "Kette aufnahme", s: "verwaltung" },
    { inv: "I181", name: "Dokument schließt die Anfrage", von: ["mod.datencenter"], nach: [["bed.person_regel"]], art: "linie", code: true, was: "ein eingegangenes Dokument wird seinem Objekt zugeordnet und schließt die Anfrage", ausl: "Dokument eingegangen", datei: "src/modules/datencenter", funktion: "Zuordnung an das Objekt", s: "datencenter" },
    { inv: "I182", name: "Nichtkonformität ↔ Ursache", von: ["mod.abweichungen"], nach: [["g4"]], art: "linie", code: false, was: "Nichtkonformität mit ihrer Ursache in der Kette; Wirksamkeit: ist die Abweichung zurück?", ausl: "Nichtkonformität bewertet", datei: "src/modules/audit", funktion: "im Konzept (K Kap. 6), Messung der Wirksamkeit noch nicht programmiert", s: "qm" },
    { inv: "I143", name: "Erfahrung → Machbarkeit, Ketten", von: ["as~Erfahrung", "org.gedaechtnis"], nach: [["kette.neuer_auftrag"]], art: "linie", code: false, was: "Lehren der Erfahrung für Machbarkeit, Ketten und Planungsassistent", ausl: "noch nicht verbunden (Gedächtnis nicht gelesen)", datei: "src/lib/erfahrung/lesen.js", funktion: "erfahrungsQuellenLesen (von Machbarkeit und Ketten nicht gelesen)", s: "akte" },
    { inv: "I145", name: "Unterkunft, Fahrt, Material, LV → Planungsassistent", von: ["bed.unterkunft"], nach: [["as~Planungsassistent", "as~Vorschlag", "org.vorschlaege"]], art: "linie", code: false, was: "Unterkunft, Fahrt, Material und LV-Hülle als Eingaben des Planungsassistenten", ausl: "noch nicht verbunden", datei: "src/lib/planungsAssistent.js", funktion: "im Konzept (K Kap. 7)", s: "plan" },
    { inv: "I148 · E140", name: "LN-Prüfscore, Postfach-Radar → Glied 5", von: ["as~Prüfscore", "as~Postfach", "org.sinne"], nach: [["g5"]], art: "linie", farbe: "z-ok", code: true, was: "Prüfscore und Postfach-Radar speisen das Glied „Nachgewiesen“", ausl: "LN geprüft, Postfach gelesen", datei: "src/modules/ln/postfachRadar.js", funktion: "Postfach-Radar · LN-Prüfscore", s: "ln" },
    { inv: "I150", name: "Befunde → Bedingungen", von: ["org.sinne", "zw.tuerme"], nach: [["bed.fahrt"], ["bed.unterkunft"], ["bed.material"], ["bed.kraftstoff"]], art: "linie", code: false, was: "Befunde von Fahrgemeinschaft, Unterkunft, Material, Kraftstoff als Bedingungen; Nachführen bei jeder Planänderung", ausl: "Planänderung", datei: "src/modules/zwillingZustand/assistenten.js", funktion: "assistentAbgleichen (Nachführen noch nicht programmiert)", s: "leitstand" },
    { inv: "P14 · E218", name: "Autopilot Planung", von: ["as~Autopilot", "org.haende", "zw.tuerme"], nach: [["g2"]], art: "hand", code: true, was: "„Heute automatisch erledigt: n“; der Tausch bleibt beim Menschen", ausl: "Lauf des Autopiloten (autopilot_planung_heute)", datei: "src/modules/autopilotPlanung/AutopilotPlanKarte.jsx", funktion: "autopilot_planung_heute", s: "plan" },
    { inv: "I117", name: "Dauerauftrag bereitet vor", von: ["as~Dauerauftrag", "org.haende", "zw.tuerme"], nach: [["g5"]], art: "hand", code: true, was: "vorbereitet bis „wartet auf Ja“, z. B. „Freitag 15 Uhr LN vorbereiten“", ausl: "pg_cron alle 15 Min.", datei: "src/lib/assistent/dauerauftraege.js", funktion: "DAUER_STAENDE · wartet auf Ja", s: "assistent" },
    { inv: "I118", name: "LN-Versand montags 08:00", von: ["as~Versand", "org.haende", "zw.tuerme"], nach: [["g5"]], art: "hand", code: false, was: "geplanter Versand der LN montags 08:00 mit Vorschau", ausl: "Montag 08:00", datei: "src/modules/ln", funktion: "im Inventar genannt (S §F), im Code nicht gefunden", s: "ln" },
    { inv: "I103", name: "Relais (Staffelstab)", von: ["as~Staffelstab", "as~Relais", "org.haende", "zw.tuerme"], nach: [["prof.einsatzleiter"]], art: "karte", code: true, was: "eine Ablehnung mangels Rechten geht an das zuständige Profil, sichtbar in seiner Lage", ausl: "Auftrag ohne Recht", datei: "src/lib/assistent/staffelstab.js", funktion: "relaisId · RELAIS_TYP", s: "lage" },
    { inv: "I104", name: "Zuständig → wer erhält", von: ["as~Zuständig", "org.haende", "zw.tuerme"], nach: [["prof.teamleiter"]], art: "karte", code: true, was: "die Matrix sagt, wer Erinnerung oder Relais erhält; „niemand zuständig“ bleibt ein sichtbares Loch", ausl: "Erinnerung fällig", datei: "src/lib/zustaendigkeit.js", funktion: "PROZESSE · ROLLEN", s: "assistent" },
    { inv: "I102", name: "Kompass verteilt", von: ["as~Kompass", "zw.tuerme"], nach: [["prof.einsatzleiter"]], art: "karte", code: true, was: "Mechanismus 1 von 4: die Entscheidungs-File legt Fakten in den Kompass des Profils", ausl: "neuer Fakt", datei: "src/lib/entscheidungen.js", funktion: "Entscheidungs-File (getrennt von den drei anderen)", s: "kompass" },
    { inv: "I102", name: "Band „Josan denkt mit“ verteilt", von: ["as~denkt", "org.stimme", "zw.tuerme"], nach: [["prof.einsatzleiter"]], art: "karte", code: true, was: "Mechanismus 2 von 4: das Band unter jedem Bildschirm", ausl: "Bildschirm geöffnet", datei: "src/modules/smart/bandSieben.js", funktion: "Band (getrennt)", s: "lage" },
    { inv: "I102 · E164", name: "„Meine Schritte“ verteilt", von: ["mod.mein_zwilling"], nach: [["prof.einsatzleiter"]], art: "karte", code: true, was: "Mechanismus 3 von 4: „Meine Schritte“, ohne Lohn- und Geldschritte, auch für deren Inhaber", ausl: "Mein Zwilling geöffnet", datei: "src/modules/tagesbericht/components/MeinZwilling.jsx", funktion: "tagesbericht_mein_zwilling_lesen", s: "mein" },
    { inv: "I102", name: "Netz-Motor verteilt", von: ["fn.einsatzleitung"], nach: [["prof.einsatzleiter"]], art: "karte", code: true, was: "Mechanismus 4 von 4: der Träger des Tages der Funktion erhält den Schritt", ausl: "Takt alle 15 Min.", datei: "src/lib/zwilling/ablaufNetz.js", funktion: "Träger am Tag (tagesbericht_traeger_am)", s: "ablaeufe" },
    { inv: "I020", name: "Soll straffen oder ersetzen", von: ["rk.ziel"], nach: [["prof.chefin"]], art: "karte", code: true, was: "Vorschlag, ein 4 Wochen gehaltenes Soll zu straffen, oder Meldung eines nie erreichten Solls mit Ursache", ausl: "4 Wochen gehalten / nie erreicht", datei: "src/modules/zwillingRegler/leitstand/kette.js", funktion: "sollBewertung · q2/hauptursache.js#hauptursache (ReglerF2b « enger möglich »)", s: "regler" },
    { inv: "I030", name: "Rang 1 · Leitung setzt das Soll", von: ["prof.chefin"], nach: [["rk.ziel"]], art: "linie", farbe: "zw-gold", code: true, was: "ein Soll der Leitung gilt immer (Rang 1)", ausl: "eine Geste im Regler", datei: "src/modules/zwillingRegler/etape7/ReglerSeite.jsx", funktion: "Soll · Rang 1 Leitung", s: "regler" },
    { inv: "I031", name: "Rang 2 · Vertrag → Soll", von: ["lv", "bs.A"], nach: [["rk.ziel"]], art: "linie", farbe: "zw-gold", code: true, was: "Soll aus dem Vertrag: LV, Bautermine, Versandtermin (Rang 2)", ausl: "Vertrag bekannt", datei: "src/modules/zwillingRegler/stundenKette.js", funktion: "Soll-Herkunft · Vertrag", s: "regler" },
    { inv: "I032", name: "Rang 3 · Fristen → Soll", von: ["bed.person_regel"], nach: [["rk.ziel"]], art: "linie", farbe: "zw-gold", code: true, was: "Soll „aus Fristen“: Nachweis, TÜV, Führerschein, Monatsabschluss (Rang 3)", ausl: "Frist rückt näher", datei: "src/modules/zwillingRegler/stundenKette.js", funktion: "Soll-Herkunft · aus Fristen", s: "regler" },
    { inv: "I010", name: "Vorsteuerung → Ersatz", von: ["rk.vorsteuerung", "zw.tuerme"], nach: [["kette.abwesenheit"]], art: "linie", farbe: "z-blau", code: true, was: "eine Krankmeldung löst den Ersatz aus, bevor die Schicht offen ist", ausl: "Störung kommt an", datei: "src/modules/zwillingZustand/ausfall.js", funktion: "ausfaelleAusAbgleich", s: "ersatz" },
    { inv: "I009", name: "Störung trifft Person in Regel", von: ["rk.stoerung", "zw.tuerme"], nach: [["bed.person_regel"]], art: "blitz", code: true, was: "ein Nachweis läuft ab", ausl: "Ablaufdatum erreicht", datei: "src/modules/zwillingZustand/n3Emittenten1213.js", funktion: "Ereignis „Nachweis läuft ab“", s: "leitstand" },
    { inv: "I115 · E263", name: "Historie hebt die Stufe", von: ["auto.4", "auto.3", "kat"], nach: [["prof.chefin"]], art: "karte", code: false, was: "Ausführungen, Korrekturen und Fehler je Aktion; die Inhaberin hebt eine Stufe", ausl: "gemessene Historie", datei: "src/modules/zwillingRegler/messung", funktion: "im Konzept (K Kap. 14)", s: "regler" },
    { inv: "I130", name: "Schicht → laufende Abläufe", von: ["bs.A"], nach: [["abl.wochenplan_bestaetigung"]], art: "linie", code: true, was: "ein Klick auf eine Schicht zeigt ihre Glieder, Profile, laufenden Abläufe und Bedingungen", ausl: "Klick", datei: "src/lib/zwilling/ablaufNetz.js", funktion: "Ablauf der Schicht", s: "plan" },
    { inv: "I167", name: "Einreichen → Büro", von: ["prof.mitarbeiter"], nach: [["mod.abwesenheiten"]], art: "karte", code: true, was: "Krank, Urlaub, Unfall: der Mitarbeiter sieht, wer bearbeitet; das Büro erhält die berechnete Wirkung", ausl: "Einreichen in der App", datei: "src/lib/impakt.js", funktion: "abwesenheitsImpakt", s: "abw" },
    { inv: "I169", name: "„Kann nicht mitfahren“", von: ["prof.mitarbeiter"], nach: [["mod.fahrgemeinschaft"]], art: "linie", code: true, was: "die Fahrgemeinschaft bildet die Gruppe neu und informiert die anderen", ausl: "„Kann nicht mitfahren“", datei: "src/modules/fahrgemeinschaft", funktion: "Gruppe neu bilden", s: "fg" },
    { inv: "I173", name: "Plan + Durchführung → LN", von: ["mod.ln"], nach: [["g5"]], art: "stunde", code: true, was: "LN vorbereitet, vor dem Versand geprüft, Rücklauf erwartet, Erinnerung", ausl: "Schicht durchgeführt", datei: "src/modules/ln/zeitbefundLn1214.js", funktion: "LN-Vorbereitung", s: "ln" },
    { inv: "I183 · I053", name: "Baustellenende → Lehren", von: ["kette.baustellenende"], nach: [["as~Erfahrung", "org.gedaechtnis", "zw.tuerme"]], art: "linie", code: true, was: "die Lehren des Endes gehen ins Gedächtnis und kommen bei derselben Lage wieder", ausl: "Baustelle beendet", datei: "src/lib/erfahrung/lehren.js", funktion: "Lehren", s: "akte" },
    { inv: "I036 · I122", name: "Frist durchspielen", von: ["rk.ziel"], nach: [["g3"]], art: "linie", farbe: "zw-gold", code: true, was: "die Wirkung einer Frist, 4 Wochen nachgespielt: Alarme mehr oder weniger, Kette alt gegen neu", ausl: "Frist im Regler geändert, vor dem Bestätigen", datei: "src/modules/zwillingRegler/q1Konzept/FristDurchspielen.jsx", funktion: "Frist durchspielen", s: "regler" },
    { inv: "I099", name: "Regel 9 → Cockpit", von: ["kat.regel.9", "kat"], nach: [["prof.cockpit"]], art: "karte", code: true, was: "Dispo-Team, Chat, Mitteilungen, Anforderungen an alle Profile im Cockpit", ausl: "neue Zeile dieser Art", datei: "supabase/migrations/20261213030000_zwilling_katalog_verteilung.sql", funktion: "Verteilregel 9", s: "lage" },
    { inv: "I100", name: "Regel 10 · Terrain meldet ans Büro", von: ["prof.sakra", "prof.mitarbeiter"], nach: [["prof.lnb"]], art: "karte", code: true, was: "was Mitarbeiter oder Sakra melden, kommt beim zuständigen Büro an", ausl: "Meldung vom Terrain", datei: "supabase/migrations/20261213030000_zwilling_katalog_verteilung.sql", funktion: "Verteilregel 10", s: "lage" },
    { inv: "I102 · K Kap. 10", name: "Ein einziger Verteilmotor (statt vier)", von: ["kat", "zw.tuerme"], nach: [["prof.teamleiter"]], art: "karte", code: false, was: "die vier Mechanismen (Kompass, Band „Josan denkt mit“, „Meine Schritte“, Netz-Motor) werden ein einziger Motor mit einer Verteiltabelle", ausl: "Konzept Kap. 10 (P §15 „später“: einzige Verteiltabelle)", datei: "src/lib/entscheidungen.js · src/lib/zwilling/ablaufNetz.js", funktion: "im Konzept: ein Motor; im Code: vier getrennte Mechanismen", s: "kompass" },
  ];
  W.forEach((w, i) => { w.id = `ww.${i + 1}`; });

  // >>> AUTO — généré depuis inventar/inventar.json par le banc (wechsel-kandidaten.json) : interactions entre deux
  // couches que les autres couches ne relient pas. [inventaire, groupe, von, [nach], was, Auslöser, status, Zeichen, Quelle]
  const AUTO = [
    ["I-0002","Regelkreis: Soll-Abstieg","rk.ziel",["g1"],"steigt ab (gesamtAbgeleitet, Rang 4)","jede Lesung des Leitstands","OK","Goldene Bänder fallen zu den Gares","q1Konzept.js:179"],
    ["I-0003","Regelkreis: Soll-Abstieg","rk.ziel",["g1"],"Form des erlaubten Verlusts (Rang 6)","immer","OK","Lichtfluss","stundenKette.js:169"],
    ["I-0006","Regelkreis: Soll-Abstieg","soll.rang.3",["g3"],"plan_bestaetigt / ln_3t → Fristen (Rang 3)","Frist erreicht","TEIL","Lichtfluss","q1Konzept.js:154"],
    ["I-0008","Regelkreis: Soll-Abstieg","soll.rang.1",["g1"],"erster nicht leerer Rang gewinnt, Herkunft wird genannt","jede Lesung","OK","Leuchtender Schlitz im Schild","stundenKette.js:135"],
    ["I-0014","Regelkreis: Soll-Abstieg","g3",["rk.hebel"],"Ziel ohne frische Messung wird abgelehnt","Eingabe eines Ziels","TEIL","Gepunktet","K ch. 2"],
    ["I-0021","Regelkreis: Ist-Messung","rk.beobachter",["g7"],"LV-Abrufe (Mengen), begrenzt durch Glied 5","Abruf","TEIL","Wasserturm füllt sich","wahrheit.js:169"],
    ["I-0049","Störung → … → Profil (Krankmeldung)","sig.schicht_problem",["g3"],"an das Glied gehängt, das er löst ; = Engpass → nach vorn","jede Lesung","OK","Sortierpfeil","q1Konzept.js:42/99"],
    ["I-0053","Störung → … → Profil (Krankmeldung)","kat",["ver.master.chefin"],"Karte an das Profil (v-Profile) ; Vertretung wenn abwesend","—","OK","Fliegende Karte (lenkt zur Vertretung ab)","K §16 05:43 ; P §9"],
    ["I-0061","Störung → … → Profil (Krankmeldung)","stoer",["sig.pflicht_vor_einsatz"],"Stufen 60/30/7 T, Frist nachweis 30 T → blockiert alle künftigen Schichten, die er berührt","Datum","OK","Schranke","fristenWirken.js:131 ; stundenKette.js:277"],
    ["I-0066","Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt","stoer",["bed.material"],"Rückgaben · Ende Buchungen · letzte LN · Abschluss","Baustelle archiviert","OK","Lichtfluss","K ch. 13"],
    ["I-0067","Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt","stoer.aufnahme",["prof.verwaltung"],"Akte + Nachweise · PSA · Einweisung · Eintrittsdaten [G]","Person angelegt","OK","Lichtfluss","K ch. 13"],
    ["I-0068","Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt","stoer",["prof.verwaltung"],"Erneuerung · ab Datum nicht planbar","Ablaufdatum","OK","Lichtfluss","K ch. 13"],
    ["I-0070","Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt","rk.alarm",["prof.fuhrpark"],"GF: Alarm direkt · Fuhrpark+Verwaltung: Verbandbuch, BG-Anzeige · EL: Einsatz prüfen · QM: Ursache und Maßnahme","Unfall","!","Roter Blitz, Rohrpost zur GF","K ch. 13 ; Regel 8"],
    ["I-0072","Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt","rk.stoerung",["prof.projektmanager"],"Sperrpause entfällt","Geste","OK","Lichtfluss","reglerReste.js"],
    ["I-0073","Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt","rk.stoerung",["prof.fuhrpark"],"Panne","Geste","OK","Lichtfluss","reglerReste.js"],
    ["I-0077","Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt","stoer",["fn.fuhrpark_uebergabe"],"Ablauf gestartet","Baustelle archiviert","OK","Lichtfluss","n3Emittenten1213.js"],
    ["I-0078","Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt","stoer.aufnahme",["fn.personal_lohn"],"Ablauf gestartet","MA angelegt","OK","Lichtfluss","n3Emittenten1213.js"],
    ["I-0079","Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt","stoer",["abl.nachweis_ablauf"],"Ablauf + ‚Dokument anfordern automatisch‘ (goldene Hand, Stufe ≥ 4)","gültig bis","OK","Goldene Hand","VerwaltungBereich.jsx:70"],
    ["I-0081","Vorsteuerung","rk.vorsteuerung",["ev.krank"],"schließt sich mit der Quelle oder wenn die Frist vorbei ist","—","OK","Lichtfluss","migr. 20261213640400"],
    ["I-0082","Vorsteuerung","bed.gleis",["sig.pflicht_vor_einsatz"],"Horizont 28 T (1–90): künftige blockierte Stunden, bevor sie verloren sind","Regler › Glieder › Weitere Stellschrauben","OK","Schiene ‚Vorlauf 28 T‘","fristenWirken.js:177"],
    ["I-0089","Beobachter · Totzeit · Frische","rk.beobachter",["g4"],"Schätzung + Spanne (geschätzt)","jede Lesung","OK","Geisterlichter","beobachter.js"],
    ["I-0091","Beobachter · Totzeit · Frische","rk.beobachter",["g7"],"Plan bestätigt + Abrufe + Quote → LV-Hülle geschätzt (ueber/knapp/ok), ohne auf LN zu warten","sobald Plan bestätigt","OK","Transparente Zone im Wasserturm","lvBeobachter.js"],
    ["I-0093","Beobachter · Totzeit · Frische","rk.beobachter",["luecke"],"geht NIE hinein (Filter ‚nicht gezählt‘)","immer","OK","Kleiner Filter","lvBeobachter.js:18 ; beobachter.js:18"],
    ["I-0099","Regelung (Schleife schließen)","luecke",["kat"],"neue Messung: kleiner → wirkt ; 0 → geschlossen ; 3 ohne Rückgang → wirkt nicht + nächster Hebel ; keiner → kein Hebel","Neumessung (≤ 20 Std.)","OK","Hebel durchgestrichen, nächster leuchtet","regelschleife.js"],
    ["I-0116","Kette: Bedingungen, Ausnahmen, Module","sig.pflicht_vor_einsatz",["g2"],"REGEL_GLIED: Bedingungsregeln lösen Glied 2 (konto_fehlt → 3, einweisung_fehlt → 4)","—","OK","Bedingung speist die Linie von unten zwischen 2 und 4","q1Konzept.js:42"],
    ["I-0117","Kette: Bedingungen, Ausnahmen, Module","sig.pflicht_vor_einsatz",["g4"],"katalogWirkung: ein Bedingungs-Profil wirkt auf Glied 4","—","OK","Lichtfluss","wirkung.js"],
    ["I-0118","Kette: Bedingungen, Ausnahmen, Module","sig.pflicht_vor_einsatz",["zw.leitstand"],"verschiedene Stunden (einmal gezählt)","jede Lesung","OK","Doppelschloss","stundenEinmal.js"],
    ["I-0128","Kette: Bedingungen, Ausnahmen, Module","verh.band_handeln",["g5"],"beste Aktion (Zeile ≥ 3) läuft selbst: ‚Unterschrift anfordern‘","Fakt ln_fehlt","OK","Goldene Hand","bandHandeln.js"],
    ["I-0140","Handlungsketten","kette.abwesenheit.5",["sig.unterkunft_fehlt"],"Aufgabe → unterkunft_geprueft","zugewiesen","OK","Karte","abwesenheit.js"],
    ["I-0145","Handlungsketten","stoer",["kette.erneuerung_nachweis"],"Frist in 30 T, die eine Schicht berührt → Kette Erneuerung","Datum","OK","Lichtfluss","erneuerung.js"],
    ["I-0146","Handlungsketten","kette.erneuerung_nachweis",["sig.pflicht_vor_einsatz"],"Etappe 2: EL sichert die Schichten","Kette","OK","Schranke geht hoch","erneuerung.js"],
    ["I-0147","Handlungsketten","kette.neuer_auftrag",["sig.material_nicht_bereit"],"Baustelle → Glied 1 ; posten_eroeffnen → Glied 2 ; Material, Unterkunft, Einweisung","‚Baustelle aus dem Auftrag anlegen‘","OK","Lichtfluss","neuerAuftrag.js"],
    ["I-0149","Handlungsketten","kette.aufnahme",["aus.17"],"konto_einladen löscht konto_fehlt ; planbar_pruefen → Person in Regel","‚Aufnahme starten‘","OK","Lichtfluss","aufnahme.js"],
    ["I-0160","Netz: Struktur","sig.abwesenheit_offen",["g6"],"bleibt ein NAME, nie geroutet","—","G","Grauer Turm ohne Kabel","verdrahtungKern.js:185"],
    ["I-0172","Netz: Starten (134 startet)","kette.erneuerung_nachweis",["auf.verwaltung.1"],"antrag_neu + Art → Starter Server","Antrag","OK","Dauerbeleuchtung","drahtVorschlaege.js:345"],
    ["I-0179","Netz: Starten (134 startet)","weiche.projekt_altlasten_steuer",["rk.alarm"],"Annehmen der GF → bestehender Start → Dossier","Klick","OK","Fliegende Karte","netzVorschlaege.js"],
    ["I-0193","Netz: Eskalation","esk",["rk.alarm"],"Stufe 4 Geschäftsführung (+5 WT)","+5 WT","OK","Glocke 4 oben","20261201001000"],
    ["I-0205","Netz: Steuern, sehen, messen, lernen","weiche.projekt_altlasten_steuer",["rk.alarm"],"fliegende Karte ‚Wartet auf dich‘ → Annehmen / Verwerfen","Lauf","OK","Fliegende Karte","20261128900300 ⑥⑦"],
    ["I-0207","Netz: Steuern, sehen, messen, lernen","blk",["rk.alarm"],"gefiltert: GF alles, EL Planung, Abteilung ihre Funktionen","Lesung","OK","Ebenen","20261201002000"],
    ["I-0221","Netz: Steuern, sehen, messen, lernen","verh.aushang_vor_schicht",["rk.hebel"],"Vorschlag des Netzes in Schicht-Stunden gemessen (sonst ‚nicht messbar‘) → Optionen","—","TEIL","Lichtfluss","20261213730600"],
    ["I-0222","Netz: Steuern, sehen, messen, lernen","auf.verwaltung.1",["g1"],"Zuordnung Ablauf → Glied / Bedingung (VORSCHLAG, von der Inhaberin zu bestätigen ; Fahrt und System ohne eigenen Ablauf)","—","P","Zuglinie unter der Gare, transparent","listen.json#rattachement ; P §5"],
    ["I-0227","Katalog → Profile (Verteilung)","kat",["prof.teamleiter"],"profile[] je Berechnung","zwilling_verteilung","OK","Fliegende Karten aus dem Rangierbahnhof","mig 20261213030000:~225"],
    ["I-0228","Katalog → Profile (Verteilung)","prof.cockpit",["rk.alarm"],"Zeile ‚cockpit‘ entfaltet sich in 15 Profile (76 Zeilen)","—","OK","Bündel zerfällt","zwilling_zeile_profile:157"],
    ["I-0229","Katalog → Profile (Verteilung)","kat",["prof.mitarbeiter"],"geht an die vom Fakt betroffene Person","—","OK","Lichtfluss","betroffene_person"],
    ["I-0233","Katalog → Profile (Verteilung)","stoer.krank",["bed.unterkunft"],"Ereignis warnt auf einen Schlag die gelisteten Profile","zwilling_ereignis_melden","OK","Lichtfluss","mig 20261213170000"],
    ["I-0238","Katalog → Profile (Verteilung)","kat",["ev.krank"],"verteilungNeuLesen sofort, sonst 5 Min.","Änderung","OK","Lichtfluss","laden.js"],
    ["I-0241","Katalog → Profile (Verteilung)","kat.regel.3",["g6"],"Stunden, Abwesenheit, Geld eines MA → Lohn [G]","Regel 3","G","Weichenhebel","K ch. 10"],
    ["I-0252","Katalog → Profile (Verteilung)","prof.mitarbeiter",["rk.alarm"],"Antrag (Urlaub, Vorschuss, Krank) → genehmigen/ablehnen → zurück an den MA","Antrag","OK","Lichtfluss","K ch. 10, 11"],
    ["I-0253","Katalog → Profile (Verteilung)","prof.teamleiter",["auf.einsatzleitung.2"],"Delegation: ‚Fakt: Delegieren / Übernehmen‘ ; Aufgabe zuweisen","Geste","OK","Lichtfluss","K ch. 11"],
    ["I-0256","Abwesenheit → Vertretung / Träger","kat.regel.11",["prof.teamleiter"],"Zeilen gehen für den Tag zur Vertretung (Beispiel chefin → teamleiter) und kommen zurück","Abwesenheit","OK","Bypass leuchtet","zwilling_verteilung ; Regel 11"],
    ["I-0278","Regler: Simulationen","zw.regler",["ver.master.chefin"],"≤ 3 Einstellungen je Profil","—","OK","Lichtfluss","q6/Einstellen.jsx"],
    ["I-0284","Autonomie → wer handelt","lv",["rk.alarm"],"der Zwilling meldet","—","OK","Karte","K ch. 14"],
    ["I-0296","Autonomie → wer handelt","as.LN5",["g5"],"LN-Versand jeden Montag 08:00 (+ volle Vorschau)","Montag","TEIL","Goldene Hand","S §F"],
    ["I-0298","Anschlüsse: Assistenten ↔ Schleife","zw.kompass",["ev.krank"],"Fakten dieses Browsers (≤ 1/Min., wenn sie sich ändern)","Änderung","OK","Lichter steigen","zustand.js ; RPC zwilling_fakten_melden"],
    ["I-0299","Anschlüsse: Assistenten ↔ Schleife","kat",["ver.master.chefin"],"Fakt → Titular-Profil(e), Vertretung, nur Hauptprofil","—","OK","Fliegende Karte","entscheidungen.js:1410"],
    ["I-0300","Anschlüsse: Assistenten ↔ Schleife","as.VW8",["ev.krank"],"lesen die File","Lesung","TEIL","Lichtfluss","inv. 6 B1"],
    ["I-0301","Anschlüsse: Assistenten ↔ Schleife","as.LN1",["ev.krank"],"ln_pruefscore → File (lnb, qm), nicht in Stunden","Befund","OK","Licht steigt zum Turm","inv. 6 B3"],
    ["I-0302","Anschlüsse: Assistenten ↔ Schleife","as.LN2",["g5"],"ln_fehlt → Verlust Glied 5 (Optionen ‚LN vorbereiten‘, ‚Sakra erinnern‘)","Befund","OK","Licht steigt zum Turm","inv. 6 B3"],
    ["I-0303","Anschlüsse: Assistenten ↔ Schleife","as.L1",["ev.krank"],"lohn_pruefung (geschützt): Typ + Rolle, nie ein Betrag","Befund","G","Graues Licht","inv. 6 B3"],
    ["I-0304","Anschlüsse: Assistenten ↔ Schleife","as.KS1",["ev.krank"],"kraftstoff_plausibilitaet → File ; NICHT in Bedingung Kraftstoff","Befund","TEIL","Graues Licht","inv. 6 B3"],
    ["I-0305","Anschlüsse: Assistenten ↔ Schleife","as.FG4",["ev.krank"],"fahrgemeinschaft_problem (Personen × 8 Std. geschätzt) ; NICHT in Bedingung Fahrt","Befund","TEIL","Graues Licht","inv. 6 B3"],
    ["I-0306","Anschlüsse: Assistenten ↔ Schleife","as.U2",["sig.unterkunft_fehlt"],"unterkunft_fehlt (× 8 Std. geschätzt) → Bedingung Unterkunft","Befund","OK","Licht steigt zum Turm","inv. 6 B3"],
    ["I-0307","Anschlüsse: Assistenten ↔ Schleife","as.U3",["ev.krank"],"unterkunft_leerstand → File","Befund","OK","Licht steigt zum Turm","inv. 6 B3"],
    ["I-0308","Anschlüsse: Assistenten ↔ Schleife","as.M1",["sig.material_nicht_bereit"],"bestand_niedrig → Bedingung Material (Fälle)","Befund","OK","Licht steigt zum Turm","inv. 6 B3"],
    ["I-0309","Anschlüsse: Assistenten ↔ Schleife","as.ST3",["ev.krank"],"statistik_massnahme → File (0 Std.)","Befund","OK","Licht steigt zum Turm","inv. 6 B3"],
    ["I-0310","Anschlüsse: Assistenten ↔ Schleife","as.NO1",["ev.krank"],"Notation (Zahlen) → File (EL)","Befund","OK","Licht steigt zum Turm","inv. 6 B3"],
    ["I-0311","Anschlüsse: Assistenten ↔ Schleife","as.PR2",["ev.krank"],"besetzung_abweichung → File (Rollen × Dauer)","Befund","TEIL","Graues Licht","inv. 6 B3"],
    ["I-0312","Anschlüsse: Assistenten ↔ Schleife","as.P2",["ev.krank"],"planung_funktion_offen / planung_sakra_fehlt → File (indirekt Glied 2)","Befund","OK","Licht steigt zum Turm","inv. 6 B3"],
    ["I-0313","Anschlüsse: Assistenten ↔ Schleife","rk.alarm",["g7"],"lv_alarm → Glied 7 + Rang-Achse LV","Befund","OK","Licht steigt zum Turm","inv. 6 B3"],
    ["I-0314","Anschlüsse: Assistenten ↔ Schleife","as.VW4",["ev.krank"],"Pflichten nicht gedeckt → File (nicht Eingewiesen)","Befund","TEIL","Graues Licht","inv. 6 B3"],
    ["I-0317","Anschlüsse: Assistenten ↔ Schleife","g1",["as.P2"],"Soll der Abdeckung (Glied 2)","—","OK","Lichtfluss","q3/abdeckung.js"],
    ["I-0318","Anschlüsse: Assistenten ↔ Schleife","as.P13",["verh.fuhrpark_plan"],"Plan gesendet → sie rechnen neu (Invalidierung)","Plan senden","OK","Lichtfluss","q3/nachziehen.js ; fuhrparkMit.js"],
    ["I-0319","Anschlüsse: Assistenten ↔ Schleife","g2",["as.FG1"],"Unterkunft/FG sehen den VORGESCHLAGENEN Plan, bevor er geschrieben ist","—","P","Gepunktet","inv. 6 B4"],
    ["I-0331","Anschlüsse: Assistenten ↔ Schleife","g1",["as.J3"],"Antwort mit Kette, Bedingungen, Engpass","Frage","OK","Lichtfluss","gruppe-zwilling-kette.js"],
    ["I-0339","Anschlüsse: Assistenten ↔ Schleife","as.Z14",["prof.teamleiter"],"Etappe fehlt/übersprungen/verspätet/Träger ohne Vertretung → ablauf_frist","—","OK","Lichtfluss","zwilling_ablauf_kontrolle"],
    ["I-0342","Module (Kap. 6): Wechselwirkungen in den Vierteln","verh.bestaetigung_risiko",["g3"],"Antwortgewohnheiten → riskante Bestätigungen → Erinnerung zur richtigen Zeit","Geste im Modul","OK","Leuchtendes Fenster im Viertel","K ch. 6 ; inv. 5 I160–I183"],
    ["I-0343","Module (Kap. 6): Wechselwirkungen in den Vierteln","verh.durchfuehrung_abgleich",["g4"],"geplant vs festgestellt → nur Widersprüche ; alles stimmt → Sammel-Konstat","Geste im Modul","OK","Leuchtendes Fenster im Viertel","K ch. 6 ; inv. 5 I160–I183"],
    ["I-0346","Module (Kap. 6): Wechselwirkungen in den Vierteln","verh.zeitbefund_abgleich",["g6"],"Plan ↔ Check-in ↔ LN ↔ gemeldete Stunden → Abweichungen → Freigabe vorgeschlagen [G]","Geste im Modul","G","Leuchtendes Fenster im Viertel","K ch. 6 ; inv. 5 I160–I183"],
    ["I-0348","Module (Kap. 6): Wechselwirkungen in den Vierteln","prof.mitarbeiter",["rk.alarm"],"Einreichen (Krank/Urlaub/Unfall) → sieht, wer bearbeitet ; Büro bekommt die Wirkung","Geste im Modul","OK","Leuchtendes Fenster im Viertel","K ch. 6 ; inv. 5 I160–I183"],
    ["I-0349","Module (Kap. 6): Wechselwirkungen in den Vierteln","as.VW1",["prof.mitarbeiter"],"MA-Nachweise: vor Ablauf gewarnt + Schichten, die er verlöre","Geste im Modul","OK","Leuchtendes Fenster im Viertel","K ch. 6 ; inv. 5 I160–I183"],
    ["I-0352","Module (Kap. 6): Wechselwirkungen in den Vierteln","as.PJ3",["g1"],"Bautagebuch Behinderung → Projekt (Mehrleistung, Nachtrag)","Geste im Modul","OK","Leuchtendes Fenster im Viertel","K ch. 6 ; inv. 5 I160–I183"],
    ["I-0353","Module (Kap. 6): Wechselwirkungen in den Vierteln","as.T3",["sig.kette_schritt_wartet"],"Aufgabe aus einer Abweichung → zur Abnahme, wenn die Abweichung verschwindet","Geste im Modul","OK","Leuchtendes Fenster im Viertel","K ch. 6 ; inv. 5 I160–I183"],
    ["I-0354","Module (Kap. 6): Wechselwirkungen in den Vierteln","verh.ln_vorbereitet_geprueft",["g5"],"Plan + Durchführung → LN vorbereitet → Prüfung vor Versand → Rücklauf vorhergesagt → Nachfassen","Geste im Modul","OK","Leuchtendes Fenster im Viertel","K ch. 6 ; inv. 5 I160–I183"],
    ["I-0355","Module (Kap. 6): Wechselwirkungen in den Vierteln","rk.alarm",["fn.ln_ausgang"],"LV-Wächter 25 % → lv_alarm → (L14) Nachtrag ; LN freigegeben → LN-Abruf-Vorschlag","Geste im Modul","OK","Leuchtendes Fenster im Viertel","K ch. 6 ; inv. 5 I160–I183"],
    ["I-0356","Module (Kap. 6): Wechselwirkungen in den Vierteln","as.PR1",["g2"],"SiPla-PDF → Bedarf Personen/Funktionen/Material → Vorplanung","Geste im Modul","OK","Leuchtendes Fenster im Viertel","K ch. 6 ; inv. 5 I160–I183"],
    ["I-0361","Module (Kap. 6): Wechselwirkungen in den Vierteln","verh.stamm_nachweis_ein_austritt",["kette.aufnahme"],"Eintritt → Aufnahme-Kette ; Austritt → Schichten neu zu besetzen","Geste im Modul","OK","Leuchtendes Fenster im Viertel","K ch. 6 ; inv. 5 I160–I183"],
    ["I-0364","Module (Kap. 6): Wechselwirkungen in den Vierteln","as.Z15",["verh.material_bestand"],"Lehre geschlossen → kehrt zurück, wenn dieselbe Lage wiederkommt","Geste im Modul","OK","Leuchtendes Fenster im Viertel","K ch. 6 ; inv. 5 I160–I183"],
    ["I-0565","Signal → Funktion (Register)","stoer.ln_abgelehnt",["fn.ln_ausgang"],"Signal ln_abgelehnt landet bei der Funktion als Aufgabe ‚LN pflegen‘","Regel trifft","OK","Licht steigt zum Turm, Kabel zur Gare","netzKern.gen.json#register"],
    ["I-0604","Ablauf → Glied/Bedingung (Zuordnung P §5)","abl.altfall_klaerung",["g1"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
    ["I-0607","Ablauf → Funktionen (Schritte)","kette.audit_probe",["fn.ln_ausgang"],"1:ln_ausgang(3 WT)","Schritt n erledigt → Schritt n+1","OK","Zug fährt Bahnsteig für Bahnsteig","katalogModelle-1204.gen.json"],
    ["I-0612","Ablauf → Glied/Bedingung (Zuordnung P §5)","abl.ausschreibung_angebot",["g1"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
    ["I-0616","Ablauf → Glied/Bedingung (Zuordnung P §5)","fn.fuhrpark_uebergabe",["g4"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
    ["I-0618","Ablauf → Glied/Bedingung (Zuordnung P §5)","fn.bilanz_eingang",["g7"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
    ["I-0620","Ablauf → Glied/Bedingung (Zuordnung P §5)","abl.einsatz_zur_rechnung",["g7"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
    ["I-0634","Ablauf → Glied/Bedingung (Zuordnung P §5)","fn.material_logistik",["g7"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
    ["I-0648","Ablauf → Glied/Bedingung (Zuordnung P §5)","abl.monatsabschluss_lohn",["g6"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
    ["I-0650","Ablauf → Glied/Bedingung (Zuordnung P §5)","fn.ln_ausgang",["g1"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
    ["I-0660","Ablauf → Glied/Bedingung (Zuordnung P §5)","abl.problem_baustelle",["g4"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
    ["I-0662","Ablauf → Glied/Bedingung (Zuordnung P §5)","abl.projekt_controlling",["g1"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
    ["I-0664","Ablauf → Glied/Bedingung (Zuordnung P §5)","abl.projekt_wochenstatus",["g1"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
    ["I-0670","Ablauf → Glied/Bedingung (Zuordnung P §5)","abl.qualitaet_baustelle",["g4"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
    ["I-0672","Ablauf → Glied/Bedingung (Zuordnung P §5)","abl.rechnung_verfolgung",["g7"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
    ["I-0674","Ablauf → Glied/Bedingung (Zuordnung P §5)","abl.schicht_tausch",["g2"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
    ["I-0678","Ablauf → Glied/Bedingung (Zuordnung P §5)","abl.steuer_finanzamt",["g7"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
    ["I-0680","Ablauf → Glied/Bedingung (Zuordnung P §5)","abl.storno_ausgangsrechnung",["g7"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
    ["I-0700","Ablauf → Glied/Bedingung (Zuordnung P §5)","abl.urlaub_antrag",["g2"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
    ["I-0704","Ablauf → Glied/Bedingung (Zuordnung P §5)","fn.personal_lohn",["g6"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
    ["I-0706","Ablauf → Glied/Bedingung (Zuordnung P §5)","abl.wochenplan_bestaetigung",["g3"],"Ablauf speist dieses Glied / diese Bedingung","Zuordnung (von der Inhaberin zu bestätigen)","TEIL","transparente Zuordnungslinie (geschätzt)","P §5 ; listen.json#rattachement"],
  ];
  // <<< AUTO
  const zeichenAus = (z) => (/Blitz/i.test(z) ? "blitz" : /Karte/i.test(z) ? "karte" : /Hand/i.test(z) ? "hand" : /Zug|Wagen/i.test(z) ? "zug" : /steigt|Signal|Turm/i.test(z) ? "signal" : /gold|Licht|Stunde/i.test(z) ? "stunde" : "linie");
  AUTO.forEach(([inv, gruppe, von, nach, was, ausl, st, z, q]) => {
    const voll = String(was).replace(/\s+/g, " "), schnitt = voll.length > 42 ? voll.slice(0, 42).replace(/\s+\S*$/, "") : voll;
    const kurz = schnitt + (schnitt.length < voll.length ? " …" : "");
    W.push({ id: `ww.${1000 + +inv.slice(2)}`, auto: true, inv, gruppe, name: kurz, von: [von], nach: nach.map((x) => [x]), art: zeichenAus(z || ""), code: st !== "P", grau: st === "G", was, ausl, datei: q, funktion: q });
  });

  const ZEICHEN = { stunde: "goldenes Licht = Stunden", zug: "Zug = ein Vorgang", signal: "Licht steigt zum Turm = ein Signal", blitz: "blauer Blitz = eine Störung", karte: "fliegende Karte = Entscheidung an ein Profil", hand: "goldene Hand = der Zwilling handelt selbst", linie: "Bogen = Abhängigkeit" };

  // ---- Auflösung der Enden (zur Laufzeit) ----
  const andere = () => Z.SCHICHTEN.filter((s) => s.name !== "wechsel");
  const infoAnders = (id, ctx) => { for (const s of andere()) if (s.info) { try { const r = s.info(id, ctx); if (r) return r; } catch (e) { /* Schicht antwortet nicht */ } } return null; };
  const schichtVon = (id, ctx) => { for (const s of andere()) if (s.info) { try { if (s.info(id, ctx)) return s.name; } catch (e) { /* */ } } return null; };
  function finde(alts, ctx) {
    for (const a of alts) {
      if (a.includes("~")) {
        const [pre, wort] = a.split("~"); const w = wort.toLowerCase();
        for (const id of Z.PLATZ.keys()) if (id.startsWith(pre + ".")) { const i = infoAnders(id, ctx); if (i && String(i.name || "").toLowerCase().includes(w)) return id; }
        continue;
      }
      if (Z.wo(a)) return a;
    }
    return null;
  }
  // schon von einer anderen Schicht verbunden ? (ihr bezug nennt das Ziel)
  function schonBei(von, nach, ctx) {
    for (const s of andere()) if (s.bezug) {
      let r = []; try { r = s.bezug(von, ctx) || []; } catch (e) { r = []; }
      if (nach.every((n) => r.includes(n))) return s.name;
    }
    return null;
  }
  const AKTIV = new Map(); // id → { w, von, nach }
  let aufgeloest = false;
  function aufloesen(ctx) {
    if (aufgeloest) return; aufgeloest = true;
    W.forEach((w) => {
      const von = finde(w.von, ctx), nach = w.nach.map((alts) => finde(alts, ctx)).filter(Boolean);
      w.vonId = von; w.nachIds = nach;
      w.status = !von || !nach.length ? "fehlt" : schonBei(von, nach, ctx) ? "bei" : "gezeichnet";
      if (w.status === "bei") w.bei = schonBei(von, nach, ctx);
      if (w.status === "fehlt") w.fehlt = [!von ? w.von.join(" | ") : null, ...w.nach.filter((alts) => !finde(alts, ctx)).map((a) => a.join(" | "))].filter(Boolean);
      if (w.status === "gezeichnet") AKTIV.set(w.id, w);
    });
  }
  const scheitel = (a, b, h) => { const m = a.clone().add(b).multiplyScalar(0.5); m.y = Math.max(a.y, b.y) + h; return m; };
  const hoehe = (a, b) => Math.min(9, 2.5 + a.distanceTo(b) * 0.18);
  const P = (id, h = 1.2) => { const p = Z.wo(id); return p ? p.clone().setY((p.y || 0) + h) : null; };

  Z.schicht({
    name: "wechsel",
    plaetze(ctx) {
      aufloesen(ctx);
      for (const w of AKTIV.values()) { const a = P(w.vonId), b = P(w.nachIds[0]); if (!a || !b) continue; const s = scheitel(a, b, hoehe(a, b)); Z.platz(w.id, s.x, s.y, s.z); }
    },
    bauen(ctx) {
      aufloesen(ctx);
      const kopf = Z.wo("zw.tuerme") ? Z.wo("zw.tuerme").clone().setY((Z.wo("zw.tuerme").y || 0) + 12) : null;
      // AUTO : toutes les courbes en deux LineSegments (pleines colorées / gestrichelt grises) ; le clic passe par l'étiquette
      const voll = [], vollF = [], punkt = [];
      const FARB = { blitz: "z-blau", signal: "z-blau", karte: "zw-gold", hand: "zw-gold", stunde: "zw-gold", zug: "#C9D2DE", linie: "#9FB3CC" };
      for (const w of AKTIV.values()) if (w.auto) {
        const a = P(w.vonId), pz = Z.wo(w.id); if (!a || !pz) continue;
        const c = Z.farbe(FARB[w.art]);
        w.nachIds.forEach((nid) => { const b = P(nid); if (!b) return; const m = a.clone().add(b).multiplyScalar(0.5); m.y = Math.max(a.y, b.y) + hoehe(a, b);
          const k = new (T().QuadraticBezierCurve3)(a, m, b), pts = k.getPoints(14);
          for (let i = 1; i < pts.length; i += 1) { const ziel = w.code && !w.grau ? voll : punkt; ziel.push(pts[i - 1], pts[i]); if (ziel === voll) vollF.push(c, c); } });
        const o = new (T().Object3D)(); o.position.copy(pz);
        o.add(Z.label(Z.esc(w.name), 0, 0.4, 0, { k: w.id, lod: 5, cls: w.code && !w.grau ? "klein" : "klein grau" }));
        Z.kennung(o, w.id); Z.ebene(o, "abh"); ctx.gruppe.add(o);
      }
      if (voll.length) { const geo = new (T().BufferGeometry)().setFromPoints(voll); const col = []; vollF.forEach((c) => col.push(c.r, c.g, c.b)); geo.setAttribute("color", new (T().Float32BufferAttribute)(col, 3));
        const l = new (T().LineSegments)(geo, new (T().LineBasicMaterial)({ vertexColors: true, transparent: true, opacity: 0.75 })); ctx.gruppe.add(Z.ebene(l, "abh")); }
      if (punkt.length) { const l = new (T().LineSegments)(new (T().BufferGeometry)().setFromPoints(punkt), Z.linienMat(Z.farbe("z-nm"), { gestrichelt: true, deckkraft: 0.7 })); l.computeLineDistances(); ctx.gruppe.add(Z.ebene(l, "abh")); }
      for (const w of AKTIV.values()) {
        if (w.auto) continue;
        const g = new (T().Group)(); const a = P(w.vonId); if (!a) continue;
        const grau = !w.code;
        w.nachIds.forEach((nid, k) => {
          const b = P(nid); if (!b) return;
          const h = hoehe(a, b);
          if (w.art === "blitz") { g.add(Z.blitz(a.clone().setY(a.y + 3), b)); return; }
          if (w.art === "karte" && !grau) { g.add(Z.karte(a, b, { hoehe: h, start: k * 0.3 })); return; }
          if (w.art === "zug") {
            const gl = Z.gleis([[a.x, a.z], [(a.x + b.x) / 2, (a.z + b.z) / 2 + 0.01], [b.x, b.z]], { farbe: "#C9D2DE", gestrichelt: grau, breit: 0.5 }); g.add(gl);
            if (!grau) g.add(Z.zug(gl.userData.kurve, { farbe: "#C9D2DE", tempo: 0.03, start: (k * 0.37) % 1, wagen: 2 }));
            return;
          }
          if (w.art === "signal" && kopf && !grau) {
            g.add(Z.lichter(new (T().LineCurve3)(a, kopf), { farbe: "z-blau", anzahl: 3, tempo: 0.25, hebung: 0 }));
            g.add(Z.bogen(kopf, b, { farbe: "z-blau", hoehe: 1, deckkraft: 0.55 }));
            return;
          }
          const bog = Z.bogen(a, b, { farbe: grau ? "z-nm" : w.farbe || (w.art === "stunde" || w.art === "hand" ? "zw-gold" : "#9FB3CC"), hoehe: h, gestrichelt: grau, deckkraft: grau ? 0.7 : 0.8 });
          g.add(bog);
          if (w.art === "stunde" && !grau) g.add(Z.lichter(bog.userData.kurve, { anzahl: 3, tempo: 0.12, hebung: 0 }));
          if (w.art === "hand") g.add(Z.hand(b.x, b.y + 0.4, b.z, { gestrichelt: grau }));
        });
        const pz = Z.wo(w.id);
        if (pz) {
          g.add(Z.label(`${Z.esc(w.name)}`, pz.x, pz.y + 0.7, pz.z, { k: w.id, lod: 4, cls: grau ? "klein grau" : "klein" }));
        }
        Z.kennung(g, w.id); Z.ebene(g, "abh"); ctx.gruppe.add(g);
      }
    },
    bezug(id, ctx) {
      aufloesen(ctx);
      const w = AKTIV.get(id); if (w) return [w.vonId, ...w.nachIds];
      const r = []; for (const x of AKTIV.values()) if (x.vonId === id || x.nachIds.includes(id)) { r.push(x.id, x.vonId, ...x.nachIds); }
      return r;
    },
    info(id, ctx) {
      if (!/^ww\.\d+$/.test(id)) return null;
      aufloesen(ctx);
      const w = W.find((x) => x.id === id); if (!w) return null;
      const nm = (x) => (x ? ((infoAnders(x, ctx) || {}).name || x) : "—");
      const viertel = (x) => { const s = x && schichtVon(x, ctx); return s ? ` · Viertel ${s}` : ""; };
      const ziele = (w.nachIds || []).map(nm).join(", ") || "—";
      return {
        name: w.name, art: "Wechselwirkung zwischen Vierteln", gruppe: "Wechselwirkungen",
        zustand: w.code && !w.grau ? "ok" : "nm", zustandText: w.grau ? "grau: Lohn oder nicht gemessen" : w.code ? "im Code" : "im Konzept, noch nicht programmiert", lohn: false,
        satz: `${nm(w.vonId)} → ${w.was} → ${ziele}, ${w.ausl}.`,
        fakten: [...(w.gruppe ? [["Gruppe", w.gruppe]] : []), ["Von", nm(w.vonId) + viertel(w.vonId)], ["Nach", (w.nachIds || []).map((x) => nm(x) + viertel(x)).join(" · ") || "—"], ["Auslöser", w.ausl], ["Zeichen", w.code ? ZEICHEN[w.art] : "gestrichelt = im Konzept, noch nicht programmiert"], ["Inventar", w.inv]],
        datei: w.datei, funktion: w.funktion, register: [],
        // V9 (Agent D) : Kapitel, Ebene, Stand — eine Wechselwirkung gehört zur Ausbreitung (Kap. 13) und zu ihrer Grammatik
        kapitel: w.art === "karte" ? [13, 10] : w.art === "hand" ? [13, 14] : w.art === "blitz" ? [13, 2] : [13, 3],
        ebene: { blitz: "signale", signal: "signale", karte: "verteilung", hand: "autonomie", zug: "ablaeufe", stunde: "kette", linie: "kette" }[w.art] || "kette",
        programmiert: !!w.code && !w.grau,
      };
    },
  });

  // « Warum? » : die Kette der Ursachen bis zum ersten Ereignis (K Kap. 5, Beispiel der Checkliste S8)
  Z.szenario({ id: "warum", titel: "Warum? und harte Fälle · LN zu spät", schritte: [
    { t: "Fr 06:10", text: "Krankmeldung am Freitag: eine Störung trifft die Schicht (erfunden).", licht: ["rk.stoerung", "prof.mitarbeiter", "bed.person_regel", "kette.abwesenheit"], effekte: [{ art: "blitz", nach: "g3" }] },
    { t: "Fr 07:00", text: "Der Sakra vor Ort wird gewechselt: Ersatz eingesetzt.", licht: ["kette.abwesenheit", "prof.einsatzleiter", "prof.sakra", "g4"], effekte: [{ art: "karte", von: "kette.abwesenheit", nach: "prof.einsatzleiter" }] },
    { t: "Mo 08:00", text: "Die Unterschrift auf dem LN fehlt: das Glied „Nachgewiesen“ wartet.", licht: ["g5", "prof.sakra", "prof.lnb"], effekte: [{ art: "signal", von: "g5" }] },
    { t: "Di 09:00", text: "Warum? LN zu spät ← Unterschrift fehlt ← Sakra gewechselt ← Krankmeldung am Freitag.", licht: ["g5", "g4", "g3", "rk.stoerung", "prof.lnb"], effekte: [{ art: "karte", von: "g5", nach: "prof.lnb" }] },
  ] });

  Z.WECHSEL = W; // für den Prüfstand (stadt-pruefen.cjs)
})();
