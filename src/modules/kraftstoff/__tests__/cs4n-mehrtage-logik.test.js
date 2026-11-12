// cs4n (09.11.2026, le propriétaire) — une Kraftstoff-Anfrage sur une Schicht de
// plusieurs jours. Décision : le MA choisit la période parmi SES jours
// planifiés de la même Schicht ; le Manager peut n'en accorder qu'une partie ;
// une Anfrage ancienne = 1 jour, 1 trajet.
import { describe, it, expect } from "vitest";
import {
  fahrtenDerAnfrage, fahrtenFreigegebenDer, wegeSumme, betragFuerFahrten,
  tageDerSchicht, fahrtenBis, fahrtenFreigabeFehler, schichtBereitsFreigegeben,
} from "../logic.js";

const W = "09.11-15.11.26";
const sid = (d, bi = 2, pi = 0) => `${W}_${bi}_${d}_${pi}`;
const tag = (d) => new Date(2026, 10, 9 + d, 0, 0, 0);
const schichten = [
  { schichtId: sid(2), datum: tag(2), tag: 2 },
  { schichtId: sid(0), datum: tag(0), tag: 0 },
  { schichtId: sid(1), datum: tag(1), tag: 1 },
  { schichtId: sid(1, 3), datum: tag(1), tag: 1 },   // autre bloc
  { schichtId: sid(1, 2, 1), datum: tag(1), tag: 1 }, // autre poste
];

describe("cs4n ① les jours de la même Schicht", () => {
  it("même semaine, même bloc, même poste, à partir du jour choisi, triés", () => {
    expect(tageDerSchicht(schichten, schichten[1]).map((s) => s.schichtId)).toEqual([sid(0), sid(1), sid(2)]);
    expect(tageDerSchicht(schichten, schichten[2]).map((s) => s.schichtId)).toEqual([sid(1), sid(2)]);
  });
  it("fahrtenBis : du jour choisi jusqu'au jour dit, trajets par jour", () => {
    const f = fahrtenBis(schichten, schichten[1], sid(1), { [sid(1)]: 2 });
    expect(f).toEqual([
      { schichtId: sid(0), datumIso: "2026-11-09", tagLabel: "0", wege: 1 },
      { schichtId: sid(1), datumIso: "2026-11-10", tagLabel: "1", wege: 2 },
    ]);
    expect(wegeSumme(f)).toBe(3);
  });
  it("un « bis » inconnu ne couvre que le jour choisi", () => {
    expect(fahrtenBis(schichten, schichten[1], "x").map((f) => f.schichtId)).toEqual([sid(0)]);
  });
});

describe("cs4n ② le montant suit les trajets", () => {
  it("betragJeFahrt × Σwege, au centime", () => {
    expect(betragFuerFahrten(4.335, [{ wege: 1 }, { wege: 2 }])).toBe(13.01);
    expect(betragFuerFahrten(null, [{ wege: 1 }])).toBeNull();
  });
});

describe("cs4n ③ compatibilité : une Anfrage ancienne = 1 jour, 1 trajet", () => {
  const alt = { id: "a", schichtId: sid(1), status: "angenommen", betragFreigegeben: 5 };
  it("fahrtenDerAnfrage", () => {
    expect(fahrtenDerAnfrage(alt)).toEqual([{ schichtId: sid(1), datumIso: "2026-11-10", tagLabel: null, wege: 1 }]);
    expect(fahrtenDerAnfrage({ besonderheit: true })).toEqual([]);
  });
  it("fahrtenFreigegebenDer : tout si genehmigt, rien sinon", () => {
    expect(fahrtenFreigegebenDer(alt).map((f) => f.schichtId)).toEqual([sid(1)]);
    expect(fahrtenFreigegebenDer({ ...alt, status: "eingereicht" })).toEqual([]);
  });
});

describe("cs4n ④ Freigabe partielle", () => {
  const a = { id: "n", schichtId: sid(0), fahrten: [{ schichtId: sid(0), wege: 1 }, { schichtId: sid(1), wege: 2 }] };
  it("accorde un sous-ensemble, refuse un jour étranger ou trop de trajets", () => {
    expect(fahrtenFreigabeFehler(a, [{ schichtId: sid(1), wege: 1 }])).toBeNull();
    expect(fahrtenFreigabeFehler(a, [{ schichtId: sid(2), wege: 1 }])).toMatch(/nicht zu dieser Anfrage/);
    expect(fahrtenFreigabeFehler(a, [{ schichtId: sid(1), wege: 3 }])).toMatch(/Mehr Fahrten/);
    expect(fahrtenFreigabeFehler(a, [{ schichtId: sid(1), wege: 0 }])).toMatch(/mindestens 1/);
  });
  it("fahrtenFreigegebenDer rend ce qui est accordé, pour quels jours", () => {
    const f = fahrtenFreigegebenDer({ ...a, status: "angenommen", fahrtenFreigegeben: [{ schichtId: sid(1), wege: 1 }] });
    expect(f.map((x) => [x.schichtId, x.wege])).toEqual([[sid(1), 1]]);
  });
  it("une liste posée au dépôt (statut eingereicht) n'accorde rien", () => {
    expect(fahrtenFreigegebenDer({ ...a, status: "eingereicht", fahrtenFreigegeben: [{ schichtId: sid(1), wege: 1 }] })).toEqual([]);
  });
});

describe("cs4n ⑤ un jour déjà payé est vu sur chaque jour de la période", () => {
  const bezahlt = { id: "p", name: "MA-7", schichtId: sid(0), status: "angenommen",
    fahrten: [{ schichtId: sid(0) }, { schichtId: sid(1) }] };
  it("une Anfrage pour Di voit l'Anfrage Mo–Di déjà payée", () => {
    expect(schichtBereitsFreigegeben([bezahlt], { id: "q", name: "MA-7", schichtId: sid(1) })).toBe(bezahlt);
  });
  it("un jour NON accordé ne bloque pas", () => {
    const teil = { ...bezahlt, fahrtenFreigegeben: [{ schichtId: sid(0), wege: 1 }] };
    expect(schichtBereitsFreigegeben([teil], { id: "q", name: "MA-7", schichtId: sid(1) })).toBeNull();
  });
  it("l'ancien cas (même schichtId) reste vu", () => {
    expect(schichtBereitsFreigegeben([{ id: "o", name: "MA-7", schichtId: sid(2), status: "angenommen" }],
      { id: "q", name: "MA-7", schichtId: sid(2) })).not.toBeNull();
  });
});
