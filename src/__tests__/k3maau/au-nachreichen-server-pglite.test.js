// ============================================================
//  K3-FIX-MA-AU · 02-H1 (Audit 30.10.2026) — LE MITARBEITER REICHT SEINE AU
//  NACH. Le banc serveur : trg_15 (porte MA de state:antraege) laisse le
//  Mitarbeiter poser fileId/fname/auNachgereicht/auVorhanden sur SA
//  Krankmeldung — et rien d'autre : ni la demande d'un autre, ni le statut.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { baseAufbauen, setzen, lesen, eigenAendern } from "../w4/_ma-schreiben.js";

const ok = (r) => expect(r.ok, r.message).toBe(true);

describe("02-H1 · AU nachreichen durch den Mitarbeiter (trg_15)", () => {
  let db;
  beforeAll(async () => { db = await baseAufbauen(); }, 240000);

  it("seine Krankmeldung ohne AU : fileId, fname, auNachgereicht, auVorhanden gehen durch", async () => {
    await setzen(db, "state:antraege", [
      { id: "k1", name: "Anna Arndt", typ: "krank", status: "genehmigt", von: "2026-10-26", bis: "2026-10-28" },
      { id: "k2", name: "Bert Brandt", typ: "krank", status: "genehmigt", von: "2026-10-26", bis: "2026-10-28" },
    ]);
    const stempel = { am: "2026-10-30T08:00:00.000Z", von: "Anna Arndt" };
    ok(await eigenAendern(db, "anna", "state:antraege", (l) => l.map((a) => (a.id === "k1"
      ? { ...a, fileId: "f-au-1", fname: "AU.jpg", auNachgereicht: stempel, auVorhanden: true } : a))));
    const l = (await lesen(db, "state:antraege")).value;
    expect(l.find((a) => a.id === "k1")).toMatchObject({ fileId: "f-au-1", fname: "AU.jpg", auVorhanden: true, status: "genehmigt" });
    expect(l.find((a) => a.id === "k2").fileId).toBeUndefined();
  });
});
