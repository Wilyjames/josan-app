// rev-mab3 11.11 · Tastatur (Verhalten, ohne DOM : der Baum des Rendus wird gelaufen, die Handler werden aufgerufen) :
//  ① « Tankbeleg fehlt »-Zeile (role=button) und « Kraftstoff » im Text (role=button) : Enter / Leertaste taten nichts.
//     Ein Enter auf dem inneren Knopf « Senden » öffnet NICHT zusätzlich das Detail.
//  ② Feuille (Blatt) : Escape schließt sie wie der Schleier.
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
import Blatt from "../Blatt.jsx";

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
  it("② Blatt : Escape schließt, eine andere Taste nicht, und der Hörer wird wieder abgemeldet", () => {
    const fenster = new EventTarget();
    vi.stubGlobal("window", fenster);
    effekte = [];
    const zu = vi.fn();
    Blatt({ onClose: zu, children: null });
    const aufraeumen = effekte.map((f) => f()).find(Boolean);
    const ev = (key) => Object.assign(new Event("keydown"), { key });
    fenster.dispatchEvent(ev("Enter"));
    expect(zu).not.toHaveBeenCalled();
    fenster.dispatchEvent(ev("Escape"));
    expect(zu).toHaveBeenCalledTimes(1);
    aufraeumen();
    fenster.dispatchEvent(ev("Escape"));
    expect(zu).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});
