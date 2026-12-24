// Zeile 15 : une question posée dans la ville reçoit sa réponse là, avec sa source et son heure ; ce que la ville ne sait pas va à l'assistant ; une somme partielle le dit.
import { describe, it, expect, vi } from "vitest";
import { berlinMinuten } from "../../../v2/kern/zeit.js";
import { stadt } from "../../josan/__tests__/_stadt.js";
import { stadtAntwort, bloeckeNeu } from "../antworten.js";
import { frageRein, formen, FRAGE, STAND, MARKE } from "../vertrag.js";
import { josanStadtAnschliessen } from "../anschluss.js";

// une Schicht inventée, demain, à qui il manque quelqu'un : 2 personnes × 7,5 Std.
const SCHICHT = { a: "schicht", n: "Musterbau", z: "x", g: "Niemand eingeteilt.", f: "23.12.2026", q: ["07:00–15:00 Uhr, verlangt: 2 Personen, 7,5 Std. je Person"] };
const B = () => { const b = stadt("gf"); return { ...b, D1: { ...b.D1, o: [SCHICHT] }, D2: { ...b.D2, f: [] }, kern: { heute: "2026-12-22", jetzt: berlinMinuten("2026-12-22", "14:03"), eo: { a: 0 }, faelle: {} } }; }, rechne = vi.fn(async () => ({ gelesen: false, grund: "im Test nicht gerechnet" })), J = { jetzt: () => Date.parse("2026-12-22T13:05:00Z") };
const frage = (text, b = B()) => stadtAntwort({ text }, b, rechne, J);

