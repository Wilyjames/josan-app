// 32b (A.chef-train …s8t3) — F-080-1 derrière l'interrupteur verlauf:lohnsatz_maske.
// AUS (absent, la prod) : la porte `richtigstellen` refuse avec la phrase de la prod, mot pour mot,
// et l'écran offre le geste comme en prod (`!erlaubt`). AN : le refus du QM dit sa vraie cause.
// La RÈGLE de droit (darfRichtigstellen && darfSchreiben("verlauf", …, schreibRechteAktuell()))
// est la même dans les deux états : aucun droit vivant n'est retiré.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { logEreignis, verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { verlaufRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { LOHNSATZ_SCHALTER } from "../lohnMaske.js";

const PROD = "Richtigstellung nicht erlaubt — nur wer den ganzen Verlauf liest, darf ihn richtigstellen.";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); setVerlaufAkteur({ name: "Test Leitung", rolle: "master" }); });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); _resetDemo(); _readFromFuerBank(null); });
async function zeile() {
  await logEreignis({ domaene: "planung", aktion: "schicht_bestaetigt", akteur: "Erfundene Person", grund: "Testwelt" });
  return (await verlaufListe())[0];
}
async function alsQm() {
  const o = await zeile(); setVerlaufAkteur({ name: "Test QM", rolle: "qm" });
  return verlaufRepository.richtigstellen({ original: o, grund: "Akteur falsch" });
}

describe("F-080-1 · AUS = la prod", () => {
  it("le QM est refusé avec la phrase de la prod, rien n'est écrit", async () => {
    const r = await alsQm();
    expect(r).toEqual({ ok: false, fehler: PROD });
    expect((await verlaufListe()).filter((e) => e.aktion === "eintrag_richtiggestellt")).toHaveLength(0);
  });
  it("le Master corrige comme en prod", async () => {
    const o = await zeile();
    const r = await verlaufRepository.richtigstellen({ original: o, grund: "Akteur falsch" });
    expect(r.ok).toBe(true);
  });
});
describe("F-080-1 · AN = la correction", () => {
  it("le QM est refusé, et le refus dit « kein Schreibrecht »", async () => {
    _readFromFuerBank({ [LOHNSATZ_SCHALTER]: "an" });
    const r = await alsQm();
    expect(r.ok).toBe(false);
    expect(r.fehler).toMatch(/kein Schreibrecht/);
  });
  it("le Master corrige toujours (aucun droit retiré)", async () => {
    _readFromFuerBank({ [LOHNSATZ_SCHALTER]: "an" });
    const r = await verlaufRepository.richtigstellen({ original: await zeile(), grund: "Akteur falsch" });
    expect(r.ok).toBe(true);
  });
});
describe("F-080-1 · la porte garde la ligne de droit de la prod", () => {
  it("repository.js : la règle est relue à chaque appel (schreibRechteAktuell), inchangée", () => {
    const SRC = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    expect(SRC).toContain('    if (!darfRichtigstellen(rolle) || !darfSchreiben("verlauf", rolle, schreibRechteAktuell())) {');
  });
  it("VerlaufView : AUS offre comme la prod, AN suit la règle de la porte", () => {
    const VUE = readFileSync(new URL("../components/VerlaufView.jsx", import.meta.url), "utf8");
    expect(VUE).toContain("const darfKorrigieren = !erlaubt && (!lsm || richtigstellenErlaubt(drole));");
  });
});
