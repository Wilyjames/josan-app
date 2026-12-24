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

describe("S1-FRAGEN · Einbau", () => {
  it("die Frage vor dem Laden: sie wird danach noch einmal gestellt", async () => {
    an(); expect(fragenTuer()).toBe(null); const faden = fragenFaden(); let n = 0;
    expect(faden.wartet({ erkannt: false })).toBe(true); await faden.nach({ erkannt: false }, { id: "a1", nochmal: () => { n += 1; } }); expect([n, !!fragenTuer()]).toEqual([1, true]);
    expect(VORRAT_MS).toBe(FRISCH_MS); expect(ALLE_FRAGEN.every((e) => frageHatLeser(e.id))).toBe(true);
  });
  it("AUS: die Antwort von gestern, und das Monde bleibt dasselbe Objekt", () => {
    schalterLeserSetzen(() => ({ [FRAGEN_SCHALTER]: "ein" }));   // seul « an » exact allume
    const faden = fragenFaden(), w = welt();
    expect(faden.welt(w)).toBe(w); expect(faden.nach({ laedt: [{ name: "verwaltung" }] }, { id: "a1" })).toBe(null);
    expect(frageStellen(F1, chefin, w).antwort?.katalog).toBeUndefined();
    expect(frageStellen("Wer ist an einem bestimmten Tag frei?", chefin, w).praezisierung).toBeTruthy();
  });
  it("AN: dieselbe Tür, die richtige Antwort, die Quelle mit Lesezeit", () => {
    an(); const e = frageStellen(F1, chefin, welt()), f = formulieren(e, "de");
    expect(f.saetze[0].text).toContain("1 Person hat zu wenig Ruhe"); expect(f.saetze[0].quelleText).toMatch(/^Wochenplan .*gelesen \d\d\.\d\d\.\d{4}, \d\d:\d\d Uhr$/);
    expect(ansichtFuerFrage(e.frage)).toBe("plan");
  });
  it("AN: « Wer ist frei? » ohne Tag meint heute; Woche und Baustelle werden respektiert", () => {
    an(); const e = frageStellen("Wer ist an einem bestimmten Tag frei?", chefin, welt());
    expect([e.frage, e.antwort.datum, e.antwort.gemessen]).toEqual(["tageslage", "2026-12-16", true]);
    expect(frageStellen("Wer arbeitet nächste Woche?", chefin, welt()).antwort.kopf).toBe("KW 52 (21.12.2026 bis 27.12.2026): 1 Person arbeitet.");
    expect(frageStellen("Wer ist morgen auf Gleis Beispiel?", chefin, welt()).antwort.kopf).toBe("Donnerstag, 17.12.2026 auf Gleis Beispiel: 2 Personen arbeiten.");
    // 23.12.2026 : Max ist am 22. krank gemeldet, also nicht frei ; dieselbe Antwort, wenn der Server nur « abwesend » schickt.
    for (const typ of ["krank", "abwesend"]) { const w = welt(); w.antraege = w.antraege.map((x) => (x.typ === "krank" ? { ...x, typ } : x)); expect(frageStellen("Wer ist nächste Woche frei?", chefin, w).antwort.zeilen).toEqual([]); }
    { const w = welt(); w.antraege = w.antraege.filter((x) => x.typ === "urlaub"); expect(frageStellen("Wer ist nächste Woche frei?", chefin, w).antwort.zeilen.map((z) => z.text)).toEqual(["Max Muster"]); }
    expect(frageStellen("Wer arbeitet morgen?", { drole: "ohne" }, welt()).refus).toBeTruthy();
  });
  it("AN: erst lesen, dann antworten, nur einmal je Quelle; dann die Fortsetzung", async () => {
    an(); let gelesen = 0;
    const vorrat = fragenVorrat({ quellen: { verwaltung: async () => { gelesen += 1; return quellen().verwaltung; }, buero: async () => [] }, jetzt: () => new Date(JETZT) });
    const faden = fragenFaden({ vorrat }), w0 = () => faden.welt({ ...welt(), fragen: undefined }), frage = "Wie viele Urlaubstage hat Anna noch?";
    let letzte = null; const stellen = (q) => { letzte = frageStellen(q, chefin, w0()); return faden.nach(letzte, { id: "a1", kontext: chefin, nochmal: () => stellen(q) }); };
    const p = stellen(frage); expect(letzte.antwort.kopf).toContain("wird gelesen"); expect(faden.wartet(letzte)).toBe(true);
    await p; expect(letzte.antwort.kopf).toContain("Anna Musterfrau"); expect(gelesen).toBe(1);
    await stellen("und Max Muster?"); expect(letzte.antwort.kopf).toBe("Max Muster hat noch 4 Tage Urlaub."); expect(gelesen).toBe(1);
  });
  it("AN: eine Quelle, die nicht kommt, wird als nicht gelesen gesagt", async () => {
    an(); const faden = fragenFaden({ vorrat: fragenVorrat({ quellen: { verwaltung: async () => { throw new Error("weg"); } }, jetzt: () => new Date(JETZT) }) });
    let e = null; const stellen = () => { e = frageStellen("Wer ist nicht planbar, und warum?", chefin, faden.welt({ ...welt(), fragen: undefined })); return faden.nach(e, { id: "a1", kontext: chefin, nochmal: stellen }); };
    await stellen(); expect(e.antwort.gemessen).toBe(false); expect(e.antwort.kopf).toBe("Nicht planbar: nicht gelesen.");
  });
  it("AN: zwei mögliche Personen werden zum Antippen angeboten", () => {
    an(); const w = welt(); w.data.stammdaten.mitarbeiter.push({ id: "m9", name: "Eva Muster" });
    const f = formulieren(frageStellen("Wie viele Nächte hat Muster im Dezember?", chefin, w), "de");
    expect(f.vorschlaege.map((v) => v.text)).toEqual(["Eva Muster", "Max Muster"]);
  });
  it("AN: unsicher, dann drei nahe Fragen zum Antippen; Fremdes bleibt « kenne ich nicht »", () => {
    an(); const f = formulieren(frageStellen("Lohnzettel und Zuschläge?", chefin, welt()), "de");
    const nah = formulieren(frageStellen("Nachweise irgendwas Baustelle offen", chefin, welt()), "de");
    for (const x of [f, nah]) if (x.art === "praezisierung") { expect(x.vorschlaege.length).toBeLessThanOrEqual(3); expect(x.vorschlaege.every((v) => v.ersetzen)).toBe(true); }
    for (const t of ["Wer ist Bundeskanzler?", "Wer hat Hunger?", "Wie groß ist Berlin?", "Hat jemand Durst?"]) expect([t, (frageStellen(t, chefin, welt()).refus || {}).code]).toEqual([t, "nicht_erkannt"]);
    expect(frageStellen("Hat jemand Geburtstag?", chefin, welt()).frage).toBe("wissen:frage_pers-f16");   // MA-1 24.12 : das weiß die App
  });
});
describe("S1-FRAGEN · die Antwort des Zwillings", () => {
  it("die Frage steht oben : beim Senden und mit der ersten Antwort, danach bewegt sich nichts ; AUS : nie", () => {
    const zeilen = [{ scrollIntoView: vi.fn() }, { scrollIntoView: vi.fn() }], doc = globalThis.document, raf = globalThis.requestAnimationFrame;
    globalThis.document = { querySelectorAll: () => zeilen }; globalThis.requestAnimationFrame = (f) => { f(); return 1; };
    try {
      const hoch = fragenFaden({ vorrat: {}, an: () => true }).zeigen(); hoch(); hoch(); hoch(); expect(zeilen[1].scrollIntoView).toHaveBeenCalledTimes(2); expect(zeilen[0].scrollIntoView).not.toHaveBeenCalled();
      const aus = fragenFaden({ vorrat: {}, an: () => false }).zeigen(); aus(); expect(zeilen[1].scrollIntoView).toHaveBeenCalledTimes(2);
    } finally { globalThis.document = doc; globalThis.requestAnimationFrame = raf; }
  });
});
