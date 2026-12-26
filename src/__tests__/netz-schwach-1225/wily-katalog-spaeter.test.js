// A5 · 26.12.2026 — der Katalog der Fragen (1,6 MB) reist nicht mit Wilys Feld : er kommt durch seine Tür (wissen/fragen/tuer.js), gleich danach. Solange er fehlt, behauptet niemand,
// ein Wort sei unbekannt. Ein einziger direkter Import (fremdWort1225.js, 25.12.) hatte ihn wieder davor gestellt : 10 s bei 400 kbit/s.
import { describe, expect, it } from "vitest"; import fs from "node:fs"; import path from "node:path";
import { fremdesWort } from "../../modules/assistent/voll1224/fremdWort1225.js"; import { fragenTuerLaden, katalogTuer } from "../../lib/assistent/wissen/fragen/tuer.js";

/** Alles, was ein direkter Import nachzieht. */
function huelle(wurzel) {
  const da = new Set(), offen = [wurzel];
  while (offen.length) {
    const f = offen.pop(); if (da.has(f)) continue; da.add(f); if (!/\.jsx?$/.test(f)) continue;
    const t = fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    for (const m of t.matchAll(/(?:^|[;\s}])(?:import|export)\s*(?:[\w*{][^"';]*?from\s*)?["'](\.[^"']+)["']/g)) { const p = path.join(path.dirname(f), m[1].split("?")[0]), z = [p, p + ".js", p + ".jsx", p + "/index.js"].find((x) => fs.existsSync(x) && fs.statSync(x).isFile()); if (z) offen.push(z); }
  }
  return da;
}

describe("der Katalog der Fragen kommt nach dem Feld", () => {
  it("noch unterwegs : kein Wort gilt als unbekannt, und nichts davon bleibt hängen ; da : es wird gesagt", async () => {
    const satz = "Gibt es dort eine Wünschelrute?"; expect(katalogTuer()).toBe(null); expect(fremdesWort(satz)).toBe("");
    await fragenTuerLaden(); expect(katalogTuer().themen.length).toBeGreaterThan(100); expect(fremdesWort(satz)).toBe("Wünschelrute");
  }, 90000);   // er lädt den ganzen Katalog (14 s allein)
  it("AssistentFrage.jsx zieht ihn nicht direkt nach", () => {
    const h = [...huelle("src/modules/assistent/components/AssistentFrage.jsx")]; expect(h.length).toBeGreaterThan(400); expect(h).toContain("src/lib/assistent/wissen/fragen/tuer.js");
    for (const f of ["src/lib/assistent/wissen/fragen/index.js", "src/lib/assistent/wissen/fragen/leser/index.js", "src/lib/assistent/wissen/fragen/katalogListe1224.js"]) expect(h, f).not.toContain(f);
  });
  it("was die Schirme des Büros mitzieht, wartet auf den Katalog", () => {
    const lies = (f) => fs.readFileSync(f, "utf8"), a = lies("src/modules/assistent/components/AssistentFrage.jsx");
    for (const w of ["ladenNachWily(trainiertLaden)", "ladenNachWily(() => zwillingWaermen(kontext))", "ladenNachWily(() => { if (lebt) los(", "ladenNachWily(() => { if (lebt) uhr = setTimeout(() => import(\"../oeffnung1225.js\")"]) expect(a, w).toContain(w);
    expect(lies("src/modules/gedaechtnisEins1224/GelerntHost.jsx")).toContain("useNachWily()"); expect(lies("src/modules/wilyPlattform1224/Inhalt.jsx")).toContain("wilySteht().then(");
  });
});
