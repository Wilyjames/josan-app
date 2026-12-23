import { describe, it, expect } from "vitest";
import { teil, DOMAENEN, PROFILE, KOSTEN_HAEUSER } from "../teile/bau.js";
import { INNEN_SCHALTER } from "../../../planspiel1215/host/innen.js";
import { SAKRA_DOMAENE } from "../../../planspiel1215/host/innenW1Modell1222.js";
import { PROFIL_INNEN } from "../../../planspiel1215/lesen/innen/profil/index.js";
import { buendel, jeMerken, mitMeldungen, tankZeuge, tankSelbst } from "../hilfe/innenLauf.js";
import { kontextNeu } from "../kontext.js";
import { betroffen } from "../lauf.js";
import { zeugeNeu } from "../frisch.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../../../lib/leseFehler.js";

const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const mitK = (innenLesen, jetzt = Date.UTC(2026, 11, 30, 9)) => { const K = kontextNeu({ jetzt, profil: "chefin" }); K.werte.set("I", { innenLesen }); K.werte.set("Q", {}); K.werte.set("IQ", { weeks: [] }); return K; };
const modell = (n) => ({ art: "innen", modell: { titel: n, stand: { kw: "2026-W53" }, objekte: [1, 2], nichtGelesen: [], ablaeufe: [], signale: [], links: [], modell1222: { titel: n, objekte: [] } } });

describe("planspielFassung · direkt · bau", () => {
  it("kennt jeden Ort der App: kein Bereich und kein Profil fehlt", () => {
    expect([...DOMAENEN].sort()).toEqual([...Object.keys(INNEN_SCHALTER).filter((d) => d !== "ablauf" && d !== "profil"), SAKRA_DOMAENE].sort());
    expect([...PROFILE].sort()).toEqual(Object.keys(PROFIL_INNEN).sort());
  });
  it("liest mit dem Tag und dem Profil der Lesung, höchstens 8 zugleich, und behält die Reihenfolge der Seite", async () => {
    let jetzt = 0, hoechst = 0; const tage = new Set(), wer = new Set();
    const { BAU } = await teil.rechne(mitK(async (ref, o) => { jetzt++; hoechst = Math.max(hoechst, jetzt); tage.add(o.heute); wer.add(o.profil); await warte(ref.ziel ? 1 : 4); jetzt--; return modell(ref.ziel || ref.domaene); }));
    expect(Object.keys(BAU)).toEqual([...DOMAENEN, ...PROFILE.map((p) => "profil/" + p)]);
    expect(hoechst).toBe(8); expect([...tage]).toEqual(["2026-12-30"]); expect([...wer]).toEqual(["chefin"]);
    expect(BAU.fuhrpark.alt).toEqual({ titel: "fuhrpark", stand: { kw: "2026-W53" }, n: 2, ng: [], ablaeufe: [], signale: [], links: [] }); expect(BAU["profil/qm"].m.titel).toBe("qm");
  });
  it("nur die Tankanfragen fallen aus: die Häuser bleiben, wer Kosten zählt, sagt „nicht gelesen“ ; prüfen die Leser nicht selbst, scheitert der ganze Teil", async () => {
    const K = { jetzt: 1000 }, mit = (an, am) => { const f = tankZeuge(K, { an: () => an, zeuge: (o) => zeugeNeu({ ...o, auf: () => null, liste: () => (am ? [{ key: "state:fuelreq", am }] : []), sitzung: () => 0 }) }); return f(); };
    expect(await mit(true, 2000)).toBe(true); expect(await mit(true, 500)).toBe(false); expect(await mit(false, 0)).toBe(false); await expect(mit(false, 2000)).rejects.toMatchObject({ kopie: ["state:fuelreq"] });
    expect(await tankSelbst(["state:fuelreq"], { an: () => true })).toBe(true); expect(await tankSelbst(["state:fuelreq", "state:conf"], { an: () => true })).toBe(false); expect(await tankSelbst(["state:fuelreq"], { an: () => false })).toBe(false); expect(await tankSelbst([], { an: () => true })).toBe(false); expect(KOSTEN_HAEUSER.every((h) => [...DOMAENEN, ...PROFILE.map((p) => "profil/" + p)].includes(h))).toBe(true);
    _leseFehlerVergessen(); schalterLeserSetzen(() => ({ "fix:planspiel_innen_quellen_1220": "an" }));
    try {
      const { BAU } = await teil.rechne(mitK(async (ref) => { if (ref.domaene === "kraftstoff") leseFehlerMelden("state:fuelreq", { status: 503 }); return modell(ref.domaene); }, Date.UTC(2026, 0, 5, 9)), { gefallen: () => ["state:fuelreq"] });
      expect(Object.keys(BAU).filter((h) => BAU[h].fehler)).toEqual(KOSTEN_HAEUSER.filter((h) => !h.includes("/")).concat(PROFILE.map((p) => "profil/" + p).filter((h) => KOSTEN_HAEUSER.includes(h)))); expect(BAU.finanzen).toMatchObject({ m: null, fehler: "Kraftstoff-Anfragen: nicht gelesen" }); expect(BAU.fuhrpark.m).toBeTruthy();
    } finally { schalterLeserSetzen(null); _leseFehlerVergessen(); }
  });
  it("ein Ort, der nicht lesbar ist, sagt es; die anderen bleiben", async () => {
    const { BAU } = await teil.rechne(mitK(async (ref) => { if (ref.domaene === "fuhrpark") throw new Error("state:fuhrpark: nicht gelesen"); return ref.domaene === "sakra" ? null : modell(ref.domaene); }));
    expect(BAU.fuhrpark).toEqual({ fehler: "state:fuhrpark: nicht gelesen" }); expect(BAU.sakra).toMatchObject({ m: null, alt: null }); expect(BAU.material.m).toBeTruthy();
  });
  it("ist gar nichts lesbar, ist der ganze Teil ein Fehler und keine leere Stadt", async () => {
    await expect(teil.rechne(mitK(async () => { throw new Error("kein Netz"); }))).rejects.toThrow(/kein Ort gelesen: kein Netz/);
    await expect(teil.rechne(mitK(async () => ({ art: "fehler" })))).rejects.toThrow(/kein Ort gelesen/);
  });
  it("die Tabellen, die eine Lesung selbst beschreibt, stehen nicht in der Liste (sonst liefe das Direkte im Kreis)", () => {
    for (const t of ["zwilling_messung_beginn", "netz_wort_memo_1221", "medizinisch_zugriffe", "app_state_signal", "app_state"]) expect(teil.tabellen).not.toContain(t);
    expect(new Set(teil.tabellen).size).toBe(teil.tabellen.length);
  });
});

