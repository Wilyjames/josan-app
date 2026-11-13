// ============================================================
//  T51 · W5 — banc des PORTES du NT-Antrag (M1.ba-01, 12.11.2026).
//  Plan : docs/T51-W5-PLAN.md §4, §5 ; E11 du propriétaire (M1 10:58Z) remplace §8-3.
//  nachtragErfassen (nrKunde, clientRequestId), nachtragAendern (nrKunde),
//  nachtragStatus (ne fige AUCUNE date : E11 du propriétaire),
//  antragDatumFestschreiben (le 1er PDF fige la date, une fois, sous l'interrupteur et la porte `nachtrag`).
//  Rouge sans W5 : nrKunde, clientRequestId, antragDatum et la porte neuve n'existent pas.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { NACHTRAG_KEY } from "../logic.js";

const SCHALTER = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER[k] === "an" }));
const { projekteRepository: repo } = await import("../repository.js");
const AN = () => { SCHALTER["projekte:nachtrag_tracker"] = "an"; };

const GF = "GF (erfunden)";
let projekt = null;
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k]; for (const k of Object.keys(SCHALTER)) delete SCHALTER[k];
  setDemo(true); _resetDemo();
  setVerlaufAkteur({ drole: "chefin", name: GF });
  projekt = await repo.anlegen({ titel: "Projekt NT (erfunden)", kunde: "Kunde K" }, GF);
});
afterEach(() => { setVerlaufAkteur(null); vi.useRealTimers(); });

const erfassen = (extra = {}) => repo.nachtragErfassen({ projektId: projekt.id, ref: "lv:los_X", typ: "frei", betreff: "NT-Antrag Los X", betrag: 1423.5, ...extra }, GF);
const einreichen = async (id) => { await repo.nachtragStatus(id, "pruefung", GF); return repo.nachtragStatus(id, "eingereicht", GF); };
const tag = (iso) => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(iso)); };

describe("T51 W5 · nachtragErfassen — nrKunde et un geste = un Nachtrag", () => {
  it("nrKunde est gardé (« Nr. beim Auftraggeber ») ; sans lui, aucun champ neuf", async () => {
    const a = await erfassen({ nrKunde: " AG-NT-3 " });
    expect(a.nrKunde).toBe("AG-NT-3");
    const b = await erfassen({ betreff: "anderer" });
    expect("nrKunde" in b).toBe(false);
    expect("clientRequestId" in b).toBe(false);
    expect("antragDatum" in a).toBe(false);   // « Ins Register übernehmen » ne pose PAS la date (§8-3)
  });
  it("le même clientRequestId rejoué → UN seul Nachtrag, même après son passage en Prüfung", async () => {
    const a = await erfassen({ clientRequestId: "form-1" });
    await repo.nachtragStatus(a.id, "pruefung", GF);
    const b = await erfassen({ clientRequestId: "form-1", betrag: 99 });
    expect(b).toMatchObject({ id: a.id, schonVorhanden: true });
    expect((await sGet(NACHTRAG_KEY, [])).length).toBe(1);
    const c = await erfassen({ clientRequestId: "form-2" });
    expect(c.id).not.toBe(a.id);
    expect((await sGet(NACHTRAG_KEY, [])).length).toBe(2);
  });
  it("plusieurs Nachträge peuvent porter le même nrKunde (pas de contrôle d'unicité)", async () => {
    await erfassen({ nrKunde: "AG-1" }); await erfassen({ nrKunde: "AG-1", betreff: "zweiter" });
    expect((await sGet(NACHTRAG_KEY, [])).filter((n) => n.nrKunde === "AG-1").length).toBe(2);
  });
});

describe("T51 W5 · nachtragAendern — nrKunde se modifie comme les autres champs", () => {
  it("en erfasst : nrKunde change et entre au verlauf ; eingereicht : refusé", async () => {
    const a = await erfassen();
    const b = await repo.nachtragAendern(a.id, { nrKunde: "AG-77" }, GF);
    expect(b.nrKunde).toBe("AG-77");
    expect(b.verlauf.at(-1)).toMatchObject({ aktion: "geaendert", aenderungen: { nrKunde: { vorher: null, nachher: "AG-77" } } });
    await einreichen(a.id);
    await expect(repo.nachtragAendern(a.id, { nrKunde: "AG-78" }, GF)).rejects.toThrow(/Prüfung/);
  });
});

