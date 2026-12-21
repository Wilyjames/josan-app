// ============================================================
//  30.10.2026 · Audit Bereich 19 (Stammdaten) — K3-Paket „Verwaltung mittel“
//
//  19-M2  Sprungleiste, Mitarbeiter stehen oben ;
//  19-K2  der Demo-Modus steht am Ende ;
//  19-K1  Parameterfelder schreiben erst beim Verlassen, ein leeres
//         „Ziel-Stunden/Woche“ wird nicht mehr still zu 40 ;
//  19-K4  eine Zeile sagt, was die Rolle hier ändern darf und was nur lesen.
//
//  Der Schirm wird echt gerendert (renderToString). Die Reihenfolge wirkt
//  über CSS `order` in einer Flex-Spalte, deshalb prüft die Bank die
//  direkten Kinder des Schirms und deren `order`. Erfundene Daten.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { STAMM_ORDNUNG, STAMM_SPRUENGE, zielStundenNormal, stammRechteZeile } from "../../modules/stammdaten/stammSchirm.js";
import { quelle } from "../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();

// Direkte Kinder des äußersten Elements: [{tag, attrs}] (kleiner Zähler für
// renderToString-HTML, void-Elemente ohne Schluss-Tag).
const VOID = new Set(["input", "br", "img", "hr", "meta", "link", "col", "source", "wbr", "area"]);
function kinderDerWurzel(html) {
  const re = /<(\/?)([a-zA-Z0-9]+)([^>]*?)(\/?)>/g;
  let tiefe = 0; const kinder = []; let m;
  while ((m = re.exec(html))) {
    const [, zu, tag, attrs, selbst] = m;
    if (zu) { tiefe--; continue; }
    if (tiefe === 1) kinder.push({ tag, attrs });
    if (!selbst && !VOID.has(tag.toLowerCase())) tiefe++;
  }
  return kinder;
}
const orderVon = (attrs) => { const m = /order:(-?\d+)/.exec(attrs); return m ? +m[1] : 0; };

describe("19-K1 · Ziel-Stunden/Woche", () => {
  it("leer, 0, Text oder > 168 behält den gespeicherten Wert ; gültige Zahlen gehen durch", () => {
    const n = zielStundenNormal(38);
    expect(n("")).toBe(38);
    expect(n("   ")).toBe(38);
    expect(n("0")).toBe(38);
    expect(n("-5")).toBe(38);
    expect(n("abc")).toBe(38);
    expect(n("200")).toBe(38);
    expect(n("40")).toBe(40);
    expect(n("37,5")).toBe(37.5);
    expect(n(38)).toBe(38);
    // ohne gespeicherten Wert gilt wie bisher der Standard 40
    expect(zielStundenNormal(undefined)("")).toBe(40);
  });

  it("die Parameterfelder sind StammTextFeld (speichern beim Verlassen), keine onChange-Schreiber mehr", () => {
    expect(APP).not.toContain("onChange={e=>setStammdaten({...sd,zielStunden:+e.target.value||40})}");
    expect(APP).not.toContain("onChange={e=>setStammdaten({...sd,chefTel:e.target.value})}");
    for (const k of ["facebook", "instagram", "tiktok"]) {
      expect(APP).not.toContain(`onChange={e=>setStammdaten({...sd,social:{...(sd.social||{}),${k}:e.target.value}})}`);
      expect(APP).toContain(`onSpeichern={v=>setStammdaten({...sd,social:{...(sd.social||{}),${k}:v}})}`);
    }
    expect(APP).toContain("normalisieren={zielStundenNormal(sd.zielStunden)}");
    expect(APP).toContain("onSpeichern={v=>setStammdaten({...sd,chefTel:v})}");
  });
});

describe("19-K4 · Rechte-Zeile", () => {
  it("alles änderbar → keine Zeile ; sonst beide Listen", () => {
    const alle = { stamm: 1, mitarbeiter: 1, email: 1, funktionen: 1, betriebsregeln: 1, dokRegel: 1, rechte: 1 };
    expect(stammRechteZeile(alle)).toBe(null);
    const z = stammRechteZeile({ ...alle, rechte: 0, email: 0 });
    expect(z.lesen).toEqual(["E-Mail-Adressen", "Rechte"]);
    expect(z.aendern).toContain("Mitarbeiter");
    expect(stammRechteZeile({}).aendern).toEqual([]);
  });
});

describe("19-M2 / 19-K2 / 19-K4 · der gerenderte Schirm", () => {
  let h, renderToString;
  beforeAll(async () => {
    const ls = new Map();
    vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
      removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
    vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
      location: { pathname: "/", search: "", hostname: "localhost", href: "http://localhost/" },
      history: { pushState: () => {}, replaceState: () => {} }, localStorage: globalThis.localStorage });
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    ({ createElement: h } = await import("react"));
    ({ renderToString } = await import("react-dom/server"));
  }, 300000);
  afterAll(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  const stamm = async (drole) => {
    const { Stammdaten } = await import("../../legacy/App.jsx");
    const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
    const noop = () => {};
    const html = renderToString(h(QueryClientProvider, { client: new QueryClient() }, h(Stammdaten, {
      data: { weeks: [], stammdaten: { mitarbeiter: [{ id: "t-1", name: "Testperson Eins" }] } }, drole,
      setStammdaten: noop, mutiereStammdaten: noop, onExport: noop, onImport: noop, toast: noop, hinweise: {}, qualis: [],
      setQualis: noop, clearWeeks: noop, importSharePoint: noop, demoOn: false, setDemoMode: noop, updateWeek: noop,
      mitarbeiterUmbenennen: noop })));
    return html.replace(/<!-- -->/g, "");
  };

  it("Master: Flex-Spalte ; Sprungleiste vorn, Mitarbeiter danach, Demo-Modus zuletzt", async () => {
    const html = await stamm("master");
    expect(html.startsWith('<div class="stamm-schirm" style="display:flex;flex-direction:column">')).toBe(true);
    const kinder = kinderDerWurzel(html);
    const sicht = kinder.map((k, i) => ({ ...k, i, order: orderVon(k.attrs) }))
      .sort((a, b) => a.order - b.order || a.i - b.i);
    expect(sicht[0].attrs).toContain('data-stamm="sprungleiste"');
    expect(sicht[1].attrs).toContain('id="stamm-mitarbeiter"');
    expect(sicht[1].attrs).toContain('data-anker="stammdaten.mitarbeiter"');
    expect(sicht.at(-1).attrs).toContain(`order:${STAMM_ORDNUNG.demo}`);
    expect(html).toContain("DEMO-MODUS");
    // jeder Sprung der Leiste hat sein Ziel als direktes Kind des Schirms
    const ids = kinder.map((k) => (/id="([^"]+)"/.exec(k.attrs) || [])[1]).filter(Boolean);
    for (const s of STAMM_SPRUENGE) {
      if (s.anker) expect(html, s.sprung).toContain("data-anker" + '="' + s.anker + '"');
      else expect(ids, s.sprung).toContain(`stamm-${s.sprung}`);
    }
    for (const s of STAMM_SPRUENGE) expect(html).toContain(`data-sprung="${s.sprung}"`);
  }, 300000);

  it("QM: die Zeile nennt, was nur lesbar ist ; Rechte-Abschnitt fehlt und wird nicht angesprungen", async () => {
    const html = await stamm("qm");
    expect(html).toContain('data-stamm="rechte-zeile"');
    expect(html).toMatch(/Nur lesen:[^<]*Rechte/);
    expect(html).not.toContain('id="stamm-rechte"');
    expect(html).not.toContain('data-sprung="rechte"');
  }, 300000);
});
