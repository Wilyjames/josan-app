// ============================================================
//  12.11.2026 · M1.ba-06 · geste Büro n°1 (Urlaubsantrag de bout en bout).
//
//  Joué à 390 px sur le banc boot-bank : un Urlaub du 07.12 au 09.12, dont
//  le 09.12 est une Schicht STORNIERT. La carte de la Verwaltung annonce
//  « Auswirkungen: 2 Schicht(en) » (impakt.js filtre `istStorniert`). Après
//  « Ja, genehmigen », le toast dit « 3 geplante Schicht(en) — Einsatzleitung
//  muss freigeben », et la Freigabe de l'Einsatzleitung liste trois Schichten,
//  dont celle qui est annulée. Elle demande donc de libérer quelqu'un d'une
//  Schicht qui n'a plus lieu.
//
//  Source : `einsaetzeImZeitraum` (src/lib/woche.js) ne filtre pas les
//  Schichten stornierte, alors que la carte (impakt.js) les filtre.
//  Une stornierte n'est pas une Schicht « geplant ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { einsaetzeImZeitraum, setBestaetigungsTor, unpackWeek } from "../../lib/woche.js";

const TAG = "07.12-13.12.26";
const MONTAG = "2026-12-07T00:00:00.000Z";
const leer = () => Array(13).fill("");
// index 6 de `d` = statut. Lundi « Erfolgreich », mardi « Storniert ».
const woche = () => unpackWeek({
  tag: TAG, monday: MONTAG,
  blocks: [{
    a: "", rn: "", t: ["BAU-BA06", "BAU-BA06", "", "", "", "", ""],
    d: [["07:00-15:00", "InfraGo", "", "", "", "", "Erfolgreich", "", "", "", "", "", ""],
      ["07:00-15:00", "InfraGo", "", "", "", "", "Storniert", "", "", "", "", "", ""],
      ...Array(5).fill(null).map(leer)],
    p: [[["100 SI", "MA-BA06", "", ""], ["100 SI", "MA-BA06", "", ""],
      ...Array(5).fill(null).map(() => ["", "", "", ""])]],
    m: [],
  }],
});

beforeEach(() => setBestaetigungsTor(null));

describe("BA06-B1 · la Freigabe ne demande pas de libérer une Schicht stornierte", () => {
  it("① deux jours au plan, le second storniert : un seul est touché", () => {
    const t = einsaetzeImZeitraum({ weeks: [woche()], stammdaten: { mitarbeiter: [] } }, "MA-BA06", "2026-12-07", "2026-12-08");
    expect(t.map((x) => x.datum)).toEqual(["2026-12-07"]);
  });
  it("② la Schicht non annulée reste comptée (rien d'autre ne tombe)", () => {
    const t = einsaetzeImZeitraum({ weeks: [woche()], stammdaten: { mitarbeiter: [] } }, "MA-BA06", "2026-12-07", "2026-12-07");
    expect(t).toHaveLength(1);
  });
});
