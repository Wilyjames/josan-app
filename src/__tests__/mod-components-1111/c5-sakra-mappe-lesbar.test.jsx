// ============================================================
//  MOD-COMPONENTS 5 (11.11.2026) — DIE SAKRA-MAPPE, DREI KLEINE WAHRHEITEN.
//  ① Der Stand des Leistungsnachweises stand als SPEICHER-CODE da : die Sakra
//    las « geprueft », « whatsapp », « digital ». Die Disposition liest für
//    dieselben Zustände « geprüft ✓ », « per WhatsApp erhalten », « digital
//    erfasst » (LN_STATI im Wochenplan). Jetzt dieselben Wörter.
//  ② Der Anruf-Link nahm nur die Leerzeichen weg : « +49 (0)171/1234567 »
//    wurde `tel:+49(0)171/1234567` — die « (0) » wird mitgewählt. Jetzt die
//    Hausregel `anrufHref` (kontakt.js) ; was sie ablehnt, behält einen Link
//    aus Ziffern.
//  ③ Zwei gleich benannte erwartete Posten (« Warnweste », « Warnweste »)
//    trugen denselben React-Schlüssel.
// ============================================================
import { it, expect } from "vitest";
import { sakraMappe } from "../../lib/sakra-mappe.js";
import SakraMappe from "../../components/SakraMappe.jsx";
import { finde, alle } from "./hakenLauf.js";

const NAME = "Alpha Erfunden";
const HEUTE = new Date("2026-09-30T05:00:00.000Z");
function welt(telefon = "0000 000000") {
  const tage = Array.from({ length: 7 }, () => ({}));
  tage[2] = { uhrzeit: "07:00-16:00", kunde: "Kunde Erfunden", anr: "A-0000", ap: "Bravo Erfunden",
    z: { kontakte: [{ name: "Charlie Erfunden", art: "einweisung_flapo", telefon }] } };
  const pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 2 ? { gemeldet: NAME, funktion: "SAS" } : {})) }];
  return { weeks: [{ tag: "KW40-erfunden", monday: new Date("2026-09-28T00:00:00.000Z").toISOString(),
    blocks: [{ titles: ["", "", "Baustelle Erfunden", "", "", "", ""], addr: "Erfundenstr. 1", days: tage, pers }] }],
    stammdaten: { mitarbeiter: [{ id: "m1", name: NAME }] } };
}
const anker = (b, a) => finde(b, (e) => e.props && e.props["data-anker"] === a);
const text = (el) => (el == null || typeof el === "boolean" ? "" : typeof el === "string" || typeof el === "number" ? String(el)
  : Array.isArray(el) ? el.map(text).join("") : text(el.props && el.props.children));
function mappe(aendern) {
  const m = sakraMappe(welt(), NAME, { jetzt: HEUTE, lnState: {} });
  expect(m.schichten).toHaveLength(1);
  aendern(m.schichten[0]);
  return SakraMappe({ mappe: m, name: NAME });
}

it("① der Stand des Nachweises steht in den Wörtern der Disposition, nie als Code", () => {
  const FAELLE = { geprueft: "geprüft ✓", whatsapp: "per WhatsApp erhalten", digital: "digital erfasst", hochgeladen: "hochgeladen", abgelehnt: "abgelehnt", offen: "offen" };
  for (const [code, wort] of Object.entries(FAELLE)) {
    const b = mappe((s) => { s.nachweis = { gemessen: true, key: "k", zustand: code, pflichtig: true }; });
    expect(text(anker(b, "sakra-mappe-nachweis-stand")), code).toBe(wort);
  }
  const fremd = mappe((s) => { s.nachweis = { gemessen: true, key: "k", zustand: "etwas Neues", pflichtig: true }; });
  expect(text(anker(fremd, "sakra-mappe-nachweis-stand")), "ein unbekannter Zustand wird nicht verschluckt").toBe("etwas Neues");
});

it("② der Anruf-Link wählt die Nummer, nicht ihre Schreibweise", () => {
  const href = (telefon) => finde(mappe((s) => { s.kontakte = { gemessen: true, liste: [{ name: "Charlie Erfunden", label: "Einweisung Flapo", telefon, quelle: "zusatz" }] }; }),
    (e) => e.type === "a" && e.props.className === "sm-tel").props.href;
  expect(href("+49 (0)171/1234567")).toBe("tel:+491711234567");
  expect(href("0171 / 123 45 67")).toBe("tel:+491711234567");
  expect(href("0171-1234567")).toMatch(/^tel:\+?\d+$/);
  expect(href("12 34"), "was die Hausregel ablehnt, behält einen Link aus Ziffern").toBe("tel:1234");
});

it("③ zwei gleich benannte Posten tragen zwei Schlüssel", () => {
  const b = mappe((s) => { s.material = { gemessen: true, erwartet: 3, posten: [
    { name: "Warnweste", artikelId: null, menge: null, einheit: null },
    { name: "Warnweste", artikelId: null, menge: null, einheit: null },
    { name: "Signalhorn", artikelId: "a7", menge: 1, einheit: "Stück" }], beiMir: null }; });
  const zeilen = alle(b, (e) => e.props && e.props["data-anker"] === "sakra-mappe-material-posten");
  expect(zeilen).toHaveLength(3);
  expect(new Set(zeilen.map((z) => z.key)).size).toBe(3);
  expect(zeilen.map((z) => z.props["data-artikel"])).toEqual(["Warnweste", "Warnweste", "a7"]);
});
