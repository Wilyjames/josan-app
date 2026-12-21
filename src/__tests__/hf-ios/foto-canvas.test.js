// HF-IOS 30.11.2026 — LA PHOTO D'UN TANKBELEG / D'UNE ÜBERGABE SUR IPHONE (lib/files.js, compressImage, appelé par prepFile).
//  ① un format que Safari ne décode pas (HEIC d'un iOS ancien) : le rejet était un Event — le toast affichait « undefined » ;
//  ② Safari plafonne la mémoire TOTALE des canvas de la page : getContext("2d") rend null (TypeError) ou toDataURL rend
//     « data:, » — une photo VIDE partait au magasin ;
//  ③ le canvas n'était jamais libéré (largeur remise à 0) : sur un iPhone, la limite arrivait au fil des photos.
// Rouge sur la base : ① message absent, ② TypeError / « data:, » rendu, ③ largeur non remise.
import { describe, it, expect, vi, afterEach } from "vitest";
import { compressImage } from "../../lib/files.js";

const ORIGINAL = "data:image/jpeg;base64,T1JJR0lOQUw=";
let canvases = [];
function buehne({ bildFehler = false, ctx = "ok", dataUrl = "data:image/jpeg;base64,S0xFSU4=" } = {}) {
  canvases = [];
  vi.stubGlobal("FileReader", class { readAsDataURL() { this.result = ORIGINAL; setTimeout(() => this.onload && this.onload()); } });
  vi.stubGlobal("Image", class { set src(_v) { setTimeout(() => { if (bildFehler) this.onerror && this.onerror({ type: "error" }); else { this.width = 4000; this.height = 3000; this.onload && this.onload(); } }); } });
  vi.stubGlobal("document", { createElement: () => { const c = { width: 0, height: 0, getContext: () => (ctx === "ok" ? { drawImage() {} } : null), toDataURL: () => dataUrl }; canvases.push(c); return c; } });
}
afterEach(() => { vi.unstubAllGlobals(); });

describe("compressImage sur iPhone", () => {
  it("cas normal : JPEG réduit, canvas libéré ensuite", async () => {
    buehne();
    expect(await compressImage({ type: "image/jpeg" }, 1600)).toBe("data:image/jpeg;base64,S0xFSU4=");
    expect(canvases[0].width).toBe(0); expect(canvases[0].height).toBe(0);
  });
  it("① image illisible (HEIC sur un iOS ancien) : une Error qui dit quoi faire", async () => {
    buehne({ bildFehler: true });
    const e = await compressImage({ type: "image/heic" }).catch((x) => x);
    expect(e).toBeInstanceOf(Error);
    expect(e.message).toMatch(/Foto konnte nicht gelesen werden/);
  });
  it("② plus de mémoire canvas (getContext null) : la photo d'origine, pas un TypeError", async () => {
    buehne({ ctx: null });
    expect(await compressImage({ type: "image/jpeg" })).toBe(ORIGINAL);
    expect(canvases[0].width).toBe(0);
  });
  it("② toDataURL rend « data:, » : la photo d'origine, jamais une image vide", async () => {
    buehne({ dataUrl: "data:," });
    expect(await compressImage({ type: "image/jpeg" })).toBe(ORIGINAL);
  });
});
