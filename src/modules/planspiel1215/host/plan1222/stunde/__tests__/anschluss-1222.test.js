// PLAN 1222 · STUNDE — la mise à jour quand un fait arrive ; clé AUS : rien. Aucune base, aucun réseau.
import { describe, it, expect, vi, afterEach } from "vitest";
import { stundeAnlegen, stundeAbonnieren, stundeAbbauen, faelleDesProfils, ALTER_MS } from "../anschluss.js";
import { zustandSetzen } from "../../../../../zwillingZustand/zustand.js";
const AN = () => true;
const fakt = (id, extra = {}) => ({ id: `kompass:${id}`, quelle: "kompass", regel: "unterkunft_fehlt", titel: "x", daten: { ziel: "lage" }, ...extra });
const bauen = vi.fn((e) => ({ faelle: e.faelle, daten: e.daten, zeitraum: e.zeitraum }));
const neu = (extra = {}) => ({ _q: { leitstand: { n: 1 } }, _profil: "chefin", _heute: "2026-12-22", ...extra });
let app = null, uhr = 0;
const an = (a, malen = () => {}) => { app = a; return stundeAnlegen(a, { an: AN, bauen, malen, jetzt: () => new Date(uhr), lebt: () => true }); };
afterEach(() => { if (app) stundeAbbauen(app); app = null; uhr = 0; zustandSetzen(null); bauen.mockClear(); });

