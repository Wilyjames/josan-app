// ============================================================
//  MOD-COMPONENTS 12 (11.11.2026) — DIE MARKE « ✎ » HAT EINE ROLLE.
//  Die Marke ist ein <span> mit `aria-label` (« Korrektur einer früheren
//  Eintragung ») — aber OHNE Rolle. Auf einem rollenlosen span ist
//  `aria-label` nicht zugelassen : Vorleser lesen dann nur « ✎ 1 » (oder
//  nichts), der Name der Marke kommt nie an. Mit `role="img"` trägt das
//  Zeichen seinen Namen. Text, title und Archiv-Hinweis bleiben, wie sie sind.
// ============================================================
import { it, expect, vi, beforeEach } from "vitest";
import { hakenLauf } from "./hakenLauf.js";

const lauf = { jetzt: null };
const welt = { treffer: [] };
vi.mock("react", async (orig) => {
  const R = await orig();
  const durch = (n) => (...a) => lauf.jetzt.haken[n](...a);
  return { ...R, useState: durch("useState"), useEffect: durch("useEffect") };
});
vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
vi.mock("../../lib/verlauf.js", async (orig) => ({ ...(await orig()), richtigstellungenZu: () => welt.treffer, richtigstellungsArchivGezielt: async () => [] }));
vi.mock("../../lib/verlaufMarke.js", async (orig) => ({ ...(await orig()), verlaufFuerMarke: async () => [], aufTabellenEintrag: () => () => {} }));
beforeEach(() => { lauf.jetzt = hakenLauf(); });
const ruhe = async () => { for (let i = 0; i < 3; i++) await new Promise((r) => setTimeout(r, 2)); };

it("mit Korrektur : ein Zeichen mit Rolle, Namen und Erklärung", async () => {
  const { default: RichtigstellungMarke } = await import("../../components/RichtigstellungMarke.jsx");
  welt.treffer = [{ grund: "Uhrzeit falsch erfasst", akteur: "Disposition Erfunden", ts: "2026-11-10T09:00:00.000Z", vorher: "07:00", nachher: "08:00" }];
  const r = () => lauf.jetzt.rendern(RichtigstellungMarke, { bezug: { weekTag: "KW46-erfunden", bi: 0, tag: 2 } });
  expect(r(), "vor der Lesung nichts").toBeNull();
  await ruhe();
  const m = r();
  expect(m.type).toBe("span");
  expect(m.props.role).toBe("img");
  expect(m.props["aria-label"]).toBe("Korrektur einer früheren Eintragung");
  expect(m.props.children).toBe("✎ 1");
  expect(m.props.title).toContain("Uhrzeit falsch erfasst — Disposition Erfunden");
  expect(m.props.title).toContain("(07:00 → 08:00)");
});

it("ohne Korrektur : keine Marke", async () => {
  const { default: RichtigstellungMarke } = await import("../../components/RichtigstellungMarke.jsx");
  welt.treffer = [];
  const r = () => lauf.jetzt.rendern(RichtigstellungMarke, { bezug: { weekTag: "KW46-erfunden", bi: 1, tag: 3 } });
  r(); await ruhe();
  expect(r()).toBeNull();
});
