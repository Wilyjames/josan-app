import { describe, it, expect } from "vitest";
import { teil as bau } from "../teile/bau.js";
import { teil, bauMit } from "../teile/glocke.js";
import { kontextNeu } from "../kontext.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../../../lib/leseFehler.js";
import { laufen, alleTeile, betroffen } from "../lauf.js";

// eine Stadt aus Papier: nur Fuhrpark zeigt, wie viele Meldungen da sind; jede Lesung wird gezählt
const stadt = (jetzt = Date.UTC(2026, 11, 30, 9)) => {
  const L = { n: 0, meldungen: [{ id: "a" }], fz: "in Ordnung" };
  const innenLesen = async (ref, o) => { L.n++; const m = o.quellen.meldungen, z = ref.domaene === "fuhrpark" ? (m ? m.length : "nicht gelesen") : null;
    return { art: "innen", modell: { titel: ref.domaene, stand: { kw: "2026-W53", gelesenAm: { x: L.n } }, objekte: [], nichtGelesen: [], ablaeufe: [], signale: z, links: [], modell1222: { titel: ref.domaene, zustand: L.fz, objekte: [], signale: z } } }; };
  const K = (alt) => { const k = kontextNeu({ jetzt, profil: "chefin", alt }); if (!alt) { k.werte.set("I", { innenLesen }); k.werte.set("Q", {}); k.werte.set("IQ", { weeks: [] }); }
    k.einmal("quellenMitMeldungen", async () => (L.meldungen ? { ...k.IQ, meldungen: L.meldungen } : k.IQ)); k.einmal("leseMerk", async () => null); return k; };
  const haus = { name: "haus", braucht: ["BAU"], gern: ["GLOCKE"], liefert: ["ZAHL"], tabellen: [], rechne: async (k) => ({ ZAHL: bauMit(k).fuhrpark.m.signale }) }, fall = { name: "fall", braucht: ["BAU"], liefert: ["FALL"], tabellen: [], rechne: async (k) => ({ FALL: k.BAU.fuhrpark.m.zustand }) };
  return { L, K, teile: [{ ...bau, braucht: [] }, { ...teil, braucht: ["BAU"] }, haus, fall] };
};
const G = ["app_state#state:notifv2"], lief = (r) => r.bericht.filter((e) => e.zustand === "fertig").map((e) => e.name).sort();

