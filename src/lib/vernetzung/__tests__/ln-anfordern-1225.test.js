// CONCEPT 1 N° 6 (25.12.2026) — « LN anfordern » geht allein los, mit allen Angaben ; und eine Folge ohne ihre Angaben hinterlässt keinen Auftrag.
//  Der echte Durchgang, die echte Geste und die echte Tür (state:lnanfragen, Glocke) ; nur Speicher, Plan und Server sind nachgestellt. Erfundene Personen.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import * as store from "../../storage.js";
import { emptyBlock } from "../../woche.js";
import { lnKey } from "../../../modules/ln/logic.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { lesungGefallenMerken } from "../../lesungGefallen.js";
import { autopilotLeserSetzen, autopilotStufenSetzen } from "../../autopilot/autopilot.js";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER, EREIGNIS_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, vernetzungLauf, wirkungSchalter, _bancLaufLeeren } from "../lauf.js";
import { gesteVon, gestenAlle, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { faelligeAusfuehren, rueckgaengigMachen } from "../ausfuehren.js";
import { HEBUNGEN, FUND_NEU_LESEN, _bancPlafondsLeeren } from "../plafonds1223.js";
import { ereignisMelden, folgenVon } from "../ereignis.js";
import { ANGABEN_SCHALTER, BRAUCHT, HEBT_AUF, fehlendeAngaben } from "../angaben1225.js";
import { LN_ANFORDERN_SCHALTER } from "../wirkung/lnFehlt1225.js";
import { DOMAENE } from "../wirkung/index.js";
import { klartext } from "../../../modules/zwillingRegler/vernetzung/auftragKlartext.js";
import { server } from "./_server1225.js";

const G = vi.hoisted(() => ({ gesendet: [], weg: [], woche: null, faellt: null }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: { code: "PGRST202", message: "weg" }, status: 404 }), auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../../modules/notifications/repository.js", () => ({ notificationsRepository: { sende: async (n) => { G.gesendet.push(n); return n; }, zurueckziehen: async (id) => { G.weg.push(id); return { entfernt: 1 }; }, zurueckziehenAlle: async (l) => { G.weg.push(...l); return { entfernt: l.length }; } } }));
vi.mock("../../../data/repositories/planung.js", async (o) => ({ ...(await o()), planungRepository: { listWeeks: async () => ["14.12-20.12.26", "21.12-27.12.26"] }, wochenLesen: async () => [G.woche] }));
vi.mock("../../dokument/listenLeser.js", async (o) => ({ ...(await o()), dokumenteListeAbfrage: () => ({ queryFn: async () => G.dokumente }) }));
vi.mock("../../lohnsaetze.js", async (o) => ({ ...(await o()), stammdatenLesen: async () => ({ mitarbeiter: [{ id: "m1", name: "Probe Eins" }, { id: "m2", name: "Probe Zwei" }] }) }));

const M = new Map(), TAG = "14.12-20.12.26", GESTE = "ln.ln.anfordern.lnAnfordern";
const person = (fn) => ({ perDay: Array.from({ length: 7 }, (_, d) => ({ abgerechnet: "", auto: "", gemeldet: d < 2 ? fn[0] : "", funktion: d < 2 ? fn[1] : "" })) });
const wocheMit = (...tage) => ({ tag: TAG, monday: new Date(2026, 11, 14), blocks: tage.map((l, i) => { const b = emptyBlock(); b.titles = Array(7).fill(`Probe ${i}`); for (const d of l) b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Kunde" };
  b.pers = [person(["Probe Eins", "150 Sakra"]), person(["Probe Zwei", "100 SIPO"])].map((p) => ({ perDay: p.perDay.map((x, d) => (l.includes(d) ? { ...x, gemeldet: p.perDay[0].gemeldet, funktion: p.perDay[0].funktion } : { ...x, gemeldet: "", funktion: "" })) })); return b; }) });
let karte = {};
const setzen = (...k) => { karte = Object.fromEntries([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("ln"), ...k].map((x) => [x, "an"])); };
const stufe = (n) => autopilotStufenSetzen({ ln: n, plan: 4 });
const passage = async (S) => { await wirkungLaden(); return vernetzungLauf(S); };
const nachweisDa = () => M.set("state:ln", { [lnKey(TAG, 0, 0)]: { st: "akzeptiert", fileId: "f1", fname: "ln.pdf" }, [lnKey(TAG, 0, 1)]: { st: "akzeptiert", fileId: "f1", fname: "ln.pdf" } });
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-17T09:00:00Z") }); G.gesendet = []; G.weg = []; G.woche = wocheMit([0, 1]); G.faellt = null; G.dokumente = []; M.clear(); M.set("state:ln", {});
  vi.spyOn(store, "sGet").mockImplementation(async (k, fb) => { if (G.faellt === k) { lesungGefallenMerken(); return fb; } return M.has(k) ? structuredClone(M.get(k)) : fb; }); vi.spyOn(store, "sSet").mockImplementation(async (k, v) => { M.set(k, structuredClone(v)); return true; });
  setzen(LN_ANFORDERN_SCHALTER); schalterLeserSetzen(() => karte); const f = (k) => karte[k] === "an"; vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f);
  autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", "autopilot:ln_1214", "autopilot:plan_1214"].includes(k)); stufe(4); setVerlaufAkteur({ name: "Probe Büro", drole: "lnb" }); _bancLaufLeeren(); _bancGestenLeeren(); _bancPlafondsLeeren();
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); schalterLeserSetzen(null); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); setVerlaufAkteur(null); _bancLaufLeeren(); _bancGestenLeeren(); });

