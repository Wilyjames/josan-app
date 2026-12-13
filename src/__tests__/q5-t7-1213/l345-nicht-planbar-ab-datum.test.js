// ============================================================
//  t7 · Q5 (13.12.2026) — tableau final, ligne 345 (concept ch. 13 : « Nachweis, TÜV ou Führerschein qui expire →
//  Einsatzleitung : la personne ou le véhicule n'est plus planifiable à partir de la date »).
//  Le contre-audit l'avait notée PARTIEL : la règle existe, mais aucun banc ne la prouvait À LA DATE pour un Nachweis.
//  Ce banc la prouve sur la vraie porte (einsatzsteuerung/logic.js#darfEingeplantWerden, décision « REVUE E0 » :
//  les papiers sont jugés au jour de LA SCHICHT, pas à aujourd'hui). Pur, sans réseau. DONNÉES INVENTÉES.
//   ① jusqu'au dernier jour valide : planifiable ; dès le lendemain : refus DOKUMENT, avec la date du dossier ;
//   ② peu importe la date d'aujourd'hui : la Schicht lointaine est jugée à SA date (pas à l'horloge) ;
//   ③ le Nachweis d'une autre fonction ne ferme pas ; une pièce valable ensuite rouvre ;
//   ④ Führerschein et TÜV : l'avertissement « à partir de la date » est prouvé par
//      src/__tests__/audit-l6/l6-v2-fahrer-fuehrerschein-warnung.test.js ③ et v3-f2-plan-flotte.test.js ③ (joués avec ce banc).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { darfEingeplantWerden, SPERRE } from "../../modules/einsatzsteuerung/logic.js";

const SIPO = { id: "t-sipo", name: "Prüfungsschein 100 SI Sicherungsposten", kategorie: "pruefung", voraussetzungFuerFunktionen: ["100"] };
const HS = { id: "t-hs", name: "Prüfungsschein 200 HELFER Helfer", kategorie: "pruefung", voraussetzungFuerFunktionen: ["200"] };
const TYPEN = [SIPO, HS];
const geprueft = { status: "geprueft", wer: "Verwaltung", am: "2026-01-10T09:00:00.000Z" };
const MA = { id: "m-q5", name: "Muster Q5", start: "Musterstadt" };
const SD = { mitarbeiter: [MA] };
const dok = (typ, ablaufAm, id = `d-${typ.id}-${ablaufAm}`) => ({ id, mitarbeiterId: MA.id, typId: typ.id, ausgestelltAm: "2026-01-15", ablaufAm, deletedAt: null, pruefung: geprueft });
const DOKS = [dok(SIPO, "2026-12-20"), dok(HS, "2027-12-31")];
const K = (doks = DOKS) => ({ maDokumente: doks, dokumentTypen: TYPEN, maFunktionen: { [MA.id]: ["100 SI", "200 HELFER"] }, stammdaten: SD });
const tuer = (datum, funktion = "100 SI", doks) => darfEingeplantWerden(MA, { datum, funktion }, K(doks));

afterEach(() => { vi.useRealTimers(); });

describe("Q5 · ligne 345 — nicht planbar ab dem Ablaufdatum (Nachweis)", () => {
  it("① planifiable jusqu'au dernier jour valide ; dès le lendemain, refus DOKUMENT avec la date du dossier", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-13T09:00:00Z"));
    expect(tuer("2026-12-19").erlaubt).toBe(true);
    expect(tuer("2026-12-20").erlaubt).toBe(true);
    const r = tuer("2026-12-21");
    expect(r.erlaubt).toBe(false);
    const g = r.gruende.find((x) => x.code === SPERRE.DOKUMENT);
    expect(g, JSON.stringify(r.gruende)).toBeTruthy();
    expect(g.ablaufAm).toBe("2026-12-20");
    expect(tuer("2027-03-01").erlaubt).toBe(false);
  });

  it("② jugée à la date de la Schicht, pas à l'horloge : aujourd'hui valable, la Schicht d'après l'échéance est fermée", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-01T09:00:00Z"));   // trois semaines avant l'échéance
    expect(tuer("2026-12-02").erlaubt).toBe(true);
    expect(tuer("2026-12-22").erlaubt).toBe(false);
    vi.setSystemTime(new Date("2026-12-25T09:00:00Z"));                      // après l'échéance : un jour passé reste jugé à SA date
    expect(tuer("2026-12-18").erlaubt).toBe(true);
  });

  it("③ le Nachweis d'une autre fonction ne ferme pas ; une pièce valable ensuite rouvre", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-13T09:00:00Z"));
    expect(tuer("2026-12-21", "200 HELFER").erlaubt).toBe(true);
    expect(tuer("2026-12-21", "100 SI", [...DOKS, dok(SIPO, "2028-06-30", "d-neu")]).erlaubt).toBe(true);
  });
});
