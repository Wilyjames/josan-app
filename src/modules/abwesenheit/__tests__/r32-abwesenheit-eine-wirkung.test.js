// ============================================================
//  27.10.2026 · RELEASE 3.2 — ABWESENHEIT & URLAUB : UNE ABSENCE, UNE SUITE.
//
//  Ordre du propriétaire : « prüfen et corrige également les absences, les
//  Urlaub et leur impact sur le Wochenplan et le Lohn, et partout ailleurs ».
//  Matrice porte × suite : docs/R32-ABWESENHEIT.md. Ce banc joue chaque
//  porte contre le compte, le Nachweis, le plan et le message — et les quatre
//  scénarios de la commande (Antrag → genehmigt → Plan → Lohn → storniert ;
//  Krank im Urlaub ; Monatsgrenze ; geschlossener Monat).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { buildAbsences, isAbsent } from "../../../lib/woche.js";
import { zeitbefundRepository } from "../../zeitbefund/repository.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { belegteTageAusFakten, urlaubGenommenEffektiv } from "../../verwaltung/logic.js";
import { kategorienAusDaten } from "../../lohn/nachweis.js";
import { _abwesenheitTorRoh } from "../repository.js";
import { abwesenheitWirkung, abwesenheitUebergang, maNachricht, nachrichtEinfuegen,
  feiertageZeitraum, feiertageFuerKonto } from "../wirkung.js";
import { krankMitAU, urlaubUnbezahlt } from "../logic.js";
import { vi as viHorloge, beforeAll as avantTout, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées de 2026 ;
//  sans horloge tenue il rougit dès le 01.01.2027 (rejeu daté). Même assertions, à date fixe.
avantTout(() => { viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] }); });
apresTout(() => { viHorloge.useRealTimers(); });

const MA = { id: "MA-R32", name: "Muster, Max", sprache: "de" };
const data = { stammdaten: { mitarbeiter: [MA], zuschlaege: { feiertage: [] } }, weeks: [] };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
});

const konto = async () => ((await verwaltungRepository.uebersicht()).urlaubKonto || {})[MA.id] || {};
const postfach = () => { let l = []; const set = (f) => { l = typeof f === "function" ? f(l) : f; }; return { set, liste: () => l }; };
const urlaub = (extra = {}) => ({ id: "U-1", typ: "urlaub", name: MA.name, maId: MA.id,
  status: "genehmigt", von: "2026-11-02", bis: "2026-11-04", ...extra });

describe("R3.2 ① die Zeiterfassung löst dieselbe Wirkung aus wie das Antrag-Formular", () => {
  it("Urlaub über die Zeiterfassung: Konto −3, Nachricht an den Mitarbeiter, Plan sieht ihn abwesend", async () => {
    const pf = postfach();
    const e = await zeitbefundRepository.abwesenheitEintragen({ person: { name: MA.name }, maId: MA.id,
      von: "2026-11-02", bis: "2026-11-04", art: "urlaub", akteur: "Büro", kanal: "lohn" });
    const w = await abwesenheitWirkung({ vorher: null, nachher: e, data, akteur: "Büro",
      setMsgs: pf.set, herkunft: "zeiterfassung" });
    expect(w.uebergang).toBe("an");
    expect((await konto()).genommen).toBe(3);
    expect(pf.liste()).toHaveLength(1);
    expect(pf.liste()[0].text).toMatch(/vom Büro erfasst/);
    const abs = buildAbsences(await sGet("state:antraege", []));
    expect(isAbsent(abs, MA.name, new Date("2026-11-03T12:00:00"))).toBeTruthy();
  });

  it("zweiter Weg / zweiter Klick: keine Doppelwirkung (Konto, Nachricht)", async () => {
    const pf = postfach();
    const a = urlaub();
    await abwesenheitWirkung({ vorher: null, nachher: a, data, setMsgs: pf.set, herkunft: "zeiterfassung" });
    await abwesenheitWirkung({ vorher: null, nachher: a, data, setMsgs: pf.set, herkunft: "zeiterfassung" });
    expect((await konto()).genommen).toBe(3);
    expect(pf.liste()).toHaveLength(1);
  });

  it("die Rücknahme in der Zeiterfassung bucht die Tage zurück (vorher: verloren)", async () => {
    const e = await zeitbefundRepository.abwesenheitEintragen({ person: { name: MA.name }, maId: MA.id,
      von: "2026-11-02", bis: "2026-11-04", art: "urlaub", akteur: "Büro", kanal: "lohn" });
    await abwesenheitWirkung({ vorher: null, nachher: e, data });
    expect((await konto()).genommen).toBe(3);
    const weg = await zeitbefundRepository.abwesenheitZuruecknehmen({ antragId: e.id, akteur: "Büro",
      rolle: "verwaltung", grund: "falsch erfasst" });
    const pf = postfach();
    const w = await abwesenheitWirkung({ vorher: weg, nachher: null, data, setMsgs: pf.set,
      herkunft: "zeiterfassung", grund: "falsch erfasst" });
    expect(w.storno.tage).toBe(3);
    expect((await konto()).genommen).toBe(0);
    expect(pf.liste()[0].text).toMatch(/storniert — Grund steht im Antrag/);
  });
});

