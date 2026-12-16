// V2 · T-C · Lits nuit par nuit (R06, R42, R43, retrait d'un lit) et coût après réservation (9.6, R60, R19).
import { describe, it, expect } from "vitest";
import { naechteDecken, kostenNachBuchung, summe, betragLesen } from "../index.js";
import { buchungenAusUnterkuenften } from "../lesen/unterkunft.js";
import { pruefeVerdikt } from "../../kern/index.js";

const Q = { unterkunft: "gelesen" };
const fuenf = (personen) => ({ engagementId: "C", personen, anreise: "2026-12-15", abreise: "2026-12-20", ort: "Musterstadt" });

describe("R42 — une personne, cinq nuits", () => {
  it("une réservation d'une nuit → 1 sur 5 ; tâche de recherche, zu_bestaetigen", () => {
    const r = naechteDecken({ bedarf: fuenf(["P"]), buchungen: [{ id: "b1", hausId: "H", bettId: "H:B1", person: "P", anreise: "2026-12-15", abreise: "2026-12-16" }], quellen: Q });
    expect([r.gedeckt, r.noetig, r.offen]).toEqual([1, 5, 4]);
    expect(r.verdikt.zustand).toBe("zu_bestaetigen");
    expect(pruefeVerdikt(r.verdikt).ok).toBe(true);
    expect(r.suchAuftrag).toMatchObject({ art: "bett_suchen", anreise: "2026-12-16", abreise: "2026-12-20", naechte: 4, personen: 1, zustand: "zu_bestaetigen" });
    expect(r.suchAuftrag.text).toMatch(/Josan bucht nicht selbst/);
  });
  it("un séjour qui se termine à l'arrivée ne couvre rien", () => {
    const r = naechteDecken({ bedarf: fuenf(["P"]), buchungen: [{ id: "b0", hausId: "H", person: "P", anreise: "2026-12-10", abreise: "2026-12-15" }] });
    expect(r.gedeckt).toBe(0);
  });
});

describe("R06 — quatre personnes, cinq nuits, une nuitée prouvée", () => {
  it("20 nécessaires, 1 couverte, 19 à traiter", () => {
    const r = naechteDecken({ bedarf: fuenf(["P1", "P2", "P3", "P4"]), buchungen: [{ id: "b1", hausId: "H", person: "P1", anreise: "2026-12-15", abreise: "2026-12-16" }] });
    expect([r.noetig, r.gedeckt, r.offen]).toEqual([20, 1, 19]);
  });
});

describe("R43 — même lit, annulation, chambre sans répartition", () => {
  const bedarf = { engagementId: "C", personen: ["P1", "P2"], anreise: "2026-12-15", abreise: "2026-12-16" };
  const buchungen = [
    { id: "b1", hausId: "H", bettId: "H:X", person: "P1", anreise: "2026-12-15", abreise: "2026-12-16" },
    { id: "b2", hausId: "H", bettId: "H:X", person: "P2", anreise: "2026-12-15", abreise: "2026-12-16" },
    { id: "b3", hausId: "H", bettId: "H:Y", person: "P2", anreise: "2026-12-15", abreise: "2026-12-16", storniert: true },
    { id: "b4", hausId: "H2", plaetze: 1, anreise: "2026-12-15", abreise: "2026-12-16" },
  ];
  it("aucun lit attribué deux fois ; annulation exclue ; capacité ≠ affectation prouvée", () => {
    const r = naechteDecken({ bedarf, buchungen, quellen: Q });
    expect(r.gedeckt).toBe(1);
    expect(r.konflikte).toEqual([{ nacht: "2026-12-15", bett: "H:X", schon: "P1", person: "P2", buchung: "b2" }]);
    expect(r.ausgeschlossen).toEqual(["b3"]);
    expect(r.kapazitaetOhneName).toBe(1);
    expect(r.verdikt.zustand).toBe("zu_bestaetigen");
    expect(r.verdikt.gruende[0].text).toMatch(/Zuordnung noch nicht belegt/);
  });
});

