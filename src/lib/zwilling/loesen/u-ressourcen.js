// ============================================================
//  DER ZWILLING LÖST · KRAFTSTOFF, FUHRPARK, MATERIAL (A4, 24.12.2026 ; Chef 23:08) — `beleg` (die anderen Wege), `pruefen`, `fahrzeug`, `uebernahme`, `bestand`, `material`, `lager`, `rueckgabe`, `defekt`, dazu TÜV und Führerschein in `termin`. PUR.
//  Die Türen stehen in u-ressourcen-tueren.js ; sie rufen die Türen, die Wily schon hat (assistent/handelnRessourcen.js), mit denselben Prüfungen und demselben Weg zurück.
//  Dinge der Stadt : anfrage:<id> · rueckgabe:<id> · fahrzeug:<id> · panne:<id> · schein:<Person> · artikel:<id> · psa:<id> · bedarf:<Baustelle>|<Artikel> · nichterhalten:<id> · draussen:<Artikel>:<Ort> · miete:<id> · defekt:<Artikel> · verlust:<id>
//  Trägt das Ding seinen Grund (`grund`), so stehen nur die Wege da, die dazu passen ; ohne Grund alle, und die Tür sagt, was nicht passt.
//  An Lexoffice geht von hier nichts.
// ============================================================
const txt = (v) => String(v == null ? "" : v).trim(), n1 = (n, ein, viele) => (n === 1 ? ein : viele(n));
export const teile = (d) => { const m = /^([a-zäöü-]+):([\s\S]+)$/u.exec(txt(d && typeof d === "object" ? d.id : d)); return m ? { art: m[1], id: m[2] } : { art: "", id: "" }; };
const art = (...a) => (d) => a.includes(teile(d).art), mit = (a, re) => (d) => a.includes(teile(d).art) && (!txt(d && d.grund) || re.test(d.grund)), ohne = (a, re) => (d) => a.includes(teile(d).art) && !(txt(d && d.grund) && re.test(d.grund));
const args = (dinge, { eingabe = "" } = {}) => ({ dinge: dinge.map((d) => d.id), namen: Object.fromEntries(dinge.filter((d) => txt(d.name)).map((d) => [d.id, txt(d.name)])), eingabe });
const satz = (s) => () => s, leute = (dinge) => new Set(dinge.flatMap((d) => (d.leute && d.leute.length ? d.leute : d.namen || []))).size;

const TUEV = /TÜV/u, POLICE = /Versicherung/u, WERK = /Werkstatt|stillgelegt|Panne|Reparatur/iu, SCHEIN = /Führerschein/u, UEB = /Übernahme/u, FZ = ["fahrzeug"];
const KF = { recht: ["kraftstoff"], args }, FP = { recht: ["fuhrpark"], args }, MT = { recht: ["material"], args }, PSA = { recht: ["verwaltung"], args };
const tag = (wort, vor) => ({ art: "tag", wort, ...(vor ? { vor } : {}) }), zahl = (wort) => ({ art: "zahl", wort }), text = (wort, vor) => ({ art: "text", wort, ...(vor ? { vor } : {}) });

/** Annehmen und ablehnen einer Rückgabe : dieselben Knöpfe unter « Prüfung » und unter « Rückgabe ». */
const RUECK = (u) => [
  { ...MT, id: `${u}-rueckgabe-annehmen`, ursache: u, passt: ohne(["rueckgabe"], /geht nicht/u), haupt: true, einzeln: true, porte: "rsRueckgabeAnnehmen", knopf: (n) => n1(n, "Rückgabe annehmen", (z) => `${z} Rückgaben annehmen`), wirkung: (n) => `Das Material geht zurück ins Lager, und ${n === 1 ? "die Person bekommt" : "die Personen bekommen"} eine Nachricht.` },
  { ...MT, id: `${u}-rueckgabe-ablehnen`, ursache: u, passt: art("rueckgabe"), haupt: false, einzeln: true, porte: "rsRueckgabeAblehnen", eingabe: text("Grund", "Die Menge stimmt nicht"), knopf: (n) => n1(n, "Rückgabe ablehnen", (z) => `${z} Rückgaben ablehnen`), wirkung: satz("Das Material zählt weiter bei der Person. Sie bekommt den Grund als Nachricht.") },
];

