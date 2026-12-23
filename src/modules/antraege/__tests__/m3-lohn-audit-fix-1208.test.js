// ============================================================
//  M3 · 08.12.2026 — AUDIT LOHN, CÔTÉ VORSCHUSS (n°1, 2, 16, 22, 27) — n°2 : le mois du Ausweg passe par `lohnabzugZielMonat` même sous AUS.
//  Rien ici ne touche un montant : on mesure le MOIS choisi, les refus, et
//  l'échéance de la tranche suivante. Semis au préfixe de banc, aucun nom réel.
// ============================================================
import { describe, it, expect, beforeEach, beforeAll, afterAll, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-09-13T09:00:00.000Z")); });
afterAll(() => { vi.useRealTimers(); });

import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { AUDIT_FIX_1208_SCHALTER } from "../../lohn/auditFix1208.js";
import { abzugBestaetigenMitAusweg } from "../../lohn/abzugFolgeMonat.js";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");
const { abschlussRepository } = await import("../../abschluss/repository.js");

const MA = { id: "p-m3-1208-ma", name: "P-M3-1208 Testperson" };
async function genehmigt(betrag = 300) {
  const a = await repo.antragStellen({ typ: "vorschuss", name: MA.name,
    mitarbeiterId: MA.id, betrag, grund: "Bank 1208", datum: "2026-09-11" });
  return repo.antragBearbeiten({ id: a.id, status: "genehmigt",
    bearbeitetVon: "P-GF", akteur: "P-GF", rolle: "chefin", darfEntscheiden: true, notiz: "Raten" });
}
const schalter = (an) => _readFromFuerBank(an ? { [AUDIT_FIX_1208_SCHALTER]: "an" } : {});

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; schalter(false); });
afterEach(() => { schalter(false); });

describe("n°1 — une coupe partielle déplace l'échéance du reste", () => {
  it("la tranche suivante, sans mois nommé, part sur le mois SUIVANT (avant : refusée « bereits im Lohn … »)", async () => {
    const g = await genehmigt();
    const n1 = await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-LOHN", betrag: 100, aenderungsGrund: "erste Rate" });
    expect(n1.abzuege.map((z) => z.monat)).toEqual(["2026-09"]);
    expect(n1.abzugFaellig).toBe("2026-10-15");
    const n2 = await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-LOHN", betrag: 100, aenderungsGrund: "zweite Rate" });
    expect(n2.abzuege.map((z) => [z.monat, z.betrag])).toEqual([["2026-09", 100], ["2026-10", 100]]);
  });
  it("une coupe qui solde garde son échéance (rien ne change)", async () => {
    const g = await genehmigt();
    const n = await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-LOHN" });
    expect(n.status).toBe("abgezogen");
    expect(n.abzugFaellig).toBe(g.abzugFaellig || n.abzugFaellig);
    expect(n.abzuege.map((z) => [z.monat, z.betrag])).toEqual([["2026-09", 300]]);
  });
});

