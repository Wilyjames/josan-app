// ============================================================
//  28.10.2026 · R3.4 — LES BEFUNDE DU TEST D'ÉCRAN (Staging, ECRAN-TEST,
//  Schicht Di 03.11.2026, MA Andrei). Rentabilität 2026 : Erlös 0 · Lohn
//  348,00 · Kraftstoff 1,26 · Sonstige 17,50 · Pauschal-Umlage 64,69 →
//  Kosten 431,45 ; « Verlauf nach Monat » : 2026-10 = 1,26 €, rien d'autre.
//
//  S1  Σ des mois = Gesamt (invariant dur), mois futurs de l'année compris.
//  S2  l'Unterkunft a sa colonne, au prorata des nuits-places, et le mois
//      futur documenté (Zuordnung / versement) existe.
//  S4  la colonne Sonstige nomme ses positions ; une ligne de plan SANS
//      heures n'est pas un jour de travail pour la Pauschal-Umlage.
//  S5  un LN papier ACCEPTÉ couvre son jour dans la Wochenbilanz.
//  S6  la Frist d'une Pflicht ouverte est le premier Einsatz, pas la date
//      d'expiration de la pièce.
// ============================================================
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle } from "../logic.js";
import { kostenBewegungen, reihen } from "../wirtschaft.js";
import { kostenAusUnterkunft, unterkunftHorizont, unterkunftBelegungenAufloesen } from "../sammler.js";
import { effektiveZuordnung, offeneVorschlaege, kostenZuordnungListe } from "../logic.js";
import { lnTagGedeckt } from "../../ln/dossier.js";
import { pflichtVorEinsatzAusLage } from "../../datencenter/deckungLage.js";
import { DECKUNG } from "../../../lib/dokument/deckung.js";

const ANKER = new Date("2026-10-28T12:00:00");
const ct = (x) => Math.round(x * 100);

/** Le monde du test d'écran, réduit à ce qui fait les chiffres. */
const welt = (extra = {}) => ({
  einsaetze: [
    { id: "e-andrei", baustelle: "ECRAN-TEST", date: new Date("2026-11-03T08:00:00"),
      wi: "KW45", tag: 1, net: 480, wirk: { zaehlt: true } },
    // KW 44 : une ligne de plan créée par le testeur, SANS heures.
    { id: "e-leer", baustelle: "ECRAN-TEST", date: new Date("2026-10-27T08:00:00"),
      wi: "KW44", tag: 1, net: 0, wirk: { zaehlt: true } },
    { id: "e-x", baustelle: "ANDERE", date: new Date("2026-10-20T08:00:00"),
      wi: "KW43", tag: 1, net: 480, wirk: { zaehlt: true } },
  ],
  lohnBy: { "e-andrei": 348, "e-x": 120 },
  kostenPositionen: [
    { id: "kraftstoff:1", kategorie: "kraftstoff", betrag: 1.26, datum: "2026-10-28",
      baustelle: "ECRAN-TEST", wirkung: "direkt", quelle: "kraftstoff_anfrage" },
    { id: "eigen:1", kategorie: "verpflegung", betrag: 17.5, datum: "2026-11-03",
      baustelle: "ECRAN-TEST", wirkung: "direkt", bezeichnung: "Verpflegung Testtag" },
    { id: "vw:1", kategorie: "verwaltung", betrag: 100, datum: "2026-10-01",
      wirkung: "pauschal_tage" },
  ],
  periode: "jahr", ankerIso: ANKER, ...extra,
});

const zeile = (res, name) => res.zeilen.find((z) => z.baustelle === name);

