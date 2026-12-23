// ============================================================
//  MOD-COMPONENTS 16 (11.11.2026) — OHNE NETZ VERSPRICHT DAS BAND NICHT ZU VIEL.
//  TRANCHÉ selon la recommandation (délégation de Proprietaire du 10.11).
//  Eine Eingabe, die der Server abgelehnt hat und die NICHT mehr automatisch
//  versucht wird (`teilAutoAus`), bleibt in der Warteschlange. Fiel dann das
//  Netz weg, zählte die graue Zeile sie mit : « 1 Änderung wartet — nichts geht
//  verloren, sie werden automatisch gesendet. » Für sie ist das falsch.
//  Vorsichtig entschieden : KEIN gelbes Band, KEIN Knopf ohne Netz (Auftrag vom
//  22.10) — die graue Zeile zählt nur, was wirklich von allein rausgeht, und
//  sagt in einem grauen Satz, was nicht.
// ============================================================
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { hakenLauf, alle, finde } from "./hakenLauf.js";

const lauf = { jetzt: null };
const welt = { schlange: [] };
vi.mock("react", async (orig) => {
  const R = await orig();
  const durch = (n) => (...a) => lauf.jetzt.haken[n](...a);
  return { ...R, useState: durch("useState"), useRef: durch("useRef"), useEffect: durch("useEffect") };
});
vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), modus: () => "team", ausstehendeSchreibungen: () => welt.schlange, ausstandBeimStart: async () => null,
  ausstehendeFremdeKonten: () => [], teilAbgelehnteSchreibungen: () => welt.schlange.filter((x) => x.grund === "teil_verweigert"), beiseiteGelegteSchreibungen: () => [], aufSchreiben: () => () => {} }));
vi.mock("../../lib/baustelleCascade.js", async (orig) => ({ ...(await orig()), offeneKaskadenHinweise: async () => [] }));
vi.mock("../../lib/kvLeseRecht.js", async (orig) => ({ ...(await orig()), useRechteStand: () => {} }));

beforeEach(() => {
  lauf.jetzt = hakenLauf();
  vi.stubGlobal("navigator", { onLine: false });
  vi.stubGlobal("window", { addEventListener() {}, removeEventListener() {} });
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "setTimeout", "clearTimeout"] });
});
afterEach(() => { lauf.jetzt.aushaengen(); vi.useRealTimers(); vi.unstubAllGlobals(); });

const text = (el) => (el == null || typeof el === "boolean" ? "" : typeof el === "string" || typeof el === "number" ? String(el)
  : Array.isArray(el) ? el.map(text).join("") : text(el.props && el.props.children));
async function band() {
  const { default: OfflineLeiste } = await import("../../components/OfflineLeiste.jsx");
  const r = () => lauf.jetzt.rendern(OfflineLeiste, {});
  r(); for (let i = 0; i < 8; i++) await Promise.resolve();
  return r();
}
const nichtAuto = (b) => finde(b, (e) => e.props && e.props["data-testid"] === "offline-nicht-auto");
const AUTO = "sie werden automatisch gesendet.";

it("eine abgelehnte Eingabe ohne Auto-Versuch + zwei normale : « 2 Änderungen warten », und ein grauer Satz für die eine", async () => {
  welt.schlange = [{ key: "state:a" }, { key: "state:b" }, { key: "state:c", grund: "teil_verweigert", teilAutoAus: true }];
  const b = await band();
  const t = text(b);
  expect(t).toContain("2 Änderungen warten");
  expect(t).not.toContain("3 Änderungen warten");
  expect(text(nichtAuto(b))).toBe("1 Eingabe konnte nicht gesendet werden. Automatisch wird es nicht mehr versucht.");
  expect(nichtAuto(b).props.className, "grau, kein gelbes Band").toBe("off-alt");
  expect(alle(b, (e) => e.type === "button" && !/off-mehr/.test(e.props.className || "")), "ohne Netz kein Knopf").toHaveLength(0);
});

it("NUR die abgelehnte Eingabe : kein « wird automatisch gesendet »", async () => {
  welt.schlange = [{ key: "state:c", grund: "teil_verweigert", teilAutoAus: true }];
  const b = await band();
  expect(text(b)).not.toContain(AUTO);
  expect(text(nichtAuto(b))).toContain("1 Eingabe konnte nicht gesendet werden");
});

it("abgelehnt, aber noch im Auto-Versuch : zählt weiter als wartend, kein Zusatz", async () => {
  welt.schlange = [{ key: "state:a" }, { key: "state:c", grund: "teil_verweigert" }];
  const b = await band();
  expect(text(b)).toContain("2 Änderungen warten");
  expect(nichtAuto(b)).toBeNull();
});

it("ohne abgelehnte Eingabe : die Zeile wie bisher", async () => {
  welt.schlange = [{ key: "state:a" }];
  const b = await band();
  expect(text(b)).toContain("1 Änderung wartet — nichts geht verloren, " + AUTO);
  expect(nichtAuto(b)).toBeNull();
});