describe("planspielFassung · direkt · bau, was ihn neu rechnen lässt", () => {
  it("eine Schicht, ein Antrag oder eine Woche ja; ein Schlüssel, den kein Ort liest, nein", () => {
    const f = (t) => betroffen([{ ...teil, braucht: [] }], [t]).has("bau");
    for (const t of ["schichten", "app_state#state:antraege", "app_state#plan:week:21.12-27.12.26", "app_state"]) expect(f(t)).toBe(true);
    for (const t of ["app_state#app:ui", "geo_cache"]) expect(f(t)).toBe(false);
  });
});

describe("planspielFassung · direkt · innenLauf", () => {
  it("buendel: Ergebnisse in der Reihenfolge der Liste, auch wenn die Antworten anders kommen; leere Liste geht", async () => {
    expect(await buendel([5, 1, 3], 2, async (x) => { await warte(x); return x * 2; })).toEqual([10, 2, 6]); expect(await buendel([], 4, async () => 1)).toEqual([]);
  });
  it("jeMerken: gleiche Frage auf gleicher Grundlage einmal; anderes Recht, andere Ansicht oder andere Grundlage neu", async () => {
    let n = 0; const je = jeMerken(async (d, b) => { n++; return { ...b, [d]: n }; }, { modellAn: (an) => an === "an" }), b = { weeks: [] };
    const o = { mod: { ANSICHTEN: ["fuel"] }, rechte: ["fuel"], profil: "chefin", an: "an" };
    const [x, y] = await Promise.all([je("fuhrpark", b, o), je("fuhrpark", b, o)]); expect(x).toBe(y); expect(n).toBe(1);
    await je("fuhrpark", b, { ...o, rechte: [] }); await je("fuhrpark", b, { ...o, an: "aus" }); await je("fuhrpark", { weeks: [] }, o); await je("material", b, o); expect(n).toBe(5);
  });
  const glocke = (o = {}) => { const wer = []; return { wer, modul: async () => ({ innenMeldungenAn: () => o.an !== false, sitzungsWer: (p) => (p ? { art: "dispo", drole: p, kontoId: "k1" } : null), meldungenPortenLaden: async () => ({ schluessel: () => "k", imCache: () => ["alt"], lesen: async () => ["neu"] }),
    innenMeldungenLesen: async (w, { porten }) => { wer.push(w); if (o.kaputt) return null; const P = await porten(); return P.imCache("k") || P.lesen("k", w); } }) }; };
  const mitEinmal = (profil) => { const m = new Map(); return { profil, einmal: (n, f) => { if (!m.has(n)) m.set(n, Promise.resolve().then(f)); return m.get(n); } }; };   // wie kontext.js
  it("mitMeldungen: fragt nur für das eigene Profil und Konto, liest neu statt aus dem Speicher der Glocke", async () => {
    const g = glocke(), q = { weeks: [] }, r = await mitMeldungen(mitEinmal("fuhrpark"), q, g);
    expect(r).toEqual({ weeks: [], meldungen: ["neu"] }); expect(q).toEqual({ weeks: [] }); expect(g.wer).toEqual([{ art: "dispo", drole: "fuhrpark", kontoId: "k1" }]);
  });
  it("mitMeldungen: nicht gelesen, aus, ohne Profil oder schon da: die Quellen bleiben dieselben, nie eine leere Liste", async () => {
    const q = { weeks: [] }, da = { meldungen: [] };
    for (const [k, g] of [["chefin", glocke({ kaputt: true })], ["chefin", glocke({ an: false })], [null, glocke()]]) expect(await mitMeldungen(mitEinmal(k), q, g)).toBe(q);
    expect(await mitMeldungen(mitEinmal("chefin"), q, { modul: async () => { throw new Error("chunk"); } })).toBe(q); expect(await mitMeldungen({ profil: "chefin" }, da, glocke())).toBe(da); expect(await mitMeldungen({ profil: "chefin" }, null, glocke())).toBe(null);
  });
  it("wer die Meldungen liest, wird von ihnen geweckt", async () => {
    for (const n of ["glocke", "bs_alt", "einzel"]) expect((await import(`../teile/${n}.js`)).teil.tabellen, n).toContain("notifications");
    for (const t of ["notifications", "app_state#state:notifv2"]) expect(teil.tabellen).not.toContain(t);   // eine Meldung rechnet nur ihre Zähler neu (glocke)
  });
});
