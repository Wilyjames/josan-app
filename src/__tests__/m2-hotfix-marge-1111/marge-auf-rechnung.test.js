// ============================================================
//  M2 · HOTFIX MARGE (11.11.2026) — « Rendre la marge cohérente entre les
//  écrans. » Interrupteur client `wirtschaft:marge_rechnung` (AUS par défaut).
//
//  Règle unique, deux lectures :
//    · marge sur factures  = facturé net (storno exclus) − coûts ;
//    · reste à encaisser   = facturé − encaissé.
//  Une seule formule (`margeAufRechnung`, src/lib/geld.js), posée sur le
//  résultat final par `margeRechnungAnwenden` ; tous les écrans la lisent.
//
//  Cas inventés (aucun nom réel). L'exemple du propriétaire : 10 000 €
//  facturés, 7 000 € de coûts, rien d'encaissé → marge sur factures 3 000 €,
//  reste à encaisser 10 000 €.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { buildGeld, margeAufRechnung, margeRechnungAnwenden, eingangsZeile, anteilDerRechnung,
  MARGE_RECHNUNG_SCHALTER } from "../../lib/geld.js";
import { margeRechnungAn } from "../../lib/margeRechnungSchalter.js";
import { emptyBlock } from "../../lib/woche.js";
import { mitStandardStammdaten } from "../../lib/stammdaten.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { rentabilitaetGesamt, firmenErgebnis, mitFirmenSeaue, lohnDatenFehlenIn } from "../../modules/statistik/firmenkosten.js";
import { inPeriode, rentabilitaetJeKunde } from "../../modules/statistik/logic.js";
import { erloesStufenJeBaustelle, rechnungsAnteil } from "../../modules/statistik/wirtschaft.js";

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
const ct = (x) => Math.round((+x || 0) * 100);

// ---------- un monde inventé : deux chantiers, une semaine d'octobre ----------
const BAU_A = "BANC-MARGE Nord";      // facturé, rien d'encaissé (l'exemple du propriétaire)
const BAU_B = "BANC-MARGE Süd";       // facturé, payé en partie
const BAU_C = "BANC-MARGE Ost";       // des coûts, aucune facture
const TAG = "05.10-11.10.26";
const anker = new Date("2026-10-20T12:00:00");
const periode = "monat";
const imZeitraum = (t) => inPeriode(t, periode, anker);

function block(titel, tagIdx, person) {
  const b = emptyBlock();
  b.titles[tagIdx] = titel;
  b.days[tagIdx] = { ...b.days[tagIdx], uhrzeit: "07:00-15:00", kunde: "BANC-Kunde" };
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[tagIdx] = { funktion: "100 SI", gemeldet: person, abgerechnet: "", auto: "" };
  return b;
}
function daten() {
  return {
    stammdaten: mitStandardStammdaten({ ma: [
      { id: "ma-1", name: "BANC Person Eins", funktion: "100 SI" },
      { id: "ma-2", name: "BANC Person Zwei", funktion: "100 SI" },
      { id: "ma-3", name: "BANC Person Drei", funktion: "100 SI" }] }),
    weeks: [{ tag: TAG, monday: new Date(2026, 9, 5).toISOString(),
      blocks: [block(BAU_A, 1, "BANC Person Eins"), block(BAU_B, 2, "BANC Person Zwei"), block(BAU_C, 3, "BANC Person Drei")] }],
  };
}
const rows = [
  // A : 10 000 € facturés, paiement en attente.
  { nr: "RE-BANC-1", baustelle: BAU_A, datum: "2026-10-07", von: "", bis: "", netto: 10000, eingNetto: 0, offen: 10000, status: "offen" },
  // B : 10 000 € facturés, 4 000 € encaissés.
  { nr: "RE-BANC-2", baustelle: BAU_B, datum: "2026-10-08", von: "", bis: "", netto: 10000, eingNetto: 4000, offen: 6000, status: "teilbezahlt" },
  // B : une facture STORNÉE — ne compte nulle part.
  { nr: "RE-BANC-3", baustelle: BAU_B, datum: "2026-10-09", von: "", bis: "", netto: 5000, eingNetto: 0, offen: 5000, status: "storniert" },
];
// Lohn mis à zéro (porte de la paie fermée) : les coûts sont EXACTEMENT les positions ci-dessous.
const geldVon = () => buildGeld(daten(), {}, { rechnreg: { rows }, lohnZaehlt: () => false });
const ST = { zuordnungen: {}, einstellungen: { kostenmodell: {} }, echterKraftstoff: new Set(), alleKosten: [
  { id: "k-a", kategorie: "material", betrag: 7000, datum: "2026-10-06", baustelle: BAU_A, verteilungsregel: "direkt" },
  { id: "k-b", kategorie: "material", betrag: 7000, datum: "2026-10-07", baustelle: BAU_B, verteilungsregel: "direkt" },
  { id: "k-c", kategorie: "material", betrag: 1500, datum: "2026-10-08", baustelle: BAU_C, verteilungsregel: "direkt" },
] };
const roh = (geld) => rentabilitaetGesamt({ geld, st: ST, periode, anker });
const zeileVon = (res, b) => res.zeilen.find((z) => z.baustelle === b);