describe("R3.2 ② Szenario: Urlaub beantragt → genehmigt → Plan → Lohn → storniert", () => {
  it("jede Station sieht dasselbe, und der Storno macht alles rückgängig", async () => {
    const eingereicht = urlaub({ status: "eingereicht" });
    const genehmigt = { ...eingereicht, status: "genehmigt" };
    // beantragt: nichts wirkt
    expect(abwesenheitUebergang(null, eingereicht)).toBe(null);
    expect(kategorienAusDaten({ monat: "2026-11", ma: MA, antraege: [eingereicht] })).toEqual([]);
    // genehmigt
    await abwesenheitWirkung({ vorher: eingereicht, nachher: genehmigt, data });
    expect((await konto()).genommen).toBe(3);
    expect(isAbsent(buildAbsences([genehmigt]), MA.name, new Date("2026-11-02T12:00:00"))).toBeTruthy();
    const lohn = kategorienAusDaten({ monat: "2026-11", ma: MA, antraege: [genehmigt] });
    expect(lohn.map((x) => x.kuerzel)).toEqual(["Urlaub", "Urlaub", "Urlaub"]);
    // storniert
    const storniert = { ...genehmigt, status: "storniert" };
    const w = await abwesenheitWirkung({ vorher: genehmigt, nachher: storniert, data, grund: "Kunde verschoben" });
    expect(w.storno.satz).toBe("Antrag storniert — Tage zurückgebucht: 3");
    expect((await konto()).genommen).toBe(0);
    expect(isAbsent(buildAbsences([storniert]), MA.name, new Date("2026-11-02T12:00:00"))).toBeFalsy();
    expect(kategorienAusDaten({ monat: "2026-11", ma: MA, antraege: [storniert] })).toEqual([]);
  });

  it("die Tür der Entscheidung: ein zweiter Klick auf denselben Status ist keine zweite Entscheidung", async () => {
    await sSet("state:antraege", [urlaub()]);
    const r = await _abwesenheitTorRoh.entscheiden({ id: "U-1", status: "genehmigt", schreibe: () => true });
    expect(r.unveraendert).toBe(true);
  });

  it("der Mitarbeiter liest jede Entscheidung einmal — eine neue Entscheidung wieder", () => {
    const a = urlaub();
    const m1 = maNachricht(a, "genehmigt", { sd: data.stammdaten, schluessel: "genehmigt:T1" });
    const m2 = maNachricht(a, "genehmigt", { sd: data.stammdaten, schluessel: "genehmigt:T2" });
    let l = nachrichtEinfuegen([], m1);
    l = nachrichtEinfuegen(l, m1);
    expect(l).toHaveLength(1);
    expect(nachrichtEinfuegen(l, m2)).toHaveLength(2);
  });
});

