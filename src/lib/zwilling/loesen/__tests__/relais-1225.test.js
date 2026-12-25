// V7 : das Dossier wandert zwischen den Diensten und kommt mit seiner Antwort zurück (relais.js, u-relais-tueren.js).
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { dossierSetzen } from "../beweis-lauf.js";
import { relaisFeld, relaisStand, relaisSatz, relaisVon, sachenVon, schonMit, loestWirklich, LOEST, LOEST_KNOPF, dossierMitRelais, relaisLesen, RELAIS_REF } from "../relais.js";
import { relaisTueren } from "../u-relais-tueren.js";
import { einzelneVon } from "../einzelne.js";
import { VORGANG_TUER } from "../u-vorgang.js";
import { gemeintVon, meldungLesen, meldungVergessen } from "../meldung.js";
import { alleLoesungen, knoepfeFuer } from "../register.js";
import { ausfuehren, tuerenSetzen } from "../ausfuehren.js";
import { ALLE_TUEREN } from "../tueren.js";

const JETZT = new Date("2026-12-25T10:05:00Z"), CHEF = { drole: "chefin", name: "Test Eins", id: "k1", jetzt: JETZT }, KRAFT = { drole: "kraftstoff", name: "Test Zwei", id: "k2", jetzt: JETZT };
const feld = (l) => relaisFeld({ relais: l });
const todo = (x) => ({ id: "t1", status: "zugewiesen", besitzerRolle: "kraftstoff", zugewiesenVon: "chefin", createdAt: "2026-12-25T09:20:00Z", ...feld([{ u: "beleg", id: "anfrage:a1", name: "Beleg A", grund: "fehlt" }]), ...x });
beforeEach(() => { dossierSetzen(true); meldungVergessen(); }); afterEach(() => { dossierSetzen(null); tuerenSetzen(null); });

