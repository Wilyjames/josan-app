// ============================================================
//  T51 · W5 — banc de la fonction PURE ntAntrag (M1.ba-01, 12.11.2026).
//  Plan : docs/T51-W5-PLAN.md §2, §6 ; décisions M1 10:04Z (§8) ; E11 du propriétaire (M1 10:58Z). SPEC §5 et §9.8.
//  Rouge sans W5 : le module ntAntrag.js n'existe pas sur la prod @41e9dfc9f7.
//  DONNÉES INVENTÉES (positions, prix, quantités, Los, Vertrag).
// ============================================================
import { describe, it, expect } from "vitest";
import { ntAntrag, ntEingabe, ntAntragDatum, ntAntragPositionen,
  NT_ANTRAG_HINWEIS, NT_ANTRAG_NULL_TEXT, NT_ANTRAG_EINGABE_FEHLER } from "../ntAntrag.js";

const PROJEKT = { vertrag: { auftraggeber: "Bahnbau Beispiel GmbH", vergabeNr: "VG-0001", massnahme: "Muster-Strecke km 1–9" },
  zeitraum: { von: "2026-01-01", bis: "2027-12-31" } };
const LOS = { id: "los_P-010", projektNr: "P-010", titel: "Los 010 Gleisbau", bestellNr: "B-4711", zeitraum: { von: "2026-03-01", bis: "2026-12-31" } };
// trois positions dans l'ordre du LV
const STAND = { positionen: [
  { nr: "01.001", kurztext: "Schotter liefern", einheit: "t", preis: 12.5, soll: 100, ist: 90, rest: 10 },
  { nr: "01.002", kurztext: "Schwelle tauschen", einheit: "St", preis: 80, soll: 40, ist: 10, rest: 30 },
  { nr: "01.003", kurztext: "Kabelkanal", einheit: "m", preis: 3.2, soll: 500, ist: 480, rest: 20 },
] };
const TRACKER = { mwst: 0.19, budget: { bisher: 10000, rest: 1200, restAnteil: 0.12, status: "ALARM" },
  positionen: {
    "01.001": { vorschlag: 40, bedarf: 55, restAnteil: 0.1, status: "ALARM" },   // J = max(40, 55) = 55
    "01.002": { vorschlag: 0, bedarf: 0, restAnteil: 0.75, status: "OK" },      // J = 0
    "01.003": { vorschlag: 230, bedarf: 12, restAnteil: 0.04, status: "ERSCHÖPFT" }, // J = 230
  } };
const bau = (extra = {}) => ntAntrag({ projekt: PROJEKT, los: LOS, stand: STAND, tracker: TRACKER, heute: "2026-11-12", ...extra });

describe("T51 W5 · J = max(R, W) — le Vorschlag vient du Tracker, il n'est pas recalculé", () => {
  it("par position : max(NT-Vorschlag, NT-Bedarf), entiers ≥ 0, dans l'ordre du LV", () => {
    const a = bau();
    expect(a.zeilen.map((z) => [z.nr, z.vorschlag])).toEqual([["01.001", 55], ["01.002", 0], ["01.003", 230]]);
  });
  it("changer R change J : la valeur est LUE, pas recalculée ; décimale → entier supérieur ; négatif → 0", () => {
    const t = { ...TRACKER, positionen: { ...TRACKER.positionen, "01.001": { vorschlag: 70.2, bedarf: -5 } } };
    expect(ntAntrag({ projekt: PROJEKT, los: LOS, stand: STAND, tracker: t, heute: "2026-11-12" }).zeilen[0].vorschlag).toBe(71);
  });
});

