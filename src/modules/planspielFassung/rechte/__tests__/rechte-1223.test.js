// PLANSPIEL-FASSUNG · RECHTE — les quatre droits, leur relecture au geste, leur changement en direct, les réglages « tief ». Tables inventées.
import { describe, it, expect, afterEach, vi } from "vitest";
import { setRechteZeilen, setRechteKatalog } from "../../../../lib/rechteSpeicher.js";
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";
import * as REGLER from "../../../planspiel1215/host/plan1222/regler/index.js";
import { probeQuellen } from "../../../planspiel1215/host/plan1222/regler/_probe.js";
import { planspielRechte, rechtJetzt, istTief, EINFACH, aufAenderung, markeFolgen, rechteAnschliessen, ENTZOGEN, UNGELESEN, NUR_ADMIN, NUR_ANSEHEN } from "../planspielRechte.js";
import { mitRecht, vorbereiten } from "../../regeln/vorbereiten.js";
import { standNachricht } from "../../antwort/vertrag.js";

const R = (lesen, simulieren, einstellen, tief) => ({ lesen, simulieren, einstellen, tief }), Z = (...l) => l.map(([rolle, w]) => ({ rolle, permission: `planspiel.${w}` }));
const ALLE = ["planspiel.lesen", "planspiel.simulieren", "planspiel.einstellen", "planspiel.tief"], tisch = (...l) => { setRechteKatalog(ALLE); setRechteZeilen([{ rolle: "administrator", permission: "sonder.vollzugriff" }, ...Z(...l)]); };
const warten = () => new Promise((r) => setTimeout(r, 0));
afterEach(() => { setRechteKatalog(null); setRechteZeilen([]); });

describe("Vier Rechte", () => {
  it("der Server kennt sie noch nicht: die Tabelle des Auftrags", () => {
    expect(planspielRechte("master")).toEqual(R(true, true, true, true)); for (const p of ["chefin", "einsatzleiter"]) expect(planspielRechte(p)).toEqual(R(true, true, true, false));
    for (const p of ["teamleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"]) expect(planspielRechte(p), p).toEqual(R(true, false, false, false));
    for (const p of ["mitarbeiter", "sakra", null, "", "x"]) expect(planspielRechte(p), String(p)).toEqual(R(false, false, false, false));
  });
  it("der Server kennt sie: nur seine Tabelle gilt ; tief bekommt niemand außer dem Administrator", () => {
    tisch(["verwaltung", "lesen"], ["verwaltung", "einstellen"], ["verwaltung", "tief"], ["geschaeftsfuehrung", "lesen"], ["administrator", "lesen"], ["administrator", "tief"], ["qualitaetsmanagement", "simulieren"], ["mitarbeiter", "lesen"], ["mitarbeiter", "simulieren"]);
    expect(planspielRechte("verwaltung")).toEqual(R(true, false, true, false)); expect(planspielRechte("chefin")).toEqual(R(true, false, false, false)); expect(planspielRechte("master")).toEqual(R(true, false, false, true));
    expect(planspielRechte("qm"), "ohne lesen gilt nichts").toEqual(R(false, false, false, false)); expect(planspielRechte("mitarbeiter")).toEqual(R(false, false, false, false));
  });
  it("ein Fehler beim Prüfen öffnet nichts", () => { expect(planspielRechte("master", () => { throw new Error("x"); })).toEqual(R(false, false, false, false)); });
});

describe("Im Moment des Handgriffs", () => {
  it("neu gelesen, dann geprüft: gerade entzogen heißt nein", async () => {
    tisch(["einsatzleiter", "lesen"], ["einsatzleiter", "simulieren"]); const darf = (w) => planspielRechte("einsatzleiter")[w];
    expect(await rechtJetzt("simulieren", { lesen: async () => true, darf })).toBe("");
    expect(await rechtJetzt("simulieren", { lesen: async () => tisch(["einsatzleiter", "lesen"]), darf })).toBe(ENTZOGEN);
  });
  it("keine Antwort oder keine Tabelle: nichts geht hinaus", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await rechtJetzt("simulieren", { lesen: async () => { throw new Error("Netz"); }, darf: () => true })).toBe(UNGELESEN); expect(await rechtJetzt("simulieren", { lesen: async () => false, darf: () => true })).toBe(UNGELESEN);
  });
});

