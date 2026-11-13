// ============================================================
//  FAUTE-A2-modules-01 · la correction, jouée sans navigateur.
//  `meldeWieder` (wiederMelden.js) : après « Rückgängig » d'une suppression,
//  l'avis « NICHT mehr eingeplant » de la case tombe, et celui qui n'avait pas
//  confirmé retrouve sa cloche « bitte bestätigen ». Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { wiederEingeplante, entferntAvisIds, glockeOffen, meldeWieder, ENTFERNT_TYP } from "../wiederMelden.js";

const TAG = "09.11-15.11.26";
function kasten() {
  const b = emptyBlock();
  b.titles = ["Bf Muster", "Bf Muster", "Bf Muster", "", "", "", ""];
  b.pers = [
    { perDay: b.days.map(() => ({ funktion: "SIPO", gemeldet: "MA-1", maId: "m1" })) },
    { perDay: b.days.map(() => ({ funktion: "SAKRA", gemeldet: "MA-2", maId: "m2" })) },
  ];
  return b;
}
function geloescht(b, d) {
  const n = JSON.parse(JSON.stringify(b));
  n.titles[d] = "";
  n.pers.forEach((p) => Object.assign(p.perDay[d], { funktion: "", gemeldet: "", maId: "" }));
  return n;
}
function fakeRepo(liste) {
  const weg = [];
  return {
    weg,
    async meldungenVomTyp(typen) { return liste.filter((n) => typen.includes(n.typ)); },   // une seule liste : avis et cloches
    async zurueckziehenAlle(ids) { weg.push(...ids); return { entfernt: ids.length }; },
  };
}

