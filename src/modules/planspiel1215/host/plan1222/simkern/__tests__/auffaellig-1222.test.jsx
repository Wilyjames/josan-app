// SIMKERN 1222 — « Auffällig » : Tankbelege contre le plan ; droits, clé, lecture tombée, homonymes, semaine non lue. Données inventées.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../../../../data/backendFlag.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { wochenbildRechnen } from "../wochenbild.js";
import { auffaelligBauen, belegeLeser, gelesenWochen } from "../auffaellig.js";
import { AuffaelligTeil } from "../GanzeWoche.jsx";
import { stand, KARTE, MO, SO } from "./_woche.js";

beforeAll(() => _readFromFuerBank(KARTE)); afterAll(() => _readFromFuerBank({}));
const L = (mehr = {}) => ({ profil: "einsatzleiter", gelesen: true, darf: { plan: true, antraege: true, verwaltung: true, personalakte: true, fuhrpark: true, unterkunft: true, material: true }, ...mehr });
// le plan : p1 lundi, mardi et jeudi ; p3 mercredi ; p5 rien
const beleg = (id, maId, datum, mehr = {}) => ({ id, maId, status: "genehmigt", betragVorschlag: 4711, beleg: { status: "geprueft", createdAt: `${datum}T18:00:00Z`, betrag: 4711, ocrTickets: [{ datum }] }, ...mehr });
const eingang = (s = stand()) => ({ stand: s, heute: SO, jetzt: berlinMinuten(SO, "08:00") });
const text = (el) => renderToStaticMarkup(el).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const bauen = (anfragen, o = {}, s) => auffaelligBauen(eingang(s), anfragen && { anfragen }, { leser: L(), ...o });

describe("les faits", () => {
  it("p5 a tanké mercredi sans Schicht : à vérifier ; p1 lundi et p3 le lendemain de sa Schicht : rien", () => {
    const a = bauen([beleg("b1", "p5", "2026-12-23"), beleg("b2", "p1", "2026-12-22"), beleg("b3", "p3", "2026-12-24")]);
    expect([a.punkte.map((p) => [p.id, p.wer]), a.geprueft, a.ungeprueft]).toEqual([[["BELEG_OHNE_FAHRT|b1", "Person p5"]], 3, []]);
    const t = text(<AuffaelligTeil a={a} />);
    expect(t).toMatch(/23\.12\.2026/); expect(t).toMatch(/3 Tankbelege seit 21\.12\.2026/); expect(t).toMatch(/Ist-Zeiten werden hier nicht geprüft/);
    expect(t).not.toMatch(/4711|undefined|null|NaN/);
  });
  it("un grund déjà donné se tait ; un Mitarbeiter ne lit aucun nom", () => {
    expect(bauen([beleg("b1", "p5", "2026-12-23", { besonderheitGrund: "Werkstatt" })]).punkte).toEqual([]);
    expect(JSON.stringify(bauen([beleg("b1", "p5", "2026-12-23")], { leser: L({ profil: "mitarbeiter" }) }))).not.toMatch(/Person p5/);
  });
  it("hors des semaines lues : ni jugé, ni compté comme lacune", () => {
    const a = bauen([beleg("b1", "p5", "2026-12-09")]);
    expect([a.punkte, a.geprueft, a.ungeprueft]).toEqual([[], 0, []]);
    expect(text(<AuffaelligTeil a={a} />)).toMatch(/keinen Tankbeleg, der sich prüfen lässt/);
    expect([gelesenWochen(stand(), SO), gelesenWochen(null, SO)]).toEqual([[MO], []]);
  });
  it("deux personnes du même nom dont l'une travaille sans id : aucune n'est signalée", () => {
    const s = stand(); s.sd = { mitarbeiter: [...s.sd.mitarbeiter, { id: "x3", name: "Person p3" }] };
    const zelle = s.weeks[0].blocks[1].pers[0].perDay[2]; delete zelle.maId;
    const a = bauen([beleg("b1", "x3", "2026-12-23"), beleg("b2", "p3", "2026-12-23")], {}, s);
    expect([a.punkte, a.ungeprueft]).toEqual([[], ["2 ohne Zuordnung zu einer Person"]]);
    expect(text(<AuffaelligTeil a={a} />)).toMatch(/Nicht vergleichbar: 2 ohne Zuordnung zu einer Person\. Ist-Zeiten/);
  });
  it("une Baustelle cachée au lecteur ne sort pas par un Beleg", () => {
    const spaet = beleg("b1", "p1", "2026-12-24", { schichtInfo: { datum: "2026-12-21" } });
    const alle = bauen([spaet]);
    expect(alle.punkte.map((p) => p.id)).toEqual(["BELEG_TAG|b1"]);
    expect(bauen([spaet], { ort: () => false }).punkte).toEqual([]);
  });
  it("lecture tombée : « nicht gelesen », jamais « nichts auffällig »", () => {
    const t = text(<AuffaelligTeil a={bauen(null)} />);
    expect(t).toMatch(/Tankbelege sind nicht gelesen/); expect(t).not.toMatch(/nichts auffällig/);
  });
});
describe("la porte", () => {
  const lesen = async () => ({ anfragen: [] });
  it("clé AUS, sans l'écran Kraftstoff ou sans le Wochenplan : aucun lecteur", () => {
    const f = (l, o) => belegeLeser(l, { an: () => true, recht: () => true, lesen, ...o });
    expect([f(L()) === lesen, f(L(), { an: () => false }), f(L(), { recht: () => false }), f(L({ darf: { plan: false } }))]).toEqual([true, null, null, null]);
    const recht = vi.fn(() => true); f(L(), { recht }); expect(recht).toHaveBeenCalledWith("ansicht.fuel", "einsatzleiter");
  });
  it("sans lecteur la partie n'existe pas ; avec, elle vient en dernier ; une lecture qui jette est dite", async () => {
    expect("auffaellig" in (await wochenbildRechnen(eingang(), { leser: L() }))).toBe(false);
    const folge = []; await wochenbildRechnen(eingang(), { leser: L(), belege: lesen, fertig: (b) => folge.push("auffaellig" in b && b.auffaellig !== undefined) });
    expect(folge).toEqual([false, false, true]);
    const still = vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await wochenbildRechnen(eingang(), { leser: L(), belege: async () => { throw new Error("x"); } })).auffaellig.gelesen).toBe(false); still.mockRestore();
  });
});
