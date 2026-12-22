// ============================================================
//  C2-PLAN-QUELLEN · 22.12.2026 — LES CHEMINS DE DÉPÔT D'AUJOURD'HUI : Belege, Fotos, Dokumente, du téléphone au bureau (H.4).
//  LA source pour toute la ville : une fenêtre qui montre un dépôt lit cette table, elle n'en recopie rien. Relevé du code du 22.12.2026.
//  Contrôle : scripts/c2-plan-heute/stand.mjs --pruefen rougit si l'app a un champ de fichier absent d'ici, ou l'inverse.
//  weg(id, nom de l'app, domaine de la ville, qui dépose, appareil, qui prüft, niveaux, fichiers) ; les niveaux sont ceux que LA DONNÉE
//  distingue vraiment : e erhalten · z zugeordnet · p geprüft · a angenommen · x le fichier est lu puis PAS gardé.
//  La paie n'y est pas : Lohnabrechnung et Stunden-Reklamation sont seulement nommées dans NICHT_GEZEIGT.
// ============================================================
export const STUFEN = Object.freeze({ e: "erhalten", z: "zugeordnet", p: "geprüft", a: "angenommen" });
const weg = (id, name, domaene, wer, geraet, prueft, stufen, dateien) => Object.freeze({ id, name, domaene, wer: Object.freeze(wer), geraet, prueft: Object.freeze(prueft), stufen, bleibt: stufen !== "x", dateien: Object.freeze(dateien) });

