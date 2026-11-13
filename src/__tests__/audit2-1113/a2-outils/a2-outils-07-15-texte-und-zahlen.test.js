// AUDIT2-1113 · A2-outils-07, -10, -11, -12, -13, -15 — textes et nombres qui disaient plus que le mesuré.
// Rouges sur ee18, verts après correction. Lecture de source (style handeln-mit-ja.test.js) : ces écrans
// demandent un monde entier pour être rendus, la règle tient en une condition.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
const lies = (p) => fs.readFileSync(new URL("../../../modules/" + p, import.meta.url), "utf8");

describe("A2-outils · textes et nombres", () => {
  it("07 : « alle Nachweise da » exige des pièces LUES", () => {
    const s = lies("smart/components/LageMitarbeiter.jsx");
    const i = s.indexOf("\"Nichts offen : Schichten bestätigt, nichts zu unterschreiben, alle Nachweise da.\"");
    expect(i).toBeGreaterThan(0);
    expect(s.slice(s.lastIndexOf("const tunLeer", i), i)).toMatch(/hMonat\.nachweise\.gelesen/);
  });
  it("10 : le compteur « Abweichung melden » ne montre pas 0 sans lecture", () => {
    expect(lies("audit/components/MaAbweichungMelden.jsx")).toMatch(/data-anker="ma\.abweichung\.zahl">\{gelesen \? meine\.length : /);
  });
  it("11 : « Weitere Schichten » ne retire la prochaine Schicht que si la semaine la compte", () => {
    expect(lies("smart/components/LageMitarbeiter.jsx")).toMatch(/roh\.unbestaetigt && rohInWoche \? 1 : 0/);
  });
  it("12 : « Heute zuerst » sans lecture du matin ne pose pas le total à côté d'une tâche", () => {
    expect(lies("smart/components/Lage.jsx")).toMatch(/\{z\.wort \? <b className="sx-tun-n">\{z\.zahl\}<\/b> : null\}/);
  });
  it("13 : un groupe « Verbunden » d'abord vide se remonte quand il se remplit", () => {
    expect(lies("smart/components/VerbundenPanel.jsx")).toMatch(/const schluessel = \(g, i\) => `[^`]*\$\{!g\.gelesen/);
  });
  it("15 : l'heure « Stand » de la provenance est celle de Berlin", () => {
    expect(lies("smart/components/Herkunft.jsx")).toMatch(/toLocaleString\("de-DE", \{ timeZone: "Europe\/Berlin"/);
  });
});
