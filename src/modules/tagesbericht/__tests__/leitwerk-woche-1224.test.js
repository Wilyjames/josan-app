// 24.12.2026 — « Leitwerk », Übersicht : la page demande elle-même la semaine ; elle n'attend plus qu'on ouvre le Wochenplan.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { WocheLesen } from "../ruhigeSignale1223.jsx";

describe("Leitwerk : die Übersicht liest die Woche selbst", () => {
  afterEach(() => _readFromFuerBank({}));
  it("zeichnet nichts, mit und ohne Schlüssel", () => {
    expect(renderToStaticMarkup(h(WocheLesen))).toBe("");
    _readFromFuerBank({ "concept:v2_echte_daten_1217": "an", "fix:v2_wochenplan_selbst_1221": "an" });
    expect(renderToStaticMarkup(h(WocheLesen))).toBe("");
  });
  it("steht vor den Blöcken, die den Wochenplan brauchen", () => {
    const s = fs.readFileSync(new URL("../components/TagesberichteTeam.jsx", import.meta.url), "utf8");
    expect(s).toContain("<WocheLesen /><V2Modi />");
  });
});
