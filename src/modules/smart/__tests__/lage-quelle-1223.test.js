// S5-LAGE · 23.12.2026 — la source de la coque : tout de suite, puis les cas calculés ; muette quand rien ne change ; arrêtée avec le dernier abonné.
import { afterEach, describe, it, expect, vi } from "vitest";
import { vergessen } from "../../zwillingNeu/kern/faelle.js";
import { lageQuelle } from "../lageQuelle.js";
const L = (ids, mehr = {}) => ({ gelesen: true, zahlen: { offen: ids.length }, stand: null, hinweis: null, nichtGelesen: [], vertagt: [], andere: null, danach: [], eintraege: ids.map((id) => ({ id, was: id, spaeter: [] })), ...mehr });
const warten = () => new Promise((r) => setTimeout(r, 5));
function bank({ kaputt = false } = {}) {
  let ids = ["a"]; const rufe = [], halt = vi.fn(); let fertig = null;
  const porten = async () => { if (kaputt) throw new Error("weg"); return { wer: "k|lnb", laden: async () => ({ teile: [] }), ruhe: (f) => { f(); return () => {}; }, lauf: (o) => { fertig = o.fertig; return { start: async () => {}, geaendert() {}, halt }; } }; };
  const q = lageQuelle("lnb", { porten, speicher: () => null, takt: 1e6, liste: (o) => { rufe.push(o.dazu); return L([...ids, ...(o.dazu.FAELLE ? ["fall"] : [])], { nichtGelesen: o.dazu.FAELLE ? [] : ["Fälle"] }); } });
  return { q, rufe, halt, setz: (x) => { ids = x; }, rechnen: () => fertig({ K: { jetzt: Date.now(), werte: new Map([["FAELLE", { faelle: [] }], ["DRAN", { vorgaenge: [] }]]) }, nichtGelesen: [] }) };
}
afterEach(vergessen);   // le calcul est partagé par compte et profil
describe("lageQuelle", () => {
  it("la liste de l'app est là avant tout calcul ; les cas calculés la complètent, une annonce", async () => {
    const b = bank(), f = vi.fn(); expect(b.q.stand().eintraege.map((e) => e.id)).toEqual(["a"]); expect(b.q.stand()).toBe(b.q.stand());
    const weg = b.q.abonnieren(f); await warten(); f.mockClear(); b.rechnen(); expect(f).toHaveBeenCalledTimes(1); expect(b.q.stand().eintraege.map((e) => e.id)).toEqual(["a", "fall"]); weg(); vergessen(); expect(b.halt).toHaveBeenCalled();
  });
  it("rien de neuf à voir : la coque n'est pas réveillée ; une chose réglée : si", async () => {
    const b = bank(), f = vi.fn(), weg = b.q.abonnieren(f); await warten(); const vor = b.q.stand(); f.mockClear(); b.q.neu(); b.q.neu(); expect(f).not.toHaveBeenCalled(); expect(b.q.stand()).toBe(vor);
    b.setz([]); b.q.neu(); expect(f).toHaveBeenCalledTimes(1); weg(); b.setz(["z"]); f.mockClear(); b.q.neu(); expect(f).not.toHaveBeenCalled();
  });
  it("le moteur ne vient pas : la liste de l'app reste, et dit ce qui manque", async () => {
    const b = bank({ kaputt: true }), weg = b.q.abonnieren(() => {}); await warten(); expect(b.q.stand().eintraege.map((e) => e.id)).toEqual(["a"]); expect(b.q.stand().nichtGelesen).toEqual(["Fälle"]); expect(b.rufe.at(-1).BERECHNET.rechnet).toBe(false); weg();
  });
  it("K11 : trois annonces à la suite pendant l'ouverture, un seul calcul de plus ; rien ne part après l'arrêt", async () => {
    let auf = null; const p = { wer: "k|lnb2", laden: async () => ({ teile: [] }), ruhe: () => () => {}, lauf: () => ({ start: async () => {}, geaendert() {}, halt() {} }) }, liste = vi.fn(() => L(["a"]));
    const fenster = globalThis.window; globalThis.window = { addEventListener: (n, f) => { auf = f; }, removeEventListener() {} };
    try {
      const q = lageQuelle("lnb", { porten: async () => p, speicher: () => null, takt: 1e6, liste, sammeln: 20 }); q.stand(); const weg = q.abonnieren(() => {}); await warten();
      const vor = liste.mock.calls.length; auf(); auf(); auf(); expect(liste.mock.calls.length).toBe(vor); await new Promise((r) => setTimeout(r, 40)); expect(liste.mock.calls.length).toBe(vor + 1);
      auf(); weg(); const zu = liste.mock.calls.length; await new Promise((r) => setTimeout(r, 40)); expect(liste.mock.calls.length).toBe(zu);
    } finally { globalThis.window = fenster; }
  });
  it("steht schon eine Liste da: erst rechnen, dann in einem eigenen Zug ansagen ; was dazwischen erledigt wird, gilt", async () => {
    let auf = null, ids = ["a"]; const p = { wer: "k|lnb3", laden: async () => ({ teile: [] }), ruhe: () => () => {}, lauf: () => ({ start: async () => {}, geaendert() {}, halt() {} }) }, folge = [], liste = () => { folge.push("rechnet"); setTimeout(() => folge.push("Bild"), 0); return L(ids); };
    const fenster = globalThis.window; globalThis.window = { addEventListener: (n, f) => { auf = f; }, removeEventListener() {} };
    try {
      const q = lageQuelle("lnb", { porten: async () => p, speicher: () => null, takt: 1e6, liste, sammeln: 5 }); q.stand(); const weg = q.abonnieren(() => folge.push("sagt")); await new Promise((r) => setTimeout(r, 40));
      folge.length = 0; ids = ["b"]; auf(); await new Promise((r) => setTimeout(r, 40)); expect(folge).toEqual(["rechnet", "Bild", "sagt"]); expect(q.stand().eintraege.map((e) => e.id)).toEqual(["b"]);
      /* zwischen Rechnen und Ansagen erledigt jemand etwas: die alte Rechnung sagt nichts mehr an */
      let dran = false; const alt = ids; ids = ["c"]; folge.length = 0; auf(); await new Promise((r) => { const schau = () => { if (!dran && folge.includes("rechnet")) { dran = true; ids = []; q.neu(); return r(); } setTimeout(schau, 0); }; schau(); }); expect(alt).toEqual(["b"]); await new Promise((r) => setTimeout(r, 30)); expect(q.stand().eintraege).toEqual([]);
      weg();
    } finally { globalThis.window = fenster; }
  });
});
