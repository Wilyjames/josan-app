// 24.12.2026 · Leitstand und Fragen lasen die Feststellung « nicht durchgeführt » unter falschem Namen (rec.status statt rec.st,
// Name in Grossbuchstaben statt namensSchluessel) : kein Fall, nie. Echte Schreibwege, erfundene Personen und Beträge.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
const D = { durch: null, props: null };
vi.mock("react", async (orig) => { const r = await orig(); return { ...r, useState: (i) => [i === "anfragen" ? "rueck" : typeof i === "function" ? i() : i, () => {}], useEffect: () => {}, useLayoutEffect: () => {} }; });
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
  useQuery: ({ queryKey }) => (JSON.stringify(queryKey).includes("durchfuehrung") ? D.durch : { isSuccess: true, data: undefined }),
  useQueryClient: () => ({ invalidateQueries: () => {}, setQueryData: () => {} }) }));
vi.mock("../hooks.js", async (orig) => ({ ...(await orig()), useLeitstand: () => D.lt, useFahrzeuge: () => ({ fahrzeuge: [] }) }));
vi.mock("../components/LeitstandRueckzahlungen.jsx", async (orig) => { const echt = (await orig()).default; return { default: (p) => { D.props = p; return createElement(echt, p); } }; });
import { sGet } from "../../../lib/storage.js";
import { leseFehlerFrei, leseFehlerMelden } from "../../../lib/leseFehler.js";
import { DURCH_KEY } from "../../durchfuehrung/logic.js";
import { durchfuehrungRepository } from "../../durchfuehrung/repository.js";
import { fragenStellen } from "../../../lib/assistent/wissen/fragen/index.js";
import { welt } from "../../../lib/assistent/wissen/fragen/__tests__/welt.js";
import { rueckzahlungsFaelle } from "../logic.js";
import { weltNeu } from "./paie-1224-helfer.js";
const { default: Leitstand } = await import("../components/KraftstoffLeitstand.jsx");

const KEY = "kraftstoff:nicht_durchgefuehrt_lesen_1224", AN = { [KEY]: "an" };
const zeile = (name, maId) => ({ perDay: { 0: { gemeldet: name, abgerechnet: "", maId, abMaId: "" } } });
const WEEKS = [{ tag: "KW51", monday: new Date(2026, 11, 14), blocks: [{ title: "Bahnhof Muster", days: [{ status: "" }], pers: [zeile("Max Muster", "m1"), zeile("Max Muster", "m9"), zeile("Anna Musterfrau", "m3")] }] }];
const anfrage = (id, maId, name, pi) => ({ id, maId, name, schichtId: `KW51_0_0_${pi}`, status: "ausgezahlt", betragFreigegeben: 40, createdAt: "2026-12-14T05:00:00Z" });
const L = [anfrage("a1", "m1", "Max Muster", 0), anfrage("a9", "m9", "Max Muster", 1), anfrage("a3", "m3", "Anna Musterfrau", 2)];
const setzen = (name, pi, status, maId) => durchfuehrungRepository.setzen({ tag: "KW51", name, maId, schichtKey: `b0:t0:p${pi}`, status, grundId: status === "nicht_durchgefuehrt" ? "nicht_erschienen" : "", akteur: "Test Planung", rolle: "chefin" });
const bild = async (weg = null) => { D.durch = weg || { isSuccess: true, data: await sGet(DURCH_KEY, {}) }; return renderToStaticMarkup(createElement(Leitstand, { wer: "Test", drole: "kraftstoff", weeks: WEEKS, mitarbeiter: [], toast: () => {} })); };
const faelle = async () => { await bild(); return rueckzahlungsFaelle({ anfragen: L, weeks: WEEKS, durchfuehrungNicht: D.props.durchfuehrungNicht }).map((f) => [f.anfrage.id, f.grund, f.betrag]); };
const frage = (durchfuehrung) => { const w = welt(), q = w.fragen.kraftstoff.wert, s = [L[2]].map((a) => ({ ...a, schichtInfo: { baustelle: "Bahnhof Muster", datum: "2026-12-14" }, beleg: { id: "b", status: "geprueft", belegBetrag: 40 } }));
  const fragen = new Proxy(w.fragen, { get: (o, k) => (String(k).split("|")[0] === "kraftstoff" ? { ...o[k], wert: { ...q, anfragen: s, belegdifferenzen: [], durchfuehrung } } : o[k]), has: () => true });
  const a = fragenStellen("Wer schuldet noch einen Beleg oder einen Betrag?", { drole: "chefin", person: { name: "Muster Chefin" } }, { ...w, fragen, data: { ...w.data, weeks: WEEKS } }).antwort;
  return [a.kopf, ...a.zeilen.map((z) => z.text), a.grenze || ""].join("\n"); };

