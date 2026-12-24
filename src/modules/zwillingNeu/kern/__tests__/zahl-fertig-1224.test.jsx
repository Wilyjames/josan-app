// EINE ZAHL, DIE NOCH WÄCHST, STEHT NIRGENDS ALS ECHTE ZAHL (24.12.2026) : « 1 », dann « 17 » am J-Knopf, « Personal 5 », dann « 59 » im Menü.
import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const S = vi.hoisted(() => ({ an: true }));
vi.mock("../../../zwillingZustand/zustand.js", async (o) => ({ ...(await o()), sofortAbgleichAn: () => S.an }));
import { Gezaehlt, MERK, OHNE_MESSUNG_MS, _zaehlenVergessen, ganzOderLetzte, knopfGanz, zaehlenAbonnieren, zaehlenBeginnen, zaehltNoch } from "../zahlFertig.js";
import { LAENGSTENS_MS, RUHE_MS, ruheAbwarten } from "../quellenStand.js";
import JosanKnopf from "../../../smart/components/JosanKnopf.jsx";

const L = new Map(); vi.stubGlobal("localStorage", { getItem: (k) => L.get(k) ?? null, setItem: (k, v) => L.set(k, String(v)), clear: () => L.clear(), get length() { return L.size; } });
const HEUTE = Date.parse("2026-12-24T08:00:00Z"), MORGEN = HEUTE + 864e5;
/** Eine Welt von Hand : Ruhe, Uhr, Server. */
function welt() {
  const w = { stand: null, abgleich: "laeuft", ganz: 0, messung: {}, abos: new Set() };
  w.opt = { warten: (_c, dann) => { w.ruhe = dann; return () => { w.gestoppt = true; }; }, gemessen: () => w.messung, uhr: (f, ms) => { if (ms === OHNE_MESSUNG_MS) { w.ohne = f; return 2; } w.zuSpaet = f; w.ms = ms; return 1; }, halt: () => {},
    abo: (f) => { w.abos.add(f); return () => w.abos.delete(f); }, stand: () => w.stand, abgleich: () => w.abgleich, ganz: () => { w.ganz++; } };
  w.sag = () => [...w.abos].forEach((f) => f());
  return w;
}
beforeEach(() => { S.an = true; localStorage.clear(); _zaehlenVergessen(); });

describe("wann fertig gezählt ist", () => {
  it("erst wenn die Quellen ruhen UND der Server die Messung kennt", () => {
    const w = welt(); zaehlenBeginnen("a|qm", null, w.opt);
    expect(zaehltNoch()).toBe(true);
    w.stand = { fakten: [] }; w.abgleich = null; w.sag();
    expect(zaehltNoch(), "Quellen noch unterwegs").toBe(true);
    w.abgleich = "laeuft"; w.ruhe();
    expect(w.ganz).toBe(1);
    expect(zaehltNoch(), "Abgleich läuft noch").toBe(true);
    w.abgleich = null; w.sag();
    expect(zaehltNoch()).toBe(false); expect(w.abos.size).toBe(0);
  });
  it("ganz am Start, vor der ersten Frage und der ersten Messung, ist nichts fertig (am Bank gesehen : das Menü zeigte 5, dann 59)", () => {
    const w = welt(); w.messung = null; w.stand = {}; w.abgleich = null; zaehlenBeginnen("a|qm", null, w.opt); w.ruhe();
    expect(zaehltNoch()).toBe(true); w.messung = {}; w.sag(); expect(zaehltNoch()).toBe(false);
    _zaehlenVergessen();
    const v = welt(); v.messung = null; v.stand = {}; v.abgleich = null; zaehlenBeginnen("a|qm", null, v.opt); v.ruhe(); v.ohne(); expect(zaehltNoch(), "ein Profil ohne eigene Messung").toBe(false);
    let n = 1000, dran = null; const dann = vi.fn(), o = { jetzt: () => n, offen: () => false, uhr: (f) => { dran = f; return 1; }, halt: () => {} }, leer = { getAll: () => [] };
    ruheAbwarten(leer, dann, { ...o, abStart: true }); expect(dann).not.toHaveBeenCalled(); n += RUHE_MS; dran(); expect(dann).toHaveBeenCalledTimes(1);
    ruheAbwarten(leer, dann, o); expect(dann, "Mein Zwilling : wie bisher").toHaveBeenCalledTimes(2);
  });
  it("der Server antwortet nicht : die eigene Messung gilt ; nie länger als die Grenze", () => {
    const w = welt(); zaehlenBeginnen("a|qm", null, w.opt); w.ruhe(); w.abgleich = "fehler"; w.sag();
    expect(zaehltNoch()).toBe(false);
    _zaehlenVergessen();
    const v = welt(); zaehlenBeginnen("a|qm", null, v.opt); expect(v.ms).toBe(LAENGSTENS_MS); v.zuSpaet();
    expect(zaehltNoch()).toBe(false);
  });
  it("einmal ganz bleibt ganz ; ein anderes Profil zählt neu ; Weggehen lässt nichts hängen", () => {
    const w = welt(); zaehlenBeginnen("a|qm", null, w.opt); w.zuSpaet();
    zaehlenBeginnen("a|qm", null, welt().opt); expect(zaehltNoch()).toBe(false);
    const stopp = zaehlenBeginnen("a|chefin", null, welt().opt); expect(zaehltNoch()).toBe(true);
    stopp(); expect(zaehltNoch()).toBe(false);
  });
});