describe("planspielFassung · direkt · glocke", () => {
  it("eine neue Meldung ändert nur ihre Zähler: bau und was an ihm hängt laufen nicht noch einmal", async () => {
    const W = stadt(), a = W.K(null); await laufen(a, W.teile, { zeuge: null }); expect(a.ZAHL).toBe(1); expect(a.GLOCKE).toEqual({});
    W.L.meldungen = [{ id: "a" }, { id: "b" }]; const b = W.K(a), r = await laufen(b, W.teile, { tabellen: G, zeuge: null });
    expect(lief(r)).toEqual(["glocke", "haus"]); expect(Object.keys(b.GLOCKE)).toEqual(["fuhrpark"]); expect(b.ZAHL).toBe(2); expect(b.BAU).toBe(a.BAU);
  });
  it("die Glocke klingelt ohne neue Meldung: kein Haus wird gelesen", async () => {
    const W = stadt(), a = W.K(null); await laufen(a, W.teile, { zeuge: null }); const n = W.L.n, r = await laufen(W.K(a), W.teile, { tabellen: G, zeuge: null }); expect(lief(r)).toEqual(["glocke"]); expect(W.L.n).toBe(n);
  });
  it("nicht mehr lesbare Meldungen heißen „nicht gelesen“, nie die Zahl von vorhin; danach zählt es wieder", async () => {
    const W = stadt(), a = W.K(null); await laufen(a, W.teile, { zeuge: null });
    W.L.meldungen = null; const b = W.K(a); await laufen(b, W.teile, { tabellen: G, zeuge: null }); expect(b.ZAHL).toBe("nicht gelesen");
    W.L.meldungen = [{ id: "a" }]; const c = W.K(b); await laufen(c, W.teile, { tabellen: G, zeuge: null }); expect(c.ZAHL).toBe(1); expect(c.GLOCKE).toEqual({});
  });
  it("bau liest neu: seine Meldungen gelten, die alte Auflage ist weg", async () => {
    const W = stadt(), a = W.K(null); await laufen(a, W.teile, { zeuge: null }); W.L.meldungen = [{ id: "a" }, { id: "b" }]; const b = W.K(a); await laufen(b, W.teile, { tabellen: G, zeuge: null });
    W.L.fz = "steht"; const c = W.K(b); await laufen(c, W.teile, { tabellen: ["schichten"], zeuge: null }); expect(c.GLOCKE).toEqual({}); expect(c.ZAHL).toBe(2); expect(c.FALL).toBe("steht");
  });
  it("dieselbe Stadt noch einmal gelesen (nur Uhrzeit und Dauer anders) ist keine Änderung", async () => {
    const W = stadt(), a = W.K(null); await laufen(a, W.teile, { zeuge: null }); const r = await laufen(W.K(a), W.teile, { tabellen: ["schichten"], zeuge: null });
    expect(r.bericht.find((e) => e.name === "bau").gleich).toBe(true); expect(lief(r)).toEqual(["bau"]);
  });
  it("ein Haus aus einem früheren Durchgang behält seine Quellen: bau hat nur ein anderes neu gelesen, dann kommt eine Meldung", async () => {
    const W = stadt(), a = W.K(null); await laufen(a, W.teile, { zeuge: null }); W.L.fz = "steht"; const b = W.K(a); await laufen(b, W.teile, { tabellen: ["app_state#state:ln"], zeuge: null });
    expect(b.BAU.fuhrpark).toBe(a.BAU.fuhrpark); expect(b.BAU.wochenplan).not.toBe(a.BAU.wochenplan); W.L.fz = "in Ordnung"; W.L.meldungen = [{ id: "a" }, { id: "b" }];
    const c = W.K(b), r = await laufen(c, W.teile, { tabellen: G, zeuge: null }); expect(c.BAU).toBe(b.BAU); expect(c.GLOCKE.fuhrpark.m.signale).toBe(2); expect(lief(r)).not.toContain("bau");
  });
  it("Tankanfragen nicht gelesen, dann kommt nur eine Meldung: die Kostenhäuser sagen weiter „nicht gelesen“, die Meldung zählt, und das Nachlesen holt sie zurück", async () => {
    _leseFehlerVergessen(); schalterLeserSetzen(() => ({ "fix:planspiel_innen_quellen_1220": "an" })); try { const W = stadt(Date.UTC(2026, 0, 5, 9)), a = W.K(null), I = a.werte.get("I"), roh = I.innenLesen; let aus = true;
    a.werte.set("I", { innenLesen: async (ref, o) => { if (aus && ref.domaene === "kraftstoff") leseFehlerMelden("state:fuelreq", { status: 503 }); const r = await roh(ref, o); if (["finanzen", "fuhrpark"].includes(ref.domaene)) r.modell.modell1222.signale = (o.quellen.meldungen || []).length; return r; } });
    const r1 = await laufen(a, W.teile), nicht = { m: null, fehler: "Kraftstoff-Anfragen: nicht gelesen" }; expect(a.BAU.finanzen).toMatchObject(nicht); expect(r1.bericht.find((e) => e.name === "bau").kopie).toEqual(["state:fuelreq"]);
    W.L.meldungen = [{ id: "a" }, { id: "b" }]; const b = W.K(a), r2 = await laufen(b, W.teile, { tabellen: G }); expect(lief(r2)).toEqual(["glocke", "haus"]); expect(bauMit(b).finanzen).toMatchObject(nicht); expect(b.ZAHL).toBe(2);
    aus = false; _leseFehlerVergessen(); const c = W.K(b); await laufen(c, W.teile, { tabellen: ["app_state#state:fuelreq"] }); expect(bauMit(c).finanzen.m.signale).toBe(2); } finally { schalterLeserSetzen(null); _leseFehlerVergessen(); }
  });
  it("die Klingel der Glocke weckt nur, wer sie nennt; kein Teil nennt den ganzen Speicher, sonst weckte ihn jeder Schlüssel", async () => {
    const { teile } = await alleTeile(), w = betroffen(teile, G); for (const n of ["glocke", "haeuser", "profil"]) expect(w).toContain(n); for (const n of ["bau", "einzel", "faelle", "kosten", "wirtschaft", "szenen", "profilstand", "sakra"]) expect(w).not.toContain(n);
    expect(teile.filter((t) => t.tabellen.some((x) => x === "app_state" || x === "kv_zeilen")).map((t) => t.name)).toEqual([]);
  }, 60000);
});
