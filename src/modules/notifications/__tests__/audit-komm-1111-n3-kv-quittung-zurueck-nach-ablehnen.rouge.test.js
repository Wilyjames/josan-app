// AUDIT-1111 komm N3 (MINEURE, mode KV) — repository.js kv.quittungZuruecknehmen ne remet
// que `b` à null ; la version tables efface aussi abgelehnt_am ET ablehnung_grund.
// Après « Ablehnen (krank) » puis « Quittung zurücknehmen », l'avis est rouvert mais
// affiche encore « Grund: krank ». Attendu : parité avec le mode tables (motif effacé).
// Cas inventés. ROUGE sur la prod 32i @c15b37dde7.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { _kvBackend, KV_NOTIF_V2_KEY } from "../repository.js";

const WHO = { art: "ma", id: "ma-erf-1" };
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  await sSet(KV_NOTIF_V2_KEY, [{ id: "erf-s1", an: "ma:ma-erf-1", typ: "schicht_zuweisung", prioritaet: "wichtig", titel: "Erfundene Schicht", created_at: "2026-11-11T08:00:00Z" }]);
});

describe("AUDIT komm N3 — KV : retirer l'accusé d'un refus efface le motif", () => {
  it("témoin : après le refus, le motif est là", async () => {
    await _kvBackend.ablehnen(WHO, "erf-s1", "krank");
    const n = (await _kvBackend.list(WHO)).find((x) => x.id === "erf-s1");
    expect(n.ablehnung_grund).toBe("krank");
  });
  it("après quittungZuruecknehmen : ni accusé ni motif", async () => {
    await _kvBackend.ablehnen(WHO, "erf-s1", "krank");
    await _kvBackend.quittungZuruecknehmen(WHO, "erf-s1", { grund: "versehen" });
    const n = (await _kvBackend.list(WHO)).find((x) => x.id === "erf-s1");
    expect(n.bestaetigt_am || null).toBeNull();
    expect(n.ablehnung_grund || null).toBeNull();
  });
});
