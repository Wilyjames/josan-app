// ============================================================
//  COCKPIT-TEST K10.14s — „Korrektur anfordern“ braucht einen GENANNTEN Grund.
//  Auftrag #20 6524717732. Am Schirm gemessen (Staging, p-rolle-lnb, LN-Postfach):
//  der Knopf schickte ohne Rückfrage den erfundenen Grund „Der Manager hat einen
//  Mangel festgestellt.“. Beschreibung Kapitel 10: „Fehlende oder unpassende
//  Unterlagen werden begründet zurückgegeben.“
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const QUELLE = () => readFileSync(join(process.cwd(), "src/modules/ln/components/LnPostfach.jsx"), "utf8");

describe("K10.14s · das Postfach erfindet keinen Grund", () => {
  it("der Knopf „Korrektur anfordern“ schickt nicht sofort; kein erfundener Standardgrund", () => {
    const s = QUELLE();
    const i = s.indexOf('data-anker="ln-postfach.korrektur"');
    expect(i).toBeGreaterThan(0);
    const knopf = s.slice(i, s.indexOf("</button>", i));
    expect(knopf, "der Knopf ruft die Tür direkt").not.toMatch(/korrekturAnfordern\(/);
    expect(s).not.toMatch(/Der Manager hat einen Mangel festgestellt/);
  });
});

describe("K10.14s · der Grund wird gewählt", () => {
  it("ohne Grund, mit unbekanntem Grund oder „Sonstiges“ ohne Notiz: nichts zu senden", async () => {
    const { korrekturGrundText } = await import("../../modules/ln/korrekturGrund.js");
    expect(korrekturGrundText("", "")).toBeNull();
    expect(korrekturGrundText("erfunden", "x")).toBeNull();
    expect(korrekturGrundText("sonstiges", "  ")).toBeNull();
    expect(korrekturGrundText("unterschrift_fehlt", "")).toBe("Unterschrift fehlt");
    expect(korrekturGrundText("falsches_datum", "TEST-COCKPIT 28. statt 29.")).toBe("Falsches Datum — TEST-COCKPIT 28. statt 29.");
  });
  it("das Feld bietet die Gründe-Liste der Maison an und sperrt das Senden ohne Grund", async () => {
    const { default: Feld } = await import("../../modules/ln/components/KorrekturGrundFeld.jsx");
    const html = renderToStaticMarkup(createElement(Feld, { vorschlag: "Es fehlt die Unterschrift: auftraggeber" }));
    expect(html).toContain('data-anker="ln-postfach.korrektur-grund"');
    expect(html).toContain("Es fehlt die Unterschrift: auftraggeber");
    expect(html).toMatch(/data-anker="ln-postfach.korrektur-senden"[^>]*disabled|disabled[^>]*data-anker="ln-postfach.korrektur-senden"/);
  });
});
