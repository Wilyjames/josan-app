// M2.audit-verwaltung · AV-03, AV-04, AV-05 — BANCS .ROUGE. Faute : src/modules/verwaltung/repository.js
// (dokumentSpeichern ~837-854, dokumentEndgueltigLoeschen ~983-998, dokumentPruefen ~1294-1298).
// Ces gestes écrivent DEUX clés : state:personalakte d'abord, puis state:verwaltung. Une Kollision sur la
// seconde fait rejouer le geste entier (mitWiederholung, lib/storage.js) ; au rejeu, le geste relit une
// Personalakte QU'IL A DÉJÀ CHANGÉE, et son « qu'est-ce qui a changé ? » se trompe :
//  AV-03 : fichier remplacé → l'ancien « geprüft » reste sur la pièce neuve.
//  AV-04 : purge Art. 17 → le binaire médical n'est pas détruit (dateiEntfernen jamais appelé).
//  AV-05 : nouveau contrôle (même statut, autre note) → la décision est perdue (wer/am anciens).
// ATTENDU APRÈS CORRECTION : le même résultat qu'en l'absence de collision (les témoins le montrent).
// Ne joue que sur demande : VERW_ROUGE=1. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, vi } from "vitest";
import process from "node:process";

const AN = process.env.VERW_ROUGE === "1";
const S = vi.hoisted(() => ({ einmal: null, entfernt: [] }));
vi.mock("../../lib/storage.js", async (original) => {
  const m = await original();
  return { ...m, async sSet(key, ...rest) {
    if (S.einmal && key === S.einmal) { S.einmal = null; const k = new Error("Kollision (veraltet): " + key); k.kollision = true; throw k; }
    return m.sSet(key, ...rest); } };
});
vi.mock("../../lib/files.js", async (original) => {
  const m = await original();
  return { ...m, async dateiEntfernen(id) { S.entfernt.push(id); return { datei: true, zeile: true }; } };
});
const { MEM, setDemo } = await import("../../lib/storage.js");
const { verwaltungRepository, VERWALTUNG_KEY } = await import("../../modules/verwaltung/repository.js");
const lies = async (id) => (await verwaltungRepository.uebersicht()).maDokumente.find((y) => y.id === id);

describe.skipIf(!AN)("AV-03/04/05 .rouge — rejeu après Kollision d'un geste à deux clés", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; S.einmal = null; S.entfernt.length = 0; setDemo(true); });

  async function scheinMitPruefung() {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "Erfundener Schein", kategorie: "schein" });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1", typId: t.id, ablaufAm: "2027-12-31", dateiId: "f-1", fname: "a.pdf", pruefung: { status: "geprueft", wer: "Prüferin A" } });
    return { t, d };
  }
  it("AV-03 témoin : sans collision, le fichier remplacé fait tomber « geprüft »", async () => {
    const { t, d } = await scheinMitPruefung();
    await verwaltungRepository.dokumentSpeichern({ id: d.id, mitarbeiterId: "m1", typId: t.id, ablaufAm: "2027-12-31", dateiId: "f-2", fname: "b.pdf" });
    expect((await lies(d.id)).pruefung).toBeUndefined();
  });
  it("AV-03 : avec une collision, « geprüft » doit tomber aussi", async () => {
    const { t, d } = await scheinMitPruefung();
    S.einmal = VERWALTUNG_KEY;
    await verwaltungRepository.dokumentSpeichern({ id: d.id, mitarbeiterId: "m1", typId: t.id, ablaufAm: "2027-12-31", dateiId: "f-2", fname: "b.pdf" });
    expect(S.einmal).toBe(null);   // la collision a bien eu lieu
    const x = await lies(d.id);
    expect({ datei: x.dateiId, pruefung: x.pruefung && x.pruefung.status }).toEqual({ datei: "f-2", pruefung: undefined });
  });

  async function medizinischImKorb() {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "Erfundenes Attest", kategorie: "medizinisch" });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1", typId: t.id, ablaufAm: "2027-12-31", dateiId: "f-med", fname: "attest.pdf" });
    await verwaltungRepository.dokumentLoeschen(d.id, { akteur: "Verwalterin V", grund: "Art 17" });
    return d;
  }
  it("AV-04 témoin : sans collision, la purge détruit le binaire", async () => {
    const d = await medizinischImKorb();
    const r = await verwaltungRepository.dokumentEndgueltigLoeschen({ id: d.id, grund: "Art 17", akteur: "Verwalterin V", drole: "verwaltung" });
    expect({ entfernt: S.entfernt, bin: r.binaerEntfernt }).toEqual({ entfernt: ["f-med"], bin: true });
  });
  it("AV-04 : avec une collision, la purge doit détruire le binaire aussi", async () => {
    const d = await medizinischImKorb();
    S.einmal = VERWALTUNG_KEY;
    const r = await verwaltungRepository.dokumentEndgueltigLoeschen({ id: d.id, grund: "Art 17", akteur: "Verwalterin V", drole: "verwaltung" });
    expect(S.einmal).toBe(null);
    expect({ entfernt: S.entfernt, bin: r.binaerEntfernt }).toEqual({ entfernt: ["f-med"], bin: true });
  });

  it("AV-05 : avec une collision, le nouveau contrôle (même statut, autre note) est gardé", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "Erfundener Schein", kategorie: "schein" });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1", typId: t.id, ablaufAm: "2027-12-31" });
    await verwaltungRepository.dokumentPruefen({ id: d.id, status: "unklar", akteur: "Prüferin A", notiz: "X" });
    await new Promise((r) => setTimeout(r, 5));
    S.einmal = VERWALTUNG_KEY;
    const p = await verwaltungRepository.dokumentPruefen({ id: d.id, status: "unklar", akteur: "Prüfer B", notiz: "Y" });
    expect(S.einmal).toBe(null);
    const nach = (await lies(d.id)).pruefung;
    expect({ wer: nach.wer, retWer: p && p.wer }).toEqual({ wer: "Prüfer B", retWer: "Prüfer B" });
  });
});
