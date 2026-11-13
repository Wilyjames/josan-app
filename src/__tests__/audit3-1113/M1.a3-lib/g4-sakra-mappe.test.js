// ============================================================
//  AUDIT 3 (M1.a3-lib, groupe g4) — sakra-mappe.js, le numéro des contacts.
//
//  Geste : un Mitarbeiter ouvre l'onglet « Heute » (MaHeute / SakraMappe,
//  hôte App.jsx l.~19652 `sakraMappeFn(data,name,…)`), section « Kontakte ».
//  Le Zusatz de la cellule range le numéro sous `tel` (zusatz.js
//  `kontaktNormalisieren`, dispoImport.js, Schicht-Detail). `kontakteDerSchicht`
//  lit `k.telefon` : le numéro disparaît, l'écran écrit « keine Nummer
//  hinterlegt » et n'offre pas « Anrufen ». Attendu : le numéro est rendu.
//  ROUGE aujourd'hui. Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { sakraMappe, kontakteDerSchicht, zusatzDerSchicht } from "../../../lib/sakra-mappe.js";
import { kontaktNormalisieren } from "../../../modules/einsatzsteuerung/zusatz.js";

const NAME = "Alpha Erfunden";
const HEUTE = new Date("2026-09-30T05:00:00.000Z");
function welt() {
  const tage = Array.from({ length: 7 }, () => ({}));
  tage[2] = { uhrzeit: "07:00-16:00", kunde: "Kunde Erfunden",
    z: { kontakte: [{ art: "einweisung_sas", name: "Lima Erfunden", tel: "0000 1111111", geltung: "schicht" }] } };
  const pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 2 ? { gemeldet: NAME, funktion: "150 SA" } : {})) }];
  return { weeks: [{ tag: "28.09-04.10.26", monday: new Date("2026-09-28T00:00:00.000Z").toISOString(),
    blocks: [{ titles: ["", "", "Baustelle Erfunden", "", "", "", ""], days: tage, pers }] }],
    stammdaten: { mitarbeiter: [{ id: "m1", name: NAME }] } };
}

describe("g4 · sakra-mappe — le numéro d'un contact du Zusatz arrive à l'écran", () => {
  it("contrôle : la maison range le numéro sous `tel` (et jette `telefon`)", () => {
    expect(kontaktNormalisieren({ name: "X", tel: "0000 1" }).tel).toBe("0000 1");
    expect(kontaktNormalisieren({ name: "X", telefon: "0000 1" }).telefon).toBeUndefined();
  });
  it("la Mappe « Heute » rend le numéro du contact d'Einweisung", () => {
    const m = sakraMappe(welt(), NAME, { jetzt: HEUTE });
    expect(m.schichten).toHaveLength(1);
    const k = m.schichten[0].kontakte.liste.find((x) => x.name === "Lima Erfunden");
    expect(k).toBeTruthy();
    expect(k.telefon).toBe("0000 1111111");
  });
  it("kontakteDerSchicht (aussi lu par MaDokument) rend le numéro", () => {
    const data = welt();
    const e = { weekTag: "28.09-04.10.26", block: 0, tag: 2 };
    const k = kontakteDerSchicht(e, zusatzDerSchicht(data, e));
    expect(k.liste[0].telefon).toBe("0000 1111111");
  });
});
