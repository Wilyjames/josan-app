// ============================================================
//  VERNETZUNG V6.reprise · projekte (17.12.2026) — le plafond d'un pas = ce que le code permet.
//   ① paires inverses ≤ 4 : Bautagebuch-Freigabe (frei ↔ zurück), Mehrleistung als Nachtrag ↔ storniert,
//     Nachtrag ändern ↔ alte Werte (un Nachtrag déjà là n'est jamais storniert par le Rückgängig)
//   ② ≤ 3 : Monat archivieren, NT-Antragsdatum, Nachtrag-Status (jamais en GF)
//   ③ raisons nommées
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
const { R } = vi.hoisted(() => ({ R: { rufe: [], erfassen: {} } }));
vi.mock("../../../modules/bautagebuch/repository.js", async (orig) => ({ ...(await orig()),
  bautagebuchRepository: { freigeben: async (...a) => { R.rufe.push(["btb.freigeben", ...a]); return {}; } } }));
vi.mock("../../../modules/dokumentation/repository.js", async (orig) => ({ ...(await orig()),
  dokumentationRepository: { monatArchivieren: async (a) => { R.rufe.push(["doku.monatArchivieren", a]); return { archiviert: [1, 2] }; } } }));
vi.mock("../../../modules/projekte/repository.js", async (orig) => ({ ...(await orig()), projekteRepository: {
  nachtragErfassen: async (...a) => { R.rufe.push(["pj.nachtragErfassen", ...a]); return { id: "n9", ...R.erfassen }; },
  nachtragStatus: async (...a) => { R.rufe.push(["pj.nachtragStatus", ...a]); return {}; },
  nachtragAendern: async (id, felder, akteur) => { R.rufe.push(["pj.nachtragAendern", id, felder, akteur]);
    return { id, verlauf: [{ aktion: "geaendert", aenderungen: Object.fromEntries(Object.entries(felder).map(([k, v]) => [k, { vorher: k === "betrag" ? 100 : "alt", nachher: v }])) }] }; },
  antragDatumFestschreiben: async (...a) => { R.rufe.push(["pj.antragDatum", ...a]); return { antragDatum: a[1] }; },
} }));
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { registrieren, PROJEKTE_GESTEN, PROJEKTE_DECKEL_GRUND, PROJEKTE_PAIE_GRUND } from "../wirkung/projekte.js";
import { PROJEKTE_REPRISE, PROJEKTE_GRUENDE } from "../wirkung/projekteReprise.js";

const g = (id) => gesteVon(id);
async function lauf(id, ctx) { const x = g(id); const e = x.entwurf(ctx); const erg = await x.ausfuehren(e, {}); return { x, e, erg }; }
const letzter = () => R.rufe.at(-1);
const K = "pj.projekte.ablauf.nachtragKreislauf.";
beforeEach(() => { R.rufe = []; R.erfassen = {}; _bancGestenLeeren(); registrieren(); });

