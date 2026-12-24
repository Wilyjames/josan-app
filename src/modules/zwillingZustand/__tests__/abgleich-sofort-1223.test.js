// Un nombre ne dépend pas du moment où on le demande : une mesure qui a grandi part en secondes, et la liste dit « Abgleich » jusqu'à la relecture. Faits inventés.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.an.has(k) }));
import { abgleichStand, gemesseneRegeln, messungIstGanz, zustandBeobachten, zustandSetzen, zustandTorSetzen, _zustandZuruecksetzen } from "../zustand.js";
import { nachMelden } from "../laden.js";
import { teileAusApp } from "../../zwillingNeu/kern/teile.js";
import { _katalogVergessen } from "../../zwillingNeu/kern/katalogMerk.js";
import { wasLiegtBei } from "../../zwillingNeu/kern/liste.js";
import { bestandNeu } from "../../zwillingNeu/kern/bestand.js";

// sans titulaire, seulement par le catalogue : ce poste ne sait pas si le fait lui revient, il attend la réponse
const m = (n, regeln = ["ln_fehlt"], mehr = {}) => ({ gemessen: regeln, fakten: Array.from({ length: n }, (_, i) => ({ id: `${regeln[0]}:f${i}`, regel: regeln[0], titel: `P-${i}`, frist: null, schwere: "rot", daten: {}, katalog_id: "k", ...mehr })) });
let gemeldet, server, lesen;
const lauf = (ms) => vi.advanceTimersByTimeAsync(ms), liste = () => { const jetzt = Date.now(); return wasLiegtBei({ profil: "chefin", jetzt, teile: teileAusApp("chefin", { jetzt, speicher: null, dazu: { SPAETER: [] } }) }); };
beforeEach(() => {
  vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-23T09:00:00Z")); _zustandZuruecksetzen(); _katalogVergessen(); gemeldet = []; server = []; lesen = null; KARTE.an = new Set(["zwilling:ein_zustand_1213", "zwilling:nach_planspiel_1223"]);
  zustandTorSetzen(nachMelden({ an: () => true, rpc: async (n, a) => { if (n === "zwilling_fakten_melden") { gemeldet.push([Date.now(), a.p_fakten.length]); server = a.p_fakten; return null; } if (lesen) await lesen; return { fakten: server.map((f) => ({ ...f, quelle: "kompass" })), ich: ["chefin"] }; } }));
  zustandSetzen({ fakten: [], ich: ["chefin"] });
});
afterEach(() => { _zustandZuruecksetzen(); vi.useRealTimers(); });

