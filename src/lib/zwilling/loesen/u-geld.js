// ============================================================
//  DER ZWILLING LÖST · GELD (FONCTIONS-1, 24.12.2026 ; Chef 23:08) — `rechnung`, `zahlung`, `zuordnung`, `defizit`, `projekt` (Nachtrag). PUR ; die Türen stehen in u-geld-tueren.js. Vertrag : vertrag.js.
//  Nichts geht von hier an Lexoffice oder an einen Kunden. Die Aufgabe an den Dienst kommt aus u-aufgabe.js ; hier stehen nur Aufgaben, die mehr wissen (was überfällig ist, welche Woche noch offen ist).
// ============================================================
import { berlinTag, berlinTagPlus } from "../../dates.js";

export const GELD_TUER = Object.freeze({ LOESEN: "geldRechnungLoesen", NUMMER: "geldRechnungNummer", BEZAHLT: "geldRechnungBezahlt", KOSTEN: "geldKostenEntscheiden", KOSTEN_ORT: "geldKostenBaustelle", AUFGABE: "geldAufgabe", ORTE: "geldBaustellenWahl", WOCHEN: "geldWochenWahl", NACHWEISE: "geldNachweiseAnfordern" });

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim();
const n1 = (n, ein, viele) => (n === 1 ? ein : viele(n));
const ids = (dinge) => L(dinge).map((d) => txt(typeof d === "object" ? d.id : d)).filter(Boolean);
/** Eine Meldung der Stadt trägt ihr Haus vor der Kennung (« stoerungen:kompass:… ») : gemeint ist das Faktum dahinter. */
export const ohneHaus = (id) => txt(id).replace(/^[a-z]+:(?=kompass:)/u, "");
/** « k:x » (in einem Bündel) und « kosten:x » sind dieselbe Kostenposition. */
/** Die Meldungen zum Vertrag (« lv_alarm », « stunden_ohne_lv ») meinen ihr Projekt. */
const VERTRAG = /^kompass:(?:lv_alarm|lv_waechter|stunden_ohne_lv):(?:lv-ursache|lv-alarm|lv-verbrauch|ohne-lv):([^:]+)/u;
export const dingTeile = (id) => { const v = VERTRAG.exec(ohneHaus(id)); if (v) return { art: "projekt", schluessel: v[1] }; const m = /^([a-z-]+):([\s\S]*)$/u.exec(ohneHaus(id)); return m ? { art: m[1] === "k" ? "kosten" : m[1], schluessel: m[2] } : { art: "", schluessel: ohneHaus(id) }; };
const kennung = (d) => ohneHaus(d && typeof d === "object" ? d.id : d);
/** Eine Zeile der Stadt kann mehrere Kosten tragen (« 5 Kosten ohne Baustelle ») : der Knopf nennt die Kosten, nicht die Zeilen. */
const kostenZahl = (n, dinge) => (L(dinge).length ? L(dinge).reduce((s, d) => s + (+(/^(\d+) Kosten /u.exec(txt(d.name)) || [])[1] || 1), 0) : n);
/** Was eine zusammengefasste Zeile trägt : { [Zeile]: [Kosten] } ; die Tür handelt auf alle, die dort stehen. */
const mitglieder = (dinge) => Object.fromEntries(L(dinge).map((d) => [txt(d.id), L(d.auch).filter((x) => /^kosten:/u.test(x))]).filter(([, l]) => l.length > 1));
const nurArt = (...arten) => (d) => arten.includes(dingTeile(typeof d === "object" ? d.id : d).art);

const RECHNUNG = { recht: ["ln"], passt: (d) => nurArt("ergebnis", "bau", "baustelle", "rechnungfehlt", "projekt")(d) || /^kompass:rechnung_fehlt:/u.test(kennung(d)) }, ZAHLUNG = { recht: ["ln"], passt: (d) => nurArt("rechnung")(d) || /^kompass:rechnung_ueberfaellig:/u.test(kennung(d)) }, KOSTEN = { recht: ["kosten"], passt: nurArt("kosten", "kosten-gruppe") }, DEFIZIT = { ursache: "defizit", recht: null, einzeln: true, porte: "geldAufgabe", passt: (d) => nurArt("ergebnis", "bau", "baustelle", "projekt")(d) || /^kompass:defizit/u.test(kennung(d)) };