describe("T51 W5 · K et L — la saisie surcharge le Vorschlag ; K = 0 refuse (décision M1 §8-1)", () => {
  it("K vide → L = J ; K saisi → L = K (virgule allemande lue)", () => {
    const a = bau({ eingaben: { "01.001": "", "01.003": "12,5" } });
    expect(a.zeilen[0]).toMatchObject({ eingabe: null, antrag: 55 });
    expect(a.zeilen[2]).toMatchObject({ eingabe: 12.5, antrag: 12.5 });
  });
  it("K = 0 → position REFUSÉE « Menge 0 – kein Nachtrag », L = M = 0, absente du registre", () => {
    const a = bau({ eingaben: { "01.001": "0" } });
    expect(a.zeilen[0]).toMatchObject({ refus: NT_ANTRAG_NULL_TEXT, antrag: 0, betrag: 0, beantragt: false });
    expect(ntAntragPositionen(a).map((p) => p.nr)).toEqual(["01.003"]);
  });
  it("K négatif ou texte → rejeté avec un message ; le Antrag n'est pas « fertig »", () => {
    expect(ntEingabe("-3")).toEqual({ wert: null, fehler: NT_ANTRAG_EINGABE_FEHLER });
    expect(ntEingabe("viel")).toEqual({ wert: null, fehler: NT_ANTRAG_EINGABE_FEHLER });
    const a = bau({ eingaben: { "01.002": "abc" } });
    expect(a.fehler).toEqual([`01.002: ${NT_ANTRAG_EINGABE_FEHLER}`]);
    expect(a.fertig).toBe(false);
  });
});

describe("T51 W5 · sommes — M = Preis × L ; netto, MwSt, brutto ; Budget neu", () => {
  it("M33 = Σ M, M34 = netto × MwSt, M35 = netto + MwSt, M12 = bisher + netto", () => {
    const a = bau();
    // 55 × 12,50 = 687,50 ; 0 ; 230 × 3,20 = 736,00 → netto 1423,50 ; MwSt 270,47 ; brutto 1693,97
    expect(a.zeilen.map((z) => z.betrag)).toEqual([687.5, 0, 736]);
    expect(a.summen).toEqual({ netto: 1423.5, mwstSatz: 0.19, mwst: 270.47, brutto: 1693.97 });
    expect(a.budget).toEqual({ bisher: 10000, rest: 1200, restAnteil: 0.12, status: "ALARM", neu: 11423.5 });
  });
  it("le taux de MwSt vient du Tracker (W6) ; sans réglage, 0,19", () => {
    expect(ntAntrag({ projekt: PROJEKT, los: LOS, stand: STAND, tracker: { ...TRACKER, mwst: 0.07 }, heute: "2026-11-12" }).summen.mwst).toBe(99.65);
    expect(ntAntrag({ projekt: PROJEKT, los: LOS, stand: STAND, tracker: { positionen: TRACKER.positionen }, heute: "2026-11-12" }).summen.mwstSatz).toBe(0.19);
  });
  it("% Rest et status de la position viennent du Tracker (W2) ; sans lui, % Rest = rest / soll et status vide", () => {
    const a = ntAntrag({ projekt: PROJEKT, los: LOS, stand: STAND, heute: "2026-11-12" });
    expect(a.zeilen.map((z) => [z.restAnteil, z.status])).toEqual([[0.1, ""], [0.75, ""], [0.04, ""]]);
    expect(a.summen.netto).toBe(0);   // sans Tracker : aucun Vorschlag, aucun montant inventé
  });
});

describe("T51 W5 · en-tête — Vertrag du projet, données DU LOS, numéros (E10)", () => {
  it("C6–C8 du Vertrag ; C9–C12 du Los (pas le Zeitraum du projet) ; « — » pour un champ vide", () => {
    const k = bau().kopf;
    expect(k).toMatchObject({ auftraggeber: "Bahnbau Beispiel GmbH", vergabeNr: "VG-0001", massnahme: "Muster-Strecke km 1–9",
      projektNr: "P-010", projekt: "Los 010 Gleisbau", bestellNr: "B-4711", zeitraum: { von: "2026-03-01", bis: "2026-12-31" } });
    expect(ntAntrag({ projekt: {}, los: { projektNr: "P-011" }, stand: STAND, heute: "2026-11-12" }).kopf)
      .toMatchObject({ auftraggeber: "—", bestellNr: "—", projekt: "—" });
  });
  it("Nachtrag-Nr. = numéro de l'app ; « Nr. beim Auftraggeber » à côté, saisi ou déjà sur le Nachtrag", () => {
    expect(bau({ nachtrag: { nr: "N-007", status: "erfasst" }, nrKunde: "AG-NT-3" }).kopf).toMatchObject({ nachtragNr: "N-007", nrKunde: "AG-NT-3" });
    expect(bau({ nachtrag: { nr: "N-007", status: "erfasst", nrKunde: "AG-NT-9" } }).kopf.nrKunde).toBe("AG-NT-9");
    expect(bau().kopf).toMatchObject({ nachtragNr: null, nrKunde: null });
  });
  it("la note B34 accompagne le Antrag, mot pour mot", () => {
    expect(bau().hinweis).toBe(NT_ANTRAG_HINWEIS);
    expect(NT_ANTRAG_HINWEIS).toMatch(/^Vorschlag = größerer Wert/);
  });
});

