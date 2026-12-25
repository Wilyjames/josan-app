// ============================================================
//  DER ZWILLING LÖST · EINE MASSNAHME IST FÄLLIG (FONCTIONS-1, 25.12.2026) — PUR ; die Türen stehen in u-massnahme-tueren.js. Vertrag : vertrag.js.
//  Ding : « massnahme:<Kennung> » ; meldung.js macht es aus der Meldung der Statistik « Maßnahme fällig · Baustelle · Status ». Der Status am Ende des Titels sagt, welcher Schritt jetzt dran ist.
//  Dieselben Schritte wie im Entscheidungscenter (statistik/entscheidungen.js) : annehmen, umsetzen, fertig, Ergebnis messen, ablehnen.
// ============================================================
export const MN_TUER = Object.freeze({ STATUS: "mnStatus", FRIST: "mnFrist", WIRKUNG: "mnWirkung" });
const txt = (v) => String(v == null ? "" : v).trim(), ids = (l) => l.map((d) => txt(d.id)), n1 = (n, a, b) => (n === 1 ? a : b(n));
const stand = (d) => (/^massnahme:./u.test(txt(d && d.id)) ? txt(txt(d.name).split("·").pop()) : ""), ist = (...a) => (d) => a.includes(stand(d));
const MN = { ursache: "defizit", recht: ["entscheidung"], einzeln: true }, OFFEN = ["Vorgeschlagen", "In Prüfung", "Entschieden", "In Umsetzung", "Umgesetzt"];
const schritt = (id, von, nach, knopf, viele, wirkung, danach) => ({ ...MN, id, passt: ist(...von), haupt: true, porte: MN_TUER.STATUS, knopf: (n) => n1(n, knopf, viele), wirkung: () => wirkung, danach, args: (dinge) => ({ dinge: ids(dinge), von, nach }) });
export const LOESUNGEN = Object.freeze([
  schritt("massnahme-annehmen", ["Vorgeschlagen", "In Prüfung"], "Entschieden", "Maßnahme annehmen", (z) => `${z} Maßnahmen annehmen`, "Die Maßnahme gilt als entschieden. Danach kann die Umsetzung beginnen.", "angenommen"),
  schritt("massnahme-starten", ["Entschieden"], "In Umsetzung", "Umsetzung starten", (z) => `Umsetzung von ${z} Maßnahmen starten`, "Die Maßnahme steht danach auf « In Umsetzung ».", "in Umsetzung"),
  schritt("massnahme-fertig", ["In Umsetzung"], "Umgesetzt", "Ist umgesetzt", (z) => `${z} Maßnahmen sind umgesetzt`, "Danach fehlt nur noch, was sie gebracht hat.", "umgesetzt"),
  { ...MN, id: "massnahme-ergebnis", passt: ist("In Umsetzung", "Umgesetzt"), kurz: "Ergebnis eintragen", danach: "Ergebnis eingetragen", haupt: true, nurEinzeln: true, porte: MN_TUER.WIRKUNG, eingabe: { art: "zahl", wort: "Erreicht, in Euro je Monat" }, knopf: () => "Ergebnis eintragen", wirkung: () => "Die App vergleicht mit dem Ziel und schließt die Maßnahme ab.",
    bestaetigen: "Das Ergebnis lässt sich danach nur noch in der Rentabilität korrigieren.", args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge), betrag: txt(eingabe) }) },
  { ...MN, id: "massnahme-frist", recht: ["entscheidung_vorschlag"], passt: ist("Vorgeschlagen"), danach: "neue Frist", haupt: false, nurEinzeln: true, porte: MN_TUER.FRIST, eingabe: { art: "tag", wort: "Neue Frist" }, knopf: () => "Frist verschieben", wirkung: () => "Die Meldung kommt erst kurz vor dem neuen Tag wieder.", args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge), tag: txt(eingabe) }) },
  { ...MN, id: "massnahme-ablehnen", passt: ist(...OFFEN), danach: "abgelehnt", haupt: false, porte: MN_TUER.STATUS, eingabe: { art: "text", wort: "Grund" }, knopf: (n) => n1(n, "Maßnahme ablehnen", (z) => `${z} Maßnahmen ablehnen`), wirkung: () => "Die Maßnahme wird nicht umgesetzt. Der Grund bleibt im Verlauf.", args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge), von: OFFEN, nach: "Abgelehnt", grund: txt(eingabe) }) },
].map(Object.freeze));