afterEach(() => _readFromFuerBank({}));

describe("① la formule unique — l'exemple du propriétaire", () => {
  it("10 000 € facturés, 7 000 € de coûts, rien d'encaissé → 3 000 € de marge, 10 000 € à encaisser", () => {
    const m = margeAufRechnung({ fakturiert: 10000, eingegangen: 0, kosten: 7000 });
    expect(m.gewinn).toBe(3000);
    expect(m.zuKassieren).toBe(10000);
    expect(m.marge).toBe(30);
    expect(m.fakturiert).toBe(10000);
    expect(m.eingegangen).toBe(0);
  });
  it("sans facture : pas de marge en %, rien à encaisser", () => {
    const m = margeAufRechnung({ fakturiert: 0, eingegangen: 0, kosten: 1500 });
    expect(m.marge).toBeNull();
    expect(m.gewinn).toBe(-1500);
    expect(m.zuKassieren).toBe(0);
  });
  it("au centime : 0,1 + 0,2 facturés ne font pas 0,30000000000000004", () => {
    expect(margeAufRechnung({ fakturiert: 0.1 + 0.2, eingegangen: 0.1, kosten: 0 }).zuKassieren).toBe(0.2);
  });
});

describe("② l'interrupteur `wirtschaft:marge_rechnung` (AUS par défaut, ON = « ein »)", () => {
  it("le nom est celui de la fiche", () => {
    expect(MARGE_RECHNUNG_SCHALTER).toBe("wirtschaft:marge_rechnung");
    expect(lies("../../../docs/schalter/wirtschaft-marge-rechnung.md")).toContain("wirtschaft:marge_rechnung");
  });
  it("absent, autre valeur ou carte illisible : AUS", () => {
    expect(margeRechnungAn({})).toBe(false);
    expect(margeRechnungAn({ [MARGE_RECHNUNG_SCHALTER]: "an" })).toBe(false);
    expect(margeRechnungAn({ [MARGE_RECHNUNG_SCHALTER]: true })).toBe(false);
    _readFromFuerBank({});
    expect(margeRechnungAn()).toBe(false);
  });
  it("« ein » : ON, lu par readFromKarte", () => {
    expect(margeRechnungAn({ [MARGE_RECHNUNG_SCHALTER]: "ein" })).toBe(true);
    _readFromFuerBank({ [MARGE_RECHNUNG_SCHALTER]: "ein" });
    expect(margeRechnungAn()).toBe(true);
  });
});

describe("③ AUS : aucun chiffre ne bouge", () => {
  it("margeRechnungAnwenden rend le MÊME objet", () => {
    const geld = geldVon(); const res = roh(geld);
    expect(margeRechnungAnwenden(res, geld, { an: false, imZeitraum })).toBe(res);
  });
  it("l'ancien calcul reste l'encaissé : A affiche 0 € d'Erlös et −7 000 €", () => {
    const res = roh(geldVon());
    const a = zeileVon(res, BAU_A);
    expect(a.erloes).toBe(0);
    expect(a.gewinn).toBe(-7000);
    expect(a.erloesFehlt).toBe(true);
    expect(a.zuKassieren).toBeUndefined();
  });
  it("firmenErgebnis AUS = la Statistik d'avant, au centime", () => {
    _readFromFuerBank({});
    const geld = geldVon();
    const J = firmenErgebnis({ data: daten(), fin: {}, rechnreg: { rows }, st: ST, quellen: null, periode, anker, lohnZaehlt: () => false });
    const r = roh(geld);
    const stat = mitFirmenSeaue(r, { geld, sd: daten().stammdaten, quellen: null, lohnDatenFehlen: lohnDatenFehlenIn(geld, r), periode, anker });
    expect(J.res.summe).toEqual(stat.res.summe);
    expect(J.res.summe.zuKassieren).toBeUndefined();
  });
});

