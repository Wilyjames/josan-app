import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { politiqueWeb, poserCsp, scriptsSansEmpreinte } from "../../../scripts/pose/csp-app-1224.mjs";

const politique = politiqueWeb(readFileSync("public/_headers", "utf8"));

describe("CSP de l'app du téléphone", () => {
  it("reprend la politique du web, sans frame-ancestors", () => {
    expect(politique).toContain("script-src 'self' 'wasm-unsafe-eval' 'sha256-");
    expect(politique).toContain("object-src 'none'");
    expect(politique).not.toContain("frame-ancestors");
  });

  it("les scripts en ligne d'index.html ont leur empreinte", () => {
    expect(scriptsSansEmpreinte(readFileSync("index.html", "utf8"), politique)).toEqual([]);
  });

  it("pose la balise une seule fois, juste après le charset", () => {
    const une = poserCsp('<head>\n<meta charset="UTF-8">\n</head>', politique);
    expect(une).toContain('<meta charset="UTF-8">\n  <meta http-equiv="Content-Security-Policy"');
    expect(poserCsp(une, politique)).toBe(une);
  });

  it("le crochet Capacitor la lance avant la copie", () => {
    expect(JSON.parse(readFileSync("package.json", "utf8")).scripts["capacitor:copy:before"]).toBe("node scripts/pose/csp-app-1224.mjs");
  });
});
