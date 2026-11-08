// ============================================================
//  B-04 v3 · FEHLER 21 quer — DER ZUG BLEIBT RUND.
//
//  Urteil K4-PRÜFER-29 (#43 6539912547) : quer klappt « Blatt anzeigen » das
//  Blatt links neben dem Pad auf, das Pad wird schmaler (798 → 460 px), und
//  unter einem schon gezeichneten Zug wurde NICHT neu gemessen — das Bitmap
//  blieb 1596 px breit und wurde auf 460 px gestaucht : ein Kreis wurde zur
//  stehenden Ellipse (Seitenverhältnis 1,000 → 0,577).
//
//  Jetzt : mit einer Kopie des Zugs (`quelle`, genommen beim Abheben des
//  Fingers) misst `padMessen` auch unter einem Zug neu und zeichnet die
//  Kopie GLEICH skaliert auf beiden Achsen und zentriert wieder ein. Ohne
//  lesbare Kopie gilt die alte Regel weiter (S009-5 ③) : nichts wird gelöscht.
//  Die Bank im echten Browser ist scripts/hotfix4/sakra-pad-360x740.mjs ⑩.
// ============================================================
import { describe, it, expect } from "vitest";
import { padMessen } from "../components/signaturPadMessen.js";

function canvas(offsetWidth, offsetHeight, { width = 0, height = 0, drawImage = true } = {}) {
  const ops = [];
  const ctx = { ops, setTransform: (...a) => ops.push(["setTransform", ...a]), scale: (...a) => ops.push(["scale", ...a]) };
  if (drawImage) ctx.drawImage = (...a) => ops.push(["drawImage", ...a]);
  let w = width, h = height;
  const c = { offsetWidth, offsetHeight, ctx, getContext: () => ctx };
  Object.defineProperty(c, "width", { get: () => w, set: (v) => { w = v; ops.push(["geleert"]); } });
  Object.defineProperty(c, "height", { get: () => h, set: (v) => { h = v; } });
  return c;
}
const quelle = (width, height) => ({ width, height });

describe("① ⭐ Blatt quer : das Pad wird schmaler, der Zug bleibt rund", () => {
  it("844×390, dpr 2 : 1596×376 → 920×376, die Kopie auf beiden Achsen mit 0,576 eingepasst", () => {
    const c = canvas(460, 188, { width: 1596, height: 376 });
    const q = quelle(1596, 376);
    const { gemessen } = padMessen(c, 150, false, 2, q);
    expect(gemessen, "unter dem Zug neu gemessen, weil die Kopie da ist").toBe(true);
    expect([c.width, c.height]).toEqual([920, 376]);
    const d = c.ctx.ops.find((o) => o[0] === "drawImage");
    expect(d, "die Kopie wird wieder eingezeichnet").toBeTruthy();
    const [, src, sx, sy, sw, sh, dx, dy, dw, dh] = d;
    expect(src).toBe(q);
    expect([sx, sy, sw, sh]).toEqual([0, 0, 1596, 376]);
    expect(dw / sw, "waagerecht und senkrecht DIESELBE Skala").toBeCloseTo(dh / sh, 10);
    expect(dw).toBeCloseTo(920, 6);
    expect(dx, "waagerecht ganz ausgefüllt").toBeCloseTo(0, 6);
    expect(dy, "senkrecht zentriert").toBeCloseTo((376 - dh) / 2, 6);
  });

  it("Blatt wieder zu : aus der ORIGINAL-Kopie zurück auf 1596×376, Skala exakt 1", () => {
    const c = canvas(798, 188, { width: 920, height: 376 });
    padMessen(c, 150, false, 2, quelle(1596, 376));
    const [, , , , , , dx, dy, dw, dh] = c.ctx.ops.find((o) => o[0] === "drawImage");
    expect([c.width, c.height]).toEqual([1596, 376]);
    expect([dx, dy, dw, dh]).toEqual([0, 0, 1596, 376]);
  });

  it("die Kopie wird VOR dem Zeichenstil eingezeichnet, mit Einheits-Transform", () => {
    const c = canvas(460, 188, { width: 1596, height: 376 });
    padMessen(c, 150, false, 2, quelle(1596, 376));
    const i = c.ctx.ops.findIndex((o) => o[0] === "drawImage");
    expect(c.ctx.ops[i - 1]).toEqual(["setTransform", 1, 0, 0, 1, 0, 0]);
    expect(c.ctx.ops.slice(i + 1)).toContainEqual(["scale", 2, 2]);
    expect(c.ctx.lineWidth).toBe(2.2);
  });

  it("Drehen hoch → quer : höher als breit wird ebenfalls ohne Verzerrung eingepasst", () => {
    const c = canvas(798, 188, { width: 552, height: 360 });
    padMessen(c, 150, false, 2, quelle(552, 360));
    const [, , , , sw, sh, dx, , dw, dh] = c.ctx.ops.find((o) => o[0] === "drawImage");
    expect(dw / sw).toBeCloseTo(dh / sh, 10);
    expect(dh).toBeCloseTo(376, 6);
    expect(dx).toBeCloseTo((1596 - dw) / 2, 6);
  });
});

describe("② nichts geht verloren", () => {
  it("ohne Kopie : die alte Regel (S009-5 ③) — kein Neumessen, nichts gelöscht", () => {
    const c = canvas(460, 188, { width: 1596, height: 376 });
    expect(padMessen(c, 150, false, 2).gemessen).toBe(false);
    expect(c.ctx.ops).not.toContainEqual(["geleert"]);
  });

  it("Kopie ohne Fläche : kein Neumessen", () => {
    for (const q of [null, quelle(0, 376), quelle(1596, 0), quelle(NaN, 1), {}]) {
      const c = canvas(460, 188, { width: 1596, height: 376 });
      expect(padMessen(c, 150, false, 2, q).gemessen, JSON.stringify(q)).toBe(false);
      expect(c.ctx.ops).not.toContainEqual(["geleert"]);
    }
  });

  it("Kontext ohne drawImage : kein Neumessen — löschen ohne Wiederherstellen wäre Verlust", () => {
    const c = canvas(460, 188, { width: 1596, height: 376, drawImage: false });
    expect(padMessen(c, 150, false, 2, quelle(1596, 376)).gemessen).toBe(false);
    expect(c.width).toBe(1596);
  });

  it("Größe unverändert : nichts wird neu geschrieben, auch mit Kopie", () => {
    const c = canvas(798, 188, { width: 1596, height: 376 });
    expect(padMessen(c, 150, false, 2, quelle(1596, 376)).gemessen).toBe(false);
    expect(c.ctx.ops).toEqual([]);
  });

  it("leeres Pad : die Kopie wird nicht eingezeichnet (es gibt keinen Zug)", () => {
    const c = canvas(460, 188, { width: 1596, height: 376 });
    expect(padMessen(c, 150, true, 2, quelle(1596, 376)).gemessen).toBe(true);
    expect(c.ctx.ops.some((o) => o[0] === "drawImage")).toBe(false);
  });
});