describe("Der Fund « Nachweis fehlt »", () => {
  it("Schlüssel aus : kein Auftrag, keine Nachricht", async () => { setzen(); const S = server(); await passage(S); expect(S.alle()).toEqual([]); });
  it("Stufe 4 : ein Auftrag mit allen Angaben, ohne Namen ; nach der Frist eine Anfrage und eine Glocke an die Sakra ; kein zweites Mal ; zurück", async () => {
    const S = server(); await passage(S); expect(S.alle()).toHaveLength(1); const a = S.alle()[0];
    expect(a).toMatchObject({ geste: GESTE, stufe: 4, status: "einspruch_frist", entwurf: { tag: TAG, bi: "0", titel: "Probe 0", von: "2026-12-14", bis: "2026-12-15", empfaenger: "m1" } }); expect(a.entwurf.key).toBeTruthy(); expect(JSON.stringify(a.entwurf)).not.toMatch(/Probe Eins|Probe Zwei/); expect(fehlendeAngaben(gesteVon(GESTE), a.entwurf)).toEqual([]);
    await faelligeAusfuehren({}, S); expect(G.gesendet).toEqual([]);   // während der Einspruchsfrist
    S.tick(); expect(await faelligeAusfuehren({}, S)).toMatchObject({ ausgefuehrt: 1, fehler: 0 });
    expect(M.get("state:lnanfragen")).toHaveLength(1); expect(M.get("state:lnanfragen")[0]).toMatchObject({ status: "offen", mahnungen: 0, titel: "Probe 0", empfaenger: [{ id: "m1" }] });
    expect(G.gesendet.filter((g) => g.typ === "ln_angefordert").map((g) => g.an)).toEqual(["ma:m1"]);
    await passage(S); S.tick(); await faelligeAusfuehren({}, S); expect(S.alle()).toHaveLength(1); expect(G.gesendet.filter((g) => g.typ === "ln_angefordert")).toHaveLength(1);
    expect(await rueckgaengigMachen(S.alle()[0], {}, S)).toMatchObject({ lief: true }); expect(M.get("state:lnanfragen")).toEqual([]);
    await passage(S); expect(S.alle()).toHaveLength(1);   // zurückgenommen heißt : nicht noch einmal
  });
  it("die Zeile nennt Baustelle, Zeitraum und Person, keine technischen Felder", () => {
    const e = { key: "k", tag: TAG, bi: "1", titel: "Probe Nord", anr: "A-1", von: "2026-12-14", bis: "2026-12-18", empfaenger: "m1, m2" }, personen = new Map([["m1", { name: "Probe Eins" }], ["m2", { name: "Probe Zwei" }]]);
    expect(klartext(e, { personen })).toBe("Probe Nord, 14.12.2026 bis 18.12.2026 · an Probe Eins, Probe Zwei"); expect(klartext({ ...e, bis: e.von, empfaenger: "m1" }, { personen: null })).toBe("Probe Nord, 14.12.2026 · an 1 Person, Namen nicht gelesen"); expect(klartext({ ...e, empfaenger: "a, b, c, d" }, { personen })).toContain("an 4 Personen");
  });
  it("Stufe 3 : eine Frage ; Stufe 2 : ein Vorschlag ; Stufe 1 : nichts entsteht", async () => {
    for (const [n, s] of [[3, ["wartet_ja"]], [2, ["vorschlag"]], [1, []]]) { stufe(n); const S = server(); await passage(S); S.tick(); await faelligeAusfuehren({}, S); expect([n, S.alle().map((x) => x.status)]).toEqual([n, s]); } expect(G.gesendet).toEqual([]);
  });
  it("kein Fund : Nachweis da ; schon gefragt (offen oder erledigt) ; letzte Schicht noch nicht vorbei ; länger als sieben Tage her", async () => {
    const leer = async () => { const S = server(); await passage(S); return S.alle().length === 0; };
    nachweisDa(); expect(await leer()).toBe(true); M.set("state:ln", {});
    const S = server(); await passage(S); const { key } = S.alle()[0].entwurf; for (const status of ["offen", "erledigt"]) { M.set("state:lnanfragen", [{ id: "q", key, status }]); expect(await leer(), status).toBe(true); } M.delete("state:lnanfragen");
    G.woche = wocheMit([0, 3]); expect(await leer()).toBe(true);   // Donnerstag 07-15 Uhr, es ist 10 Uhr
    G.woche = wocheMit([0, 1]); vi.setSystemTime(new Date("2026-12-22T09:00:00Z")); expect(await leer()).toBe(false); vi.setSystemTime(new Date("2026-12-23T09:00:00Z")); expect(await leer()).toBe(true);
  });
  it("zurückgegeben (ganz oder an einem Tag), oder die Ablage nicht gelesen : niemand wird von selbst gefragt, eine Person entscheidet", async () => {
    const leer = async () => { const S = server(); await passage(S); return S.alle().length === 0; }, weg = { st: "abgelehnt", motiv: "Unterschrift fehlt", fileId: "f1", fname: "ln.pdf" };
    M.set("state:ln", { [lnKey(TAG, 0, 0)]: weg }); expect(await leer()).toBe(true); M.set("state:ln", { [lnKey(TAG, 0, 0)]: weg, [lnKey(TAG, 0, 1)]: weg }); expect(await leer()).toBe(true);
    M.set("state:ln", {}); G.dokumente = null; expect(await leer()).toBe(true); G.dokumente = []; expect(await leer()).toBe(false);
  });
  it("in der Frist kam der Nachweis, oder jemand hat selbst gefragt : nichts geht hinaus, der Server wird gefragt, den Auftrag zu schließen", async () => {
    for (const tu of [nachweisDa, (S) => M.set("state:lnanfragen", [{ id: "q", key: S.alle()[0].entwurf.key, status: "offen", mahnungen: 0, empfaenger: [{ id: "m1" }] }])]) {
      M.set("state:ln", {}); M.delete("state:lnanfragen"); _bancPlafondsLeeren(); const S = server(); await passage(S); S.tick(); tu(S); expect(await faelligeAusfuehren({}, S)).toMatchObject({ ausgefuehrt: 0 }); expect(G.gesendet).toEqual([]); expect(S.hebungHalt.mock.calls.map(([x]) => x.p_grund)).toEqual(["fakt_weg"]); }
  });
  it("eine gefallene Lesung fragt niemanden : beim Suchen nicht, vor dem Schreiben nicht", async () => {
    for (const k of ["state:ln", "state:lnanfragen"]) {
      G.faellt = k; let S = server(); await passage(S); expect(S.alle(), k).toEqual([]);
      G.faellt = null; S = server(); await passage(S); S.tick(); G.faellt = k; _bancPlafondsLeeren(); expect(await faelligeAusfuehren({}, S)).toMatchObject({ ausgefuehrt: 0 }); expect(S.alle()[0].status).toBe("faellig"); expect(S.hebungHalt).not.toHaveBeenCalled(); expect(G.gesendet).toEqual([]); G.faellt = null; _bancPlafondsLeeren(); }
  });
  it("ohne das Recht « LN anfordern » : der Auftrag wartet auf eine Person, die es hat", async () => { const S = server(); await passage(S); S.tick(); setVerlaufAkteur({ name: "Probe Kraft", drole: "kraftstoff" }); await faelligeAusfuehren({}, S); expect(S.alle()[0].status).toBe("faellig"); expect(G.gesendet).toEqual([]); setVerlaufAkteur({ name: "Probe Büro", drole: "lnb" }); _bancPlafondsLeeren(); await faelligeAusfuehren({}, S); expect(S.alle()[0].status).toBe("ausgefuehrt"); });
  it("die sieben gehobenen Schritte bleiben sieben", () => { expect(Object.keys(HEBUNGEN)).toHaveLength(7); expect(Object.keys(HEBUNGEN)).not.toContain(GESTE); expect(FUND_NEU_LESEN[GESTE].schalter).toBe(LN_ANFORDERN_SCHALTER); });
});

