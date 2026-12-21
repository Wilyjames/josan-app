// ============================================================
//  M1.ba-02 · T06 (12.11.2026) — LES PORTES DE L'ÄNDERUNG (abwesenheitTor) :
//  le MA demande sur SON Urlaub genehmigt, le bureau tranche, le solde suit.
//   · AUS : rien n'est écrit ;
//   · demande : seul `aenderung` change, le congé reste accordé ;
//   · refus : motif obligatoire, le congé reste tel quel ;
//   · SOLDE RENDU après une annulation acceptée ; raccourci : les jours
//     restants se recomptent (wirkung appelée avec l'avant et l'après) ;
//   · JOURS PASSÉS : rejugés à la décision ;
//   · une ligne changée entre-temps n'est jamais écrasée.
//  Monde démo (MEM), DONNÉES FICTIVES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abwesenheitAenderungTor, ABWESENHEIT_KEY } from "../repository.js";

const U = { id: "u-t06", typ: "urlaub", art: "Urlaub", name: "Probe Mann", maId: "m-t06", von: "2026-11-16", bis: "2026-11-20", status: "genehmigt" };
const VORHER = "2026-11-12";
const zeile = async () => (await sGet(ABWESENHEIT_KEY, [])).find((a) => a.id === U.id);

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  await sSet(ABWESENHEIT_KEY, [U, { id: "andere", typ: "urlaub", name: "Probe Frau", von: "2026-12-01", bis: "2026-12-02", status: "genehmigt" }]);
});
afterEach(() => setDemo(false));

describe("T06 · porte aenderungBeantragen", () => {
  it("AUS : refusée, rien d'écrit", async () => {
    const r = await abwesenheitAenderungTor.aenderungBeantragen({ id: U.id, wer: "Probe Mann", art: "storno", grund: "x", heute: VORHER });
    expect(r).toMatchObject({ ok: false, aus: true });
    expect((await zeile()).aenderung).toBeUndefined();
  });
  it("EIN : seul `aenderung` change, le congé reste genehmigt ; d'autrui : fremd ; sans motif : fehler", async () => {
    expect(await abwesenheitAenderungTor.aenderungBeantragen({ id: U.id, wer: "Probe Frau", art: "storno", grund: "x", heute: VORHER, schalter: true })).toMatchObject({ ok: false, fremd: true });
    expect((await abwesenheitAenderungTor.aenderungBeantragen({ id: U.id, wer: "Probe Mann", art: "storno", grund: " ", heute: VORHER, schalter: true })).fehler).toMatch(/Grund/);
    const r = await abwesenheitAenderungTor.aenderungBeantragen({ id: U.id, wer: "Probe Mann", art: "kuerzen", von: "2026-11-16", bis: "2026-11-18", grund: "Projekt", heute: VORHER, jetzt: "2026-11-12T08:00:00Z", schalter: true });
    expect(r.ok).toBe(true);
    const z = await zeile();
    expect(z).toMatchObject({ status: "genehmigt", von: "2026-11-16", bis: "2026-11-20" });
    expect(z.aenderung).toEqual({ art: "kuerzen", von: "2026-11-16", bis: "2026-11-18", grund: "Projekt", am: "2026-11-12T08:00:00Z", status: "offen" });
    const { aenderung, ...rest } = z; expect(rest).toEqual(U); expect(aenderung).toBeTruthy();
  });
});

describe("T06 · porte aenderungEntscheiden", () => {
  const beantragen = (art, extra = {}) => abwesenheitAenderungTor.aenderungBeantragen({ id: U.id, wer: "Probe Mann", art, grund: "Familie", heute: VORHER, schalter: true, ...extra });

  it("REFUS AVEC MOTIF : sans motif refusé ; avec motif, le congé reste et la demande passe abgelehnt", async () => {
    await beantragen("storno");
    expect((await abwesenheitAenderungTor.aenderungEntscheiden({ id: U.id, annehmen: false, grund: "", heute: VORHER, schalter: true })).fehler).toMatch(/Grund/);
    const r = await abwesenheitAenderungTor.aenderungEntscheiden({ id: U.id, annehmen: false, grund: "Personalengpass", akteur: "Dispo", heute: VORHER, schalter: true });
    expect(r.ok).toBe(true);
    expect(await zeile()).toMatchObject({ status: "genehmigt", von: "2026-11-16", bis: "2026-11-20", aenderung: { status: "abgelehnt", entscheidGrund: "Personalengpass" } });
  });

  it("SOLDE RENDU : annulation acceptée → storniert, et la wirkung reçoit l'avant et l'après", async () => {
    await beantragen("storno");
    const gesehen = [];
    const r = await abwesenheitAenderungTor.aenderungEntscheiden({ id: U.id, annehmen: true, akteur: "Dispo", heute: VORHER, schalter: true,
      wirkung: async (alt, neu) => { gesehen.push([alt.status, neu.status]); return { ok: true, delta: 5 }; } });
    expect(r.ok).toBe(true);
    expect(r.wirkung).toMatchObject({ ok: true, delta: 5 });
    expect(gesehen).toEqual([["genehmigt", "storniert"]]);
    expect(await zeile()).toMatchObject({ status: "storniert", aenderung: { status: "angenommen", alt: { von: "2026-11-16", bis: "2026-11-20" } } });
  });

  it("raccourci accepté : la période devient 16→18, toujours genehmigt", async () => {
    await beantragen("kuerzen", { von: "2026-11-16", bis: "2026-11-18" });
    const r = await abwesenheitAenderungTor.aenderungEntscheiden({ id: U.id, annehmen: true, heute: VORHER, schalter: true, wirkung: async () => ({ ok: true }) });
    expect(r.ok).toBe(true);
    expect(await zeile()).toMatchObject({ status: "genehmigt", von: "2026-11-16", bis: "2026-11-18", aenderung: { status: "angenommen" } });
  });

  it("JOURS PASSÉS rejugés à la décision : une annulation demandée avant, tranchée quand le congé a commencé, est refusée", async () => {
    await beantragen("storno");
    const r = await abwesenheitAenderungTor.aenderungEntscheiden({ id: U.id, annehmen: true, heute: "2026-11-18", schalter: true });
    expect(r.ok).toBe(false);
    expect(r.fehler).toMatch(/vergangen|begonnen/i);
    expect((await zeile()).status).toBe("genehmigt");
  });

  it("sans demande ouverte : keine ; AUS : aus", async () => {
    expect(await abwesenheitAenderungTor.aenderungEntscheiden({ id: U.id, annehmen: true, heute: VORHER, schalter: true })).toMatchObject({ ok: false, keine: true });
    await beantragen("storno");
    expect(await abwesenheitAenderungTor.aenderungEntscheiden({ id: U.id, annehmen: true, heute: VORHER })).toMatchObject({ ok: false, aus: true });
  });
});
