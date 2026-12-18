// PLANSPIEL-3 · 18.12.2026 — banc des vues spéciales (LOT 11). InnenAnsicht (PLANSPIEL-2) est remplacée par un témoin
// minimal : le banc ne teste que MES parties (frise, semaine, grille) et ce qu'elles affichent.
import React from "react";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../InnenAnsicht.jsx", () => ({
  default: ({ innen, vorObjekten, objektRender }) => (
    <div data-zeuge="innen">{vorObjekten}{Array.isArray(innen.objekte) && objektRender ? innen.objekte.map((o, i) => <div key={i}>{objektRender(o, {})}</div>) : null}</div>
  ),
}));

const { default: BaustelleAnsicht, BaustelleFrise } = await import("../baustelle.jsx");
const { default: MitarbeiterAnsicht } = await import("../mitarbeiter.jsx");
const { default: WochenplanAnsicht, wochenplanGitter } = await import("../wochenplan.jsx");
const { bank, PIEGES, QUELLEN_MITARBEITER, HEUTE } = await import("./bankdaten.js");
const { lesenInnenMitarbeiter } = await import("../../mitarbeiter.js");
const { SPEZIAL_CSS } = await import("../_spezial.js");

const html = (el) => renderToStaticMarkup(el).replace(/<style>[\s\S]*?<\/style>/g, "");
const B = bank("chefin");
const sichtbar = (h) => h.replace(/<[^>]+>/g, " ");

describe("vues spéciales — règles UI", () => {
  it("pas de <select>, pas de px sauf 1px, focus visible, deux thèmes", () => {
    const dir = path.resolve(__dirname, "..");
    for (const f of ["baustelle.jsx", "mitarbeiter.jsx", "wochenplan.jsx", "_spezial.js"]) {
      const src = fs.readFileSync(path.join(dir, f), "utf8");
      expect(src, f).not.toMatch(/<select/i);
      expect([...src.matchAll(/(\d*\.?\d+)px/g)].map((m) => m[1]).filter((n) => n !== "1"), f).toEqual([]);
      for (const i of [...src.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1])) expect(i, f).toMatch(/^(react|\.\/InnenAnsicht\.jsx|\.\/_spezial\.js|\.\.\/kw\.js)$/);
    }
    expect(SPEZIAL_CSS).toMatch(/:focus-visible/);
    expect(SPEZIAL_CSS).toMatch(/data-thema=dunkel/);
    expect(SPEZIAL_CSS).toMatch(/prefers-color-scheme: dark/);
  });
});

describe("Baustelle", () => {
  it("frise de 7 jours, personnes, matériel, Fahrzeuge, Unterkunft en bandeau (période + belegt)", () => {
    const h = html(<BaustelleAnsicht innen={B.baustelle} />);
    for (const t of ["Mo 14.12.", "So 20.12.", "Anna Muster", "Bert Beispiel", "Schotter 0/32", "Kabelbinder", "F-XY 12", "KS-AB 7", "13.12.–19.12. · belegt", "Kasten 4"]) expect(h, t).toContain(t);
    expect(h).toContain("nicht gemessen");                       // Kabelbinder sans quantité
    expect(h).toMatch(/Bert Beispiel <span class="p3a-zust" data-z="abwesend">abwesend/);
    const v = sichtbar(h);
    for (const p of PIEGES) expect(v, p).not.toContain(p);
  });
  it("KW sans Schicht : « keine Schicht » partout, pas d'erreur", () => {
    const leer = { ...B.baustelle, objekte: { ...B.baustelle.objekte, schichten: [], unterkunft: [] } };
    const h = html(<BaustelleFrise innen={leer} />);
    expect(h.match(/keine Schicht/g)).toHaveLength(7);
    expect(h).toContain("keine in KW 51");
  });
});

describe("Mitarbeiter", () => {
  it("semaine, Baustellen, Anträge sans paie, Unterkunft période seule, Fahrgemeinschaft", () => {
    const h = html(<MitarbeiterAnsicht innen={B.mitarbeiter} />);
    for (const t of ["Anna Muster · KW 51", "BS Nord – Gleis 4", "BS Süd", "abwesend", "Material", "13.12.–19.12. · belegt", "Fahrer", "Mitfahrer"]) expect(h, t).toContain(t);
    expect(h).not.toContain("BS West");                           // KW 52
    const v = sichtbar(h);
    for (const p of PIEGES) expect(v, p).not.toContain(p);
  });
  it("mitarbeiter qui se regarde : « Du », jamais les autres", () => {
    const h = html(<MitarbeiterAnsicht innen={lesenInnenMitarbeiter(QUELLEN_MITARBEITER, { profil: "mitarbeiter", heute: HEUTE, selbst: "m1" })} />);
    expect(h).toContain("Du · KW 51");
    expect(h).not.toContain("Bert Beispiel");
  });
});

describe("Wochenplan", () => {
  it("grille Kästen × jours, couverture, gesperrt sans motif", () => {
    const g = wochenplanGitter(B.wochenplan);
    expect(g.zeilen.length).toBeGreaterThanOrEqual(2);
    const h = html(<WochenplanAnsicht innen={B.wochenplan} />);
    for (const t of ["KW 51 · Abdeckung", "Schichten 4", "Lücke", "besetzt", "storniert", "gesperrt", "Anna Muster"]) expect(h, t).toContain(t);
    const v = sichtbar(h);
    expect(v).not.toContain("Krankheit");
    expect(v).not.toContain("Nachtarbeit geheim");
  });
  it("valeurs absentes : « nicht gemessen », jamais 0", () => {
    const sans = { ...B.wochenplan, objekte: B.wochenplan.objekte.filter((o) => o.art !== "woche") };
    const h = html(<WochenplanAnsicht innen={sans} />);
    expect(h).toContain("Schichten nicht gemessen");
    expect(h).not.toMatch(/Schichten 0/);
  });
});
