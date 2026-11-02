// ============================================================
//  BUGS-947 / L10 · S119-2 — LES HEURES REELLEMENT FAITES N'ETAIENT JAMAIS
//  COMPAREES, ET UNE SCHICHT FINIE A 23:40 DISAIT « WIE GEPLANT ».
//
//  Le fait : `differenzen` passait `ist: { von: z0.von, bis: z0.bis }` — or
//  ces deux bornes viennent du PLAN (`splitUhrzeit` du Kasten, via
//  `weekEinsaetze`), pas du reel. Et les personnes que `istJeSchicht` rendait
//  ne portaient aucune heure : la comparaison `zeit_person` de
//  `schichtDifferenz` ne pouvait donc jamais se declencher. Les vraies heures
//  dorment dans `state:ist`, par id d'Einsatz — la prop `ist`, que le board
//  ne donnait pas a `istJeSchicht`.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { istJeSchicht, schichtDifferenz } from "../../../modules/durchfuehrung/differenz.js";

const BOARD_SRC = readFileSync(
  new URL("../../../modules/durchfuehrung/components/DurchfuehrungBoard.jsx", import.meta.url), "utf8");

// Une Schicht constatee, deux personnes, plan 07:00-15:00.
const LISTE = [
  { id: "E-1", name: "Muster Person A", block: 0, tag: 1, status: "durchgefuehrt",
    von: "07:00", bis: "15:00", baustelle: "Baustelle Beispiel" },
  { id: "E-2", name: "Beispiel Person B", block: 0, tag: 1, status: "durchgefuehrt",
    von: "07:00", bis: "15:00", baustelle: "Baustelle Beispiel" },
];
// `state:ist` : A a fini a 23:40, et c'est CONFIRME — donc c'est ce que la
// paie paiera. B n'a rien de confirme.
const IST = {
  "E-1": { st: "ok", von: "07:00", bis: "23:40" },
  "E-2": { st: "offen", von: "07:00", bis: "23:40" },
};
const PLAN = [{ name: "Muster Person A", anwesend: true }, { name: "Beispiel Person B", anwesend: true }];

describe("S119-2 · les Ist-Zeiten confirmees entrent dans la comparaison", () => {
  it("sans la carte des heures, personne ne porte d'heure (l'ancien etat)", () => {
    const g = istJeSchicht(LISTE).get("0:1");
    expect(g.ist.map((p) => p.von)).toEqual([undefined, undefined]);
    const d = schichtDifferenz({ plan: { personen: PLAN, von: "07:00", bis: "15:00" },
      ist: { personen: g.ist, von: "07:00", bis: "15:00" } });
    // C'EST LE DEFAUT : 23:40 pour un plan de 15:00, et « wie geplant ».
    expect(d.wieGeplant).toBe(true);
  });

  it("avec la carte, l'ecart d'heures de la personne se dit", () => {
    const g = istJeSchicht(LISTE, IST).get("0:1");
    expect(g.ist.find((p) => p.name === "Muster Person A"))
      .toMatchObject({ von: "07:00", bis: "23:40" });
    const d = schichtDifferenz({ plan: { personen: PLAN, von: "07:00", bis: "15:00" },
      ist: { personen: g.ist, von: "07:00", bis: "15:00" } });
    expect(d.wieGeplant).toBe(false);
    const u = d.unterschiede.find((x) => x.art === "zeit_person");
    expect(u).toBeTruthy();
    expect(u.wer).toBe("Muster Person A");
    expect(u.text).toContain("23:40");
    expect(u.minuten).toBe(520);
  });

  it("une Ist-Zeit NON confirmee n'entre pas — la paie ne la paie pas", () => {
    const g = istJeSchicht(LISTE, IST).get("0:1");
    expect(g.ist.find((p) => p.name === "Beispiel Person B").von).toBeUndefined();
  });

  it("une heure incomplete n'entre pas non plus", () => {
    const g = istJeSchicht(LISTE, { "E-1": { st: "ok", von: "07:00", bis: "" } }).get("0:1");
    expect(g.ist.find((p) => p.name === "Muster Person A").von).toBeUndefined();
  });

  it("l'argument reste facultatif : les appelants d'avant ne changent pas", () => {
    const ohne = istJeSchicht(LISTE).get("0:1");
    expect(ohne.ist.map((p) => ({ name: p.name, anwesend: p.anwesend, grund: p.grund })))
      .toEqual([
        { name: "Muster Person A", anwesend: true, grund: null },
        { name: "Beispiel Person B", anwesend: true, grund: null },
      ]);
  });

  it("le board passe bien la carte des Ist-Zeiten", () => {
    expect(BOARD_SRC).toContain("istJeSchicht(df.liste, ist || {})");
    expect(BOARD_SRC).not.toContain("istJeSchicht(df.liste)");
  });
});
