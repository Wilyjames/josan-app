// ============================================================
//  HOTFIX LN-PAPIER · PHASE 3 — DÉFAUT DU DIALOGUE OUVERT DEPUIS UNE BOX
//  (14.11.2026, M4 …f29y). Le Wortlaut « régler pour chaque dépôt le
//  Leistungszeitraum (jours, semaines ou mois) » ne fixe pas le défaut :
//  depuis une box de l'écran 07, la période proposée est LA BOX (1er → dernier
//  jour au plan), plus toute la vie de la Baustelle. Le LN-Manager élargit.
//   ① une box de semaine (Date, comme ln/management.js:749) → sa semaine ;
//   ② chaînes ISO acceptées, bornes rangées ; box sans jours → null ;
//   ③ l'écran 07 lit d'abord la box (repli : les jours de la Baustelle) ;
//   ④ le rendu (rendu-lnp3.mjs) attend le toast du dépôt, plus 5 s fixes.
//  Rouge sans le patch : `lnPapierBoxZeitraum` n'existe pas.
//  Données : un monde fictif (« Baustelle Testdorf »). Aucun nom réel.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as P3 from "../../lib/lnPapierMehrfach.js";

const lies = (p) => fs.readFileSync(path.resolve(__dirname, p), "utf8");

describe("défaut du dialogue = la box ouverte", () => {
  it("① box de semaine (Date) → sa semaine, pas les 25 semaines de la Baustelle", () => {
    expect(typeof P3.lnPapierBoxZeitraum).toBe("function");
    const box = { title: "Baustelle Testdorf", von: new Date(2026, 10, 9), bis: new Date(2026, 10, 13) };
    expect(P3.lnPapierBoxZeitraum(box)).toEqual({ von: "2026-11-09", bis: "2026-11-13" });
  });
  it("② ISO accepté, bornes rangées ; box sans jours ou absente → null", () => {
    expect(P3.lnPapierBoxZeitraum({ von: "2026-11-15", bis: "2026-11-09" })).toEqual({ von: "2026-11-09", bis: "2026-11-15" });
    expect(P3.lnPapierBoxZeitraum({ title: "Baustelle Testdorf" })).toBeNull();
    expect(P3.lnPapierBoxZeitraum({ von: new Date("x"), bis: new Date("x") })).toBeNull();
    expect(P3.lnPapierBoxZeitraum(null)).toBeNull();
  });
  it("③ écran 07 : lnUploadStart lit la box d'abord, la vie de la Baustelle seulement en repli", () => {
    const src = lies("../../modules/ln/components/LnManagementView.jsx");
    const zeile = src.split("\n").find((l) => l.includes("const lnUploadStart = (box) =>"));
    expect(zeile).toBeTruthy();
    expect(zeile).toMatch(/const std = lnPapierBoxZeitraum\(box\) \|\| lnPapierStandardZeitraum\(/);
  });
  it("④ rendu : le pas « hochladen » attend le toast du dépôt avant de compter les ✓", () => {
    const src = lies("./sicht/rendu-lnp3.mjs");
    expect(src).toMatch(/r\.toastWarten\s*=/);
    expect(src).toMatch(/Papier-LN hinzugefügt|LN_OK_RE/);
  });
  it("⑤ rendu : chaque rôle dépose un fichier de CONTENU différent (nav37b …fkyq : sinon doublon refusé, à bon droit)", () => {
    const src = lies("./sicht/rendu-lnp3.mjs");
    expect(src).toMatch(/buffer: pdfFuer\(s\.drole\)/);
    expect(src).not.toMatch(/buffer: PDF \}/);
    expect(src).toMatch(/const pdfFuer = \(rolle\) =>[^\n]*\$\{rolle\}/);
  });
  it("⑥ rendu : les ✓ se comptent dans la CARTE de la box visée, sans repli sur tout l'écran (nav37b …btxc : +7/+15)", () => {
    const src = lies("./sicht/rendu-lnp3.mjs");
    const h = src.slice(src.indexOf("const haken = "), src.indexOf("const zielMarkieren = "));
    expect(h).toMatch(/data-lnp3-karte/);
    expect(h).not.toMatch(/k \|\| document\.querySelector/);
    expect(h).toMatch(/const wo = k0;/);
  });
});
