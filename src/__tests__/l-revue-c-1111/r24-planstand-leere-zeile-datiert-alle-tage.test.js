// l-revue-c 11.11 : repris du banc rouge de M1.r24 (origin/m1/r24-1111, l6-planstand-leere-zeile-datiert-alle-tage.rouge.test.js).
// M1.r24 · lot 6 — src/lib/planStand.js:48 (schichtInhalt, `p`)
// L'en-tête promet : une Schicht est datée quand change « chaque ligne de personnel ce jour-là (nom, fonction,
// Zweitfunktion, lettre du gabarit, voiture) », et « un champ que la relecture complète à vide ne passe pas
// pour un changement ». Or `p` compte les lignes PAR POSITION, vides comprises : « + Person » (une ligne
// vide, legacy/App.jsx `pers.push(leereZeile())`) date les SEPT Schichten du Kasten, sans qu'aucune n'ait
// changé — la LN-Vorbereitung les lit « veraltet » (lib/lnwStand.js) et, en transition, les hommes ne
// peuvent plus confirmer (planSenden.js zelleBestaetigbar).
import { describe, it, expect } from "vitest";
import { planStandStempeln } from "../../lib/planStand.js";
import { unpackWeek, packWeek } from "../../lib/woche.js";

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const mann = (name) => ({ funktion: "SIPO", gemeldet: name, abgerechnet: name, auto: "" });
const VORHER = "2026-11-10T08:00:00.000Z";
const JETZT = "2026-11-11T09:30:00.000Z";

function woche(pers) {
  const days = Array.from({ length: 7 }, (_, d) => ({
    uhrzeit: d < 5 ? "07:00-15:00" : "", kunde: d < 5 ? "Kunde A" : "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "",
    tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "s1-fest-" + d, stand: { am: VORHER, von: "Person P" },
  }));
  return unpackWeek(packWeek({ tag: "KW 47", monday: "2026-11-16T00:00:00.000Z",
    blocks: [{ addr: "Baustelle Nord", rechnr: "", titles: Array(7).fill(""), days, pers, mat: [] }] }));
}
const zeileA = () => ({ perDay: [mann("Person A"), mann("Person A"), mann("Person A"), mann("Person A"), mann("Person A"), leer(), leer()] });

describe("planStand · eine leere Personenzeile ändert keine Schicht", () => {
  it("« + Person » (leere Zeile) datiert keine der sieben Schichten des Kastens neu", () => {
    const alt = woche([zeileA()]);
    const neu = woche([zeileA(), { perDay: Array.from({ length: 7 }, leer) }]);
    const r = planStandStempeln(alt, neu, { jetzt: JETZT, von: "Person Q" });
    expect(r.geaendert, "keine Schicht hat sich geändert").toEqual([]);
    expect(r.woche.blocks[0].days.map((D) => D.stand && D.stand.am)).toEqual(Array(7).fill(VORHER));
  });
});