describe("T51 W5 · le circuit ne fige AUCUNE date (E11 : c'est le PDF qui fige)", () => {
  it("AN : eingereicht puis retour en Prüfung puis nouvel envoi → aucun antragDatum", async () => {
    AN();
    const a = await erfassen();
    const n = await einreichen(a.id);
    expect("antragDatum" in n).toBe(false);
    await repo.nachtragStatus(a.id, "pruefung", GF, "Rückfrage");
    const m = await repo.nachtragStatus(a.id, "eingereicht", GF);
    expect("antragDatum" in m).toBe(false);
  });
  it("AUS : le circuit d'aujourd'hui, aucun antragDatum n'est écrit", async () => {
    const a = await erfassen();
    const n = await einreichen(a.id);
    expect(n.status).toBe("eingereicht");
    expect("antragDatum" in n).toBe(false);
    expect("antragDatum" in (await sGet(NACHTRAG_KEY, []))[0]).toBe(false);
  });
});

describe("T51 W5 · antragDatumFestschreiben — le PREMIER PDF fige la date (E11)", () => {
  it("AN : premier PDF le 12.11 (jour de Berlin, 00:30) → 2026-11-12 ; second PDF le 20.11 → toujours le 12.11, rien ne s'écrit", async () => {
    AN();
    const a = await erfassen();
    tag("2026-11-11T23:30:00Z");
    const n = await repo.antragDatumFestschreiben(a.id, undefined, GF);
    expect(n.antragDatum).toBe("2026-11-12");
    tag("2026-11-20T10:00:00Z");
    const vorher = JSON.stringify(await sGet(NACHTRAG_KEY, []));
    const m = await repo.antragDatumFestschreiben(a.id, "2026-11-20", GF);
    expect(m.antragDatum).toBe("2026-11-12");
    expect(JSON.stringify(await sGet(NACHTRAG_KEY, []))).toBe(vorher);   // idempotent
  });
  it("le jour fourni par l'appelant est pris tel quel ; un jour mal formé est refusé", async () => {
    AN();
    const a = await erfassen();
    expect((await repo.antragDatumFestschreiben(a.id, "2026-11-13", GF)).antragDatum).toBe("2026-11-13");
    const b = await erfassen({ betreff: "zweiter" });
    await expect(repo.antragDatumFestschreiben(b.id, "13.11.2026", GF)).rejects.toThrow(/Datum/);
  });
  it("AUS → rien ne s'écrit ; inconnu → « Nachtrag nicht gefunden »", async () => {
    const a = await erfassen();
    expect((await repo.antragDatumFestschreiben(a.id, "2026-11-12", GF)).antragDatum).toBeUndefined();
    AN();
    await expect(repo.antragDatumFestschreiben("nt_fehlt", "2026-11-12", GF)).rejects.toThrow(/nicht gefunden/);
  });
  it("un ancien Nachtrag déjà eingereicht prend la date de SON premier PDF, pas celle de son envoi", async () => {
    const a = await erfassen();
    tag("2026-10-04T10:00:00Z"); await einreichen(a.id); vi.useRealTimers();
    AN(); tag("2026-11-12T09:00:00Z");
    expect((await repo.antragDatumFestschreiben(a.id, undefined, GF)).antragDatum).toBe("2026-11-12");
  });
  it("la porte `nachtrag` juge : le Statistiker et le Lohn sont refusés", async () => {
    const a = await erfassen(); AN();
    setVerlaufAkteur({ drole: "statistiker", name: "Stat (erfunden)" });
    await expect(repo.antragDatumFestschreiben(a.id, "2026-11-12", "Stat (erfunden)")).rejects.toThrow(/Berechtigung|nicht schreiben/);
    setVerlaufAkteur({ drole: "lohn", name: "Lohn (erfunden)" });
    await expect(repo.antragDatumFestschreiben(a.id, "2026-11-12", "Lohn (erfunden)")).rejects.toThrow();
  });
});
