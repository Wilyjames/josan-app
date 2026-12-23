// AU-6.7 : Finanzen ne se contredit pas. Données inventées, le vrai modèle, aucune base.
//  Le total et les projets : la Wirtschaft (toutes les années lues). Une Baustelle : l'écran « Rentabilität » (l'année en cours, C2-PS-INNEN-W3).
//  Les deux périodes sont écrites à côté du montant.
import { describe, it, expect } from "vitest";
import { bildProbe, EIN, zeile } from "./_wirtschaftSzene1222.js";
import { wirtschaftAuszug } from "../innenW3Auszug1222.js";
import { wirtschaftBefund, mitSummeOhneTag } from "../../../zwillingRegler/verhalten/geldZwilling.js";
import { ergebnisWort } from "../plan1222/ville-module-ln-geld/module.js";
import { modell } from "../../lesen/innen/modell1222/domaenen/finanzen.js";

const seite = (bild, ergebnisse = []) => modell({ gelesen: { karte: {}, weeks: [], mitarbeiter: [], baustellen: [], rechnreg: { stand: "", rows: [] }, ergebnisse, wirtschaft: wirtschaftAuszug(bild) }, heute: "2026-12-22", kw: "2026-W52", profil: "chefin", rechte: null });
const JE = { defizit: "defizit_bestaetigt", vermutet: "defizit_vermutet", unbekannt: "unbekannt" };

describe("Finanzen : un seul verdict par Baustelle", () => {
  it("le total compte chaque Baustelle une fois, et les nomme", () => {
    for (const mehr of [{}, { wochenFehlen: 2 }, { jahre: [{ jahr: "2026", zeilen: [zeile("Probebaustelle Nord", 100, 50), zeile("Probebaustelle Süd", 9, 5), zeile("Probebaustelle Ost", 9, 5), zeile("Probebaustelle West", 9, 5, { arbeitFehlt: true })] }] }]) {
      const b = bildProbe(mehr), B = b.baustellen;
      expect(B).toHaveLength(EIN(mehr).jahre[0].zeilen.length); expect(new Set(B.map((k) => k.titel)).size).toBe(B.length);
      for (const [n, u] of Object.entries(JE)) expect(b.gesamt[n], n).toBe(B.filter((k) => k.urteil && k.urteil.urteil === u).length);
      expect([...b.gesamt.defizitNamen].sort()).toEqual(B.filter((k) => k.urteil.urteil === JE.defizit).map((k) => k.titel).sort());
    }
  });
  it("coûts ou semaines qui manquent : jamais « bestätigt », jamais « Kosten vollständig »", () => {
    const b = bildProbe({ wochenFehlen: 1 }); expect(b.gesamt.defizit).toBe(0);
    for (const p of wirtschaftAuszug(b).filter((x) => x.kosten != null)) { expect(p.urteil).not.toBe("defizit"); expect(p.kostenFehlen).toBe(true); }
  });
  it("rien lu : null, pas une liste vide", () => { expect(bildProbe({ jahre: null }).baustellen).toBe(null); expect(wirtschaftAuszug(null)).toBe(null); });
  it("deux périodes, deux montants : chacun dit la sienne", () => {
    const b = bildProbe({ jahre: [2025, 2026].map((j) => ({ jahr: String(j), zeilen: [zeile("Probebaustelle Nord", 100, 50)] })) });
    const o = seite(b, [{ baustelle: "Probebaustelle Nord", zeitraum: "Jahr 2026", kosten: 100, erloes: 50, gewinn: -50, erloesFehlt: false, kostenFehlen: false, urteil: "defizit" }]).objekte.filter((x) => /^Defizit/.test(x.grund));
    expect(o.find((x) => x.art === "projekt").grund).toMatch(/^Defizit bestätigt: −100,00 € \(2025 bis 2026\)/);
    expect(o.find((x) => x.art === "baustelle").grund).toMatch(/^Defizit bestätigt: −50,00 € \(2026\)/);
  });
  it("la somme du module dit ce qu'elle ne compte pas ; une perte n'est pas un « Gewinn »", () => {
    const b = { titel: "x", zahlen: [{ n: "−9 €", text: "Gewinn bis heute", ton: "rot" }, { n: 1, text: "Prognose im Minus" }] }, z = (baustelle, mehr) => ({ baustelle, erloes: 5, ...mehr });
    const w = (zeilen) => ergebnisWort(b, { zeilen, heute: "2026-12-22" }).zahlen;
    expect(w([z("A"), z("B", { lohnkostenFehlen: true }), z("C", { erloes: 0 }), z("—")])).toEqual([{ n: "−9 €", text: "Ergebnis (1 von 3)", ton: "rot" }, b.zahlen[1]]);
    expect(ergebnisWort(b, { zeilen: [z("A"), z("C", { erloes: 0 })], heute: "2026-12-22" }).sub).toContain("nur 1 von 2 Baustellen gezählt");
    expect(w([z("A")])[0].text).toBe("Ergebnis 2026"); expect(w([z("C", { erloes: 0 })])[0]).toMatchObject({ n: "–", text: "Ergebnis unbekannt" });
  });
  it("la somme déposée sans jour compte dans « gemessen » ; un coût daté plus tard reste dehors", () => {
    const z = { baustelle: "A", erloes: 300, kosten: 1100, kostenJeTag: { "2026-12-01": 40, "2026-12-30": 60 } };
    const rechne = (x) => wirtschaftBefund({ zeilen: [x], einsaetze: [], heute: "2026-12-23", von: "2026-01-01", bis: "2026-12-31" }).zahlen[0].n;
    expect(rechne(z)).toContain("260"); expect(rechne(mitSummeOhneTag(z))).toMatch(/^[-−]740/);
    expect(mitSummeOhneTag({ ...z, kosten: 100 }).kostenJeTag).toEqual(z.kostenJeTag); expect(mitSummeOhneTag({ baustelle: "B", kosten: 5 })).toEqual({ baustelle: "B", kosten: 5 });
  });
});
