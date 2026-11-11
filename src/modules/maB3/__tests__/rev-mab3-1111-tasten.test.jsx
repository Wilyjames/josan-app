// rev-mab3 11.11 · Tastatur (Verhalten, ohne DOM : der Baum des Rendus wird gelaufen, die Handler werden aufgerufen) :
//  ① « Tankbeleg fehlt »-Zeile (role=button) und « Kraftstoff » im Text (role=button) : Enter / Leertaste taten nichts.
//     Ein Enter auf dem inneren Knopf « Senden » öffnet NICHT zusätzlich das Detail.
//  (② Escape der Feuille : vom Audit gleich korrigiert, Banc src/__tests__/mod-mab3-1111/blatt-escape-fokus.test.jsx.)
import { describe, it, expect, vi } from "vitest";
import { Children, isValidElement } from "react";

const setter = vi.fn();
let effekte = [];
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useState: (i) => [typeof i === "function" ? i() : i, setter], useEffect: (f) => { effekte.push(f); },
    useMemo: (f) => f(), useRef: (v) => ({ current: v }), useSyncExternalStore: () => false };
});
let KF = { laedt: false, anfragen: [], saldo: 0, bewegungen: [] };
vi.mock("../../kraftstoff/hooks.js", () => ({ useKraftstoff: () => KF, useFahrzeuge: () => ({ fahrzeuge: [] }) }));
vi.mock("../useKaNummern.js", async (orig) => ({ ...(await orig()), default: (a) => a }));
vi.mock("../../kraftstoff/components/KraftstoffAnfrage.jsx", () => ({ default: () => null }));
vi.mock("../../kraftstoff/components/VerbrauchMeineWoche.jsx", () => ({
  useMeineWoche: () => ({ weeksQ: { isLoading: true }, laedt: false, fehler: false, w: null, z: null }),
}));
import TankMa from "../TankMa.jsx";
import TankBlattKonto from "../TankBlattKonto.jsx";

const alle = (el, out = []) => { if (Array.isArray(el)) { el.forEach((x) => alle(x, out)); return out; }
  if (!isValidElement(el)) return out; out.push(el); Children.forEach(el.props.children, (c) => alle(c, out)); return out; };
const taste = (key, target, currentTarget) => ({ key, target, currentTarget, preventDefault: vi.fn() });
const alt = new Date(Date.now() - 8 * 864e5).toISOString();
const offen = { id: "a1", status: "angenommen", schichtInfo: { baustelle: "BS-1" }, betragFreigegeben: 10, transaktion: { id: "t1", betrag: 10, gesendetAm: alt }, createdAt: alt, beleg: { status: "fehlt" } };

describe("rev-mab3 · Tastatur", () => {
  it("① Zeile « Tankbeleg fehlt » : Enter öffnet das Detail, Enter auf « Senden » nicht", () => {
    KF = { laedt: false, anfragen: [offen], saldo: 0, bewegungen: [] };
    const baum = alle(TankMa({ me: { id: "ma1" }, name: "T" }));
    const zeile = baum.find((e) => e.props.className === "mx-tkm");
    expect(zeile.props.onKeyDown).toBeTypeOf("function");
    setter.mockClear();
    zeile.props.onKeyDown(taste("Enter", "Z", "Z"));
    expect(setter).toHaveBeenCalledWith({ art: "det", id: "a1" });
    setter.mockClear();
    zeile.props.onKeyDown(taste(" ", "Z", "Z"));
    expect(setter).toHaveBeenCalledWith({ art: "det", id: "a1" });
    setter.mockClear();
    zeile.props.onKeyDown(taste("Enter", "KNOPF", "Z"));
    zeile.props.onKeyDown(taste("a", "Z", "Z"));
    expect(setter).not.toHaveBeenCalled();
  });
  it("① « Kraftstoff » im Text (Liste und Konto) : Enter führt zum Chat Kraftstoff", () => {
    KF = { laedt: false, anfragen: [], saldo: 0, bewegungen: [] };
    const teamListe = vi.fn();
    const inListe = alle(TankMa({ me: { id: "ma1" }, name: "T", onTeam: teamListe })).find((e) => e.type === "b" && e.props.role === "button");
    inListe.props.onKeyDown(taste("Enter")); inListe.props.onKeyDown(taste("Tab"));
    expect(teamListe).toHaveBeenCalledTimes(1);
    expect(teamListe).toHaveBeenCalledWith("kraftstoff");
    const onTeam = vi.fn();
    const b = alle(TankBlattKonto({ onTeam })).find((e) => e.type === "b" && e.props.role === "button");
    b.props.onKeyDown(taste("Enter")); b.props.onKeyDown(taste("x"));
    expect(onTeam).toHaveBeenCalledTimes(1);
    expect(onTeam).toHaveBeenCalledWith("kraftstoff");
  });
});

