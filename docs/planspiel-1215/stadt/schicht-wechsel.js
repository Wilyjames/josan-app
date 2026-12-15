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
    { inv: "I020", name: "Soll straffen oder ersetzen", von: ["rk.ziel"], nach: [["prof.chefin"]], art: "karte", code: false, was: "Vorschlag, ein 4 Wochen gehaltenes Soll zu straffen, oder Meldung eines nie erreichten Solls mit Ursache", ausl: "4 Wochen gehalten / nie erreicht", datei: "src/modules/zwillingRegler/etape4/profilRegelkreis.js", funktion: "im Konzept (K Kap. 4)", s: "regler" },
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
  ];
  W.forEach((w, i) => { w.id = `ww.${i + 1}`; });

  // >>> AUTO — généré depuis inventar/inventar.json par le banc (wechsel-kandidaten.json) : interactions entre deux
  // couches que les autres couches ne relient pas. [inventaire, groupe, von, [nach], was, Auslöser, status, Zeichen, Quelle]
  const AUTO = [];
  // <<< AUTO
  const zeichenAus = (z) => (/Blitz/i.test(z) ? "blitz" : /Karte/i.test(z) ? "karte" : /Hand/i.test(z) ? "hand" : /Zug|Wagen/i.test(z) ? "zug" : /steigt|Signal|Turm/i.test(z) ? "signal" : /gold|Licht|Stunde/i.test(z) ? "stunde" : "linie");
  AUTO.forEach(([inv, gruppe, von, nach, was, ausl, st, z, q]) => {
    const kurz = String(was).replace(/\s+/g, " ").slice(0, 34) + (String(was).length > 34 ? " …" : "");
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
            g.add(Z.lichter(new (T().LineCurve3)(a, kopf), { farbe: "z-blau", anzahl: 5, tempo: 0.25, hebung: 0 }));
            g.add(Z.bogen(kopf, b, { farbe: "z-blau", hoehe: 1, deckkraft: 0.55 }));
            return;
          }
          const bog = Z.bogen(a, b, { farbe: grau ? "z-nm" : w.farbe || (w.art === "stunde" || w.art === "hand" ? "zw-gold" : "#9FB3CC"), hoehe: h, gestrichelt: grau, deckkraft: grau ? 0.7 : 0.8 });
          g.add(bog);
          if (w.art === "stunde" && !grau) g.add(Z.lichter(bog.userData.kurve, { anzahl: 6, tempo: 0.12, hebung: 0 }));
          if (w.art === "hand") g.add(Z.hand(b.x, b.y + 0.4, b.z, { gestrichelt: grau }));
        });
        const pz = Z.wo(w.id);
        if (pz) {
          g.add(Z.kugel(pz.x, pz.y, pz.z, 0.32, grau ? "z-nm" : w.art === "blitz" ? "z-blau" : w.art === "hand" || w.art === "stunde" ? "zw-gold" : "#9FB3CC", { deckkraft: grau ? 0.6 : undefined }));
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
      };
    },
  });

  // « Warum? » : die Kette der Ursachen bis zum ersten Ereignis (K Kap. 5, Beispiel der Checkliste S8)
  Z.szenario({ id: "warum", titel: "Warum? LN zu spät", schritte: [
    { t: "Fr 06:10", text: "Krankmeldung am Freitag: eine Störung trifft die Schicht (erfunden).", licht: ["rk.stoerung", "prof.mitarbeiter", "bed.person_regel", "kette.abwesenheit"], effekte: [{ art: "blitz", nach: "g3" }] },
    { t: "Fr 07:00", text: "Der Sakra vor Ort wird gewechselt: Ersatz eingesetzt.", licht: ["kette.abwesenheit", "prof.einsatzleiter", "prof.sakra", "g4"], effekte: [{ art: "karte", von: "kette.abwesenheit", nach: "prof.einsatzleiter" }] },
    { t: "Mo 08:00", text: "Die Unterschrift auf dem LN fehlt: das Glied „Nachgewiesen“ wartet.", licht: ["g5", "prof.sakra", "prof.lnb"], effekte: [{ art: "signal", von: "g5" }] },
    { t: "Di 09:00", text: "Warum? LN zu spät ← Unterschrift fehlt ← Sakra gewechselt ← Krankmeldung am Freitag.", licht: ["g5", "g4", "g3", "rk.stoerung", "prof.lnb"], effekte: [{ art: "karte", von: "g5", nach: "prof.lnb" }] },
  ] });

  Z.WECHSEL = W; // für den Prüfstand (stadt-pruefen.cjs)
})();
