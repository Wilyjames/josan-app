// ============================================================
//  WORTLAUT 271 — « ajoute a mon concept le 4. et le 5..et execute le ».
//  Concept Unterkunft et Tankgeld §10 : ④ la mémoire des bons logements,
//  ⑤ l'économie prévue contre l'économie réelle.
//
//  DEUX ÉTAGES : UNIT sur erfahrung.js ; KETTE sur la vraie porte
//  `unterkunftEntscheidungRepository` (la prévision gardée, le retour de fin
//  de séjour et ses refus), relue par la vraie mémoire.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { bekannteUnterkuenfte, preisProNachtAus, naeheZwischen, prognoseAusDossier,
  istBilanz, bilanzGesamt } from "../erfahrung.js";
import { unterkunftEntscheidungRepository } from "../repository.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const ADR = {
  "P-271-BS-A": "Industriestr. 1, 68159 Mannheim",
  "P-271-BS-B": "Hafenstr. 9, 68159 Mannheim",
  "P-271-BS-C": "Ringstr. 3, 68723 Schwetzingen",
  "P-271-BS-FERN": "Hauptstr. 2, 10115 Berlin",
};
const E = (o) => ({ id: o.id, wahl: "unterkunft", zurueckgenommen: false, mitarbeiterName: "P-271-MA",
  baustelle: "P-271-BS-A", von: "2099-09-07", bis: "2099-09-11", angebotName: "P-271-PENSION",
  quelle: "Booking", lien: "https://www.booking.com/hotel/p-271", kostenEuro: 240, naechte: 4, ...o });

describe("271 ④ · UNIT — la mémoire des bons logements", () => {
  it("① le prix par nuit se déduit du coût et des nuits ; sans l'un d'eux, inconnu", () => {
    expect(preisProNachtAus(E({ id: "a" }))).toBe(60);
    expect(preisProNachtAus(E({ id: "a", naechte: null }))).toBeNull();
  });

  it("② la proximité se lit aux adresses de Baustelle : même nom, même PLZ, même région, sinon rien", () => {
    expect(naeheZwischen("P-271-BS-A", "P-271-BS-A", ADR)).toBe("gleiche_baustelle");
    expect(naeheZwischen("P-271-BS-A", "P-271-BS-B", ADR)).toBe("gleicher_ort");
    expect(naeheZwischen("P-271-BS-A", "P-271-BS-C", ADR)).toBe("region");
    expect(naeheZwischen("P-271-BS-A", "P-271-BS-FERN", ADR)).toBeNull();
    expect(naeheZwischen("P-271-BS-A", "P-271-OHNE", ADR), "adresse inconnue : pas de proposition").toBeNull();
  });

  it("③ la même Baustelle d'abord, puis le même endroit ; un logement lointain n'est pas proposé", () => {
    const liste = [
      E({ id: "1", angebotName: "P-271-NAH", baustelle: "P-271-BS-B" }),
      E({ id: "2", angebotName: "P-271-GLEICH", baustelle: "P-271-BS-A" }),
      E({ id: "3", angebotName: "P-271-BERLIN", baustelle: "P-271-BS-FERN" }),
    ];
    const b = bekannteUnterkuenfte({ entscheidungen: liste, baustelle: "P-271-BS-A", baustellenAdr: ADR });
    expect(b.map((x) => x.name)).toEqual(["P-271-GLEICH", "P-271-NAH"]);
    expect(b[0].preisProNacht).toBe(60);
    expect(b[0].lien).toContain("booking.com");
  });

  it("④ « nicht wieder » au dernier séjour écarte le logement, même si un séjour plus ancien était bon", () => {
    const liste = [
      E({ id: "alt", von: "2099-08-03", bis: "2099-08-07", rueckblick: { wieder: true } }),
      E({ id: "neu", rueckblick: { wieder: false, notiz: "Heizung kaputt" } }),
    ];
    expect(bekannteUnterkuenfte({ entscheidungen: liste, baustelle: "P-271-BS-A", baustellenAdr: ADR })).toEqual([]);
  });

  it("⑤ plusieurs séjours au même endroit : un seul logement, compté, avec le dernier prix connu", () => {
    const liste = [
      E({ id: "1", von: "2099-08-03", bis: "2099-08-07", kostenEuro: 200 }),
      E({ id: "2", kostenEuro: 280, rueckblick: { wieder: true, notiz: "ruhig, Parkplatz" } }),
    ];
    const [b] = bekannteUnterkuenfte({ entscheidungen: liste, baustelle: "P-271-BS-A", baustellenAdr: ADR });
    expect(b.anzahl).toBe(2);
    expect(b.preisProNacht).toBe(70);
    expect(b.wieder).toBe(true);
    expect(b.notiz).toBe("ruhig, Parkplatz");
    expect(b.letzterAufenthalt).toBe("2099-09-11");
  });

  it("⑥ une décision retirée ou une route gardée ne sont pas des logements", () => {
    const liste = [E({ id: "r", zurueckgenommen: true }), E({ id: "f", wahl: "fahrt" })];
    expect(bekannteUnterkuenfte({ entscheidungen: liste, baustelle: "P-271-BS-A", baustellenAdr: ADR })).toEqual([]);
  });
});

