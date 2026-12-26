// S2 (24.12.2026) · der Zwilling löst : Leistungsnachweise, Tagesberichte, Durchführung, Projekte. Echte Türen der App, erfundene Welt ; nur Plan, Tagesbericht-Server und gemeinsame Erinnerung sind nachgebaut.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../../schalterKarte.js";
const KARTE = {};
vi.mock("../../../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { MEM, setDemo } = await import("../../../storage.js");
const { weekEinsaetze } = await import("../../../woche.js"), { AUSFALL_GRUENDE } = await import("../../../../modules/durchfuehrung/logic.js");
const { LOESUNGEN: NACHWEIS_LOESUNGEN, NACHWEIS_TUER, dingLesen, AUSFALL_GRUND, nachweisWissenSetzen } = await import("../u-nachweise.js");
const { NACHWEIS_HAUS, nachweisTueren, projektWahl } = await import("../u-nachweise-tueren.js");
const { projekteRepository } = await import("../../../../modules/projekte/repository.js");
const { durchfuehrungRepository } = await import("../../../../modules/durchfuehrung/repository.js");
const { LOESUNGEN: ERINNERN } = await import("../u-erinnern.js"), { knoepfeFuer: KNOEPFE } = await import("../register.js");   // das Erinnern beim LN steht nur dort

const JETZT = new Date("2026-12-24T11:00:00Z"), MO = "2026-12-14", sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const MA = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }];
const block = (titel, kunde, anr, wer, fn = "100 SI") => ({ titles: sieben(() => titel), days: sieben((d) => ({ uhrzeit: d < 2 ? "06:00-14:00" : "", anr, kunde })), pers: wer.map((p) => ({ perDay: sieben((d) => (d < 2 ? { gemeldet: p.name, maId: p.id, funktion: fn, status: "bestaetigt" } : {})) })) });
const PLAN = () => ({ weeks: [{ tag: "KW51", monday: "2026-12-13T23:00:00.000Z", blocks: [block("Hanau", "Muster Bau GmbH", "A-1", MA), block("Kassel", "Probe Gleis AG", "A-2", [MA[0]])] }], sd: { mitarbeiter: MA, kunden: [{ name: "Muster Bau GmbH", lnwTyp: "LNW-FWD" }] } });
const CH = { drole: "master", name: "Mia Master" };
let rufe; const haus = (m = {}) => ({ ...NACHWEIS_HAUS, jetzt: () => JETZT, plan: async () => PLAN(), ln: async () => ({}), antraege: async () => [], baustellen: async () => [{ id: "b9", name: "Kassel" }], sende: async (n) => rufe.push(["glocke", n]), erinnern: async (p) => { rufe.push(["rpc", p]); return {}; }, erinnernZurueck: async (l) => rufe.push(["zurueck", l]), konto: async () => ({ id: "ich", email: "ich@example.invalid" }), ...m });
const T = (m) => nachweisTueren(haus(m)), los = (t, r) => t[r.zurueck.porte](r.zurueck.args, CH), ln = (bi, d) => `ln:${MO}:${bi}-${d}`;
beforeEach(() => { rufe = []; for (const k of Object.keys(MEM)) delete MEM[k]; for (const k of Object.keys(KARTE)) delete KARTE[k]; setDemo(false); schalterLeserSetzen(() => KARTE); });