describe("FAUTE-A2-modules-01 · meldeWieder", () => {
  const vorher = kasten();
  const nachher = geloescht(vorher, 2);

  it("ne rend QUE les personnes de la case vidée", () => {
    const r = wiederEingeplante(vorher, nachher);
    expect(r.map((p) => [p.pi, p.tag, p.maId, p.baustelle])).toEqual([[0, 2, "m1", "Bf Muster"], [1, 2, "m2", "Bf Muster"]]);
  });

  it("ne retire que l'avis `schicht_entfernt` de CETTE case et de CETTE personne", () => {
    const liste = [
      { id: "a", typ: ENTFERNT_TYP, an: "ma:m1", ziel: { weekTag: TAG, block: 3, tag: 2 } },
      { id: "b", typ: ENTFERNT_TYP, an: "ma:m1", ziel: { weekTag: TAG, block: 3, tag: 1 } },   // autre jour
      { id: "c", typ: ENTFERNT_TYP, an: "ma:m9", ziel: { weekTag: TAG, block: 3, tag: 2 } },   // autre personne
      { id: "d", typ: "schicht_zuweisung", an: "ma:m1", ziel: { weekTag: TAG, block: 3, tag: 2 } },
    ];
    expect(entferntAvisIds(liste, { maId: "m1", weekTag: TAG, block: 3, tag: 2 })).toEqual(["a"]);
  });

  it("confirmé : l'avis tombe, aucune cloche neuve ; non confirmé : l'avis tombe et la cloche revient", async () => {
    const repo = fakeRepo([
      { id: "e1", typ: ENTFERNT_TYP, an: "ma:m1", ziel: { weekTag: TAG, block: 3, tag: 2 } },
      { id: "e9", typ: ENTFERNT_TYP, an: "ma:m1", ziel: { weekTag: TAG, block: 4, tag: 2 } },
    ]);
    const gesendet = [];
    const entfernt = new Set([`${TAG}:3:2:0:m1`]);
    const zuweis = new Set([`${TAG}:3:2:m1`, `${TAG}:3:2:m2`]);
    const r = await meldeWieder({
      eintraege: [{ wi: 0, bi: 3, vorher, nachher }],
      weekTagVon: () => TAG,
      bestaetigt: (p) => p.maId === "m1",
      schluessel: { entfernt, zuweis },
      melde: async (n) => { gesendet.push([n.an, n.typ, n.text, n.ziel.weekTag, n.ziel.block, n.ziel.tag]); return true; },
      repo,
    });
    expect(r).toEqual({ personen: 2, zurueckgezogen: 1, zugewiesen: 1 });
    expect(repo.weg).toEqual(["e1"]);                                   // la case voisine garde son avis
    expect(gesendet).toEqual([["ma:m2", "schicht_zuweisung", "Bf Muster — bitte bestätigen.", TAG, 3, 2]]);   // seul le non-confirmé, par la porte du bouton
    expect(entfernt.has(`${TAG}:3:2:0:m1`)).toBe(false);                // une vraie suppression plus tard prévient de nouveau
    expect(zuweis.has(`${TAG}:3:2:m1`)).toBe(false);
    expect(zuweis.has(`${TAG}:3:2:m2`)).toBe(true);                     // la cloche rendue est notée
  });

  it("ne jette jamais : un dépôt illisible ne double aucune cloche, et la porte qui refuse n'est pas comptée", async () => {
    const repo = { async meldungenVomTyp() { throw new Error("offline"); }, async zurueckziehenAlle() { return { entfernt: 0 }; } };
    const gesendet = [];
    const r = await meldeWieder({ eintraege: [{ wi: 0, bi: 3, vorher, nachher }], weekTagVon: () => TAG,
      bestaetigt: () => false, melde: async (n) => { gesendet.push(n.an); return true; }, repo });
    expect(r).toEqual({ personen: 2, zurueckgezogen: 0, zugewiesen: 0 });
    expect(gesendet).toEqual([]);
    const r2 = await meldeWieder({ eintraege: [{ wi: 0, bi: 3, vorher, nachher }], weekTagVon: () => TAG,
      bestaetigt: () => false, melde: async () => false, repo: fakeRepo([]) });   // plan pas encore envoyé : melde se tait
    expect(r2.zugewiesen).toBe(0);
  });

  it("une cloche encore ouverte (simple ou groupée) n'est pas doublée", async () => {
    const liste = [
      { id: "g1", typ: "schicht_zuweisung", an: "ma:m1", ziel: { weekTag: TAG, block: 3, tag: 0, schichten: [{ block: 3, tag: 0, pi: 0 }, { block: 3, tag: 2, pi: 0 }] } },
      { id: "g2", typ: "schicht_zuweisung", an: "ma:m2", ziel: { weekTag: TAG, block: 3, tag: 2 }, zurueckgezogen_am: "2026-11-13T04:00:00Z" },
    ];
    expect(glockeOffen(liste, { maId: "m1", weekTag: TAG, block: 3, tag: 2, pi: 0 })).toBe(true);
    expect(glockeOffen(liste, { maId: "m2", weekTag: TAG, block: 3, tag: 2, pi: 1 })).toBe(false);   // retirée = plus ouverte
    const gesendet = [];
    const r = await meldeWieder({ eintraege: [{ wi: 0, bi: 3, vorher, nachher }], weekTagVon: () => TAG,
      bestaetigt: () => false, melde: async (n) => { gesendet.push(n.an); return true; }, repo: fakeRepo(liste) });
    expect(gesendet).toEqual(["ma:m2"]);
    expect(r.zugewiesen).toBe(1);
  });

  it("sans identifiant ni semaine, rien ne part (un homonyme ne désigne personne)", async () => {
    const b = kasten(); b.pers.forEach((p) => p.perDay.forEach((z) => { z.maId = ""; }));
    const repo = fakeRepo([]);
    const r = await meldeWieder({ eintraege: [{ wi: 0, bi: 3, vorher: b, nachher: geloescht(b, 2) }], weekTagVon: () => TAG, melde: async () => true, repo });
    expect(r).toEqual({ personen: 0, zurueckgezogen: 0, zugewiesen: 0 });
    const r2 = await meldeWieder({ eintraege: [{ wi: 0, bi: 3, vorher, nachher }], weekTagVon: () => "", melde: async () => true, repo });
    expect(r2.personen).toBe(0);
  });
});
