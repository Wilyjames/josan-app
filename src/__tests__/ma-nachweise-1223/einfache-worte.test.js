// MA-2 · 23.12.2026 — MA-RECETTE D6 und D8 : keine Bürowörter vor dem Mitarbeiter, und jedes Wetter ist erreichbar.
import { it, expect } from "vitest"; import fs from "node:fs";
import { mappeKopf } from "../../lib/kompass.js";
import { materialNichtErhaltenQuelle } from "../../modules/material/nichterhalten.js";
const lies = (f) => fs.readFileSync(f, "utf8");
const kopf = (eigentum) => mappeKopf({ jetzt: "2026-12-23T08:00:00.000Z", nichtErhaltenGemeldet: materialNichtErhaltenQuelle(
  [{ id: "ne-1", schluessel: "k1", ts: "2026-12-23T07:00:00.000Z", artikel: "Warnleuchte (Übung)", artikelId: "a1", baustelle: "Musterstadt Gbf", datum: "2026-12-23", person: "Enno Sandmark", gemeldetVon: "Enno Sandmark", eigentum, firma: "" }], [], { now: new Date("2026-12-23T08:00:00.000Z") }) },
  { schicht: { baustelle: "Musterstadt Gbf", tag: "2026-12-23" }, person: "Enno Sandmark" });
it("gemeldetes Material : der Mitarbeiter liest, dass es gemeldet ist, nicht die Frage des Büros nach dem Eigentum", () => {
  for (const eg of [null, "unbekannt"]) { const k = kopf(eg); const p = k.punkte.find((x) => x.regel === "material_nicht_bereit");
    expect(p && p.text).toBe("Material nicht erhalten"); expect(p.ursache).not.toMatch(/Zusatz|Zelle|Eigentum|hinterlegt/); } });
it("Kamera : der rohe Fehlername bleibt dem Büro ; der Mitarbeiter liest nur den Satz", () => {
  const scan = lies("src/modules/material/components/MaterialScan.jsx");
  expect(scan).toMatch(/kameraFehler\.code && !einfach \?/);
  for (const f of ["src/modules/maB3/MaterialMa.jsx", "src/modules/material/components/MaterialMaBereich.jsx"]) expect(lies(f)).toMatch(/<MaterialScan einfach /); });
it("Bautagebuch : die sechs Wetter brechen um, « Sturm » fällt bei 360 nicht aus dem Bild", () => {
  // CSS-TELEFON (réunion h97a) : la même règle dans la feuille, classe `mtz`
  expect(lies("src/modules/bautagebuch/components/BautagebuchEintrag.jsx")).toMatch(/className="mx-seg mtz" role="radiogroup" aria-label=\{tt\("Wetter"\)\}/);
  expect(lies("src/styles/ma-app.js")).toMatch(/\.maapp \.mx-seg\.mtz\{display:flex;flex-wrap:wrap;/); });
it("Bautagebuch : das gewählte Wetter ist lesbar (die Linkfarbe Gold stand auf Nachtblau)", () => {
  expect(lies("src/modules/bautagebuch/components/BautagebuchEintrag.jsx").match(/<button[^>]*data-wetter/)[0]).not.toMatch(/mx-lnk/); });
