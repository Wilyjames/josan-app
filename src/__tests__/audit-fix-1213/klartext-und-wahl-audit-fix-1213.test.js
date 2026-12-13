// ============================================================
//  Z1 AUDIT-FIX 13.12.2026 (audit C MOYEN) — plus de message brut à l'écran
//  (NotificationCenter, PapierkorbAnsicht, PushOptIn → fehlerKlartext) ; le
//  menu de fonction du Wochenplan (App.jsx, k2-funktion) est une JosanWahl,
//  sans ligne ajoutée à App.jsx.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import React from "react";
import { optionenVon } from "../../modules/gemeinsam/josanWahlOptionen.js";

const lies = (p) => fs.readFileSync(p, "utf8");

describe("Z1 audit-fix 13.12 — fehlerKlartext et JosanWahl", () => {
  it("NotificationCenter, PapierkorbAnsicht, PushOptIn : aucun toast de e.message brut", () => {
    for (const p of ["src/modules/notifications/components/NotificationCenter.jsx", "src/modules/papierkorb/components/PapierkorbAnsicht.jsx", "src/modules/notifications/components/PushOptIn.jsx"]) {
      const s = lies(p);
      expect(s, p).toMatch(/import \{ fehlerKlartext \}/);
      expect(s, p).not.toMatch(/toast\(e\.message, "err"\)/);
      expect(s, p).not.toMatch(/toast\(String\(\(?(e|err) && (e|err)\.message\)? \|\| (e|err)\)?\)?, "err"\)/);
    }
  });
  it("App.jsx : k2-funktion est une JosanWahl, plus de <select> ni d'<optgroup> dans ce menu", () => {
    const APP = lies("src/legacy/App.jsx");
    const i = APP.indexOf('data-anker="k2-funktion"');
    const debut = APP.lastIndexOf("<JosanWahl", i);
    expect(i - debut).toBeLessThan(80);
    const balise = APP.slice(debut, APP.indexOf("</JosanWahl>", debut));
    expect(balise).not.toMatch(/<select|<optgroup/);
    expect(balise).toContain('onChange={e=>setP(bi,pi,d,"funktion",e.target.value)}');
  });
  it("la ligne d'en-tête des Doppelfunktionen est désactivée, les paires restent choisissables (Fragment lu)", () => {
    const kinder = [React.createElement("option", { key: "a", value: "" }, "— Funktion —"),
      React.createElement(React.Fragment, { key: "f" }, React.createElement("option", { key: "h", value: "__doppelfunktionen", disabled: true }, "— Doppelfunktionen —"),
        [React.createElement("option", { key: "p", value: "150 SA / 250 BE" }, "SA/BE")])];
    const o = optionenVon(kinder);
    expect(o.map((x) => x.wert)).toEqual(["", "__doppelfunktionen", "150 SA / 250 BE"]);
    expect(o[1].gesperrt).toBe(true); expect(o[2].gesperrt).toBe(false);
  });
});
