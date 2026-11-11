// ============================================================
//  MOD-COMPONENTS 11 (11.11.2026) — DAS BAND SAGT ES EINMAL.
//  Stehen der Hinweis « Löschung unterbrochen » UND der Hinweis « vom Server
//  abgelehnt » gleichzeitig da, trugen BEIDE dieselbe Meldungszeile
//  (`role="status"`) : « Kopiert — in eine Nachricht einfügen … » stand zweimal
//  auf dem Schirm und wurde vom Vorleser zweimal gesagt. Jetzt einmal.
//  Ist nur EIN Hinweis da, sagt er seine Meldung wie bisher.
// ============================================================
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { hakenLauf, alle, finde } from "./hakenLauf.js";

const lauf = { jetzt: null };
const welt = { kaskaden: [], beiseite: [] };
vi.mock("react", async (orig) => {
  const R = await orig();
  const durch = (n) => (...a) => lauf.jetzt.haken[n](...a);
  return { ...R, useState: durch("useState"), useRef: durch("useRef"), useEffect: durch("useEffect") };
});
vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), modus: () => "team", ausstehendeSchreibungen: () => [], ausstandBeimStart: async () => null,
  ausstehendeFremdeKonten: () => [], teilAbgelehnteSchreibungen: () => [], beiseiteGelegteSchreibungen: () => welt.beiseite, aufSchreiben: () => () => {} }));
vi.mock("../../lib/baustelleCascade.js", async (orig) => ({ ...(await orig()), offeneKaskadenHinweise: async () => welt.kaskaden }));
vi.mock("../../lib/kvLeseRecht.js", async (orig) => ({ ...(await orig()), useRechteStand: () => {} }));

beforeEach(() => {
  lauf.jetzt = hakenLauf();
  vi.stubGlobal("navigator", { onLine: true, clipboard: { writeText: async () => {} } });
  vi.stubGlobal("window", { addEventListener() {}, removeEventListener() {} });
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "setTimeout", "clearTimeout"] });
});
afterEach(() => { lauf.jetzt.aushaengen(); vi.useRealTimers(); vi.unstubAllGlobals(); });
const ruhe = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };
const KOPIERT = "Kopiert — in eine Nachricht einfügen, damit nichts verloren geht.";

async function kopieren() {
  const { default: OfflineLeiste } = await import("../../components/OfflineLeiste.jsx");
  const r = () => lauf.jetzt.rendern(OfflineLeiste, {});
  r(); await ruhe();
  let b = r();
  const knopf = finde(b, (e) => e.type === "button" && e.props.children === "Kopieren");
  expect(knopf, "der Hinweis « abgelehnt » bietet « Kopieren »").toBeTruthy();
  knopf.props.onClick(); await ruhe();
  b = r();
  return alle(b, (e) => e.type === "span" && e.props.role === "status" && e.props.children === KOPIERT).length;
}

it("beide Hinweise da : die Meldung steht EINMAL", async () => {
  welt.beiseite = [{ key: "state:erfunden", grund: "recht" }];
  welt.kaskaden = [{ id: "k1", ziele: ["Baustelle Erfunden"] }];
  expect(await kopieren()).toBe(1);
});

it("nur « abgelehnt » da : die Meldung steht dort, wie bisher", async () => {
  welt.beiseite = [{ key: "state:erfunden", grund: "recht" }];
  welt.kaskaden = [];
  expect(await kopieren()).toBe(1);
});
