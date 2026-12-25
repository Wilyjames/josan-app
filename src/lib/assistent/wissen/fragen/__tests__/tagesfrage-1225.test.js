import { fragenStellen } from "../index.js";
// S1-FRAGEN · l'intégration : clé AUS = l'assistant d'hier (jamais d'appel) ; clé AN = la question lit ce qu'il lui faut, puis répond, et la suite se comprend.
import { describe, it, expect, afterEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../../../schalterKarte.js";
import { frageStellen, ansichtFuerFrage } from "../../../faktenraum.js";
import { formulieren } from "../../../formulierung.js";
import { fragenFaden } from "../../../../../modules/assistent/wissen/useFragen.js";
import { fragenVorrat } from "../../../../../modules/assistent/wissen/fragenLaden.js";
import { FRAGEN_SCHALTER } from "../schalter.js";
import { fragenTuer, frageHatLeser } from "../tuer.js";
import { FRISCH_MS, ALLE_FRAGEN } from "../index.js";
import { FRISCH_MS as VORRAT_MS } from "../../../../../modules/assistent/wissen/fragenLaden.js";
import { welt, quellen, JETZT } from "./welt.js";

const chefin = { drole: "chefin", person: { name: "Muster Chefin" } };
const an = (mehr = {}) => schalterLeserSetzen(() => ({ [FRAGEN_SCHALTER]: "an", "josan:wissen_voll_1213": "an", ...mehr }));
afterEach(() => schalterLeserSetzen(() => ({})));
const F1 = "Wer hat in dieser Woche zu wenig Ruhezeit?";

import { tagesFrage, ohneBitte } from "../../../tagesFrage1225.js"; import { unterwegs } from "../../../../../modules/assistent/unterwegs.js"; import { katalogOrdre } from "../../../katalogOrdre1224.js";
const JETZT25 = new Date("2026-12-25T17:00:00+01:00");
describe("Chef 25.12. : « was kommt am 27. Dezember auf uns zu » bekommt eine Antwort, keinen Schirm", () => {
  it.each(["Was kommt am 27. Dezember auf uns zu?", "was kommt auf uns zu am 27 dezember", "Was steht am 27.12. an", "Wily, sag mir mal was am 27. Dezember zu uns kommt", "Was erwartet uns am 27ten?", "Wie sieht der 27. Dezember aus?", "Was ist am siebenundzwanzigsten Dezember los", "Was haben wir am Sonntag, den 27.12.2026?", "Qu'est-ce qui vient à nous le 27 décembre ?", "Qu est-ce qui nous attend le 27 décembre"])("%s", (s) => {
    expect(tagesFrage(s, JETZT25)).toEqual({ zeit: "am 27.12.2026" }); });
  it.each(["Zeig mir den Plan", "Was kostet Kraftstoff im Dezember?", "Was macht Max am 27.12.?", "Plane Max am 27. Dezember ein", "Was kommt diese Woche?", "Was droht?", "Wer fährt morgen?"])("nicht : %s", (s) => { expect(tagesFrage(s, JETZT25)).toBe(null); });
  it("die Bitte davor fällt weg, der Nebensatz wird die Frage", () => {
    expect(["Erzähl mir mal, wer morgen arbeitet", "Sag mir wie viele Leute morgen fehlen", "ich will wissen ob Max morgen arbeitet"].map(ohneBitte)).toEqual(["Wer arbeitet morgen?", "Wie viele Leute fehlen morgen?", "Arbeitet Max morgen?"]);
    expect(["Sag mir Bescheid wenn Max kommt", "sag Max wann er kommt", "Wer fährt morgen?"].map(ohneBitte)).toEqual([null, null, null]); });
  it("in der App : die Antwort des Tages mit Zahlen, kein Schirm", () => {
    an(); const w = welt(), satz = "Wily, sag mir mal was morgen auf uns zukommt"; expect(katalogOrdre(satz)).toBe(null);
    const u = unterwegs(satz, { welt: w, kontext: chefin, faden: [], jetzt: new Date("2026-12-16T09:00:00+01:00") }); expect(u && u.satz).toBe("⇢plan-f28 tageslage morgen");
schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })); const l = fragenStellen(u.satz, { drole: "chefin", person: { name: "Muster" } }, welt()), a = l.antwort; expect((l.laedt || []).map((q) => q.name)).not.toContain("material");   // das Lager hält die Antwort nicht auf
    expect(a.kopf).toMatch(/^Donnerstag, 17\.12\.2026: \d+ Schicht/); expect(a.zeilen.length).toBeGreaterThan(0); });
});