it("jede Lösung hat ihre Tür, ihren Knopf und ihre Wirkung ; je Ding und Ursache genau ein Hauptknopf", () => {
  const t = T(); for (const l of NACHWEIS_LOESUNGEN) { expect(typeof t[l.porte], l.id).toBe("function"); for (const n of [1, 12]) { expect(l.knopf(n).length, l.id).toBeGreaterThan(5); expect(l.wirkung(n).length).toBeGreaterThan(10); } expect(l.args([{ id: "x" }, "x"]).dinge).toEqual(["x"]); } expect(new Set([...ERINNERN, ...NACHWEIS_LOESUNGEN].map((l) => l.id)).size).toBe(ERINNERN.length + NACHWEIS_LOESUNGEN.length);
  for (const [u, d] of [["ln", ln(0, 1)], ["ln", `ln-woche:${MO}:0:b1`], ["bericht", "tagesbericht:0b1c"], ["durch", `schicht:${MO}:0-1`], ["projekt", "projekt:p1"], ["projekt", "ohne-projekt:b9"]]) { const l = [...ERINNERN, ...NACHWEIS_LOESUNGEN].filter((x) => x.ursache === u && x.passt({ id: d })); expect(l.filter((x) => x.haupt), d).toHaveLength(1); }
  expect(NACHWEIS_LOESUNGEN.find((l) => l.id === "bericht-erinnern").passt("tagesbericht:2026-12-14")).toBe(false); expect(dingLesen("wagen:1")).toBe(null); expect(Object.values(NACHWEIS_TUER).every((p) => t[p])).toBe(true);
});
it("ln : was nicht geht, steht am Ding ; ohne Recht geht nichts hinaus", async () => {
  const T1 = T(), r = await T1[NACHWEIS_TUER.LN_JA]({ dinge: [`ln:${MO}:7-0`, "lnanfrage:weg"] }, CH); expect(r.getan).toEqual([]); expect(r.nicht.map((x) => x[0])).toEqual([`ln:${MO}:7-0`, "lnanfrage:weg"]); expect(r.nicht.every((x) => x[1].length > 10)).toBe(true);
  rufe = []; const x = await T1[NACHWEIS_TUER.LN_JA]({ dinge: [ln(0, 0)] }, { drole: "material" }); expect(x.getan).toEqual([]); expect(x.text).toContain("Dein Profil"); expect(rufe).toEqual([]); expect((await T({ plan: async () => null })[NACHWEIS_TUER.LN_JA]({ dinge: [ln(0, 0)] }, CH)).text).toContain("nicht gelesen");
});
it("bericht : je Person ihre offenen Tage, nie sich selbst, nie zweimal am Tag", async () => {
  const an = [], P = (id, m = {}) => ({ profil_id: id, email: `${id}@example.invalid`, offen: ["2026-12-21", "2026-12-22"], ...m }), t = T({ tagesbericht: async () => ({ standLesen: async () => ({ personen: [P("a"), P("ich"), P("b", { heute_erinnert: true }), P("c", { offen: [] })] }), erinnern: async (p) => { an.push(p); return { id: 1 }; } }) });
  const r = await t[NACHWEIS_TUER.BERICHT]({ dinge: ["a", "ich", "b", "c"].map((x) => `tagesbericht:${x}`) }, CH); expect(an.map((p) => [p.profil, p.tage.length, p.absender.id])).toEqual([["a", 2, "ich"]]); expect(r.getan).toEqual(["tagesbericht:a"]); expect(r.nicht.map((x) => x[1])).toEqual(["Das ist dein eigener Bericht.", "Heute schon erinnert.", "Hier ist kein Tag mehr offen."]); expect(r.text).toMatch(/^1 Person erinnert/u);
});
it("durch : hat stattgefunden für genau diese Schicht ; wer abwesend ist bleibt offen ; zurück macht alles auf", async () => {
  const t = T({ antraege: async () => [{ id: "u1", typ: "urlaub", art: "urlaub", maId: "m2", name: "Erika Beispiel", mitarbeiter: "Erika Beispiel", von: "2026-12-14", bis: "2026-12-14", status: "genehmigt" }] }), d = `schicht:${MO}:0-0`, r = await t[NACHWEIS_TUER.DURCH]({ dinge: [d] }, CH);
  expect(r.nicht).toEqual([]); expect(r.text).toContain("1 Arbeitstag eingetragen, 1 abwesende Person bleibt offen"); const S = () => durchfuehrungRepository.list().then((s) => Object.values(s).flatMap((x) => Object.values(x.schichten)).map((x) => x.st)); expect(await S()).toEqual(["durchgefuehrt"]);
  expect((await los(t, r)).getan).toEqual([d]); expect(await S()).toEqual([]); expect((await t[NACHWEIS_TUER.DURCH]({ dinge: [`schicht:${MO}:0-5`] }, CH)).nicht[0][1]).toContain("noch nicht vorbei");
});
it("durch : wer abgesagt hat, gilt nicht als da ; danach fragen zwei Knöpfe nach genau dieser Person, und beide gehen zurück (JUMEAU-2, 25.12.)", async () => {
  const nein = async (w) => new Map(weekEinsaetze(w).filter((e) => e.name === "Erika Beispiel").map((e) => [e.id, { st: "abgelehnt" }])), t = T({ zusagen: nein }), id = `schicht:${MO}:0-0`, wer = { ...CH, jetzt: JETZT }, S = () => durchfuehrungRepository.list().then((s) => Object.values(s).flatMap((x) => Object.values(x.schichten)).map((x) => [x.st, x.grundId || ""])), K = () => KNOEPFE("durch", [{ id }], wer).knoepfe.map((k) => k.id).filter((x) => /^durch-/.test(x));
  await t[NACHWEIS_TUER.WISSEN]({ ursache: "durch", dinge: [id] }, wer); expect(K()).toEqual(expect.arrayContaining(["durch-ja", "durch-nein"])); expect(K()).not.toContain("durch-nicht-da");
  const r = await t[NACHWEIS_TUER.DURCH]({ dinge: [id] }, CH); expect(r.text).toContain("1 Arbeitstag eingetragen, abgesagt und noch offen: Erika Beispiel"); expect(await S()).toHaveLength(1); expect((await t[NACHWEIS_TUER.DURCH]({ dinge: [id] }, CH)).nicht[0][1]).toContain("abgesagt haben");
  await t[NACHWEIS_TUER.WISSEN]({ ursache: "durch", dinge: [id] }, wer); expect(K().sort()).toEqual(["durch-doch-da", "durch-nicht-da"]); expect(KNOEPFE("durch", [{ id }], wer).knoepfe.find((k) => k.haupt).knopf).toBe("Erika Beispiel war am 14.12. nicht da");
  const n = await t[NACHWEIS_TUER.NICHT]({ dinge: [id], grund: "ersetzt", nurWeg: true }, CH); expect(n.text).toContain("Nicht da: Erika Beispiel."); expect(await S()).toEqual(expect.arrayContaining([["nicht_durchgefuehrt", "ersetzt"]])); expect((await los(t, n)).getan).toEqual([id]); expect(await S()).toHaveLength(1);
  const d = await t[NACHWEIS_TUER.DURCH]({ dinge: [id], doch: true }, CH); expect(d.getan).toEqual([id]); expect((await S()).map((x) => x[0])).toEqual(["durchgefuehrt", "durchgefuehrt"]); expect((await los(t, d)).getan).toEqual([id]); nachweisWissenSetzen(null);
  expect(Object.fromEntries(AUSFALL_GRUND)).toEqual(Object.fromEntries(AUSFALL_GRUENDE.map((g) => [g.id, g.label])));
});
it("durch : hat nicht stattgefunden verlangt den Grund", async () => {
  const t = T(), d = `schicht:${MO}:1-0`; expect((await t[NACHWEIS_TUER.NICHT]({ dinge: [d], grund: "" }, CH)).text).toBe("Bitte einen Grund wählen."); const r = await t[NACHWEIS_TUER.NICHT]({ dinge: [d], grund: "storniert" }, CH); expect(r.nicht).toEqual([]); expect(Object.values(await durchfuehrungRepository.list()).flatMap((x) => Object.values(x.schichten)).map((x) => [x.st, x.grundId])).toEqual([["nicht_durchgefuehrt", "storniert"]]); expect((await los(t, r)).getan).toEqual([d]);
});
it("projekt : anlegen aus dem Plan, zuordnen, ergänzen ; jedes geht zurück ; nichts Eingetragenes wird überschrieben", async () => {
  const t = T(), a = await t[NACHWEIS_TUER.PROJEKT_NEU]({ dinge: ["ohne-projekt:b9"] }, CH); expect(a.nicht).toEqual([]); expect((await projekteRepository.liste())[0]).toMatchObject({ titel: "Kassel", kunde: "Probe Gleis AG", anrs: ["A-2"], baustellen: ["Kassel"], zeitraum: { von: "2026-12-14", bis: "2026-12-15" } });
  expect((await t[NACHWEIS_TUER.PROJEKT_NEU]({ dinge: ["ohne-projekt:b9"] }, CH)).text).toContain("inzwischen ein Projekt"); expect((await los(t, a)).getan).toHaveLength(1); expect(await projekteRepository.liste()).toEqual([]);
  const p = await projekteRepository.anlegen({ titel: "Hanau", kunde: "Eigener Kunde" }, "x"), e = await t[NACHWEIS_TUER.PROJEKT_PLAN]({ dinge: [`projekt:${p.id}`] }, CH); expect(e.nicht).toEqual([]); expect(e.text).toMatch(/^Ergänzt: Zeitraum, A-Nummern, Baustellen/u); expect((await projekteRepository.liste())[0]).toMatchObject({ kunde: "Eigener Kunde", anrs: ["A-1"], zeitraum: { von: "2026-12-14", bis: "2026-12-15" } }); expect((await los(t, e)).nicht).toEqual([]); expect((await projekteRepository.liste())[0].anrs).toEqual([]);
  const z = await t[NACHWEIS_TUER.PROJEKT_ZU]({ dinge: ["ohne-projekt:b9"], projekt: p.id }, CH); expect((await projekteRepository.liste())[0]).toMatchObject({ baustellen: ["Kassel"], anrs: ["A-2"] }); await projekteRepository.aendern(p.id, { anrs: ["Z-9"] }, "y"); expect((await los(t, z)).text).toContain("inzwischen geändert"); expect(await projektWahl(haus())).toEqual([{ id: p.id, name: "Hanau, Eigener Kunde" }]);
});
it("projekt-nachtrag : die Stunden über dem Vertrag ; liegt nichts darüber, wird nichts erfasst", async () => {
  const t = T(), p = await projekteRepository.anlegen({ titel: "Hanau", anrs: ["A-1"], sollStunden: { 100: 8 } }, "x"), r = await t[NACHWEIS_TUER.NACHTRAG]({ dinge: [`projekt:${p.id}`] }, CH); expect(r.nicht).toEqual([]); const n = await projekteRepository.nachtraege(); expect(n).toHaveLength(1); expect(n[0].typ).toBe("stunden"); expect((await t[NACHWEIS_TUER.NACHTRAG]({ dinge: [`projekt:${p.id}`] }, CH)).nicht[0][1]).toContain("nichts über dem Vertrag");
});
it("ln-plan : aus dem Plan ausgefüllt, je Baustelle und Woche einmal ; ein zweites Mal ist alles schon da ; zurück legt es weg", async () => {
  Object.assign(MEM, { "state:anwesen": { a: 1 }, "state:antraege": [{ id: "x" }], "state:projekte": [], "state:dokumentationen": {} }); const t = T(), dinge = [ln(0, 0), ln(0, 1)], r = await t[NACHWEIS_TUER.LN_PLAN]({ dinge }, CH); expect(r.nicht).toEqual([]); expect(r.text).toContain("1 Leistungsnachweis aus dem Plan ausgefüllt");
  expect((await t[NACHWEIS_TUER.LN_PLAN]({ dinge }, CH)).nicht[0][1]).toContain("schon alles vorbereitet"); expect((await los(t, r)).nicht).toEqual([]);
});
it("im Register : jede Ursache hat ihre Knöpfe, ein Profil ohne Recht bekommt nur die Aufgabe ; der Druck geht durch ausfuehren und zurück", async () => {
  const { loesungenSetzen, knoepfeFuer } = await import("../register.js"), { tuerenSetzen, ausfuehren, zuruecknehmen, wahlLesen } = await import("../ausfuehren.js"), { loesungFehler } = await import("../vertrag.js"), t = T(); for (const l of NACHWEIS_LOESUNGEN) expect(loesungFehler(l), l.id).toEqual([]); loesungenSetzen([...ERINNERN, ...NACHWEIS_LOESUNGEN]); tuerenSetzen(t);
  try {
    const k = (u, d, drole) => knoepfeFuer(u, [d], { drole }).knoepfe.map((x) => x.id); expect(k("ln", ln(0, 0), "master").slice(0, 2)).toEqual(["ln-erinnern", "ln-plan"]); expect(k("ln", ln(0, 0), "material")).toHaveLength(1); expect(k("bericht", "tagesbericht:a", "qm")[0]).toBe("bericht-erinnern"); expect(k("bericht", "tagesbericht:a", "material")).not.toContain("bericht-erinnern"); expect(k("projekt", "ohne-projekt:b9", "projektmanager").slice(0, 2)).toEqual(["projekt-anlegen", "projekt-zuordnen"]);
    const wer = { ...CH, jetzt: JETZT }, d = [`schicht:${MO}:0-0`], r = await ausfuehren({ ursache: "durch", loesung: "durch-ja", dinge: d, wer }); expect(r).toMatchObject({ ok: true, getan: d }); expect((await zuruecknehmen(r.zurueck, r.getan, wer)).ok).toBe(true); expect((await ausfuehren({ ursache: "durch", loesung: "durch-nein", dinge: d, wer })).text).toBe("Es fehlt: Grund.");
    const p = await projekteRepository.anlegen({ titel: "Nord", kunde: "Probe" }, "x"); expect(await wahlLesen({ ursache: "projekt", loesung: "projekt-zuordnen", dinge: ["ohne-projekt:b9"], wer })).toEqual([[p.id, "Nord, Probe"]]);
  } finally { loesungenSetzen(null); tuerenSetzen(null); }
});
it("ohne Montag im Namen : die laufende Woche", () => { const a = dingLesen("ln:3-1"), b = dingLesen("ln:2026-12-21:3-1"); expect(a).toMatchObject({ art: "tag", bi: 3, d: 1 }); expect(new Date(`${a.montag}T12:00:00Z`).getUTCDay()).toBe(1); expect(b.montag).toBe("2026-12-21"); });
it("projekt : Ende, Stunden und Vertragswert an Ort und Stelle ; der Nachtrag geht zurück ; der Satz der Zeile wählt den Knopf", async () => {
  const t = T(), p = await projekteRepository.anlegen({ titel: "Hanau", anrs: ["A-1"], von: "2026-12-01", bis: "2026-12-15", sollStunden: { 100: 8 } }, "x"), d = `projekt:${p.id}`, J = async () => (await projekteRepository.liste())[0], W = (feld, wert) => t[NACHWEIS_TUER.WERT]({ dinge: [d], feld, wert }, CH);
  const b = await W("bis", "2027-01-31"); expect(b.text).toMatch(/^Läuft jetzt bis 31\.01\.2027/u); expect((await J()).zeitraum).toEqual({ von: "2026-12-01", bis: "2027-01-31" }); expect((await los(t, b)).nicht).toEqual([]); expect((await J()).zeitraum.bis).toBe("2026-12-15"); expect((await W("bis", "2026-11-01")).text).toContain("beginnt erst");
  const s = await W("stunden", "120"); expect(s.nicht).toEqual([]); expect((await J()).sollStunden).toEqual({ 100: 120 }); expect((await los(t, s)).nicht).toEqual([]); expect((await J()).sollStunden).toEqual({ 100: 8 }); const w = await W("budget", "5000,50"); expect((await J()).budget.gesamt).toBe(5000.5); expect((await los(t, w)).nicht).toEqual([]); expect((await W("budget", "")).text).toContain("Zahl");
  const n = await t[NACHWEIS_TUER.NACHTRAG]({ dinge: [d] }, CH); expect((await los(t, n)).nicht).toEqual([]); expect((await projekteRepository.nachtraege()).map((x) => x.status)).toEqual(["storniert"]);
  const k = (grund) => NACHWEIS_LOESUNGEN.filter((l) => l.ursache === "projekt" && l.passt({ id: d, grund })).map((l) => l.id); expect(k("Stunden im Vertrag: nicht eingetragen.")).toEqual(["projekt-stunden"]); expect(k("Gearbeitet: 40 Std., das sind 8 Std. mehr als im Vertrag.")).toEqual(["projekt-nachtrag"]); expect(k("Projektende 3 Tage überschritten")).toEqual(["projekt-ende"]); expect(k("Zeitraum: fehlt.")).toEqual(["projekt-ergaenzen"]);
});
it("ln : mit Grund zurückgeben ; dieselben Gründe wie im LN-Management ; ohne Grund, ohne Notiz bei « Sonstiges » oder ohne Recht geht nichts raus", async () => {
  const { LN_GRUND } = await import("../u-nachweise.js"), { ABLEHNUNG_GRUENDE } = await import("../../../../modules/ln/management.js"); expect(LN_GRUND).toEqual(ABLEHNUNG_GRUENDE.map((g) => [g.id, g.label]));
  const weg = [], t = T({ ln: async () => ({ "KW51|0|0": { st: "hochgeladen", ts: "2026-12-14T16:00:00Z", fileId: "f1", wer: "Max Muster" } }), lnPruefen: async () => ({ lnZurueckgeben: async (a) => { weg.push([a.posten[0].key, a.grundId, a.note]); return { ok: true }; } }) }), d = [ln(0, 0)], N = NACHWEIS_TUER.LN_NEIN;
  for (const a of [{}, { grund: "quatsch" }, { grund: "sonstiges" }]) expect((await t[N]({ dinge: d, ...a }, CH)).getan).toEqual([]); expect((await t[N]({ dinge: d, grund: "falsches_datum" }, { drole: "lohn" })).getan).toEqual([]); expect(weg).toEqual([]);
  const r = await t[N]({ dinge: d, grund: "unterschrift_fehlt", notiz: "Seite 2" }, CH); expect(weg).toEqual([["KW51|0|0", "unterschrift_fehlt", "Seite 2"]]); expect([r.getan, r.zurueck]).toEqual([d, null]);
});
it("ln : liegt schon ein Nachweis da, wird nicht erinnert, sondern angenommen", async () => {
  const wahl = (grund) => [...ERINNERN, ...NACHWEIS_LOESUNGEN].filter((l) => l.ursache === "ln" && l.passt({ id: ln(0, 0), grund })).map((l) => l.id); expect(wahl("Leistungsnachweis nicht geprüft")).toEqual(["ln-annehmen", "ln-zurueckgeben", "ln-ansehen"]); expect(wahl("Leistungsnachweis fehlt.")).toEqual(["ln-erinnern", "ln-plan"]);
  const k = (grund) => KNOEPFE("ln", [{ id: ln(0, 0), grund }], { drole: "master" }).knoepfe.map((x) => x.id); expect(k("Leistungsnachweis nicht geprüft")).not.toContain("ln-erinnern"); expect(k("Leistungsnachweis fehlt.")[0]).toBe("ln-erinnern");   // eine einzige Erinnerung im Haus (u-erinnern.js)
  const st = { "KW51|0|0": { st: "hochgeladen", ts: "2026-12-14T16:00:00Z", fileId: "f1", wer: "Max Muster" } }, an = [], t = T({ ln: async () => st, lnPruefen: async () => ({ lnAnnehmen: async (a) => { an.push(a.posten.map((p) => p.key)); return { ok: true, neu: a.posten }; }, lnAnnahmeZurueck: async () => ({ ok: true }) }) });
  const r = await t[NACHWEIS_TUER.LN_JA]({ dinge: [ln(0, 0), ln(1, 0)] }, CH); expect(an).toEqual([["KW51|0|0"]]); expect(r.getan).toEqual([ln(0, 0)]); expect(r.nicht[0][1]).toContain("kein eingereichter"); expect((await los(t, r)).nicht).toEqual([]);
});
it("ein Rücklauf mit der Nummer des Servers : genau dieses Blatt, angenommen oder mit Grund zurückgegeben", async () => {
  const id = "ln:kl:KW51|0#f1", st = { "KW51|0|0": { st: "hochgeladen", ts: "2026-12-14T16:00:00Z", fileId: "f1", wer: "Max Muster" }, "KW51|0|1": { st: "hochgeladen", ts: "2026-12-15T16:00:00Z", fileId: "f2", wer: "Max Muster" } }, an = [], weg = [];
  const t = T({ ln: async () => st, lnPruefen: async () => ({ lnAnnehmen: async (a) => { an.push(a.posten.map((p) => p.key)); return { ok: true, neu: a.posten }; }, lnZurueckgeben: async (a) => { weg.push([a.posten[0].key, a.grundId]); return { ok: true }; } }) });
  expect(dingLesen(id)).toEqual({ art: "beleg", woche: "KW51", bi: 0, rec: "f1" }); expect(KNOEPFE("ln", [{ id }], { drole: "lnb" }).knoepfe.map((x) => x.id).slice(0, 2)).toEqual(["ln-annehmen", "ln-zurueckgeben"]);
  expect((await t[NACHWEIS_TUER.LN_JA]({ dinge: [id] }, CH)).getan).toEqual([id]); expect(an).toEqual([["KW51|0|0"]]); expect((await t[NACHWEIS_TUER.LN_JA]({ dinge: [id, ln(0, 0)] }, CH)).getan).toHaveLength(2); expect(an).toHaveLength(2);   // dasselbe Blatt zweimal genannt : einmal angenommen
  const r = await t[NACHWEIS_TUER.LN_NEIN]({ dinge: [id], grund: "unleserlich" }, CH); expect(weg).toEqual([["KW51|0|0", "unleserlich"]]); expect(r).toMatchObject({ getan: [id], zurueck: null }); expect((await t[NACHWEIS_TUER.LN_NEIN]({ dinge: [id], grund: "" }, CH)).getan).toEqual([]);
});
it("nwWissen : ein Knopf, der sicher nein sagt, wird nicht gezeigt ; der Nachtrag nennt seine Zahl ; geschrieben wird nichts", async () => {
  const { nachweisWissenSetzen } = await import("../u-nachweise.js"), L = (id) => NACHWEIS_LOESUNGEN.find((l) => l.id === id), p = await projekteRepository.anlegen({ titel: "Hanau", anrs: ["A-1"], sollStunden: { 100: 8 }, kunde: "K", zeitraum: { von: "2026-12-14", bis: "2026-12-15" } }, "x"), d = { id: `projekt:${p.id}`, grund: "Zeitraum: fehlt. Gearbeitet: mehr als im Vertrag" };
  try {
    expect(L("projekt-ergaenzen").passt(d)).toBe(true); const t = T({ tagesbericht: async () => ({ standLesen: async () => ({ personen: [{ profil_id: "a", offen: ["2026-12-21"] }, { profil_id: "ich", offen: ["2026-12-21"] }] }) }) }), vor = JSON.stringify(MEM); await t[NACHWEIS_TUER.WISSEN]({ ursache: "projekt", dinge: [d] }, CH); expect(JSON.stringify(MEM)).toBe(vor); expect(L("projekt-nachtrag").passt(d)).toBe(true); expect(L("projekt-nachtrag").knopf(1, [d])).toBe("Nachtrag erfassen");
    await t[NACHWEIS_TUER.PROJEKT_PLAN]({ dinge: [d.id] }, CH); await t[NACHWEIS_TUER.NACHTRAG]({ dinge: [d.id] }, CH); await t[NACHWEIS_TUER.WISSEN]({ ursache: "projekt", dinge: [d] }, CH); expect(L("projekt-ergaenzen").passt(d)).toBe(false); expect(L("projekt-nachtrag").passt(d)).toBe(false);
    nachweisWissenSetzen({ [d.id]: { zu: [], n: { "projekt-nachtrag": 3 } } }); expect(L("projekt-nachtrag").knopf(1, [d])).toBe("3 Nachträge erfassen");
    await t[NACHWEIS_TUER.WISSEN]({ ursache: "bericht", dinge: [{ id: "tagesbericht:a" }, { id: "tagesbericht:ich" }] }, CH); expect(["a", "ich"].map((x) => L("bericht-erinnern").passt({ id: `tagesbericht:${x}` }))).toEqual([true, false]);
  } finally { nachweisWissenSetzen(null); }
});

