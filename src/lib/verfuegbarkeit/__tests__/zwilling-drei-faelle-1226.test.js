// « Wer ist da? » : JEDER ORT DES ZWILLINGS, DREI FÄLLE (JUMEAU-2, 26.12.2026 ; clé plan:verfuegbarkeit_woche_1226). DONNÉES INVENTÉES.
// Mot du Chef, 26.12. 18:19 : « Le zwilling doit avoir acces a cette liste ; si cette liste n'est pas gepflegt, elle doit prendre la liste par defaut ».
//  1) fiche remplie → il la suit · 2) semaine jamais remplie → exactement les gens de la liste des Mitarbeiter · 3) remplie à moitié → la fiche pour qui a une réponse, la liste pour les autres.
// La mesure : les mêmes calculs, clé éteinte (aujourd'hui), et clé éteinte avec le « Nein » de la personne elle-même. Le serveur : src/__tests__/zwilling-nacht-1224/{nacht-woche,ersatz-server}-pglite.test.js.
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../modules/v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../modules/fuhrpark/logic.js";
import { sitzplaetze } from "../../../modules/fahrgemeinschaft/logic.js";
import { eingangAusApp } from "../../../modules/planspiel1215/host/plan1222/simkern/eingang.js";
import { rechnen } from "../../../modules/planspiel1215/host/plan1222/simkern/index.js";
import { weltLesen } from "../../../modules/planspiel1215/host/plan1222/simkern/lesen.js";
import { vorschlagen } from "../../../modules/planspiel1215/host/plan1222/optimum/zwillingModell.js";
import { voll, KARTE, MO, DI, MI, materialWerkzeuge } from "../../../modules/planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { probeRechnen } from "../../../modules/zwillingNacht/probe.js";
import { dreiPlaene } from "../../../modules/zielPlan1224/dreiPlaene.js";
import { welt4Wochen } from "../../../modules/v2/ziel/__tests__/_welt4wochen.js";
import { wochenVorschlag } from "../../planung/wochenVorschlag.js";
import { woche, welt, MITARBEITER } from "../../assistent/__tests__/s8-welt.js";
import { WER_DA_SCHALTER, _werDaLeeren, standWirksam, tageDer, werDaSetzen, wortAm } from "../wirksam1226.js";
import { werDaLaden } from "../laden1226.js";

const AUS = { ...KARTE, "hotfix:abdeckung_1214": "an", "hotfix:machbarkeit_paar_1215": "an" }, AN = { ...AUS, [WER_DA_SCHALTER]: "an" }, flach = (x) => JSON.parse(JSON.stringify(x ?? null));
beforeEach(() => { _werDaLeeren(); _readFromFuerBank(AUS); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }); }); afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });

// L'état brut, comme une lecture toute fraîche : aucun essai ne l'arrange d'avance.
const st = voll(), jetzt = Date.parse(`${MO}T04:00:00Z`), ein = (s) => eingangAusApp({ stand: s, jetzt }), offen = () => { const s = flach(st); s.weeks = st.weeks.map((w) => ({ ...w, blocks: w.blocks.map((b, i) => (i !== 1 ? b : { ...b, pers: b.pers.map((p, n) => (n ? p : { ...p, perDay: p.perDay.map((c) => ({ ...c, gemeldet: "", maId: "", abgerechnet: "" })) })) })) })); return s; };
const W4 = welt4Wochen({ wochen: 2 }), s4 = { weeks: W4.wochen, sd: W4.stammdaten, verf: null, antraege: [], qualis: [], schulungen: [] }, MO4 = "2026-11-30";
const leer7 = () => Array.from({ length: 7 }, () => ({})), W8 = () => { const w = woche(), titles = Array(7).fill(""), days = leer7(); titles[4] = "Musterstadt Ost"; days[4] = { uhrzeit: "08:00-16:00", kunde: "Musterbahn", anr: "", ln: "", status: "", ap: "" }; w.blocks.push({ addr: "", rechnr: "", titles, days, pers: [0, 1].map(() => ({ perDay: leer7().map((z, d) => (d === 4 ? { gemeldet: "", funktion: "150 SA", abgerechnet: "", maId: "" } : z)) })) }); return w; };
/** Je Ort : { stand, leute (ids), woche, r(stand) → le résultat, wer(résultat) → les ids proposés }. */
const ORTE = {
  "Empfehlung (« Bester Plan », Smart, Wochenplan)": { stand: offen(), leute: st.sd.mitarbeiter.map((m) => m.id), woche: MO, r: (s) => vorschlagen(ein(s)), wer: (r) => ids(r.optionen, st.sd.mitarbeiter) },
  "Ersatzsuche (Anträge, Abwesenheiten, « Ersatz finden »)": { stand: st, leute: st.sd.mitarbeiter.map((m) => m.id), woche: MO, r: (s) => rechnen(ein(s), [{ art: "ausfall", personId: "p1", von: MO, bis: DI }]), wer: (r) => ids(r.optionen.map((o) => o.schritte), st.sd.mitarbeiter).filter((x) => x !== "p1") },
  "« Ein Ziel, drei Pläne »": { stand: s4, leute: s4.sd.mitarbeiter.map((m) => m.id), woche: MO4, r: (s) => dreiPlaene(standWirksam(s), { heute: W4.von, ziel: { baustelle: "Baustelle X", anzahl: 3, montag: MO4 }, rolle: "chefin" }), wer: (r) => [...new Set(r.plaene.flatMap((p) => p.zuteilungen.map((z) => z.ressourceId)))].filter((x) => !x.startsWith("extern:")) },
  "« Woche vorschlagen »": { stand: { weeks: [W8()], sd: { mitarbeiter: MITARBEITER }, verf: {} }, leute: MITARBEITER.map((m) => m.id), woche: "2026-09-28", r: (s) => { const W = welt(), mit = (d) => { const c = W.ctxFuer(d); return { ...c, tuerKontext: { ...c.tuerKontext, verfuegbarkeit: { ...c.tuerKontext.verfuegbarkeit, ...s.verf } } }; }; return wochenVorschlag({ week: s.weeks[0], ctxFuer: mit }); }, wer: (r) => [...new Set(r.zeilen.map((z) => z.vorschlag).filter(Boolean))].map((n) => MITARBEITER.find((m) => m.name === n).id) },
  "die Stadt (ihre Welt)": { stand: st, leute: st.sd.mitarbeiter.map((m) => m.id), woche: MO, r: (s) => weltLesen(standWirksam(s), [MO]).welt.personal, wer: (r) => r.ressourcen.filter((p) => !p.eigenschaften.nein.length).map((p) => p.id) },
  "die Nacht (Ersatzpläne)": { stand: st, leute: st.sd.mitarbeiter.map((m) => m.id), woche: MO, r: (s) => probeRechnen(ein(s), { tag: MI }), wer: (r) => [...new Set(r.plaene.flatMap((p) => ((p.option && p.option.schritte) || []).filter((x) => /^\d+ S[AI] /.test(x.text)).map((x) => x.personId)))].sort() },   /* wer ein Bett sucht, springt nicht ein */
};
function ids(x, leute) { const t = JSON.stringify(x ?? null); return leute.map((m) => m.id).filter((id) => t.includes(`"${id}"`)); }

