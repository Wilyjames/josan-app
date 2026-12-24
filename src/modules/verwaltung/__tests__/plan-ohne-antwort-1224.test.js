// COORD4, 24.12.2026 : « pas de réponse » n'est pas un conflit (Wochenplan : 58 au lieu de 8 chez sept profils). La porte reste fermée.
import { afterEach, beforeEach, expect, test, vi } from "vitest";
const an = vi.hoisted(() => ({ haupt: true }));
vi.mock("../plansperreHaupt1223.js", async (o) => ({ ...(await o()), plansperreHauptAn: () => an.haupt, ohneHauptsperre: (r) => r }));
import { medizinProfilSetzen, medizinRpcSetzen, medizinZuruecksetzen, medizinAbwarten, nachweiseOffenText, nurGeurteilt } from "../medizinUrteil.js";
import { befund, darfEingeplantWerden, planungsKontext, qualitaetsZeilen, wochenBefund } from "../../einsatzsteuerung/logic.js";
import { zuTun } from "../../../lib/planung/wochenVorschlag.js";
import { medizinSicht } from "../medizinSicht.js";
import { stufeVon } from "../plansperreFunktion.js";
import { angefragteSperren } from "../angefragteSperren.js";
import { nichtPlanbar } from "../logic.js";
import { PERSONEN } from "../../../lib/assistent/wissen/fragen/leser/personen.js";

const TAG = new Date(), MO = new Date(TAG.getFullYear(), TAG.getMonth(), TAG.getDate() - ((TAG.getDay() + 6) % 7)), KW = { tag: "KW", monday: `${MO.getFullYear()}-${String(MO.getMonth() + 1).padStart(2, "0")}-${String(MO.getDate()).padStart(2, "0")}` };
const SD = { mitarbeiter: [{ id: "a", name: "Anna Muster", aktiv: true }, { id: "b", name: "Bert Probe", aktiv: true }] };
const med = { id: "t1", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true }, schein = { id: "t2", name: "SiPo-Schein", kategorie: "pruefung", voraussetzungFuerFunktionen: ["425"] };
const ALT = { id: "d1", mitarbeiterId: "b", typId: "t2", ablaufAm: "2020-01-01", pruefung: { status: "geprueft" } };
const zelle = (name) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d === 0 ? { gemeldet: name, funktion: "425 SiPo" } : {})) });
const WOCHE = { ...KW, blocks: [{ titles: ["Musterstadt"], days: Array.from({ length: 7 }, (_, d) => (d === 0 ? { uhrzeit: "07:00-15:00" } : {})), pers: [zelle("Anna Muster"), zelle("Bert Probe")] }] };
const kontext = (docs = []) => planungsKontext({ stammdaten: SD, maDokumente: docs, dokumentTypen: [med, schein], maFunktionen: {}, antraege: [], schulungen: [], verfuegbarkeit: {}, qualis: [], arbzg: {}, unterkuenfte: [] });
const dok = (wb) => qualitaetsZeilen(wb).filter((z) => z.code === "dokument"), tuerP = (l) => l.punkte.filter((p) => p.art === "tuer");
beforeEach(() => { medizinZuruecksetzen(); medizinRpcSetzen(async () => { const e = new Error("nein"); e.code = "42501"; throw e; }); });
afterEach(() => { medizinZuruecksetzen(); });

