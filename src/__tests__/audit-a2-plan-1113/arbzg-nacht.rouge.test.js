// FAUTE-A2-plan-09 (décision du propriétaire, option A) — la règle de nuit légale
// sous l'interrupteur planung:arbzg_nacht. Rouge sur coord/train-ecrans-5
// @5e92b454df (ni la mesure de nuit, ni la règle n'existent), vert après.
// Le dernier bloc prouve qu'en AUS rien ne change.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../lib/woche.js";
import { arbzgMap } from "../../lib/planungsAssistent.js";
import { namensSchluessel } from "../../lib/format.js";
import * as A from "../../lib/arbzg.js";
import { arbzgSchreibPruefung } from "../../lib/arbzgSchreiben.js";
// Les semaines du banc sont des minuits LOCAUX (Berlin) et les nuits du changement d'heure n'existent qu'à Berlin. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

const NAME = "P-NACHT Muster";
const mkWoche = (monday, stunden) => {
  const b = emptyBlock();
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  for (const [d, u] of Object.entries(stunden)) {
    b.titles[d] = "P-NACHT-STADT";
    b.days[d] = { ...b.days[d], uhrzeit: u, status: "Erfolgreich" };
    perDay[d] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  }
  b.pers = [{ perDay }];
  return { tag: "KW", monday, blocks: [b] };
};
const lundi = (j, m) => new Date(2026, m - 1, j).toISOString();   // minuit LOCAL (Berlin), comme les vraies semaines
const AUG = lundi(17, 8);                   // lundi 17.08.2026 (heure d'été)
const REG = (x = {}) => ({ arbzg: { torAktiv: true, ...x } });
const nachtVon = (r) => r.befunde.filter((b) => b.regel === "nacht");
const voll = (von, bis, minuten) => { const h = []; for (let d = new Date(von + "T12:00:00"); d <= new Date(bis + "T12:00:00"); d.setDate(d.getDate() + 1)) h.push({ tag: A.nachtFenster ? d.toISOString().slice(0, 10) : "", minuten }); return h; };

describe("FAUTE-A2-plan-09 · la nuit se mesure (23–6 h, heure de Berlin)", () => {
  it("23:00-07:00 : sept heures de nuit, comptées au jour de début", () => {
    const m = A.arbzgMessung(mkWoche(AUG, { 0: "23:00-07:00" }), NAME, null, { nacht: true });
    expect(m.nachtJeTag[0]).toBe(7 * 60);
  });
  it("la nuit chevauche minuit, en été comme en hiver (22:00-06:00 = sept heures de nuit)", () => {
    expect(A.arbzgMessung(mkWoche(AUG, { 2: "22:00-06:00" }), NAME, null, { nacht: true }).nachtJeTag[2]).toBe(420);
    expect(A.arbzgMessung(mkWoche(lundi(16, 11), { 2: "22:00-06:00" }), NAME, null, { nacht: true }).nachtJeTag[2]).toBe(420);
  });
  it("les nuits du changement d'heure : 6 h au printemps, 8 h à l'automne", () => {
    // samedi 28.03.2026 → dimanche 29.03 (02:00 → 03:00) ; samedi 24.10 → dimanche 25.10 (03:00 → 02:00)
    expect(A.arbzgMessung(mkWoche(lundi(23, 3), { 5: "22:00-06:00" }), NAME, null, { nacht: true }).nachtJeTag[5]).toBe(360);
    expect(A.arbzgMessung(mkWoche(lundi(19, 10), { 5: "22:00-06:00" }), NAME, null, { nacht: true }).nachtJeTag[5]).toBe(480);
  });
});

