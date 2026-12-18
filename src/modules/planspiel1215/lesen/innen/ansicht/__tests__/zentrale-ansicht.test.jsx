// PLANSPIEL-2 · E6 — banc de la vue du quartier « Autopilot / Vernetzung » (ZentraleAnsicht.jsx) : réglé ≠ fait.
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import ZentraleAnsicht, { QUARTIER_AUTOPILOT_SCHALTER } from "../ZentraleAnsicht.jsx";
import { regelUi, regelPaie } from "../../../../__tests__/planspiel-1215-garde/_regeln.js";
import { demoZentrale } from "./_zentrale-demo.js";

const html = (p) => renderToStaticMarkup(h(ZentraleAnsicht, p));
function entfalten(el, out = []) {
  if (Array.isArray(el)) { for (const x of el) entfalten(x, out); return out; }
  if (!el || typeof el !== "object") return out;
  if (typeof el.type === "function") return entfalten(el.type(el.props), out);
  out.push(el);
  entfalten(el.props && el.props.children, out);
  return out;
}

describe("E6 — vue Autopilot / Vernetzung", () => {
  const z = demoZentrale();
  it("clé AUS ; deux bandes séparées : Eingestellt avant Getan, chacune son trait", () => {
    expect(QUARTIER_AUTOPILOT_SCHALTER).toBe("planspiel:quartier_autopilot_1218");
    const s = html({ zentrale: z, onAuswahl: () => {} });
    const e = s.indexOf('data-seite="eingestellt"'), g = s.indexOf('data-seite="getan"');
    expect(e).toBeGreaterThan(0);
    expect(g).toBeGreaterThan(e);
    const eTeil = s.slice(e, g), gTeil = s.slice(g);
    expect(eTeil).toMatch(/1 gestoppt/);
    expect(eTeil).toMatch(/1 teilweise gestoppt/);
    expect(eTeil).not.toMatch(/ausgeführt|Aufträge/);
    expect(gTeil).toMatch(/2 ausgeführt/);
    expect(gTeil).toMatch(/1 Fehler/);
    expect(gTeil).toMatch(/7 heute angelegt/);
    expect(gTeil).not.toMatch(/gestoppt|Schutz-Regler/);
    expect(s).toContain("KW 51 · 2026");
  });
  it("onAuswahl ouvre l'intérieur ; Zurück revient", () => {
    const onAuswahl = vi.fn();
    const knoepfe = entfalten(ZentraleAnsicht({ zentrale: z, onAuswahl })).filter((e) => e.type === "button" && /pi-kachel/.test(e.props.className || ""));
    expect(knoepfe).toHaveLength(2);
    knoepfe[1].props.onClick();
    expect(onAuswahl).toHaveBeenCalledWith("quartier:getan");
    const s = html({ zentrale: z, auswahl: "quartier:eingestellt", onAuswahl });
    expect(s).toContain("Lohn: manuell");
    expect(s).toContain("Schutz-Regler");
    expect(s).toContain("Stufe 4 · Allein mit Einspruch");
    const t = html({ zentrale: z, auswahl: "quartier:getan", onAuswahl });
    expect(t).toContain("Schritt einer Abwesenheit");
    expect(t).toContain("nicht belegt");
    const innen = entfalten(ZentraleAnsicht({ zentrale: z, auswahl: "quartier:getan", onAuswahl }));
    onAuswahl.mockClear();
    innen.find((e) => e.type === "button" && e.props.className === "pi-knopf").props.onClick();
    expect(onAuswahl).toHaveBeenCalledWith(null);
  });
  it("anker et filter passent à l'intérieur (élément ap.geld → bereich:geld mis en avant)", () => {
    const mit = html({ zentrale: z, auswahl: "quartier:eingestellt", onAuswahl: () => {}, filter: { element: "ap.geld" }, anker: "objekte" });
    const ohne = html({ zentrale: z, auswahl: "quartier:eingestellt", onAuswahl: () => {} });
    expect(mit).not.toBe(ohne);
    expect(mit).toContain("Geld");
  });
  it("hors Leitung : « nicht freigegeben », aucun compte", () => {
    const s = html({ zentrale: demoZentrale({}, { profil: "einsatzleiter" }), onAuswahl: () => {} });
    expect((s.match(/nicht freigegeben/g) || []).length).toBe(2);
    expect(s).not.toMatch(/\d+ (gestoppt|teilweise gestoppt|ausgeführt|heute angelegt|Fehler)/);
  });
  it("aucun nom, montant ni motif ; 0 avertissement React ; garde écran", () => {
    const fehler = vi.spyOn(console, "error").mockImplementation(() => {});
    const alles = [html({ zentrale: z }), ...z.quartiere.map((x) => html({ zentrale: z, auswahl: x.id }))].join("");
    expect(fehler).not.toHaveBeenCalled();
    fehler.mockRestore();
    expect(alles).not.toMatch(/Anna|Muster|123|krank|AU anmahnen|automatisch|lohnsatz|gehalt/i);
    const d = "src/modules/planspiel1215/lesen/innen/ansicht/ZentraleAnsicht.jsx", src = fs.readFileSync(d, "utf8");
    expect(regelUi(d, src)).toEqual([]);
    expect(regelPaie(d, src)).toEqual([]);
    expect(src).not.toMatch(/from\s+["'](react|react-dom|@supabase)/);
  });
});
