// A3-PERSONAL · 23.12.2026 · R12 — dieselbe Zahl Tage im neuen Kontojahr : gespeichert wird, was auf dem Schirm steht.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { miniReact, rendern, zuruecksetzen, finden, text } from "../../anforderungen/__tests__/miniHooks.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { luSchalterSetzen, LU_SCHALTER } from "../../abwesenheit/luSchalter.js";

vi.mock("react", async (orig) => {
  const m = miniReact(await orig()); const useSyncExternalStore = (_abo, lesen) => lesen();
  return { ...m, useSyncExternalStore, default: { ...m.default, useSyncExternalStore } };
});
const R = await import("react");
const { verwaltungRepository, VERWALTUNG_KEY } = await import("../repository.js");
const { UrlaubTab } = await import("../components/VerwaltungBereich.jsx");

const SCHALTER = [LU_SCHALTER.JAHRESWECHSEL, LU_SCHALTER.KONTOJAHR_ANZEIGE];
const MA = [{ id: "m1", name: "Probe Person", aktiv: true }];
let vw, baum;
const lies = () => JSON.parse(JSON.stringify(MEM[VERWALTUNG_KEY])).urlaubKonto.m1;
const neu = async () => { baum = await rendern(<UrlaubTab vw={vw} mitarbeiter={MA} toast={() => {}} akteur="V" rolle="verwaltung" />, R); };
const feld = (name) => { const p = (name === "Kontojahr" ? finden(baum, "aria-label", "Kontojahr") : finden(finden(baum, "data-lbl", name), "value"))[0].props; return { value: String(p.value), onChange: p.onChange }; };
const tippe = async (f, v) => { f.onChange({ target: { value: v } }); await neu(); };
const druecke = async (t) => { finden(baum, "onClick").find((n) => text(n).includes(t)).props.onClick({ preventDefault() {}, stopPropagation() {} }); await new Promise((r) => setTimeout(r, 30)); await neu(); };
async function oeffnen(konto) {
  await verwaltungRepository.urlaubSpeichern("m1", konto, "V");
  if (konto.genommenJahre) MEM[VERWALTUNG_KEY] = { ...MEM[VERWALTUNG_KEY], urlaubKonto: { m1: { ...lies(), genommenJahre: konto.genommenJahre } } };
  vw = { ...verwaltungRepository, urlaubKonto: { m1: lies() }, schulungen: [] };
  await neu(); await druecke("✎");
}
const speichern = () => druecke("Speichern");

beforeEach(() => { zuruecksetzen(); for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); SCHALTER.forEach((s) => luSchalterSetzen(s, "an")); });
afterEach(() => { SCHALTER.forEach((s) => luSchalterSetzen(s, null)); });

describe("Urlaubskonto · Kontojahr wechseln", () => {
  it("2026: 2 Tage → 2027 gewählt : das Feld zeigt 0 ; 2 getippt = 2 gespeichert, 2026 behält seine 2", async () => {
    await oeffnen({ anspruch: 24, genommen: 2, uebertrag: 0, jahr: 2026 });
    expect(feld("Genommen").value).toBe("2");
    await tippe(feld("Kontojahr"), "202"); expect(feld("Genommen").value).toBe("2");
    await tippe(feld("Kontojahr"), "2027"); expect(feld("Genommen").value).toBe("0");
    await tippe(feld("Genommen"), "2");
    await speichern();
    const k = lies(); expect([k.jahr, k.genommen, k.genommenJahre["2026"]]).toEqual([2027, 2, 2]);
  });
  it("was der Schirm zeigt, wird gespeichert — auch ohne Tippen ; zurück auf 2026 zeigt wieder 2026", async () => {
    await oeffnen({ anspruch: 24, genommen: 20, uebertrag: 0, jahr: 2026 });
    await tippe(feld("Kontojahr"), "2027"); await tippe(feld("Kontojahr"), "2026"); expect(feld("Genommen").value).toBe("20");
    await tippe(feld("Kontojahr"), "2027");
    const schirm = [+feld("Genommen").value, +feld("Übertrag").value];
    await speichern();
    const k = lies(); expect([k.jahr, k.genommen, k.uebertrag]).toEqual([2027, ...schirm]); expect(k.genommen).toBe(0);
  });
  it("zuerst die Zahl, dann das Jahr : die getippte Zahl bleibt", async () => {
    await oeffnen({ anspruch: 24, genommen: 20, uebertrag: 0, jahr: 2026 });
    await tippe(feld("Genommen"), "3"); await tippe(feld("Kontojahr"), "2027"); expect(feld("Genommen").value).toBe("3");
    await speichern(); expect([lies().jahr, lies().genommen]).toEqual([2027, 3]);
  });
  it("schon gebuchte Tage in 2027 : der Schirm zeigt sie, eine Korrektur gilt", async () => {
    await oeffnen({ anspruch: 24, genommen: 4, uebertrag: 0, jahr: 2026, genommenJahre: { 2027: 6 } });
    await tippe(feld("Kontojahr"), "2027"); expect(feld("Genommen").value).toBe("6");
    await tippe(feld("Genommen"), "8"); await speichern();
    expect([lies().jahr, lies().genommen, lies().genommenJahre["2026"]]).toEqual([2027, 8, 4]);
  });
  it("negativer Übertrag (urlaub:uebertrag_minus_1223) : die Liste sagt « im Voraus genommen »", async () => {
    const { jahresregelSetzen, UEBERTRAG_MINUS } = await import("../urlaubJahresregeln.js"); const j = new Date().getFullYear();
    try {
      jahresregelSetzen(UEBERTRAG_MINUS, true); await oeffnen({ anspruch: 24, genommen: 0, uebertrag: -2, jahr: j }); await druecke("✕");
      expect(text(finden(baum, "data-anker", "urlaub-uebertrag")[0])).toBe("-2im Voraus genommen");
      jahresregelSetzen(UEBERTRAG_MINUS, false); await neu(); expect(text(finden(baum, "data-anker", "urlaub-uebertrag")[0])).toBe("-2");
    } finally { jahresregelSetzen(UEBERTRAG_MINUS, null); }
  });
});
