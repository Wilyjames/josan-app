// ============================================================
//  26.10.2026 · Audit W2, S02 — « LIRE ÉCRIT » : LE RAPPROCHEMENT DE LA
//  SEMAINE EST UN PAS NOMMÉ, COMPTÉ, ET COUPABLE AU REGISTRE.
//
//  `readWeek` (mode tables) lit les tables ET le KV ; s'ils diffèrent, le KV
//  gagne et retourne aux tables (`tabellenAbgleichen`, Wortlaut 532). Ce banc
//  tient trois choses :
//   ① AUJOURD'HUI RIEN NE CHANGE : interrupteur allumé (registre), un KV
//     différent repart aux tables, la lecture le rend — et le cas est compté ;
//   ② la garde contre la copie plus pauvre (KASTEN-01) tient toujours, comptée ;
//   ③ interrupteur COUPÉ (banc seulement) : la lecture n'écrit plus rien, rend
//     les tables, et compte l'écart — la preuve qu'on pourra couper planung
//     d'abord sans toucher au reste ;
//   ④ le bilan ne porte aucune donnée de la semaine (ni Kunde, ni nom).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], antworten: {} }));
vi.mock("../../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      const a = faux.antworten[nom];
      if (typeof a === "function") {
        const r = a(args);
        return r && r.__fehler ? { data: null, error: r.__fehler } : { data: r, error: null };
      }
      return { data: a, error: null };
    },
  },
}));

import { planungRepository, FLAG_KEY } from "../planung.js";
import { packWeek, emptyBlock } from "../../../lib/woche.js";
import { abgleichBilanz, abgleichBilanzZuruecksetzen } from "../../abgleichBilanz.js";
import { _abgleichFuerBank, abgleichBeimLesen } from "../../quellenRegister.js";

const TAG = "26.10-01.11.26";
const MONDAY = new Date(2026, 9, 26).toISOString();
const GELESEN = { struktur: "s1", bloecke: ["h1"] };

function woche(kunden) {
  return { tag: TAG, monday: MONDAY, blocks: kunden.map((k, i) => {
    const b = emptyBlock();
    b.titles[0] = `Baustelle ${i + 1}`;
    b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: k };
    return b;
  }) };
}
const kunde = (w) => w.blocks.map((b) => b.days[0].kunde);

let store, err;
beforeEach(() => {
  store = {};
  globalThis.localStorage = {
    getItem: (k) => (k === FLAG_KEY ? "tables" : store[k] ?? null),
    setItem: (k, v) => { store[k] = v; },
    removeItem: (k) => { delete store[k]; },
  };
  faux.aufrufe = []; faux.antworten = {};
  faux.antworten.plan_woche_schreiben = (args) => ({ ok: true, version: 3, woche: args.p_woche, gelesen: GELESEN });
  abgleichBilanzZuruecksetzen();
  err = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { err.mockRestore(); delete globalThis.localStorage; _abgleichFuerBank("planung", undefined); });

const geschrieben = () => faux.aufrufe.filter((x) => x.nom === "plan_woche_schreiben");
const bilanz = () => abgleichBilanz().domaenen.planung || {};

describe("S02 · planung — le rapprochement de lecture, nommé et compté", () => {
  it("① interrupteur allumé (registre d'aujourd'hui) : le KV différent repart aux tables, comme avant", async () => {
    expect(abgleichBeimLesen("planung")).toBe(false);   // R3.4 : registre d'aujourd'hui = coupé ; l'interrupteur se joue ici
    _abgleichFuerBank("planung", true);
    store["plan:week:" + TAG] = JSON.stringify(packWeek(woche(["KV A", "KV B"])));
    faux.antworten.plan_woche_lesen = { woche: packWeek(woche(["Tab A", "Tab B"])), gelesen: GELESEN };
    const w = await planungRepository.readWeek(TAG);
    expect(kunde(w)).toEqual(["KV A", "KV B"]);
    expect(geschrieben()).toHaveLength(1);
    expect(bilanz()).toEqual({ nachgezogen: 1 });
  });

  it("① bis — KV et tables égaux : aucune écriture, compté « gleich »", async () => {
    const gleich = woche(["Gleich"]);   // une seule semaine : `emptyBlock` tire des sid neufs
    store["plan:week:" + TAG] = JSON.stringify(packWeek(gleich));
    faux.antworten.plan_woche_lesen = { woche: packWeek(gleich), gelesen: GELESEN };
    await planungRepository.readWeek(TAG);
    expect(geschrieben()).toHaveLength(0);
    expect(bilanz()).toEqual({ gleich: 1 });
  });

  it("① ter — le dépôt échoue : le KV est rendu (comme avant), compté « fehlgeschlagen »", async () => {
    _abgleichFuerBank("planung", true);   // R3.4
    store["plan:week:" + TAG] = JSON.stringify(packWeek(woche(["KV A"])));
    faux.antworten.plan_woche_lesen = { woche: packWeek(woche(["Tab A"])), gelesen: GELESEN };
    faux.antworten.plan_woche_schreiben = () => ({ __fehler: { message: "statement timeout" } });
    const w = await planungRepository.readWeek(TAG);
    expect(kunde(w)).toEqual(["KV A"]);
    expect(bilanz()).toEqual({ fehlgeschlagen: 1 });
  });

  it("② la copie KV plus pauvre ne retourne pas aux tables (KASTEN-01), et c'est compté", async () => {
    store["plan:week:" + TAG] = JSON.stringify(packWeek(woche(["KV A"])));
    faux.antworten.plan_woche_lesen = { woche: packWeek(woche(["Tab A", "Tab B", "Tab C"])), gelesen: GELESEN };
    const w = await planungRepository.readWeek(TAG);
    expect(kunde(w)).toEqual(["Tab A", "Tab B", "Tab C"]);
    expect(geschrieben()).toHaveLength(0);
    expect(bilanz()).toEqual({ kv_aermer: 1 });
  });

  it("③ interrupteur coupé : la lecture n'écrit plus, rend les tables, et compte l'écart", async () => {
    _abgleichFuerBank("planung", false);
    store["plan:week:" + TAG] = JSON.stringify(packWeek(woche(["KV A", "KV B"])));
    faux.antworten.plan_woche_lesen = { woche: packWeek(woche(["Tab A", "Tab B"])), gelesen: GELESEN };
    const w = await planungRepository.readWeek(TAG);
    expect(kunde(w)).toEqual(["Tab A", "Tab B"]);
    expect(geschrieben(), "une LECTURE n'écrit rien").toHaveLength(0);
    expect(bilanz()).toEqual({ abweichend_ungeschrieben: 1 });
  });

  it("④ le bilan ne porte que des cas et des nombres", async () => {
    store["plan:week:" + TAG] = JSON.stringify(packWeek(woche(["Geheim GmbH"])));
    faux.antworten.plan_woche_lesen = { woche: packWeek(woche(["Andere AG"])), gelesen: GELESEN };
    await planungRepository.readWeek(TAG);
    const s = JSON.stringify(abgleichBilanz());
    expect(s).not.toMatch(/Geheim|Andere|Baustelle/);
    for (const v of Object.values(bilanz())) expect(typeof v).toBe("number");
  });
});