describe.each(Object.entries(ORTE))("%s", (_, O) => {
  const zeile = (ma_id, stand) => ({ ma_id, woche: O.woche, stand, tage: null, grund: null }), tage = tageDer(O.stand.weeks).filter((t) => t >= O.woche).slice(0, 7), an = (zeilen) => { _readFromFuerBank(AN); werDaSetzen({ zeilen, geprueft: [] }); return O.r(O.stand); };
  const neinSelbst = (id) => { _readFromFuerBank(AUS); return O.r({ ...O.stand, verf: { ...O.stand.verf, [id]: { ...((O.stand.verf || {})[id] || {}), ...Object.fromEntries(tage.map((t) => [t, "nein"])) } } }); };
  const heute = () => { _readFromFuerBank(AUS); return O.r(O.stand); };
  it("die Woche wurde nie gepflegt : genau die Leute der Mitarbeiterliste, wie heute", () => {
    const h = heute(); expect(O.wer(h).length).toBeGreaterThan(0); expect(flach(an([]))).toEqual(flach(h));
  }, 60000);
  it("halb gepflegt : der eine, der « Nicht verfügbar » ist, fehlt ; für alle anderen gilt die Mitarbeiterliste", () => {
    const X = O.wer(heute())[0], r = an([zeile(X, "nicht")]); expect(O.wer(r)).not.toContain(X); expect(O.wer(r).length).toBeGreaterThan(0);
    expect(flach(O.wer(r))).toEqual(flach(O.wer(neinSelbst(X))));   // dieselben Leute wie mit dem eigenen « Nein » dieser Person
    expect(flach(an([zeile(X, null)].filter((z) => z.stand)))).toEqual(flach(heute()));   // « Rückgängig »
  }, 60000);
  it("ganz gepflegt : nur wer « Verfügbar » ist ; niemand verfügbar : niemand", () => {
    const X = O.wer(heute())[0], r = an(O.leute.map((id) => zeile(id, id === X ? "nicht" : "da"))); expect(O.wer(r)).not.toContain(X); expect(O.wer(r).length).toBeGreaterThan(0);
    expect(O.wer(an(O.leute.map((id) => zeile(id, "nicht"))))).toEqual([]);
  }, 60000);
});

describe("die Lesung trifft jede Woche des Plans", () => {
  it("der Montag des Plans ist Mitternacht in Berlin : « 2026-12-27T23:00:00.000Z » ist die Woche vom 28.12., nicht die davor", async () => {
    _readFromFuerBank(AN); let p = null; await werDaLaden(["2026-12-20T23:00:00.000Z", "2026-12-27T23:00:00.000Z"], { rpc: async (_, x) => { p = x; return { data: { zeilen: [], geprueft: [] } }; } }); expect(p).toEqual({ p_von: "2026-12-21", p_bis: "2026-12-28" });
  });
  it("« weg » am 21.12., wieder da ab 28.12. : wer danach nur den Januar liest, vergisst die Woche vom 21.12. nicht (SMART-2)", () => {
    _readFromFuerBank(AN); const z = (woche, stand) => ({ ma_id: "p1", woche, stand, tage: null }), am = (t) => (wortAm("p1", t) || {}).wort || null; werDaSetzen({ zeilen: [z("2026-12-21", "weg"), z("2026-12-28", "da")], geprueft: [], von: "2026-12-21", bis: "2026-12-28" });
    expect([am("2026-12-23"), am("2026-12-30")]).toEqual(["nein", "ja"]); werDaSetzen({ zeilen: [], geprueft: [], von: "2027-01-04", bis: "2027-01-11" }); expect([am("2026-12-23"), am("2026-12-30")]).toEqual(["nein", "ja"]);
    werDaSetzen({ zeilen: [z("2026-12-21", "weg")], geprueft: [] }); werDaSetzen({ zeilen: [], geprueft: [], von: "2027-01-04", bis: "2027-01-11" }); expect(am("2027-01-05")).toBe(null);   // zurückgenommen
  });
});