it("jeder Stand hat seine Knöpfe : zurückgegeben, Unterschrift, gemischte Woche, Anforderung ; je Profil ein Weg, die Aufgabe geht ans LN-Management (JUMEAU-3, 25.12.)", () => {
  const W = `ln-woche:${MO}:0:b1`, K = (id, grund, drole, n = "Mara Muster") => KNOEPFE("ln", [{ id, grund, namen: [n] }], { drole }).knoepfe.map((x) => x.knopf);
  expect(K(ln(0, 0), "Abgelehnt: Unterschrift fehlt", "lnb")).toEqual(["Mara Muster um Korrektur bitten", "Doch annehmen", "Nachweis ansehen", "In meine Aufgaben"]);
  expect(K(ln(0, 0), "Abgelehnt. Den Grund zeigt dein Profil nicht.", "teamleiter")).toEqual(["Mara Muster um Korrektur bitten", "Nachweis ansehen", "Aufgabe an das LN-Management"]);
  expect(K(ln(0, 0), "Leistungsnachweis wartet auf die Unterschrift.", "lnb")).toEqual(["Mara Muster an die Unterschrift erinnern", "In meine Aufgaben"]);
  expect(K(W, "2 Tage fehlen, 1 Tag eingereicht, noch nicht geprüft.", "lnb")).toEqual(["Mara Muster jetzt erinnern", "Aus dem Plan ausfüllen", "Geprüft, annehmen", "Mit Grund zurückgeben", "Nachweis ansehen", "In meine Aufgaben"]);
  expect(K("lnanfrage:a1", "Angefordert am 20.12.2026, noch nicht erinnert.", "lnb")).toEqual(["Mara Muster noch einmal erinnern", "Aus dem Plan ausfüllen", "In meine Aufgaben"]);
  for (const [g, w] of [["Leistungsnachweis eingereicht, noch nicht geprüft.", "Leistungsnachweis prüfen"], ["Abgelehnt: x", "Leistungsnachweis korrigieren lassen"], ["Leistungsnachweis fehlt.", "Leistungsnachweis anfordern"]]) { const k = KNOEPFE("ln", [{ id: ln(0, 0), grund: g }], { drole: "projektmanager" }).knoepfe; expect(k.at(-1).knopf).toBe("Aufgabe an das LN-Management"); expect(k.at(-1).wirkung).toContain(w); }
  expect(KNOEPFE("pruefen", [{ id: "stoerungen:kompass:ln_ruecklauf_zu_pruefen:gesamt" }], { drole: "projektmanager" }).knoepfe.at(-1).knopf).toBe("Aufgabe an das LN-Management");
});
it("wer nur ansieht, hat nichts geändert und nichts falsch gemacht : kein Satz, die Knöpfe bleiben", async () => {
  const { loesungenSetzen } = await import("../register.js"), { ausfuehren, tuerenSetzen } = await import("../ausfuehren.js"); loesungenSetzen([...NACHWEIS_LOESUNGEN]); tuerenSetzen({ [NACHWEIS_TUER.LN_SEHEN]: async () => ({ getan: [], nicht: [], angesehen: true, text: "", zurueck: null }) });
  const r = await ausfuehren({ ursache: "ln", loesung: "ln-ansehen", dinge: [{ id: ln(0, 0), grund: "Leistungsnachweis eingereicht, noch nicht geprüft." }], wer: CH }); expect(r).toMatchObject({ ok: false, getan: [], nicht: [], text: "" });
  loesungenSetzen(null); tuerenSetzen(null);
});
it("doch annehmen nur, was zurückgegeben ist ; ansehen öffnet genau das Blatt, schreibt nichts, und sagt es, wenn keine Datei da ist", async () => {
  const an = [], auf = [], st = { "KW51|0|0": { st: "abgelehnt", motiv: "Unleserlich", ts: "2026-12-14T16:00:00Z", fileId: "f1", wer: "Max Muster" }, "KW51|0|1": { st: "digital", ts: "2026-12-15T16:00:00Z", wer: "Max Muster" } };
  const t = T({ ln: async () => st, zeigen: async (l) => { auf.push(l); return ""; }, lnPruefen: async () => ({ lnAnnehmen: async (a) => { an.push(a.posten.map((p) => p.key)); return { ok: true, neu: a.posten }; } }) }), N = NACHWEIS_TUER;
  const s = await t[N.LN_SEHEN]({ dinge: [ln(0, 0)] }, CH); expect(auf).toEqual([[{ id: "f1", name: "Hanau, 14.12.2026" }]]); expect(s).toMatchObject({ getan: [], nicht: [], angesehen: true, zurueck: null }); const o = await t[N.LN_SEHEN]({ dinge: [ln(0, 1)] }, CH); expect(o.nicht[0][1]).toContain("ohne Datei"); expect(o.oeffnen.view).toBe("ln"); expect((await t[N.LN_SEHEN]({ dinge: [ln(0, 0)] }, { drole: "lohn" })).getan).toEqual([]); expect(auf).toHaveLength(1);
  const r = await t[N.LN_DOCH]({ dinge: [ln(0, 0), ln(0, 1)] }, CH); expect(an).toEqual([["KW51|0|0"]]); expect(r.getan).toEqual([ln(0, 0)]); expect(r.nicht[0][1]).toContain("nicht mehr zurückgegeben");
});

