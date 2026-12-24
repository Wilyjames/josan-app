// 24.12.2026 (Z5, RECETTE R30) — fix:monat_ungelesen_1224 : un Monatsabschluss pas lu bloque, mais ne se dit plus « abgeschlossen ».  Faux serveur, mois inventés.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
const welt = vi.hoisted(() => ({ tot: false, magasin: {}, kopie: null, fehler: false, hoerer: new Set() }));
vi.mock("../storage.js", async (orig) => ({ ...(await orig()), sGet: async (k, fb) => { welt.fehler = welt.tot; if (welt.tot) return welt.kopie || fb; for (const f of welt.hoerer) f(); return welt.magasin[k] ?? fb; }, frischGelesen: () => !welt.fehler }));
vi.mock("../leseFehler.js", async (orig) => ({ ...(await orig()), leseFehlerFuer: () => (welt.fehler ? { key: "x" } : null), aufLeseFehler: (f) => { welt.hoerer.add(f); return () => welt.hoerer.delete(f); }, leseFehlerErneut: async () => welt.tot }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => k === "lohn:sperre_failclosed" }));
import { schalterLeserSetzen } from "../schalterKarte.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../../modules/abschluss/repository.js";
import { korrekturKontext } from "../../modules/durchfuehrung/repository.js";
import { grundNachAbschluss } from "../../modules/zeitbefund/spaeteKorrektur.js";
import { lnNachAbschlussText } from "../../modules/ln/lnMonatSperre.js";
import { frage, frageHostSetzen, _frageZuruecksetzen } from "../frage.js";
import * as U from "../monatUngelesen1224.js";
import { monatUngelesenToast } from "../monatRunde1224.js";

const M = "2026-11", SATZ = `Monat ${M} ist abgeschlossen — zuerst den Monat wieder öffnen`;
let karte;
const an = (ja) => { karte = { "lohn:sperre_failclosed": "an", ...(ja ? { "fix:monat_ungelesen_1224": "an" } : {}) }; schalterLeserSetzen(() => karte); };
beforeEach(() => { U._monatUngelesenVergessen(); _frageZuruecksetzen(); Object.assign(welt, { tot: false, magasin: { [ABSCHLUSS_KEY]: {} }, kopie: null, fehler: false }); an(true); });

/** Une boîte qui note les questions et répond dans l'ordre. */
function hote(...antworten) { const gestellt = []; frageHostSetzen((e) => { gestellt.push(e); const a = antworten.shift(); queueMicrotask(() => { if (typeof a === "function") e.aufloesen(...a()); else e.aufloesen(!!a); }); }); return gestellt; }

describe("la phrase", () => {
  it("AUS : hier, mot pour mot ; AN : « nicht gelesen », et le mois reste bloqué", async () => {
    welt.tot = true;
    an(false); expect(await abschlussRepository.istGeschlossen(M)).toBe(true); expect(U.zuFehler(SATZ).message).toBe(SATZ); expect(monatUngelesenToast(SATZ, "err")).toBe(SATZ);
    an(true); expect(await abschlussRepository.istGeschlossen(M)).toBe(true); expect(U.zuFehler(SATZ)).toMatchObject({ message: U.UNGELESEN_SATZ, monatUngelesen: true });
    expect(U.monatSatz("November 2026 — Monat abgeschlossen: keine Änderung mehr möglich.")).toBe(U.UNGELESEN_SATZ); expect(U.monatSatz("Monat abgeschlossen — keine Änderung möglich")).toBe(U.UNGELESEN_SATZ);
  });
  it("un mois vraiment clos reste « abgeschlossen » : lu au serveur, ou su par la copie de l'appareil", async () => {
    welt.magasin[ABSCHLUSS_KEY] = { [M]: { status: "geschlossen" } }; await abschlussRepository.istGeschlossen(M); expect(U.monatSatz(SATZ)).toBe(SATZ);
    welt.tot = true; welt.kopie = welt.magasin[ABSCHLUSS_KEY]; await abschlussRepository.istGeschlossen("2026-12"); await abschlussRepository.istGeschlossen(M); expect(U.monatSatz(SATZ)).toBe(SATZ); expect(U.istUngelesen("2026-12")).toBe(true);
  });
  it("les autres phrases ne bougent pas", async () => {
    welt.tot = true; await abschlussRepository.istGeschlossen(M);
    for (const t of ["Monat ist nicht geschlossen", `Büro-Monat ${M} ist geschlossen.`, "Monatsabschluss gespeichert", "Schicht abgeschlossen", `Monat ${M} noch nicht abgeschlossen`]) expect(U.monatSatz(t)).toBe(t);
    expect(monatUngelesenToast(SATZ, "ok")).toBe(SATZ); expect(monatUngelesenToast(null, "err")).toBe(null);
  });
  it("le refus de la Durchführung ne réclame plus un motif", async () => {
    welt.tot = true; an(false); expect((await korrekturKontext({ schichtDatum: `${M}-05`, rolle: "teamleiter" })).fehler.join()).toMatch(/Grund ist Pflicht/);
    an(true); expect(await korrekturKontext({ schichtDatum: `${M}-05`, rolle: "teamleiter" })).toMatchObject({ erlaubt: false, monatUnlesbar: true, fehler: [U.UNGELESEN_SATZ] });
    expect(lnNachAbschlussText(M)).not.toMatch(/geschlossen —|nach Abschluss/);
  });
});