describe("was solange dasteht", () => {
  const z = (zahl, zeilen) => ({ gelesen: true, zahl, zeilen, dringend: 0 });
  it("der J-Knopf : nie die halbe Zahl, sondern die letzte ganze von heute oder « Wird gezählt »", () => {
    const leer = knopfGanz("qm", z(1, 1), true, false, HEUTE);
    expect(leer).toMatchObject({ zaehlt: true, zahl: null });
    const h = renderToStaticMarkup(<JosanKnopf zahl={leer} onOeffnen={() => {}} />);
    expect(h).toContain("Wird gezählt"); expect(h).toContain("josan-knopf-zaehlt"); expect(h).not.toContain("josan-knopf-zahl\"");
    expect(knopfGanz("qm", z(30, 12), false, false, HEUTE)).toEqual(z(30, 12));
  });
  it("gemerkt wird je Profil und nur für heute", () => {
    ganzOderLetzte("qm", "menue", { f: { qm: 5 }, a: {} }, false, HEUTE); _zaehlenVergessen();
    expect(ganzOderLetzte("qm", "menue", { f: { qm: 1 } }, true, HEUTE)).toEqual({ f: { qm: 5 }, a: {} });
    expect(ganzOderLetzte("chefin", "menue", {}, true, HEUTE)).toBe(null);
    _zaehlenVergessen(); expect(ganzOderLetzte("qm", "menue", {}, true, MORGEN)).toBe(null);
  });
  it("lädt die Liste selbst ewig, wird ihre Zahl nach der Grenze gezeigt, aber nicht als ganz gemerkt", () => {
    expect(knopfGanz("qm", z(3, 3), false, true, HEUTE).zaehlt).toBe(true);
    expect(knopfGanz("qm", z(3, 3), false, true, HEUTE + LAENGSTENS_MS)).toEqual(z(3, 3));
    expect(localStorage.getItem(MERK)).toBe(null);
  });
  it("wer zuhört, erfährt den Anfang und das Ende je einmal ; ohne Schale steht die Zahl selbst da", () => {
    const w = welt(), f = vi.fn(), weg = zaehlenAbonnieren(f); zaehlenBeginnen("a|qm", null, w.opt); w.zuSpaet(); w.zuSpaet(); weg();
    expect(f).toHaveBeenCalledTimes(2);
    expect(renderToStaticMarkup(<p><Gezaehlt>12 Zeilen</Gezaehlt></p>)).toBe("<p>12 Zeilen</p>");
  });
  it("Schlüssel aus : wie gestern, nichts gemerkt", () => {
    S.an = false; const a = z(1, 1);
    expect(knopfGanz("qm", a, true, true, HEUTE)).toBe(a);
    ganzOderLetzte("qm", "menue", { f: {} }, false, HEUTE); expect(localStorage.length).toBe(0);
  });
  it("im Menü liest niemand die rohe Zahl : Zeile, Zentrale und Gruppe nehmen die ganze", () => {
    const app = readFileSync(new URL("../../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app.match(/(?:gruppenZaehler|menueZaehler)\([^;]*?(?:fileZaehler|altZaehler)/g)).toBe(null); expect(app.match(/menueGanz\.f,menueGanz\.a/g).length).toBe(4);
  });
});
