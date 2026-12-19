// C2-APPELANTS-A (compte 2, 19.12.2026) — A5 : l'enveloppe `mitRahmenLeser`, appelant de `mitRahmen` (rahmenZeilen.js).
// Clé concept:v2_audit_14_15_1219. AUS → même objet (app identique à l'octet) ; AN → les six lignes du cadre.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { AUDIT_14_15_SCHALTER } from "../variantenVerlauf.js";
import { mitRahmenLeser, rahmenKarte } from "../../gedaechtnis/rahmenLeser.js";
import { v2Antworten } from "../../anschluss/assistent.js";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));

const FRAGE = { text: "verdikte" };
const RAHMEN = [/^Stand: /, /^Umfang: /, /^Quelle: /, /^Rechnung: /, /^Fehlende Daten: /, /^Vorgeschlagene Aktion: /];

describe("A5 · mitRahmenLeser — clé AUS : rien ne change", () => {
  it("clé absente : la réponse du lecteur est rendue telle quelle (même objet)", () => {
    karte({});
    const antwort = { kopf: "k", zeilen: [{ text: "z" }], rahmen: { umfang: "Wochenplan" } };
    expect(mitRahmenLeser(() => antwort)(FRAGE, {})).toBe(antwort);
  });
  it("clé ≠ \"an\", carte illisible : même objet", () => {
    const antwort = { kopf: "k", zeilen: [], rahmen: {} };
    karte({ [AUDIT_14_15_SCHALTER]: "ja" });
    expect(mitRahmenLeser(() => antwort)(FRAGE, {})).toBe(antwort);
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    expect(rahmenKarte()).not.toEqual({ [AUDIT_14_15_SCHALTER]: "an" });
    expect(mitRahmenLeser(() => antwort)(FRAGE, {})).toBe(antwort);
  });
  it("le vrai lecteur V2 : sortie identique à l'octet, clé AUS", () => {
    karte({});
    const welt = { jetzt: new Date(Date.UTC(2026, 11, 18, 15, 40)) };
    expect(JSON.stringify(mitRahmenLeser(v2Antworten)(FRAGE, welt))).toBe(JSON.stringify(v2Antworten(FRAGE, welt)));
  });
});

describe("A5 · mitRahmenLeser — clé AN : le cadre est montré", () => {
  it("le vrai lecteur V2 : les six lignes du cadre suivent les lignes de la réponse", () => {
    karte({ [AUDIT_14_15_SCHALTER]: "an" });
    const welt = { jetzt: new Date(Date.UTC(2026, 11, 18, 15, 40)) };
    const vorher = v2Antworten(FRAGE, welt);
    const r = mitRahmenLeser(v2Antworten)(FRAGE, welt);
    expect(r.kopf).toBe(vorher.kopf);
    const neu = r.zeilen.slice(vorher.zeilen.length);
    expect(neu).toHaveLength(6);
    neu.forEach((z, i) => { expect(z.text).toMatch(RAHMEN[i]); expect(z.rahmen).toBe(true); });
    expect(neu[0].text).toBe("Stand: Fr 18.12. 16:40");
    expect(neu[4].text).toBe("Fehlende Daten: Wochenplan nicht gelesen");
  });
  it("réponse sans cadre : rendue telle quelle ; lecteur rendant null : null", () => {
    karte({ [AUDIT_14_15_SCHALTER]: "an" });
    const ohne = { kopf: "k", zeilen: [] };
    expect(mitRahmenLeser(() => ohne)(FRAGE, {})).toBe(ohne);
    expect(mitRahmenLeser(() => null)(FRAGE, {})).toBe(null);
  });
  it("jamais de montant ni de motif d'absence dans le cadre", () => {
    karte({ [AUDIT_14_15_SCHALTER]: "an" });
    const r = mitRahmenLeser(v2Antworten)(FRAGE, { jetzt: new Date(Date.UTC(2026, 11, 18, 15, 40)) });
    const text = r.zeilen.map((z) => z.text).join("\n");
    expect(text).not.toMatch(/€|EUR|Lohn|krank|Urlaub/i);
  });
});
