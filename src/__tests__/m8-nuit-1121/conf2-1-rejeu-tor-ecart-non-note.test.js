// ============================================================
//  M8.conf2 · nuit 21.11.2026 · CONF2-1 — RÉSERVE DE LA REVUE CTRL (y8ib).
//
//  La porte de rejeu (`conf2RejeuTor`) retirait TOUTE l'entrée de file de
//  `state:conf2` (Papierkorb de la file) et ne rejouait QUE les gestes notés.
//  Une modification en file qui n'est PAS notée — une réponse hors ligne
//  donnée AVANT l'allumage de la clé, ou une écriture de `state:conf2` qui
//  n'est pas passée par la porte — partait donc au Papierkorb avec le reste :
//  PERDUE.
//
//  Attendu : la porte ne retire l'entrée que si les gestes notés couvrent TOUT
//  l'écart ; sinon elle la laisse TELLE QUELLE et la file part comme hier
//  (sans jugement) — aucune perte possible.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, NETZ } from "../h2/_fusion-welt.js";

const TAG = "23.11-29.11.26", KEY = "plan:week:" + TAG;
const A = "Erfunden, Anton", B = "Erfunden, Berta";
let W, P;

async function lade() {
  vi.stubGlobal("window", { storage: W.teamSpeicher });
  vi.stubGlobal("localStorage", P.ls);
  vi.resetModules();
  vi.doMock("../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => {}, verlaufAkteur: () => ({ drole: "mitarbeiter", name: B, maId: "ma-berta" }) }));
  const S = await import("../../lib/storage.js");
  S.setDemo(false); window.storage = W.teamSpeicher;
  const woche = await import("../../lib/woche.js");
  vi.doMock("../../data/repositories/planung.js", () => ({ planungRepository: { readWeek: async (tag) => { const p = await S.sGet("plan:week:" + tag, null); return p ? woche.unpackWeek(p) : null; } } }));
  const { bestaetigungRepository } = await import("../../modules/bestaetigung/repository.js");
  const logic = await import("../../modules/bestaetigung/logic.js");
  const tor = await import("../../modules/bestaetigung/conf2RejeuTor.js");
  const schalter = await import("../../modules/bestaetigung/planTorSchalter.js");
  const { notificationsRepository } = await import("../../modules/notifications/repository.js");
  const glocke = vi.spyOn(notificationsRepository, "sende").mockImplementation(async () => null);
  return { S, woche, repo: bestaetigungRepository, logic, tor, schalter, glocke };
}
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const zeile = (name, d) => ({ perDay: Array(7).fill(null).map((_, i) => (i === d ? { ...leer(), funktion: "300 SAS", gemeldet: name } : leer())) });
function kasten(woche, titel, d, uhrzeit, namen) { const b = woche.emptyBlock(); b.titles[d] = titel; b.days[d] = { ...b.days[d], uhrzeit, kunde: "Erfunden" }; for (const n of namen) b.pers.push(zeile(n, d)); return b; }
const wocheVon = (blocks) => ({ tag: TAG, monday: new Date(2026, 10, 23).toISOString(), blocks });
// Berta : mercredi au Kasten NORD (sous Anton, p1), jeudi au Kasten SUED (seule, p0).
const plan = (woche, nord = [A, B], uhrNord = "07:00-15:00") => wocheVon([kasten(woche, "ERFUNDEN-NORD", 2, uhrNord, nord), kasten(woche, "ERFUNDEN-SUED", 3, "06:00-14:00", [B])]);
const schichtenVon = () => { const c = W.lager.get("state:conf2"); const v = c ? JSON.parse(c.value) : {}; const k = Object.keys(v).find((x) => x.startsWith(TAG + "_")); return k ? Object.fromEntries(Object.entries(v[k].schichten).map(([s, e]) => [s, e.st])) : {}; };
const wartet = (M) => M.S.ausstehendeSchreibungen().some((x) => x.key === "state:conf2");

beforeEach(() => { W = welt(); P = platte(); W.teamSpeicher.kontoId = () => "u-berta"; for (const m of ["warn", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {}); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

/** L'écran de Berta, en ligne ; puis le tunnel. Rend ses deux gestes (NORD mercredi, SUED jeudi). */
async function imTunnel() {
  const M = await lade();
  const vorher = plan(M.woche);
  W.legeAn(KEY, M.woche.packWeek(vorher)); W.legeAn("state:conf2", {}); W.legeAn("state:conf", {});
  await M.S.sGet(KEY, null); await M.S.sGet("state:conf2", {}); await M.S.sGet("state:conf", {});
  const geste = (bi) => { const e = M.woche.weekEinsaetze(vorher).find((x) => x.name === B && x.block === bi);
    return { tag: TAG, name: B, maId: "ma-berta", schichtKey: M.logic.sKey(e), snap: M.logic.schnappschuss(e, vorher.monday), status: "bestaetigt", quelle: "app", baustelle: e.baustelle }; };
  W.wirf(NETZ());
  return { M, nord: geste(0), sued: geste(1) };
}
/** L'app est rechargée dans le tunnel (même appareil : même file, mêmes notes ; mémoire de l'onglet neuve) —
 *  c'est ainsi qu'une clé allumée arrive sur un poste, et qu'une seconde saisie hors ligne entre dans la file. */
const neuGeladen = async (an) => { const M = await lade(); M.schalter.planTorSetzen(an); return M; };
/** La Disposition efface la rangée d'Anton (Berta passe de p1 à p0 au Kasten NORD), puis le réseau revient. */
async function dispoRenumerotiertUndNetzKommt(M, nachher = plan(M.woche, [B])) {
  W.fremdSchreibt(KEY, M.woche.packWeek(nachher));
  W.heile();
  await M.S.ausstandSenden();
  await new Promise((r) => setTimeout(r, 30));
}

describe("CONF2-1 · réserve CTRL — la porte de rejeu ne retire la file que si les gestes notés couvrent tout l'écart", () => {
  it("écart NON noté seul (réponse hors ligne donnée clé AUS, clé allumée ensuite) : la file part comme hier", async () => {
    const { M, sued } = await imTunnel();
    M.schalter.planTorSetzen(false);
    await M.repo.antwort(sued);
    expect(M.tor._ohneNetzFuerBank().length).toBe(0);
    M.schalter.planTorSetzen(true);
    await dispoRenumerotiertUndNetzKommt(M);
    expect(schichtenVon()).toEqual({ "b1:t3:p0": "bestaetigt" });
    expect(wartet(M)).toBe(false);
  });

  it("écart non noté MÊLÉ à un geste noté (réponse donnée clé AUS, puis une autre clé EIN) : rien n'est perdu — l'entrée reste et se rejoue comme hier", async () => {
    const { M: M1, nord, sued } = await imTunnel();
    M1.schalter.planTorSetzen(false);
    await M1.repo.antwort(sued);                            // jeudi, SUED : dans la file, PAS notée
    const M = await neuGeladen(true);                       // l'app rechargée, clé allumée
    await M.repo.antwort(nord);                             // mercredi, NORD : dans la file, notée
    expect(M.tor._ohneNetzFuerBank().length).toBe(1);
    await dispoRenumerotiertUndNetzKommt(M);
    const s = schichtenVon();
    expect(s["b1:t3:p0"], "la réponse du jeudi, jamais notée, ne doit pas être perdue").toBe("bestaetigt");
    expect(s).toEqual({ "b1:t3:p0": "bestaetigt", "b0:t2:p1": "bestaetigt" });   // la file d'hier, telle quelle : sans jugement
    expect(wartet(M)).toBe(false);
    expect(Object.keys(M.S.papierkorbListen())).not.toContain("state:conf2");   // rien n'est parti au Papierkorb de la file
  });

  it("une écriture de state:conf2 hors de la porte APRÈS un geste noté : rien n'est perdu — l'entrée reste et se rejoue comme hier", async () => {
    const { M: M1, nord } = await imTunnel();
    M1.schalter.planTorSetzen(true);
    await M1.repo.antwort(nord);                            // notée
    const M = await neuGeladen(true);
    expect(M.tor._ohneNetzFuerBank().length).toBe(1);
    const c = await M.S.sGet("state:conf2", {});
    const k = Object.keys(c).find((x) => x.startsWith(TAG + "_"));
    await M.S.sSet("state:conf2", { ...c, [k]: { ...c[k], schichten: { ...c[k].schichten, "b1:t3:p0": { st: "abgelehnt", grund: "erfunden", ts: new Date().toISOString(), quelle: "app" } } } });   // un autre écrivain, sans la porte
    await dispoRenumerotiertUndNetzKommt(M);
    expect(schichtenVon()).toEqual({ "b0:t2:p1": "bestaetigt", "b1:t3:p0": "abgelehnt" });
    expect(wartet(M)).toBe(false);
  });

  it("témoin : deux gestes NOTÉS couvrent tout l'écart — la porte rejoue chacun sous la clé du moment", async () => {
    const { M: M1, nord, sued } = await imTunnel();
    M1.schalter.planTorSetzen(true);
    await M1.repo.antwort(sued);
    const M = await neuGeladen(true);
    await M.repo.antwort(nord);
    expect(M.tor._ohneNetzFuerBank().length).toBe(2);
    await dispoRenumerotiertUndNetzKommt(M);
    expect(schichtenVon()).toEqual({ "b1:t3:p0": "bestaetigt", "b0:t2:p0": "bestaetigt" });
    expect(wartet(M)).toBe(false);
  });

  it("témoin : écart entièrement noté, la case a changé d'horaire — refus « Der Plan wurde geändert — bitte neu ansehen », rien d'écrit", async () => {
    const { M, nord } = await imTunnel();
    M.schalter.planTorSetzen(true);
    await M.repo.antwort(nord);
    await dispoRenumerotiertUndNetzKommt(M, plan(M.woche, [A, B], "19:00-03:00"));
    expect(schichtenVon()).toEqual({});
    expect(wartet(M)).toBe(false);
    const refus = M.glocke.mock.calls.map((x) => x[0]).find((n) => n && n.titel === "Der Plan wurde geändert — bitte neu ansehen");
    expect(refus && refus.an).toBe("ma:ma-berta");
  });

  it("témoin AUS : aucun geste noté, la file part comme hier", async () => {
    const { M: M1, nord, sued } = await imTunnel();
    M1.schalter.planTorSetzen(false);
    await M1.repo.antwort(sued);
    const M = await neuGeladen(false);
    await M.repo.antwort(nord);
    expect(M.tor._ohneNetzFuerBank().length).toBe(0);
    await dispoRenumerotiertUndNetzKommt(M);
    expect(schichtenVon()).toEqual({ "b1:t3:p0": "bestaetigt", "b0:t2:p1": "bestaetigt" });
  });
});
