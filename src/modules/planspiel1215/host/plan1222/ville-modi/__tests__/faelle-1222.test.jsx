// 10.1 le lien vers un cas, 10.7 les différences depuis la simulation. Données inventées ; le lien est celui de la V2 (warum/modell.js).
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { fallFinden, fallOeffnen, fallAdresse, hatFall, simulationLesen, NICHT_SICHTBAR } from "../faelle.js";
import { SeitSim } from "../Modi.jsx";
import { diensteAus } from "../modell.js";
import * as W from "../../../../../v2/ansicht/warum/modell.js";
import * as A from "../../../../../v2/ansicht/warum/adresse.js";
import { zusagen, JETZT, HEUTE } from "./_probe.js";

const dienste = diensteAus(zusagen(), { jetzt: JETZT }), d = dienste.find((x) => x.baustelle === "Probeheim");
const v = (o = {}) => ({ id: "v1", kurz: "K1", zustand: "zu_bestaetigen", baustelle: "Probeheim", tag: "Do 24.12.", gruende: [], fehlend: [], quellen: {}, segment: { von: d.beginn, bis: d.ende }, ...o });
const mod = (verdikte, stand = {}) => ({ module: async () => [{ ...A, fallAdresseVergessen: () => true }, W, { v2LageFuerLeser: () => ({ verdikte }) }, { aktuellerLeser: () => ({}) }, { appStand: () => stand }] });

describe("lien vers un cas", () => {
  it("aller et retour : le même service, dit inchangé", async () => {
    const url = await fallAdresse(d, HEUTE, { ...mod([v()]), ort: { origin: "https://x" } }); expect(url).toMatch(/^https:\/\/x\/\?ort=%2Fmein_zwilling&v2fall=/); expect(hatFall(new URL(url).search)).toBe(true);
    const r = await fallOeffnen(new URL(url).search, dienste, HEUTE, mod([v()])); expect(r.auswahl).toBe(d.id); expect(r.hinweis.text).toMatch(/unverändert/);
    const alt = await fallOeffnen(new URL(url).search, dienste, HEUTE, mod([v({ zustand: "bereit" })])); expect(alt.auswahl).toBe(d.id); expect(alt.hinweis.zeilen.join(" ")).toMatch(/^Zustand: zu bestätigen → bereit/);
  });
  it("cas invisible ou lien illisible : une phrase sans libellé ; plan pas encore lu : on réessaie", async () => {
    expect(fallFinden({ status: "nicht_sichtbar", v: null, aenderungen: [] }, dienste)).toEqual({ auswahl: null, hinweis: { text: NICHT_SICHTBAR, zeilen: [] } });
    const url = await fallAdresse(d, HEUTE, { ...mod([v()]), ort: { origin: "https://x" } }), q = new URL(url).search;
    expect((await fallOeffnen(q, dienste, HEUTE, mod([]))).hinweis.text).toBe(NICHT_SICHTBAR); expect((await fallOeffnen("?v2fall=quatsch", dienste, HEUTE, mod([v()]))).auswahl).toBe(null);
    expect(await fallOeffnen(q, dienste, HEUTE, mod([v()], null))).toBe(null); expect(await fallAdresse(d, HEUTE, { ...mod([]), ort: { origin: "https://x" } })).toBe("");
  });
});
describe("depuis la simulation", () => {
  it("rien au premier état ; ensuite les différences ; « übernehmen » repart de maintenant ; sans droit, rien", async () => {
    let stand = { a: 1 }, plan = true; const seit = vi.fn(() => ({ gleich: false, quellen: ["Abwesenheiten"], zeilen: [{ zeile: "x", aenderung: "Abwesenheit neu", entscheidung: "Team neu prüfen", anzahl: 1 }], neuRechnen: 1, stabil: 7, entfallen: 0 }));
    const o = { module: async () => [{ seitSimulation: seit }, { aktuellerLeser: () => ({ darf: { plan } }) }, { appStand: () => stand }] }, erst = stand;
    expect(await simulationLesen(HEUTE, { ...o, neu: true })).toBe(null); stand = { a: 2 }; const r = await simulationLesen(HEUTE, o); expect(seit).toHaveBeenCalledWith(erst, stand, { heute: HEUTE });
    const h = renderToStaticMarkup(<SeitSim r={r} t={{}} />); expect(h).toMatch(/Neu zu rechnen: <b>1 Dienst<\/b> · gültig geblieben: <b>7 Dienste<\/b>/); expect(renderToStaticMarkup(<SeitSim r={null} t={{}} />)).toBe("");
    plan = false; expect(await simulationLesen(HEUTE, o)).toBe(null); plan = true; expect(await simulationLesen(HEUTE, { ...o, neu: true })).toBe(null);
  });
});
