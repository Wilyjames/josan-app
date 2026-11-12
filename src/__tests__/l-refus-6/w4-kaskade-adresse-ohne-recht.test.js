// ============================================================
//  L-REFUS-6 · W4 (11.11.2026) — préalable à l'EIN de 20261111428800.
//  La suppression d'une Baustelle retire son adresse du carnet (baustelleCascade.js:2012-2026). Sous EIN de
//  read_from["stammdaten.adresse_nur_recht"], le serveur refuse ce changement (42501, trg_17) à un profil
//  SANS baustellen.adresse_bearbeiten ; la cascade tombait. Le magasin ci-dessous joue ce juge : une écriture
//  de app:stammdaten qui CHANGE baustellenAdr sans le droit, sous EIN, lève 42501 (comme le serveur).
//  ROUGE AVANT : ① (la cascade lève / l'adresse part). VERT : l'adresse reste, `adresseBehalten`, le reste passe.
//  Contre-preuves : avec le droit (EIN) et sous AUS, l'adresse part comme avant.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const welt = vi.hoisted(() => ({ karte: {}, recht: false }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), readFromKarte: () => ({ ...welt.karte }) }));
vi.mock("../../lib/rechte.js", async (orig) => { const o = await orig(); return { ...o, hatRecht: (n, ...r) => (n === "baustellen.adresse_bearbeiten" ? welt.recht : o.hatRecht(n, ...r)) }; });
vi.mock("../../lib/storage.js", async (orig) => {
  const o = await orig();
  const sSet = async (k, v, ...rest) => {
    if (k === "app:stammdaten" && welt.karte["stammdaten.adresse_nur_recht"] === "ein" && !welt.recht) {
      const alt = (o.MEM[k] && (typeof o.MEM[k] === "string" ? JSON.parse(o.MEM[k]) : o.MEM[k])) || (await o.sGet(k, {}));
      if (JSON.stringify((alt && alt.baustellenAdr) || {}) !== JSON.stringify((v && v.baustellenAdr) || {})) {
        const e = new Error("app:stammdaten: baustellen_adresse gehört nicht zum eigenen Schreibbereich"); e.code = "42501"; e.status = 403; throw e;
      }
    }
    return o.sSet(k, v, ...rest);
  };
  // Liaisons VIVANTES (DEMO est un `let` du module) : un « { ...o } » figerait DEMO à false.
  const m = {}; for (const k of Object.keys(o)) Object.defineProperty(m, k, { enumerable: true, get: () => (k === "sSet" ? sSet : o[k]) });
  return m;
});

const { MEM, setDemo, sGet, sSet } = await import("../../lib/storage.js");
const { emptyBlock } = await import("../../lib/woche.js");
const { baustellenLoeschplan, baustelleSidecarsLoeschen, adresseNurRechtGesperrt } = await import("../../lib/baustelleCascade.js");

const TAG = "24.08-30.08.26";
const mk = (t) => { const b = emptyBlock(); b.titles[0] = t; b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: t + "-1", status: "Erfolgreich" }; return b; };
const woche = () => [{ tag: TAG, monday: "2026-08-24", blocks: [mk("Hbf Musterstadt"), mk("Gleis Süd")] }];
const ADR = { "Hbf Musterstadt": "Bahnhofplatz 1, 11111 Musterstadt", "Gleis Süd": "Südweg 2, 11111 Musterstadt" };

async function loeschen({ karte, recht }) {
  await sSet("app:stammdaten", { firma: "Musterbau", baustellenAdr: { ...ADR } });   // le carnet, posé avant que le juge ne s'arme
  welt.karte = karte; welt.recht = recht;
  const plan = baustellenLoeschplan(woche(), { weekTag: TAG, bi: 1 });
  let fehler = null, erg = null;
  try { erg = await baustelleSidecarsLoeschen(plan, { wer: "Test", drole: "master" }); } catch (e) { fehler = e; }
  const sd = await sGet("app:stammdaten", {});
  return { fehler, erg, adr: (sd && sd.baustellenAdr) || {} };
}

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); welt.karte = {}; welt.recht = false; vi.spyOn(console, "warn").mockImplementation(() => {}); });

describe("W4 · la cascade de suppression ne touche à l'adresse qu'avec le droit", () => {
  it("① EIN, sans le droit : la cascade réussit, l'adresse reste, « adresse conservée »", async () => {
    const { fehler, erg, adr } = await loeschen({ karte: { "stammdaten.adresse_nur_recht": "ein" }, recht: false });
    expect(fehler && fehler.message, "la cascade ne doit pas tomber sur 42501").toBeFalsy();
    expect(adr["Gleis Süd"]).toBe(ADR["Gleis Süd"]);
    expect(erg && erg.adresseBehalten).toBe(true);
  });
  it("② EIN, avec le droit : l'adresse du chantier supprimé part (comme avant)", async () => {
    const { fehler, erg, adr } = await loeschen({ karte: { "stammdaten.adresse_nur_recht": "ein" }, recht: true });
    expect(fehler).toBe(null);
    expect(adr["Gleis Süd"]).toBeUndefined();
    expect(adr["Hbf Musterstadt"]).toBe(ADR["Hbf Musterstadt"]);
    expect(erg.adresseBehalten).toBe(false);
  });
  it("③ AUS (Standard), sans le droit : mot pour mot comme avant — l'adresse part", async () => {
    const { fehler, adr } = await loeschen({ karte: {}, recht: false });
    expect(fehler).toBe(null);
    expect(adr["Gleis Süd"]).toBeUndefined();
  });
  it("④ le verrou lui-même : seulement « ein » ET sans le droit", () => {
    expect(adresseNurRechtGesperrt({ karte: { "stammdaten.adresse_nur_recht": "ein" }, darf: false })).toBe(true);
    expect(adresseNurRechtGesperrt({ karte: { "stammdaten.adresse_nur_recht": "ein" }, darf: true })).toBe(false);
    expect(adresseNurRechtGesperrt({ karte: { "stammdaten.adresse_nur_recht": "an" }, darf: false })).toBe(false);
    expect(adresseNurRechtGesperrt({ karte: {}, darf: false })).toBe(false);
  });
});
