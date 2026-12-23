// A2-TERRAIN · 23.12.2026 — une journée d'Einsatzleiter : la Lage ne dit plus « bestätigt » pour une personne malade. Données inventées.
import { describe, it, expect } from "vitest";
import { dispoHeute } from "../../lib/smart/startTag.js";
import { kw42 } from "../rev-smart-1111/_woche.js";   // Mo : Enno und Arvid 07:00-15:00 am selben Ort ; Di : Enno 20:00-04:30
process.env.TZ = "Europe/Berlin";
const E = "Enno Sandmark", krank = (name, von, bis, status = "genehmigt") => ({ id: name, typ: "krank", name, von, bis, status });
const heute = (tag, antraege) => dispoHeute({ weeks: [kw42()], jetzt: new Date(tag), antraege }), MO = "2026-10-12T06:00:00+02:00", NACHT = "2026-10-14T01:30:00+02:00";
describe("Heute im Einsatz", () => {
  it("ohne Abwesenheit und ohne gelesene Anträge : wie bisher", () => {
    const h = heute(MO); expect(h.leute).toBe(2); for (const x of [null, []]) expect(heute(MO, x)).toEqual(h);
    expect(h.baustellen.some((b) => "fehlt" in b)).toBe(false);
  });
  it("krank heute : nicht mitgezählt, der leere Platz steht bei der Baustelle", () => {
    const h = heute(MO, [krank(E, "2026-10-12", "2026-10-16")]); expect([h.leute, h.schichten]).toEqual([1, 1]);
    const [b] = h.baustellen; expect(b.fehlt).toBe(1); expect(b.namen).not.toContain(E);
  });
  it("die Nacht von gestern zählt am Tag ihres Beginns", () => {
    expect(heute(NACHT, [krank(E, "2026-10-14", "2026-10-14")]).leute).toBe(1);
    const h = heute(NACHT, [krank(E, "2026-10-13", "2026-10-13")]); expect(h.leute).toBe(0); expect(h.baustellen[0]).toMatchObject({ nacht: true, leute: 0, fehlt: 1 });
  });
  it("abgelehnt zählt nicht als abwesend", () => expect(heute(MO, [krank(E, "2026-10-12", "2026-10-16", "abgelehnt")]).leute).toBe(2));
});