// rev-mab3 · Korrektur am Audit (n° 13) : die Datei-Vorschau (DateiVorschau, Portal auf body, horcht auf window, OHNE preventDefault)
// liegt über der Feuille « Detail ». Escape schloss die ganze Feuille (Horcher auf document, vor window, stopPropagation) statt nur die Vorschau.
import { blattEinrichten } from "../blattHilfe.js";
describe("rev-mab3 · Escape mit Vorschau über der Feuille", () => {
  const welt = (modale) => { const h = {}; const el = { setAttribute() {}, querySelector: () => null, contains: () => false, focus() {} };
    const doc = { activeElement: null, querySelectorAll: () => modale(el), addEventListener: (t, f) => { h[t] = f; }, removeEventListener() {} };
    return { el, doc, h }; };
  it("Vorschau offen (letzter aria-modal ≠ Feuille) : die Feuille bleibt ; Vorschau zu : Escape schließt die Feuille", () => {
    let vorschau = true; const w = welt((el) => (vorschau ? [el, { name: "vorschau" }] : [el]));
    let n = 0; blattEinrichten(w.el, w.doc, () => { n++; });
    w.h.keydown({ key: "Escape", stopPropagation() {} }); expect(n).toBe(0);
    vorschau = false;
    w.h.keydown({ key: "Escape", stopPropagation() {} }); expect(n).toBe(1);
  });
});

// rev-mab3 · n° 16 des Audits (dort « hors périmètre », der Fehler sitzt aber in TankMa) : in der Leseansicht (nurLesen) führten
// « Senden » / « Belege offen » zu keiner Karte — gesucht wurde der Anker des alten Bildschirms MeineAnfragen. Jetzt : die Karte der Liste.
describe("rev-mab3 · nurLesen : « Senden » scrollt zur Karte der Liste", () => {
  it("der Knopf « Belege offen » sucht nach dem alten Anker die Karte #tk-liste [data-v=a1] und scrollt dorthin", () => {
    vi.useFakeTimers();
    const gesucht = []; const karte = { scrollIntoView: vi.fn() };
    // fix31 (11.11, tranché A.chef-train) : le sélecteur de la carte s'écrit avec ou sans guillemets autour de tkDet
    // (tankHeld.zurAnfrageScrollen : [data-a="tkDet"] ; TankMa : [data-a=tkDet]) — équivalents en CSS. Le double ne rend la
    // carte QUE pour ce sélecteur exact (même carte, même data-v) : le repli « #tk-liste » seul ne suffit pas.
    const KARTE = /^#tk-liste \[data-a=("?)tkDet\1\]\[data-v="a1"\]$/;
    vi.stubGlobal("document", { querySelector: (s) => { gesucht.push(s); return KARTE.test(s) ? karte : null; }, getElementById: () => null });
    KF = { laedt: false, anfragen: [offen], saldo: 0, bewegungen: [] };
    const knopf = alle(TankMa({ me: { id: "ma1" }, name: "T", nurLesen: true })).find((e) => e.props["data-a"] === "tf");
    setter.mockClear();
    knopf.props.onClick();
    expect(setter).toHaveBeenCalledWith("liste");
    vi.advanceTimersByTime(100);
    expect(gesucht.filter((x) => KARTE.test(x)).length, "la carte a1 de #tk-liste est cherchée").toBeGreaterThan(0);
    expect(karte.scrollIntoView).toHaveBeenCalledTimes(1);
    vi.useRealTimers(); vi.unstubAllGlobals();
  });
});
