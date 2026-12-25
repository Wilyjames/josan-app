// A6 24.12, S1 25.12.2026 — « Dario hat neue Stiefel bekommen, trag ein » ist eine Ausgabe von Schutzausrüstung, kein Einsatz im Plan. Namen erfunden.
import { it, expect, vi } from "vitest";
vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => true }));
const { unterwegs } = await import("../../modules/assistent/unterwegs.js"); const { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js");
const JETZT = new Date("2026-12-24T10:00:00Z"), WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Dario Beispiel" }, { id: "m2", name: "Alba Testmann" }], kunden: [] }, weeks: [{ monday: "2026-12-20T23:00:00Z", blocks: [{ titles: ["Musterstadt Gbf"], days: [], pers: [] }] }] } };
it.each(["verwaltung", "chefin"])("%s", (drole) => {
  const o = { welt: WELT, kontext: { drole, person: { name: "Eva Probe" } }, jetzt: JETZT }; let s = "Dario hat neue Stiefel bekommen, trag ein", r;
  for (let i = 0; i < 3; i += 1) { r = unterwegs(s, { ...o, faden: [], ordre: (x) => !!bueroBefehl(x, o) }, i > 0); if (!r || !r.satz) break; s = r.satz; }
  const b = bueroBefehl(s, o);
  expect(b && b.buero && b.buero.id).toMatch(/psa/u); expect(s).not.toMatch(/Schicht|Setz .* ein/u);
});
