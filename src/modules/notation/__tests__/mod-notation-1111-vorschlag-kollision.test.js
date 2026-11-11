// ============================================================
//  MOD-NOTATION 1111 · ② — ACCEPTER UNE PROPOSITION, REJOUÉ, COMPTAIT DOUBLE.
//
//  `ereignisEntscheiden` écrit DEUX fois le magasin : le point de note
//  (`bewertungHinzufuegen`), puis le statut de la proposition. Quand la
//  seconde écriture est refusée (collision de version : un autre poste a
//  écrit `state:notation` entre les deux, ou le tunnel), la proposition reste
//  « vorgeschlagen » alors que le point est DÉJÀ posé. La file d'écriture
//  rejoue alors le geste ENTIER (`mitWiederholung`, storage.js) — et sinon
//  c'est l'opérateur, devant son toast rouge, qui reclique : dans les deux
//  cas un second point tombait, −10 pour un retard de −5.
//  Monde inventé, E/S simulées (même gabarit que n204).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: { async sende(m) { return m; }, async zurueckziehen(id) { return { id }; } },
}));
const MEM = new Map();
let schreibungen = 0, faelltBei = 0;
const kollision = () => Object.assign(new Error("Kollision (veraltet): state:notation"), { kollision: true });
vi.mock("../../../lib/storage.js", () => ({
  DEMO: false,
  sGet: async (k, d) => (MEM.has(k) ? MEM.get(k) : d),
  sSet: async (k, v) => {
    if (k === "state:notation" && ++schreibungen === faelltBei) throw kollision();
    MEM.set(k, v); return v;
  },
  // La file de la maison : sur collision, elle REJOUE le geste entier.
  seriellesRepository: (_key, roh) => Object.fromEntries(Object.entries(roh).map(([n, fn]) => [n,
    async (...a) => { try { return await fn(...a); } catch (e) { if (!e.kollision) throw e; return fn(...a); } }])),
  zeilenTuerSetzen: () => {}, istTeamModus: () => false,
}));
vi.mock("../../abschluss/repository.js", () => ({
  abschlussRepository: { async istGeschlossen() { return false; } },
}));

const { notationRepository } = await import("../repository.js");

const punkte = async () => (await notationRepository.uebersicht()).bewertungEreignisse
  .filter((e) => e.mitarbeiterId === "m1" && e.quelle === "puenktlichkeit");
const vorschlag = async () => notationRepository.puenktlichkeitBuchen({
  mitarbeiterId: "m1", minutenVerspaetung: 38, refId: "ci-1", baustelle: "Gleis 4", am: "2026-11-09T05:38:00.000Z" });
const annehmen = (id) => notationRepository.ereignisEntscheiden({
  id, entscheidung: "angenommen", begruendung: "38 Min., kein Anruf", wer: "einsatzleiter" });

beforeEach(() => { MEM.clear(); schreibungen = 0; faelltBei = 0; });

describe("mod-notation 1111 ② · accepter une proposition ne pose qu'UN point", () => {
  it("la file rejoue le geste après une collision sur la 2e écriture : un seul point", async () => {
    const v = await vorschlag();
    schreibungen = 0; faelltBei = 2;            // ① le point passe, ② le statut est refusé
    const r = await annehmen(v.id);
    expect(r.status).toBe("angenommen");
    const p = await punkte();
    expect(p.map((e) => e.delta), "−5 une fois, pas −10").toEqual([-5]);
    expect(r.ereignisId, "la proposition désigne le point qui existe").toBe(p[0].id);
  });

  it("refuser puis accepter de nouveau repose bien le point (la clef ne bloque pas la révision)", async () => {
    const v = await vorschlag();
    await annehmen(v.id);
    await notationRepository.ereignisEntscheiden({ id: v.id, entscheidung: "abgelehnt", wer: "einsatzleiter" });
    expect(await punkte()).toHaveLength(0);
    await annehmen(v.id);
    expect((await punkte()).map((e) => e.delta)).toEqual([-5]);
  });

  it("deux propositions du même homme font deux points", async () => {
    const a = await vorschlag();
    const b = await notationRepository.puenktlichkeitBuchen({
      mitarbeiterId: "m1", minutenVerspaetung: 12, refId: "ci-2" });
    await annehmen(a.id); await annehmen(b.id);
    expect((await punkte()).map((e) => e.delta).sort()).toEqual([-2, -5]);
  });
});
