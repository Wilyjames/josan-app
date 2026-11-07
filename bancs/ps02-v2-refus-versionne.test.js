// ============================================================
//  AUDIT plan-schicht · PS-02 (06.11.2026, banc ROUGE sur a1f95e4a4)
//  Une Schicht REFUSÉE puis MODIFIÉE par la Dispo reste « abgelehnt » pour
//  toujours, et « Plan senden » ne la renvoie jamais :
//   · kv.antwort n'écrit `snap`/`v` QUE pour « bestaetigt » (repository.js:184) ;
//   · statusFuer rend « pendeln / abgelehnt » tels quels (logic.js:229) ;
//   · planAnAlleSenden retire les « abgelehnt » AVANT tout (planSenden.js:215),
//     y compris en mode nurNeue/veraltet.
//  Wortlaut : « quand un mitarbeiter reçoit une proposition de schicht il doit
//  pouvoir recevoir des notifications » ; 558 « après un update … »
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { statusFuer, schnappschuss, fingerprint } from "../../modules/bestaetigung/logic.js";
import { planAnAlleSenden } from "../../modules/einsatzsteuerung/planSenden.js";

const WEEK = { tag: "09.11-15.11.26", monday: "2026-11-09", blocks: [] };
// La Schicht AVANT : mardi 06:00-14:00, Baustelle B1. Hans refuse (« zu früh »).
const REFUS = { st: "abgelehnt", ts: "2026-11-05T18:00:00.000Z", quelle: "app", grund: "zu früh" };
// La Dispo la déplace à 09:00-17:00 pour le garder, puis « Plan senden ».
const NACHHER = { id: "09.11-15.11.26_0_1_0", name: "Hans Probe", maId: "ma-hans", block: 0, tag: 1, pi: 0,
  baustelle: "B1", uhrzeit: "09:00-17:00", weekTag: WEEK.tag, wirk: { zaehlt: true } };
// Forme du magasin APRÈS correctif (B.ps01 6c2173313) : le refus porte la version refusée.
const SNAP_ALT = schnappschuss({ ...NACHHER, uhrzeit: "06:00-14:00" }, WEEK.monday);
const REFUS_V = { ...REFUS, v: fingerprint(SNAP_ALT), snap: SNAP_ALT };
const STAMM = { mitarbeiter: [{ id: "ma-hans", name: "Hans Probe" }] };

describe("PS-02 · refus puis update : la nouvelle proposition n'est jamais posée", () => {
  it("① le statut d'une Schicht refusée PUIS modifiée n'est plus « abgelehnt »", () => {
    const s = statusFuer(NACHHER, WEEK.monday, undefined, REFUS_V, true);
    expect(s.st).not.toBe("abgelehnt");
  });

  it("② « Plan senden » (statusMap du Wochenplan) l'atteint : Mitteilung + cloche", async () => {
    const statusMap = new Map([[NACHHER.id, statusFuer(NACHHER, WEEK.monday, undefined, REFUS_V, true)]]);
    let msgs = [], glocken = [];
    const r = await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [], eins: [NACHHER],
      setMsgs: (f) => { msgs = f([]); return { ok: true }; }, setWaState: () => {}, toast: () => {},
      antraege: [], freigaben: null, statusMap, bestaetigen: async () => true,
      meldeAlle: async (l) => { glocken = l; return l; } });
    expect({ r, an: msgs.map((m) => m.name), glocke: JSON.stringify(glocken).includes("ma-hans") })
      .toEqual({ r: true, an: ["Hans Probe"], glocke: true });
  });
});

describe("PS-02 · témoin : la MÊME version refusée reste refusée", () => {
  it("rien n'a bougé → abgelehnt", () => {
    const pareil = { ...NACHHER, uhrzeit: "06:00-14:00" };
    expect(statusFuer(pareil, WEEK.monday, undefined, REFUS_V, true).st).toBe("abgelehnt");
  });
});
