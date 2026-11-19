// ============================================================
//  UI-TEXTE 1119 (a50h) — le VRAI bandeau (OfflineLeiste) rendu, clé AUS puis AN. Harnais de
//  mod-components-1111/c11 (hakenLauf). Données inventées.
// ============================================================
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { hakenLauf, finde } from "../mod-components-1111/hakenLauf.js";

const lauf = { jetzt: null };
const welt = { beiseite: [] };
vi.mock("react", async (orig) => {
  const R = await orig();
  const durch = (n) => (...a) => lauf.jetzt.haken[n](...a);
  return { ...R, useState: durch("useState"), useRef: durch("useRef"), useEffect: durch("useEffect") };
});
vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), modus: () => "team", ausstehendeSchreibungen: () => [], ausstandBeimStart: async () => null,
  ausstehendeFremdeKonten: () => [], teilAbgelehnteSchreibungen: () => [], beiseiteGelegteSchreibungen: () => welt.beiseite, aufSchreiben: () => () => {} }));
vi.mock("../../lib/baustelleCascade.js", async (orig) => ({ ...(await orig()), offeneKaskadenHinweise: async () => [] }));
vi.mock("../../lib/kvLeseRecht.js", async (orig) => ({ ...(await orig()), useRechteStand: () => {} }));

beforeEach(() => {
  lauf.jetzt = hakenLauf();
  vi.stubGlobal("navigator", { onLine: true, clipboard: { writeText: async () => {} } });
  vi.stubGlobal("window", { addEventListener() {}, removeEventListener() {} });
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "setTimeout", "clearTimeout"] });
});
afterEach(async () => { lauf.jetzt.aushaengen(); vi.useRealTimers(); vi.unstubAllGlobals(); (await import("../../lib/abgelehntGrund.js")).abgelehntGrundSetzen(null); });
const ruhe = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };
const text = (e) => (e == null || typeof e === "boolean" ? "" : typeof e === "string" || typeof e === "number" ? String(e) : Array.isArray(e) ? e.map(text).join("") : e.props ? text(e.props.children) : "");
const MONAT = "Monat 2026-10 ist abgeschlossen — zuerst den Monat wieder öffnen";

async function band(an) {
  (await import("../../lib/abgelehntGrund.js")).abgelehntGrundSetzen(an);
  const { default: OfflineLeiste } = await import("../../components/OfflineLeiste.jsx");
  const r = () => lauf.jetzt.rendern(OfflineLeiste, {});
  r(); await ruhe();
  const h = finde(r(), (e) => e.props && e.props["data-testid"] === "beiseite-hinweis");
  expect(h, "le bandeau « abgelehnt » est là").toBeTruthy();
  return text(h);
}

it("AUS, refus mois clos : « keine Berechtigung » (le texte d'aujourd'hui)", async () => {
  welt.beiseite = [{ key: "state:lohnfreigabe", serverGrund: MONAT }];
  const t = await band(false);
  expect(t).toContain("keine Berechtigung. Nicht gespeichert — sie liegt im Papierkorb dieses Geräts.");
  expect(t).not.toContain("abgeschlossen");
});
it("AN, refus mois clos : le bandeau dit la cause du serveur, plus « keine Berechtigung »", async () => {
  welt.beiseite = [{ key: "state:lohnfreigabe", serverGrund: MONAT }];
  const t = await band(true);
  expect(t).toContain(MONAT + ". Nicht gespeichert — sie liegt im Papierkorb dieses Geräts.");
  expect(t).not.toContain("keine Berechtigung");
});
it("AN, refus générique (RLS) ou sans cause : « keine Berechtigung »", async () => {
  welt.beiseite = [{ key: "state:x", serverGrund: "new row violates row-level security policy" }, { key: "state:y" }];
  expect(await band(true)).toContain("keine Berechtigung. Nicht gespeichert");
});