it("ein Blatt ohne Baustelle : hier zuordnen, das Passende zuerst, und zurück", async () => {
  const S = "stoerungen:kompass:ln_scan_ohne_zuordnung:b1", K = KNOEPFE("pruefen", [{ id: S, grund: "Der Nachweis ist eingegangen, aber Baustelle oder Leistungszeitraum sind nicht bestätigt." }], { drole: "lnb" }).knoepfe; expect(K.map((k) => k.knopf)).toEqual(["Einer Baustelle zuordnen", "Nachweis ansehen", "In meine Aufgaben"]);
  const blatt = { id: "b1", anr: "A-2", zeitraum: null, sids: [], geaendertAm: "g1" }, an = [], zu = [], t = T({ blatt: async (id) => (id === "b1" ? blatt : null), zuordnen: async (id, a) => { an.push([id, a]); return a.revision === "g1" ? { dokument: { geaendertAm: "g2" } } : { refus: { code: "revision_kollision" } }; }, blattZurueck: async () => ({ zuordnungZuruecknehmen: async (a) => { zu.push(a); } }) });
  const { wahl } = await t.nwLnZuordnenWahl({ dinge: ["ln-scan:b1"] }, CH); expect(wahl.map((w) => w[1])).toEqual(["Kassel, KW 51", "Hanau, KW 51"]); expect(wahl[0][2]).toContain("passt zum Blatt");
  const r = await t[NACHWEIS_TUER.LN_SCAN]({ dinge: ["ln-scan:b1"], kasten: wahl[0][0] }, CH); expect(an[0]).toMatchObject(["b1", { baustelle: "KW51|1", kunde: "Probe Gleis AG", revision: "g1", von: "Mia Master" }]); expect(an[0][1].zeitraum.von).toBe(MO); expect(r.getan).toEqual(["ln-scan:b1"]);
  expect((await los(t, r)).text).toContain("Zurückgenommen"); expect(zu[0]).toMatchObject({ id: "b1", am: "g2" });
  blatt.geaendertAm = "g9"; expect((await t[NACHWEIS_TUER.LN_SCAN]({ dinge: ["ln-scan:b1"], kasten: wahl[0][0] }, CH)).text).toContain("inzwischen geändert"); expect((await t[NACHWEIS_TUER.LN_SCAN]({ dinge: ["ln-scan:b1"], kasten: "x" }, CH)).getan).toEqual([]); expect((await t[NACHWEIS_TUER.LN_SCAN]({ dinge: ["ln-scan:b1"], kasten: wahl[0][0] }, { drole: "qm" })).getan).toEqual([]);
});
