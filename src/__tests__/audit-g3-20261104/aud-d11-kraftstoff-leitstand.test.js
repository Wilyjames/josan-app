// ============================================================
//  AUD-D11-301 / 302 / 303 / 304 / 305 / 307 — Business-Audit 04.11.2026, lot g3.
//  Le Leitstand Kraftstoff comptait l'argent des Schichten À VENIR dans
//  « bisher diesen Monat » (puis ×7,5 dans la projection), criait
//  « BELEG FEHLT » pour une Schicht de surlendemain, nommait un véhicule par
//  son id, écrivait une date ISO, répétait les noms et disait « (e) ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { kraftstoffPrognose } from "../../modules/kraftstoff/plausibilitaet.js";
import { belegFehlt, mitAutoRecap } from "../../modules/kraftstoff/logic.js";
import { kraftstoffMaEingangTitel } from "../../modules/kraftstoff/ausgabeRueckgabe.js";
import { kraftstoffKonflikte } from "../../modules/fahrgemeinschaft/logic.js";

const A = (datum, betrag, extra = {}) => ({ id: "a" + datum + betrag, status: "angenommen", betragFreigegeben: betrag,
  schichtInfo: { datum, fahrzeugId: "vt2609-fz-08" }, ...extra });
// Les quatre demandes de l'audit, audit du mercredi 04.11.2026.
const MONAT = [A("26.11.26", 1.48), A("26.11.26", 1.48), A("26.11.26", 1.48), A("03.11.26", 1.26), A("03.11.26", 79.83), A("06.11.26", 23.05)];
const JOUR = { tagImMonat: 4, tageImMonat: 30, heute: "2026-11-04" };

describe("AUD-D11-301 · « bisher diesen Monat » s'arrête à aujourd'hui", () => {
  it("108,58 € devient 81,09 € (seules les Schichten passées) ; 27,49 € à part", () => {
    const p = kraftstoffPrognose(MONAT, JOUR);
    expect(p.bisher).toBe(81.09);
    expect(p.vorab).toBe(27.49);
    expect(p.vorabAnzahl).toBe(4);
    expect(p.hochrechnung).toBe(608.18); // 81,09 / (4/30), et non 814,35
  });
  it("l'écran passe le jour de Berlin à la prévision et montre la part « kommende Schichten »", () => {
    const s = readFileSync(join(__dirname, "../../modules/kraftstoff/components/LeitstandAnfragen.jsx"), "utf8");
    expect(s).toMatch(/kraftstoffPrognose\(monatAnfragen, \{[^}]*heute: berlinHeute/);
    expect(s).toContain("bereits freigegeben für kommende Schichten");
  });
});

describe("AUD-D11-302 · le véhicule le plus cher se nomme", () => {
  it("le nom vient de la liste Fuhrpark, l'id reste la clé", () => {
    const p = kraftstoffPrognose(MONAT, { ...JOUR, fahrzeugName: (id) => (id === "vt2609-fz-08" ? "KL-JS 108 · Caddy" : null) });
    expect(p.teuersteFahrzeuge[0].name).toBe("KL-JS 108 · Caddy");
    expect(p.teuersteFahrzeuge[0].id).toBe("vt2609-fz-08");
  });
});

describe("AUD-D11-307 · pas de « Beleg fehlt » avant la Fahrt", () => {
  const JETZT = new Date("2026-11-04T10:00:00+01:00");
  const ausgezahlt = (datum) => A(datum, 23.05, { transaktion: { gesendetAm: "2026-11-03T08:00:00Z" } });
  it("Schicht du 06.11 : attendu, pas manquant ; Schicht du 03.11 : manquant", () => {
    expect(belegFehlt(ausgezahlt("06.11.26"), JETZT)).toBe(false);
    expect(belegFehlt(ausgezahlt("2026-11-06"), JETZT)).toBe(false);
    expect(belegFehlt(ausgezahlt("03.11.26"), JETZT)).toBe(true);
    expect(belegFehlt(ausgezahlt("04.11.26"), JETZT)).toBe(true);
  });
  it("le récapitulatif de la semaine ne crie pas pour le 06.11", () => {
    const anf = { id: "x", schichtId: "s6", status: "angenommen", betragFreigegeben: 23.05 };
    const r = mitAutoRecap({ fahrten: [{ schichtId: "s6", datumIso: "2026-11-06", name: "m06", auto: false, zaehlt: true }],
      anfragen: [anf], periode: "woche", ankerIso: "2026-11-04", jetzt: JETZT });
    const zeile = r.zeilen.find((z) => z.datumIso === "2026-11-06");
    expect(zeile, "la ligne de la Schicht du 06.11 existe").toBeTruthy();
    expect(zeile.belegFehlt).toBe(false);
    expect(r.summe.belegFehlt).toBe(0);
    // le même plein, une Schicht passée : manquant
    const r2 = mitAutoRecap({ fahrten: [{ schichtId: "s6", datumIso: "2026-11-03", name: "m06", auto: false, zaehlt: true }],
      anfragen: [anf], periode: "woche", ankerIso: "2026-11-04", jetzt: JETZT });
    expect(r2.summe.belegFehlt).toBe(1);
  });
});

describe("AUD-D11-303 · l'alerte Fahrgemeinschaft parle allemand", () => {
  it("« am 24.09.2026 », « 1 Fahrzeug »", () => {
    const FGS = [{ id: "fg", datum: "2026-09-24", baustelle: "VT2609-B04", status: "Bestätigt",
      fahrer: { maId: "a", name: "A" }, mitfahrer: [{ maId: "b", name: "B" }] }];
    const k = kraftstoffKonflikte(FGS, [{ maId: "a", datum: "2026-09-24", baustelle: "VT2609-B04" }, { maId: "b", datum: "2026-09-24", baustelle: "VT2609-B04" }]);
    expect(k[0].text).toContain("am 24.09.2026:");
    expect(k[0].text).toContain("mit 1 Fahrzeug bestätigt");
    expect(k[0].text).not.toMatch(/\(en\)|2026-09-24/);
  });
});

describe("AUD-D11-304 / 305 · les compteurs disent ce qu'ils comptent", () => {
  it("le tiroir sépare Anfragen et Belege", () => {
    const liste = [...Array(9)].map((_, i) => ({ id: "ma:" + i })).concat([...Array(7)].map((_, i) => ({ id: "mb:" + i })));
    expect(kraftstoffMaEingangTitel(liste)).toBe("Neu von Mitarbeitern: 9 Anfragen · 7 Belege");
    expect(kraftstoffMaEingangTitel([{ id: "ma:1" }])).toBe("Neu von Mitarbeitern: 1 Anfrage");
  });
  it("l'alerte Tankbeleg regroupe par personne et accorde le nombre", () => {
    const s = readFileSync(join(__dirname, "../../modules/kraftstoff/components/KraftstoffLeitstand.jsx"), "utf8");
    expect(s).not.toContain("Tankbeleg(e) FEHLEN");
    expect(s).toContain("Tankbeleg FEHLT — Tankgeld freigegeben (Auszahlung außerhalb der App):"); // AUD-D11-408 : la phrase ne prétend plus un versement que l'app ne voit pas
    // A4 23.12 (ressourcen:info_1223, AUS : la phrase entière) : les noms, le montant et le jour sont dans la ligne du Zwilling, la bande ne garde que le nombre et le chemin.
    expect(s).toContain('{infoAn() ? null : personen.slice(0, 4).join(", ")}'); expect(s).toMatch(/jePerson\.set\(n, \(jePerson\.get\(n\) \|\| 0\) \+ 1\)/);
  });
});
