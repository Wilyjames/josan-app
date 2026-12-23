// PLANSPIEL-FASSUNG · FAHRT (L15) — la page demande si les trajets proposés tiennent encore. Semaine INVENTÉE ; rien n'est lu ni écrit au serveur.
import { describe, it, expect, vi } from "vitest";
import { berlinTag, dayDate } from "../../../../lib/dates.js";
import { weekEinsaetze } from "../../../../lib/woche.js";
import { DI, MI, voll } from "../../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { handFensterMelden } from "../../../planspiel1215/host/plan1222/hand/fenster.js";
import { FAHRT_SCHALTER } from "../../../planspiel1215/host/fahrtAnalyseOrt1222.js";
import { fahrtRechnen, fahrtSatz, tagEintraege } from "../../../planspiel1215/host/fahrtAnalyse1222.js";
import { frageLesen, antwortBauen } from "../vertrag.js";
import { fahrtBeantworten, KEIN_RECHT, FRISCH_MS } from "../tun.js";

const regeln = { weekEinsaetze, tagIso: (m, t) => { const x = dayDate(m, t); return x ? berlinTag(x) : ""; }, sperre: () => null };
const W = voll().weeks, ORT = "Süd", team = [...new Set(tagEintraege(W, MI, regeln).filter((e) => e.baustelle === ORT).map((e) => e.name))], id = (n) => `id-${n}`;
const daten = (mehr = {}) => ({ fehlt: [], regeln, weeks: W, mitarbeiter: team.map((n) => ({ id: id(n), name: n, start: "Weg 1, 11111 Musterstadt" })), baustellenAdr: {}, wert: {}, fahrgemeinschaften: [], fahrten: [], fgRegeln: null, unterkuenfte: [],
  fahrzeuge: team.map((n, i) => ({ id: `F${i}`, kennzeichen: `XX-${i}`, status: "verfuegbar", sitze: 5 - i })), zuordnungen: team.map((n, i) => ({ id: `z${i}`, fahrzeugId: `F${i}`, mitarbeiterId: id(n), von: "2026-01-01", bis: null })),
  fuehrerscheine: Object.fromEntries(team.map((n) => [id(n), { nummer: "N", klassen: ["B"], gueltigBis: "2030-01-01" }])), dist: () => null, verlauf: [], ...mehr });
const M = (mehr = {}) => ({ kanal: "josan-planspiel", v: 1, art: "fahrt", ruf: "f1", ...mehr }), F = (mehr) => frageLesen(M(mehr)), zeit = { heute: DI, um: "2026-12-22T09:00:00.000Z" };
const gespeichert = () => { const r = fahrtRechnen(daten(), MI, ORT, { regeln }); return { vorschlaege: r.neu.map((a) => ({ datum: MI, baustelle: ORT, status: "Vorschlag", ts: "2026-12-21T13:03:00Z", fahrer: { maId: a.fahrer.id, name: a.fahrer.name }, mitfahrer: a.mitfahrer.map((m) => ({ maId: m.id, name: m.name })), fahrzeugId: a.fahrzeugId, kennzeichen: a.kennzeichen, plaetze: a.plaetze })) }; };
const sued = (a) => a.orte.find((o) => o.ort === ORT);

describe("la clé et le message", () => {
  it("la clé de l'ancienne ville allume l'oreille, sans elle rien", () => {
    expect(handFensterMelden({ weeks: W }, () => false)).toBe(null); const e = handFensterMelden({ weeks: W, stammdaten: { mitarbeiter: [] } }, (k) => k === FAHRT_SCHALTER, () => "einsatzleiter"); expect(handFensterMelden({ weeks: W }, (k) => k === FAHRT_SCHALTER, () => null)).toBe(null);   // ohne Profil, das lesen darf: nichts
    expect([].concat(e.props.children)[0].props).toMatchObject({ weeks: W, sd: { mitarbeiter: [] } }); handFensterMelden(null, () => false);
  });
  it("seul un message lisible passe", () => {
    expect(frageLesen(null)).toBe(null); for (const x of [{ art: "projekt" }, { v: 2 }, { ruf: "" }, { kanal: "x" }]) expect(F(x)).toBe(null);
    expect(F({ tag: "morgen", ohne: [1] })).toEqual({ ruf: "f1", tag: null, ohne: new Map(), neu: false }); expect(F({ ohne: { a: ["x", 3, ""], b: 1 } }).ohne).toEqual(new Map([["a", ["x"]]]));
    expect(F({ ohne: JSON.parse('{"__proto__":["x"]}') }).ohne.get("__proto__")).toEqual(["x"]);
  });
});

