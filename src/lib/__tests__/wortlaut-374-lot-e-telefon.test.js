// ============================================================
//  07.10.2026 · Wortlaut 374, lot E — « la vue du wochenplan dans la version
//  mobile doit egalement etre optimisé ». Mesuré au navigateur à 375 px :
//  barre des jours (compte et point bordeaux), ouverture sur aujourd'hui,
//  étiquette de 120 px coupée à la syllabe, Kasten en tiroir à 72 % de la
//  hauteur. Ce banc garde ce qui a été mesuré ; il ne remplace pas la mesure.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const APP = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
const CSS = readFileSync(path.join(process.cwd(), "src", "styles.js"), "utf8");

describe("lot E · le Wochenplan au téléphone", () => {
  it("la barre des jours existe, compte les Schichten et marque l'incomplet", () => {
    expect(APP).toContain('className="wm-tage-leiste no-print"');
    expect(APP).toContain('data-anker="wochenplan.tage"');
    expect(APP).toContain('<span className="wm-tag-rot" aria-hidden="true"/>');
    expect(CSS).toContain(".wm-tage-leiste{display:none}");
    expect(CSS).toMatch(/\.wm-tage-leiste\{display:flex;gap:4px;position:sticky;top:var\(--wm-kopf-oben,0px\)/);
  });

  it("la grille s'ouvre sur aujourd'hui, et ses crochets vivent avant le retour anticipé", () => {
    const a = APP.indexOf("function WochenboardGrid(");
    const kopf = APP.slice(a, APP.indexOf("if(!week)return null;", a));
    expect(kopf).toContain("const rahmenRef=useRef(null);");
    expect(kopf).toContain("if(window.innerWidth<=620){const d=tagFuer(week);if(d>0)zuTag(d);}");
    expect(APP).toContain('<div key={"k"+d} data-tag={d} className={"wm-dh wm-kopf"+tagKlasse(d,dt)}>');
  });

  it("le plan reste horizontal (clause 348) et le Kasten s'ouvre en tiroir", () => {
    expect(CSS).toContain(".wm-grid.wm-zeilen{grid-template-columns:120px repeat(7,270px)}");
    expect(CSS).toContain(".k2-detail{position:fixed;left:0;right:0;bottom:0;margin:0;max-width:none;max-height:72vh;");
    expect(CSS).toContain(".wm-zl-name{hyphens:auto;overflow-wrap:normal;word-break:normal}");
  });

  it("l'étiquette « Neue Baustelle » est opaque : les cases ne glissent pas dessous", () => {
    expect(CSS).toContain(".wm-zl-neu{cursor:default;border-style:dashed;background:${C.paper};");
  });
});