describe("V7 · der Faden", () => {
  it("die Aufgabe merkt sich ihre Sachen, und liest sie wieder", () => {
    const l = relaisVon("beleg", [{ id: "anfrage:a1", u: "beleg", name: "Beleg\tA", grund: "x\ny", von: ["stoerungen:kompass:beleg_fehlt:1"] }]); expect(l.map((x) => x.id)).toEqual(["anfrage:a1", "stoerungen:kompass:beleg_fehlt:1"]);
    expect(sachenVon(feld(l))[0]).toEqual({ u: "beleg", id: "anfrage:a1", name: "Beleg A", grund: "x y" }); expect(feld(l).refTabelle).toBe(RELAIS_REF); expect(sachenVon(relaisFeld({ relais: [...l, { u: "beleg", id: "anfrage:b", zu: "anfrage:b" }] }, ["anfrage:a1"]))).toHaveLength(2);
    const viele = Array.from({ length: 300 }, (_, i) => ({ u: "ln", id: `ln:${i}`, name: "N", grund: "G" })), s = sachenVon(feld(viele)); expect(s).toHaveLength(200); expect(s[0].name).toBe("");
  });
  it("aus : keine Spur ; eine fremde Aufgabe hat keine Sachen", async () => { dossierSetzen(false); expect(feld([{ u: "beleg", id: "x" }])).toEqual({}); expect(sachenVon({ refTabelle: "berichte", refId: "b1" })).toEqual([]); expect(await relaisLesen("beleg", ["x"], CHEF, { H: { todos: () => { throw new Error("liest nicht"); } } })).toEqual({}); });
  it("liegt, zurück, geprüft, zurückgewiesen ; storniert zählt nicht ; die jüngste gilt", () => {
    const S = (t, wer = CHEF) => (relaisStand([].concat(t), "beleg", ["anfrage:a1"], { wer, jetzt: JETZT })["anfrage:a1"] || {}).wort;
    expect(S(todo())).toBe("Liegt bei Kraftstoff seit 10:20"); expect(S(todo(), KRAFT)).toBe("In deinen Aufgaben seit 10:20"); expect(S(todo({ status: "erledigt", erledigtAm: "2026-12-25T10:05:00Z" }))).toBe("Zurück von Kraftstoff, 11:05");
    expect(S(todo({ status: "geprueft", geprueftAm: "2026-12-25T10:05:00Z" }))).toBe("Zurück von Kraftstoff: geprüft, 11:05"); expect(S(todo({ status: "storniert" }))).toBeUndefined(); expect(S(todo({ besitzerRolle: "fuhrpark" }))).toBe("Liegt beim Fuhrpark seit 10:20"); expect(S(todo({ besitzerRolle: "verwaltung", status: "erledigt", erledigtAm: "2026-12-25T10:05:00Z" }))).toBe("Zurück von der Verwaltung, 11:05");
    expect(S([todo({ status: "erledigt", erledigtAm: "2026-12-25T09:30:00Z" }), todo({ id: "t2", createdAt: "2026-12-25T10:00:00Z" })])).toBe("Liegt bei Kraftstoff seit 11:00");
    expect(relaisStand([todo()], "termin", [{ id: "voraus:x", auch: [{ u: "beleg", id: "anfrage:a1" }] }], { wer: CHEF, jetzt: JETZT })["voraus:x"].stand).toBe("liegt"); expect(relaisStand([todo()], "termin", [{ id: "voraus:x", auch: [{ u: "beleg", id: "anfrage:a1" }, { u: "beleg", id: "anfrage:zwei" }] }], { wer: CHEF, jetzt: JETZT })).toEqual({});
    expect(relaisStand([todo()], "ja", ["anfrage:a1"], { wer: CHEF, jetzt: JETZT })).toEqual({});
  });
  it("die Antwort kommt mit, und was zurück ist, behält seine Knöpfe", () => {
    const je = relaisStand([todo({ status: "blockiert", blockGrund: "Der Fahrer hat keinen Beleg", blockiertAm: "2026-12-25T10:05:00Z" })], "beleg", ["anfrage:a1"], { wer: CHEF, jetzt: JETZT }), s = schonMit({}, je, JETZT)["anfrage:a1"];
    expect(s.wort).toBe("Zurück von Kraftstoff, 11:05: Der Fahrer hat keinen Beleg"); expect(s.offen).toBe(true); expect(relaisSatz(je, 1)).toBe(s.wort); expect(relaisSatz(je, 3)).toBe("1 zurück von Kraftstoff");
    const l = relaisStand([todo()], "beleg", ["anfrage:a1"], { wer: CHEF, jetzt: JETZT }); expect(schonMit({}, l, JETZT)["anfrage:a1"].offen).toBe(false); expect(schonMit({ "anfrage:a1": { am: "2026-12-25T10:04:00Z", wort: "erinnert" } }, l, JETZT)["anfrage:a1"].wort).toBe("erinnert");
    expect(dossierMitRelais({ dinge: [{ id: "anfrage:a1" }] }, l).liegtBei).toEqual({ dienst: "kraftstoff", seit: "2026-12-25T09:20:00Z" }); expect(dossierMitRelais({ dinge: [{ id: "anfrage:a1" }] }, je).liegtBei).toBe(null);
  });
  it("jede Tür der Liste gibt es, bitten löst nicht", () => { const p = new Set([...Object.keys(ALLE_TUEREN)]); for (const n of ["rsBelegFreigeben", "vwAntragGenehmigen", "ukMietende", "wfBettBuchen", "ersatzEinsetzen", "nwNachtrag"]) { expect(loestWirklich(n), n).toBe(true); expect(p.has(n), n).toBe(true); } for (const n of ["belegErinnern", "aufgabeGeben", "vorgangErledigt", "mnFrist", "rsBelegFrage", "lohnNaechsterSchritt"]) expect(loestWirklich(n), n).toBe(false); });
  it("keine Tür und kein Knopf der Liste ist verschrieben ; bei mehreren Schritten entscheidet der Knopf", () => {
    expect([...LOEST].filter((n) => !(n in ALLE_TUEREN))).toEqual([]); const ids = new Set(alleLoesungen().map((l) => l.id)); expect([...LOEST_KNOPF].filter((n) => !ids.has(n))).toEqual([]);
    expect(loestWirklich("qualitaetTun", "nk-massnahme")).toBe(true); expect(loestWirklich("qualitaetTun", "nk-stellungnahme")).toBe(false); expect(loestWirklich("wfWohntNoch", "aufenthalt-ja")).toBe(true); expect(loestWirklich("btProblemNehmen", "haus-uk-problem-nehmen")).toBe(false);
  });
});

