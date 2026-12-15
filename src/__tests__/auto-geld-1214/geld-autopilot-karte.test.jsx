// AUTO-GELD (14.12.2026) — la carte « Geld-Autopilot » : AUS = rien de monté, rien de lu ; AN = des nombres, textes allemands, « Std. ».
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import GeldAutopilotKarte, { GeldAutopilotAnsicht } from "../../modules/kraftstoff/components/GeldAutopilotKarte.jsx";
import { geldAutopilotKarte, geldAutopilotAn, geldAutopilotDarf } from "../../modules/kraftstoff/geldAutopilot1214.js";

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
    expect(geldAutopilotKarte({ an: true, allein: true, frist_stunden: 72, heute_automatisch: 3, wartet_auf_dich: 1, demnaechst: 2 })).toEqual({
      allein: true, nieAutomatisch: false, erledigt: 3, wartet: 1, demnaechst: 2, liste: [],
      satz: "Tankbelege gehen nach Ankündigung in 3 Tagen automatisch an Lexoffice, wenn niemand Einspruch erhebt.",
    });
    expect(geldAutopilotKarte({ an: true, heute_automatisch: -4, wartet_auf_dich: "x" })).toMatchObject({ erledigt: 0, wartet: 0 });
  });

  it("AN : « Heute automatisch erledigt » et « Wartet auf dich »", async () => {
    const k = geldAutopilotKarte({ an: true, allein: true, frist_stunden: 72, heute_automatisch: 7, wartet_auf_dich: 0, demnaechst: 2 });
    const html = renderToStaticMarkup(<GeldAutopilotAnsicht k={k} />);
    expect(html).toContain("Heute automatisch erledigt");
    expect(html).toContain('<span class="geld-auto-wert">7</span>');
    expect(html).toContain("Wartet auf dich");
    expect(html).toContain("in 3 Tagen");
    expect(html).toContain('data-geld-auto="1214"');
    expect(renderToStaticMarkup(<GeldAutopilotAnsicht k={null} />)).toBe("");
  });

  it("AN : la liste « Läuft bald automatisch » — chaque Beleg avec son heure de Freigabe (Berlin) et le bouton d'Einspruch", () => {
    const k = geldAutopilotKarte({ an: true, allein: true, frist_stunden: 72, heute_automatisch: 0, wartet_auf_dich: 1, demnaechst: 1, liste: [
      { beleg_id: "b1", teil_id: null, voucher_nummer: "TB-1a2b3c", beleg_datum: "2026-12-10", freigabe_um: "2026-12-17T09:30:00+00:00", einspruch: false },
      { beleg_id: "b2", teil_id: "t1", voucher_nummer: "TB-4d5e6f", beleg_datum: "2026-12-11", freigabe_um: null, einspruch: true },
      { beleg_id: "", einspruch: false }] });
    expect(k.liste.map((z) => [z.belegId, z.teilId, z.einspruch])).toEqual([["b1", null, false], ["b2", "t1", true]]);
    const html = renderToStaticMarkup(<GeldAutopilotAnsicht k={k} onEinspruch={() => {}} />);
    expect(html).toContain("TB-1a2b3c · 10.12.2026");
    expect(html).toContain("Automatische Freigabe: 17.12.2026, 10:30");
    expect(html).toContain("Einspruch erhoben — Freigabe von Hand");
    expect(html).toContain(">Einspruch</button>");
    expect(html).toContain(">Einspruch aufheben</button>");
    expect(html).not.toMatch(/€|\d+,\d\d €/);
    expect(renderToStaticMarkup(<GeldAutopilotAnsicht k={k} />)).not.toContain("<button");
  });

  it("niveau geld < 4 (allein faux) : la carte dit « wartet auf deine Freigabe », aucune heure, aucun bouton d'Einspruch", () => {
    const k = geldAutopilotKarte({ an: true, allein: false, frist_stunden: 72, heute_automatisch: 0, wartet_auf_dich: 0, demnaechst: 1,
      liste: [{ beleg_id: "b1", voucher_nummer: "TB-1a2b3c", beleg_datum: "2026-12-10", freigabe_um: null, einspruch: false }] });
    expect(k.allein).toBe(false);
    expect(k.satz).toBe("Tankbelege warten auf deine Freigabe an Lexoffice — automatisch erst ab Selbstständigkeit 4.");
    const html = renderToStaticMarkup(<GeldAutopilotAnsicht k={k} onEinspruch={() => {}} />);
    expect(html).toContain("Wartet auf deine Freigabe");
    expect(html).not.toContain("<button");
  });

  it("geldAutopilotDarf : clés AUS → faux, quel que soit le lecteur ; lecteur absent → faux", () => {
    expect(geldAutopilotDarf(4, { autopilotDarf: () => true })).toBe(false);
    expect(geldAutopilotDarf(4, undefined)).toBe(false);
    expect(geldAutopilotDarf(4)).toBe(false);
  });

  it("règles d'écran : pas de px sauf 1px, pas de #000, pas de <select>, d'input date ou time", () => {
    const css = fs.readFileSync(path.join(process.cwd(), "src/modules/kraftstoff/geld-autopilot-1214.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css.match(/\b(?!1px)\d+(\.\d+)?px\b/g)).toBeNull();
    expect(css).not.toMatch(/#000\b/);
    const jsx = fs.readFileSync(path.join(process.cwd(), "src/modules/kraftstoff/components/GeldAutopilotKarte.jsx"), "utf8");
    expect(jsx).not.toMatch(/<select|type="date"|type="time"/);
  });
});