describe("V6.reprise · projekte · ① paires inverses ≤ 4", () => {
  it("Freigabe : frei puis retirée ; « nein » retire puis rend", async () => {
    for (const id of ["pj.bautagebuch.freigabe.freigeben", "pj.bautagebuch.freigabe.fuerAuftraggeber"]) {
      const r = await lauf(id, { id: "b1", schluessel: "foto:2" }); expect(letzter()).toEqual(["btb.freigeben", "b1", "foto:2", true]);
      await r.x.rueckgaengig(r.e, {}, r.erg); expect(letzter()).toEqual(["btb.freigeben", "b1", "foto:2", false]); expect(gesteDeckel(r.x)).toBe(2);   // LOT projekte-deckel (18.12) : exécuteur gardé, plafond 2
    }
    const r = await lauf("pj.bautagebuch.freigabe.freigeben", { id: "b1", schluessel: "text", frei: "nein" }); expect(letzter()[3]).toBe(false);
    await r.x.rueckgaengig(r.e, {}, r.erg); expect(letzter()[3]).toBe(true);
    await expect(lauf("pj.bautagebuch.freigabe.freigeben", { id: "b1" })).rejects.toThrow(/fehlt/);
  });
  it("Mehrleistung als Nachtrag ↔ storniert ; un Nachtrag déjà présent reste", async () => {
    const r = await lauf(K + "mehrleistungAlsNachtrag", { projektId: "p1", betreff: "Zusatzschicht", betrag: "250,50", menge: "2" });
    expect(letzter()[1]).toMatchObject({ projektId: "p1", betrag: 250.5, menge: 2, typ: "frei" }); expect(letzter()[2]).toBe("Zwilling");
    await r.x.rueckgaengig(r.e, {}, r.erg); expect(letzter()).toEqual(["pj.nachtragStatus", "n9", "storniert", "Zwilling", "Rückgängig (Zwilling)"]);
    R.erfassen = { schonVorhanden: true }; const s = await lauf(K + "mehrleistungAlsNachtrag", { projektId: "p1", betreff: "Zusatzschicht" });
    const n = R.rufe.length; await s.x.rueckgaengig(s.e, {}, s.erg); expect(R.rufe.length).toBe(n);
  });
  it("Nachtrag ändern : seuls les champs donnés ; le Rückgängig rend les valeurs d'avant", async () => {
    const r = await lauf(K + "nachtragAendern", { id: "n1", betrag: "300", betreff: "" });
    expect(letzter()).toEqual(["pj.nachtragAendern", "n1", { betrag: 300 }, "Zwilling"]);
    await r.x.rueckgaengig(r.e, {}, r.erg); expect(letzter()).toEqual(["pj.nachtragAendern", "n1", { betrag: 100 }, "Zwilling"]);
    await expect(lauf(K + "nachtragAendern", { id: "n1" })).rejects.toThrow(/Keine Änderung/);
  });
});

describe("V6.reprise · projekte · ② ≤ 3", () => {
  it("Monat, Antragsdatum, Status ; tous les 3 sans Rückgängig", async () => {
    await expect(lauf("pj.dokumentation.monatArchiv.monatArchivieren", { monat: "" })).rejects.toThrow(/Monat/);
    const m = await lauf("pj.dokumentation.monatArchiv.monatArchivieren", { monat: "2026-11-30" }); expect(letzter()[1]).toEqual({ monat: "2026-11", akteur: "Zwilling" }); expect(m.erg.n).toBe(2);
    await lauf(K + "ntAntragDatumFestschreiben", { id: "n1", tag: "2026-12-14" }); expect(letzter()).toEqual(["pj.antragDatum", "n1", "2026-12-14", "Zwilling"]);
    await lauf(K + "nachtragStatusSetzen", { id: "n1", status: "pruefung" }); expect(letzter()).toEqual(["pj.nachtragStatus", "n1", "pruefung", "Zwilling", "Vorschlag des Zwillings"]);
    expect(letzter()).toHaveLength(5);   // jamais d'options { istGf } : la GF tranche à la porte
    await expect(lauf(K + "nachtragStatusSetzen", { id: "n1" })).rejects.toThrow(/Status/);
    expect(PROJEKTE_GESTEN.filter((x) => gesteDeckel(x, {}) === 3).every((x) => typeof x.ausfuehren === "function" && !x.rueckgaengig)).toBe(true);
  });
});

describe("V6.reprise · projekte · ③ raisons", () => {
  it("chaque plafond a sa raison nommée ; plus aucune raison de prudence", () => {
    for (const [id, r] of Object.entries(PROJEKTE_REPRISE)) { const x = g(id); expect(x, id).toBeTruthy(); if (!r.ausfuehren) expect(Object.values(PROJEKTE_GRUENDE)).toContain(x.deckelGrund); }
    const erlaubt = new Set([...Object.values(PROJEKTE_GRUENDE), PROJEKTE_DECKEL_GRUND, PROJEKTE_PAIE_GRUND, "Ohne Rückweg in der Porte: nur nach Ja", "Handlung des Mitarbeiters selbst", "Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an"]);
    expect(PROJEKTE_GESTEN.filter((x) => gesteDeckel(x, {}) < 4 && !erlaubt.has(x.deckelGrund)).map((x) => [x.id, x.deckelGrund])).toEqual([]);
  });
});
