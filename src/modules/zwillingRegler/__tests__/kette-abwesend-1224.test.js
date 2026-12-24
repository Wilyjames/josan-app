// 24.12.2026 — une personne krank (ou en congé libéré) n'est pas « bestätigt » : la même règle au Leitstand, dans la Kette der Stunde et à la gare.
// Données inventées (hotfix-kette-1213.welt.js).
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import * as W from "./hotfix-kette-1213.welt.js";
import { setBestaetigungsTor, setDurchfuehrung, weekEinsaetze, geplanteSchicht } from "../../../lib/woche.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { einsatzIso } from "../../abwesenheit/deckung.js";
import { abwesendeLesen, wochenMitAbwesenden } from "../../abwesenheit/ketteAbwesend1224.js";
import { stundenBestaetigt } from "../../planspielFassung/direkt/teile/stunde.js";
import { standOhneAbwesende } from "../../../lib/abwesendGedeckt1224.js";
import { ketteVoll, wocheMessenVoll } from "../leitstand/kette.js";
import { nurFreigabeStatus, nurIstErfasst } from "../leitstand/laden.js";
import { ketteWahrMessen, ketteWahrRechnen, schichtWeg, zeitraum } from "../kettePremium/wahrheit.js";

const R1 = (x) => Math.round(x * 10) / 10;
beforeAll(() => { setBestaetigungsTor(W.bestaetigungsTor()); const k = { "fix:stundenkette_wahrheit_1213": "an" }; schalterLeserSetzen(() => k); _readFromFuerBank(k); });
afterAll(() => { setBestaetigungsTor(null); schalterLeserSetzen(null); _readFromFuerBank(null); });
afterEach(() => { setDurchfuehrung({}); });

const std = (e) => (Number(e.net) || 0) / 60;
const fest = (w) => weekEinsaetze(w).filter((e) => geplanteSchicht(e) && !e.unbestaetigt && std(e) > 0);
const opfer = () => { for (const w of W.wochen()) for (const e of fest(w)) return { w, e }; throw new Error("keine bestätigte Schicht"); };
const antrag = (mehr = {}) => { const { w, e } = opfer(), tag = einsatzIso(e, w.monday); return { id: "a1", typ: "krank", status: "genehmigt", mitarbeiterId: e.maId || "", name: e.name, von: tag, bis: tag, ...mehr }; };
const mit = (a, freigaben = {}) => wochenMitAbwesenden(W.wochen(), { antraege: [a], freigaben });
const drei = (weeks) => weeks.reduce((s, w) => s + Object.values(wocheMessenVoll(w, { vorschau: true }).jeProjekt).reduce((n, p) => n + p.glieder[3].stunden, 0), 0);
const zwei = (weeks) => weeks.reduce((s, w) => s + Object.values(wocheMessenVoll(w, { vorschau: true }).jeProjekt).reduce((n, p) => n + p.glieder[2].stunden, 0), 0);
// les heures de la personne ce jour-là, confirmées
const gedeckt = () => { const { w, e } = opfer(), tag = einsatzIso(e, w.monday); return fest(w).filter((x) => x.name === e.name && einsatzIso(x, w.monday) === tag).reduce((s, x) => s + std(x), 0); };

describe("krank n'est pas « bestätigt »", () => {
  it("le maillon 3 perd exactement les heures de la personne absente ; le maillon 2 (geplant) ne bouge pas", () => {
    const vor = W.wochen(), nach = mit(antrag());
    expect(gedeckt()).toBeGreaterThan(0);
    expect(R1(drei(vor) - drei(nach))).toBe(R1(gedeckt()));
    expect(zwei(nach)).toBe(zwei(vor));
  });
  it("un Urlaub ne couvre que s'il est libéré ; un Antrag pas accordé ne couvre rien", () => {
    const vor = drei(W.wochen()), u = antrag({ typ: "urlaub" });
    expect(drei(mit(u, { a1: { antragId: "a1", status: "offen" } }))).toBe(vor);
    expect(drei(mit(u, { a1: { antragId: "a1", status: "freigegeben" } }))).toBeLessThan(vor);
    expect(drei(mit(antrag({ status: "eingereicht" })))).toBe(vor);
  });
  it("Leitstand et Kette der Stunde perdent les mêmes heures, au même maillon", () => {
    const er = W.erfasst(), z = zeitraum(W.HEUTE), weeks = mit(antrag()); setDurchfuehrung(er.durch);
    const ls = ketteVoll(weeks, { lnState: W.lnState(), istState: nurFreigabeStatus(er.ist), bis: W.HEUTE, wahr: { durch: er.durch, ist: nurIstErfasst(er.ist), anwesen: er.anwesen } }).kette;
    const kd = ketteWahrRechnen(ketteWahrMessen(weeks, { von: z.von, bis: W.HEUTE, ...er, ln: W.lnState() }));
    for (const nr of [2, 3, 4]) expect([nr, R1(ls.glieder.find((g) => g.nr === nr).verlust || 0)]).toEqual([nr, kd.glieder[nr - 1].verlust]);
  });
  it("le Planspiel recompte pareil : la réponse « oui » d'une personne absente ne vaut plus oui", () => {
    const zahl = (weeks) => weeks.reduce((s, w) => s + stundenBestaetigt(weekEinsaetze(w).filter(geplanteSchicht), { zaehlt: () => true, bestaetigt: (e) => standOhneAbwesende(e, () => !e.unbestaetigt) }), 0);
    expect(R1(zahl(W.wochen()) - zahl(mit(antrag())))).toBe(R1(gedeckt()));
  });
  it("la preuve à SON nom l'emporte ; le LN de l'équipe n'en est pas une", () => {
    const e0 = { ...opfer().e, abwesendGedeckt: true }, tag = e0.weekTag;
    expect(schichtWeg(e0, tag, {})[3]).toBe("nein");
    expect(schichtWeg(e0, tag, { ist: { [e0.id]: { von: "erfasst", bis: "erfasst" } } })).toMatchObject({ 3: "ja", 4: "ja" });
    expect(schichtWeg({ ...e0, ln: true }, tag, { ln: { [`${tag}|${e0.block}|${e0.tag}`]: { st: "geprueft" } } })[3]).toBe("nein");
  });
  it("seul « couvert » voyage : ni motif, ni dates, ni nom ; une semaine sans absence reste le même objet ; une lecture tombée ne pose rien", async () => {
    const vor = W.wochen(), nach = wochenMitAbwesenden(vor, { antraege: [antrag({ grund: "geheim" })], freigaben: {} });
    const neu = nach.filter((w, i) => w !== vor[i]);
    expect(neu).toHaveLength(1);
    expect(JSON.stringify(neu[0].abwesendGedeckt)).toMatch(/^\{("\d+\|\d+\|\d+":true,?)+\}$/);
    expect(vor.some((w) => w.abwesendGedeckt)).toBe(false);
    expect(wochenMitAbwesenden(vor, await abwesendeLesen(async () => { throw new Error("weg"); }))).toBe(vor);
  });
});
