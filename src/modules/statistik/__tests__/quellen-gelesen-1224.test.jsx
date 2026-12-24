// 24.12.2026 — eine nicht gelesene Kostenquelle ist keine 0 (ABNAHME-3, Défaut 1). DONNÉES INVENTÉES.
import { readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { setRechteKatalog, setRechteZeilen } from "../../../lib/rechteSpeicher.js";
import { FUELWK_RECHTE, gefalleneSpalten, mitLuecken, ohneAus, ohneText, schaetzungFehlt } from "../quellenGelesen1224.js";
import { rentabilitaetCsv, rentabilitaetJeBaustelle } from "../logic.js";
import { baustellenStatus, pilotUebersicht, wirtschaftsAlarme } from "../wirtschaft.js";
import { wirtschaftLage } from "../wirtschaftLage.js";
import { wirtschaftBefund } from "../../zwillingRegler/verhalten/geldZwilling.js";
import { herkunftRentab } from "../../../lib/smart/herkunftZahlen.js";
import Ohne, { SpalteOderLuecke } from "../components/Ohne.jsx";
import KundenAuswertung from "../components/KundenAuswertung.jsx";

const E = (id, baustelle, auto = true, tag = 1) => ({ id, baustelle, kunde: "Kunde A", name: "Test " + id, date: new Date(2026, 11, tag, 12), tag: "Di", wi: 0, auto, net: 480, wirk: { zaehlt: true, fuel: true } });
const rechne = (fuelBy = {}, extra = {}) => rentabilitaetJeBaustelle({ einsaetze: [E("1", "Übungstal"), E("2", "Fußweg", false)], lohnBy: { 1: 100, 2: 100 }, fuelBy, erloes: { 1: 200, 2: 200 }, periode: "monat", ankerIso: new Date(2026, 11, 1, 12), ...extra });
const zeile = (res, b) => res.zeilen.find((z) => z.baustelle === b);
const text = (el) => renderToStaticMarkup(el).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
afterEach(() => { setRechteZeilen([]); setRechteKatalog([]); });

describe("was ist nicht gelesen", () => {
  it("FUELWK_RECHTE ist die Lesezeile der letzten Migration, die sie setzt", () => {
    const d = "supabase/migrations/", treffer = readdirSync(d).filter((f) => f.endsWith(".sql")).sort().flatMap((f) => [...readFileSync(d + f, "utf8").replace(/^\s*--.*$/gm, "").matchAll(/'state:fuelwk',\s*'([^']*\|[^']*)',\s*(?:true|false)/g)].map((m) => m[1]));
    expect(treffer.at(-1).split("|")).toEqual([...FUELWK_RECHTE]);
  });
  it("nur ein gewusstes Nein : Projektmanager ja, Statistiker nein, ohne Tabelle nein ; ein vorhandener Wert ist gelesen", () => {
    const rollen = (r) => ({ rollen: [r], fehlerFuer: () => null });
    expect(schaetzungFehlt({}, rollen("projektmanager"))).toBe(false);
    setRechteZeilen([{ rolle: "statistiker", permission: "kosten.select" }, { rolle: "kraftstoff", permission: "kraftstoff.select" }, { rolle: "kraftstoff", permission: "schreiben.kraftstoff" }]);
    expect(schaetzungFehlt({}, rollen("projektmanager"))).toBe(true);
    expect(schaetzungFehlt({}, rollen("statistiker"))).toBe(false);
    expect(schaetzungFehlt({ "30.11-06.12.26": { eur: 5 } }, rollen("projektmanager"))).toBe(false);
    expect(schaetzungFehlt({}, { rollen: ["statistiker"], fehlerFuer: () => ({}) })).toBe(true);
  });
  it("eine gefallene Lesung zählt nur, wenn nichts da ist", () => {
    const tot = (k) => (k === "a" ? {} : null);
    expect(gefalleneSpalten([["material", "a", { x: [], y: undefined }], ["unterkunft", "b", {}]], tot)).toEqual({ material: true });
    expect(gefalleneSpalten([["material", "a", { x: [{ id: 1 }], y: [] }]], tot)).toEqual({});
    expect(gefalleneSpalten([["unterkunft", "a", { zuordnungen: [] }], ["sonstige", "a", null]], tot)).toEqual({ unterkunft: true, sonstige: true });
  });
});

describe("die Zeilen", () => {
  it("alles gelesen : dieselbe Rechnung, dasselbe Objekt", () => { const r = rechne({ 1: 10 }); expect(mitLuecken(r)).toBe(r); expect(ohneText(r.summe)).toBe(""); });
  it("Schätzung nicht gelesen : nur wer fährt, und die Summe ; kein Betrag bewegt sich", () => {
    const r = rechne(), m = mitLuecken(r, { schaetzung: true });
    expect(zeile(m, "Übungstal").ohne).toEqual(["kraftstoff"]); expect(zeile(m, "Fußweg").ohne).toBeUndefined();
    expect(m.summe.ohne).toEqual(["kraftstoff"]); expect(m.summe.kosten).toBe(r.summe.kosten);
  });
  it("echte Tankkosten im Monat : dort fehlt nichts", () => {
    const m = mitLuecken(rechne({}, { echterKraftstoff: new Set(["Übungstal"]) }), { schaetzung: true });
    expect(m.zeilen.some((z) => z.ohne)).toBe(false); expect(m.summe.ohne).toBeUndefined();
  });
  it("gefallene Quellen und der Lohn", () => {
    const m = mitLuecken(rechne({ 1: 10 }), { gefallen: { unterkunft: true }, lohn: true });
    expect(ohneText(m.summe)).toBe("ohne Lohn, Unterkunft"); expect(ohneAus(m.zeilen)).toEqual({ ohne: ["lohn", "unterkunft"] });
  });
});

describe("die Schirme", () => {
  const m = mitLuecken(rechne(), { schaetzung: true }), z = zeile(m, "Übungstal");
  it("Spalte : « nicht gelesen » statt 0, ein Teilbetrag bleibt ; Vermerk unter der Summe", () => {
    expect(text(createElement(SpalteOderLuecke, { von: z, spalte: "kraftstoff" }, "0,00 €"))).toBe(" nicht gelesen ");
    expect(text(createElement(SpalteOderLuecke, { von: { ...z, kraftstoff: 5 }, spalte: "kraftstoff" }, "5,00 €"))).toContain("5,00 €");
    expect(text(createElement(SpalteOderLuecke, { von: z, spalte: "material" }, "0,00 €"))).toBe("0,00 €");
    expect(text(createElement(Ohne, { von: m.summe }))).toContain("ohne Kraftstoff"); expect(text(createElement(Ohne, { von: zeile(m, "Fußweg") }))).toBe("");
  });
  it("je Kunde : dieselbe Lücke", () => { const t = text(createElement(KundenAuswertung, { zeilen: m.zeilen })); expect(t).toContain("nicht gelesen"); expect(t.match(/ohne Kraftstoff/g)).toHaveLength(3); });
  it("Status und Alarme : kein Grün ohne Kraftstoff, Rot bleibt Rot", () => {
    expect(baustellenStatus({ marge: 50 }).stufe).toBe("gruen");
    expect(baustellenStatus({ marge: 50, ohne: "ohne Kraftstoff" })).toMatchObject({ stufe: "unvollstaendig", provisorisch: true });
    expect(baustellenStatus({ marge: 1, ohne: "ohne Kraftstoff" }).stufe).toBe("rot");
    const { rows } = pilotUebersicht({ zeilen: m.zeilen }); expect(rows.find((r) => r.baustelle === "Übungstal").status.stufe).toBe("unvollstaendig"); expect(rows.find((r) => r.baustelle === "Fußweg").status.stufe).toBe("gruen");
    const [a] = wirtschaftsAlarme({ rows: [{ ...z, status: { stufe: "rot" } }] }); expect(a.text).toContain("(ohne Kraftstoff)");
  });
  it("Lage, Zwilling, Herkunft und Datei sagen es", () => {
    const l = wirtschaftLage({ rows: pilotUebersicht({ zeilen: m.zeilen }).rows, heute: "2026-12-24", zeitraum: "Dezember" }); expect(l.satz).toContain("(ohne Kraftstoff)"); expect(l.luecke).toContain("nicht 0 €");
    const b = wirtschaftBefund({ zeilen: m.zeilen, einsaetze: [{ baustelle: "Übungstal", datum: "2026-12-01", zaehlt: true }], heute: "2026-12-24", von: "2026-12-01", bis: "2026-12-31" }); expect(b.sub).toContain("ohne Kraftstoff"); expect(b.zahlen[0].text).toContain("ohne Kraftstoff");
    expect(JSON.stringify(herkunftRentab(m.summe, { ohne: m.summe.ohne }))).not.toContain("Kraftstoff\",\"zahl\":0");
    const csv = rentabilitaetCsv(m, { zusatz: " (ohne Kraftstoff)" }); expect(csv).toContain("Kosten (ohne Kraftstoff)"); expect(csv).toContain("nicht gelesen");
  });
});