describe("S1 · chaque centime a son mois, Σ mois = Gesamt", () => {
  it("la ligne range TOUS ses coûts sous un jour (Lohn, Kraftstoff, Sonstige, Pauschal)", () => {
    const r = rentabilitaetJeBaustelle(welt());
    for (const z of r.zeilen) {
      const summe = Object.values(z.kostenJeTag).reduce((s, x) => s + ct(x), 0);
      expect(summe, z.baustelle).toBe(ct(z.kosten));
    }
    const z = zeile(r, "ECRAN-TEST");
    expect(z.kostenJeTag["2026-11-03"], "Lohn + Verpflegung + Umlage du 03.11").toBeGreaterThan(365);
    expect(z.kostenJeTag["2026-10-28"]).toBe(1.26);
  });

  it("la série par MOIS refait le Gesamt — novembre (futur) compris", () => {
    const r = rentabilitaetJeBaustelle(welt());
    const z = zeile(r, "ECRAN-TEST");
    const s = reihen({ bewegungen: kostenBewegungen(z), achse: "monat" });
    expect(s.punkte.map((p) => p.key)).toEqual(["2026-10", "2026-11"]);
    expect(s.ohneDatum).toBe(0);
    expect(s.punkte.reduce((a, p) => a + ct(p.kosten.wert), 0)).toBe(ct(z.kosten));
    // …et par KW aussi.
    const k = reihen({ bewegungen: kostenBewegungen(z), achse: "kw" });
    expect(k.punkte.reduce((a, p) => a + ct(p.kosten.wert), 0)).toBe(ct(z.kosten));
  });

  it("un Leistungszeitraum se répartit sur ses jours ; un Lohn posé après coup part « ohne Datum »", () => {
    const r = rentabilitaetJeBaustelle(welt({ kostenPositionen: [
      { id: "q", kategorie: "fremdleistung", betrag: 100, datum: "2026-10-15", von: "2026-10-15",
        bis: "2026-11-14", baustelle: "ECRAN-TEST", wirkung: "direkt" }] }));
    const z = zeile(r, "ECRAN-TEST");
    const s = reihen({ bewegungen: kostenBewegungen(z), achse: "monat" });
    const okt = s.punkte.find((p) => p.key === "2026-10").kosten.wert;
    expect(okt, "17 jours sur 31 en octobre").toBeCloseTo(100 * 17 / 31, 1);
    const mitAgregat = { ...z, kosten: z.kosten + 50 };
    const b = kostenBewegungen(mitAgregat);
    expect(b.reduce((a, x) => a + ct(x.betrag), 0)).toBe(ct(mitAgregat.kosten));
    expect(reihen({ bewegungen: b }).ohneDatum).toBe(1);
  });
});

describe("S4 · Sonstige se nomme, la ligne vide ne pèse pas", () => {
  it("la cellule Sonstige porte ses positions (clic → Herkunft)", () => {
    const z = zeile(rentabilitaetJeBaustelle(welt()), "ECRAN-TEST");
    const h = z.herkunft.filter((x) => x.spalte === "sonstige");
    expect(h.map((x) => [x.id, x.betrag, x.datum])).toEqual([["eigen:1", 17.5, "2026-11-03"]]);
    expect(h.reduce((a, x) => a + ct(x.betrag), 0)).toBe(ct(z.sonstige));
  });

  it("une ligne de plan sans heures n'est pas un jour de travail", () => {
    const r = rentabilitaetJeBaustelle(welt());
    expect(zeile(r, "ECRAN-TEST").tage, "le 03.11 seulement").toBe(1);
    // 100 € de Verwaltung, pro Kopf & Tag : 1 jour ici, 1 jour ailleurs → 50/50.
    expect(zeile(r, "ECRAN-TEST").pauschalUmlage).toBe(50);
  });
});

