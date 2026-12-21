// M1.ba-03b · AB-ZB1 (geste terrain au banc local, profil lohn, 12.11) — « corriger une heure d'un MA dans l'app » :
// Zeiterfassung › Stunden abrechnen 600 min sur Dorian H. 09.11 → le Zeitbefund dit 10 h 00, le Lohn-Monat reste
// 10:57 / 226,81 € (même après rechargement). Cause : le décompte est rangé sous `s:<sid>|p:…`, l'Einsatz de la paie
// n'a pas de sid. Interrupteur AUS `zeitbefund:abrechnung_ohne_sid`. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, vi } from "vitest";
const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));
import { karteOder } from "../leser.js";
import { ABRECHNUNG_OHNE_SID_SCHALTER } from "../adapter.js";
import { lohnVoll } from "../../../lib/lohn.js";

const e = { id: "09.11-15.11.26_0_0_0", name: "Ma Eins", weekTag: "09.11-15.11.26", block: 0, tag: 0, pi: 0,
  date: new Date(2026, 10, 9), von: "07:00", bis: "15:00", net: 480, funktion: "100 SI", status: "Erfolgreich" };
const zusatz = { "s:s1-x|p:ma eins": { sid: "s1-x", tag: "2026-11-09", person: { name: "Ma Eins", maId: null },
  ort: { weekTag: "09.11-15.11.26", bi: 0, d: 0, pi: 0 }, quellen: {},
  korrekturen: [{ id: "k1", art: "abrechnung", feld: "abrechnung", kategorie: "einsatz_nicht_erfasst", text: "x", minuten: 600, version: 1, akteur: "Lohn", rolle: "lohn", ts: "2026-11-12T01:00:00Z" }] } };
const ist = { "09.11-15.11.26_0_0_0": { von: "07:05", bis: "19:02", st: "ok", plan: 480, name: "Ma Eins" } };
const sd = { mitarbeiter: [{ id: "m1", name: "Ma Eins" }], loehne: { m1: { "100 SI": 19.5 } } };
const netz = () => { const r = karteOder(null, { ist, zusatz }).istFuer(e); return lohnVoll(sd, e, e.date, r).net; };
beforeEach(() => { schalter.an = {}; });

describe("AB-ZB1 · le décompte du Lohn-Manager commande la paie", () => {
  it("AUS (aujourd'hui) : la paie garde l'Ist 10:57 (le décompte est perdu)", () => { expect(netz()).toBe(657); });
  it("AN : la paie prend les 600 minutes décomptées", () => { schalter.an = { [ABRECHNUNG_OHNE_SID_SCHALTER]: true }; expect(netz()).toBe(600); });
  it("AN : deux lignes candidates (ambiguës) → rien n'est deviné", () => {
    schalter.an = { [ABRECHNUNG_OHNE_SID_SCHALTER]: true };
    zusatz["s:s1-y|p:ma eins"] = { ...zusatz["s:s1-x|p:ma eins"], sid: "s1-y" };
    try { expect(netz()).toBe(657); } finally { delete zusatz["s:s1-y|p:ma eins"]; }
  });
});