export const BELEG_WEGE = Object.freeze([
  weg("tankbeleg", "Tankbeleg", "kraftstoff", ["mitarbeiter"], "Handy", ["kraftstoff", "chefin"], "ezp", ["maB3/TankBlattBeleg.jsx", "kraftstoff/components/MeineAnfragen.jsx"]),
  weg("tankbeleg-weiterer", "Weiterer Tankbeleg", "kraftstoff", ["mitarbeiter"], "Handy", ["kraftstoff", "chefin"], "ezp", ["kraftstoff/components/Teilbelege.jsx"]),
  weg("notfall-tankung", "Notfall-Tankung (Beleg)", "kraftstoff", ["mitarbeiter"], "Handy", ["kraftstoff", "chefin"], "ea", ["maB3/TankNachtraeglich.jsx"]),
  weg("kraftstoff-anfrage-dokument", "Dokument zur Kraftstoff-Anfrage", "kraftstoff", ["mitarbeiter"], "Handy", ["kraftstoff", "chefin"], "ea", ["kraftstoff/components/KraftstoffAnfrage.jsx"]),
  weg("tankbeleg-stellvertretend", "Beleg für Mitarbeiter hochladen", "kraftstoff", ["kraftstoff", "chefin"], "Büro", ["kraftstoff", "chefin"], "ezp", ["kraftstoff/components/BelegStellvertretend.jsx"]),
  weg("tankbeleg-buero", "Tankbeleg zur Baustelle", "kraftstoff", ["chefin", "teamleiter", "kraftstoff", "lnb"], "Büro", ["kraftstoff", "chefin"], "ezp", ["dateien/components/BaustellenPostfach.jsx"]),
  weg("ln-mitarbeiter", "Unterschriebener Leistungsnachweis", "berichte", ["mitarbeiter"], "Handy", ["lnb", "chefin"], "eza", ["maDesign2/plan/Plan.jsx", "ln/components/SakraLnBereich.jsx"]),
  weg("ln-buero-upload", "Leistungsnachweis hochladen (Büro)", "berichte", ["lnb", "chefin", "teamleiter"], "Büro", ["lnb", "chefin"], "eza", ["ln/components/LnManagementView.jsx", "dateien/components/BaustellenPostfach.jsx"]),
  weg("ln-papier", "Papier-Leistungsnachweis", "berichte", ["chefin", "lnb"], "Büro", ["lnb", "chefin"], "eza", ["ln/components/LnPostfach.jsx"]),
  weg("ln-mail-ruecklauf", "LN-Rücklauf per E-Mail", "projekte", ["extern"], "Büro", ["lnb", "chefin"], "ez", []),
  weg("dokument-rueckgabe", "Unterschriebene Rückgabe", "berichte", ["chefin", "teamleiter", "einsatzleiter", "lnb", "kraftstoff", "fuhrpark", "verwaltung", "lohn"], "Büro", ["chefin"], "eza", ["dateien/components/DokumentAnsicht.jsx"]),
  weg("baustellen-foto", "Baustellen-Foto", "baustelle", ["chefin", "teamleiter", "einsatzleiter"], "Büro", [], "ez", ["dateien/components/BaustellenPostfach.jsx"]),
  weg("bautagebuch-foto", "Foto im Bautagebuch", "berichte", ["mitarbeiter"], "Handy", [], "ez", ["bautagebuch/components/BautagebuchEintrag.jsx"]),
  weg("au-bescheinigung", "AU-Bescheinigung (mit Krankmeldung)", "antraege", ["mitarbeiter"], "Handy", ["einsatzleiter", "chefin", "teamleiter"], "ea", ["ma-einreichen/MaC2Einreichen.jsx"]),
  weg("au-nachgereicht", "AU nachreichen", "antraege", ["mitarbeiter"], "Handy", [], "e", ["abwesenheit/components/MaAuNachreichen.jsx"]),
  weg("au-buero", "AU nachreichen (Büro)", "antraege", ["chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "verwaltung", "lohn"], "Büro", [], "e", ["abwesenheit/components/AbwesenheitenView.jsx"]),
  weg("urlaubsantrag-dokument", "Dokument zum Urlaubsantrag", "antraege", ["mitarbeiter"], "Handy", ["chefin", "teamleiter", "verwaltung"], "ea", ["src/legacy/App.jsx"]),
  weg("sonstiges-anliegen", "Foto / Dokument zum Anliegen", "antraege", ["mitarbeiter"], "Handy", ["chefin", "teamleiter"], "ea", ["ma-einreichen/MaC2Einreichen.jsx"]),
  weg("vorschuss-tausch-dokument", "Dokument zu Vorschuss oder Tausch", "antraege", ["mitarbeiter"], "Handy", ["chefin", "einsatzleiter", "teamleiter"], "ea", ["antraege/components/MaSonstigeAntraege.jsx", "ma-einreichen/MaC2Einreichen.jsx"]),
  weg("nachweis-mitarbeiter", "Meine Nachweise (Schein, Zertifikat)", "verwaltung", ["mitarbeiter"], "Handy", ["verwaltung", "chefin"], "ep", ["ma-profil/ProfilMaquette.jsx"]),
  weg("medizinisches-dokument", "Medizinisches Dokument", "verwaltung", ["verwaltung", "chefin"], "Büro", ["verwaltung", "chefin"], "ep", ["verwaltung/components/VerwaltungBereich.jsx"]),
  weg("arbeitsunfall-foto", "Foto zum Arbeitsunfall", "qm", ["mitarbeiter"], "Handy", ["verwaltung", "chefin"], "ep", ["arbeitsunfall/components/ArbeitsunfallMelden.jsx"]),
  weg("fahrzeug-protokoll", "Übergabeprotokoll Fahrzeug (Fotos und Unterschrift)", "fuhrpark", ["mitarbeiter", "fuhrpark", "chefin"], "beide", [], "ez", ["fuhrpark/components/FahrzeugProtokollSheet.jsx", "fuhrpark/josanSheet.jsx"]),
  weg("panne-foto", "Foto zur Panne", "fuhrpark", ["mitarbeiter"], "Handy", ["fuhrpark", "chefin"], "ez", ["ma-profil/ProfilMaquette.jsx"]),
  weg("schaden-foto", "Foto zum Schaden / Unfall", "fuhrpark", ["mitarbeiter"], "Handy", ["fuhrpark", "chefin"], "ez", ["fuhrpark/components/SchadenMelden.jsx"]),
  weg("fahrzeug-ereignis-anhang", "Anhang zum Fahrzeug-Ereignis", "fuhrpark", ["fuhrpark", "chefin"], "Büro", [], "ez", ["fuhrpark/components/FuhrparkBereich.jsx"]),
  weg("reparatur-rechnung", "Reparatur-Rechnung zur Panne", "fuhrpark", ["fuhrpark", "chefin"], "Büro", ["chefin"], "ez", ["fuhrpark/components/FuhrparkBereich.jsx"]),
  weg("fahrzeug-dokument", "Fahrzeug-Dokument (Schein, TÜV, Versicherung, ADAC)", "fuhrpark", ["fuhrpark", "chefin"], "Büro", [], "ez", ["fuhrpark/components/FuhrparkBereich.jsx"]),
  weg("material-uebergabe-foto", "Foto zum Material-Empfang", "material", ["mitarbeiter"], "Handy", [], "eza", ["maB3/MaterialBlattUebergabe.jsx", "material/components/MaterialFotoAnhang.jsx"]),
  weg("material-rueckgabe-foto", "Foto der Material-Rückgabe", "material", ["mitarbeiter"], "Handy", ["material", "einsatzleiter", "chefin"], "eza", ["material/components/MaterialMaBereich.jsx"]),
  weg("material-ausgabe-ablagefoto", "Foto des Ablageorts (Material-Ausgabe)", "material", ["material", "einsatzleiter", "chefin"], "beide", [], "eza", ["material/components/MaterialAktionSheet.jsx", "material/components/AusgabeArtWahl.jsx"]),
  weg("material-transfer-beleg", "Beleg zum Material-Transfer", "material", ["material", "einsatzleiter", "chefin"], "Büro", [], "eza", ["material/components/MaterialVerfolgung.jsx"]),
  weg("material-verlust-foto", "Foto zum Material-Verlust", "material", ["mitarbeiter", "material", "einsatzleiter", "chefin"], "beide", ["material", "einsatzleiter", "chefin"], "ea", ["material/components/MaterialFotoAnhang.jsx"]),
  weg("mietschein", "Mietschein", "material", ["material", "einsatzleiter", "chefin"], "Büro", [], "ez", ["material/components/MaterialMiete.jsx"]),
  weg("unterkunft-protokoll-foto", "Fotos zum Einzugs-/Auszugsprotokoll", "unterkunft", ["unterkunft", "verwaltung", "einsatzleiter", "chefin"], "Büro", [], "ez", ["unterkunft/components/KautionSchluessel.jsx"]),
  weg("abweichung-foto", "Foto zur Abweichung", "qm", ["mitarbeiter"], "Handy", ["qm", "chefin", "teamleiter", "einsatzleiter"], "ep", ["audit/components/MaAbweichungMelden.jsx"]),
  weg("kontrolle-mangel-foto", "Foto zum Mangel (Baustellenkontrolle)", "qm", ["chefin", "teamleiter", "qm", "einsatzleiter", "lnb", "kraftstoff", "fuhrpark", "verwaltung", "lohn"], "beide", ["qm", "chefin"], "ez", ["projekte/components/KontrolleErfassung.jsx"]),
  weg("nachtrag-nachweis", "Nachweis zum Nachtrag", "projekte", ["projektmanager", "chefin"], "Büro", ["chefin"], "eza", ["projekte/components/NachtragNachweis.jsx", "projekte/components/NachtragTerrainKarte.jsx"]),
  weg("mehrleistung-foto", "Fotos zur Mehrleistung", "projekte", ["projektmanager", "chefin"], "beide", ["projektmanager"], "ea", ["projekte/components/MehrleistungMelden.jsx"]),
  weg("tagesbericht-anhang", "Anhang zum Tagesbericht", "berichte", ["buero"], "beide", [], "ez", ["tagesbericht/components/AnhaengeBlock.jsx"]),
  weg("chat-anhang", "Anhang im Chat", "kommunikation", ["mitarbeiter"], "Handy", [], "e", ["maTeamB1/TeamFil.jsx", "chat/components/MaChatSchichten.jsx"]),
  weg("team-datei", "Datei im Team-Chat (Büro)", "kommunikation", ["buero"], "beide", [], "e", ["dispoteam/components/DispoTeamPanel.jsx", "dispoteam/komm/KommTeam.jsx"]),
  weg("aushang-anhang", "Anhang zum Aushang (Schwarzes Brett)", "kommunikation", ["chefin", "teamleiter", "einsatzleiter", "material", "unterkunft", "verwaltung", "projektmanager"], "Büro", [], "e", ["anschlaege/components/SchwarzesBrett.jsx"]),
  weg("aufgabe-anhang", "Anhang zur Aufgabe", "kommunikation", ["buero"], "Büro", [], "ez", ["koordination/components/TeamleiterBereich.jsx", "todo/components/TodoEcke.jsx"]),
  weg("bericht-anlage", "Anlage zum Bericht an die Leitung", "kommunikation", ["buero"], "Büro", ["chefin"], "ez", ["todo/components/TodoEcke.jsx", "koordination/components/BerichtLeser.jsx"]),
  weg("kosten-beleg", "Beleg zur Kostenposition", "verwaltung", ["verwaltung", "chefin"], "Büro", [], "ez", ["verwaltung/components/VerwaltungBereich.jsx"]),
  weg("urlaubsantrag-vorlage", "Urlaubsantrag-Vorlage", "verwaltung", ["verwaltung", "chefin"], "Büro", [], "e", ["verwaltung/components/VerwaltungBereich.jsx"]),
  weg("rechnungsausgang-import", "Rechnungsausgang (Import)", "finanzen", ["lohn", "lnb", "chefin", "teamleiter", "statistiker"], "Büro", [], "x", ["lohn/components/RechnungsausgangImport.jsx", "src/legacy/App.jsx"]),
  weg("wochenplan-excel-import", "Excel importieren (Wochenplan)", "wochenplan", ["buero"], "Büro", [], "x", ["src/legacy/App.jsx"]),
  weg("projekt-lv-import", "LV / Mengenermittlung importieren", "projekte", ["projektmanager", "chefin", "statistiker"], "Büro", [], "x", ["projekte/components/NachtragModellPanel.jsx", "projekte/components/LvDbPanel.jsx"]),
  weg("sicherungsplan", "Sicherungsplan und Lageplan lesen", "projekte", ["buero"], "Büro", [], "x", ["projektierung/components/ProjektierungBereich.jsx", "projektierung/components/LageplanAbschnitt.jsx", "projektierung/components/ErgebnisSeite.jsx"]),
  weg("betra-la", "Betra oder La lesen", "projekte", ["buero"], "Büro", [], "x", ["projektierung/components/BetraAbschnitt.jsx", "projektierung/components/LfAbschnitt1.jsx"]),
  weg("projektierung-dossier-import", "Projektierungs-Dossier importieren", "projekte", ["buero"], "Büro", [], "x", ["projektierung/components/AustauschAbschnitt.jsx"]),
]);

/** Les champs de fichier de l'app qui ne sont pas une pièce de la ville : fichier → raison. */
export const NICHT_GEZEIGT = Object.freeze({
  "ma/MaPlan.jsx": "früherer Bildschirm, ersetzt durch maDesign2/plan/Plan.jsx",
  "zeitMeldung/ZeitMeldung.jsx": "Lohn: Beleg zur Stunden-Reklamation",
  "diagnose/components/DiagnoseView.jsx": "Sicherung der App",
  "chat/components/TeamGruppen.jsx": "Gruppenbild",
  "dispoteam/komm/NeueGruppe.jsx": "Gruppenbild",
  "dispoteam/komm/DispoGruppeProfil.jsx": "Gruppenbild",
  "projektierung/lageplanVorher/LageplanAbschnitt.jsx": "früherer Bildschirm des Lageplans",
});