describe("Live", () => {
  it("eine Lesung, eine Nachricht, und nur, wenn sich etwas ändert", async () => {
    const da = []; const ab = aufAenderung((r) => da.push(r), () => "verwaltung");
    tisch(["verwaltung", "lesen"]); await warten(); expect(da).toEqual([]);
    tisch(["verwaltung", "lesen"], ["verwaltung", "simulieren"]); await warten(); expect(da).toEqual([R(true, true, false, false)]);
    ab(); tisch(["verwaltung", "lesen"]); await warten(); expect(da.length).toBe(1);
  });
  it("die Marke „die App hört zu“ folgt dem Recht", async () => {
    const m = new Map(); vi.stubGlobal("window", { sessionStorage: { setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) } }); akteurLeserSetzen(() => ({ drole: "verwaltung" }));
    try { const ab = markeFolgen("x", "simulieren"); expect(m.has("x")).toBe(false); tisch(["verwaltung", "lesen"], ["verwaltung", "simulieren"]); await warten(); expect(m.get("x")).toBe("1"); tisch(["verwaltung", "lesen"]); await warten(); expect(m.has("x")).toBe(false); ab(); }
    finally { akteurLeserSetzen(null); vi.unstubAllGlobals(); }
  });
  it("die Seite bekommt RECHTE.planspiel, wenn sie bereit ist, und bei jeder Änderung ; fremde Fenster nie", async () => {
    const post = [], seite = { postMessage: (m, u) => post.push([m, u]) }, h = []; const fenster = { location: { origin: "o" }, addEventListener: (_n, f) => h.push(f), removeEventListener: () => h.pop() };
    const ab = rechteAnschliessen({ rahmen: () => seite, profil: "verwaltung", fenster }), ruf = (e) => h[0]({ origin: "o", source: seite, data: { von: "josan-planspiel", art: "bereit" }, ...e });
    ruf({ source: {} }); ruf({ origin: "x" }); expect(post).toEqual([]);
    ruf(); expect(post).toEqual([[{ von: "josan-app", art: "rechte", planspiel: R(true, false, false, false) }, "o"]]);
    tisch(["verwaltung", "lesen"], ["verwaltung", "einstellen"]); await warten(); expect(post[1][0].planspiel).toEqual(R(true, false, true, false)); ab(); expect(h.length).toBe(0);
  });
});

describe("Einstellen: einfach oder tief", () => {
  it("jede Sorte des Katalogs ist eingeordnet ; Unbekanntes ist tief", () => {
    const q = probeQuellen(), k = REGLER.reglerKatalog({ quellen: q, profil: "master", stand: null }), art = {};
    for (const r of k.regler) (art[r.id.split(".")[0]] ||= new Set()).add(istTief(r.id));
    expect(Object.fromEntries(Object.entries(art).map(([a, s]) => [a, [...s]]))).toEqual(Object.fromEntries(Object.keys(art).map((a) => [a, [!EINFACH.includes(a)]])));
    for (const a of ["soll", "ablauf", "selbst", "netz", "autonomie", "schwelle", "schutz", ""]) expect(istTief(a + ".x"), a).toBe(true);
  });
  it("Soll und Stufe: nur der Administrator ; eine Frist auch die Einsatzleitung", async () => {
    const q = probeQuellen(), leser = Object.fromEntries(Object.keys(q).filter((n) => !["bekannt", "stufe5An", "bedingungSollAn"].includes(n)).map((n) => [n, async () => structuredClone(q[n])]));
    const M = { ...REGLER, reglerLesen: (o) => REGLER.reglerLesen({ ...o, leser }) }, wahl = { ruf: "r", grund: "weil", werte: [{ id: "soll.gesamt", wert: 71 }, { id: "selbst.global", wert: 3 }, { id: "frist.objektiv.ln_3t", wert: 9 }] };
    for (const profil of ["chefin", "einsatzleiter"]) { const r = await vorbereiten(wahl, { R: M, profil, stand: null }); expect(r.nicht.filter((x) => x.grund === NUR_ADMIN).map((x) => x.id)).toEqual(["soll.gesamt", "selbst.global"]); }
    expect((await vorbereiten(wahl, { R: M, profil: "chefin", stand: null })).zeilen.map((z) => z.id)).toEqual(["frist.objektiv.ln_3t"]);
    expect((await vorbereiten(wahl, { R: M, profil: "master", stand: null })).nicht.filter((x) => x.grund === NUR_ADMIN)).toEqual([]);
  });
  it("vor jedem Schreiben und jedem Rückgängig: das passende Recht ; ohne Recht kein Aufruf", async () => {
    const rufe = [], gefragt = []; let nein = ""; const P = mitRecht({ uebernehmen: async (r) => { rufe.push(r.id); return { ok: true }; }, zurueck: async (b) => { rufe.push("-" + b.id); return { ok: true }; } }, async (w) => { gefragt.push(w); return nein; });
    await P.uebernehmen({ id: "frist.x" }, 1); await P.uebernehmen({ id: "soll.x" }, 1); await P.zurueck({ id: "netz.x" }); expect(gefragt).toEqual(["einstellen", "tief", "tief"]); expect(rufe).toEqual(["frist.x", "soll.x", "-netz.x"]);
    nein = ENTZOGEN; expect(await P.uebernehmen({ id: "frist.x" }, 1)).toEqual({ ok: false, text: ENTZOGEN, code: "RECHT" }); expect((await P.zurueck({ id: "frist.x" })).ok).toBe(false); expect(rufe.length).toBe(3);
  });
});

it("ohne Recht: die Fragen sind da, die Antworten nicht, und der Grund steht dabei", () => {
  const r = { gelesen: true, lohn: 0, gruppen: [{ id: "wartet_ja:a", status: "wartet_ja", anzahl: 1, wer: [], darf: ["ja", "nein"], thema: "T", auftraege: [{ ablauf: "D4.verwaltung.x" }], g: {} }] };
  expect(standNachricht(r, "r", 0).gruppen[0].darf).toEqual(["ja", "nein"]); expect(standNachricht(r, "r", 0, false).gruppen[0]).toMatchObject({ darf: [], grenze: NUR_ANSEHEN });
});
