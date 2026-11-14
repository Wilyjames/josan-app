// ZERO PR-ma-f-05 (M2.fix-profils-off-ma, 11.11.2026) — Team MA à 360-389 px : la date de la tête n'est plus coupée.
// Mesuré au navigateur par M2.p-ma-f : à 360 px, date 87 px pour 81 px (« Mi., 11.11.2… ») tant que « Antrag stellen »
// reste entier ; « stellen » retiré jusqu'à 389 px → bouton 90 px (cible 44 px tenue), date 130/130.
// Même lecture que le banc profil src/__tests__/profils-1111/ma-f-04-05-team-tel.rouge.test.js (part PR-ma-f-05).
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import postcss from "postcss";
import { describe, it, expect } from "vitest";
import { MA_APP_CSS } from "../../styles/ma-app.js";

const KOMM12 = fs.readFileSync(path.join(process.cwd(), "src/lib/komm12-ma-premium.css"), "utf8");
const regelnVon = (css) => { const out = []; postcss.parse(css).walkRules((r) => { let media = ""; for (let p = r.parent; p; p = p.parent) if (p.type === "atrule" && p.name === "media") media = p.params; r.walkDecls((d) => out.push({ sel: r.selector, prop: d.prop, wert: d.value.trim(), media })); }); return out; };
const parMax = (media) => { const m = /max-width:\s*(\d+)px/.exec(media); return m ? Number(m[1]) : Infinity; };

describe("PR-ma-f-05 · « stellen » se retire jusqu'à 389 px", () => {
  const alle = [...regelnVon(MA_APP_CSS), ...regelnVon(KOMM12)];
  it("garde-fou : l'ellipse de la date existe bien à côté du bouton (komm12)", () => {
    expect(alle.some((r) => /\.mx-top:has\(\.mx-einr\) \.mx-hi small/.test(r.sel) && r.prop === "text-overflow")).toBe(true);
  });
  it("une règle retire .mx-einr-zus à 360 ET à 389 px", () => {
    const retire = alle.filter((r) => /\.mx-einr-zus/.test(r.sel) && r.prop === "display" && r.wert === "none");
    expect(retire.some((r) => parMax(r.media) >= 389), retire.map((r) => r.media).join(" ; ")).toBe(true);
  });
  it("le mot court « Antrag » reste écrit (09.11) : aucune règle ne cache .mx-einr-kurz dans l'en-tête sous 600 px", () => {
    const kurzWeg = alle.filter((r) => /\.mx-top \.mx-einr \.mx-einr-kurz/.test(r.sel) && r.prop === "display" && r.wert === "none" && parMax(r.media) < 600);
    expect(kurzWeg).toEqual([]);
  });
  it("la feuille fabriquée et son générateur disent la même règle", () => {
    const gen = fs.readFileSync(path.join(process.cwd(), "scripts/maquette/palette-zu-modul.cjs"), "utf8");
    expect(gen).toContain("@media (max-width:389px){.maapp .mx-top .mx-einr .mx-einr-zus{display:none}}");
  });
});
