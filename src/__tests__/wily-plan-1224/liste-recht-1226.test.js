// A1 · 26.12.2026 · « Mitarbeiterliste als Excel » : genau die Profile, die den Knopf « Excel exportieren » am Schirm haben. Er steht in den Stammdaten ohne weiteres Recht (StammdatenSchirm.jsx, sprung="export"). Erfundene Namen.
import { it, expect } from "vitest"; import { readFileSync } from "node:fs"; import { SD, wochen, JETZT, kontext } from "./_welt.js"; import { DROLE_LABEL, ansichtenVon } from "../../lib/roles.js"; import { bueroBefehl } from "../../modules/assistent/handelnBuero.js";

import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }));
const karte = (drole) => bueroBefehl("Erstelle die Mitarbeiterliste als Excel", { welt: { data: { weeks: wochen(), stammdaten: SD } }, kontext: { ...kontext(), drole }, jetzt: JETZT });
it("die Karte folgt dem Knopf, Profil für Profil : nicht mehr und nicht weniger", () => {
  const mit = [];
  for (const p of Object.keys(DROLE_LABEL)) { const k = karte(p), knopf = ansichtenVon(p).includes("stamm"); expect(k && k.buero && k.buero.id, p).toBe("mitarbeiter_excel"); expect(k.buero.fremd, p).toBe(!knopf); expect((k.pruefungen || []).filter((x) => x.art !== "buero" && x.stand === "fehlt"), p).toEqual([]); if (knopf) mit.push(p); }
  expect(mit).toEqual(expect.arrayContaining(["master", "chefin", "verwaltung"])); expect(mit).not.toContain("fuhrpark"); expect(mit).not.toContain("lohn");
});
it("der Knopf am Schirm hat keine eigene Bedingung ; bekommt er eine, muss die Karte mit", () => {
  const s = readFileSync("src/modules/stammdaten/StammdatenSchirm.jsx", "utf8"); expect(s).toMatch(/sprung="export">\s*<div className="rowbtns"><button className="btn-dark" onClick=\{onExport\}>/u);
});
