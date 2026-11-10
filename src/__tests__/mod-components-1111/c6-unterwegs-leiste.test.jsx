// ============================================================
//  MOD-COMPONENTS 6 (11.11.2026) — DIE LEISTE « UNTERWEGS ».
//  ① « GELESEN AM » LOG. Die Kopie fürs Gerät wurde bei JEDEM Lauf des Effekts
//    mit `jetzt: new Date()` gestempelt — und der Effekt läuft auch, wenn nur
//    die Mappe ihre Identität wechselt (der Wirt baut sie jede Minute neu).
//    Dokumente, um 14:00 gelesen, trugen um 14:59 « gelesen am 14:59 » ; ohne
//    Netz las die Person dann eine Frische, die es nie gab. Jetzt ist die
//    Stunde die, zu der DIESE Liste angekommen ist.
//  ② « ZURÜCKHOLEN », doppelt getippt : der zweite Tipp lief in die Tür, bekam
//    « geste_unbekannt » und zeigte einen Fehler, obwohl das Zurückholen
//    gelungen war. Jetzt läuft EIN Zurückholen auf einmal.
//  ③ Der Anruf-Link der Kopie wählt die Nummer (Hausregel `anrufHref`).
// ============================================================
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { hakenLauf, finde, alle } from "./hakenLauf.js";

const lauf = { jetzt: null };
const welt = { vorbereiten: vi.fn(() => ({ gespeichert: false, grund: "test" })), korb: [], holen: vi.fn() };
vi.mock("react", async (orig) => {
  const R = await orig();
  const durch = (n) => (...a) => lauf.jetzt.haken[n](...a);
  return { ...R, useState: durch("useState"), useRef: durch("useRef"), useEffect: durch("useEffect"), useCallback: durch("useCallback") };
});
vi.mock("../../lib/unterwegs-mappe.js", async (orig) => ({ ...(await orig()),
  mappeVorbereiten: (...a) => welt.vorbereiten(...a), gestenLesen: () => [], fremdeGestenZahl: () => 0, verworfeneGesten: () => welt.korb }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), kontoAktuell: () => "konto-erfunden", gelesenVersion: () => 7 }));
vi.mock("../../lib/dokument/dokumenteFrisch.js", () => ({ dokumenteFrisch: () => true }));
vi.mock("../../lib/dokument/unterwegs-sync.js", () => ({ gesteWiederherstellenMitSpur: (...a) => welt.holen(...a), synchronisieren: async () => ({ gelaufen: false }), nachFrischerLesung: () => "", gesteVerwerfenMitSpur: async () => ({ ok: true }) }));

