// ============================================================
//  WORTLAUT 532, DOMAINE 1 — LE CHEMIN CLIENT DU MODE « tables ».
//
//  Le serveur est simulé (les deux fonctions, `plan_woche_lesen` et
//  `plan_woche_schreiben`) ; la règle serveur elle-même est tenue par le banc
//  PGlite `wortlaut-532-plan-woche-tabellen-pglite`. Ici, on tient l'ordre et
//  le contrat du client :
//   ① la lecture passe par `plan_woche_lesen`, et ses empreintes repartent
//     avec l'écriture suivante ;
//   ② l'écriture appelle le serveur D'ABORD, puis recopie au KV la semaine
//     que le serveur REND (elle porte aussi les gestes des autres) ;
//   ③ un refus du serveur remonte avec son code et sa phrase, et rien n'est
//     écrit au KV ;
//   ④ une semaine absente des tables se lit au KV, et la première écriture
//     part sans empreintes.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], antworten: {} }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      const a = faux.antworten[nom];
      return { data: typeof a === "function" ? a(args) : a, error: null };
    },
  },
}));

import { planungRepository, FLAG_KEY, PLAN_TABELLEN_REFUS } from "../repositories/planung.js";
import { packWeek, unpackWeek, emptyBlock } from "../../lib/woche.js";
import { _abgleichFuerBank } from "../quellenRegister.js";   // R3.4 : le rapprochement à la lecture est COUPÉ en production ; ce banc garde la fonction elle-même sous son interrupteur
import { ohneStand } from "../../lib/planStand.js";

const TAG = "12.10-18.10.26";
function woche(kunde = "DB Netz") {
  const b = emptyBlock();
  b.titles[0] = "Musterstrecke";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde };
  return { tag: TAG, monday: new Date(2026, 9, 12).toISOString(), blocks: [b] };
}
const GELESEN = { struktur: "s1", bloecke: ["h1"] };
let store;

beforeEach(() => {
  store = {};
  globalThis.localStorage = {
    getItem: (k) => (k === FLAG_KEY ? "tables" : store[k] ?? null),
    setItem: (k, v) => { store[k] = v; },
    removeItem: (k) => { delete store[k]; },
  };
  faux.aufrufe = [];
  faux.antworten = {};
});
afterEach(() => { delete globalThis.localStorage; });

const kvWoche = () => {
  const roh = store["plan:week:" + TAG];
  return roh ? unpackWeek(JSON.parse(roh)) : null;
};

// R3.4 : ces cas jouent `tabellenAbgleichen` lui-même — interrupteur de banc allumé ;
// le défaut de production (coupé) est tenu par src/data/__tests__/r34-plan-ohne-read-repair.test.js.
beforeEach(() => { _abgleichFuerBank("planung", true); });
afterEach(() => { _abgleichFuerBank("planung", undefined); });