describe("clé AUS", () => {
  it("rien n'est posé", () => { const a = neu(); const avant = Object.getOwnPropertyNames(a); expect(stundeAnlegen(a, { an: () => false, bauen })).toBe(a); expect(Object.getOwnPropertyNames(a)).toEqual(avant); expect(bauen).not.toHaveBeenCalled(); });
});
describe("clé AN", () => {
  it("une réponse change sans relecture du plan (maladie rapprochée) : l'état est refait à la lecture suivante, et la carte est repeinte une fois", async () => {
    let t = { a: 1 }, st = "ja"; const malen = vi.fn(), b = vi.fn(() => ({ schichten: [{ id: "x", stufen: { 3: st } }] })), a = neu(); app = a; stundeAnlegen(a, { an: AN, bauen: b, malen, jetzt: () => new Date(uhr), lebt: () => true, tor: () => t });
    const s = a.stunde; expect(a.stunde).toBe(s); t = { a: 2 }; st = "nein"; expect(a.stunde).not.toBe(s); expect(b).toHaveBeenCalledTimes(2);
    await Promise.resolve(); expect(malen).toHaveBeenCalledTimes(1);
    t = { a: 2 }; expect(a.stunde.schichten).toHaveLength(1); await Promise.resolve(); expect(malen).toHaveBeenCalledTimes(1);   // la porte reposée avec les mêmes réponses : aucune boucle
  });
  it("un état par lecture ; la file pas lue vaut null, jamais []", () => {
    const a = an(neu()); const s = a.stunde;
    expect(s.faelle).toBe(null); expect(a.stunde).toBe(s); expect(bauen).toHaveBeenCalledTimes(1);
    expect(faelleDesProfils("chefin", { fakten: [], ich: ["chefin"], gelesenAm: "t" })).toEqual({ faelle: [], regelStand: {}, am: "t" });
    expect(faelleDesProfils("qm", { fakten: [], ich: ["chefin"], gelesenAm: "t" }).faelle).toBe(null);
  });
  it("un cas arrive : l'état change aussitôt, les écouteurs et la ville le savent ; la même file relue : rien", () => {
    const malen = vi.fn(), f = vi.fn(); const a = an(neu(), malen); void a.stunde; const stop = stundeAbonnieren(a, f);
    zustandSetzen({ fakten: [fakt("a")], ich: ["chefin"], gelesenAm: "t1" });
    expect(f).toHaveBeenCalledTimes(1); expect(f.mock.calls[0][0].faelle).toHaveLength(1); expect(malen).toHaveBeenCalledTimes(1);
    zustandSetzen({ fakten: [fakt("a")], ich: ["chefin"], gelesenAm: "t2" });
    expect(f).toHaveBeenCalledTimes(1); expect(malen).toHaveBeenCalledTimes(1);
    stop(); zustandSetzen({ fakten: [], ich: ["chefin"], gelesenAm: "t3" });
    expect(f).toHaveBeenCalledTimes(1); expect(a.stunde.faelle).toEqual([]);
  });
  it("un cas mis de côté (« Später ») quitte l'état jusqu'à sa date, ou si le fait change ; reports illisibles : la file entière", async () => {
    const { aufschubNeu } = await import("../../../../../../lib/smart/aufschub.js");
    const stand = { fakten: [fakt("a"), fakt("b")], ich: ["chefin"], gelesenAm: "t" }, alle = faelleDesProfils("chefin", stand, { speicher: null }).faelle; expect(alle).toHaveLength(2);
    const e = aufschubNeu({ aufgabe: alle[0], art: "vertagt", grund: "Später", bis: "2026-12-23T05:00:00.000Z", jetzt: "2026-12-22T08:00:00.000Z" });
    const mit = (l, t) => faelleDesProfils("chefin", stand, { speicher: { getItem: () => l }, jetzt: new Date(t) }).faelle.map((x) => x.id);
    expect(mit(JSON.stringify([e]), "2026-12-22T09:00:00.000Z")).toEqual([alle[1].id]);
    expect(mit(JSON.stringify([e]), "2026-12-23T06:00:00.000Z")).toHaveLength(2);
    expect(mit(JSON.stringify([{ ...e, abdruck: "anders" }]), "2026-12-22T09:00:00.000Z")).toHaveLength(2);
    expect(mit("{kaputt", "2026-12-22T09:00:00.000Z")).toHaveLength(2);
  });
  it("les envois et les réponses arrivent après : l'état est refait une fois ; lecture refusée : rien", async () => {
    const f = vi.fn(), a = neu(); app = a; const bau = vi.fn((e) => ({ conf2: e.conf2 })), versand = vi.fn(async () => ({ conf2: { x: 1 }, wa: {} }));
    stundeAnlegen(a, { an: AN, bauen: bau, malen: () => {}, versand, jetzt: () => new Date(0), lebt: () => true }); stundeAbonnieren(a, f);
    expect(a.stunde.conf2).toBeUndefined(); await new Promise((ok) => setTimeout(ok, 0));
    expect(f).toHaveBeenCalledTimes(1); expect(a.stunde.conf2).toEqual({ x: 1 }); void a.stunde; expect(versand).toHaveBeenCalledTimes(1); expect(bau).toHaveBeenCalledTimes(2);
    stundeAbbauen(a); const b = neu(); app = b; stundeAnlegen(b, { an: AN, bauen: bau, malen: () => {}, versand: async () => ({ conf2: null, wa: null }), jetzt: () => new Date(0), lebt: () => true });
    const s = b.stunde; await new Promise((ok) => setTimeout(ok, 0)); expect(b.stunde).toBe(s);
  });
  it("le plan est relu (sonnette) : nouvel état ; une autre lecture relue : le même", async () => {
    const f = vi.fn(); const a = an(neu()); const s = a.stunde; stundeAbonnieren(a, f);
    a._q = { ...a._q, dossiers: [] }; await Promise.resolve(); expect(f).not.toHaveBeenCalled(); expect(a.stunde).toBe(s);
    a._q = { ...a._q, leitstand: { n: 2 } }; await Promise.resolve(); await Promise.resolve();
    expect(f).toHaveBeenCalledTimes(1); expect(f.mock.calls[0][0].daten).toEqual({ n: 2 });
  });
  it("appDaten écrit app.lesen puis app._q : la scène est prévenue APRÈS, avec les nouvelles heures", async () => {
    const gesehen = []; const a = neu(); app = a; stundeAnlegen(a, { an: AN, bauen, lebt: () => true });
    let l = { n: 1 }; Object.defineProperty(a, "lesen", { configurable: true, get: () => l, set: (v) => { l = v; queueMicrotask(() => gesehen.push(a.stunde.daten.n)); } });
    void a.stunde; a.lesen = { n: 2 }; await Promise.resolve(); await Promise.resolve();   // appDaten : un import() attendu entre les deux
    a._q = { ...a._q, leitstand: { n: 2 } }; await new Promise((ok) => setTimeout(ok, 0));
    expect(gesehen[gesehen.length - 1]).toBe(2);
  });
  it("par le registre : k.stand EST cet état ; clé AUS : null", async () => {
    const { standSammeln } = await import("../../register.js"); const teil = (await import("../teil.js")).default;
    expect(standSammeln(neu(), [teil])).toBe(null);
    const a = an(neu()); expect(standSammeln(a, [teil])).toEqual(a.stunde);
  });
  it("le Zeitregler, l'âge et la porte de la file", () => {
    const a = an(neu()); const s = a.stunde;
    a.zeit = { jetzt: false, wert: "w:-2" }; expect(a.stunde.zeitraum).toBe("w:-2"); a.zeit = { jetzt: true, wert: "woche" }; expect(a.stunde.zeitraum).toBe(null);
    const t = a.stunde; uhr = ALTER_MS; expect(a.stunde).not.toBe(t); expect(s).not.toBe(t);
    a.faelleLesen = () => [{ id: "k1", regel: "r" }]; expect(a.stunde.faelle).toEqual([{ id: "k1", regel: "r" }]);
  });
  it("la ville est quittée : tout est défait", () => {
    const a = neu(); let da = true; app = a; stundeAnlegen(a, { an: AN, bauen, malen: () => {}, lebt: () => da }); void a.stunde; da = false;
    zustandSetzen({ fakten: [fakt("b")], ich: ["chefin"] });
    expect("stunde" in a).toBe(false); expect(a._q).toEqual({ leitstand: { n: 1 } });
  });
  it("regelStandVon : une règle pas mesurée est absente ; mesurée et vide « leer » ; mesurée avec des faits absents de la file « offen »", async () => {
    const { regelStandVon } = await import("../anschluss.js");
    expect(regelStandVon([{ regel: "kraftstoff_offen" }], { unterkunft_fehlt: 0, bestand_niedrig: 2, kraftstoff_offen: 1 })).toEqual({ unterkunft_fehlt: "leer", bestand_niedrig: "offen", kraftstoff_offen: "leer" });
    expect(regelStandVon(null, null)).toEqual({});
  });
});
