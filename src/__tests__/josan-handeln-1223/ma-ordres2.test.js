// JOSAN HANDELN 12b (24.12.2026) — la suite des ordres du Mitarbeiter : Vorschuss, Tausch, Disposition, demande libre. Noms inventés.
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
const S = vi.hoisted(() => ({ antrag: [], zurueck: [], abw: [] }));
vi.mock("../../modules/antraege/repository.js", async (o) => ({ ...(await o()), sonstigeAntraegeRepository: { antragStellen: async (a) => { if (a.betrag === 999) throw new Error("Heute liegt schon ein Antrag vor"); S.antrag.push(a); return { ...a }; }, tauschZurueckziehen: async (a) => S.zurueck.push(a) } }));
vi.mock("../../modules/abwesenheit/repository.js", () => ({ zeilenSchreiber: () => () => true, abwesenheitTor: { zurueckziehen: async (a) => { S.abw.push(a); return { ok: true, antrag: { id: a.id } }; } } }));
vi.mock("../../modules/abwesenheit/rueckzugGlocke.js", () => ({ rueckzugMelden: () => {} }));
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { bueroBefehl, bueroLesen, mitBueroTueren } from "../../modules/assistent/handelnBuero.js"; import { auftragAusfuehren, rueckgaengigAusfuehren } from "../../lib/assistent/auftragLauf.js";
import { maFrageArt } from "../../modules/assistent/maHeute.js"; import { datumZahlen, wochenLesen, unbekannt } from "../../modules/assistent/handelnBueroHilfe.js"; import { maGeste } from "../../modules/assistent/voll1224/ma.js";

