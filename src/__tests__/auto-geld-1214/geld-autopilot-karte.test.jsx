// AUTO-GELD (14.12.2026) — la carte « Geld-Autopilot » : AUS = rien de monté, rien de lu ; AN = des nombres, textes allemands, « Std. ».
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import GeldAutopilotKarte, { GeldAutopilotAnsicht } from "../../modules/kraftstoff/components/GeldAutopilotKarte.jsx";
import { geldAutopilotKarte, geldAutopilotAn } from "../../modules/kraftstoff/geldAutopilot1214.js";

describe("Geld-Autopilot · Karte", () => {
  it("clés AUS (défaut) : geldAutopilotAn faux, rien de monté, rien de lu", () => {
    expect(geldAutopilotAn()).toBe(false);
    const laden = vi.fn(async () => ({ erledigt: 1, wartet: 0, demnaechst: 0, satz: "x" }));
    expect(renderToStaticMarkup(<GeldAutopilotKarte laden={laden} />)).toBe("");
    expect(laden).not.toHaveBeenCalled();
  });

  it("la réponse du serveur → nombres ; AUS du serveur → null", () => {
    expect(geldAutopilotKarte({ an: false })).toBeNull();
    expect(geldAutopilotKarte(null)).toBeNull();
    expect(geldAutopilotKarte({ an: true, einspruch_stunden: 24, heute_automatisch: 3, wartet_auf_dich: 1, demnaechst: 2 })).toEqual({
      erledigt: 3, wartet: 1, demnaechst: 2,
      satz: "Tankbelege gehen 24 Std. nach der Prüfung automatisch an Lexoffice, wenn niemand Einspruch erhebt.",
    });
    expect(geldAutopilotKarte({ an: true, heute_automatisch: -4, wartet_auf_dich: "x" })).toMatchObject({ erledigt: 0, wartet: 0 });
  });

  it("AN : « Heute automatisch erledigt » et « Wartet auf dich »", async () => {
    const k = geldAutopilotKarte({ an: true, einspruch_stunden: 24, heute_automatisch: 7, wartet_auf_dich: 0, demnaechst: 2 });
    const html = renderToStaticMarkup(<GeldAutopilotAnsicht k={k} />);
    expect(html).toContain("Heute automatisch erledigt");
    expect(html).toContain('<span class="geld-auto-wert">7</span>');
    expect(html).toContain("Wartet auf dich");
    expect(html).toContain("24 Std.");
    expect(html).toContain('data-geld-auto="1214"');
    expect(renderToStaticMarkup(<GeldAutopilotAnsicht k={null} />)).toBe("");
  });

  it("règles d'écran : pas de px sauf 1px, pas de #000, pas de <select>, d'input date ou time", () => {
    const css = fs.readFileSync(path.join(process.cwd(), "src/modules/kraftstoff/geld-autopilot-1214.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css.match(/\b(?!1px)\d+(\.\d+)?px\b/g)).toBeNull();
    expect(css).not.toMatch(/#000\b/);
    const jsx = fs.readFileSync(path.join(process.cwd(), "src/modules/kraftstoff/components/GeldAutopilotKarte.jsx"), "utf8");
    expect(jsx).not.toMatch(/<select|type="date"|type="time"/);
  });
});
