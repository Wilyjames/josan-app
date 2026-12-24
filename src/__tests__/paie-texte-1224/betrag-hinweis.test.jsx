// 24.12.2026 — le bandeau des montants dit ce que l'écran montre. Teamleiter en lecture (lohn:teamleiter_lesen) : /lohnauto montre chaque montant,
// le bandeau disait « diese Ansicht zeigt sie Ihnen nicht ». Aucun droit ne change. Personnes et montants inventés.
import fs from "node:fs";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import LohnBetragHinweis, { LOHN_BETRAG_HINWEIS } from "../../modules/lohn/components/LohnBetragHinweis.jsx";
import LohnBereich from "../../modules/lohn/components/LohnBereich.jsx";
import { LOHN_KONFIG_Q } from "../../modules/lohn/hooks.js";
import { an, sdMit, NAME } from "./_welt.js";

const NICHT = "diese Ansicht zeigt sie Ihnen nicht", ZEIGT = "Diese Ansicht zeigt dir die Beträge je Person", STRICH = "steht dafür ein Strich";
/** Les droits de la paie en production (rollenrechte-produktion.json + A11) ; `ohne` en retire. */
const rechte = (ohne = []) => setRechteZeilen(Object.entries({
  administrator: ["lohn.select", "lohn.betraege_lesen", "lohn.saetze_lesen", "sonder.verdienst_je_person"], lohn: ["lohn.select", "lohn.betraege_lesen", "lohn.saetze_lesen", "sonder.verdienst_je_person"],
  teamleiter: ["lohn.select", "lohnsatz.select", "lohn.saetze_lesen", "sonder.verdienst_je_person"].filter((r) => !ohne.includes(r)),
  qualitaetsmanagement: ["lohn.select", "lohn.saetze_lesen"], einsatzleiter: ["lohn.saetze_lesen"],
}).flatMap(([rolle, l]) => l.map((permission) => ({ rolle, permission }))));
const h = (drole, schirm = "lohnauto") => renderToStaticMarkup(<LohnBetragHinweis drole={drole} schirm={schirm} />);
beforeEach(() => { an(); rechte(); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-20T10:00:00+01:00")); });
afterEach(() => { vi.useRealTimers(); setRechteZeilen(null); });

describe("bandeau des montants", () => {
  it("Teamleiter : le tableau de /lohnauto montre le montant, le bandeau le dit", () => {
    queryClient.setQueryData(LOHN_KONFIG_Q.queryKey, { nurBestaetigt: false });
    const tag = { uhrzeit: "08:00-16:00", kunde: "Kunde-Probe", anr: "A-1", personal: [{ name: NAME, funktion: "Sipo" }] };
    const data = { stammdaten: sdMit(), weeks: [{ tag: "KW50", monday: "2026-12-07", blocks: [{ baustelle: "Probe", days: { MO: tag } }] }], dispoProfiles: {} };
    const schirm = renderToStaticMarkup(<QueryClientProvider client={queryClient}><LohnBereich data={data} drole="teamleiter" toast={() => {}} setStammdaten={() => {}} goto={() => {}} /></QueryClientProvider>);
    expect(schirm).toContain(NAME); expect(schirm).toMatch(/[1-9]\d*,\d\d €/);
    expect(h("teamleiter")).toContain(ZEIGT); expect(h("teamleiter")).not.toContain(NICHT); expect(h("teamleiter")).not.toContain(STRICH);
  });
  it("sans « Verdienst je Person » : /lohnauto montre encore les montants, la liste Büro un trait ; Lohn-Monat les cache, l'ancienne phrase y reste vraie", () => {
    rechte(["sonder.verdienst_je_person"]);
    expect(h("teamleiter")).toContain(ZEIGT); expect(h("teamleiter")).toContain(STRICH); expect(h("teamleiter", null)).toContain(NICHT);
  });
  it("sans le droit de lire les taux, aucun montant n'est calculé : l'ancienne phrase", () => { rechte(["lohn.saetze_lesen"]); expect(h("teamleiter")).toContain(NICHT); });
  it("QM et Einsatzleitung n'ont que le suivi Büro, avec des traits : phrase inchangée ; Lohn et Administrator : pas de bandeau", () => {
    for (const p of ["qm", "einsatzleiter"]) for (const s of ["lohnauto", null]) expect(h(p, s), p).toContain(LOHN_BETRAG_HINWEIS);
    for (const p of ["lohn", "master"]) expect(h(p), p).toBe("");
  });
  it("« Lohnabrechnungen » ne montre que des fichiers : le bandeau n'y promet aucun montant ; qui ne les voit nulle part garde l'ancienne phrase", () => {
    expect(h("teamleiter", "abrechnungen")).toBe("");
    expect(h("qm", "abrechnungen")).toContain(LOHN_BETRAG_HINWEIS);
    expect(fs.readFileSync("src/legacy/App.jsx", "utf8")).toContain('{view==="lohn"&&<><LohnBetragHinweis drole={drole} schirm="abrechnungen"/>');
  });
  it("l'app dit au bandeau quel écran il précède", () => expect(fs.readFileSync("src/legacy/App.jsx", "utf8")).toContain('{view==="lohnauto"&&<><LohnBetragHinweis drole={drole} schirm="lohnauto"/>'));
});
