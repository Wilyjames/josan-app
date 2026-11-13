// ============================================================
//  FAUTE-A2-modules-01 · la correction, jouée sans navigateur.
//  `meldeWieder` (wiederMelden.js) : après « Rückgängig » d'une suppression,
//  l'avis « NICHT mehr eingeplant » de la case tombe, et celui qui n'avait pas
//  confirmé retrouve sa cloche « bitte bestätigen ». Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { wiederEingeplante, entferntAvisIds, meldeWieder, ENTFERNT_TYP } from "../wiederMelden.js";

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
    async meldungenVomTyp(typen) { return liste.filter((n) => typen.includes(n.typ)); },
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
      zuweisen: (p) => gesendet.push([p.maId, p.baustelle, p.weekTag, p.block, p.tag]),
      repo,
    });
    expect(r).toEqual({ personen: 2, zurueckgezogen: 1, zugewiesen: 1 });
    expect(repo.weg).toEqual(["e1"]);                                   // la case voisine garde son avis
    expect(gesendet).toEqual([["m2", "Bf Muster", TAG, 3, 2]]);         // seul le non-confirmé est relancé
    expect(entfernt.has(`${TAG}:3:2:0:m1`)).toBe(false);                // une vraie suppression plus tard prévient de nouveau
    expect(zuweis.has(`${TAG}:3:2:m1`)).toBe(false);
    expect(zuweis.has(`${TAG}:3:2:m2`)).toBe(true);                     // la cloche rendue est notée
  });

  it("ne jette jamais : un dépôt qui refuse laisse l'annulation faite et relance quand même la cloche", async () => {
    const repo = { async meldungenVomTyp() { throw new Error("offline"); }, async zurueckziehenAlle() { return { entfernt: 0 }; } };
    const gesendet = [];
    const r = await meldeWieder({ eintraege: [{ wi: 0, bi: 3, vorher, nachher }], weekTagVon: () => TAG,
      bestaetigt: () => false, zuweisen: (p) => gesendet.push(p.maId), repo });
    expect(r.zurueckgezogen).toBe(0);
    expect(gesendet).toEqual(["m1", "m2"]);
  });

  it("sans identifiant ni semaine, rien ne part (un homonyme ne désigne personne)", async () => {
    const b = kasten(); b.pers.forEach((p) => p.perDay.forEach((z) => { z.maId = ""; }));
    const repo = fakeRepo([]);
    const r = await meldeWieder({ eintraege: [{ wi: 0, bi: 3, vorher: b, nachher: geloescht(b, 2) }], weekTagVon: () => TAG, zuweisen: () => {}, repo });
    expect(r).toEqual({ personen: 0, zurueckgezogen: 0, zugewiesen: 0 });
    const r2 = await meldeWieder({ eintraege: [{ wi: 0, bi: 3, vorher, nachher }], weekTagVon: () => "", zuweisen: () => {}, repo });
    expect(r2.personen).toBe(0);
  });
});
