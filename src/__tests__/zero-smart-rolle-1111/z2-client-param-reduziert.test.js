// ============================================================
//  ZERO-SMART-ROLLE 11.11 — la part CLIENT du constat (transverse.md:68).
//  Le dépôt client juge le rôle REÇU EN PARAMÈTRE : « rolle: master » passe sa
//  garde et part écrire. Ce banc l'établit (c'est l'état d'aujourd'hui, et il
//  est sans danger parce que la base refuse : z1-server-garde-pglite) ; il
//  établit aussi qu'un rôle non habilité est refusé AVANT d'écrire, avec sa
//  trace — le paramètre ne sert donc qu'à RÉDUIRE (refus précoce, mot pour
//  l'écran), jamais à élargir ce que la base accorde. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const geschrieben = [];
const verweigert = [];
vi.mock("../../lib/storage.js", () => ({
  sGet: vi.fn(async (_k, d) => d),
  sSet: vi.fn(async (k, v) => { geschrieben.push([k, v]); }),
  seriellesRepository: (_k, roh) => roh,
}));
vi.mock("../../lib/verlauf.js", () => ({
  logEreignis: vi.fn(async () => {}),
  zugriffVerweigert: vi.fn(async (x) => { verweigert.push(x); }),
}));
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { sende: vi.fn(async () => {}) } }));

const { bilanzRepository } = await import("../../modules/smart/bilanzRepository.js");
const { woerterbuchRepository } = await import("../../modules/smart/woerterbuchRepository.js");

beforeEach(() => { geschrieben.length = 0; verweigert.length = 0; });
const FILE = [{ id: "e1", regel: "r1", text: "Entscheidung offen", schwere: "hoch", anzahl: 1 }];

describe("ZERO-SMART-ROLLE client : le paramètre réduit, la base décide", () => {
  it("CONSTAT : « rolle: master » passe la garde du dépôt Bilanz (le client croit le paramètre)", async () => {
    const r = await bilanzRepository.wochenbildVormerken({ file: FILE, jetzt: "2026-11-11T09:00:00Z", wer: "Max Muster", rolle: "master" });
    expect(r.refus).toBeUndefined();
    expect(geschrieben.map((g) => g[0])).toEqual(["state:smart-bilanz"]);
  });
  it("CONSTAT : « rolle: master » passe la garde du dépôt Wörterbuch", async () => {
    const r = await woerterbuchRepository.vorschlagen({ wort: "Lu", bedeutung: { art: "ort", name: "Ludwigshafen" }, von: "Max Muster", rolle: "master" });
    expect(r.refus).toBeUndefined();
    expect(geschrieben.map((g) => g[0])).toEqual(["state:woerterbuch"]);
  });
  it("RÉDUIRE : un rôle non habilité est refusé avant d'écrire, avec sa trace", async () => {
    for (const rolle of ["mitarbeiter", "kraftstoff", null]) {
      const b = await bilanzRepository.wochenbildVormerken({ file: FILE, jetzt: "2026-11-11T09:00:00Z", wer: "Max Muster", rolle });
      expect(b.refus && b.refus.code, String(rolle)).toBe("kein_recht");
      const w = await woerterbuchRepository.annehmen({ id: "w1", wer: "Max Muster", rolle });
      expect(w.refus && w.refus.code, String(rolle)).toBe("kein_recht");
    }
    expect(geschrieben).toEqual([]);
    expect(verweigert.length).toBe(6);
  });
});
