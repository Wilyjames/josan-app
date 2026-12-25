// ============================================================
//  DER ZWILLING LÖST · EIN HAUS WIRD BEZAHLT UND STEHT LEER (FONCTIONS-1, 25.12.2026) — PUR ; die Türen stehen in u-unterkunft-tueren.js. Vertrag : vertrag.js.
//  Ding : « haus-leer:<Kennung> » ; meldung.js macht es aus der Meldung « Leerstand · … », die das Haus nur als Fingerabdruck nennt (kurzHash).
//  Nichts geht von hier an den Vermieter : gekündigt hat ein Mensch, hier steht danach das Ende des Mietvertrags.
// ============================================================
export const UK_TUER = Object.freeze({ AUFGABE: "ukLeerAufgabe", ENDE: "ukMietende" });
const txt = (v) => String(v == null ? "" : v).trim(), ids = (l) => l.map((d) => txt(d.id)), LEER = { ursache: "bett", einzeln: true, passt: (d) => /^haus-leer:./u.test(txt(d.id)) };
export const LOESUNGEN = Object.freeze([
  { ...LEER, id: "leer-kuendigen", kurz: "Kündigung prüfen", danach: "An die Verwaltung übergeben", haupt: true, aufgabe: true, recht: null, porte: UK_TUER.AUFGABE, knopf: (n) => (n === 1 ? "Kündigung prüfen lassen" : `Kündigung bei ${n} Häusern prüfen lassen`),
    wirkung: () => "Die Verwaltung bekommt eine Aufgabe bis morgen, mit dem Ende des Mietvertrags und der Kündigungsfrist. An den Vermieter geht von hier nichts.", args: (dinge) => ({ dinge: ids(dinge), an: "verwaltung" }) },
  { ...LEER, id: "leer-fragen", danach: "Einsatzleitung gefragt", haupt: false, recht: null, porte: UK_TUER.AUFGABE, knopf: () => "Fragen, ob es gebraucht wird", wirkung: () => "Die Einsatzleitung bekommt die Frage als Aufgabe bis morgen: Wird das Haus in den nächsten Wochen gebraucht?", args: (dinge) => ({ dinge: ids(dinge), an: "einsatzleiter" }) },
  { ...LEER, id: "leer-mietende", danach: "Mietende eingetragen", haupt: false, nurEinzeln: true, recht: ["unterkunft"], porte: UK_TUER.ENDE, eingabe: { art: "tag", wort: "Letzter Tag im Mietvertrag" }, knopf: () => "Mietende eintragen", wirkung: () => "Der Mietvertrag endet in der App an diesem Tag, danach zählt keine Miete mehr. Bitte nur eintragen, wenn schon gekündigt ist.",
    args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge), bis: txt(eingabe) }) },
].map(Object.freeze));
