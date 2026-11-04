// ============================================================
//  04.11.2026 · BUSINESS-AUDIT, LOT g4a — AUD-D17-001 · AUD-D17-005.
//
//  D17-001 — DEUX AUTORITÉS DE L'ERLÖS. La Rentabilität range l'argent par
//  le rapprochement de `buildGeld` (Nr. au Kasten, A-Nummer, lien, nom) ;
//  Wirtschaft rangeait la créance ouverte par le TEXTE `baustelle` du
//  registre. Simulation : SIM-B « Erlös 0,00 € » à la Rentabilität,
//  « Erlöse fakturiert (in der Periode) 3782,71 € » à Wirtschaft.
//  Attendu : la même affectation pour les deux ; une facture non rapprochée
//  se montre « nicht zugeordnet », jamais comme Erlös d'un côté seulement.
//
//  D17-005 — LA SÉRIE MENSUELLE À 0 €. Le total « fakturiert » valait
//  18500,00 € et chaque mois 0,00 € : la série ne lisait que les créances
//  OUVERTES (une facture payée n'y entrait pas) datées par `von`. Attendu :
//  Σ des mois = total, le mois étant celui de la facture.
// ============================================================
import { describe, it, expect } from "vitest";
import { buildGeld } from "../../../lib/geld.js";
import { emptyBlock } from "../../../lib/woche.js";
import { mitStandardStammdaten } from "../../../lib/stammdaten.js";
import { erloesStufenJeBaustelle, erloesBewegungen, reihen, kostenBewegungen } from "../wirtschaft.js";

const BAU = "AUDIT-G4A-B04";
const TAG = "05.10-11.10.26";

/** Une semaine vivante : mardi 06.10.2026, une personne, 8 h sur AUDIT-G4A-B04. */
function daten() {
  const b = emptyBlock();
  b.titles[1] = BAU;
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "AUDIT-Kunde" };
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[1] = { funktion: "100 SI", gemeldet: "AUDIT Person", abgerechnet: "", auto: "" };
  return {
    stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "AUDIT Person", funktion: "100 SI" }] }),
    weeks: [{ tag: TAG, monday: new Date(2026, 9, 5).toISOString(), blocks: [b] }],
  };
}

// Le registre : une facture PAYÉE de B04 (18500 €), une facture OUVERTE que le
// registre nomme « AUDIT-G4A-SIM-B » mais qu'aucun Einsatz ne porte.
const rows = [
  { nr: "RE-AUDIT-9004", baustelle: BAU, datum: "2026-10-07", von: "", bis: "", eingNetto: 18500, offen: 0, status: "bezahlt" },
  { nr: "RE-AUDIT-SIMB", baustelle: "AUDIT-G4A-SIM-B", datum: "2026-10-08", von: "", bis: "", eingNetto: 0, offen: 3782.71, status: "offen" },
];
const geld = () => buildGeld(daten(), {}, { rechnreg: { rows } });
const anker = new Date("2026-10-20T12:00:00");

describe("AUD-D17-001 · une seule affectation de l'Erlös", () => {
  it("chaque créance porte la part de chaque Baustelle (ou null : non rapprochée)", () => {
    const g = geld();
    const simb = g.forderungen.find((f) => f.nr === "RE-AUDIT-SIMB");
    expect(simb.anteile).toBeNull();
  });

  it("SIM-B : fakturiert 0,00 € (comme la Rentabilität), 3782,71 € « nicht zugeordnet »", () => {
    const g = geld();
    const s = erloesStufenJeBaustelle({ zeile: { baustelle: "AUDIT-G4A-SIM-B", erloes: 0 },
      forderungen: g.forderungen, periode: "monat", anker });
    expect(s.fakturiert.wert).toBe(0);
    expect(s.nichtZugeordnet.schaetzung).toBe(3782.71);
    expect(s.nichtZugeordnet.teile.map((p) => p.grund)).toEqual(["nicht zugeordnet — Rechnungsabgleich offen"]);
  });

  it("la facture rapprochée de B04 : Rentabilität (erloes) = Wirtschaft (eingegangen)", () => {
    const g = geld();
    const erl = Object.values(g.erloes).reduce((a, b) => a + b, 0);
    expect(Math.round(erl * 100)).toBe(1850000);
    const s = erloesStufenJeBaustelle({ zeile: { baustelle: BAU, erloes: erl }, forderungen: g.forderungen,
      periode: "monat", anker });
    expect(s.eingegangen.wert).toBe(18500);
    expect(s.fakturiert.wert).toBe(18500);
  });
});

describe("AUD-D17-005 · la série mensuelle porte le facturé, Σ des mois = total", () => {
  it("octobre 2026 : fakturiert 18500,00 €, eingegangen 18500,00 €", () => {
    const g = geld();
    const r = reihen({ bewegungen: erloesBewegungen(g, g.forderungen, BAU), achse: "monat" });
    const okt = r.punkte.find((p) => p.key === "2026-10");
    expect(okt && okt.fakturiert.wert).toBe(18500);
    expect(okt && okt.eingegangen.wert).toBe(18500);
  });

  it("les Kosten sans jour ont leur montant dans la ligne « ohne Tagesbezug »", () => {
    const zeile = { baustelle: BAU, kosten: 19188.68, kostenJeTag: { "2026-09-10": 3534.01, "2026-10-06": 5277.76, "2026-11-03": 750, "2026-12-01": 750 } };
    const r = reihen({ bewegungen: kostenBewegungen(zeile), achse: "monat" });
    const summe = r.punkte.reduce((s, p) => s + p.kosten.wert, 0) + r.ohneDatumSumme.kosten;
    expect(Math.round(summe * 100)).toBe(1918868);
    expect(r.ohneDatumSumme.kosten).toBe(8876.91);
  });
});