describe("R3.2 ③ Krank im Urlaub — der Tag geht MIT AU aufs Konto zurück", () => {
  const u = urlaub();
  const krank = { id: "K-1", typ: "krank", name: MA.name, status: "genehmigt", von: "2026-11-03", bis: "2026-11-03" };

  it("ohne AU: Konto und Nachweis zählen den Tag weiter als Urlaub", async () => {
    await abwesenheitWirkung({ vorher: null, nachher: u, data });
    const belegt = belegteTageAusFakten({ ma: MA, antraege: [u, krank] });
    expect(urlaubGenommenEffektiv(await konto(), belegt).effektiv).toBe(3);
    const lohn = kategorienAusDaten({ monat: "2026-11", ma: MA, antraege: [u, krank] });
    expect(lohn.find((x) => x.datum === "2026-11-03").kuerzel).toBe("Urlaub");
    expect(krankMitAU(krank)).toBe(false);
  });

  it("mit AU: Konto gibt den Tag zurück, der Nachweis zahlt ihn einmal — als Krank", async () => {
    await abwesenheitWirkung({ vorher: null, nachher: u, data });
    const mitAu = { ...krank, fileId: "AU-1" };
    const belegt = belegteTageAusFakten({ ma: MA, antraege: [u, mitAu] });
    expect(urlaubGenommenEffektiv(await konto(), belegt).effektiv).toBe(2);
    const lohn = kategorienAusDaten({ monat: "2026-11", ma: MA, antraege: [u, mitAu] });
    expect(lohn.filter((x) => x.datum === "2026-11-03").map((x) => x.kuerzel)).toEqual(["Krank"]);
    const w = await abwesenheitWirkung({ vorher: null, nachher: mitAu, data, antraege: [u, mitAu] });
    expect(w.krank).toEqual({ tage: 1, au: true });
  });
});

describe("R3.2 ④ Abwesenheit über die Monatsgrenze", () => {
  it("Konto zählt alle Werktage, jeder Lohnmonat nur seine", async () => {
    const a = urlaub({ von: "2026-10-29", bis: "2026-11-03" });
    await abwesenheitWirkung({ vorher: null, nachher: a, data });
    expect((await konto()).genommen).toBe(4);
    expect(kategorienAusDaten({ monat: "2026-10", ma: MA, antraege: [a] })).toHaveLength(2);
    expect(kategorienAusDaten({ monat: "2026-11", ma: MA, antraege: [a] })).toHaveLength(2);
  });
});

describe("R3.2 ⑤ geschlossener Monat — Korrektur nur mit Grund", () => {
  beforeEach(async () => { await sSet("state:monatsabschluss", { "2026-11": { monat: "2026-11", status: "geschlossen" } }); });

  it("der Storno des Kontos wird ohne Korrektur verweigert, mit Grund und Rolle zugelassen", async () => {
    await verwaltungRepository.urlaubVerbuchen({ maId: MA.id, antragId: "U-1", von: "2026-11-02", bis: "2026-11-04", akteur: "Büro" });
    await expect(verwaltungRepository.urlaubStornieren({ maId: MA.id, antragId: "U-1", akteur: "Büro", grund: "x" }))
      .rejects.toThrow(/abgeschlossen/);
    await expect(verwaltungRepository.urlaubStornieren({ maId: MA.id, antragId: "U-1", akteur: "Büro", grund: "x",
      korrektur: { rolle: "verwaltung", grund: "nachträglich" } })).rejects.toThrow(/Profil/);
    const r = await verwaltungRepository.urlaubStornieren({ maId: MA.id, antragId: "U-1", akteur: "GF", grund: "x",
      korrektur: { rolle: "chefin", grund: "AU nachgereicht, Urlaub hinfällig" } });
    expect(r.tage).toBe(3);
  });

  it("die Zeiterfassung legt im geschlossenen Monat nichts ohne Grund ab", async () => {
    await expect(zeitbefundRepository.abwesenheitEintragen({ person: { name: MA.name }, von: "2026-11-02",
      bis: "2026-11-02", art: "krank", akteur: "Büro", rolle: "chefin", kanal: "lohn" })).rejects.toThrow(/Grund/);
    expect(await sGet("state:antraege", [])).toEqual([]);
  });
});

