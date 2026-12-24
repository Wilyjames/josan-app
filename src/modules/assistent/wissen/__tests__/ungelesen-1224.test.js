// S1 (24.12.2026) — Josan nennt keine Zahl aus einer Liste, die nicht gelesen wurde. Daten erfunden.
import { describe, it, expect, afterEach } from "vitest";
import { fragenStellen } from "../../../../lib/assistent/wissen/fragen/index.js";
import { fragenUngelesen } from "../ungelesen1224.js";
import { leseFehlerMelden, leseFehlerFrei } from "../../../../lib/leseFehler.js";
import { wocheUngelesenMelden, _planUngelesenVergessen } from "../../../../lib/planUngelesen.js";

const jetzt = new Date("2026-12-24T11:00:00Z"), KEYS = ["state:antraege", "state:conf2", "app:stammdaten", "plan:index"], weg = (k) => leseFehlerMelden(k, { status: 503, message: "x" });
const woche = { tag: "21.12-27.12.26", monday: new Date(2026, 11, 21), blocks: [] };
const antrag = { id: "a1", typ: "urlaub", name: "Alba Testmann", von: "2026-12-29", bis: "2026-12-30", status: "beantragt", createdAt: "2026-12-20T08:00:00Z" };
const frage = (text, { weeks = [woche], antraege = [antrag], sonstige = [], file = [] } = {}) => {
  const w = { jetzt, data: { weeks, stammdaten: { mitarbeiter: [{ id: "m1", name: "Alba Testmann" }], kunden: [] } }, antraege, file, fragen: { gfWartet: { wert: null, stand: jetzt.toISOString() }, sonstige: { wert: sonstige, stand: jetzt.toISOString() }, bestStand: { wert: { conf: {}, conf2: {} }, stand: jetzt.toISOString() } } };
  const e = fragenStellen(text, { drole: "chefin" }, { ...w, ungelesen: fragenUngelesen(w) }); return e.antwort;
};
afterEach(() => { KEYS.forEach(leseFehlerFrei); _planUngelesenVergessen(); });

describe("Wily bei Panne", () => {
  it("alles gelesen : die Zahl, ohne Zusatz", () => {
    const a = frage("Welche Anträge sind offen?");
    expect(a.kopf).toMatch(/^1 Antrag/); expect(a.grenze || "").not.toMatch(/nicht gelesen/);
  });
  it("Anträge gefallen und keine auf dem Schirm : nicht gelesen, nie « kein Antrag »", () => {
    weg("state:antraege"); const a = frage("Welche Anträge sind offen?", { antraege: [] });
    expect(a.gemessen).toBe(false); expect(a.kopf).toBe("Offene Anträge: nicht gelesen.");
  });
  it("andere Anträge gefallen : ebenso", () => { const a = frage("Welche Anträge sind offen?", { sonstige: null }); expect(a.gemessen).toBe(false); });
  it("die Woche der Frage fehlt : nicht gelesen ; eine andere Woche fehlt : die Zahl mit dem Satz dazu", () => {
    wocheUngelesenMelden("21.12-27.12.26");
    expect(frage("Welche Schichten sind nicht bestätigt?", { weeks: [] }).gemessen).toBe(false);
    _planUngelesenVergessen(); wocheUngelesenMelden("04.01-10.01.27");
    const a = frage("Welche Schichten sind nicht bestätigt?"); expect(a.gemessen).not.toBe(false); expect(a.grenze).toMatch(/^Gerade nicht gelesen: einige Wochen im Wochenplan\. /);
  });
  it("die Zusagen fehlen : nie « alle nicht bestätigt »", () => { weg("state:conf2"); const a = frage("Welche Schichten sind nicht bestätigt?"); expect(a.gemessen).toBe(false); expect(a.grenze).toMatch(/Zusagen/); });
  it("die Entscheidungsliste sagt, dass etwas fehlt", () => {
    weg("state:antraege"); const e = { id: "ln:1", text: "LN fehlt", besitzer: "chefin", regel: "x" };
    const a = frage("Was muss ich heute entscheiden?", { file: [e] }); expect(a.grenze || "").toMatch(/ein Teil der Daten für diese Liste/);
  });
});