describe("l'écart entre ce qui est mesuré et ce qui est montré", () => {
  it("clé AN : les sources arrivent l'une après l'autre, une seule publication part quand elles se taisent ; la liste dit « Abgleich » jusque-là", async () => {
    const t0 = Date.now(); zustandBeobachten(m(2)); await lauf(1000); zustandBeobachten(m(40)); await lauf(1000); zustandBeobachten(m(99));
    expect(abgleichStand()).toBe("laeuft"); expect(liste().nichtGelesen).toContain("Abgleich mit dem Wochenplan"); expect(liste().laedt).toContain("Abgleich mit dem Wochenplan");
    await lauf(2500); expect(gemeldet.map((x) => [x[0] - t0, x[1]])).toEqual([[4000, 99]]); expect(abgleichStand()).toBe(null); expect(liste().nichtGelesen).not.toContain("Abgleich mit dem Wochenplan");
  });
  it("23.12 : ce qui revient sûrement à ce profil est dans la liste tout de suite, entier, avant la publication ; la relecture n'y change rien", async () => {
    const f = m(7, ["ln_fehlt"], { inhaber: ["chefin"] }); zustandBeobachten(f); expect(abgleichStand()).toBe("laeuft"); expect(gemeldet).toHaveLength(0);
    const vorher = liste(); expect(vorher.nichtGelesen).not.toContain("Abgleich mit dem Wochenplan"); expect(vorher.zahlen.offen).toBeGreaterThan(0);
    await lauf(3000); expect(gemeldet).toHaveLength(1); expect(abgleichStand()).toBe(null); expect(liste().zahlen).toEqual(vorher.zahlen);
  });
  it("24.12 : toutes les sources sont là, la mesure part aussitôt, une seule fois", async () => {
    zustandBeobachten(m(4)); messungIstGanz(); messungIstGanz(); await lauf(10); expect(gemeldet).toHaveLength(1); expect(abgleichStand()).toBe(null); await lauf(5000); expect(gemeldet).toHaveLength(1); messungIstGanz(); await lauf(10); expect(gemeldet).toHaveLength(1);
  });
  it("24.12 : la relecture d'une publication d'avant ne clôt pas la comparaison ; le nombre ne recule pas", async () => {
    const f = (n) => m(n, ["ln_fehlt"], { inhaber: ["chefin"] }), warte = (ms) => new Promise((ok) => setTimeout(ok, ms)); let ablage = [];
    zustandTorSetzen(nachMelden({ an: () => true, rpc: async (n, a) => { if (n === "zwilling_fakten_melden") { await warte(500); ablage = a.p_fakten; return null; } const da = ablage; await warte(700); return { fakten: da.map((x) => ({ ...x, id: `kompass:${x.id}`, quelle: "kompass" })), ich: ["chefin"] }; } }));
    zustandBeobachten(f(2)); messungIstGanz(); await lauf(550); zustandBeobachten(f(9)); const soll = liste().zahlen.offen; messungIstGanz(); const gesehen = []; for (let i = 0; i < 40; i++) { await lauf(100); gesehen.push(liste().zahlen.offen); }
    expect([...new Set(gesehen)]).toEqual([soll]); expect(abgleichStand()).toBe(null);
  });
  describe("24.12 : la publication n'aboutit pas ; la liste montre ce que l'appareil a mesuré, sans « wird gelesen »", () => {
    const f = (n) => [...Array(n)].map((_, i) => ({ id: `ln_fehlt:f${i}`, regel: "ln_fehlt", titel: `P-${i}`, frist: null, schwere: "rot", daten: {}, inhaber: ["chefin"] })), M = (n, fremd = false) => ({ gemessen: ["ln_fehlt"], fakten: fremd ? [...f(n), { ...f(1)[0], id: "ln_fehlt:kat", inhaber: undefined, katalog_id: "k" }] : f(n) });
    const zeig = () => { const l = bestandNeu().sieh("chefin", liste()); return { offen: l.bestand && l.bestand.offen, laedt: l.laedt.includes("Abgleich mit dem Wochenplan") }; }, nie = new Promise(() => {});
    const FAELLE = { "refus (42501)": async () => { throw Object.assign(new Error("verboten"), { code: "42501" }); }, "réseau tombé": async () => { throw new TypeError("Failed to fetch"); }, "serveur sans réponse": () => nie, "relecture tombée": async (n) => { if (n === "zwilling_fakten_melden") return null; throw new TypeError("Failed to fetch"); } };
    for (const [name, rpc] of Object.entries(FAELLE)) it(`${name} : le nombre est là, et y reste`, async () => {
      zustandTorSetzen(nachMelden({ an: () => true, rpc })); zustandBeobachten(M(4, true)); expect(zeig()).toEqual({ offen: null, laedt: true });
      await lauf(12000); const da = zeig(); expect(da.laedt).toBe(false); expect(da.offen).toBeGreaterThan(0); expect(liste().nichtGelesen).toContain("Abgleich mit dem Wochenplan");
      zustandBeobachten(M(5, true)); expect(zeig().laedt).toBe(false); expect(zeig().offen).toBeGreaterThanOrEqual(da.offen);
    });
    it("une demande restée sans réponse ne bloque pas les suivantes : un essai par minute, puis la comparaison se ferme", async () => {
      let tot = true, n = 0; zustandTorSetzen(nachMelden({ an: () => true, rpc: async (name, a) => { if (name === "zwilling_fakten_melden") { n += 1; if (tot) return nie; server = a.p_fakten; return null; } return { fakten: server.map((x) => ({ ...x, id: `kompass:${x.id}`, quelle: "kompass" })), ich: ["chefin"] }; } }));
      zustandBeobachten(M(4, true)); for (let i = 0; i < 12; i++) { await lauf(5000); zustandBeobachten(M(4 + (i % 2), true)); } expect(n).toBeLessThanOrEqual(2); tot = false; await lauf(120000); expect(abgleichStand()).toBe(null); expect(zeig().laedt).toBe(false);
    });
    it("rien d'incertain : le nombre n'a jamais attendu, et rien n'est dit « nicht gelesen »", async () => { zustandTorSetzen(nachMelden({ an: () => true, rpc: FAELLE["réseau tombé"] })); zustandBeobachten(M(4)); expect(zeig().offen).toBeGreaterThan(0); await lauf(12000); expect(zeig().laedt).toBe(false); expect(liste().nichtGelesen).not.toContain("Abgleich mit dem Wochenplan"); });
    it("le serveur revient : la publication est refaite après une minute, la comparaison se ferme", async () => {
      let tot = true; zustandTorSetzen(nachMelden({ an: () => true, rpc: async (n, a) => { if (tot) throw new TypeError("Failed to fetch"); if (n === "zwilling_fakten_melden") { server = a.p_fakten; return null; } return { fakten: server.map((x) => ({ ...x, id: `kompass:${x.id}`, quelle: "kompass" })), ich: ["chefin"] }; } }));
      zustandBeobachten(M(4, true)); await lauf(12000); expect(abgleichStand()).toBe("fehler"); tot = false; await lauf(61000); expect(abgleichStand()).toBe(null); expect(liste().nichtGelesen).not.toContain("Abgleich mit dem Wochenplan");
    });
  });
  it("des mesures sans pause ne repoussent pas l'envoi au-delà de cinq secondes ; un second lot part cinq secondes après le premier, pas une minute", async () => {
    const t0 = Date.now(); for (let i = 1; i <= 8; i++) { zustandBeobachten(m(i)); await lauf(1000); }
    expect(gemeldet[0][0] - t0).toBe(5000); await lauf(6000); expect(gemeldet.at(-1)[1]).toBe(8); expect(gemeldet).toHaveLength(2); expect(abgleichStand()).toBe(null);
  });
  it("un fait parti ou une règle de plus sans cas : la minute d'hier, et rien d'incomplet à dire", async () => {
    zustandBeobachten(m(3)); await lauf(3000); expect(gemeldet).toHaveLength(1);
    zustandBeobachten({ ...m(2), gemessen: ["ln_fehlt", "tausch_offen"] }); expect(abgleichStand()).toBe(null); await lauf(30000); expect(gemeldet).toHaveLength(1); await lauf(31000); expect(gemeldet).toHaveLength(2);
  });
  it("une lecture partie avant la publication ne compte pas", async () => {
    let los; lesen = new Promise((f) => { los = f; }); const { zustandNeuLesen } = await import("../laden.js"); zustandNeuLesen({ an: () => true, rpc: async () => { await lesen; return { fakten: [], ich: ["chefin"] }; } });
    zustandBeobachten(m(5)); await lauf(4000); expect(gemeldet).toHaveLength(1); expect(abgleichStand()).toBe("laeuft"); los(); await lauf(10); expect(abgleichStand()).toBe(null); expect(liste().zahlen.offen).toBeGreaterThan(0);
  });
  it("publication tombée : « nicht gelesen », pas « wird geladen »", async () => {
    zustandTorSetzen(Object.assign(async () => { throw new Error("Netz"); }, { liestNach: true })); zustandBeobachten(m(5)); await lauf(3000);
    expect(abgleichStand()).toBe("fehler"); expect(liste().nichtGelesen).toContain("Abgleich mit dem Wochenplan"); expect(liste().laedt).not.toContain("Abgleich mit dem Wochenplan");
  });
  it("clé AUS : la première part tout de suite, la suivante après une minute, comme hier", async () => {
    KARTE.an.delete("zwilling:nach_planspiel_1223"); zustandBeobachten(m(2)); await lauf(0); expect(gemeldet).toHaveLength(1); zustandBeobachten(m(99)); await lauf(50000); expect(gemeldet).toHaveLength(1); expect(abgleichStand()).toBe(null); await lauf(11000); expect(gemeldet).toHaveLength(2); expect(gemesseneRegeln()).toEqual({ ln_fehlt: 99 });
  });
});
it("das Menü rechnet neu, wenn sich die gemeinsame Lage ändert ; Schlüssel aus: wie bisher nie deshalb", async () => {
  const { zustandSetzen, zustandVersionMenue } = await import("../zustand.js"), neu = () => zustandSetzen({ fakten: [], dossiers: [] });
  const vorher = new Set(KARTE.an); KARTE.an.clear(); neu(); neu(); expect(zustandVersionMenue()).toBe(0);
  KARTE.an.add("zwilling:ein_zustand_1213"); const a = zustandVersionMenue(); neu(); expect(zustandVersionMenue()).toBeGreaterThan(a);
  KARTE.an.clear(); for (const k of vorher) KARTE.an.add(k);
});