const JETZT = new Date("2027-01-06T10:00:00Z"); let K, msgs;
const kontext = { drole: null, person: { name: "Max Muster", maId: "m1" } }; const s = (tag, datum, ort) => ({ key: `KW02:0:${tag}:0`, weekTag: "KW02", block: 0, tag, pi: 0, datum, baustelle: ort, uhrzeit: "07:00-15:00", label: `${datum} · ${ort}` });
const welt = (p = {}) => ({ ma: { weeks: [], stamm: [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Timo Beispiel" }], name: "Max Muster", maId: "m1", nurLesen: false, antraege: [], ist: {}, ...p } });
const lesen = { maTauschSchichten: async () => ({ tauschSchichten: () => [s(0, "2027-01-11", "Hanau"), s(1, "2027-01-12", "Fulda")] }), maAbwesenheit: () => import("../../modules/abwesenheit/logic.js") };
const karte = async (q, w = welt()) => { const b = bueroBefehl(q, { welt: w, kontext, jetzt: JETZT }); return b && bueroLesen(b, { welt: w, kontext, jetzt: JETZT, lesen }); };
const T = () => mitBueroTueren({ maKern: K }); const ja = (b) => auftragAusfuehren(b.auftrag, { akteur: { name: "Max Muster" }, tueren: T() }); const zurueck = (l) => rueckgaengigAusfuehren(l, { akteur: { name: "Max Muster" }, tueren: T() });
const letzte = (b) => b.pruefungen.at(-1).text;
beforeEach(() => { schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })); for (const k of Object.keys(S)) S[k].length = 0; msgs = []; K = { name: "Max Muster", me: { id: "m1", name: "Max Muster" }, nurLesen: false, data: { weeks: [] }, submit: vi.fn(async () => ({ ok: true })), setMsgs: vi.fn((f) => { msgs = f(msgs); return Promise.resolve(true); }) }; });
afterAll(() => schalterLeserSetzen(null));

describe("la suite des ordres du Mitarbeiter", () => {
  it("les phrases tapées sur le téléphone trouvent chacune leur geste ; les questions restent des questions", () => {
    const l = [["Ich bin krank", "ma_krank"], ["Melde mich für morgen krank", "ma_krank"], ["Ich will meinen Tankbeleg hochladen", "ma_beleg"], ["Ich brauche neue Handschuhe", "ma_anliegen"], ["Ich möchte vom 11. bis 15. Januar Urlaub", "ma_urlaub"], ["Ich brauche einen Vorschuss von 200 Euro", "ma_vorschuss"],
      ["Ich komme heute eine halbe Stunde später", "ma_spaeter"], ["Melde eine Abweichung: der Kunde war nicht da", "ma_abweichung"], ["Schreib der Disposition, dass ich morgen nicht fahren kann", "ma_nachricht"], ["Ich möchte die Schicht am Montag tauschen", "ma_tausch"],
      ["Schreib der Dispo, dass ich zwei Stunden später komme", "ma_nachricht"], ["Sag der Dispo, dass ich krank bin", "ma_krank"], ["Bitte tausche meine Schicht am Montag mit Timo Beispiel", "ma_tausch"], ["Ich stehe im Stau", "ma_spaeter"], ["Meine Arbeitshose ist kaputt", "ma_anliegen"],
      ["Hab verschlafen", "ma_spaeter"], ["Komme zu spät", "ma_spaeter"], ["bin im stau", "ma_spaeter"], ["Ich brauche noch zwei Leute morgen", "ma_leute"], ["Uns fehlt ein Kollege", "ma_leute"], ["Wir sind zu wenig Leute", "ma_leute"]];
    expect(l.map(([q]) => [q, (maGeste(q) || {}).id])).toEqual(l); expect(l.map(([q]) => maFrageArt(q)).filter(Boolean)).toEqual([]);
    for (const q of ["Wie viel Vorschuss habe ich bekommen?", "Kann ich morgen später kommen?", "Mit wem kann ich die Schicht tauschen?", "Ich habe einen Vorschuss bekommen", "Wann bekomme ich neue Handschuhe?", "Trag für alle acht Stunden ein", "Ich brauche die Nummer vom Kollegen", "Meld den Müller krank", "Ich habe später Feierabend?"]) expect(maGeste(q)).toBe(null);
  });
  it("Urlaub « vom 11. bis 15. Januar », « für morgen krank » : les bons jours", async () => {
    expect((await karte("Ich möchte vom 11. bis 15. Januar Urlaub")).auftrag.schritte[0].args).toMatchObject({ typ: "urlaub", ab: "2027-01-11", bis: "2027-01-15" });
    expect((await karte("Ich bin seit gestern krank")).auftrag.schritte[0].args).toMatchObject({ ab: "2027-01-05", bis: "2027-01-06" }); expect((await karte("Melde mich vom 07.01. bis 09.01. krank")).auftrag.schritte[0].args).toMatchObject({ ab: "2027-01-07", bis: "2027-01-09" }); expect((await karte("Melde mich für morgen krank")).auftrag.schritte[0].args).toMatchObject({ typ: "krank", ab: "2027-01-07", bis: "2027-01-07" });
  });
  it("les mois en mots deviennent des chiffres ; une date déjà en chiffres et le texte après « : » ne changent pas", () => {
    const l = [["vom 11. bis 15. Januar", "vom 11.01. bis 15.01."], ["am 3. März 2027", "am 03.03.2027"], ["vom 04.01.2027 bis 08.01.2027", "vom 04.01.2027 bis 08.01.2027"], ["vom 04.01. bis 08.01.", "vom 04.01. bis 08.01."], ["vom 28. Dezember bis 3. Januar", "vom 28.12. bis 03.01."], ["Schreib Max: bis 5. Mai", "Schreib Max: bis 5. Mai"], ["1. Maisfeld prüfen", "1. Maisfeld prüfen"]];
    expect(l.map(([a]) => [a, datumZahlen(a)])).toEqual(l);
  });
  it("Vorschuss : le montant d'abord ; envoyé une fois ; le refus se lit ; pas de retour, dit avant", async () => {
    expect(letzte(await karte("Ich brauche einen Vorschuss"))).toContain("Wie viel"); const b = await karte("Ich brauche einen Vorschuss von 200 Euro, weil mein Auto kaputt ist"); expect(b.pruefungen.map((p) => p.text).join()).toContain("nicht zurückholen");
    const l = await ja(b); expect(l.ok).toBe(true); expect(S.antrag).toEqual([expect.objectContaining({ typ: "vorschuss", betrag: 200, grund: "weil mein Auto kaputt ist", mitarbeiterId: "m1", name: "Max Muster" })]);
    expect((await karte("Ich brauche einen Vorschuss von 1.250,50 €")).auftrag.schritte[0].args.betrag).toBe(1250.5); const f = await ja(await karte("Ich brauche einen Vorschuss von 999 Euro")); expect(f.ok).toBe(false); expect(f.bericht[0].refus.text).toContain("Heute liegt schon ein Antrag vor");
  });
  it("Tausch : jour, collègue, motif, chacun demandé ; puis envoyé et retiré", async () => {
    expect(letzte(await karte("Ich möchte meine Schicht tauschen"))).toContain("Welche Schicht"); expect(letzte(await karte("Ich möchte die Schicht am Montag tauschen"))).toContain("Mit wem"); expect(letzte(await karte("Ich möchte die Schicht am Montag mit Timo Beispiel tauschen"))).toContain("Warum");
    const b = await karte("Ich möchte die Schicht am Montag mit Timo Beispiel tauschen, weil ich einen Arzttermin habe"); const l = await ja(b); expect(l.ok).toBe(true); expect(S.antrag[0]).toMatchObject({ typ: "tausch", zielMitarbeiterId: "m2", grund: "weil ich einen Arzttermin habe", schichtRef: { datum: "2027-01-11", baustelle: "Hanau" } });
    expect((await zurueck(l)).ok).toBe(true); expect(S.zurueck[0]).toMatchObject({ akteur: "m1" });
  });
  it("Disposition : la phrase devient le message, une seule fois", async () => {
    const b = await karte("Schreib der Disposition, dass ich morgen nicht fahren kann"); expect(b.entwurf.zeilen).toContainEqual(["Text", "Ich kann morgen nicht fahren."]); expect((await ja(b)).ok).toBe(true); await ja(b); expect(msgs).toHaveLength(1); expect(msgs[0]).toMatchObject({ maId: "m1", from: "ma", topic: "problem", text: "Ich kann morgen nicht fahren.", rd: false });
    expect((await karte("Ich komme heute eine halbe Stunde später")).auftrag.schritte[0].args.text).toBe("Ich komme heute eine halbe Stunde später."); expect((await karte("Schreib der Disposition: Der Schlüssel liegt im Büro")).auftrag.schritte[0].args.text).toBe("Der Schlüssel liegt im Büro."); expect(letzte(await karte("Schreib der Disposition"))).toContain("Was soll");
  });
  it("demande libre : au Teamleiter, avec le mot ; et le retrait", async () => {
    const l = await ja(await karte("Ich brauche neue Handschuhe")); expect(l.ok).toBe(true); const [typ, p] = K.submit.mock.calls[0]; expect(typ).toBe("sonstige"); expect(p).toMatchObject({ grund: "Ich brauche neue Handschuhe", detail: "Ich brauche neue Handschuhe" }); expect((await zurueck(l)).ok).toBe(true); expect(S.abw[0].id).toBe(p.entwurfId);
  });
  it("la vue empruntée n'écrit rien", async () => { const b = await karte("Ich brauche neue Handschuhe"); K.nurLesen = true; expect((await ja(b)).ok).toBe(false); expect(K.submit).not.toHaveBeenCalled(); });
});
it("un mois dit : ses semaines jusqu'à aujourd'hui, et ce n'est pas un nom", () => {
  const w = (monday) => ({ tag: monday, monday, blocks: [] }), welt = { data: { weeks: ["2026-11-23", "2026-11-30", "2026-12-07", "2026-12-21", "2026-12-28"].map(w), stammdaten: {} } }, j = new Date("2026-12-24T10:00:00Z");
  expect(wochenLesen("Fordere die fehlenden Ist-Zeiten für Dezember an", welt, j).map((x) => x.tag)).toEqual(["2026-11-30", "2026-12-07", "2026-12-21"]); expect(wochenLesen("… im November", welt, j).map((x) => x.tag)).toEqual(["2026-11-23", "2026-11-30"]); expect(unbekannt("Fordere die fehlenden Ist-Zeiten für Dezember an", welt)).toBe(null);
});