describe("die Antwort", () => {
  it("eine Zahl: Satz, Haus, Uhrzeit der Lesung und ein Knopf an die Stelle", async () => {
    const a = await frage("Wie viele Stunden sind diese Woche in Gefahr?");
    expect(a.titel).toMatch(/^In Gefahr, ab jetzt bis .+: 15 Std\. Arbeit, 1 Schicht\.$/); expect(a.quelle).toMatchObject({ art: "zahl", haus: "wochenplan" }); expect(a.gelesen).toBe("2026-12-22T13:03:00.000Z"); expect(a.alt).toBe(false); expect(a.knoepfe.length).toBeGreaterThan(0);
  });
  it("nicht alles gelesen: „Mindestens“ steht im Satz, und die Quelle mit Namen darunter", async () => {
    const b = B(); b.D2 = { ...b.D2, kz: { luecke: { ng: [{ id: "fahrzeug", name: "Fahrzeug und Fahrer" }] } } }; const a = await frage("Wie viele Stunden sind diese Woche in Gefahr?", b);
    expect(a.titel).toMatch(/^Mindestens in Gefahr/); expect(a.grenzen[0]).toBe("Mindestens: Fahrzeug und Fahrer nicht gelesen. Es kann mehr sein.");
  });
  it("eine alte Lesung heißt alt", async () => { expect((await frage("Was ist der Engpass?", { ...B(), quelle: "letzte" })).alt).toBe(true); });
  it("was die Stadt nicht weiß, und die eigene Liste: null, also der Assistent", async () => { for (const t of ["Wie wird das Wetter?", "Was liegt bei mir?", "Trag Ida ein"]) expect(await frage(t)).toBeNull(); expect(await stadtAntwort({ text: "Was ist der Engpass?" }, null, rechne, J)).toBeNull(); });
});
describe("die Lesung", () => {
  it("jede Lesung wird einmal ausgepackt, auch gepackt aus der Datenbank; ein kaputter Teil fehlt, er wird nicht erfunden", async () => {
    const entpacken = vi.fn(async () => '{"o":[]}'), les = bloeckeNeu({ entpacken }), s = { d1: "UEsD", d2: "{kaputt", d3: '{"kern":{"ohne":1}}', gelesen: 5, quelle: "letzte" }, b = await les(s, "gf");
    expect(b).toMatchObject({ D1: { o: [] }, D2: null, kern: null, gelesen: 5, k: "gf" }); expect(await les(s, "gf")).toBe(b); expect(entpacken).toHaveBeenCalledTimes(1); expect(await les({ ...s }, "gf")).not.toBe(b); expect(await les(null, "gf")).toBeNull();
  });
});
describe("die Nachricht", () => {
  it("nur eine saubere Frage kommt durch", () => {
    expect(frageRein({ art: FRAGE, nr: 1, text: "  Was   brennt? ", fall: { id: "a-1", titel: "x" } })).toEqual({ nr: 1, text: "Was brennt?", fall: { id: "a-1", titel: "x" } });
    for (const d of [null, { art: "x", nr: 1, text: "a" }, { art: FRAGE, text: "a" }, { art: FRAGE, nr: 1, text: " " }, { art: FRAGE, nr: 1, text: "a".repeat(301) }]) expect(frageRein(d)).toBeNull(); expect(frageRein({ art: FRAGE, nr: 1, text: "a", fall: { id: "<b>" } }).fall).toBeNull();
  });
  it("ein Ziel, das die Seite nicht kennt, wird kein Knopf", () => { const a = formen({ saetze: [{ text: "Ja.", kopf: true }], gesten: [{ text: "a", ziel: { url: "https://x" } }, { text: "b", ziel: { haus: "material" } }] }, { quelle: null, gelesen: null }); expect(a.knoepfe).toEqual([{ text: "b", ziel: { haus: "material" } }]); expect(a.gelesen).toBeNull(); expect(formen({ saetze: [] }, {})).toBeNull(); });
});
describe("der Anschluss", () => {
  const bau = ({ an = true, darf = true, antwort = async () => ({ titel: "Ja." }) } = {}) => {
    const post = [], seite = { postMessage: (d, u) => post.push([d, u]) }, H = new Set(), M = new Map(), halt = vi.fn();
    const fenster = { location: { origin: "https://app" }, sessionStorage: { setItem: (k, v) => M.set(k, v), removeItem: (k) => M.delete(k) }, addEventListener: (_a, f) => H.add(f), removeEventListener: (_a, f) => H.delete(f) };
    const laden = vi.fn(async () => ({ bloecke: async () => ({ D1: {} }), antwort, werk: { halt, frage: async () => null } })), ab = josanStadtAnschliessen({ rahmen: () => seite, stand: () => ({}), profil: "chefin", k: "gf", fenster, an: () => an, darf: () => darf, laden });
    return { post, seite, H, M, halt, laden, ab, frag: async (d = {}, e = {}) => { for (const f of [...H]) await f({ origin: "https://app", source: seite, data: { art: FRAGE, nr: 7, text: "Was ist der Engpass?", ...d }, ...e }); } };
  };
  it("AUS: keine Marke, kein Ohr, nichts geladen", async () => { const t = bau({ an: false }); expect(t.H.size).toBe(0); expect(t.M.size).toBe(0); });
  it("AN: erst „liest“, dann die Antwort; beim Schließen ist alles weg", async () => {
    const t = bau(); expect(t.M.get(MARKE)).toBe("1"); expect(t.laden).not.toHaveBeenCalled(); await t.frag(); expect(t.post.map(([d]) => [d.art, d.nr, d.stand])).toEqual([[STAND, 7, "liest"], [STAND, 7, "antwort"]]); expect(t.post[1][1]).toBe("https://app"); t.ab(); await Promise.resolve(); expect(t.H.size).toBe(0); expect(t.M.size).toBe(0); expect(t.halt).toHaveBeenCalled();
  });
  it("fremde Herkunft, fremdes Fenster: kein Wort", async () => { const t = bau(); await t.frag({}, { origin: "https://b" }); await t.frag({}, { source: {} }); expect(t.post).toEqual([]); });
  it("ohne Leserecht, ohne Antwort oder bei einem Fehler: „nein“, die Seite öffnet den Assistenten", async () => { vi.spyOn(console, "warn").mockImplementation(() => {}); for (const o of [{ darf: false }, { antwort: async () => null }, { antwort: async () => { throw new Error("weg"); } }]) { const t = bau(o); await t.frag(); expect(t.post.at(-1)[0].stand).toBe("nein"); } });
  it("« Mach das »: die Stadt weiß keine Antwort, der Vorschlag davor bleibt; eine andere Frage löscht ihn", async () => {
    const { vorschlagNehmen } = await import("../../josan/post.js"), a = { titel: "x", fragen: [{ text: "Ja, Ersatz suchen", frage: "Such einen Ersatz für Alba Testmann" }] }, t = bau({ antwort: async (f) => (/Engpass/.test(f.text) ? a : null) });
    await t.frag(); await t.frag({ text: "Mach das" }); expect(vorschlagNehmen("Mach das")).toBe("Such einen Ersatz für Alba Testmann"); expect(vorschlagNehmen("Mach das")).toBe("");
    await t.frag(); await t.frag({ text: "Wie wird das Wetter?" }); expect(vorschlagNehmen("Mach das")).toBe("");
  });
});