describe("V7 · beim Dienst", () => {
  const H = (t) => ({ aufgaben: async () => t }), ding = { id: "aufgabe:t1", name: "Beleg A klären" };
  it("die Aufgabe trägt die Knöpfe ihrer Sache, der erste löst sie ; die der Aufgabe bleiben", async () => {
    const vor = knoepfeFuer("anders", [ding], KRAFT).knoepfe.map((k) => k.id); expect(await meldungLesen("anders", [ding], { H: H([todo()]), wer: KRAFT })).toBe(true);
    const k = knoepfeFuer("anders", [ding], KRAFT).knoepfe, h = k.find((x) => x.haupt), l = alleLoesungen().find((x) => x.id === h.id); expect(l.ursache).toBe("beleg"); expect(h.dinge).toEqual(["aufgabe:t1"]); for (const id of vor) expect(k.map((x) => x.id)).toContain(id);
  });
  it("wer sie gegeben hat, erinnert weiter zuerst ; erledigt oder ohne Faden : wie gestern", async () => {
    await meldungLesen("anders", [ding], { H: H([todo()]), wer: CHEF }); expect(knoepfeFuer("anders", [ding], CHEF).knoepfe.find((x) => x.haupt).id).toBe("anders-vorgang-erinnern"); const alt = (meldungVergessen(), JSON.stringify(knoepfeFuer("anders", [ding], KRAFT)));
    for (const t of [todo({ status: "erledigt" }), todo({ refTabelle: null, refId: null })]) { meldungVergessen(); await meldungLesen("anders", [ding], { H: H([t]), wer: KRAFT }); expect(JSON.stringify(knoepfeFuer("anders", [ding], KRAFT))).toBe(alt); }
  });
  const bank = (todos, los = []) => { const T = { rsBelegSelbst: async ({ dinge }) => ({ getan: dinge, nicht: [], zurueck: { porte: "belegWeg", args: { dinge } } }), belegErinnern: async ({ dinge }) => ({ getan: dinge, nicht: [] }), belegWeg: async ({ dinge }) => { los.push("beleg"); return { getan: dinge, nicht: [] }; }, vorgangErledigt: async ({ dinge }) => { los.push(...dinge); return { getan: dinge, nicht: [], zurueck: { porte: "vorgangZurueck", args: { dinge } } }; }, vorgangZurueck: async ({ dinge }) => { los.push("wieder offen"); return { getan: dinge, nicht: [] }; } }; Object.assign(T, relaisTueren(async () => T, { todos: async () => todos })); return { T, los }; };
  it("gelöst : die Aufgabe geht mit zu, « Rückgängig » nimmt beides zurück", async () => {
    const { T, los } = bank([todo()]), r = await T.relaisSchliessen({ geloest: [{ u: "beleg", id: "anfrage:a1" }], davor: { porte: "belegWeg", args: { dinge: ["anfrage:a1"] } } }, KRAFT); expect(los).toEqual(["aufgabe:t1"]); expect(r.hinweis).toContain("bekommt Bescheid"); expect(r.zurueck.porte).toBe("relaisZurueck");
    expect((await T.relaisZurueck(r.zurueck.args, KRAFT)).getan).toEqual(["anfrage:a1"]); expect(los).toEqual(["aufgabe:t1", "beleg", "wieder offen"]);
  });
  it("eine Meldung allein : der Dienst sieht die Sache dahinter ; ist alles dahinter gelöst, geht die Aufgabe zu", async () => {
    const QM = { drole: "qm", name: "Test Drei", jetzt: JETZT }, nk = "kompass:nk_bewertung_offen:nk-1", t = (l) => ({ id: "t9", status: "zugewiesen", besitzerRolle: "qm", zugewiesenVon: "chefin", createdAt: "2026-12-25T09:20:00Z", ...feld(l) }), eigene = (r) => r.knoepfe.filter((k) => /^(?:nk|abweichung)/u.test(k.id)).length;
    const H = (x) => ({ aufgaben: async () => [x], zusagen: async () => ({ dinge: [{ id: "schicht:2026-12-21:1-4", name: "Test Nord" }, { id: "schicht:2026-12-21:2-4", name: "Test Süd" }] }) }), D = [{ id: "aufgabe:t9", name: "Abweichung bewerten" }];
    await meldungLesen("abweichung", D, { H: H(t([{ u: "abweichung", id: nk, name: "Absperrung", grund: "Noch nicht bewertet" }])), jetzt: JETZT, wer: QM }); expect(eigene(knoepfeFuer("abweichung", D, QM))).toBeGreaterThan(0);
    const g = gemeintVon("abweichung", D[0]); expect(g).toMatchObject([{ id: "abweichung:nk-1", u: "abweichung", fuer: "qm", statt: { id: nk, n: 1 } }]); expect(relaisVon("abweichung", g).map((x) => x.id)).toEqual(["abweichung:nk-1", nk]);
    meldungVergessen(); const ges = "kompass:schicht_unbestaetigt:gesamt"; await meldungLesen("zusage", D, { H: H({ ...t([{ u: "zusage", id: ges, name: "Offene Zusagen: 2" }]), besitzerRolle: "einsatzleiter" }), jetzt: JETZT, wer: QM });
    const z = gemeintVon("zusage", D[0]); expect(z.map((x) => x.id)).toEqual(["schicht:2026-12-21:1-4", "schicht:2026-12-21:2-4"]); expect(relaisVon("zusage", z).map((x) => x.id)).toContain(ges); expect(relaisVon("zusage", z.slice(0, 1)).map((x) => x.id)).not.toContain(ges);
  });
  it("die Meldung neben ihrer Sache zählt nicht als zweite Sache", async () => {
    const l = relaisVon("abweichung", [{ id: "abweichung:nk-1", u: "abweichung", name: "Absperrung", von: ["kompass:nk_bewertung_offen:nk-1"] }]), x = { id: "t8", status: "zugewiesen", besitzerRolle: "qm", zugewiesenVon: "chefin", ...feld(l) }; expect(sachenVon(x).map((y) => !!y.meldung)).toEqual([false, true]);
    const zu = [], T = relaisTueren(async () => ({ [VORGANG_TUER.ERLEDIGT]: async ({ dinge }) => { zu.push(...dinge); return { getan: dinge, nicht: [], zurueck: null }; } }), { todos: async () => [x] }); await T.relaisSchliessen({ geloest: [{ u: "abweichung", id: "abweichung:nk-1" }], davor: null }, { drole: "qm" }); expect(zu).toEqual(["aufgabe:t8"]);
    const y = { ...x, id: "t7", ...feld([{ u: "abweichung", id: "kompass:nk_bewertung_offen:nk-1" }]) }; zu.length = 0; await relaisTueren(async () => ({ [VORGANG_TUER.ERLEDIGT]: async ({ dinge }) => { zu.push(...dinge); return { getan: dinge, nicht: [], zurueck: null }; } }), { todos: async () => [y] }).relaisSchliessen({ geloest: [{ u: "abweichung", id: "abweichung:nk-1" }], davor: null }, { drole: "qm" }); expect(zu).toEqual(["aufgabe:t7"]);   // eine zweite Aufgabe, die nur die Meldung nennt
  });
  it("halb gelöst bleibt offen, eine fremde Aufgabe wird nicht angefasst", async () => {
    const zwei = todo(feld([{ u: "beleg", id: "anfrage:a1" }, { u: "beleg", id: "anfrage:a2" }])), a = bank([zwei]), r = await a.T.relaisSchliessen({ geloest: [{ u: "beleg", id: "anfrage:a1" }], davor: null }, KRAFT); expect(a.los).toEqual([]); expect(r.hinweis).toBe("1 von 2 Sachen dieser Aufgabe sind gelöst. Sie bleibt offen.");
    const b = bank([todo()]); expect(await b.T.relaisSchliessen({ geloest: [{ u: "beleg", id: "anfrage:a1" }] }, { ...KRAFT, drole: "fuhrpark" })).toBe(null); expect(b.los).toEqual([]);
  });
  it("mehrere Sachen, die nur einzeln gehen : jede hat ihre Zeile ; ist die letzte gelöst, geht die Aufgabe zu", async () => {
    const M = { drole: "material" }, l = ["a1", "a2"].map((id) => ({ u: "bestand", id: `artikel:${id}`, name: `Artikel ${id}` })); expect(einzelneVon(l, M).map((x) => x.id)).toEqual(["artikel:a1", "artikel:a2"]); expect(einzelneVon(l.slice(0, 1), M)).toEqual([]); expect(einzelneVon(["1", "2"].map((n) => ({ u: "nachweis", id: `kompass:nachweis_laeuft_ab:dokument:person-m1:${n}`, name: "Ada Muster" })), { drole: "verwaltung" })).toEqual([]);
    expect(knoepfeFuer("bestand", [{ ...l[0], fuer: "material" }], M).knoepfe.map((k) => k.id)).toEqual(["bestand-lieferung", "bestand-gezaehlt", "bestand-mindest"]);   // wer die Aufgabe schon hat, bekommt sie nicht noch einmal
    expect(einzelneVon([{ u: "beleg", id: "anfrage:a1", name: "Beleg A" }, { u: "beleg", id: "kompass:beleg_fehlt:1", meldung: true }], KRAFT)).toEqual([]);
    const t = todo({ ...feld(l), besitzerRolle: "material" });
    for (const [offen, zu] of [[true, []], [false, ["aufgabe:t1"]], [null, []]]) { const los = [], T = relaisTueren(async () => ({ [VORGANG_TUER.ERLEDIGT]: async ({ dinge }) => { los.push(...dinge); return { getan: dinge, nicht: [], zurueck: null }; } }), { todos: async () => [t] }, async (_u, d) => { if (offen === null) throw new Error("nicht gelesen"); return new Map(d.map((x) => [x.id, { offen }])); });
      const r = await T.relaisSchliessen({ geloest: [{ u: "bestand", id: "artikel:a2" }], davor: null }, M); expect(los).toEqual(zu); expect(r.hinweis).toMatch(zu.length ? /auch erledigt/u : /^1 von 2 Sachen/u); }
  });
  it("der ganze Druck : Bitten schreibt den Faden, die Aufgabe bleibt offen", async () => {
    let gesehen = null; const { T, los } = bank([todo()]); tuerenSetzen({ ...T, aufgabeGeben: async ({ dinge }, wer) => { gesehen = relaisFeld(wer); return { getan: dinge, nicht: [] }; } });
    const r = await ausfuehren({ ursache: "beleg", loesung: "aufgabe-beleg", dinge: [{ id: "anfrage:a1", name: "Beleg A" }], wer: CHEF }); if (r.ok) expect(sachenVon(gesehen).map((x) => x.id)).toEqual(["anfrage:a1"]); else expect(r.text).toBeTruthy(); expect(r.ok).toBe(true); expect(los).toEqual([]);
  });
});
describe("V7 · ein Rest bleibt, und wer nicht weiterkommt, sagt es", () => {
  it("löst der Druck nur einen Teil, bleibt die Aufgabe offen", async () => {
    for (const rest of [false, true]) { const d = { id: "bett:u1:Bett 1", name: "Bett 1" }, zu = []; tuerenSetzen({ wfWohntNoch: async ({ dinge }) => ({ getan: dinge, nicht: [], ...(rest ? { rest: true, hinweis: "Noch 9 Personen." } : {}) }), relaisSchliessen: async (a) => { zu.push(a.geloest.map((x) => x.id)); return null; } });
      const r = await ausfuehren({ ursache: "aufenthalt", loesung: "aufenthalt-ja", dinge: [d], wer: { ...CHEF, drole: "chefin" } }); expect(r.ok, r.text).toBe(true); expect(zu).toEqual(rest ? [] : [["bett:u1:Bett 1"]]); }
  });
  it("die Glocke nennt die Abteilung beim Namen ; blockiert hat ihre eigene, mit dem Grund", async () => {
    const { aufgabeRueckmeldungNotif: G } = await import("../../../../modules/notifications/ereignisse.js"), a = { aufgabeId: "t1", titel: "Führerschein", rolle: "qm" }, fertig = G("chefin", a), halt = G("chefin", { ...a, blockiert: "Der Schein kommt im Januar" });
    expect(fertig.text).not.toMatch(/Abteilung|\(qm\)/u); expect(fertig.id).toBe("aufgabe:t1:rueckmeldung"); expect(halt).toMatchObject({ id: "aufgabe:t1:blockiert", titel: "Eine Aufgabe geht nicht weiter", an: "dispo:chefin" }); expect(halt.text).toMatch(/^„Führerschein“ geht nicht weiter \(.+\)\. Grund: Der Schein kommt im Januar$/u);
  });
});
describe("V7 · Meine Aufgaben", () => {
  it("die Frist und wer sie gegeben hat stehen in Worten da, nie die Adresse des Fadens", async () => {
    const { createElement } = await import("react"), { renderToStaticMarkup } = await import("react-dom/server"), { default: Panel } = await import("../../../../modules/todo/components/AufgabePanel.jsx");
    const h = renderToStaticMarkup(createElement(Panel, { todos: [todo({ titel: "TÜV-Termin machen", deadline: "2026-12-26", gesetztVon: "chefin" })], profil: "kraftstoff", gewaehltId: "t1", now: JETZT })); expect(h).toMatch(/26\.12\./u); expect(h).toContain("Geschäftsführ"); expect(h).not.toContain("anfrage:a1"); expect(h).not.toContain("<dd>chefin"); expect(h).not.toContain("zu ergänzen");
  });
  it("beim Dienst steht nicht noch einmal « Aufgabe geben »", async () => {
    const d = { id: "aufgabe:t1", name: "TÜV" }, t = todo({ besitzerRolle: "fuhrpark", ...feld([{ u: "termin", id: "fahrzeug:f1", name: "XX", grund: "TÜV läuft ab" }]) }); await meldungLesen("termin", [d], { H: { aufgaben: async () => [t] }, wer: { ...KRAFT, drole: "fuhrpark" } });
    const k = knoepfeFuer("termin", [d], { ...KRAFT, drole: "fuhrpark" }).knoepfe.map((x) => x.id); expect(k[0]).toBe("termin-tuev"); expect(k).not.toContain("termin-tuev-aufgabe");
  });
});
