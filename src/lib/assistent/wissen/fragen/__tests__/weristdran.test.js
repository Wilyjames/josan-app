// S1-FRAGEN · un refus nomme seulement des personnes qui voient vraiment la réponse, le métier du sujet d'abord.
import { describe, it, expect } from "vitest";
import { ALLE_FRAGEN, darfFrage, frageAnsicht, frageAntworten } from "../index.js";
import { BUERO_PROFILE } from "../../szenario.js";
import { DROLE_LABEL, profileMitAnsicht } from "../../../../roles.js";
import { LESER } from "../leser/index.js";
import { relaisVorschlagen } from "../../../staffelstab.js";
import { welt } from "./welt.js";

const text = (id, drole) => frageAntworten({ id, zeit: {}, verstanden: [] }, { drole }, welt()).refus.text;
const nachName = (n) => BUERO_PROFILE.find((p) => DROLE_LABEL[p] === n);

describe("S1-FRAGEN · wer es sehen kann", () => {
  it("jede Frage, jedes Profil: wer genannt ist, darf es wirklich sehen", () => {
    const falsch = []; let refus = 0;
    for (const { id } of ALLE_FRAGEN) if (!id.startsWith("ma-")) for (const drole of BUERO_PROFILE) {
      if (darfFrage(id, { drole })) continue; refus++;
      const t = text(id, drole), m = /Sehen (?:können|kann) es: (.*)\.$/.exec(t);
      for (const n of m ? m[1].split(" oder ") : []) { const p = nachName(n); if (!p || p === drole || p === "master" || !darfFrage(id, { drole: p })) falsch.push([id, drole, n]); }
      if (!m && !t.endsWith("Frag die Geschäftsführung.")) falsch.push([id, drole, t]);
    }
    expect(refus).toBeGreaterThan(200); expect(falsch).toEqual([]);
  });
  it("das Fach zuerst", () => {
    expect(text("unt-f1", "lnb")).toContain("Sehen können es: Unterkunft oder Einsatzleitung.");
    expect(text("fz-f3", "lnb")).toContain("Sehen können es: Fuhrpark oder Einsatzleitung.");
    expect(text("mat-f7", "lohn")).toContain("Sehen können es: Materialwirtschaft oder Einsatzleitung.");
    expect(darfFrage("plan-f10", { drole: "einsatzleiter" })).toBe(true);   // Recht 5 (Chef, 24.12.) : die Einsatzleitung sieht, was sich im Plan geändert hat
    expect(text("plan-f10", "lohn")).toMatch(/Sehen können es: .*Einsatzleitung/);
  });
  it("die Weitergabe geht nur an Profile, die antworten können", () => {
    const falsch = [];
    for (const { id } of ALLE_FRAGEN) if (!id.startsWith("ma-") && frageAnsicht(id)) for (const drole of profileMitAnsicht(frageAnsicht(id))) if (!darfFrage(id, { drole }) && !LESER[id].darf) falsch.push([id, drole]);
    expect(falsch).toEqual([]);
  });
  it("Lohn mit Beträgen: nur Lohn, Geschäftsführung, Administrator ; das QM öffnet den Bildschirm, sieht aber keine Beträge", () => {
    for (const id of ["lohn-f13", "lohn-f14", "lohn-f15", "lohn-f16", "lohn-f17"]) { const refus = frageAntworten({ id, zeit: {}, verstanden: [] }, { drole: "verwaltung" }, welt()).refus; expect(relaisVorschlagen(null, { profil: "verwaltung", refus, ansicht: frageAnsicht(id), frage: "?" }).an, id).toEqual(["lohn", "chefin", "master"]); }
  });
});