describe("R3.2 ⑥ Feiertag und Wochenende zählen nicht als Urlaubstag; Unbezahlt frei wird nicht bezahlt", () => {
  it("24.–28.12.2026: Do, (Fr = 1., Sa = 2. Weihnachtstag), So, Mo → 2 Urlaubstage", async () => {
    const a = urlaub({ von: "2026-12-24", bis: "2026-12-28" });
    expect(feiertageZeitraum(data.stammdaten, a.von, a.bis)).toEqual(["2026-12-25", "2026-12-26"]);
    await abwesenheitWirkung({ vorher: null, nachher: a, data });
    expect((await konto()).genommen).toBe(2);
  });

  it("alte Buchung mit Feiertag: die Anzeige gibt den Feiertag zurück", async () => {
    await verwaltungRepository.urlaubVerbuchen({ maId: MA.id, antragId: "ALT", von: "2026-12-24", bis: "2026-12-28", akteur: "Büro" });
    const k = await konto();
    expect(k.genommen).toBe(3);
    const belegt = belegteTageAusFakten({ ma: MA, antraege: [], feiertage: feiertageFuerKonto(data.stammdaten, k) });
    expect(urlaubGenommenEffektiv(k, belegt).effektiv).toBe(2);
  });

  it("Unbezahlt frei: Plan abwesend, Konto unberührt, Nachweis ohne bezahlten Tag", async () => {
    const a = urlaub({ art: "Unbezahlt frei" });
    expect(urlaubUnbezahlt(a)).toBe(true);
    await abwesenheitWirkung({ vorher: null, nachher: a, data });
    expect(+((await konto()).genommen || 0)).toBe(0);
    expect(isAbsent(buildAbsences([a]), MA.name, new Date("2026-11-02T12:00:00"))).toBe("Unbezahlt frei");
    expect(kategorienAusDaten({ monat: "2026-11", ma: MA, antraege: [a] })).toEqual([]);
  });
});

describe("R3.2 ⑦ Entscheide des Koordinators (F8, F9, F11, F12)", () => {
  it("F8 · archivierte Abwesenheit (Austritt, deletedAt) zählt nirgends mehr", () => {
    const a = urlaub({ deletedAt: "2026-11-10T08:00:00Z" });
    expect(isAbsent(buildAbsences([a]), MA.name, new Date("2026-11-02T12:00:00"))).toBeFalsy();
    expect(kategorienAusDaten({ monat: "2026-11", ma: MA, antraege: [a] })).toEqual([]);
    expect(belegteTageAusFakten({ ma: MA, antraege: [a] })).toEqual({});
  });

  it("F9 · Durchführung „Krank gemeldet“ legt eine Krankmeldung „zu klären“ an — einmal, ohne Lohnwirkung", async () => {
    const { durchfuehrungRepository } = await import("../../durchfuehrung/repository.js");
    const args = { tag: "2026-11-02", name: MA.name, maId: MA.id, schichtKey: "0-0-0", status: "nicht_durchgefuehrt",
      grundId: "krank", notiz: "", akteur: "Einsatzleitung", rolle: "einsatzleiter", schichtDatum: "2026-11-03" };
    await durchfuehrungRepository.setzen(args);
    await durchfuehrungRepository.setzen({ ...args, schichtKey: "0-0-1" });
    const liste = (await sGet("state:antraege", [])).filter((x) => x.quelle === "durchfuehrung");
    expect(liste).toHaveLength(1);
    expect(liste[0]).toMatchObject({ typ: "krank", status: "eingereicht", von: "2026-11-03", bis: "2026-11-03" });
    expect(kategorienAusDaten({ monat: "2026-11", ma: MA, antraege: liste })).toEqual([]);
  });

  it("F11 · F12 · Cockpit zählt die Rückfrage, die AU-Freigabe behält fileId", async () => {
    const fs = await import("node:fs");
    const app = fs.readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain("const openA=antraege.filter(a=>abwesenheitUnentschieden(a.status)");
    expect(app).not.toContain("weg.has(a.id)?{...a,fileId:null,freigegeben:true}");
    expect(app).not.toContain("setAntraege(antraege.map(a=>a.fileId?{...a,fileId:null,freigegeben:true}:a))");
  });
});
