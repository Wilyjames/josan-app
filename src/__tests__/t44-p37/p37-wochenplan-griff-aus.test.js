// ============================================================
//  T44 · P3 P37 — la poignée `.wm-resize` du Wochenplan passe derrière une clé.
//  ÉTEINT (carte sans la clé) = l'écran d'aujourd'hui, poignée rendue.
//  « an » = la poignée n'est plus rendue, et rien d'autre ne bouge.
//  Banc ROUGE sur la base 8b2c35a640 (la condition n'y porte aucune garde).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { wmOhneGriff, wmGriffSetzen, WM_OHNE_GRIFF } from "../../modules/einsatzsteuerung/wmGriffSchalter.js";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const RENDU = APP.slice(APP.indexOf("{openBi!=null&&"), APP.indexOf('<span className="wm-resize-grip"/>'));

afterEach(() => wmGriffSetzen(null));

describe("P37 · la poignée du Wochenplan derrière sa clé", () => {
  it("la clé est nommée et vit dans le domaine du plan", () => {
    expect(WM_OHNE_GRIFF).toBe("plan:wochenplan_ohne_griff");
  });

  it("ÉTEINT par défaut : sans carte lisible, la poignée reste", () => {
    expect(wmOhneGriff()).toBe(false);
  });

  it("forcée « an » : la poignée doit disparaître ; forcée AUS : elle revient", () => {
    wmGriffSetzen(true);
    expect(wmOhneGriff()).toBe(true);
    wmGriffSetzen(false);
    expect(wmOhneGriff()).toBe(false);
  });

  it("le rendu de la poignée est gardé par la clé (et par elle seule)", () => {
    expect(RENDU, "la branche de rendu de .wm-resize").toContain("wm-resize no-print");
    expect(RENDU).toContain("!wmOhneGriff()");
    expect(RENDU).toContain("openBi!=null");
  });

  it("AUS ne retire rien d'autre : le clavier, la souris et le doigt restent câblés", () => {
    expect(RENDU).toContain("onKeyDown={resizeTaste}");
    expect(RENDU).toContain("onMouseDown={startResize}");
    expect(RENDU).toContain("onTouchStart={startResize}");
    expect(RENDU).toContain('role="separator"');
  });
});