describe("FAUTE-A2-plan-09 · la règle (EIN)", () => {
  it("la clé de l'interrupteur", () => { expect(A.ARBZG_NACHT).toBe("planung:arbzg_nacht"); });
  it("23:00-08:00 : journée de nuit de plus de huit heures, période non choisie → non évalué", () => {
    const r = A.arbzgPruefung({ name: NAME, tag: 0, woche: mkWoche(AUG, { 0: "23:00-08:00" }), einstellungen: REG(), nacht: true });
    expect(nachtVon(r)).toHaveLength(1);
    expect(nachtVon(r)[0].urteil).toBe(A.ARBZG_URTEIL.nicht_bewertet);
    expect(nachtVon(r)[0].text).toBe("Nachtarbeit über acht Stunden");
    expect(nachtVon(r)[0].grund).toBe(A.ARBZG_NACHT_TEXT.ohne_ausgleich);
  });
  it("la moyenne du MOIS CIVIL décide : chargée → refus, légère → rien", () => {
    const woche = mkWoche(AUG, { 0: "23:00-08:00" });
    const lourd = A.arbzgPruefung({ name: NAME, tag: 0, woche, nacht: true, bis: "2026-08-17",
      einstellungen: REG({ nachtAusgleichszeitraum: "kalendermonat" }), historie: voll("2026-08-01", "2026-08-31", 540) });
    expect(nachtVon(lourd)[0].urteil).toBe(A.ARBZG_URTEIL.verweigert);
    expect(nachtVon(lourd)[0].fenster).toMatchObject({ von: "2026-08-01", bis: "2026-08-31", wahl: "kalendermonat" });
    const leicht = A.arbzgPruefung({ name: NAME, tag: 0, woche, nacht: true, bis: "2026-08-17",
      einstellungen: REG({ nachtAusgleichszeitraum: "kalendermonat" }), historie: voll("2026-08-01", "2026-08-31", 400) });
    expect(nachtVon(leicht)).toEqual([]);
    expect(A.nachtFenster("2026-08-20", "4_wochen")).toMatchObject({ von: "2026-07-24", bis: "2026-08-20" });
  });
  it("la limite des deux heures : 04:00-14:00 (deux heures pile) n'est pas de la nuit, 03:30-13:30 l'est", () => {
    const pas = A.arbzgPruefung({ name: NAME, tag: 1, woche: mkWoche(AUG, { 1: "04:00-14:00" }), einstellungen: REG(), nacht: true });
    expect(nachtVon(pas)).toEqual([]);
    const oui = A.arbzgPruefung({ name: NAME, tag: 1, woche: mkWoche(AUG, { 1: "03:30-13:30" }), einstellungen: REG(), nacht: true });
    expect(nachtVon(oui)).toHaveLength(1);
  });
  it("l'exception de la GF reste possible sur un refus de nuit", () => {
    const r = A.arbzgPruefung({ name: NAME, tag: 0, woche: mkWoche(AUG, { 0: "23:00-08:00" }), nacht: true, bis: "2026-08-17",
      einstellungen: REG({ nachtAusgleichszeitraum: "4_wochen", ausgleichszeitraum: "24_wochen" }), historie: voll("2026-07-21", "2026-08-17", 540) });
    expect(r.urteil).toBe(A.ARBZG_URTEIL.verweigert);
    expect(A.arbzgAusnahme({ pruefung: r, von: "P-GF Muster", grund: "Störung", rechtsgrundlage: "§14" }).ok).toBe(true);
  });
  it("la carte d'écran porte « Nacht > 8h », et la porte d'écriture voit un service qui glisse vers la nuit", () => {
    const w = mkWoche(AUG, { 0: "23:00-08:00" });
    expect(arbzgMap(w, { nacht: true })[`${namensSchluessel(NAME)}|0`]).toContain("Nacht > 8h");
    // même durée, déplacée de jour à nuit : la porte la rejuge (nicht_bewertet, sans historie : pas de refus)
    const alt = mkWoche(AUG, { 0: "08:00-17:00" });
    const { verstoesse } = arbzgSchreibPruefung({ alt, neu: w, nacht: true });
    expect(verstoesse).toEqual([]);
  });
});

describe("FAUTE-A2-plan-09 · AUS : la prod est inchangée", () => {
  it("sans le drapeau : mesure, jugement et carte sont ceux d'avant", () => {
    const w = mkWoche(AUG, { 0: "23:00-08:00" });
    expect(Object.keys(A.arbzgMessung(w, NAME))).toEqual(["gemessen", "jeTag", "ruheLuecken"]);
    const r = A.arbzgPruefung({ name: NAME, tag: 0, woche: w, einstellungen: REG() });
    expect(nachtVon(r).map((b) => [b.text, b.urteil])).toEqual([[A.ARBZG_TEXT.ohne_nachtregel, A.ARBZG_URTEIL.nicht_bewertet]]);
    const r2 = A.arbzgPruefung({ name: NAME, tag: 0, woche: w, einstellungen: REG({ nachtRegel: true }) });
    expect(nachtVon(r2), "nachtRegel posé, AUS : « frei » comme avant").toEqual([]);
    expect(arbzgMap(w)[`${namensSchluessel(NAME)}|0`] || []).not.toContain("Nacht > 8h");
    expect(JSON.stringify(arbzgSchreibPruefung({ alt: null, neu: w }))).toBe(JSON.stringify(arbzgSchreibPruefung({ alt: null, neu: w, nacht: false })));
  });
});
