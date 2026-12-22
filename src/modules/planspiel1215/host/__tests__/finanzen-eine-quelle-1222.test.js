// AU-6.7 : Finanzen ne dit qu'un résultat. Données inventées, le vrai modèle, aucune base.
import { describe, it, expect } from "vitest";
import { bildProbe, EIN, zeile } from "./_wirtschaftSzene1222.js";
import { ergebnisseAuszug, wirtschaftAuszug } from "../innenW3Auszug1222.js";
import { ergebnisWort } from "../plan1222/ville-module-ln-geld/module.js";
import { modell } from "../../lesen/innen/modell1222/domaenen/finanzen.js";

const W = { "Defizit bestätigt": "defizit", "Defizit vermutet": "vermutet" };
const seite = (bild) => modell({ gelesen: { karte: {}, weeks: [], mitarbeiter: [], baustellen: [], rechnreg: { stand: "", rows: [] }, ergebnisse: ergebnisseAuszug(bild), wirtschaft: wirtschaftAuszug(bild) }, heute: "2026-12-22", kw: "2026-W52", profil: "chefin", rechte: null });

describe("Finanzen : une seule source", () => {
  it("le total compte chaque Baustelle une fois, comme les intérieurs", () => {
    for (const mehr of [{}, { wochenFehlen: 2 }, { jahre: [{ jahr: "2026", zeilen: [zeile("Probebaustelle Nord", 100, 50), zeile("Probebaustelle Süd", 9, 5), zeile("Probebaustelle Ost", 9, 5), zeile("Probebaustelle West", 9, 5, { arbeitFehlt: true })] }] }]) {
      const b = bildProbe(mehr), E = ergebnisseAuszug(b), je = (u) => E.filter((x) => x.urteil === u).length;
      expect([b.gesamt.defizit, b.gesamt.vermutet, b.gesamt.unbekannt]).toEqual([je("defizit"), je("defizit_vermutet"), je("unbekannt")]);
      expect([...b.gesamt.defizitNamen].sort()).toEqual(E.filter((x) => x.urteil === "defizit").map((x) => x.baustelle).sort());
      expect(E).toHaveLength(EIN(mehr).jahre[0].zeilen.length);
      const o = seite(b).objekte;
      for (const [wort, art] of Object.entries(W)) expect(o.filter((x) => x.grund.startsWith(wort)), wort).toHaveLength(b.gesamt[art]);
      for (const x of o.filter((y) => /^Defizit/.test(y.grund))) expect(x.grund).toContain("(2026)");
    }
  });
  it("coûts ou semaines qui manquent : jamais « bestätigt », jamais « Kosten vollständig »", () => {
    const b = bildProbe({ wochenFehlen: 1 });
    expect(b.gesamt.defizit).toBe(0);
    for (const x of ergebnisseAuszug(b)) { expect(x.urteil).not.toBe("defizit"); expect(x.kostenFehlen).toBe(true); }
    for (const p of wirtschaftAuszug(b).filter((x) => x.kosten != null)) expect(p.kostenFehlen).toBe(true);
  });
  it("une Rechnung qui manque reste visible, même si la Baustelle est seule dans son projet", () => {
    const o = seite(bildProbe({ jahre: [{ jahr: "2026", zeilen: [zeile("Probebaustelle Nord", 100, 0, { arbeitFehlt: true })] }] })).objekte;
    expect(o.find((x) => x.id.startsWith("ergebnis:"))).toMatchObject({ stufe: "ohne_rechnung", grund: "Leistung erbracht, noch keine Rechnung" });
  });
  it("rien lu : null, pas une liste vide", () => { expect(ergebnisseAuszug(bildProbe({ jahre: null }))).toBe(null); expect(ergebnisseAuszug(null)).toBe(null); });
  it("deux années : la période est dite", () => { const b = bildProbe({ jahre: [2025, 2026].map((j) => ({ jahr: String(j), zeilen: [zeile("Allein", 20, 10)] })) }); expect(ergebnisseAuszug(b)[0]).toMatchObject({ zeit: "2025 bis 2026", gewinn: -20 }); });
  it("la somme du module dit ce qu'elle ne compte pas ; une perte n'est pas un « Gewinn »", () => {
    const b = { titel: "x", zahlen: [{ n: "−9 €", text: "Gewinn gemessen", ton: "rot" }, { n: 1, text: "Prognose im Minus" }] }, z = (baustelle, mehr) => ({ baustelle, erloes: 5, ...mehr });
    const w = (zeilen) => ergebnisWort(b, { zeilen, heute: "2026-12-22" }).zahlen;
    expect(w([z("A"), z("B", { lohnkostenFehlen: true }), z("C", { erloes: 0 }), z("—")])).toEqual([{ n: "−9 €", text: "Ergebnis (1 von 3)", ton: "rot" }, b.zahlen[1]]);
    expect(ergebnisWort(b, { zeilen: [z("A"), z("C", { erloes: 0 })], heute: "2026-12-22" }).sub).toContain("nur 1 von 2 Baustellen gezählt");
    expect(w([z("A")])[0].text).toBe("Ergebnis 2026"); expect(w([z("C", { erloes: 0 })])[0]).toMatchObject({ n: "–", text: "Ergebnis unbekannt" });
  });
});
