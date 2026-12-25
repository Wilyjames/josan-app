// A4, 25.12.2026 (Ordre du Chef : « Wily doit faire tous les Aufträge ») — PROJEKTE UND BAUSTELLEN : jeder Auftrag geht mit zwanzig Arten auf, ihn zu sagen.
import { describe, expect, it, vi } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { saetze, karteVon } from "./a4-welt-1225.js";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const AN = () => schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })); AN();
const { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"), { unterwegs } = await import("../../modules/assistent/unterwegs.js");
describe("PROJEKTE UND BAUSTELLEN", () => {
  it.each(saetze(/^(?!uk_|fg_|gr_|kunde_|person_)/u))("%s", (karte, l) => { AN(); expect(l.length).toBeGreaterThanOrEqual(/_frage$|^fg_problem$/u.test(karte) ? 5 : 18); expect(l.filter(([r, q]) => karteVon(q, r, { bueroBefehl, unterwegs }) !== karte).map(([, q]) => q)).toEqual([]); }, 30000);
});