describe("n°2 — échéance dans un mois clos : l'écran propose le mois suivant", () => {
  it("la porte refuse avec le mot que `auswegAusMonatsRefus` reconnaît ; l'issue réserve sur le mois suivant", async () => {
    const g = await genehmigt();
    await abschlussRepository.schliessen({ monat: "2026-09", akteur: "P-GF", rolle: "chefin" });
    await expect(repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-LOHN" })).rejects.toThrow(/Monat 2026-09 ist abgeschlossen/);
    const gefragt = [];
    const r = await abzugBestaetigenMitAusweg({ l: { id: g.id },
      bestaetigen: (args) => repo.vorschussAbziehen({ ...args, abgezogenVon: "P-LOHN" }),
      fragen: (a) => { gefragt.push(a); return true; } });
    expect(gefragt).toEqual([{ zu: "2026-09", folge: "2026-10" }]);
    expect(r.geschlossenVon).toBe("2026-09");
    expect(r.abzuege.map((z) => [z.monat, z.betrag])).toEqual([["2026-10", 300]]);
  });
  it("AUS : le mois du Ausweg passe par `lohnabzugZielMonat` — un mois suivant « freigegeben » pour cet homme est sauté", async () => {
    const g = await genehmigt();
    await abschlussRepository.schliessen({ monat: "2026-09", akteur: "P-GF", rolle: "chefin" });
    await sSet("state:lohnfreigabe", { [`2026-10|${MA.id}`]: { status: "freigegeben" } });
    const r = await abzugBestaetigenMitAusweg({ l: { id: g.id },
      bestaetigen: ({ monat = null, ...rest } = {}) => repo.vorschussAbziehen({ ...rest, monat, ausweg: !!monat, abgezogenVon: "P-LOHN" }),
      fragen: () => true });
    expect(r.abzuege.map((z) => [z.monat, z.betrag])).toEqual([["2026-11", 300]]);
  });
  it("AUS : le Ausweg n'écrit jamais dans un mois libéré — Freigaben illisibles ou douze mois libérés : refus", async () => {
    const g = await genehmigt();
    const frei = {}; for (let m = 10; m <= 21; m++) { const y = 2026 + Math.floor((m - 1) / 12); frei[`${y}-${String(((m - 1) % 12) + 1).padStart(2, "0")}|${MA.id}`] = { status: "freigegeben" }; }
    frei[`2027-10|${MA.id}`] = { status: "freigegeben" };
    await sSet("state:lohnfreigabe", frei);
    await expect(repo.vorschussAbziehen({ id: g.id, monat: "2026-10", ausweg: true, abgezogenVon: "P-LOHN" })).rejects.toThrow(/bereits freigegeben/);
    const n = await repo.vorschussAbziehen({ id: g.id, monat: "2026-10", abgezogenVon: "P-LOHN" });   // sans Ausweg, AUS : le mois demandé tel quel (comportement d'avant)
    expect(n.abzuege.map((z) => z.monat)).toEqual(["2026-10"]);
  });
  it("l'écran Lohnabzüge passe la coupe du Vorschuss par `abzugBestaetigenMitAusweg`, plafond pris sur le mois réservé", () => {
    const src = readFileSync(new URL("../../lohn/components/LohnabzuegeTab.jsx", import.meta.url), "utf8");
    const abziehen = src.slice(src.indexOf("const abziehen = async"), src.indexOf("const wirklich ="));
    expect(abziehen).toMatch(/abzugBestaetigenMitAusweg\(/);
    expect(abziehen).toMatch(/vorschussGrenze\(\(m\) => verfuegbarFuer\(a\.name, m, a\.mitarbeiterId \|\| null\), zielMonat \|\| /);
    expect(abziehen).toMatch(/monat: zielMonat, ausweg: !!zielMonat,/);
  });
});

describe("n°16 — le mois du Vorschuss passe par `lohnabzugZielMonat` (clé)", () => {
  it("AUS : la paie libérée du mois reçoit quand même la coupe (comportement d'avant)", async () => {
    const g = await genehmigt();
    await sSet("state:lohnfreigabe", { [`2026-09|${MA.id}`]: { status: "freigegeben" } });
    const n = await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-LOHN" });
    expect(n.abzuege.map((z) => z.monat)).toEqual(["2026-09"]);
  });
  it("AN : le mois libéré pour cet homme est sauté, le MONTANT reste celui d'avant", async () => {
    schalter(true);
    const g = await genehmigt();
    await sSet("state:lohnfreigabe", { [`2026-09|${MA.id}`]: { status: "freigegeben" } });
    const n = await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-LOHN" });
    expect(n.abzuege.map((z) => [z.monat, z.betrag])).toEqual([["2026-10", 300]]);
  });
});

describe("n°22 — un Vorschuss déjà coupé ne part pas à la corbeille (clé)", () => {
  it("AUS : la suppression passe (avant) ; AN : refusée tant qu'une coupe existe", async () => {
    const g1 = await genehmigt();
    await repo.vorschussAbziehen({ id: g1.id, abgezogenVon: "P-LOHN", betrag: 100, aenderungsGrund: "Rate" });
    await expect(repo.antragLoeschen(g1.id, "Test")).resolves.toMatchObject({ geloescht: true });
    for (const k of Object.keys(MEM)) delete MEM[k];
    schalter(true);
    const g2 = await genehmigt();
    await repo.vorschussAbziehen({ id: g2.id, abgezogenVon: "P-LOHN", betrag: 100, aenderungsGrund: "Rate" });
    await expect(repo.antragLoeschen(g2.id, "Test")).rejects.toThrow(/bereits abgezogen/);
    const g3 = await genehmigt(50);
    await expect(repo.antragLoeschen(g3.id, "ohne Abzug")).resolves.toMatchObject({ geloescht: true });
  });
});

describe("n°27 — verrou illisible ≠ mois clos (clé + lohn:sperre_failclosed)", () => {
  it("AN : refus « Sperrstand nicht lesbar », que l'issue « mois suivant » ne reconnaît pas", async () => {
    _readFromFuerBank({ [AUDIT_FIX_1208_SCHALTER]: "an", "lohn:sperre_failclosed": "an" });
    const g = await genehmigt();
    const echt = abschlussRepository.sperrStand;
    abschlussRepository.sperrStand = async () => "unbekannt";
    try {
      let gefragt = 0;
      await expect(abzugBestaetigenMitAusweg({ l: { id: g.id },
        bestaetigen: (args) => repo.vorschussAbziehen({ ...args, abgezogenVon: "P-LOHN" }),
        fragen: () => { gefragt++; return true; } })).rejects.toThrow(/Sperrstand nicht lesbar/);
      expect(gefragt).toBe(0);
    } finally { abschlussRepository.sperrStand = echt; }
  });
  it("AUS (clé d'audit absente) : `istGeschlossen` décide comme avant", async () => {
    _readFromFuerBank({ "lohn:sperre_failclosed": "an" });
    const echt = abschlussRepository.istGeschlossen;
    abschlussRepository.istGeschlossen = async () => true;
    try {
      const g = await genehmigt();
      await expect(repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-LOHN" })).rejects.toThrow(/Monat 2026-09 ist abgeschlossen/);
    } finally { abschlussRepository.istGeschlossen = echt; }
  });
});
