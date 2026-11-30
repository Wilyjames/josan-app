// ============================================================
//  L7 v2 · 30.11.2026 (C38) — LE MITARBEITER NOMMÉ RESPONSABLE D'UNE MESURE REÇOIT UNE CLOCHE D'INFORMATION.
//  Clé qm:massnahme_ma_glocke_1130 (AUS par défaut). AUS : aucune cloche à ma:<id>, l'argument du geste
//  reste celui d'hier ({}). EIN : une cloche `nk-massnahme-ma:<NK>:<mesure>` à ma:<id>, sans titre du dossier
//  ni nom ; deux homonymes → personne ; la déclaration reste au QM (korrekturMelden inchangé).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { nichtkonformitaetenRepository as NK } from "../../lib/audit/nichtkonformitaeten.js";
import { nkVerantwortlichArg, NK_MASSNAHME_MA_SCHALTER } from "../../lib/audit/nkMassnahmeMa.js";

const QM = { name: "QM Test", drole: "qm" };
const MAS = [{ id: "M-1", name: "Arbeiter Eins" }, { id: "M-2", name: "Doppel Name" }, { id: "M-3", name: "Doppel Name" }];
const ruhig = () => new Promise((r) => { setTimeout(r, 40); });
let sende;
const anMa = () => sende.mock.calls.map(([n]) => n).filter((n) => n && String(n.an).startsWith("ma:"));

beforeEach(() => {
  setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo();
  sende = vi.spyOn(notificationsRepository, "sende");
});
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); setVerlaufAkteur(null); setDemo(false); });

async function fall() {
  setVerlaufAkteur(QM);
  const r = await NK.erfassen({ herkunft: "kontrolle", titel: "Dossier-Titel geheim", beschreibung: "x",
    ziel: { art: "baustelle", id: "Baustelle A", bezeichnung: "Baustelle A" }, jetzt: "2026-11-30T08:00:00.000Z" });
  expect(r.refus).toBeUndefined();
  return r.nichtkonformitaet.id;
}
const massnahme = (id, name, clientRequestId = null) => NK.massnahmeHinzufuegen({ id, art: "korrektur", text: "Absperrung nachrüsten",
  verantwortlich: name, frist: "2026-12-04", jetzt: "2026-11-30T09:00:00.000Z", clientRequestId,
  ...nkVerantwortlichArg(MAS, name) });

describe("L7 v2 · C38 · la mesure confiée à un Mitarbeiter", () => {
  it("AUS : aucune cloche au Mitarbeiter, l'argument du geste est vide (l'app d'hier)", async () => {
    _readFromFuerBank({});
    expect(nkVerantwortlichArg(MAS, "Arbeiter Eins")).toEqual({});
    const id = await fall();
    const r = await massnahme(id, "Arbeiter Eins");
    expect(r.refus).toBeUndefined();
    await ruhig();
    expect(anMa()).toEqual([]);
  });
  it("EIN : une cloche d'information à ma:<id>, sans titre du dossier ; un double envoi ne sonne pas deux fois", async () => {
    _readFromFuerBank({ [NK_MASSNAHME_MA_SCHALTER]: "an" });
    const id = await fall();
    const r = await massnahme(id, "Arbeiter Eins", "klick-1");
    await massnahme(id, "Arbeiter Eins", "klick-1");
    await ruhig();
    const g = anMa();
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({ id: `nk-massnahme-ma:${id}:${r.massnahme.id}`, an: "ma:M-1", typ: "nichtkonformitaet", prioritaet: "info",
      titel: "Dir wurde eine Maßnahme übertragen" });
    expect(g[0].text).toBe("Absperrung nachrüsten · Frist 04.12.2026 · Die Erledigung meldet das Qualitätsmanagement.");
    expect(JSON.stringify(g[0])).not.toContain("Dossier-Titel");
  });
  it("EIN : deux homonymes → personne n'est sonné ; un nom hors annuaire non plus", async () => {
    _readFromFuerBank({ [NK_MASSNAHME_MA_SCHALTER]: "an" });
    expect(nkVerantwortlichArg(MAS, "Doppel Name")).toEqual({});
    expect(nkVerantwortlichArg(MAS, "Fremd")).toEqual({});
    const id = await fall();
    await massnahme(id, "Doppel Name");
    await ruhig();
    expect(anMa()).toEqual([]);
  });
});