describe("la réponse", () => {
  it("rien d'enregistré, puis encore bon, puis plus bon avec la raison", () => {
    const a = antwortBauen(F(), daten(), zeit); expect([a.stand, a.tag, a.ruf, a.pfad]).toEqual(["ok", MI, "f1", "/fahrgemeinschaft"]); expect([sued(a).stand, sued(a).satz]).toEqual(["nie", "Für diesen Tag wurde noch nichts gerechnet."]);
    const wert = gespeichert(), b = sued(antwortBauen(F(), daten({ wert }), zeit)); expect([b.stand, b.satz, b.letzte.zeit]).toEqual(["gleich", "Der gespeicherte Vorschlag passt noch.", "2026-12-21T13:03:00Z"]); expect(b.alt).toEqual(b.neu); expect(b.alt[0].wagen).toMatch(/^XX-|^Auto$/);
    const scheine = { ...daten().fuehrerscheine }; delete scheine[wert.vorschlaege[0].fahrer.maId];
    const c = sued(antwortBauen(F(), daten({ wert, fuehrerscheine: scheine }), zeit)); expect([c.stand, c.satz]).toEqual(["anders", "Der gespeicherte Vorschlag passt nicht mehr: Fahrer und Mitfahrer haben sich geändert."]);
  });
  it("l'essai « … fährt nicht » change le trajet, pas le verdict ; la personne reste à choisir", () => {
    const wert = gespeichert(), f = wert.vorschlaege[0].fahrer, a = sued(antwortBauen(F({ ohne: { [ORT]: [f.maId] } }), daten({ wert }), zeit));
    expect(a.stand).toBe("gleich"); expect(a.probe[0].fahrer).not.toBe(f.name); expect(a.neu[0].fahrer).toBe(f.name); expect(a.fahrer.map((x) => x.id)).toContain(f.maId); expect(a.ohne).toEqual([f.maId]);
  });
  it("une source tombée est nommée ; un jour inconnu retombe sur le premier", () => {
    expect(antwortBauen(F(), { fehlt: ["Fuhrpark"] }, zeit)).toMatchObject({ stand: "ungelesen", satz: "Nicht gelesen: Fuhrpark." }); expect(antwortBauen(F({ tag: "2030-01-01" }), daten(), zeit).tag).toBe(MI);
  });
  it("chaque verdict a sa phrase", () => {
    const x = { neu: [1], alt: [1], anders: ["Fahrzeug"], versorgt: false }; expect(fahrtSatz({ ...x, stand: "anders" })).toMatch(/Fahrzeug hat sich/); expect(fahrtSatz({ ...x, stand: "anders", alt: [] })).toMatch(/möglich geworden/);
    expect(fahrtSatz({ ...x, stand: "anders", neu: [] })).toMatch(/keine gemeinsame Fahrt/); expect(fahrtSatz({ ...x, stand: "anders", neu: [], versorgt: true })).toMatch(/Alle haben schon/); expect(fahrtSatz({ ...x, stand: "nie", versorgt: true })).toMatch(/schon eine Fahrt/);
  });
});

describe("la lecture", () => {
  const los = (h, mehr) => fahrtBeantworten(F(mehr && mehr.frage), h, { weeks: W, sd: null, darf: () => true, heute: () => DI, jetzt: () => 1e6, ...mehr });
  it("sans le droit : rien n'est lu", async () => { const lesen = vi.fn(); expect(await los({}, { darf: () => false, lesen })).toMatchObject({ stand: "abgelehnt", satz: KEIN_RECHT }); expect(lesen).not.toHaveBeenCalled(); });
  it("gardée une minute ; relue si le plan change, si on le demande, ou après une panne", async () => {
    const lesen = vi.fn(async () => daten()), h = {}; await los(h, { lesen }); await los(h, { lesen }); expect(lesen).toHaveBeenCalledTimes(1);
    await los(h, { lesen, weeks: [...W] }); expect(lesen).toHaveBeenCalledTimes(2); await los(h, { lesen, weeks: h.weeks, frage: { neu: true } }); expect(lesen).toHaveBeenCalledTimes(3); await los(h, { lesen, weeks: h.weeks, jetzt: () => 1e6 + FRISCH_MS }); expect(lesen).toHaveBeenCalledTimes(4);
    const weg = vi.fn(async () => { throw new Error("weg"); }), g = {}; expect((await los(g, { lesen: weg })).stand).toBe("ungelesen"); await los(g, { lesen: weg }); expect(weg).toHaveBeenCalledTimes(2);
  });
});
