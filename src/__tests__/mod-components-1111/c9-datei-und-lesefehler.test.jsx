// ============================================================
//  MOD-COMPONENTS 9 (11.11.2026) — DREI KLEINE ROBUSTHEITEN.
//  ① useDateiAnsicht : ZWEI LESUNGEN, DIE LETZTE GESTE GEWINNT. Beleg A
//    angetippt (langsam), dann Beleg B (schnell) : B stand da — und wurde von
//    A überschrieben, sobald A ankam. Schloss die Person B vorher, ging A von
//    allein wieder auf. Jetzt zählt nur die Antwort der letzten Geste.
//  ② DateiVorschau : « 1 × 1 Pixel » GALT FÜR IMMER. Das Urteil hing am
//    Bauteil, nicht an der Datei : nach einem winzigen Platzhalterbild blieb
//    JEDES weitere Bild im selben Fenster unsichtbar.
//  ③ LeseFehlerHinweis : « Erneut laden », und die Lesung schlägt wieder fehl
//    (kein Netz) : try/finally ohne catch ließ eine verworfene Zusage liegen
//    (Diagnose-Journal). Der Hinweis bleibt, der Knopf geht wieder auf.
// ============================================================
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import process from "node:process";
import { hakenLauf, finde } from "./hakenLauf.js";

const lauf = { jetzt: null };
const welt = { lesen: null };
vi.mock("react", async (orig) => {
  const R = await orig();
  const durch = (n) => (...a) => lauf.jetzt.haken[n](...a);
  return { ...R, useState: durch("useState"), useRef: durch("useRef"), useMemo: durch("useMemo"), useCallback: durch("useCallback"), useEffect: durch("useEffect") };
});
vi.mock("react-dom", async (orig) => ({ ...(await orig()), createPortal: (x) => x }));
vi.mock("../../lib/files.js", async (orig) => ({ ...(await orig()), getFile: (id) => welt.lesen(id), downloadDataUrl: () => {} }));
vi.mock("../../lib/leseFehlerHook.js", () => ({ useLeseFehler: () => false, quelleNeuLaden: () => Promise.reject(new Error("offline")) }));

const verworfen = [];
const horcher = (e) => verworfen.push(e);
beforeEach(() => { lauf.jetzt = hakenLauf(); verworfen.length = 0; process.on("unhandledRejection", horcher); vi.stubGlobal("window", { addEventListener() {}, removeEventListener() {} }); });
afterEach(() => { process.off("unhandledRejection", horcher); vi.unstubAllGlobals(); });
const ruhe = async () => { for (let i = 0; i < 3; i++) await new Promise((r) => setTimeout(r, 2)); };

function tueren() {
  const offen = {};
  welt.lesen = (id) => new Promise((ok) => { offen[id] = ok; });
  return (id, name) => offen[id]({ id, name, type: "application/pdf", data: "data:application/pdf;base64,AAAA" });
}

it("① A langsam, B schnell : B bleibt stehen, auch wenn A später ankommt", async () => {
  const { useDateiAnsicht } = await import("../../components/dateiAnsicht.js");
  const antworten = tueren();
  const r = () => lauf.jetzt.rendern(() => useDateiAnsicht({}), {});
  let h = r();
  const a = h.oeffnen("A", "Beleg A"); h = r();
  const b = h.oeffnen("B", "Beleg B"); h = r();
  expect(h.laedt).toBe("B");
  antworten("B"); await b; h = r();
  expect(h.datei.name).toBe("Beleg B");
  expect(h.laedt).toBe("");
  antworten("A"); await a; h = r();
  expect(h.datei.name, "die alte Lesung überschreibt die neue nicht").toBe("Beleg B");
  expect(h.laedt).toBe("");
});

it("① geschlossen ist geschlossen : eine späte Antwort öffnet das Fenster nicht wieder", async () => {
  const { useDateiAnsicht } = await import("../../components/dateiAnsicht.js");
  const antworten = tueren();
  const r = () => lauf.jetzt.rendern(() => useDateiAnsicht({}), {});
  let h = r();
  const a = h.oeffnen("A", "Beleg A"); h = r();
  const b = h.oeffnen("B", "Beleg B"); r();
  antworten("B"); await b; h = r();
  h.schliessen(); r();
  antworten("A"); await a; h = r();
  expect(h.datei).toBeNull();
});

it("① eine einzige Lesung öffnet wie bisher ; eine fehlende Datei meldet sich", async () => {
  const { useDateiAnsicht } = await import("../../components/dateiAnsicht.js");
  const antworten = tueren();
  const toast = vi.fn();
  const r = () => lauf.jetzt.rendern(() => useDateiAnsicht({ toast }), {});
  let h = r();
  const a = h.oeffnen("A", "Beleg A"); h = r();
  expect(h.laedt).toBe("A");
  antworten("A"); expect((await a).name).toBe("Beleg A"); h = r();
  expect(h.datei.name).toBe("Beleg A");
  welt.lesen = async () => null;
  expect(await h.oeffnen("Z", "weg")).toBeNull(); h = r();
  expect(toast).toHaveBeenCalledWith("Datei nicht gefunden", "err");
  expect(h.laedt).toBe("");
});

it("② nach einem 1 × 1-Bild wird das nächste Bild wieder gezeigt", async () => {
  const { default: DateiVorschau } = await import("../../components/DateiVorschau.jsx");
  const mini = { name: "alt.png", type: "image/png", data: "data:image/png;base64,MINI" };
  const echt = { name: "foto.png", type: "image/png", data: "data:image/png;base64,ECHT" };
  const bild = (b) => finde(b, (e) => e.type === "img");
  const r = (file) => lauf.jetzt.rendern(DateiVorschau, { file, onClose: () => {} });
  let b = r(mini);
  bild(b).props.onLoad({ currentTarget: { naturalWidth: 1, naturalHeight: 1 } });
  b = r(mini);
  expect(bild(b), "das Platzhalterbild weicht dem Hinweis").toBeNull();
  b = r(echt);
  expect(bild(b), "ein anderes Bild im selben Fenster wird gezeigt").toBeTruthy();
  expect(bild(b).props.src).toBe(echt.data);
  bild(b).props.onLoad({ currentTarget: { naturalWidth: 800, naturalHeight: 600 } });
  expect(bild(r(echt))).toBeTruthy();
});

it("③ « Erneut laden » scheitert erneut : nichts bleibt liegen, der Knopf geht wieder auf", async () => {
  const { LeseFehlerHinweis } = await import("../../components/LeseFehler.jsx");
  for (const props of [{ fehler: true, onErneut: () => Promise.reject(new Error("Failed to fetch")) }, { fehler: true, quelle: "state:erfunden" }]) {
    lauf.jetzt = hakenLauf();
    const r = () => lauf.jetzt.rendern(LeseFehlerHinweis, props);
    const knopf = (b) => finde(b, (e) => e.type === "button").props;
    const klick = knopf(r()).onClick();
    expect(knopf(r()).disabled, "während der Lesung ist der Knopf zu").toBe(true);
    await expect(klick).resolves.toBeUndefined();
    await ruhe();
    expect(knopf(r()).disabled).toBe(false);
  }
  expect(verworfen).toEqual([]);
});