describe("S2 · l'Unterkunft a sa colonne, au prorata des nuits", () => {
  const unterkunft = { unterkuenfte: [{ id: "h1", name: "Haus Test", plaetze: 4, kostenMonat: 600,
    vertragsBeginn: "2026-10-01" }] };
  const zuordnungen = [
    { id: "z1", unterkunftId: "h1", baustelle: "ECRAN-TEST", von: "2026-11-03", bis: "2026-11-04", geplant: 1 },
    { id: "z2", unterkunftId: "h1", baustelle: "ANDERE", von: "2026-11-01", bis: "2026-11-30", geplant: 1 },
  ];

  it("l'horizon atteint le dernier mois qu'une Zuordnung ou un versement nomme", () => {
    expect(unterkunftHorizont({ heute: ANKER })).toBe("2026-10");
    expect(unterkunftHorizont({ heute: ANKER, zuordnungen })).toBe("2026-11");
    expect(unterkunftHorizont({ heute: ANKER, zahlungen: [{ monat: "2026-12", betragIst: 600 }] })).toBe("2026-12");
    expect(unterkunftHorizont({ heute: ANKER, zahlungen: [{ monat: "2026-12", betragIst: 0 }] })).toBe("2026-10");
  });

  it("novembre existe, et chaque Baustelle porte SES nuits-places", () => {
    const pos = kostenAusUnterkunft(unterkunft, { bisMonat: unterkunftHorizont({ heute: ANKER, zuordnungen }),
      unterkunftZuordnungen: zuordnungen });
    const nov = pos.filter((p) => p.datum === "2026-11-01");
    const je = Object.fromEntries(nov.filter((p) => p.baustelle).map((p) => [p.baustelle, p.betrag]));
    // 32 nuits-places sur 4 × 30 : 160 € utilisés ; 2 nuits contre 30.
    expect(je["ECRAN-TEST"]).toBe(10);
    expect(je.ANDERE).toBe(150);
    expect(nov.find((p) => p.leerstand).betrag).toBe(440);

    const r = rentabilitaetJeBaustelle(welt({ kostenPositionen: pos }));
    const z = zeile(r, "ECRAN-TEST");
    expect(z.unterkunft, "sa propre colonne").toBe(10);
    expect(z.sonstige, "plus fondue dans Sonstige").toBe(0);
    expect(z.kostenJeTag["2026-11-01"], "le loyer de novembre tombe en novembre").toBe(10);
    expect(ct(z.lohn + z.kraftstoff + z.material + z.unterkunft + z.sonstige + z.pauschalUmlage)).toBe(ct(z.kosten));
  });
});

describe("S2 · la forme réelle : une Belegung legacy, sans Baustelle (« + einquartieren »)", () => {
  const unterkunft = { unterkuenfte: [{ id: "h1", name: "Haus Test", plaetze: 4, kostenMonat: 600, baustelle: "",
    vertragsBeginn: "2026-10-01",
    belegungen: [{ id: "b1", maId: "ma-andrei", name: "Andrei", von: "2026-11-02", bis: "2026-11-03" }] }] };

  it("la Belegung de novembre fait naître le mois, et prend SES nuits-places", () => {
    const bis = unterkunftHorizont({ heute: ANKER, unterkunft });
    expect(bis).toBe("2026-11");
    const nov = kostenAusUnterkunft(unterkunft, { bisMonat: bis }).filter((p) => p.datum === "2026-11-01");
    const bel = nov.find((p) => p.belegung);
    expect(bel.betrag, "2 nuits sur 4 × 30 nuits-places de 600 €").toBe(10);
    expect(bel.baustelle).toBe(null);
    expect(nov.find((p) => p.leerstand).betrag).toBe(590);
  });

  it("la Baustelle se lit dans les Schichten d'Andrei, et la Rentabilität la montre", () => {
    const einsaetze = [
      { id: "e-andrei", maId: "ma-andrei", name: "Andrei", baustelle: "ECRAN-TEST",
        date: new Date("2026-11-03T08:00:00"), wi: "KW45", tag: 1, net: 480, wirk: { zaehlt: true } },
      { id: "e-x", maId: "ma-x", name: "X", baustelle: "ANDERE",
        date: new Date("2026-11-02T08:00:00"), wi: "KW45", tag: 0, net: 480, wirk: { zaehlt: true } },
    ];
    const pos = unterkunftBelegungenAufloesen(kostenAusUnterkunft(unterkunft, { bisMonat: "2026-11" }), einsaetze);
    const bel = pos.find((p) => p.belegung);
    expect([bel.baustelle, bel.zuordnung, bel.betrag]).toEqual(["ECRAN-TEST", "automatisch", 10]);
    const r = rentabilitaetJeBaustelle({ einsaetze, lohnBy: { "e-andrei": 348 }, kostenPositionen: pos,
      periode: "jahr", ankerIso: ANKER });
    expect(zeile(r, "ECRAN-TEST").unterkunft).toBe(10);
    expect(zeile(r, "ANDERE").unterkunft, "X n'habite pas la maison").toBe(0);
    // 04.11.2026 · AUD-D17-009 : octobre (aucun occupant, 600 €) est lui aussi
    // Leerstand — il n'est plus réparti en pauschal : 590 + 600.
    expect(r.pauschal.nichtUmgelegt, "le Leerstand reste visible, non réparti").toBe(1190);
  });
});

