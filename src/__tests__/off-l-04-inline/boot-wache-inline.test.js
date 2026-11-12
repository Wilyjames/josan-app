// ============================================================
//  PR-off-l-04 · 12.11.2026 (M2.t-urgent) — la garde des 12 s part DANS la page bâtie.
//  Le banc RECALCULE lui-même (node:crypto, sans l'aide du plugin) l'empreinte
//  sha256 de public/boot-wache.js et exige qu'elle soit dans le script-src de
//  public/_headers : rouge si quelqu'un change le script sans changer l'empreinte.
//  Puis : le plugin est branché sur le build, la page bâtie ne cite plus aucun
//  script local non haché hors de KERN (même règle que le banc rouge off-l-04),
//  KERN reste sans .js (R24⑧), et le plugin refuse une empreinte absente.
//  Aucun réseau, aucun navigateur.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { BALISE, bootWacheHtml, bootWacheInline, inlineHtml, scriptSrcAus } from "../../../scripts/lib/boot-wache-inline.mjs";

const RACINE = path.resolve(import.meta.dirname, "../../..");
const lies = (p) => fs.readFileSync(path.join(RACINE, p), "utf8");
const code = lies("public/boot-wache.js");
const headers = lies("public/_headers");
const html = lies("index.html");
const sw = lies("public/sw.js");
const kern = JSON.parse((/const KERN = (\[[^\]]*\]);/.exec(sw) || [])[1] || "[]");
const recalcul = `'sha256-${crypto.createHash("sha256").update(code, "utf8").digest("base64")}'`;
const csp = (/Content-Security-Policy:[^\n]*?script-src ([^;\n]*)/.exec(headers) || [])[1] || "";

describe("PR-off-l-04 · boot-wache inline au build, empreinte CSP tenue", () => {
  it("① l'empreinte RECALCULÉE de public/boot-wache.js est dans le script-src de public/_headers", () => {
    expect(csp.split(/\s+/), `ajouter ${recalcul} au script-src de public/_headers`).toContain(recalcul);
  });

  it("② le plugin est branché sur le build (vite.config.js) et seulement sur le build", () => {
    expect(lies("vite.config.js")).toMatch(/bootWacheInline\(\)/);
    const p = bootWacheInline();
    expect(p.apply).toBe("build");
    expect(p.transformIndexHtml.order).toBe("post");
  });

  it("③ la page bâtie porte le script inline, à l'octet près, et ne cite plus /boot-wache.js", () => {
    const gebaut = bootWacheInline().transformIndexHtml.handler(html);
    expect(gebaut).not.toContain('src="/boot-wache.js"');
    const inline = [...gebaut.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    expect(inline).toEqual([code]);
    expect(gebaut).toContain('<script type="module" src="/src/main.jsx"></script>');
  });

  it("④ règle du banc off-l-04 sur la page BÂTIE : tout script local non haché est dans KERN ; KERN sans .js (R24⑧)", () => {
    const gebaut = bootWacheHtml(html, code, headers);
    const skripte = [...gebaut.matchAll(/<script\b[^>]*\bsrc="(\/[^"]+)"/g)].map((m) => m[1]).filter((u) => !u.startsWith("/src/") && !u.startsWith("/assets/"));
    expect(skripte.filter((u) => !kern.includes(u))).toEqual([]);
    expect(kern.filter((u) => /\.(js|mjs|css)$/.test(u))).toEqual([]);
    expect(kern).toContain("/index.html");
  });

  it("⑤ le plugin ARRÊTE le build si l'empreinte manque ou si la balise n'est pas là une fois", () => {
    const ohne = headers.replace(recalcul, "");
    expect(scriptSrcAus(ohne)).not.toContain(recalcul);
    expect(() => bootWacheHtml(html, code, ohne)).toThrow(/manque dans le script-src/);
    expect(() => bootWacheHtml(html, code + "\n// changé", headers)).toThrow(/manque dans le script-src/);
    expect(() => inlineHtml(html.replace(BALISE, ""), code)).toThrow(/une fois/);
    expect(() => inlineHtml(html + BALISE, code)).toThrow(/une fois/);
    expect(() => inlineHtml(html, "x</script>y")).toThrow(/<\/script/);
    expect(inlineHtml(html, "a$&b$1")).toContain("<script>a$&b$1</script>");
  });

  it("⑥ le dépôt reste tel quel : index.html cite /boot-wache.js (k4-ma-spinner-netz), le fichier source existe", () => {
    expect(html).toContain(BALISE);
    expect(code).toMatch(/FRIST = 12000/);
  });
});