describe("④ ON : les deux lectures, chantier par chantier", () => {
  const an = () => { const geld = geldVon(); return { geld, res: margeRechnungAnwenden(roh(geld), geld, { an: true, imZeitraum }) }; };
  it("A (exemple du propriétaire) : marge sur factures 3 000 €, reste à encaisser 10 000 €", () => {
    const a = zeileVon(an().res, BAU_A);
    expect(a.kosten).toBe(7000);
    expect(a.fakturiert).toBe(10000);
    expect(a.erloes).toBe(10000);
    expect(a.eingegangen).toBe(0);
    expect(a.gewinn).toBe(3000);
    expect(a.marge).toBe(30);
    expect(a.zuKassieren).toBe(10000);
    expect(a.defizit).toBe(false);
    expect(a.erloesFehlt).toBe(false);
    expect(a.margeBasis).toBe("rechnung");
  });
  it("B (payée en partie, une facture stornée) : 10 000 facturés, 4 000 encaissés, 6 000 à encaisser", () => {
    const b = zeileVon(an().res, BAU_B);
    expect(b.fakturiert).toBe(10000);          // la facture stornée de 5 000 € n'entre pas
    expect(b.eingegangen).toBe(4000);
    expect(b.zuKassieren).toBe(6000);
    expect(b.gewinn).toBe(3000);
  });
  it("C (des coûts sans facture) : marge non calculable, rien à encaisser, « Erlös fehlt »", () => {
    const c = zeileVon(an().res, BAU_C);
    expect(c.fakturiert).toBe(0);
    expect(c.gewinn).toBe(-1500);
    expect(c.marge).toBeNull();
    expect(c.zuKassieren).toBe(0);
    expect(c.erloesFehlt).toBe(true);
    expect(c.defizit).toBe(false);
  });
  it("la somme : facturé − coûts, et Σ des restes à encaisser", () => {
    const s = an().res.summe;
    expect(ct(s.fakturiert)).toBe(2000000);
    expect(ct(s.eingegangen)).toBe(400000);
    expect(ct(s.zuKassieren)).toBe(1600000);
    expect(ct(s.gewinn)).toBe(ct(s.erloes) - ct(s.kosten));
    expect(ct(s.gewinn)).toBe(2000000 - 1550000);
    expect(s.erloesFehlt).toBe(1);
    expect(s.defizitaer).toBe(0);
  });
  it("une facture d'un AUTRE mois ne compte pas dans octobre (même règle que Wirtschaft)", () => {
    const geld = geldVon();
    const res = margeRechnungAnwenden(roh(geld), geld, { an: true, imZeitraum: (t) => inPeriode(t, "monat", new Date("2026-11-20T12:00:00")) });
    expect(zeileVon(res, BAU_A).fakturiert).toBe(0);
  });
  it("les coûts ne bougent pas d'un centime entre AUS et ON", () => {
    const geld = geldVon(); const aus = roh(geld); const ein = margeRechnungAnwenden(aus, geld, { an: true, imZeitraum });
    for (const z of aus.zeilen) expect(zeileVon(ein, z.baustelle).kosten).toBe(z.kosten);
    expect(ein.summe.kosten).toBe(aus.summe.kosten);
  });
});

