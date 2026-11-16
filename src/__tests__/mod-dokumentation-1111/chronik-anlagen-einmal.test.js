// ============================================================
//  mod-dokumentation 1 (11.11.2026) — LA MITARBEITER-CHRONIK LISTAIT ET
//  ZIPPAIT LE MÊME BELEG PLUSIEURS FOIS.
//
//  La chronique relit douze livres tirés avec le Fokus sur un nom. Le même
//  Leistungsnachweis est une Anlage du Bautagebuch (einsatzleitung), de sa
//  vue Durchführung ET du LN-Buch : la table « Anlagen » le portait trois
//  fois, et le ZIP « mit Belegen » (qui écrit une pièce par ligne d'Anlage)
//  emportait trois copies du même fichier. Chaque livre dédoublonne déjà les
//  siennes par fichier (`anlagenSammeln`) ; la chronique ne le faisait pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { mitarbeiterChronik } from "../../modules/dokumentation/buecher/mitarbeiter.js";

const SPANNE = { art: "monat", von: "2026-09-01", bis: "2026-09-30", schluessel: "2026-09", label: "September 2026" };
const LN = { name: "LN Musterbahnhof 11.09.2026", art: "Leistungsnachweis", datum: "2026-09-11", wer: "", dateiId: "file-ln-1", objekt: "Musterbahnhof" };
const TICKET = { name: "Tankbeleg Mia Muster", art: "Tankbeleg", datum: "2026-09-12", wer: "Mia Muster", dateiId: "file-tb-1", objekt: "Mia Muster" };
const buchMit = (anlagen) => ({ leer: false, kennzahlen: [], objekte: [], auffaelligkeiten: [], offen: [], anlagen });

describe("Mitarbeiter-Chronik — une pièce n'entre qu'une fois dans « Anlagen »", () => {
  it("le même LN porté par trois livres : une ligne, pas trois", () => {
    const { buch } = mitarbeiterChronik({ name: "Mia Muster", labels: {},
      buecher: { einsatzleitung: buchMit([LN]), durchfuehrung: buchMit([{ ...LN }]), ln: buchMit([{ ...LN }]), kraftstoff: buchMit([TICKET]) } }, { spanne: SPANNE });
    expect(buch.anlagen.map((a) => a.dateiId)).toEqual(["file-ln-1", "file-tb-1"]);
  });

  it("deux pièces différentes restent deux pièces, dans l'ordre de lecture des livres", () => {
    const zwei = { ...LN, dateiId: "file-ln-2", name: "LN Musterbahnhof 12.09.2026" };
    const { buch } = mitarbeiterChronik({ name: "Mia Muster", labels: {},
      buecher: { einsatzleitung: buchMit([LN, zwei]), ln: buchMit([zwei, LN]) } }, { spanne: SPANNE });
    expect(buch.anlagen.map((a) => a.dateiId)).toEqual(["file-ln-1", "file-ln-2"]);
  });
});
