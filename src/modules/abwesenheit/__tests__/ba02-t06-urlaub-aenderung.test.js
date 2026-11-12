// ============================================================
//  M1.ba-02 · T06 (FILE commune, validé par le propriétaire 12.11) — URLAUB
//  ACCORDÉ : RACCOURCIR OU ANNULER. Partie PURE (commune aux deux voies
//  d'écriture, voir RENDU) : src/modules/abwesenheit/aenderung.js.
//  Bancs du concept :
//   · solde rendu après une annulation acceptée ;
//   · jours passés refusés ;
//   · refus avec motif.
//  Interrupteur read_from["abwesenheit:aenderung_nach_genehmigung"], AUS par
//  défaut. DONNÉES FICTIVES.
// ============================================================
import { describe, it, expect } from "vitest";

const lade = () => import("../aenderung.js");
// Urlaub accordé du lundi 16.11 au vendredi 20.11.2026 (5 jours ouvrés).
const URLAUB = { id: "u-t06", typ: "urlaub", name: "Probe Mann", von: "2026-11-16", bis: "2026-11-20", status: "genehmigt" };
const KONTO = { genommen: 5, gebuchteAntraege: { "u-t06": { tage: 5, von: "2026-11-16", bis: "2026-11-20",
  tageListe: ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"] } } };
const VORHER = "2026-11-12"; // avant le congé
const MITTEN = "2026-11-18"; // le congé a commencé (16 et 17 sont passés)

describe("T06 · interrupteur", () => {
  it("abwesenheit:aenderung_nach_genehmigung, ÉTEINT par défaut ; un booléen passé l'emporte", async () => {
    const { AENDERUNG_SCHALTER, aenderungAn } = await lade();
    expect(AENDERUNG_SCHALTER).toBe("abwesenheit:aenderung_nach_genehmigung");
    expect(aenderungAn()).toBe(false);
    expect(aenderungAn(true)).toBe(true);
  });
});

describe("T06 · la demande (MA)", () => {
  it("seulement sur un Urlaub GENEHMIGT ; le motif est obligatoire", async () => {
    const { aenderungFehler } = await lade();
    expect(aenderungFehler({ ...URLAUB, status: "eingereicht" }, { art: "storno", grund: "x" }, VORHER)).toBeTruthy();
    expect(aenderungFehler({ ...URLAUB, typ: "krank" }, { art: "storno", grund: "x" }, VORHER)).toBeTruthy();
    expect(aenderungFehler(URLAUB, { art: "storno", grund: "  " }, VORHER)).toMatch(/Grund/);
    expect(aenderungFehler(URLAUB, { art: "storno", grund: "Familie" }, VORHER)).toBeNull();
    expect(aenderungFehler(URLAUB, { art: "kuerzen", von: "2026-11-16", bis: "2026-11-18", grund: "Projekt" }, VORHER)).toBeNull();
  });
  it("raccourcir reste DANS la période accordée, et change quelque chose", async () => {
    const { aenderungFehler } = await lade();
    expect(aenderungFehler(URLAUB, { art: "kuerzen", von: "2026-11-13", bis: "2026-11-18", grund: "x" }, VORHER)).toBeTruthy();
    expect(aenderungFehler(URLAUB, { art: "kuerzen", von: "2026-11-16", bis: "2026-11-23", grund: "x" }, VORHER)).toBeTruthy();
    expect(aenderungFehler(URLAUB, { art: "kuerzen", von: "2026-11-16", bis: "2026-11-20", grund: "x" }, VORHER)).toBeTruthy();
    expect(aenderungFehler(URLAUB, { art: "kuerzen", von: "2026-11-19", bis: "2026-11-17", grund: "x" }, VORHER)).toBeTruthy();
  });
  it("JOURS PASSÉS REFUSÉS : un congé commencé ne s'annule pas en entier, et ses jours passés restent", async () => {
    const { aenderungFehler } = await lade();
    expect(aenderungFehler(URLAUB, { art: "storno", grund: "x" }, MITTEN)).toMatch(/vergangen/i);
    expect(aenderungFehler(URLAUB, { art: "kuerzen", von: "2026-11-17", bis: "2026-11-19", grund: "x" }, MITTEN)).toMatch(/vergangen/i);
    expect(aenderungFehler(URLAUB, { art: "kuerzen", von: "2026-11-16", bis: "2026-11-18", grund: "x" }, MITTEN)).toBeNull();
    expect(aenderungFehler(URLAUB, { art: "kuerzen", von: "2026-11-16", bis: "2026-11-16", grund: "x" }, MITTEN)).toMatch(/vergangen/i);
  });
});

describe("T06 · la décision (bureau)", () => {
  it("REFUS AVEC MOTIF : refuser sans motif est refusé ; accepter n'en exige pas", async () => {
    const { entscheidFehler } = await lade();
    expect(entscheidFehler({ annehmen: false, grund: "" })).toMatch(/Grund/);
    expect(entscheidFehler({ annehmen: false, grund: "Personalengpass" })).toBeNull();
    expect(entscheidFehler({ annehmen: true })).toBeNull();
  });
  it("SOLDE RENDU après une annulation acceptée : les 5 jours reviennent", async () => {
    const { saldoPlan } = await lade();
    const p = saldoPlan(KONTO, URLAUB, { art: "storno" });
    expect(p).toMatchObject({ zurueck: 5, neuGebucht: 0, delta: 5, status: "storniert" });
  });
  it("raccourci 16→18 accepté : 2 jours reviennent, la période devient 16→18", async () => {
    const { saldoPlan } = await lade();
    const p = saldoPlan(KONTO, URLAUB, { art: "kuerzen", von: "2026-11-16", bis: "2026-11-18" });
    expect(p).toMatchObject({ zurueck: 5, neuGebucht: 3, delta: 2, status: "genehmigt", von: "2026-11-16", bis: "2026-11-18" });
  });
  it("pur : le compte et l'Antrag ne sont pas touchés", async () => {
    const { saldoPlan } = await lade();
    const k = JSON.stringify(KONTO), a = JSON.stringify(URLAUB);
    saldoPlan(KONTO, URLAUB, { art: "kuerzen", von: "2026-11-16", bis: "2026-11-17" });
    expect(JSON.stringify(KONTO)).toBe(k); expect(JSON.stringify(URLAUB)).toBe(a);
  });
});