describe("T51 W5 · la date (E11, décision DÉFINITIVE du propriétaire) — brouillon au jour, figée au premier PDF", () => {
  it("brouillon (aucun PDF) : la date du jour FOURNIE, provisoire ; deux jours différents → deux dates", () => {
    expect(ntAntragDatum({ status: "pruefung" }, "2026-11-12")).toEqual({ datum: "2026-11-12", vorlaeufig: true });
    expect(ntAntragDatum({ status: "pruefung" }, "2026-11-14")).toEqual({ datum: "2026-11-14", vorlaeufig: true });
    expect(ntAntragDatum(null, "2026-11-12").vorlaeufig).toBe(true);
  });
  it("antragDatum posé par le premier PDF : la MÊME date à J+2 et à J+30, quel que soit le statut", () => {
    const n = { status: "pruefung", antragDatum: "2026-11-12" };
    expect(ntAntragDatum(n, "2026-11-14")).toEqual({ datum: "2026-11-12", vorlaeufig: false });
    expect(ntAntragDatum({ ...n, status: "genehmigt" }, "2026-12-12")).toEqual({ datum: "2026-11-12", vorlaeufig: false });
    expect(bau({ nachtrag: { ...n, nr: "N-001" }, heute: "2026-12-12" }).kopf).toMatchObject({ datum: "2026-11-12", datumVorlaeufig: false });
  });
  it("le circuit ne fige rien : eingereicht SANS antragDatum reste provisoire ; un antragDatum vide aussi", () => {
    expect(ntAntragDatum({ status: "eingereicht" }, "2026-11-12")).toEqual({ datum: "2026-11-12", vorlaeufig: true });
    expect(ntAntragDatum({ status: "erfasst", antragDatum: "  " }, "2026-11-12")).toEqual({ datum: "2026-11-12", vorlaeufig: true });
  });
  it("en-tête : le jour fourni tant qu'aucun PDF n'est sorti ; un horodatage se réduit au jour", () => {
    expect(bau({ nachtrag: { nr: "N-002", status: "eingereicht" }, heute: "2026-11-20" }).kopf).toMatchObject({ datum: "2026-11-20", datumVorlaeufig: true });
    expect(ntAntragDatum({ antragDatum: "2026-11-12T09:00:00Z" }, "2026-11-20").datum).toBe("2026-11-12");
    expect(ntAntragDatum({}, "2026-11-20T23:59:00").datum).toBe("2026-11-20");
  });
});

describe("T51 W5 · « Ins Register übernehmen » — les positions qui partent", () => {
  it("une position par ligne L > 0, avec sa Menge du Antrag ; rien de plus", () => {
    expect(ntAntragPositionen(bau({ eingaben: { "01.003": "100" } }))).toEqual([
      { nr: "01.001", kurztext: "Schotter liefern", einheit: "t", preis: 12.5, menge: 55 },
      { nr: "01.003", kurztext: "Kabelkanal", einheit: "m", preis: 3.2, menge: 100 },
    ]);
  });
  it("un Antrag sans aucune ligne demandée n'est pas « fertig »", () => {
    expect(bau({ eingaben: { "01.001": "0", "01.003": "0" } }).fertig).toBe(false);
    expect(bau().fertig).toBe(true);
  });
});
