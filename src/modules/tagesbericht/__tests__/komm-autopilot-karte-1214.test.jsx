// AUTO-KOMM (14.12.2026) — la carte « Kommunikation » (clé AUS : rien ; AN : « Heute automatisch erledigt: n », wartet).
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import { kommKarteSicht } from "../kommAutopilot.js";
import { KommAutopilotKarteAnsicht } from "../components/KommAutopilotKarte.jsx";

describe("kommKarteSicht", () => {
  it("clé AUS ou illisible : null, rien rendu", () => {
    expect(kommKarteSicht({ an: false })).toBeNull();
    expect(kommKarteSicht(null)).toBeNull();
    expect(renderToStaticMarkup(<KommAutopilotKarteAnsicht sicht={null} />)).toBe("");
  });
  it("AN : compte du jour, par sorte, et le seul vrai humain", () => {
    const s = kommKarteSicht({ an: true, automatisch_heute: 7, arten: { vertretung_glocke: 2, weitergabe_angenommen: 5, inconnue: 9 }, wartet: { weitergaben: 1 }, einspruch_stunden: 24 });
    expect(s.erledigt).toBe("Heute automatisch erledigt: 7");
    expect(s.zeilen.map((z) => z.art)).toEqual(["vertretung_glocke", "weitergabe_angenommen"]);
    expect(s.wartet).toEqual(["1 Weitergabe wartet auf dich (sonst nach 24 Std. automatisch übernommen)"]);
    const html = renderToStaticMarkup(<KommAutopilotKarteAnsicht sicht={s} />);
    expect(html).toContain("Heute automatisch erledigt: 7");
    expect(kommKarteSicht({ an: true, automatisch_heute: 0, arten: {}, wartet: { weitergaben: 0 } }).wartet).toEqual([]);
  });
  it("règles d'écran : pas de select natif, pas d'input date/heure, pas de px hors 1px, pas de #000", () => {
    const src = fs.readFileSync("src/modules/tagesbericht/components/KommAutopilotKarte.jsx", "utf8");
    expect(src).not.toMatch(/<select|type="date"|type="time"|#000\b/);
    expect(src.replace(/\b1px\b/g, "")).not.toMatch(/\d+px/);
  });
  it("25.12 : die Karte steht im Leitwerk, « Entscheidungen & Abläufe », gleich nach der Karte des Autopiloten (bis dahin öffnete sie kein Schirm)", () => {
    expect(fs.readFileSync("src/modules/tagesbericht/components/NetzCockpit.jsx", "utf8")).toContain("<AutopilotKarte autopilot={sicht.autopilot} /><KommAutopilotKarte />");
  });
});