const ueberfaellig = (d) => ZAHLUNG.passt(d) && (!txt(d && d.grund) || /überfällig|überschritten/u.test(d.grund));
export const LOESUNGEN = Object.freeze([
  // --- Rechnung fehlt
  { ...RECHNUNG, id: "rechnung-loesen", ursache: "rechnung", haupt: true, einzeln: true, kurz: "Rechnung klären", porte: GELD_TUER.LOESEN,
    knopf: (n, dinge) => (L(dinge).some((d) => /^kompass:rechnung_fehlt:aelter\|/u.test(kennung(d))) ? (n === 1 ? "Rechnungen dieser Baustelle zuordnen oder schreiben lassen" : `Rechnungen von ${n} Baustellen zuordnen oder schreiben lassen`) : n1(n, "Rechnung zuordnen oder schreiben lassen", (z) => `${z} Rechnungen zuordnen oder schreiben lassen`)),
    wirkung: () => "Steht die passende Rechnung im Rechnungsausgang, kommt ihre Nummer in den Plan. Für alles andere entsteht eine Aufgabe an das LN-Management: Rechnung schreiben.",
    args: (dinge) => ({ dinge: ids(dinge) }) },
  { ...RECHNUNG, id: "rechnung-nummer", kurz: "Nummer eintragen", ursache: "rechnung", haupt: false, einzeln: true, porte: GELD_TUER.NUMMER, eingabe: [{ id: "nr", art: "text", wort: "Rechnungsnummer" }, { id: "woche", art: "wahl", wort: "Woche", quelle: GELD_TUER.WOCHEN }],
    knopf: () => "Rechnungsnummer eintragen", wirkung: () => "Trägt die Nummer bei der gewählten Woche ein, oder bei allen offenen Wochen dieser Baustelle.",
    args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge), nr: txt(eingabe && typeof eingabe === "object" ? eingabe.nr : eingabe), woche: txt(eingabe && eingabe.woche) }) },
  { ...RECHNUNG, id: "rechnung-nachweise", kurz: "Nachweise anfordern", recht: ["ln", "ln_anforderung"], passt: nurArt("ergebnis", "bau", "baustelle", "projekt"), ursache: "rechnung", haupt: false, einzeln: true, kann: "geldNachweiseKann", porte: GELD_TUER.NACHWEISE,
    knopf: () => "Fehlende Leistungsnachweise anfordern", wirkung: () => "Ohne angenommenen Leistungsnachweis gibt es keine Rechnung. Die Verantwortlichen vor Ort bekommen eine Nachricht aufs Telefon, jede Person höchstens eine.",
    args: (dinge) => ({ dinge: ids(dinge) }) },
  // --- Zahlung offen
  { ...ZAHLUNG, recht: null, passt: ueberfaellig, id: "zahlung-nachfassen", kurz: "Nachfassen", ursache: "zahlung", haupt: true, aufgabe: true, einzeln: true, porte: GELD_TUER.AUFGABE,
    knopf: (n) => n1(n, "Beim Kunden nachfassen", (z) => `Bei ${z} Rechnungen nachfassen`), wirkung: () => "Die Verwaltung bekommt eine Aufgabe bis morgen: beim Kunden nach jeder überfälligen Zahlung fragen. An den Kunden geht von hier nichts.",
    args: (dinge) => ({ dinge: ids(dinge), an: "verwaltung", art: "zahlung" }) },
  { ...ZAHLUNG, id: "zahlung-bezahlt", kurz: "Bezahlt", ursache: "zahlung", haupt: false, einzeln: true, porte: GELD_TUER.BEZAHLT, eingabe: { art: "tag", wort: "Bezahlt am", vor: "heute" },
    knopf: (n) => n1(n, "Als bezahlt eintragen", (z) => `${z} Rechnungen als bezahlt eintragen`), wirkung: () => "Trägt den Zahlungseingang mit diesem Tag ein.",
    args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge), datum: txt(eingabe) }) },
  { ...ZAHLUNG, recht: null, passt: ueberfaellig, id: "zahlung-schreiben", kurz: "Brief vorbereiten", ursache: "zahlung", haupt: false, einzeln: true, porte: GELD_TUER.AUFGABE,
    eingabe: [{ id: "brief", art: "wahl", wort: "Brief", wahl: () => [["erinnerung", "Zahlungserinnerung"], ["mahnung", "Mahnung"]] }, { id: "bis", art: "tag", wort: "Neues Zahlungsziel", vor: () => berlinTagPlus(berlinTag(new Date()), 7) }],
    knopf: (n) => n1(n, "Zahlungserinnerung vorbereiten", (z) => `Zahlungserinnerung für ${z} Rechnungen vorbereiten`), wirkung: () => "Der fertige Text steht in einer Aufgabe an die Verwaltung. An den Kunden geht er erst, wenn ihn dort jemand verschickt.",
    args: (dinge, { eingabe = {} } = {}) => ({ dinge: ids(dinge), an: "verwaltung", art: "mahnung", brief: txt(eingabe && eingabe.brief), bis: txt(eingabe && eingabe.bis) }) },
  // --- Kosten ohne Baustelle
  { ...KOSTEN, passt: (d) => KOSTEN.passt(d) && !/^Keine Baustelle/u.test(txt(d && d.grund)), id: "zuordnung-annehmen", kurz: "Annehmen", ursache: "zuordnung", haupt: true, einzeln: true, porte: GELD_TUER.KOSTEN,
    knopf: (n, dinge) => n1(kostenZahl(n, dinge), "Vorschlag annehmen", (z) => `Alle ${z} Vorschläge annehmen`), wirkung: () => "Die Kosten gehen dorthin, wo der Vorschlag sie sieht. Kosten ohne gefundene Baustelle bleiben offen.",
    args: (dinge) => ({ dinge: ids(dinge), auch: mitglieder(dinge), status: "bestaetigt" }) },
  { ...KOSTEN, id: "zuordnung-ort", ursache: "zuordnung", haupt: false, einzeln: true, porte: GELD_TUER.KOSTEN_ORT, eingabe: { art: "wahl", wort: "Baustelle", quelle: GELD_TUER.ORTE },
    knopf: () => "Andere Baustelle", wirkung: () => "Die Kosten gehen auf die Baustelle, die du wählst.",
    args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge), auch: mitglieder(dinge), baustelle: txt(eingabe) }) },
  { ...KOSTEN, id: "zuordnung-alle", kurz: "Auf alle verteilen", ursache: "zuordnung", haupt: false, einzeln: true, porte: GELD_TUER.KOSTEN,
    knopf: () => "Auf alle Baustellen verteilen", wirkung: () => "Die Kosten gehören zu keiner einzelnen Baustelle und werden auf alle verteilt.",
    args: (dinge) => ({ dinge: ids(dinge), auch: mitglieder(dinge), status: "abgelehnt" }) },
  // --- Im Minus
  { ...DEFIZIT, id: "defizit-pruefen", kurz: "Prüfen lassen", haupt: true, aufgabe: true, knopf: (n) => n1(n, "Ursache prüfen lassen", (z) => `Ursache bei ${z} prüfen lassen`), wirkung: () => "Die Statistik bekommt eine Aufgabe bis morgen: Kosten, Rechnungen und Stunden prüfen.", args: (dinge) => ({ dinge: ids(dinge), an: "statistiker", art: "defizit" }) },
  { ...DEFIZIT, id: "defizit-nachtrag", haupt: false, knopf: () => "Nachtrag prüfen lassen", wirkung: () => "Die Projektleitung bekommt eine Aufgabe: Nachtrag prüfen und beim Kunden anmelden. An den Kunden geht von hier nichts.", args: (dinge) => ({ dinge: ids(dinge), an: "projektmanager", art: "nachtrag" }) },
  { ...DEFIZIT, id: "defizit-rechnung", kurz: "Rechnung anfordern", haupt: false, knopf: () => "Rechnung schreiben lassen", wirkung: () => "Das LN-Management bekommt eine Aufgabe: fehlende Rechnung schreiben.", args: (dinge) => ({ dinge: ids(dinge), an: "lnb", art: "rechnung" }) },
  // --- Mehr gearbeitet als im Vertrag (« Nachtrag erfassen » steht in u-nachweise.js)
  { id: "vertrag-nachtrag", kurz: "Nachtrag prüfen lassen", ursache: "projekt", recht: null, haupt: false, aufgabe: true, einzeln: true, porte: GELD_TUER.AUFGABE, passt: (d) => VERTRAG.test(kennung(d)) || (nurArt("projekt")(d) && /mehr als im Vertrag/u.test(txt(d && d.grund))),
    knopf: () => "Nachtrag prüfen lassen", wirkung: () => "Die Projektleitung bekommt eine Aufgabe: Nachtrag prüfen und beim Kunden anmelden. An den Kunden geht von hier nichts.", args: (dinge) => ({ dinge: ids(dinge), an: "projektmanager", art: "nachtrag" }) },
].map(Object.freeze));
