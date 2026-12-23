// AU-8.8 (audit du Chef, 22.12.2026) : la ville du Planspiel lit les coûts sans lire la paie. Monde de démonstration, inventé.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
const L = vi.hoisted(() => ({ keys: [] }));
vi.mock("../../../lib/storage.js", async (orig) => { const m = await orig(); return { ...m, sGet: (k, ...r) => { L.keys.push(k); return m.sGet(k, ...r); } }; });
import { setDemo, sSet, MEM } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { demoData } from "../../../lib/demoData.js";
import { packWeek } from "../../../lib/woche.js";
import { LESER_FUER_TEST } from "../../dokumentation/repository.js";
import { W3_LESER } from "../host/innenW3Lesen1222.js";
import { ergebnisseAuszug } from "../host/innenW3Auszug1222.js";
import { erloesStufenJeBaustelle, lueckenJeBaustelle, vollstaendigkeit, defizitUrteil } from "../../statistik/wirtschaft.js";

const OKT = { art: "monat", von: "2026-10-01", bis: "2026-10-31" };
const PAIE = (k) => /lohn|loehne|azk|gehalt|^state:nachweis$|^state:buero/i.test(k) && k !== "state:lohnkosten";
const REGELN = { stufen: erloesStufenJeBaustelle, luecken: lueckenJeBaustelle, vollstaendigkeit, urteil: defizitUrteil, monat: "Oktober 2026" };
const lauf = async (f) => { L.keys = []; const w = await f(); return { w, keys: [...new Set(L.keys)] }; };

describe("AU-8.8 · die Stadt liest die Kosten ohne die Lohndaten", () => {
  let voll, stadt, stadt2, BS;
  beforeAll(async () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-26T10:00:00.000Z"));
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setVerlaufAkteur({ name: "Probe", rolle: "Geschäftsführung", drole: "chefin" });
    const D = demoData();
    await sSet("app:stammdaten", D.stammdaten); await sSet("plan:index", D.weeks.map((w) => w.tag));
    for (const w of D.weeks) await sSet("plan:week:" + w.tag, packWeek(w));
    voll = await lauf(() => LESER_FUER_TEST.statistik(OKT));
    MEM["state:lohnkosten"] = undefined; delete MEM["state:lohnkosten"];
    stadt = await lauf(() => W3_LESER.statistik(OKT));
    BS = stadt.w.rent.zeilen.find((z) => z.anzahl > 0).baustelle;
    await sSet("state:lohnkosten", { "2026-10": { [BS]: 123400, _ts: "2026-10-26T08:00:00.000Z" } });
    stadt2 = await lauf(() => W3_LESER.statistik(OKT));
  });
  afterAll(() => { vi.useRealTimers(); setDemo(false); });

  it("der Bildschirm Kosten & Erlöse liest die Lohndaten weiter (Gegenprobe), die Stadt keine einzige", () => {
    expect(voll.keys.filter(PAIE)).toEqual(expect.arrayContaining(["state:lohnsaetze"]));
    expect(stadt.keys.filter(PAIE)).toEqual([]);
    expect(stadt.keys).toContain("app:stammdaten");
  });
  it("ohne hinterlegte Summe : keine Baustelle mit Schichten bekommt ein Urteil, sie heißt « Kosten fehlen »", () => {
    const z = ergebnisseAuszug(stadt.w.rent, stadt.w.rechnungen, REGELN).filter((x) => stadt.w.rent.zeilen.find((y) => y.baustelle === x.baustelle).anzahl > 0);
    expect(z.length).toBeGreaterThan(0);
    for (const x of z) { expect(x.kostenFehlen).toBe(true); expect(["defizit", "kein_defizit"]).not.toContain(x.urteil); }
  });
  it("ohne das Recht auf die Summe (Planspiel im Direktbetrieb, nicht die Leitung) : sie wird nicht einmal gefragt, die Kosten « fehlen »", async () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-26T10:00:00.000Z"));
    const z = await lauf(() => W3_LESER.statistik(OKT, { lohnSumme: false })); expect(z.keys.filter((k) => /lohn/i.test(k))).toEqual([]);
    for (const x of z.w.rent.zeilen) if (x.anzahl > 0) expect(x.lohnkostenFehlen).toBe(true);
  });
  it("mit der hinterlegten Summe je Baustelle : genau diese Summe kommt dazu, nur bei dieser Baustelle", () => {
    const a = stadt.w.rent.zeilen.find((z) => z.baustelle === BS), b = stadt2.w.rent.zeilen.find((z) => z.baustelle === BS);
    expect(Math.round((b.kosten - a.kosten) * 100)).toBe(123400);
    expect(!!b.lohnkostenFehlen).toBe(false);
    for (const z of stadt2.w.rent.zeilen) if (z.baustelle !== BS && z.anzahl > 0) expect(z.lohnkostenFehlen).toBe(true);
    expect(stadt2.keys.filter(PAIE)).toEqual([]);
  });
});

describe("aucun fichier de la ville n'appelle un lecteur de la paie", () => {
  it("les lecteurs des taux, de la Konfig et des Sonderfälle ne sont importés nulle part sous host/", async () => {
    const T = import.meta.glob("../host/**/*.{js,jsx}", { query: "?raw", import: "default" }), rot = [];
    for (const [k, f] of Object.entries(T)) { if (/__tests__|planspiel\.gen/.test(k)) continue;   /* gen : le catalogue cite des noms de fichiers */ const t = await f(); if (/statistik\/(lohnPforte|firmenQuellen)\.js|modules\/lohn\/|\.\.\/lohn\/|sGet\("state:lohn/.test(t.replace(/^\s*\/\/.*$/gm, ""))) rot.push(k); }
    expect(rot).toEqual([]);
  }, 60000);
});