describe("Eine Folge ohne ihre Angaben", () => {
  const melden = (S, objekt) => ereignisMelden({ art: "ablauf_ende", ref: "r1", ablauf: "D2.ln.pruefung", objekt }, S, async () => ({})), KL = "D2.ln.klaerung";
  it("Schlüssel aus : wie gestern, ein leerer Auftrag ; an : kein Auftrag, und die Antwort nennt, was fehlt ; alles da : sie geht los", async () => {
    setzen(EREIGNIS_SCHALTER); await wirkungLaden(); let S = server(); await melden(S, { ref: "x" }); expect(S.alle().filter((x) => x.ablauf === KL)).toHaveLength(1);
    setzen(EREIGNIS_SCHALTER, ANGABEN_SCHALTER); S = server(); const r = await melden(S, { ref: "x" }); expect(S.alle().filter((x) => x.ablauf === KL)).toEqual([]); expect(r.folgen.find((f) => f.folge === KL)).toEqual({ folge: KL, tun: "ohne_angaben", stufe: null, fehlt: ["frage"] });
    S = server(); await melden(S, { ref: "x", frage: "Welche Uhrzeit?" }); expect(S.alle().filter((x) => x.ablauf === KL)).toHaveLength(1);
  });
  it("eine Folge, die das eben Entschiedene zurücknimmt, fragt niemanden mehr", async () => {
    const T = "D4.antraege.tauschEntscheiden", K = "D4.antraege.antragKorrigieren", los = async (S) => (await ereignisMelden({ art: "ablauf_ende", ref: "t1", ablauf: T, objekt: { id: "t1" } }, S, async () => ({}))).folgen.find((f) => f.folge === K);
    autopilotLeserSetzen(() => true); setzen(wirkungSchalter("plan"), EREIGNIS_SCHALTER); await wirkungLaden(); let S = server(); expect((await los(S)).tun).toBe("fragen"); expect(S.alle().filter((x) => x.ablauf === K)).toHaveLength(1);
    setzen(wirkungSchalter("plan"), EREIGNIS_SCHALTER, ANGABEN_SCHALTER); S = server(); expect((await los(S)).tun).toBe("hebt_auf"); expect(S.alle().filter((x) => x.ablauf === K)).toEqual([]);
  });
  it("jede Geste der Liste gibt es, mit einer Tür, und ohne Angaben fehlt ihr etwas", () => {
    wirkungKarteSetzen(() => true); for (const d of Object.values(DOMAENE)) d.registrieren(); const da = new Map(gestenAlle().map((g) => [g.id, g]));
    for (const [id, [, wer]] of Object.entries(BRAUCHT)) { expect(da.has(id), id).toBe(true); expect(gesteDeckel(da.get(id)), id).toBeGreaterThanOrEqual(3); expect(wer, id).toBeTruthy(); expect(fehlendeAngaben(da.get(id), { id: "n", ref: "n" }).length, id).toBeGreaterThan(0); }
    for (const [a, id] of HEBT_AUF) { const g = da.get(id); expect(g, id).toBeTruthy(); expect(folgenVon(a).map((f) => f.nach), a).toContain(g.ablauf); }
    expect(fehlendeAngaben(da.get("dok.archivieren"), { id: "alt", neu: "neu" })).toEqual([]); expect(da.get("dok.archivieren").entwurf({ id: "alt", neu: "neu" })).toEqual({ id: "alt", nachfolger: "neu" });
    expect(fehlendeAngaben({ id: "andere", entwurf: () => ({}) }, {})).toEqual([]);
  });
});