beforeEach(() => { lauf.jetzt = hakenLauf(); welt.vorbereiten.mockClear(); welt.holen.mockReset(); welt.korb = []; vi.stubGlobal("window", undefined); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
const ruhe = async () => { for (let i = 0; i < 5; i++) await Promise.resolve(); await new Promise((r) => setTimeout(r, 0)); };

it("① dieselbe Liste, neue Mappe : « gelesen am » bleibt die Stunde der Lesung", async () => {
  const { default: UnterwegsLeiste } = await import("../../components/UnterwegsLeiste.jsx");
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-11T13:00:00.000Z"));
  const dokumente = [{ id: "d1", vorlage: "Leistungsnachweis", version: 1 }];
  const r = (mappe, liste = dokumente) => lauf.jetzt.rendern(UnterwegsLeiste, { unterwegs: { quelle: "live", dokumente: liste }, mappe, name: "Alpha Erfunden", maId: "m1" });
  r({ gemessen: true, schichten: [] });
  vi.setSystemTime(new Date("2026-11-11T13:59:00.000Z"));
  r({ gemessen: true, schichten: [] });            // der Wirt hat die Mappe neu gebaut — KEINE neue Lesung
  const zeiten = welt.vorbereiten.mock.calls.map(([a]) => a.jetzt.toISOString());
  expect(zeiten.length).toBeGreaterThanOrEqual(2);
  expect(new Set(zeiten), "ohne neue Lesung kein neuer Stempel").toEqual(new Set(["2026-11-11T13:00:00.000Z"]));
  vi.setSystemTime(new Date("2026-11-11T14:30:00.000Z"));
  r({ gemessen: true, schichten: [] }, [...dokumente]);   // eine NEUE Lesung (neue Liste)
  expect(welt.vorbereiten.mock.calls.at(-1)[0].jetzt.toISOString()).toBe("2026-11-11T14:30:00.000Z");
});

it("② « Zurückholen » doppelt getippt : EIN Gang durch die Tür, kein falscher Fehler", async () => {
  const { default: UnterwegsLeiste } = await import("../../components/UnterwegsLeiste.jsx");
  welt.korb = [{ geste: { ereignisId: "e1", art: "unterschrift" }, verworfen: { grund: "Irrtum" } }];
  let fertig;
  welt.holen.mockImplementationOnce(() => new Promise((ok) => { fertig = ok; }))
    .mockImplementation(async () => ({ refus: { code: "geste_unbekannt", text: "Diese Erfassung gibt es nicht mehr." } }));
  const r = () => lauf.jetzt.rendern(UnterwegsLeiste, { name: "Alpha Erfunden" });
  r(); await ruhe();                              // das Sync-Modul kommt an
  let b = r();
  const knopf = () => finde(b, (e) => e.props && e.props["data-anker"] === "ln-unterwegs-wiederherstellen");
  expect(knopf(), "der Knopf steht da").toBeTruthy();
  const eins = knopf().props.onClick(), zwei = knopf().props.onClick();
  welt.korb = [];                                 // die Tür hat zurückgeholt
  fertig({ ok: true });
  await Promise.all([eins, zwei]); await ruhe();
  b = r();
  expect(welt.holen).toHaveBeenCalledTimes(1);
  expect(alle(b, (e) => typeof e === "object" && e.props && e.props.role === "alert").length, "kein Fehler nach gelungenem Zurückholen").toBe(0);
  expect(JSON.stringify(b)).not.toContain("gibt es nicht mehr");
  // … und danach ist die Tür wieder frei
  welt.korb = [{ geste: { ereignisId: "e2", art: "unterschrift" }, verworfen: { grund: "Irrtum" } }];
  welt.holen.mockImplementation(async () => ({ ok: true }));
  lauf.jetzt = hakenLauf(); r(); await ruhe(); b = r();
  await knopf().props.onClick();
  expect(welt.holen).toHaveBeenCalledTimes(2);
});

it("③ der Anruf-Link der Kopie wählt die Nummer, nicht ihre Schreibweise", async () => {
  const { default: UnterwegsLeiste } = await import("../../components/UnterwegsLeiste.jsx");
  const kopie = { gemessen: true, gelesenAm: "2026-11-11T13:00:00.000Z", dokumente: [], schichten: [{ einsatz: { baustelle: "Baustelle Erfunden" }, dokumentIds: [],
    kontakte: { gemessen: true, liste: [{ name: "Charlie Erfunden", telefon: "+49 (0)171/1234567" }] } }] };
  const b = lauf.jetzt.rendern(UnterwegsLeiste, { unterwegs: { quelle: "geraet", mappe: kopie, dokumente: [], gelesenAm: kopie.gelesenAm }, name: "Alpha Erfunden" });
  // KopieSchicht ist ein eigenes Bauteil ohne Zustand : wir entfalten es.
  const s = finde(b, (e) => typeof e.type === "function" && e.props && e.props.s);
  expect(s, "die Kopie zeigt ihre Schicht").toBeTruthy();
  const a = finde(s.type(s.props), (e) => e.type === "a");
  expect(a.props.href).toBe("tel:+491711234567");
});
