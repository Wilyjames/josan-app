// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE L'ÉCRAN
//
//  ① l'écran se charge et se peint sans plan déposé, avec la liste des plans
//     que le Wochenplan cite sans Projektierung ;
//  ② chaque alerte que le calcul peut rendre a sa phrase à l'écran ;
//  ③ chaque mot de l'écran existe dans les cinq langues.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import auto from "../../../i18n.auto.js";
import { emptyBlock } from "../../../lib/woche.js";
import { HINWEIS_TEXT, hinweisBezug, hinweisText } from "../hinweisText.js";

const SCHIRM = await import("../components/ProjektierungBereich.jsx");
const ORDNER = path.resolve(process.cwd(), "src", "modules", "projektierung");
const quellen = () => fs.readdirSync(ORDNER).filter((f) => f.endsWith(".js")).map((f) => fs.readFileSync(path.join(ORDNER, f), "utf8")).join("\n");

describe("① l'écran se peint", () => {
  it("sans plan déposé : le dépôt, et le plan que le Wochenplan cite sans Projektierung", () => {
    const b = emptyBlock();
    b.addr = "Musterstadt Gleismessung";
    b.days[0] = { ...b.days[0], uhrzeit: "08:00-16:00", z: { sipla: "SiPla XX9-26-00001" } };
    const html = renderToStaticMarkup(createElement(SCHIRM.default, { data: { weeks: [{ tag: "09.03-15.03.26", monday: new Date("2026-03-09T00:00:00"), blocks: [b] }] }, oeffneZiel: () => {} }));
    expect(html).toContain("XX9-26-00001");
    expect(html).toContain("Musterstadt Gleismessung");
    expect(html).toContain("2026-03-09");
    expect(html).toContain('data-anker="projektierung-datei"');
    expect(html).not.toContain('data-anker="projektierung-tabelle"');
  });

  it("Wochenplan vide ou absent : l'écran le dit, il ne tombe pas", () => {
    for (const data of [{ weeks: [] }, {}, undefined]) {
      expect(renderToStaticMarkup(createElement(SCHIRM.default, { data }))).toContain('data-anker="projektierung"');
    }
  });
});

describe("② chaque alerte a sa phrase", () => {
  it("tout code écrit dans le module est dans HINWEIS_TEXT", () => {
    const text = quellen();
    const codes = new Set();
    for (const m of text.matchAll(/(?:melden\(|code: |fehler: |hinweise\.push\()"([a-z0-9_]+)"/g)) codes.add(m[1]);
    // Ce que rend une fonction de dossier ou de PDF n'est pas une alerte de plan.
    const KEINE_HINWEISE = new Set(["akteur_fehlt", "feld_unbekannt", "gleis_unbekannt", "wert_ungueltig", "hinweis_unbekannt", "sperrend_nicht_quittierbar",
      "noch_offen", "falscher_zustand", "planer_darf_nicht_pruefen", "grund_fehlt", "ergebnis_unbekannt", "nicht_geprueft", "abstand_fehlt", "laenge_fehlt",
      "keine_schicht_im_wochenplan", "schicht_ausserhalb_geltung",
      // refus d'un réglage au dossier ; code interne du lecteur de tableaux, que regeln.js traduit avant l'écran
      "wert_ausserhalb_regel", "geschwindigkeit_ueber_tabelle"]);
    const ohne = [...codes].filter((c) => !KEINE_HINWEISE.has(c) && !HINWEIS_TEXT[c]);
    expect(ohne).toEqual([]);
    expect(codes.size).toBeGreaterThan(20);
  });

  it("un code inconnu a une phrase de repli ; la cible s'affiche à côté", () => {
    expect(hinweisText("gibt_es_nicht")).toBe("Hinweis ohne Beschreibung");
    expect(hinweisBezug({ code: "km_fehlt", gleis: "ngl1" })).toBe("ngl1");
    expect(hinweisBezug({ code: "arbeitsort_ausserhalb", km: 13.2 })).toBe("km 13,2");
    expect(hinweisBezug({ code: "warngeber_laenge_fehlt" })).toBe("");
  });
});

describe("③ cinq langues", () => {
  it("chaque phrase d'alerte et chaque mot passé à tt() par variable", () => {
    const jsx = fs.readFileSync(path.join(ORDNER, "components", "ProjektierungBereich.jsx"), "utf8");
    const worte = new Set(Object.values(HINWEIS_TEXT));
    for (const m of jsx.matchAll(/\["[a-zA-Z]+", "([^"]+)"\]/g)) worte.add(m[1]);
    for (const m of jsx.matchAll(/\]: "([^"]+)"/g)) if (!m[1].startsWith("kf-")) worte.add(m[1]);
    for (const m of jsx.matchAll(/(?:titel|sub)="([^"]+)"/g)) worte.add(m[1]);
    for (const sprache of ["fr", "en", "tr", "pl", "ro"]) {
      expect([...worte].filter((w) => !auto[sprache][w]), sprache).toEqual([]);
    }
  });
});
