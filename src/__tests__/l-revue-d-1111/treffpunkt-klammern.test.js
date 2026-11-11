// ============================================================
//  A.l-revue-d (11.11.2026) — treffpunkt.js, suite de T10.
//   R1  Un lien dont l'adresse FINIT par une parenthèse qui lui appartient
//       (« …/wiki/Hbf_(Koeln) ») la perdait : le lien ouvrait une page morte.
//   R2  Un lien entre parenthèses SUIVI de texte (« Tor 3 (https://…) links
//       halten ») laissait « Tor 3 ( links halten » — la parenthèse orpheline
//       de T10, au milieu au lieu de la fin.
// ============================================================
import { describe, it, expect } from "vitest";
import { treffpunktTeile, treffpunktRoute } from "../../lib/treffpunkt.js";

describe("R1 · la parenthèse qui appartient à l'adresse reste dans le lien", () => {
  it("« …/Hbf_(Koeln) » garde sa parenthèse", () => {
    const t = treffpunktTeile("Treff: https://de.example.org/wiki/Hbf_(Koeln)");
    expect(t.url).toBe("https://de.example.org/wiki/Hbf_(Koeln)");
    expect(treffpunktRoute("Treff: https://de.example.org/wiki/Hbf_(Koeln)")).toBe("https://de.example.org/wiki/Hbf_(Koeln)");
  });
  it("entre parenthèses, la sienne reste et celle de la phrase tombe", () => {
    const t = treffpunktTeile("Tor (https://de.example.org/wiki/Hbf_(Koeln)).");
    expect(t.url).toBe("https://de.example.org/wiki/Hbf_(Koeln)");
    expect(t.text).toBe("Tor");
  });
});

describe("R2 · un lien entre parenthèses au milieu du texte ne laisse rien d'orphelin", () => {
  it("« Tor 3 (https://…) links halten » → « Tor 3 links halten »", () => {
    const t = treffpunktTeile("Tor 3 (https://maps.example.org/x) links halten");
    expect(t.url).toBe("https://maps.example.org/x");
    expect(t.text).toBe("Tor 3 links halten");
  });
  it("une vraie parenthèse de texte reste", () => {
    expect(treffpunktTeile("Tor 3 (Nordseite) https://maps.example.org/x").text).toBe("Tor 3 (Nordseite)");
    expect(treffpunktTeile("(Nordseite) https://maps.example.org/x").text).toBe("(Nordseite)");
  });
});

describe("témoins T10 et cas ordinaires : rien ne bouge", () => {
  it("T10", () => {
    expect(treffpunktTeile("Treffen am Tor (https://maps.example.org/x).")).toMatchObject({ text: "Treffen am Tor", url: "https://maps.example.org/x" });
    expect(treffpunktTeile("Hier: https://maps.example.org/x!").url).toBe("https://maps.example.org/x");
    expect(treffpunktTeile("Tor 3, https://maps.example.org/x")).toMatchObject({ text: "Tor 3", url: "https://maps.example.org/x", host: "maps.example.org" });
    expect(treffpunktTeile("Tor 3")).toMatchObject({ text: "Tor 3", url: null });
    expect(treffpunktTeile("https://maps.example.org/x")).toMatchObject({ text: "", url: "https://maps.example.org/x" });
  });
});
