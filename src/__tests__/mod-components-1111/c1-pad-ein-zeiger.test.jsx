// ============================================================
//  MOD-COMPONENTS 1 (11.11.2026) — EIN STRICH, EIN ZEIGER.
//  Der Fehler : das Pad kannte nur « es wird gezeichnet », nicht WER zeichnet.
//  Liegt beim Unterschreiben der Handballen (oder ein zweiter Finger) auf dem
//  Feld, dann
//   ① zog jede seiner Bewegungen eine Linie vom Stift zum Handballen (Zickzack
//     quer über die Unterschrift) ;
//   ② beendete SEIN Abheben den Strich des Stifts : der Rest der Unterschrift
//     wurde nicht mehr gezeichnet.
//  Jetzt gehört der Strich dem Zeiger, der ihn begonnen hat. Ereignisse ohne
//  pointerId (alte Browser, alte Bänke) zählen wie bisher.
//  Hooks durch Stellvertreter ersetzt (Muster : k1sig/pad-abbruch.test.jsx).
// ============================================================
import { it, expect, vi } from "vitest";
vi.mock("react", async (orig) => { const R = await orig(); return { ...R, useRef: (v) => ({ current: v }), useState: (v) => [v, () => {}], useEffect: () => {} }; });
vi.mock("../../components/signaturPadMessen.js", () => ({ padMessen: () => ({ ctx: null }) }));

const finde = (el, typ) => { if (!el || typeof el !== "object") return null; if (el.type === typ) return el; const k = el.props && el.props.children; for (const c of [].concat(k || [])) { const r = finde(c, typ); if (r) return r; } return null; };
const ev = (x, y, pointerId) => ({ preventDefault() {}, clientX: x, clientY: y, pointerId });

async function pad() {
  const { default: SignaturPad } = await import("../../components/SignaturPad.jsx");
  const linien = [];
  const ctx = { beginPath() {}, moveTo(x, y) { linien.push(["M", x, y]); }, lineTo(x, y) { linien.push(["L", x, y]); }, stroke() {}, clearRect() {} };
  const canvas = { getContext: () => ctx, getBoundingClientRect: () => ({ left: 0, top: 0 }), toDataURL: () => "data:image/png;base64,AAAA", width: 300, height: 110, setPointerCapture() {} };
  const onChange = vi.fn();
  const baum = SignaturPad({ onChange, t: (x) => x });
  const c = finde(baum, "canvas");
  c.ref.current = canvas;
  return { c: c.props, linien, onChange, loeschen: finde(baum, "button").props.onClick };
}

it("① der Handballen (zweiter Zeiger) zeichnet nicht mit", async () => {
  const { c, linien } = await pad();
  c.onPointerDown(ev(10, 10, 1));
  c.onPointerMove(ev(20, 12, 1));
  c.onPointerDown(ev(200, 90, 2));       // der Handballen legt sich auf
  c.onPointerMove(ev(205, 95, 2));       // … und rutscht
  c.onPointerMove(ev(30, 14, 1));
  expect(linien).toEqual([["M", 10, 10], ["L", 20, 12], ["L", 30, 14]]);
});

it("② das Abheben des Handballens beendet den Strich des Stifts nicht", async () => {
  const { c, linien, onChange } = await pad();
  c.onPointerDown(ev(10, 10, 1));
  c.onPointerMove(ev(20, 12, 1));
  c.onPointerDown(ev(200, 90, 2));
  c.onPointerUp(ev(200, 90, 2));
  c.onPointerCancel(ev(200, 90, 2));
  expect(onChange, "noch kein Bild : der Stift zeichnet weiter").not.toHaveBeenCalled();
  c.onPointerMove(ev(40, 16, 1));
  expect(linien[linien.length - 1]).toEqual(["L", 40, 16]);
  c.onPointerUp(ev(40, 16, 1));
  expect(onChange).toHaveBeenCalledTimes(1);
});

it("③ nach dem Ende darf ein anderer Zeiger den nächsten Strich ziehen", async () => {
  const { c, linien, onChange } = await pad();
  c.onPointerDown(ev(10, 10, 1)); c.onPointerMove(ev(20, 12, 1)); c.onPointerUp(ev(20, 12, 1));
  c.onPointerDown(ev(50, 50, 7)); c.onPointerMove(ev(60, 55, 7)); c.onPointerUp(ev(60, 55, 7));
  expect(linien).toEqual([["M", 10, 10], ["L", 20, 12], ["M", 50, 50], ["L", 60, 55]]);
  expect(onChange).toHaveBeenCalledTimes(2);
});

it("④ Ereignisse ohne pointerId zählen wie bisher ; « Löschen » gibt das Pad frei", async () => {
  const { c, linien, onChange, loeschen } = await pad();
  c.onPointerDown(ev(1, 1)); c.onPointerMove(ev(2, 2)); c.onPointerLeave();
  expect(onChange).toHaveBeenCalledTimes(1);
  c.onPointerDown(ev(10, 10, 1)); c.onPointerMove(ev(20, 12, 1));
  loeschen();                              // mitten im Strich gelöscht
  c.onPointerDown(ev(70, 70, 2)); c.onPointerMove(ev(80, 75, 2));
  expect(linien.slice(-2)).toEqual([["M", 70, 70], ["L", 80, 75]]);
});
