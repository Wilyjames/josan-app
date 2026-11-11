// ============================================================
//  l-revue-d (relève) — CANDIDATE 6 : reparatur/r6Verlauf.js `r6Plan` (outil
//  de script r6-verlauf-nachtragen). Une id en conflit (même id, deux contenus)
//  était écartée par son id COURTE (18 caractères) : toute AUTRE id de même
//  préfixe disparaissait du plan en silence (trace non recopiée, comptes faux).
// ============================================================
import { describe, it, expect } from "vitest";
import { r6Plan } from "../../lib/reparatur/r6Verlauf.js";

const ok = { id_ok: true, aktion_ok: true, zu_lang: false, zu_gross: false };
const z = (key, id, extra = {}) => ({ ...ok, key, e: { id, aktion: "x", ts: "2026-11-01T10:00:00Z", ...extra } });

describe("candidate 6 · une id en conflit n'écarte qu'elle-même", () => {
  it("l'id voisine de même préfixe de 18 caractères reste au plan", () => {
    const a = "evt_2026110110000_aaaa", b = "evt_2026110110000_bbbb";
    expect(a.slice(0, 18)).toBe(b.slice(0, 18));
    const r = r6Plan([z("state:eventlog", a, { v: 1 }), z("state:eventlog_archiv", a, { v: 2 }), z("state:eventlog", b)],
      { jetzt: new Date("2026-11-10T00:00:00Z") });
    expect(r.fehler.length).toBe(1);
    expect(r.zu.map((x) => x.id)).toEqual([b]);
  });
  it("TÉMOIN : l'id en conflit elle-même n'est pas au plan", () => {
    const a = "evt_conflit_000001";
    const r = r6Plan([z("k1", a, { v: 1 }), z("k2", a, { v: 2 })], { jetzt: new Date("2026-11-10T00:00:00Z") });
    expect(r.zu).toEqual([]);
  });
});
