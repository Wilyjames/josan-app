// S5 25.12 — « neue schicht testdorf dienstag 6 uhr » : Wily demande seulement qui y travaille ; chaque bouton est un ordre que le plan sait lire. Monde inventé.
import { it, expect, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => true }));
const { unterwegs, ganzerKurzAuftrag } = await import("../../modules/assistent/unterwegs.js"), { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"), { woerterDerWelt } = await import("../../lib/assistent/faktenraum.js");
const sieben = (t) => Array.from({ length: 7 }, () => t), jetzt = new Date("2026-12-24T12:00:00+01:00"), kontext = { drole: "einsatzleiter", permissions: {} };
const welt = { data: { stammdaten: { mitarbeiter: ["Enno Sandmark", "Linus Tannreich"].map((name, i) => ({ id: `m${i}`, name })) }, weeks: [{ tag: "28.12-03.01.27", monday: "2026-12-28", blocks: [{ titles: sieben("Testdorf BÜ") }, { titles: sieben("Musterstadt Gbf") }] }] } };
const los = (q) => unterwegs(q, { welt, kontext, faden: [], jetzt, ordre: (s) => !!bueroBefehl(s, { welt, kontext, jetzt }), kennt: () => true });
it("neue Schicht : trois boutons, trois ordres du plan", () => {
  const f = los("neue schicht test dorf dienstag sechs uhr").f, chips = JSON.stringify(f).match(/Plane Testdorf BÜ am 29\.12\.2026 von 6 bis 14 Uhr mit [^"]+/gu);
  expect([...new Set(chips)]).toHaveLength(3); for (const c of chips) expect(bueroBefehl(c, { welt, kontext, jetzt })?.wartetAufJa, c).toBe(true);
});
it("un lieu dit en deux mots, et un ordre complet n'est jamais une suite", () => {
  expect(los("plane linus montag in muster statt").satz).toBe("Plane Linus Tannreich am 28.12.2026 in Musterstadt Gbf ein");
  const o = { woerter: woerterDerWelt(welt), drole: "einsatzleiter", jetzt }; for (const [q, j] of [["linus montag musterstadt", true], ["und linus?", false], ["warum?", false], ["am montag", false], ["ja", false]]) expect(ganzerKurzAuftrag(q, o), q).toBe(j);
});