describe("⑤ chaque écran lit la même fonction", () => {
  it("Wirtschaft (référence) : « fakturiert » et « eingegangen » = les deux lectures de la ligne", () => {
    const geld = geldVon(); const res = margeRechnungAnwenden(roh(geld), geld, { an: true, imZeitraum });
    for (const b of [BAU_A, BAU_B, BAU_C]) {
      const z = zeileVon(res, b);
      const s = erloesStufenJeBaustelle({ zeile: eingangsZeile(z), forderungen: geld.forderungen, periode, anker });
      expect(s.fakturiert.wert).toBe(z.fakturiert);
      expect(s.eingegangen.wert).toBe(z.eingegangen);
      expect(Math.round((s.fakturiert.wert - s.eingegangen.wert) * 100) / 100).toBe(z.zuKassieren);
    }
    // C : le « réalisé non facturé » reste montré par Wirtschaft.
    const c = zeileVon(res, BAU_C);
    expect(erloesStufenJeBaustelle({ zeile: eingangsZeile(c), forderungen: geld.forderungen, periode, anker }).erbrachtOffen.teile.length).toBe(1);
    const w = lies("../../modules/statistik/components/Wirtschaft.jsx");
    expect(w).toContain("erloesStufenJeBaustelle({ zeile: eingangsZeile(zeile),");
    expect(w).toContain("zeile.zuKassieren");
  });
  it("AUS : eingangsZeile rend la ligne telle quelle", () => {
    const z = { baustelle: "X", erloes: 5 };
    expect(eingangsZeile(z)).toBe(z);
  });
  it("la part d'une facture : Wirtschaft lit la règle de geld.js", () => {
    const f = { nr: "R", baustelle: "x", anteile: { X: 0.25, Y: 0.75 } };
    expect(rechnungsAnteil(f, "X")).toBe(anteilDerRechnung(f, "X"));
    expect(rechnungsAnteil({ baustelle: "X" }, "x")).toBe(1);
    expect(rechnungsAnteil({ baustelle: "X", anteile: null }, "X")).toBe(0);
    expect(lies("../../modules/statistik/wirtschaft.js")).toMatch(/return anteilDerRechnung\(r, baustelle\);/);
  });
  it("Rentabilität (Statistik) : le résultat final passe par margeRechnungAnwenden, l'écran montre le reste à encaisser", () => {
    const sb = lies("../../modules/statistik/components/StatistikBereich.jsx");
    expect(sb).toMatch(/margeRechnungAnwenden\(fertig\.res, fertig\.geld, \{ an: margeRechnungAn\(\)/);
    expect(sb).toContain("res.summe.zuKassieren");
    expect(sb).toContain("summeRow.zuKassieren");   // export PDF
  });
  it("Cockpit GF, Finanzen (App.jsx) et Zahlen-Cockpit : firmenErgebnis ON rend la marge sur factures", () => {
    _readFromFuerBank({ [MARGE_RECHNUNG_SCHALTER]: "ein" });
    const J = firmenErgebnis({ data: daten(), fin: {}, rechnreg: { rows }, st: ST, quellen: null, periode, anker, lohnZaehlt: () => false });
    expect(zeileVon(J.res, BAU_A).gewinn).toBe(3000);
    expect(zeileVon(J.res, BAU_A).zuKassieren).toBe(10000);
    expect(J.res.summe.zuKassieren).toBe(16000);
    expect(ct(J.res.summe.gewinn)).toBe(ct(J.res.summe.erloes) - ct(J.res.summe.kosten));
    expect(lies("../../modules/statistik/firmenkosten.js")).toMatch(/margeRechnungAnwenden\(res, geld, \{ an: margeRechnungAn\(\)/);
    const gf = lies("../../modules/koordination/components/GfCockpit.jsx");
    expect(gf).toContain("kennzahlen.zuKassieren = jahr.res.summe.zuKassieren");
    expect(gf).toContain("k.zuKassieren");
    expect(lies("../../modules/statistik/components/WirtschaftCockpit.jsx")).toContain("r.zuKassieren");
  });
  it("Kunden : la marge du client se déduit des lignes sur factures", () => {
    const geld = geldVon(); const res = margeRechnungAnwenden(roh(geld), geld, { an: true, imZeitraum });
    const k = rentabilitaetJeKunde(res.zeilen).gruppen.find((g) => g.kunde === "BANC-Kunde");
    expect(ct(k.erloes)).toBe(2000000);
    expect(ct(k.gewinn)).toBe(2000000 - 1550000);
  });
  it("Wirtschaftsbuch (Dokumentation) : la même porte", () => {
    expect(lies("../../modules/dokumentation/repository.js")).toMatch(/margeRechnungAnwenden\(rent, geld, \{ an: margeRechnungAn\(\)/);
  });
});
