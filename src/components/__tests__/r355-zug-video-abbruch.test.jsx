// ============================================================
//  R3.5.5 · EXT-27 · H1 (28.10.2026) — DER VIDEO-DOWNLOAD BRICHT BEIM LOGIN AB.
//  Gemessen (scripts/r355/boot-zeit.mjs, chefin/390) : `rail-bg.mp4` (1,77 MB)
//  lief nach dem Login weiter (3044–4703 ms), neben Token, App-Chunk und
//  Daten — Chromium bricht das Laden eines <video> NICHT ab, wenn React das
//  Element aus dem DOM nimmt. Boot mit Video 5514/5741 ms, ohne 4484 ms.
//   ① `videoLoesen` hält an, nimmt jede Quelle weg und ruft load() : der
//     Medien-Request endet ;
//   ② das <video> trägt einen Ref, dessen Aufräumen `videoLoesen` aufruft
//     (React 19 : Ref-Callback mit Cleanup) ;
//   ③ ohne Element (null) tut der Ref nichts.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as Z from "../ZugVideo.jsx";
// 28.10.2026 (Gegenprobe EXT-44, eslint react-refresh/only-export-components) : videoLoesen / zugRef
// stehen jetzt in zugVideoLoesen.js ; dieselben Zusicherungen, nur der Fundort ist neu.
import * as L from "../zugVideoLoesen.js";

function falschesVideo() {
  const quelle = { removeAttribute: vi.fn() };
  return { quelle, el: { pause: vi.fn(), load: vi.fn(), removeAttribute: vi.fn(), querySelectorAll: vi.fn(() => [quelle]) } };
}

describe("R3.5.5 · H1 : das Login-Video lädt nach dem Login nicht weiter", () => {
  it("① videoLoesen : pause, Quellen weg, load()", () => {
    expect(typeof L.videoLoesen).toBe("function");
    const { el, quelle } = falschesVideo();
    L.videoLoesen(el);
    expect(el.pause).toHaveBeenCalled();
    expect(el.removeAttribute).toHaveBeenCalledWith("src");
    expect(quelle.removeAttribute).toHaveBeenCalledWith("src");
    expect(el.load).toHaveBeenCalled();
    expect(el.pause.mock.invocationCallOrder[0]).toBeLessThan(el.load.mock.invocationCallOrder[0]);
  });

  it("② der Ref räumt beim Aushängen auf", () => {
    expect(typeof L.zugRef).toBe("function");
    const { el } = falschesVideo();
    const aufraeumen = L.zugRef(el);
    expect(typeof aufraeumen).toBe("function");
    expect(el.load).not.toHaveBeenCalled();
    aufraeumen();
    expect(el.load).toHaveBeenCalled();
  });

  it("③ null : nichts", () => {
    expect(L.zugRef(null)).toBeUndefined();
    expect(() => L.videoLoesen(null)).not.toThrow();
  });

  it("das Markup bleibt : Video erst nach der Wartezeit, Poster, preload none", () => {
    const html = renderToStaticMarkup(h(Z.default, {}));
    expect(html).toContain('src="/rail-bg.jpg"');
    expect(html).not.toContain("<video");
  });
});
