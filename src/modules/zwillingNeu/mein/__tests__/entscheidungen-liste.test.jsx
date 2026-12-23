// Z3 · 23.12.2026 — « Entscheidungen » dans « Mein digitaler Zwilling » : la liste neuve, jamais le formulaire « Dossier mit Optionen speichern ».
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { ZNE_CSS } from "../../entscheidung/stil.js";
import Entscheidungen, { Fall } from "../../entscheidung/Entscheidungen.jsx";

const TOR = fs.readFileSync("src/modules/zwillingNeu/mein/MeinZwillingTor.jsx", "utf8");
describe("Entscheidungen dans Mein digitaler Zwilling", () => {
  it("monte la même liste que l'écran « Entscheidungen », avec le droit d'aujourd'hui, sans l'ancien formulaire", () => {
    expect(TOR).toContain('hatRecht("ansicht.entscheidungen", profil) ? <EntscheidungenNeu profil={profil} /> : null'); expect(TOR).not.toMatch(/EntscheidungAnlegen|entscheidungDazu/);
  });
  const e = { id: "x", titel: "Musterstadt Gbf: 1 Schicht ohne Person", bisWort: "bis morgen, 07:00 Uhr", dringend: true, was: "Morgen fährt niemand.", antworten: { kurz: "8 Std. in Gefahr", warum: "Im Plan steht keine Person." }, profilName: "Einsatzleitung", wege: [], raus: [], mittel: [], folgen: [], sucht: true, ziele: [], folge: { text: "Die Schicht fällt aus." } };
  const fall = (auf) => r(h(Fall, { e, auf, onAuf: () => {}, onNehmen: () => null, onZiel: () => {} }));
  it("Ordre du Chef, 19:40 : fermée, une ligne et un bouton court ; ouverte, tout y est (jusqu'à quand, qui décide, sinon)", () => {
    const zu = fall(false), offen = fall(true);
    expect(zu).toContain("1 Schicht ohne Person</span>"); expect(zu).toMatch(/<b>bis morgen, 07:00 Uhr<\/b><span>· Musterstadt Gbf/); expect(offen).toContain("Musterstadt Gbf: 1 Schicht ohne Person"); expect(zu).toContain("Ansehen"); expect(zu).toContain('data-dringend=""'); expect(zu).not.toMatch(/Sonst|Entscheidet/);
    for (const t of ["bis morgen, 07:00 Uhr", "8 Std. in Gefahr", "Entscheidet: Einsatzleitung", "Sonst", "Die Schicht fällt aus."]) expect(offen).toContain(t);
    expect(ZNE_CSS).toContain(".zne-titel>small>b{flex:none");
  });
  it("rien ne s'ouvre seul ; ce qui informe est fermé en bas ; ce qui n'est pas lu se dit sur le bloc fermé", () => {
    const viele = Array.from({ length: 7 }, (_, i) => ({ ...e, id: `x${i}` })), html = r(h(Entscheidungen, { stand: { offen: viele, nichtGelesen: ["Fahrzeuge"] }, gemacht: null })), unten = html.indexOf("<details");
    expect(html).not.toContain('aria-expanded="true"'); expect((html.match(/data-fall=/g) || []).length).toBe(5); expect(html).toContain("Alle zeigen (7)");
    expect(unten).toBeGreaterThan(html.lastIndexOf("data-fall=")); expect(html.slice(0, unten)).not.toContain("nicht gelesen"); expect(/<summary>([^<]*)</.exec(html.slice(unten))[1]).toBe("Entschieden · 2 nicht gelesen");
  });
  it("der Tag steht einmal, ganz, unter dem Titel; ein anderer Tag bleibt im Titel; offen steht der ganze Titel", () => {
    const x = { ...e, tag: "Sa 26.12.", titel: "Übungstal: Schicht am Sa 26.12.2026 abgelehnt, frei bis So 27.12.2026" }, zeile = (auf) => r(h(Fall, { e: x, auf, onAuf: () => {}, onNehmen: () => null, onZiel: () => {} })).replace(/<[^>]+>/g, "");
    expect(zeile(false)).toContain("Schicht abgelehnt, frei bis So 27.12.2026Sa 26.12.· Übungstal"); expect(zeile(true)).toContain(x.titel);
  });
});