describe("la boîte « Grund »", () => {
  const fragen = () => grundNachAbschluss({ monatZu: true, rolle: "teamleiter", text: "Schicht 05.11.2026 · November 2026", frage });
  it("pas lu, puis relu ouvert : aucun motif demandé, rien n'est écrit", async () => {
    welt.tot = true; await abschlussRepository.istGeschlossen(M); const q = hote(() => { welt.tot = false; return [true]; }, true);
    expect(await fragen()).toEqual({ ok: false, grund: "" }); expect(q.map((x) => [x.titel, x.okLabel, !!x.eingabe])).toEqual([[U.UNGELESEN_TITEL, "Erneut laden", false], ["Monatsabschluss gelesen", "OK", false]]);
  });
  it("pas lu, encore en panne, puis relu clos : la question d'hier revient, avec son motif", async () => {
    welt.tot = true; await abschlussRepository.istGeschlossen(M); const q = hote(true, () => { welt.tot = false; welt.magasin[ABSCHLUSS_KEY] = { [M]: { status: "geschlossen" } }; return [true]; }, () => [true, "Uhr falsch"]);
    expect(await fragen()).toEqual({ ok: true, grund: "Uhr falsch" }); expect(q).toHaveLength(3); expect(q[1].details).toMatch(/antwortet noch nicht/); expect(q[2].eingabe.pflicht).toBe(true);
  });
  it("mois lu et clos, ou clé AUS : la boîte d'hier, une fois", async () => {
    welt.magasin[ABSCHLUSS_KEY] = { [M]: { status: "geschlossen" } }; await abschlussRepository.istGeschlossen(M); let q = hote(() => [true, "G"]); expect(await fragen()).toEqual({ ok: true, grund: "G" }); expect(q).toHaveLength(1);
    _frageZuruecksetzen(); welt.tot = true; welt.magasin = {}; an(false); await abschlussRepository.istGeschlossen(M); q = hote(() => [true, "G"]); await fragen(); expect(q[0].titel).toMatch(/Grund ist Pflicht/);
  });
});

describe("à l'écran", () => {
  it("le message porte « Erneut laden » ; « Erneut laden » relit, et les écrans qui attendaient sont prévenus une fois", async () => {
    welt.tot = true; await abschlussRepository.istGeschlossen(M); await abschlussRepository.istGeschlossen("2026-12");
    const html = renderToStaticMarkup(monatUngelesenToast(SATZ, "err")); expect(html).toContain(U.UNGELESEN_SATZ); expect(html).toContain("Erneut laden</button>"); expect(html).toContain("pointer-events:auto"); expect(html).not.toContain("abgeschlossen");
    expect(renderToStaticMarkup(monatUngelesenToast(`November 2026 — ${U.UNGELESEN_SATZ}`, "err"))).toContain("Erneut laden</button>");   // la phrase déjà corrigée, avec son mois (Wochenplan)
    let n = 0; U.aufMonatGelesen(() => { n += 1; }); expect(await U.monatNeuLaden(M)).toBe("unbekannt"); expect([n, U.istUngelesen(M)]).toEqual([0, true]);
    welt.tot = false; expect(await U.monatNeuLaden(M)).toBe("offen"); expect([n, U.istUngelesen(M), U.istUngelesen("2026-12")]).toEqual([1, false, false]);
  });
});
