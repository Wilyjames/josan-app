// ============================================================
//  06.12.2026 · M10-P (mission 21, point 3 ; défaut transmis par B1, audit des
//  circuits du 04.12, GRAND-CHANTIER/B/plan-dispo.md ligne 15).
//  App.jsx `persistAll` réécrit `plan:index` avec les seules semaines que
//  l'écran tient : une semaine non lue (lecture tombée au démarrage, ou pas
//  encore hydratée) sort de l'index au prochain « Woche hinzufügen » / copie.
//  Clé planung:index_vereinigen_1206 (AUS = hier) ; l'appelant demande la
//  fusion par `writeIndex(tags, { vereinigen: true })` (écritures partielles
//  de persistAll — diff d'App.jsx proposé à M3). Harnais de la suite F23
//  (f23b-index-panne-nicht-ueberschreiben). Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }) } }));

const FLAG_KEY = "v2:read_from";
const KEY = "plan:index";
let P, planungRepository, SK, lesen, gelesen, geschrieben, lokal;
beforeEach(async () => {
  lokal = {}; geschrieben = []; gelesen = 0;
  lesen = async () => null;
  globalThis.localStorage = {
    getItem: (k) => (k === FLAG_KEY ? "kv" : lokal[k] ?? null),
    setItem: (k, v) => { lokal[k] = String(v); },
    removeItem: (k) => { delete lokal[k]; },
  };
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", {
    storage: {
      get: (k) => { if (k !== KEY) return Promise.resolve(null); gelesen++; return lesen(k); },
      set: async (k, json) => { if (k === KEY) geschrieben.push(JSON.parse(json)); return { version: geschrieben.length }; },
    },
    addEventListener() {}, removeEventListener() {}, localStorage: globalThis.localStorage,
  });
  vi.resetModules();
  P = await import("../repositories/planung.js"); planungRepository = P.planungRepository;
  SK = await import("../../lib/schalterKarte.js");
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { SK && SK.schalterLeserSetzen(null); delete globalThis.localStorage; vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const AN = () => SK.schalterLeserSetzen(() => ({ [P.PLAN_INDEX_VEREINIGEN_SCHALTER]: "an" }));
const keinNetz = async () => { throw new TypeError("Failed to fetch"); };
const server = (tags, v = 7) => async () => ({ key: KEY, value: JSON.stringify(tags), version: v });
// Le serveur porte trois semaines ; l'écran n'a pas pu lire « 30.11-06.12.26 » au démarrage (wochenLesen → null, filtrée).
const SERVER = ["23.11-29.11.26", "30.11-06.12.26", "07.12-13.12.26"];
const ECRAN = ["23.11-29.11.26", "07.12-13.12.26"];
const NEU = "14.12-20.12.26";
/** persistAll(nd, { tags: [NEU] }) tel qu'App.jsx l'écrit, avec le diff proposé (`{ vereinigen: !!nur }`). */
const wocheHinzufuegen = (vorschlag) => planungRepository.writeIndex([...ECRAN, NEU], vorschlag ? { vereinigen: true } : undefined);

describe("la clé", () => {
  it("son nom ; « an » seulement", () => {
    expect(P.PLAN_INDEX_VEREINIGEN_SCHALTER).toBe("planung:index_vereinigen_1206");
    for (const v of [undefined, "", "aus", "ein", true, "AN"]) { SK.schalterLeserSetzen(() => ({ [P.PLAN_INDEX_VEREINIGEN_SCHALTER]: v })); expect(P.planIndexVereinigenAn(), String(v)).toBe(false); }
    AN(); expect(P.planIndexVereinigenAn()).toBe(true);
  });
});

describe("M10-P · point 3 — « Woche hinzufügen » et la semaine non lue", () => {
  it("AUS = hier : la semaine non lue sort de l'index, sans relecture (le défaut, gardé) — avec ou sans `vereinigen`", async () => {
    lesen = server(SERVER);
    await wocheHinzufuegen(false);
    await wocheHinzufuegen(true);
    expect(geschrieben).toEqual([[...ECRAN, NEU], [...ECRAN, NEU]]);
    expect(gelesen, "AUS : aucune lecture de plus").toBe(0);
  });

  it("AN, appel d'aujourd'hui (sans `vereinigen`) : rien ne change — le diff d'App.jsx reste nécessaire", async () => {
    AN(); lesen = server(SERVER);
    await wocheHinzufuegen(false);
    expect(geschrieben).toEqual([[...ECRAN, NEU]]);
    expect(gelesen).toBe(0);
  });

  it("AN + `vereinigen` : l'index du serveur est relu, la semaine non lue reste (après celles de l'écran)", async () => {
    AN(); lesen = server(SERVER);
    await wocheHinzufuegen(true);
    expect(geschrieben).toEqual([[...ECRAN, NEU, "30.11-06.12.26"]]);
    expect(gelesen).toBe(1);
  });

  it("AN + `vereinigen`, rien de manquant : exactement l'index d'hier", async () => {
    AN(); lesen = server([...ECRAN]);
    await wocheHinzufuegen(true);
    expect(geschrieben).toEqual([[...ECRAN, NEU]]);
  });

  it("AN + `vereinigen`, aucun index au serveur (il répond) : l'index de l'écran", async () => {
    AN(); lesen = async () => null;
    await wocheHinzufuegen(true);
    expect(geschrieben).toEqual([[...ECRAN, NEU]]);
  });

  it("AN + `vereinigen`, index illisible : refus nommé, rien n'est écrit (comme la suite F23)", async () => {
    AN(); lesen = keinNetz;
    await expect(wocheHinzufuegen(true)).rejects.toThrow(/Wochenverzeichnis/);
    expect(geschrieben).toEqual([]);
    expect(P.kvPanneFuer(KEY)).toBeTruthy();
    lesen = server(SERVER);
    await wocheHinzufuegen(true);
    expect(geschrieben).toEqual([[...ECRAN, NEU, "30.11-06.12.26"]]);
    expect(P.kvPanneFuer(KEY)).toBeNull();
  });

  it("AN : une écriture ENTIÈRE (sans `vereinigen` : « Einsatzplanung entfernen », démo, import) reste un remplacement", async () => {
    AN(); lesen = server(SERVER);
    await planungRepository.writeIndex([]);
    expect(geschrieben).toEqual([[]]);
  });
});