beforeEach(() => { leseFehlerFrei(DURCH_KEY); D.props = null; D.lt = { laedt: false, gelesen: true, anfragen: L, rueckzahlungen: [], bewegungen: [], lohnabzuege: [] }; });

describe("Schlüssel AN", () => {
  beforeEach(() => weltNeu(AN));
  it("Leitstand : die echte Feststellung ist ein Fall, zurückgenommen keiner mehr", async () => {
    expect(await faelle()).toEqual([]);
    await setzen("Anna Musterfrau", 2, "nicht_durchgefuehrt", "m3");
    expect(await faelle()).toEqual([["a3", "nicht_durchgefuehrt", 40]]);
    expect(await bild()).toMatch(/Rückzahlungen<i class="seg-badge">1<\/i>/);
    await setzen("Anna Musterfrau", 2, "durchgefuehrt", "m3");
    expect(await faelle()).toEqual([]);
  });
  it("gleicher Name, zwei Zeilen : nur die festgestellte Zeile, auch wenn die Feststellung die Kennung der anderen trägt", async () => {
    await setzen("Max Muster", 1, "nicht_durchgefuehrt", "m1");   // das Board sucht die Kennung über den Namen und nimmt die erste
    expect(await faelle()).toEqual([["a9", "nicht_durchgefuehrt", 40]]);
  });
  it("Fragen : dieselbe Lesung", async () => {
    await setzen("Anna Musterfrau", 2, "nicht_durchgefuehrt", "m3");
    expect(frage(await sGet(DURCH_KEY, {}))).toContain("Bei 1 Person ist eine Rückzahlung zu prüfen");
    expect(frage({})).toContain("Niemand schuldet einen Beleg oder einen Betrag.");
  });
  it("Lesung gefallen : « nicht gelesen », kein « alles sauber », keine volle Zahl", async () => {
    D.lt.anfragen = [];
    leseFehlerMelden(DURCH_KEY, new Error("Failed to fetch"));
    for (const weg of [null, { isSuccess: false, isError: true, data: undefined }]) {
      const h = await bild(weg);
      expect(h).not.toContain("alles sauber"); expect(h).not.toContain("Alles erledigt");
      expect(h).toContain("Durchführung nicht gelesen — offene Fälle nicht geprüft.");
    }
    const f = frage(null);
    expect(f).toContain("Durchführung ist nicht gelesen"); expect(f).not.toContain("Niemand schuldet");
  });
});

describe("Schlüssel AUS : wie heute", () => {
  it.each([[{}], [{ [KEY]: "aus" }], [{ [KEY]: "ein" }]])("%j", async (karte) => {
    weltNeu(karte);
    const vorher = await bild();
    await setzen("Anna Musterfrau", 2, "nicht_durchgefuehrt", "m3");
    expect(await faelle()).toEqual([]);
    expect(await bild()).toBe(vorher);
    expect(frage(await sGet(DURCH_KEY, {}))).toBe(frage({})); expect(frage(null)).toBe(frage({}));
    // die Form von heute bleibt lesbar wie heute
    D.durch = null; await bild({ isSuccess: true, data: { "KW51_Anna Musterfrau": { schichten: { "b0:t0:p2": { status: "nicht_durchgefuehrt" } } } } });
    expect(rueckzahlungsFaelle({ anfragen: L, weeks: WEEKS, durchfuehrungNicht: D.props.durchfuehrungNicht }).map((f) => f.anfrage.id)).toEqual(["a3"]);
  });
});
