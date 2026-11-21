// ============================================================
//  M8.planung · nuit 21.11.2026 · lot n°199 — LA CLOCHE « bitte bestätigen » SE SOLDE POUR LA RÉPONSE GARDÉE.
//
//  Ce banc joue `gehalteneGlockeErledigen` (gehalteneGlocke.js) et la mémoire des soldes tombés faute de réseau
//  (notifications/repository.js). Le monde réel (tunnel, chemin TABLES, retour du réseau) :
//  gehalten-glocke-erledigt-tabellen-pglite.test.js.
//   · témoin des cartes : seule « an » allume ;
//   · réponse GARDÉE, clé « an » → le solde de la Schicht est demandé, UNE fois par geste, en tâche de fond ;
//   · le geste n'attend pas le solde (porte muette), un solde qui lève ne change rien (porte qui lève) ;
//   · clé AUS, réponse non gardée : rien n'est demandé.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const FILE = { liste: [], eintrag: null };
vi.mock("../../lib/storage.js", async (orig) => { const S = await orig(); return { ...S,
  ausstehendeSchreibungen: () => FILE.liste, ausstandEintrag: (k) => (k === "state:conf2" ? FILE.eintrag : null) }; });

import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { gehalteneGlockeErledigen, gehaltenGlockeErledigtAn, GEHALTEN_GLOCKE_ERLEDIGT_SCHALTER } from "../../modules/bestaetigung/gehalteneGlocke.js";
import { wKey } from "../../modules/bestaetigung/logic.js";

const CLE = "bestaetigung:gehalten_glocke_erledigt_1121";
const TAG = "07.12-13.12.26";
const MA = { name: "Erika Muster", maId: "M1" };
const SK = "b0:t3:p1";
const W = wKey(TAG, MA.name);
const args = (status, gesteTs = "2026-12-09T05:12:00.000Z") => ({ tag: TAG, name: MA.name, maId: MA.maId, schichtKey: SK, status, grund: status === "abgelehnt" ? "krank" : null,
  quelle: "app", baustelle: "ERFUNDEN-NORD", ziel: { weekTag: TAG, bi: 0, tag: 3 }, gesteTs });
const kollision = () => Object.assign(new Error("Kollision (veraltet): state:conf2"), { kollision: true });
const gehalten = (status) => {
  FILE.liste = [{ key: "state:conf2", ts: 1, grund: "kollision", wartetAufBestaetigung: false, nurImSpeicher: false }];
  FILE.eintrag = { grund: "kollision", teilVersuche: 0, server: null, alle: [],
    json: JSON.stringify({ [W]: { schichten: { [SK]: { st: status, ts: "2026-12-09T05:12:00.000Z" } } } }) };
};
const karte = (wert) => schalterLeserSetzen(() => (wert === undefined ? {} : { [CLE]: wert }));
const ruhe = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); await new Promise((r) => { setTimeout(r, 8); }); };
let lfd = 0;

beforeEach(() => { FILE.liste = []; FILE.eintrag = null; karte(undefined); });

describe("lot n°199 — solder la cloche « bitte bestätigen » de la réponse GARDÉE", () => {
  it("TÉMOIN des cartes : absente, \"\", \"aus\", \"ein\", true, \"AN\" → AUS ; \"an\" seul allume", () => {
    expect(GEHALTEN_GLOCKE_ERLEDIGT_SCHALTER).toBe(CLE);
    for (const wert of [undefined, "", "aus", "ein", true, "AN"]) { karte(wert); expect([wert, gehaltenGlockeErledigtAn()]).toEqual([wert, false]); }
    karte("an"); expect(gehaltenGlockeErledigtAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("carte illisible"); }); expect(gehaltenGlockeErledigtAn()).toBe(false);
  });

  it("clé « an », réponse gardée : le solde de LA Schicht est demandé (maId, semaine, bloc, jour), une fois par geste", async () => {
    karte("an"); gehalten("abgelehnt");
    const erledigen = vi.fn(async () => 1);
    const ts = "2026-12-09T05:12:0" + (++lfd) + ".000Z";
    expect(gehalteneGlockeErledigen(kollision(), args("abgelehnt", ts), erledigen)).toBe(true);
    expect(gehalteneGlockeErledigen(kollision(), args("abgelehnt", ts), erledigen)).toBe(false);    // l'essai rejoué du même geste (mitWiederholung)
    await ruhe();
    expect(erledigen.mock.calls).toEqual([["M1", { weekTag: TAG, block: 0, tag: 3 }]]);
    expect(gehalteneGlockeErledigen(kollision(), args("abgelehnt", ts + "x"), erledigen)).toBe(true); // un AUTRE geste
    await ruhe();
    expect(erledigen).toHaveBeenCalledTimes(2);
  });

  it("PORTE MUETTE : le solde ne répond jamais — l'appel rend la main tout de suite", async () => {
    karte("an"); gehalten("bestaetigt");
    const erledigen = vi.fn(() => new Promise(() => {}));
    const t0 = Date.now();
    expect(gehalteneGlockeErledigen(kollision(), args("bestaetigt", "muet-" + (++lfd)), erledigen)).toBe(true);
    expect(Date.now() - t0).toBeLessThan(50);
    await ruhe(); expect(erledigen).toHaveBeenCalledTimes(1);
  });

  it("PORTE QUI LÈVE : le solde lève (sync ou async) — rien ne remonte", async () => {
    karte("an"); gehalten("bestaetigt");
    const rejet = vi.fn(async () => { throw new Error("glocke_meldungen: TypeError: Failed to fetch"); });
    const leve = vi.fn(() => { throw new Error("sync"); });
    const unbehandelt = vi.fn(); process.on("unhandledRejection", unbehandelt);
    try {
      expect(gehalteneGlockeErledigen(kollision(), args("bestaetigt", "leve-" + (++lfd)), rejet)).toBe(true);
      expect(gehalteneGlockeErledigen(kollision(), args("bestaetigt", "leve-" + (++lfd)), leve)).toBe(true);
      await ruhe();
      expect([rejet.mock.calls.length, leve.mock.calls.length, unbehandelt.mock.calls.length]).toEqual([1, 1, 0]);
    } finally { process.off("unhandledRejection", unbehandelt); }
  });

  it("clé AUS : rien n'est demandé (aujourd'hui) ; clé « an » sans réponse gardée : rien non plus", async () => {
    gehalten("abgelehnt");
    const erledigen = vi.fn(async () => 1);
    expect(gehalteneGlockeErledigen(kollision(), args("abgelehnt", "aus-" + (++lfd)), erledigen)).toBe(false);
    karte("an"); FILE.liste = []; FILE.eintrag = null;                                               // la file ne garde rien : refus ordinaire
    expect(gehalteneGlockeErledigen(kollision(), args("abgelehnt", "nichts-" + (++lfd)), erledigen)).toBe(false);
    expect(gehalteneGlockeErledigen(new Error("Keine Berechtigung"), args("abgelehnt", "nichts-" + (++lfd)), erledigen)).toBe(false);
    await ruhe(); expect(erledigen).not.toHaveBeenCalled();
  });
});