describe("Retirer un lit : TOUTES ses nuits tombent", () => {
  it("le lit H:B1 couvrait 5 nuits ; retiré → 0 sur 5", () => {
    const b = [{ id: "b1", hausId: "H", bettId: "H:B1", person: "P", anreise: "2026-12-15", abreise: "2026-12-20" }];
    expect(naechteDecken({ bedarf: fuenf(["P"]), buchungen: b }).gedeckt).toBe(5);
    const r = naechteDecken({ bedarf: fuenf(["P"]), buchungen: b, ohneBetten: ["H:B1"] });
    expect([r.gedeckt, r.offen]).toEqual([0, 5]);
    expect(r.entfallen).toEqual(["b1"]);
    expect(r.fehlendNaechte).toEqual(["2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19"]);
  });
  it("lecteur : une Belegung de l'app (bis INCLUS) devient abreise = bis + 1", () => {
    const b = buchungenAusUnterkuenften([{ id: "H", belegungen: [{ id: "x", maId: "P", bett: "B1", von: "2026-12-15", bis: "2026-12-19" }] }]);
    expect(b[0]).toMatchObject({ bettId: "H:B1", anreise: "2026-12-15", abreise: "2026-12-20", offen: false });
    expect(naechteDecken({ bedarf: fuenf(["P"]), buchungen: b }).gedeckt).toBe(5);
  });
});

describe("Coût après réservation (Testdaten du ch. 09)", () => {
  const T = (id, betrag) => ({ id, betrag, quelle: "Testdaten" });
  const P1rev = [T("E-A", 320), T("V-L", 90), T("Bett-C2", 70)];
  const P0 = [T("E-A", 320)];
  it("R19 / R60 — lit à 70 € : P1 = 480 €, hausse 15 €, mandat 470 € dépassé de 10 €", () => {
    const k = kostenNachBuchung({ plan: P1rev, referenz: P0, initial: [T("E-A", 320), T("V-L", 90), T("Bett-C2", 55)], mandat: { betrag: 470, quelle: "Testdaten" } });
    expect(k.plan.bekannt).toBe(480);
    expect(k.erhoehung).toBe(15);
    expect(k.mandat).toMatchObject({ ueberschritten: true, um: 10, neueFreigabeNoetig: true });
    expect(k.gegenInitialEntscheidung).toBe(160);
  });
  it("9.6 — annulation gratuite : repli 320 €, poursuivre coûte 160 € ; 90 € dus : repli 410 €, poursuivre 70 €", () => {
    const frei = kostenNachBuchung({ plan: P1rev, referenz: P0, storno: [T("V-L-Storno", 0)] });
    expect([frei.rueckzugJetzt, frei.vermeidbarJetzt]).toEqual([320, 160]);
    const dus = kostenNachBuchung({ plan: P1rev, referenz: P0, storno: [T("V-L-Storno", 90)] });
    expect([dus.rueckzugJetzt, dus.vermeidbarJetzt]).toEqual([410, 70]);
    expect(dus.text).toEqual(["480 € modellierte Mehrkosten, +160 € gegenüber dem Plan ohne das neue Engagement.", "Rückzug jetzt: 410 €.", "Weitermachen kostet jetzt +70 €."]);
  });
  it("prix sans source → « nicht gemessen », jamais 0 ; prix de l'app cité par table + colonne", () => {
    const s = summe([{ id: "x", betrag: 90 }, { id: "u", betrag: 1200, quelle: { tabelle: "unterkuenfte", spalte: "kosten_monat" } }]);
    expect(s).toMatchObject({ bekannt: 1200, fehlend: ["x"], vollstaendig: false, quellen: ["unterkuenfte.kosten_monat"] });
    expect(s.text).toBe("1200 € bekannt, 1 Betrag nicht gemessen (Summe unvollständig)");
    expect(betragLesen({ betrag: 0 })).toBeNull();
    const k = kostenNachBuchung({ plan: [{ id: "V-L" }], referenz: P0 });
    expect(k.gegenInitialEntscheidung).toBeNull();
    expect(k.vermeidbarJetzt).toBeNull();
  });
});