describe("271 ⑤ · UNIT — l'économie prévue contre l'économie réelle", () => {
  const TAG = "p-271-kw37";
  const weeks = [{ tag: TAG, monday: "2099-09-07T12:00:00", blocks: [] }];
  const an = (d, betrag, o = {}) => ({ id: `t${d}`, maId: "", name: "P-271-MA", status: "ausgezahlt",
    schichtId: `${TAG}_0_${d}_0`, schichtInfo: { baustelle: "P-271-BS-A" },
    betragVorschlag: betrag, betragFreigegeben: betrag, ...o });
  const PROG = { pendelnEuro: 437.5, anAbreiseEuro: 87.5, unterkunftEuro: 240, mitUnterkunftEuro: 327.5,
    ersparnisEuro: 110, quelle: "tank", tage: 5 };

  it("⑦ la prévision se tire du dossier : le Tank réel d'un jour d'abord, la règle de trajet sinon", () => {
    const p = prognoseAusDossier({ tank: { bekannt: true, pendelnEuro: 437.5, anAbreiseEuro: 87.5 },
      tageInFolge: { laenge: 5 } }, 240);
    expect(p).toEqual(PROG);
    const r = prognoseAusDossier({ fahrt: { betrag: 1200 }, anAbreise: { betrag: 240 }, tageInFolge: { laenge: 5 } }, 315);
    expect(r.quelle).toBe("regel");
    expect(r.ersparnisEuro).toBe(645);
    expect(prognoseAusDossier({ fahrt: { betrag: null } }, 315), "sans montant de route, pas de prévision").toBeNull();
  });

  it("⑧ séjour terminé : Tank payé et coût réel contre la prévision, et l'écart se chiffre", () => {
    const e = E({ id: "b", schritt: "beendet", prognose: PROG, istUnterkunftEuro: 260 });
    const b = istBilanz({ entscheidung: e, anfragen: [an(0, 45), an(4, 45)], weeks, heute: "2099-09-20" });
    expect(b.fertig).toBe(true);
    expect(b.tankIstEuro).toBe(90);
    expect(b.unterkunftIstEuro).toBe(260);
    expect(b.istGesamtEuro).toBe(350);
    expect(b.ersparnisIstEuro, "437,50 − 350").toBe(87.5);
    expect(b.abweichungEuro, "87,50 − 110").toBe(-22.5);
    expect(b.text).toContain("bleibt eine Schätzung");
  });

  it("⑨ avant « Aufenthalt beendet », pas de bilan ; sans coût réel saisi, le coût de l'offre, et il est nommé", () => {
    expect(istBilanz({ entscheidung: E({ id: "c", schritt: "gebucht", prognose: PROG }), anfragen: [], weeks }).fertig)
      .toBe(false);
    const b = istBilanz({ entscheidung: E({ id: "d", schritt: "beendet", prognose: PROG }), anfragen: [], weeks });
    expect(b.unterkunftQuelle).toBe("angebot");
    expect(b.unterkunftIstEuro).toBe(240);
  });

  it("⑩ la route gardée : Tank prévu contre Tank payé, une fois la période passée", () => {
    const e = E({ id: "f", wahl: "fahrt", prognose: { ...PROG }, bis: "2099-09-11" });
    const b = istBilanz({ entscheidung: e, anfragen: [0, 1, 2, 3, 4].map((d) => an(d, 95)), weeks, heute: "2099-09-20" });
    expect(b.fertig).toBe(true);
    expect(b.tankIstEuro).toBe(475);
    expect(b.abweichungEuro, "475 − 437,50").toBe(37.5);
    expect(istBilanz({ entscheidung: e, anfragen: [], weeks, heute: "2099-09-10" }).fertig).toBe(false);
  });

  it("⑪ le bilan d'ensemble ne compte que les séjours terminés qui ont une prévision", () => {
    const g = bilanzGesamt([
      { art: "unterkunft", fertig: true, ersparnisGeplantEuro: 110, ersparnisIstEuro: 87.5 },
      { art: "unterkunft", fertig: false, ersparnisGeplantEuro: 50, ersparnisIstEuro: 40 },
      { art: "unterkunft", fertig: true, ersparnisGeplantEuro: null, ersparnisIstEuro: null },
      { art: "fahrt", fertig: true, abweichungEuro: 37.5 },
    ]);
    expect(g.unterkunft).toEqual({ anzahl: 1, geplantEuro: 110, istEuro: 87.5 });
    expect(g.fahrt).toEqual({ anzahl: 1, mehrAlsGeplantEuro: 37.5 });
  });
});

