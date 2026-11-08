// ============================================================
//  K1-BAU-SIGNATUR · 31.10.2026 (Diagnose #43 6549525164, zweite Ursache) —
//  DER VOM BROWSER ABGEBROCHENE STRICH (pointercancel, Verlust der Bindung).
//  ① pointerup → Bild (wie heute) ;
//  ② pointercancel → der Strich wird zu einem Bild abgeschlossen ;
//  ③ lostpointercapture → ebenso ;
//  ④ « unterschrieben » (setLeer(false)) erst NACH dem Bild, nie während des Strichs ;
//  ⑤ ein Abbruch ohne Strich (Tippen) → kein Bild, kein « unterschrieben ».
//  Hooks durch Stellvertreter ersetzt, der Pad als Funktion gerufen, die Handler direkt gefahren.
// ============================================================
import { it, expect, vi } from "vitest";
import process from "node:process";
const log = [];
vi.mock("react", async (orig) => { const R = await orig(); return { ...R, useRef: (v) => ({ current: v }), useState: (v) => [v, (x) => log.push(["setLeer", x])], useEffect: () => {} }; });
vi.mock("../../components/signaturPadMessen.js", () => ({ padMessen: () => ({ ctx: null }) }));
const ctx = { beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, clearRect() {} };
const canvas = { getContext: () => ctx, getBoundingClientRect: () => ({ left: 0, top: 0 }), toDataURL: () => "data:image/png;base64,AAAA", width: 300, height: 110, setPointerCapture() {} };
const finde = (el, typ) => { if (!el || typeof el !== "object") return null; if (el.type === typ) return el; const k = el.props && el.props.children; for (const c of [].concat(k || [])) { const r = finde(c, typ); if (r) return r; } return null; };
const ev = (x, y) => ({ preventDefault() {}, clientX: x, clientY: y, pointerId: 1 });

async function lauf(abschluss, { strich = true } = {}) {
  const { default: SignaturPad } = await import("../../components/SignaturPad.jsx");
  log.length = 0;
  const onChange = vi.fn((x) => log.push(["onChange", !!x]));
  const c = finde(SignaturPad({ onChange, t: (x) => x }), "canvas");
  c.ref.current = canvas;
  c.props.onPointerDown(ev(10, 10));
  if (strich) { c.props.onPointerMove(ev(40, 30)); c.props.onPointerMove(ev(80, 50)); }
  const vorAbschluss = log.slice();
  const h = { up: "onPointerUp", cancel: "onPointerCancel", lost: "onLostPointerCapture" }[abschluss];
  if (typeof c.props[h] === "function") c.props[h](ev(80, 50));
  return { onChange: onChange.mock.calls.length, vorAbschluss, log: log.slice(), handler: Object.keys(c.props).filter((k) => /^on(Pointer|LostPointer)/.test(k)) };
}

it("①–⑤ der abgebrochene Strich wird zum Bild ; « unterschrieben » erst mit dem Bild", async () => {
  const up = await lauf("up"), cancel = await lauf("cancel"), lost = await lauf("lost"), tipp = await lauf("cancel", { strich: false });
  process.stderr.write(`[K1SIG-PAD] handler=${JSON.stringify(up.handler)} up=${up.onChange} cancel=${cancel.onChange} lost=${lost.onChange} tipp=${tipp.onChange} vorAbschluss=${JSON.stringify(cancel.vorAbschluss)} log=${JSON.stringify(cancel.log)}\n`);
  expect(up.handler).toEqual(expect.arrayContaining(["onPointerCancel", "onLostPointerCapture"]));
  expect(up.onChange).toBe(1);
  expect(cancel.onChange, "pointercancel schließt den Strich zu einem Bild ab").toBe(1);
  expect(lost.onChange, "lostpointercapture ebenso").toBe(1);
  expect(cancel.vorAbschluss, "während des Strichs kein « unterschrieben »").toEqual([]);
  expect(cancel.log).toEqual([["onChange", true], ["setLeer", false]]);
  expect(tipp.onChange).toBe(0);
  expect(tipp.log).toEqual([]);
});
