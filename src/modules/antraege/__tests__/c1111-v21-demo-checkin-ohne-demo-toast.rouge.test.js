// V-21 (11.11.2026, vidéo MA, monde de démo, 390×844) — Heute « Ich bin vor Ort » :
// sous la confirmation, un toast d'avertissement « Demo » s'affichait.
// Cause : checkinStatus.js `if (DEMO) return { ok: false, fehler: "Demo" }` ;
// le geste de Heute (`checkinAusfuehren`) lit tout `ok: false` comme un échec.
// Attendu : en démo, la confirmation seule ; hors démo, rien ne change.
// ROUGE avant la correction (2 tests), vert après.
import { describe, it, expect, afterEach } from "vitest";
import { setDemo } from "../../../lib/storage.js";
import { statusMelden } from "../checkinStatus.js";
import { checkinAusfuehren } from "../../maHeute/checkin.js";

afterEach(() => setDemo(false));

describe("V-21 — démo : « Ich bin vor Ort » sans toast « Demo »", () => {
  it("statusMelden en démo ne rend pas d'échec", async () => {
    setDemo(true);
    const r = await statusMelden({ ref: "r1", status: "vorort" });
    expect(r.ok).toBe(true);
    expect(r.fehler).toBeUndefined();
  });

  it("le geste de Heute ne pose aucun toast d'avertissement en démo", async () => {
    setDemo(true);
    const toasts = [];
    const sa = { checkinBuchen: async () => ({ ok: true }) };
    const me = { id: "e1", name: "Erfunden, Eins" };
    const schicht = { ref: "r1", startIso: "2026-11-11T06:00:00.000Z", baustelle: "Erfunden" };
    await checkinAusfuehren({ sa, me, schicht, toast: (t, art) => toasts.push([t, art]) });
    expect(toasts.filter(([, art]) => art === "warn")).toEqual([]);
  });
});