describe("532 · le chemin client du mode « tables »", () => {
  it("① ② la lecture garde les empreintes, l'écriture les renvoie puis recopie l'état du serveur au KV", async () => {
    const lu = woche();
    faux.antworten.plan_woche_lesen = { woche: packWeek(lu), gelesen: GELESEN, version: 3 };
    const w = await planungRepository.readWeek(TAG);
    expect(ohneStand(w)).toEqual(unpackWeek(packWeek(lu)));

    // le serveur rend une semaine qui porte AUSSI le geste d'un autre
    const vomServer = woche("Fremde Kunde, vom Server");
    faux.antworten.plan_woche_schreiben = { ok: true, version: 4, geschrieben: [0],
      woche: packWeek(vomServer), gelesen: { struktur: "s1", bloecke: ["h2"] } };
    const geaendert = woche("Meine Kunde");
    await planungRepository.writeWeek(TAG, geaendert);

    const s = faux.aufrufe.find((x) => x.nom === "plan_woche_schreiben");
    expect(s, "le serveur est appelé").toBeTruthy();
    expect(s.args.p_gelesen, "les empreintes lues repartent").toEqual(GELESEN);
    expect(unpackWeek(s.args.p_woche).blocks[0].days[0].kunde).toBe("Meine Kunde");
    // le KV porte la semaine RENDUE par le serveur, pas celle envoyée
    expect(kvWoche().blocks[0].days[0].kunde).toBe("Fremde Kunde, vom Server");
  });

  it("② l'écriture suivante repart avec les empreintes que le serveur a rendues", async () => {
    faux.antworten.plan_woche_lesen = { woche: packWeek(woche()), gelesen: GELESEN, version: 3 };
    await planungRepository.readWeek(TAG);
    faux.antworten.plan_woche_schreiben = { ok: true, version: 4, geschrieben: [0],
      woche: packWeek(woche("A")), gelesen: { struktur: "s1", bloecke: ["h2"] } };
    await planungRepository.writeWeek(TAG, woche("A"));
    faux.antworten.plan_woche_schreiben = { ok: true, version: 5, geschrieben: [0],
      woche: packWeek(woche("B")), gelesen: { struktur: "s1", bloecke: ["h3"] } };
    await planungRepository.writeWeek(TAG, woche("B"));
    const zweite = faux.aufrufe.filter((x) => x.nom === "plan_woche_schreiben")[1];
    expect(zweite.args.p_gelesen).toEqual({ struktur: "s1", bloecke: ["h2"] });
  });

  it("③ un refus remonte avec son code et sa phrase, et rien n'est écrit au KV", async () => {
    faux.antworten.plan_woche_lesen = { woche: packWeek(woche()), gelesen: GELESEN, version: 3 };
    await planungRepository.readWeek(TAG);
    faux.antworten.plan_woche_schreiben = { ok: false, code: "kasten_geaendert", kaesten: [0],
      woche: packWeek(woche("Fremd")), gelesen: { struktur: "s1", bloecke: ["h9"] } };
    let fehler = null;
    try { await planungRepository.writeWeek(TAG, woche("Meins")); } catch (e) { fehler = e; }
    expect(fehler).toBeTruthy();
    expect(fehler.code).toBe("kasten_geaendert");
    expect(fehler.kaesten).toEqual([0]);
    expect(fehler.message).toBe(PLAN_TABELLEN_REFUS.kasten_geaendert);
    expect(store["plan:week:" + TAG], "rien au KV").toBeUndefined();
  });

  it("⑤ KV et tables égaux : la lecture ne réécrit rien", async () => {
    const w = woche("Gleich");
    store["plan:week:" + TAG] = JSON.stringify(packWeek(w));
    faux.antworten.plan_woche_lesen = { woche: packWeek(w), gelesen: GELESEN, version: 2 };
    await planungRepository.readWeek(TAG);
    expect(faux.aufrufe.filter((x) => x.nom === "plan_woche_schreiben")).toHaveLength(0);
  });

  it("⑥ le KV écrit par un autre chemin (page d'avant la bascule, outil) gagne, et retourne aux tables", async () => {
    store["plan:week:" + TAG] = JSON.stringify(packWeek(woche("Vom Werkzeug, nur im KV")));
    faux.antworten.plan_woche_lesen = { woche: packWeek(woche("Alt in den Tabellen")), gelesen: GELESEN, version: 2 };
    faux.antworten.plan_woche_schreiben = (args) => ({ ok: true, version: 3, geschrieben: [0],
      woche: args.p_woche, gelesen: { struktur: "s1", bloecke: ["h5"] } });
    const w = await planungRepository.readWeek(TAG);
    expect(w.blocks[0].days[0].kunde).toBe("Vom Werkzeug, nur im KV");
    const s = faux.aufrufe.find((x) => x.nom === "plan_woche_schreiben");
    expect(s, "la semaine du KV est redéposée dans les tables").toBeTruthy();
    expect(unpackWeek(s.args.p_woche).blocks[0].days[0].kunde).toBe("Vom Werkzeug, nur im KV");
    expect(s.args.p_gelesen, "avec les empreintes de la lecture qui vient d'avoir lieu").toEqual(GELESEN);
  });

  it("⑦ sans droit d'écrire, la lecture rend la semaine du KV et ne lève pas", async () => {
    store["plan:week:" + TAG] = JSON.stringify(packWeek(woche("Nur im KV")));
    faux.antworten.plan_woche_lesen = { woche: packWeek(woche("Alt")), gelesen: GELESEN, version: 2 };
    faux.antworten.plan_woche_schreiben = () => { throw new Error("Keine Berechtigung, den Wochenplan zu schreiben"); };
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const w = await planungRepository.readWeek(TAG);
    expect(w.blocks[0].days[0].kunde).toBe("Nur im KV");
    err.mockRestore();
  });

  it("④ une semaine absente des tables se lit au KV, et la première écriture part sans empreintes", async () => {
    store["plan:week:" + TAG] = JSON.stringify(packWeek(woche("Aus dem KV")));
    faux.antworten.plan_woche_lesen = { woche: null, gelesen: null, version: null };
    const w = await planungRepository.readWeek(TAG);
    expect(w.blocks[0].days[0].kunde).toBe("Aus dem KV");
    faux.antworten.plan_woche_schreiben = { ok: true, version: 1, geschrieben: [0],
      woche: packWeek(woche("Erste")), gelesen: GELESEN };
    await planungRepository.writeWeek(TAG, woche("Erste"));
    const s = faux.aufrufe.find((x) => x.nom === "plan_woche_schreiben");
    expect(s.args.p_gelesen).toBeNull();
  });
});
