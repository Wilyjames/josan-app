// ============================================================
//  RESTE-NON-FAIT-1112 · B7 (U-001) — PREUVE (M2.reste-partiel, 12.11.2026).
//  Wortlaut (docs/ANFORDERUNGEN-WORTLAUT.md, ~l.2598-2615), mot pour mot :
//    « Profil 4 — MA-03. Refuser uniquement cette Schicht. Saisir :
//      Grund: Privater Termin.
//      Attendu : MA-03 refusé uniquement le 10.08.
//      Aucune autre mission de MA-03 n'est modifiée.
//      Einsatzleitung est informée. »
//  Le banc passe par la VRAIE porte du Mitarbeiter (bestaetigungRepository.
//  antwort) sur le vrai storage.js, serveur en mémoire. MA-03 a trois
//  missions dans la semaine : le 10.08 (offen), le 11.08 (déjà bestätigt),
//  le 12.08 (offen). Il refuse le 10.08 seulement. Interrupteur
//  bestaetigung:woche_ablehnung_kommend : AUS (prod) et EIN — la réponse
//  unitaire ne dépend pas de lui ; les deux positions sont jouées.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { welt, platte } from "../../../__tests__/h2/_fusion-welt.js";
import { wKey } from "../logic.js";

const K = "state:conf2";
const TAG = "10.08";
const NAME = "MA-03";
const S10 = "b1:t0:p0", S11 = "b1:t1:p0", S12 = "b2:t2:p0";
const BESTAETIGT_11 = { st: "bestaetigt", ts: "2026-08-07T09:00:00.000Z", quelle: "app", v: "fp-11", snap: { b: "BS-Erfunden", d: 1 } };
const K03 = wKey(TAG, NAME), K01 = wKey(TAG, "MA-01");   // la clé de semaine telle que le magasin l'écrit
const VORHER = { [K03]: { ts: "2026-08-07T09:00:00.000Z", schichten: { [S11]: BESTAETIGT_11 } },
  [K01]: { ts: "2026-08-07T08:00:00.000Z", schichten: { [S10]: { st: "bestaetigt", ts: "2026-08-07T08:00:00.000Z", quelle: "app" } } } };

let meldungen = [];
async function lade(W, P, schalter) {
  vi.stubGlobal("window", { storage: W.teamSpeicher, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true });
  vi.stubGlobal("localStorage", P.ls);
  vi.resetModules();
  vi.doMock("../../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => {}, ohneWarten: async (p) => p,
    verlaufAkteur: () => ({ name: NAME, drole: "mitarbeiter" }) }));
  vi.doMock("../../notifications/repository.js", async (orig) => ({ ...(await orig()),
    notificationsRepository: { sende: async (n) => { meldungen.push(n); } },
    schichtGlockenErledigen: async () => {}, schichtenGlockenErledigen: async () => {} }));
  vi.doMock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()),
    schalterAn: (k) => (k === "bestaetigung:woche_ablehnung_kommend" ? schalter : false) }));
  const S = await import("../../../lib/storage.js");
  S.setDemo(false);
  window.storage = W.teamSpeicher;
  return { S, R: await import("../repository.js") };
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); meldungen = []; });

describe("B7 · U-001 — MA-03 refuse uniquement le 10.08", () => {
  for (const schalter of [false, true]) {
    it(`interrupteur woche_ablehnung_kommend ${schalter ? "EIN" : "AUS"}`, async () => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      vi.spyOn(console, "error").mockImplementation(() => {});
      const W = welt(); const P = platte();
      W.legeAn(K, VORHER);
      const { S, R } = await lade(W, P, schalter);
      await S.sGet(K, {});
      await R.bestaetigungRepository.antwort({ tag: TAG, name: NAME, maId: "m-03", schichtKey: S10, status: "abgelehnt",
        grund: "Privater Termin.", snap: { b: "BS-Erfunden", d: 0 }, baustelle: "BS-Erfunden", ziel: { tag: 0, bi: 1 } });
      await new Promise((r) => setTimeout(r, 0));
      const nachher = W.wert(K);
      // MA-03 refusé uniquement le 10.08 (avec son Grund)
      const ma03 = nachher[K03].schichten;
      expect(ma03[S10].st).toBe("abgelehnt");
      expect(ma03[S10].grund).toBe("Privater Termin.");
      // aucune autre mission de MA-03 n'est modifiée : le 11.08 reste tel quel, le 12.08 n'a rien reçu
      expect(ma03[S11]).toEqual(BESTAETIGT_11);
      expect(ma03[S12]).toBeUndefined();
      expect(Object.keys(ma03).sort()).toEqual([S10, S11].sort());
      // personne d'autre n'est touché
      expect(nachher[K01]).toEqual(VORHER[K01]);
      expect(Object.keys(nachher).sort()).toEqual([K01, K03].sort());
      // Einsatzleitung est informée, une fois, avec le motif
      const an = meldungen.filter((n) => n && n.an === "dispo:einsatzleiter");
      expect(an.length).toBe(1);
      expect(JSON.stringify(an[0])).toContain("Privater Termin.");
      expect(JSON.stringify(an[0])).toContain(NAME);
    });
  }
});