export const LOESUNGEN = Object.freeze([
  // --- Tankbeleg fehlt : erinnern steht bei JUMEAU-1, hier die anderen Wege
  { ...KF, id: "beleg-selbst", ursache: "beleg", passt: art("anfrage"), haupt: false, einzeln: true, nurEinzeln: true, porte: "rsBelegSelbst", knopf: satz("Beleg selbst eintragen"), wirkung: satz("Du hast den Beleg schon, zum Beispiel per WhatsApp: Foto und Betrag eintragen, fertig.") },
  { ...KF, id: "beleg-verloren", ursache: "beleg", passt: art("anfrage"), haupt: false, einzeln: true, nurEinzeln: true, porte: "rsBelegVerloren", eingabe: text("Wie ist er verloren gegangen?"), knopf: satz("Als verloren eintragen"), wirkung: satz("Es kommt keine Erinnerung mehr, und es entsteht keine Schuld.") },
  { ...KF, id: "beleg-nachricht", ursache: "beleg", passt: art("anfrage"), haupt: false, einzeln: true, porte: "rsBelegFrage", eingabe: text("Nachricht", "Bitte schick mir den Tankbeleg. Wenn du ihn nicht mehr hast, schreib mir kurz."), knopf: (n) => n1(n, "Nachricht schreiben", (z) => `Bei ${z} Belegen nachfragen`), wirkung: satz("Die Nachricht steht bei der Person direkt am Tankbeleg.") },

  // --- Wartet auf eine Prüfung
  { ...KF, id: "pruefen-beleg-freigeben", ursache: "pruefen", passt: art("anfrage"), haupt: true, einzeln: true, porte: "rsBelegFreigeben", knopf: (n) => n1(n, "Beleg ansehen und freigeben", (z) => `${z} Belege ansehen und freigeben`), wirkung: (n) => n1(n, "Der Beleg geht auf. Danach sagst du Ja oder Nein.", () => "Die Belege gehen nacheinander auf. Zu jedem sagst du Ja oder Nein.") },
  { ...KF, id: "pruefen-beleg-ablehnen", ursache: "pruefen", passt: art("anfrage"), haupt: false, einzeln: true, nurEinzeln: true, porte: "rsBelegAblehnen", knopf: satz("Beleg ablehnen"), wirkung: satz("Die Person bekommt den Grund als Nachricht und lädt einen neuen Beleg hoch."), eingabe: { art: "wahl", wort: "Grund", wahl: () => [["unleserlich", "Unleserlich"], ["falsche Transaktion", "Gehört zu einer anderen Fahrt"], ["Betrag oder Datum passt nicht", "Betrag oder Datum passt nicht"], ["doppelt", "Doppelt"]] } },
  { ...KF, id: "pruefen-beleg-fragen", ursache: "pruefen", passt: art("anfrage"), haupt: false, einzeln: true, nurEinzeln: true, porte: "rsBelegFrage", eingabe: text("Deine Frage", "Bitte schick mir den Kilometerstand zu deinem Tankbeleg."), knopf: satz("Nachfragen"), wirkung: satz("Die Frage steht bei der Person direkt am Tankbeleg. Der Beleg wartet weiter.") },
  ...RUECK("pruefen"),

  // --- Fahrzeug : TÜV, Versicherung, Werkstatt, Führerschein des Fahrers
  { ...FP, id: "fahrzeug-tuev", ursache: "fahrzeug", passt: mit(FZ, TUEV), haupt: true, einzeln: true, nurEinzeln: true, porte: "rsTuev", eingabe: tag("TÜV gültig bis"), knopf: satz("Neuen TÜV eintragen"), wirkung: satz("Mit dem neuen Datum ist das Fahrzeug wieder frei zum Fahren.") },
  { ...FP, id: "fahrzeug-versicherung", ursache: "fahrzeug", passt: mit(FZ, POLICE), haupt: true, einzeln: true, nurEinzeln: true, porte: "rsVersicherung", eingabe: [{ id: "bis", ...tag("Versichert bis") }, { id: "nummer", frei: true, ...text("Nummer, nur bei neuem Vertrag") }], knopf: satz("Versicherung eintragen"), wirkung: satz("Verlängert den Vertrag bis zu diesem Tag. Mit einer Nummer wird es ein neuer Vertrag.") },
  { ...FP, id: "fahrzeug-bereit", ursache: "fahrzeug", passt: mit(["fahrzeug", "panne"], WERK), haupt: true, einzeln: true, porte: "rsFahrzeugBereit", knopf: (n) => n1(n, "Ist wieder fahrbereit", (z) => `${z} sind wieder fahrbereit`), wirkung: satz("Die Panne wird abgeschlossen, und das Fahrzeug kann wieder vergeben werden.") },
  { ...FP, id: "fahrzeug-schein", ursache: "fahrzeug", passt: mit(["fahrzeug", "schein"], SCHEIN), haupt: true, einzeln: true, porte: "rsScheinFragen", knopf: (n) => n1(n, "Nach dem Führerschein fragen", (z) => `Bei ${z} Personen nach dem Führerschein fragen`), wirkung: satz("Wer das Fahrzeug fährt, bekommt eine Nachricht: Führerschein bitte beim Fuhrpark zeigen.") },
  { ...FP, id: "fahrzeug-unterschrift", ursache: "fahrzeug", passt: mit(FZ, UEB), haupt: true, einzeln: true, porte: "rsUebernahmeErinnern", knopf: (n) => n1(n, "An die Unterschrift erinnern", (z) => `${z} Personen an die Unterschrift erinnern`), wirkung: satz("Wer das Fahrzeug fährt, bekommt eine Nachricht: Übernahme bitte unterschreiben.") },
  { ...FP, id: "fahrzeug-tauschen", ursache: "fahrzeug", passt: ohne(FZ, UEB), haupt: false, einzeln: true, nurEinzeln: true, porte: "rsFahrzeugTauschen", eingabe: { art: "wahl", wort: "Fahrzeug", quelle: "rsFreieFahrzeuge" }, knopf: satz("Anderes Fahrzeug geben"), wirkung: satz("Wer dieses Fahrzeug fährt, bekommt ab heute das andere. Dieses hier ist dann frei.") },
  { ...FP, id: "fahrzeug-werkstatt", ursache: "fahrzeug", passt: mit(FZ, /TÜV|Versicherung/u), haupt: false, einzeln: true, porte: "rsFahrzeugWerkstatt", knopf: (n) => n1(n, "In die Werkstatt geben", (z) => `${z} in die Werkstatt geben`), wirkung: satz("Das Fahrzeug steht auf „Werkstatt“ und wird bis dahin nicht vergeben.") },

  // --- Übernahme nicht unterschrieben
  { ...FP, id: "uebernahme-erinnern", ursache: "uebernahme", passt: art("fahrzeug"), haupt: true, einzeln: true, porte: "rsUebernahmeErinnern", knopf: (n, d) => n1(n, "Jetzt erinnern", (z) => `${leute(d) || z} Personen jetzt erinnern`), wirkung: satz("Wer das Fahrzeug fährt, bekommt eine Nachricht: Übernahme bitte unterschreiben.") },
  { ...FP, id: "uebernahme-weg", ursache: "uebernahme", passt: art("fahrzeug"), haupt: false, einzeln: true, nurEinzeln: true, porte: "rsFahrzeugWeg", knopf: satz("Fahrzeug wieder freigeben"), wirkung: satz("Die Person hat das Fahrzeug doch nicht. Es ist danach frei.") },

  // --- Bestand zu klein
  { ...MT, id: "bestand-bestellen", ursache: "bestand", passt: art("artikel"), haupt: true, einzeln: true, porte: "rsBestellAufgabe", knopf: (n) => n1(n, "Nachbestellen", (z) => `${z} Artikel nachbestellen`), wirkung: satz("Es wird eine Aufgabe für das Material, mit jedem Artikel und der Menge, die fehlt. Beim Händler bestellt die App nicht selbst.") },
  { ...MT, id: "bestand-lieferung", ursache: "bestand", passt: art("artikel"), haupt: false, einzeln: true, nurEinzeln: true, porte: "rsLieferung", eingabe: zahl("Wie viele sind gekommen?"), knopf: satz("Lieferung ist da"), wirkung: satz("Die Menge kommt zum Bestand dazu.") },
  { ...MT, id: "bestand-gezaehlt", ursache: "bestand", passt: art("artikel"), haupt: false, einzeln: true, nurEinzeln: true, porte: "rsGezaehlt", eingabe: zahl("Wie viele liegen im Lager?"), knopf: satz("Neu gezählt"), wirkung: satz("Setzt den Bestand auf das, was wirklich da liegt. Ausgegebenes zählt weiter mit.") },
  { ...MT, id: "bestand-mindest", ursache: "bestand", passt: art("artikel"), haupt: false, einzeln: true, nurEinzeln: true, porte: "rsMindest", eingabe: zahl("Mindestens im Lager"), knopf: satz("Mindestbestand ändern"), wirkung: satz("Ab dieser Zahl meldet sich der Artikel wieder.") },
  { ...PSA, id: "bestand-psa-bestellt", ursache: "bestand", passt: art("psa"), haupt: true, einzeln: true, porte: "rsPsaBestellt", knopf: (n) => n1(n, "Als bestellt eintragen", (z) => `${z} Artikel als bestellt eintragen`), wirkung: satz("Trägt die Menge, die bis zum Mindestbestand fehlt, als Bestellung ein. Beim Händler bestellst du selbst.") },
  { ...PSA, id: "bestand-psa-da", ursache: "bestand", passt: art("psa"), haupt: false, einzeln: true, nurEinzeln: true, porte: "rsPsaBestand", eingabe: zahl("Wie viele sind da?"), knopf: satz("Neu gezählt"), wirkung: satz("Setzt den Bestand auf diese Zahl.") },

  // --- Material fehlt auf der Baustelle
  { ...MT, id: "material-geben", ursache: "material", passt: art("nichterhalten"), haupt: true, einzeln: true, porte: "rsMeldungAusgeben", knopf: (n) => n1(n, "Jetzt ausgeben", (z) => `${z}-mal jetzt ausgeben`), wirkung: satz("Bucht die gemeldete Menge aus dem Lager an die Person, die sie vermisst. Damit ist die Meldung erledigt.") },
  { ...MT, id: "material-da", ursache: "material", passt: art("nichterhalten"), haupt: false, einzeln: true, porte: "rsMeldungWeg", knopf: (n) => n1(n, "Ist doch angekommen", (z) => `${z} sind doch angekommen`), wirkung: satz("Nimmt die Meldung zurück. Am Bestand ändert sich nichts.") },
  { ...MT, id: "material-bestellen", ursache: "material", passt: art("bedarf"), haupt: true, einzeln: true, porte: "rsBestellAufgabe", knopf: (n) => n1(n, "Fehlende Menge bestellen", (z) => `Für ${z} Stellen bestellen`), wirkung: satz("Es wird eine Aufgabe für das Material, mit Artikel, fehlender Menge und Baustelle. Beim Händler bestellt die App nicht selbst.") },
  { ...MT, id: "material-umbuchen", ursache: "material", passt: art("bedarf"), haupt: false, einzeln: true, nurEinzeln: true, porte: "rsUmbuchen", eingabe: { art: "wahl", wort: "Von welcher Baustelle?", quelle: "rsUmbuchenWahl" }, knopf: satz("Von anderer Baustelle holen"), wirkung: satz("Bucht die fehlende Menge auf diese Baustelle um. Wer dort eingeteilt ist, nimmt sie an und bekommt Bescheid.") },
  { ...MT, id: "material-rest", ursache: "material", passt: art("bedarf"), haupt: false, einzeln: true, porte: "rsAusgeben", knopf: satz("Ausgeben, was da ist"), wirkung: satz("Gibt aus, was im Lager liegt. Der Rest fehlt weiter.") },

  // --- Ausgabe aus dem Lager fehlt
  { ...MT, id: "lager-ausgeben", ursache: "lager", passt: art("bedarf"), haupt: true, einzeln: true, porte: "rsAusgeben", knopf: (n) => n1(n, "Ausgabe buchen", (z) => `${z} Ausgaben buchen`), wirkung: satz("Bucht die Menge aus dem Lager an eine eingeteilte Person dieser Baustelle, zuerst an die Sakra.") },
  { ...MT, id: "lager-person", ursache: "lager", passt: art("bedarf"), haupt: false, einzeln: true, nurEinzeln: true, porte: "rsAusgeben", eingabe: { art: "wahl", wort: "Wer bekommt es?", quelle: "rsAusgebenWahl" }, knopf: satz("Andere Person wählen"), wirkung: satz("Bucht die Ausgabe an die Person, die du wählst.") },
  { ...MT, id: "lager-meldung", ursache: "lager", passt: art("nichterhalten"), haupt: true, einzeln: true, porte: "rsMeldungAusgeben", knopf: (n) => n1(n, "Jetzt ausgeben", (z) => `${z}-mal jetzt ausgeben`), wirkung: satz("Bucht die gemeldete Menge aus dem Lager an die Person, die sie vermisst.") },

  // --- Material ist noch draußen
  { ...MT, id: "rueckgabe-erinnern", ursache: "rueckgabe", passt: art("draussen"), haupt: true, einzeln: true, porte: "rsZurueckfordern", knopf: (n) => n1(n, "Zurückfordern", (z) => `${z}-mal Material zurückfordern`), wirkung: satz("Wer das Material hat, bekommt eine Nachricht. Wer mehreres hat, bekommt eine einzige, in der alles steht.") },
  { ...MT, id: "rueckgabe-buchen", ursache: "rueckgabe", passt: art("draussen"), haupt: false, einzeln: true, porte: "rsRueckgabeBuchen", knopf: (n) => n1(n, "Ist wieder im Lager", (z) => `Alle ${z} sind wieder im Lager`), wirkung: satz("Bucht die ganze Menge zurück ins Lager. Erst drücken, wenn das Material wirklich da ist.") },
  { ...MT, id: "rueckgabe-verloren", ursache: "rueckgabe", passt: art("draussen"), haupt: false, einzeln: true, nurEinzeln: true, porte: "rsVerloren", eingabe: text("Was ist passiert?"), knopf: satz("Ist verloren"), wirkung: satz("Bucht die Menge als Verlust. Der Bestand wird kleiner.") },
  { ...MT, id: "rueckgabe-miete", ursache: "rueckgabe", passt: art("miete"), haupt: true, einzeln: true, porte: "rsMieteZurueck", knopf: (n) => n1(n, "Ist zurückgegeben", (z) => `Alle ${z} sind zurückgegeben`), wirkung: satz("Ab heute zählen keine Mietkosten mehr.") },
  { ...MT, id: "rueckgabe-verlaengern", ursache: "rueckgabe", passt: art("miete"), haupt: false, einzeln: true, nurEinzeln: true, porte: "rsMieteBis", eingabe: tag("Rückgabe neu am"), knopf: satz("Länger mieten"), wirkung: satz("Setzt den neuen Rückgabetag. Dem Vermieter sagst du selbst Bescheid.") },
  ...RUECK("rueckgabe"),

  // --- Defekt oder verloren
  { ...MT, id: "defekt-repariert", ursache: "defekt", passt: art("defekt"), haupt: true, einzeln: true, porte: "rsRepariert", knopf: (n) => n1(n, "Ist repariert", (z) => `Alle ${z} sind repariert`), wirkung: satz("Die defekte Menge ist wieder verfügbar.") },
  { ...MT, id: "defekt-weg", ursache: "defekt", passt: art("defekt"), haupt: false, einzeln: true, porte: "rsAusbuchen", knopf: (n) => n1(n, "Ausbuchen", (z) => `Alle ${z} ausbuchen`), wirkung: satz("Lohnt keine Reparatur: Die defekte Menge kommt aus dem Bestand.") },
  { ...MT, id: "defekt-ersetzen", ursache: "defekt", passt: art("defekt"), haupt: false, einzeln: true, porte: "rsBestellAufgabe", knopf: (n) => n1(n, "Ersatz bestellen", (z) => `Ersatz für ${z} bestellen`), wirkung: satz("Es wird eine Aufgabe für das Material, mit der defekten Menge.") },
  { ...MT, id: "defekt-verlust-buchen", ursache: "defekt", passt: art("verlust"), haupt: true, einzeln: true, porte: "rsVerlustUebernehmen", knopf: (n) => n1(n, "Verlust buchen", (z) => `${z} Verluste buchen`), wirkung: satz("Der Bestand wird um die gemeldete Menge kleiner. Die Meldung ist damit entschieden.") },
  { ...MT, id: "defekt-verlust-nein", ursache: "defekt", passt: art("verlust"), haupt: false, einzeln: true, porte: "rsVerlustAblehnen", eingabe: text("Grund", "Das Material ist wieder da"), knopf: (n) => n1(n, "Meldung ablehnen", (z) => `${z} Meldungen ablehnen`), wirkung: satz("Am Bestand ändert sich nichts. Die Person bekommt den Grund.") },

  // --- Frist kommt erst : TÜV und Führerschein
  { ...FP, id: "termin-tuev", ursache: "termin", passt: mit(FZ, TUEV), haupt: true, einzeln: true, nurEinzeln: true, porte: "rsTuev", eingabe: tag("TÜV gültig bis"), knopf: satz("Neuen TÜV eintragen"), wirkung: satz("Trägt das neue Datum am Fahrzeug ein.") },
  { ...FP, id: "termin-tuev-aufgabe", ursache: "termin", passt: mit(FZ, TUEV), haupt: true, einzeln: true, porte: "rsTuevAufgabe", knopf: (n) => n1(n, "TÜV-Termin machen lassen", (z) => `${z} TÜV-Termine machen lassen`), wirkung: satz("Der Fuhrpark bekommt eine Aufgabe mit jedem Kennzeichen und dem Tag, an dem der TÜV endet.") },
  { ...FP, id: "termin-schein-fragen", ursache: "termin", passt: art("schein"), haupt: true, einzeln: true, porte: "rsScheinFragen", knopf: (n) => n1(n, "Nach dem neuen Führerschein fragen", (z) => `${z} Personen nach dem Führerschein fragen`), wirkung: satz("Die Person bekommt eine Nachricht: den verlängerten Führerschein bitte beim Fuhrpark zeigen.") },
  { ...FP, id: "termin-schein", ursache: "termin", passt: art("schein"), haupt: false, einzeln: true, nurEinzeln: true, porte: "rsSchein", eingabe: tag("Gültig bis"), knopf: satz("Neuen Führerschein eintragen"), wirkung: satz("Du hast ihn gesehen: Der neue Tag steht danach im Fuhrpark.") },
].map(Object.freeze));