describe("S3 · « automatisch zugeordnet » (avec le lot Kraftstoff)", () => {
  const kp = { id: "kraftstoff:a1", kategorie: "kraftstoff", betrag: 1.26, datum: "2026-11-03",
    baustelle: "ECRAN-TEST", zuordnung: "automatisch" };
  it("sans décision : la Baustelle de la source, et rien d'ouvert", () => {
    expect(effektiveZuordnung(kp, null)).toMatchObject({ baustelle: "ECRAN-TEST", status: "automatisch" });
    expect(offeneVorschlaege([kp], {})).toBe(0);
    expect(kostenZuordnungListe({ kostenPositionen: [kp] })[0].status).toBe("automatisch");
  });
  it("une décision du Statistiker garde la main", () => {
    expect(effektiveZuordnung(kp, { status: "manuell", baustelle: "ANDERE" }).baustelle).toBe("ANDERE");
    expect(offeneVorschlaege([{ ...kp, zuordnung: null }], {})).toBe(1);
  });
});

describe("S5 · un LN papier accepté est un LN", () => {
  it("croix du plan, rec accepté, ou box qui couvre le jour", () => {
    expect(lnTagGedeckt({}, "KW45", 0, 1)).toBe(false);
    expect(lnTagGedeckt({}, "KW45", 0, 1, { planX: true })).toBe(true);
    expect(lnTagGedeckt({ "KW45|0|1": { st: "geprueft" } }, "KW45", 0, 1)).toBe(true);
    expect(lnTagGedeckt({ "KW45|0|1": { st: "hochgeladen" } }, "KW45", 0, 1)).toBe(false);
    expect(lnTagGedeckt({ "KW45|0|1": { st: "abgelehnt" } }, "KW45", 0, 1)).toBe(false);
    expect(lnTagGedeckt({ "KW45|0|box": { bestaetigt: true, tage: [1, 2] } }, "KW45", 0, 1)).toBe(true);
    expect(lnTagGedeckt({ "KW45|0|box": { bestaetigt: true, tage: [2] } }, "KW45", 0, 1)).toBe(false);
  });
});

describe("S6 · la Frist est le premier Einsatz, l'expiration a son propre nom", () => {
  it("une pièce échue le 30.09 pour un Einsatz du 03.11", () => {
    const [f] = pflichtVorEinsatzAusLage({ faelle: [{ id: "p1", person: "Andrei", bezeichnung: "SIM5",
      ergebnis: DECKUNG.ABGELAUFEN, frist: "2026-09-30",
      ersteSchicht: { tag: "2026-11-03", baustelle: "ECRAN-TEST" }, schichten: [] }] });
    expect(f.frist).toBe("2026-11-03");
    expect(f.abgelaufenAm).toBe("2026-09-30");
  });
});
