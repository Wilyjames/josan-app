// ============================================================
//  09.11.2026 · KOMM-12 — le propriétaire : « on doit pouvoir bien cropper la photo avant de la mettre… bien centrer ;
//  pourquoi quand je mets une photo ça la noircit ? »
//  ① CAUSE du noir : compressImage dessinait sur un canvas VIDE puis sortait un JPEG — le transparent d'un PNG
//     devenait noir. Le recadrage peint le carré en BLANC avant l'image (rouge sur l'ancien chemin).
//  ② le carré est toujours COUVERT (jamais de bord vide), zoom 1→4, le déplacement est borné ;
//  ③ par défaut l'image est CENTRÉE ; ④ les deux fenêtres (groupes Team, « Ganzes Team ») recadrent avant de poser.
//  INVENTÉ.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { begrenzen, quelle, zuschneiden, deckend, ZOOM_MAX } from "../bildZuschnitt.js";

function fauxDoc() {
  const log = [];
  const ctx = { set fillStyle(v) { log.push(["fillStyle", v]); }, fillRect: (...a) => log.push(["fillRect", ...a]), drawImage: (...a) => log.push(["drawImage", ...a.slice(1)]), imageSmoothingQuality: "" };
  return { log, doc: { createElement: () => ({ width: 0, height: 0, getContext: () => ctx, toDataURL: (t, q) => { log.push(["toDataURL", t, q]); return "data:image/jpeg;base64,AAAA"; } }) } };
}

describe("KOMM-12 · recadrer la photo de groupe, sans noircir", () => {
  it("① fond BLANC peint AVANT l'image, JPEG 256 px", () => {
    const { log, doc } = fauxDoc();
    const d = zuschneiden({ naturalWidth: 800, naturalHeight: 400 }, { V: 260, zoom: 1, dx: 0, dy: 0 }, { doc });
    expect(d.startsWith("data:image/jpeg")).toBe(true);
    const iFill = log.findIndex((x) => x[0] === "fillRect"), iDraw = log.findIndex((x) => x[0] === "drawImage");
    expect(log[iFill - 1]).toEqual(["fillStyle", "#ffffff"]);
    expect(log[iFill]).toEqual(["fillRect", 0, 0, 256, 256]);
    expect(iDraw).toBeGreaterThan(iFill);
    expect(log.at(-1)).toEqual(["toDataURL", "image/jpeg", 0.88]);
  });
  it("② le carré reste couvert : zoom borné 1→4, déplacement borné", () => {
    expect(deckend(800, 400, 260)).toBeCloseTo(0.65);
    expect(begrenzen({ iw: 800, ih: 400, V: 260, zoom: 9 }).zoom).toBe(ZOOM_MAX);
    expect(begrenzen({ iw: 800, ih: 400, V: 260, zoom: 0.2 }).zoom).toBe(1);
    const b = begrenzen({ iw: 800, ih: 400, V: 260, zoom: 1, dx: 9999, dy: 9999 });
    expect(b.dx).toBeCloseTo((800 * 0.65 - 260) / 2);   // 130 : bord gauche de l'image collé au bord du carré
    expect(b.dy).toBe(0);                               // hauteur = carré : aucun jeu vertical
    for (const st of [{ zoom: 1, dx: 9999, dy: -9999 }, { zoom: 2.5, dx: -40, dy: 77 }, { zoom: 4, dx: 1e6, dy: 1e6 }]) {
      const q = quelle({ iw: 800, ih: 400, V: 260, ...st });
      expect(q.sx).toBeGreaterThanOrEqual(-1e-9); expect(q.sy).toBeGreaterThanOrEqual(-1e-9);
      expect(q.sx + q.sw).toBeLessThanOrEqual(800 + 1e-9); expect(q.sy + q.sh).toBeLessThanOrEqual(400 + 1e-9);
    }
  });
  it("③ par défaut : centré", () => {
    const q = quelle({ iw: 800, ih: 400, V: 260, zoom: 1, dx: 0, dy: 0 });
    expect(q.sx + q.sw / 2).toBeCloseTo(400); expect(q.sy + q.sh / 2).toBeCloseTo(200);
    expect(q.sw).toBeCloseTo(400);   // le carré prend toute la hauteur
  });
  it("④ les deux fenêtres recadrent avant de poser (plus de compressImage pour la photo de groupe)", () => {
    for (const f of ["src/modules/chat/components/TeamGruppen.jsx", "src/modules/dispoteam/komm/DispoGruppeProfil.jsx"]) {
      const s = readFileSync(f, "utf8");
      expect(s, f).toContain('import BildZuschnitt from "../../gemeinsam/BildZuschnitt.jsx";');
      expect(s, f).toMatch(/\{zuschnitt && <BildZuschnitt datei=\{zuschnitt\}/);
      expect(s, f).not.toMatch(/compressImage\(f, 256, 0\.85\)/);
    }
  });
  it("le propriétaire (« trop petit ») : le carré de recadrage suit l'écran, de 240 à 440 px (plus 260 figé)", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("../BildZuschnitt.jsx", import.meta.url), "utf8");
    expect(src).toContain("Math.max(240, Math.min(440, window.innerWidth - 68, window.innerHeight - 300))");   // audit 11.11 (G12) : 68 = le cadre (16 + 18 de chaque côté), plus 64 — bornes inchangées
    expect(src).not.toMatch(/const V = 260/);
    expect(src).toContain("style={{ ...S.feld, width: V, height: V }}");
  });
});