describe("271 · KETTE — la vraie porte, relue par la vraie mémoire", () => {
  const R = unterkunftEntscheidungRepository;
  const D = { mitarbeiterName: "P-271-MA", baustelle: "P-271-BS-A", von: "2099-09-07", bis: "2099-09-11",
    wahl: "unterkunft", entschiedenVon: "P-271-DISPO", angebotName: "P-271-PENSION", quelle: "Booking",
    kostenEuro: 240, naechte: 4 };

  it("⑫ la prévision est gardée telle quelle, nettoyée de tout ce qui n'est pas un nombre", async () => {
    const e = await R.entscheidungFesthalten({ ...D, prognose: { pendelnEuro: "437.5", anAbreiseEuro: 87.5,
      unterkunftEuro: 240, mitUnterkunftEuro: 327.5, ersparnisEuro: 110, quelle: "tank", tage: 5, fremd: "<script>" } },
    "P-271-DISPO");
    expect(e.prognose).toEqual({ pendelnEuro: 437.5, anAbreiseEuro: 87.5, unterkunftEuro: 240,
      mitUnterkunftEuro: 327.5, ersparnisEuro: 110, tage: 5, quelle: "tank" });
  });

  it("⑬ le retour se refuse avant la fin du séjour, et « nicht wieder » exige un motif", async () => {
    const e = await R.entscheidungFesthalten(D, "P-271-DISPO");
    await expect(R.rueckblickSetzen({ id: e.id, wieder: true })).rejects.toThrow(/beendet/);
    await R.schrittSetzen({ id: e.id, schritt: "gebucht", akteur: "P-271-DISPO" });
    await R.schrittSetzen({ id: e.id, schritt: "beendet", akteur: "P-271-DISPO" });
    await expect(R.rueckblickSetzen({ id: e.id })).rejects.toThrow(/ja oder nein/);
    await expect(R.rueckblickSetzen({ id: e.id, wieder: false })).rejects.toThrow(/Grund/);
    await expect(R.rueckblickSetzen({ id: e.id, wieder: true, istUnterkunftEuro: -5 })).rejects.toThrow(/ab 0/);
  });

  it("⑭ « wieder » garde le logement dans la mémoire ; « nicht wieder » l'en retire", async () => {
    const e = await R.entscheidungFesthalten(D, "P-271-DISPO");
    await R.schrittSetzen({ id: e.id, schritt: "gebucht", akteur: "P-271-DISPO" });
    await R.schrittSetzen({ id: e.id, schritt: "beendet", akteur: "P-271-DISPO" });
    const gut = await R.rueckblickSetzen({ id: e.id, wieder: true, notiz: "ruhig", istUnterkunftEuro: 260,
      akteur: "P-271-DISPO" });
    expect(gut.istUnterkunftEuro).toBe(260);
    let mem = bekannteUnterkuenfte({ entscheidungen: await R.liste(), baustelle: "P-271-BS-B", baustellenAdr: ADR });
    expect(mem.map((m) => m.name)).toEqual(["P-271-PENSION"]);
    await R.rueckblickSetzen({ id: e.id, wieder: false, notiz: "Lärm in der Nacht", akteur: "P-271-DISPO" });
    mem = bekannteUnterkuenfte({ entscheidungen: await R.liste(), baustelle: "P-271-BS-B", baustellenAdr: ADR });
    expect(mem).toEqual([]);
  });
});