test("ohne Antwort: kein Konflikt in Planungsqualität und « Zu tun », ein Satz; die Tür bleibt zu", async () => {
  medizinProfilSetzen("material"); const k = kontext(); wochenBefund(k, WOCHE); await medizinAbwarten();
  expect(dok(wochenBefund(k, WOCHE))).toEqual([]);
  const l = zuTun({ week: WOCHE, stammdaten: SD, tuerKontext: k }); expect(tuerP(l)).toEqual([]); expect(l.ungeprueft).toBe(2);
  expect(nachweiseOffenText()).toBe("Pflichtnachweise: nur für Einsatzleitung und Verwaltung");
  const u = darfEingeplantWerden(SD.mitarbeiter[0], { datum: MO, funktion: "425 SiPo" }, k); expect(u.erlaubt).toBe(false); expect(u.gruende[0]).toMatchObject({ code: "dokument", nichtMoeglich: true });
  expect(befund(k, { datum: MO, tag: 0, posten: [{ ma: SD.mitarbeiter[0], funktion: "425 SiPo" }] })).toMatchObject({ a: [], erlaubt: false, ungeprueft: 1 });
});
test("was wirklich abgelaufen ist, zählt weiter, einmal und ohne das Ungelesene im Text", async () => {
  medizinProfilSetzen("material"); const k = kontext([ALT]); wochenBefund(k, WOCHE); await medizinAbwarten();
  expect(dok(wochenBefund(k, WOCHE)).map((z) => [z.text, z.anzahl])).toEqual([["SiPo-Schein", 1]]);
  const p = tuerP(zuTun({ week: WOCHE, stammdaten: SD, tuerKontext: k })); expect(p.map((x) => x.name)).toEqual(["Bert Probe"]); expect(p[0].grund).not.toMatch(/Pflichtnachweis|nicht möglich/);
});
test("mit Antwort « fehlt » ist es ein Konflikt, wie bisher", async () => {
  medizinRpcSetzen(async (f) => f.map(() => ({ planbar: false, gruende: [{ motiv: "fehlt", funktionen: [] }] })));
  medizinProfilSetzen("einsatzleiter"); const k = kontext(); wochenBefund(k, WOCHE); expect(nachweiseOffenText()).toBe("Pflichtnachweise: werden geprüft"); await medizinAbwarten();
  expect(dok(wochenBefund(k, WOCHE)).map((z) => z.text)).toEqual(["Pflichtnachweis"]); const l = zuTun({ week: WOCHE, stammdaten: SD, tuerKontext: k }); expect(tuerP(l)).toHaveLength(2); expect(l.ungeprueft).toBeUndefined();
});
test("die anderen Leser: Radar, « gesperrt für », Frage an Wily", async () => {
  medizinProfilSetzen("material"); const lies = (d) => nichtPlanbar(SD.mitarbeiter, d, [med, schein], { a: ["425"], b: ["425"] }, new Date(), SD); lies([]); await medizinAbwarten();
  expect(nurGeurteilt(lies([]))).toEqual({ liste: [], offen: 2 }); const g = nurGeurteilt(lies([ALT])); expect(g.liste.map((x) => [x.name, x.alleFunktionen, x.gesperrteFunktionen])).toEqual([["Bert Probe", false, ["425"]]]);
  expect(angefragteSperren([], [med], new Date(), null, ["425"], "a").funktionen).toEqual([]);
  const x = (person) => ({ q: { verwaltung: { maDokumente: [], dokumentTypen: [med], maFunktionen: { a: ["425"], b: ["425"] } } }, sd: SD, leute: SD.mitarbeiter, jetzt: new Date(), f: { person } });
  expect(JSON.stringify(PERSONEN["pers-f2"].leser(x()))).toMatch(/kann ich nicht sagen.*nur für Einsatzleitung und Verwaltung/); expect(JSON.stringify(PERSONEN["pers-f3"].leser(x("Anna Muster")))).not.toMatch(/ist planbar|fehlt noch/);
});
test("Plansperre je Funktion: der verdeckte Name ändert die Zahl nicht", () => {
  const typen = [med, { ...med, id: "t3", name: "Psychologische Untersuchung" }, { ...med, id: "t4", name: "G25-Untersuchung" }], zahl = (l, c) => l.map((t) => stufeVon(t, c)), sicht = medizinSicht({ dokumentTypen: typen, maDokumente: [] }, "qm").dokumentTypen;
  expect(sicht.map((t) => t.name)).toEqual(["Pflichtuntersuchung", "Pflichtuntersuchung", "Pflichtuntersuchung"]); for (const c of ["200", "250", "300", "425", "100"]) expect(zahl(sicht, c)).toEqual(zahl(typen, c));
  expect(zahl(sicht, "200").filter((s) => s === "ausgenommen")).toHaveLength(2);
});
