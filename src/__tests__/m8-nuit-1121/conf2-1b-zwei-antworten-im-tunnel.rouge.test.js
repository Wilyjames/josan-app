// ============================================================
//  M8.conf2 · nuit 21.11.2026 · CONF2-1 (b), LE TROU (signalé par M8.planung,
//  cmhw point 5) — DEUX RÉPONSES HORS LIGNE DANS LE MÊME ONGLET SORTENT DE LA
//  PORTE DE REJEU.
//
//  La 1re réponse donnée dans le tunnel part en file et est NOTÉE
//  (`ohneNetzMerken`). La 2e lève « Kollision (veraltet) » dans `kv.antwort`
//  (la saisie est GARDÉE en file par storage.js, elle partira au retour du
//  réseau) : `ohneNetzMerken`, placé APRÈS l'écriture réussie, n'est pas
//  atteint. La chaîne des notes a un trou (`nach` de la 1re ≠ empreinte de la
//  saisie qui attend) → `notenDeckenAlles` rend false → la porte ne juge pas :
//  la file part « comme hier », sous les clés de position d'alors. Si la
//  Disposition a renuméroté entre-temps, LES DEUX réponses se posent sur
//  l'ancienne position.
//
//  Vrai `storage.js`, vrai repository, magasin d'équipe simulé
//  (h2/_fusion-welt), interrupteur bestaetigung:plan_tor_1121 EIN.
//  CORRECTIF (GO de F3 sur la proposition 5lfh) : la réponse GARDÉE est notée
//  aussi (`ohneNetzGehaltenMerken`, seulement si la saisie en file a changé) ;
//  les rejeux du même geste par la file sérielle prolongent le même maillon.
//  Même interrupteur que CONF2-1 : sous AUS, rien n'est noté (témoin en fin).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, NETZ } from "../h2/_fusion-welt.js";

const TAG = "23.11-29.11.26", KEY = "plan:week:" + TAG;
const A = "Erfunden, Anton", B = "Erfunden, Berta";
let W, P;

async function lade(an = true) {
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
  (await import("../../modules/bestaetigung/planTorSchalter.js")).planTorSetzen(an);   // interrupteur EIN (AUS pour le témoin)
  const { notificationsRepository } = await import("../../modules/notifications/repository.js");
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async () => null);
  return { S, woche, repo: bestaetigungRepository, logic, tor };
}
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
/** Une rangée : `name` posé les jours `tage`. */
const zeile = (name, tage) => ({ perDay: Array(7).fill(null).map((_, i) => (tage.includes(i) ? { ...leer(), funktion: "300 SAS", gemeldet: name } : leer())) });
function wocheBauen(woche, namen) {
  const b = woche.emptyBlock();
  for (const d of [2, 3, 4]) { b.titles[d] = "ERFUNDEN-NORD"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Erfunden" }; }
  for (const n of namen) b.pers.push(zeile(n, [2, 3, 4]));
  return { tag: TAG, monday: new Date(2026, 10, 23).toISOString(), blocks: [b] };
}
const schichtenVon = () => { const c = W.lager.get("state:conf2"); const v = c ? JSON.parse(c.value) : {}; const k = Object.keys(v).find((x) => x.startsWith(TAG + "_")); return k ? v[k].schichten : {}; };

beforeEach(() => { W = welt(); P = platte(); W.teamSpeicher.kontoId = () => "u-berta"; vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "info").mockImplementation(() => {}); vi.spyOn(console, "error").mockImplementation(() => {}); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

/** Berta (mercredi et jeudi, rangée 1) répond `wieviele` fois dans le tunnel ; la Disposition efface la rangée d'Anton (rangée 0) ; le réseau revient. */
async function tunnel(wieviele, { dispoAendert = true, an = true, woche = false } = {}) {
  const M = await lade(an);
  const vorher = wocheBauen(M.woche, [A, B]);
  W.legeAn(KEY, M.woche.packWeek(vorher)); W.legeAn("state:conf2", {}); W.legeAn("state:conf", {});
  await M.S.sGet(KEY, null); await M.S.sGet("state:conf2", {}); await M.S.sGet("state:conf", {});   // son écran, en ligne
  const meine = M.woche.weekEinsaetze(vorher).filter((x) => x.name === B).sort((a, b) => a.tag - b.tag);
  expect(meine.map((e) => M.logic.sKey(e))).toEqual(["b0:t2:p1", "b0:t3:p1", "b0:t4:p1"]);
  W.wirf(NETZ());
  const fehler = [];
  for (const e of meine.slice(0, wieviele))
    await M.repo.antwort({ tag: TAG, name: B, maId: "ma-berta", schichtKey: M.logic.sKey(e), snap: M.logic.schnappschuss(e, vorher.monday), status: "bestaetigt", quelle: "app", baustelle: e.baustelle })
      .catch((x) => fehler.push(String((x && x.message) || x)));
  if (woche) {   // puis « Ganze Woche bestätigen » pour le reste, toujours dans le tunnel
    const rest = meine.slice(wieviele);
    await M.repo.wocheBestaetigen({ tag: TAG, name: B, maId: "ma-berta", faellige: rest.map((e) => ({ schichtKey: M.logic.sKey(e), snap: M.logic.schnappschuss(e, vorher.monday), maId: "ma-berta" })),
      alleSchichten: M.logic.alleSchichtenVon(vorher, B) }).catch((x) => fehler.push(String((x && x.message) || x)));
  }
  const noten = M.tor._ohneNetzFuerBank().length;
  const inFile = (() => { try { const j = M.S.ausstandSaisieFuerTor("state:conf2"); const v = j ? JSON.parse(j) : {}; const k = Object.keys(v).find((x) => x.startsWith(TAG + "_")); return k ? Object.keys(v[k].schichten).sort() : []; } catch { return null; } })();
  if (dispoAendert) W.fremdSchreibt(KEY, M.woche.packWeek(wocheBauen(M.woche, [B])));   // la Disposition efface la rangée d'Anton : Berta monte en p0
  W.heile();
  await M.S.ausstandSenden();
  return { M, fehler, noten, inFile };
}

describe("CONF2-1 (b) — deux réponses dans le tunnel", () => {
  it("MESURE : la 2e réponse lève « Kollision (veraltet) », elle est GARDÉE en file, mais elle n'est pas notée", async () => {
    const { fehler, noten, inFile } = await tunnel(2, { dispoAendert: false });
    expect(fehler.length, "la 2e réponse lève").toBe(1);
    expect(fehler[0]).toMatch(/Kollision|veraltet/i);
    expect(inFile, "les DEUX réponses attendent dans la saisie en file").toEqual(["b0:t2:p1", "b0:t3:p1"]);
    expect(noten, "les deux gestes doivent être notés pour la porte de rejeu").toBe(2);
  });

  it("rangée effacée pendant le tunnel : les DEUX confirmations doivent arriver sur SES Schichten (p0), pas sur l'ancienne position", async () => {
    await tunnel(2);
    const s = schichtenVon();
    expect(Object.keys(s).sort()).toEqual(["b0:t2:p0", "b0:t3:p0"]);
  });

  it("témoin : UNE réponse dans le tunnel, la porte de rejeu la remet sur sa Schicht (CONF2-1 (b) tient)", async () => {
    await tunnel(1);
    expect(Object.keys(schichtenVon())).toEqual(["b0:t2:p0"]);
  });

  it("témoin : deux réponses, sans geste de la Disposition — la file part comme hier, rien n'est perdu", async () => {
    await tunnel(2, { dispoAendert: false });
    expect(Object.keys(schichtenVon()).sort()).toEqual(["b0:t2:p1", "b0:t3:p1"]);
  });
  it("TROIS réponses dans le tunnel, rangée effacée : les trois arrivent sur SES Schichten, une note par geste", async () => {
    const { noten } = await tunnel(3);
    expect(noten).toBe(3);
    expect(Object.keys(schichtenVon()).sort()).toEqual(["b0:t2:p0", "b0:t3:p0", "b0:t4:p0"]);
  });

  it("une réponse puis « Ganze Woche » GARDÉE dans le tunnel, rangée effacée : tout arrive sur SES Schichten", async () => {
    const { fehler, noten } = await tunnel(1, { woche: true });
    expect(fehler.length, "la semaine lève Kollision, gardée").toBe(1);
    expect(noten).toBe(2);
    expect(Object.keys(schichtenVon()).sort()).toEqual(["b0:t2:p0", "b0:t3:p0", "b0:t4:p0"]);
  });

  it("refus qui ne garde rien (saisie en file inchangée depuis « vor ») : rien n'est noté", async () => {
    const M = await lade();
    const vorher = wocheBauen(M.woche, [A, B]);
    W.legeAn(KEY, M.woche.packWeek(vorher)); W.legeAn("state:conf2", {}); W.legeAn("state:conf", {});
    await M.S.sGet("state:conf2", {});
    const e = M.woche.weekEinsaetze(vorher).find((x) => x.name === B);
    const g = { tag: TAG, name: B, maId: "ma-berta", schichtKey: M.logic.sKey(e), snap: M.logic.schnappschuss(e, vorher.monday), status: "bestaetigt", quelle: "app" };
    W.wirf(NETZ());
    await M.repo.antwort(g).catch(() => {});                       // la 1re part en file, notée
    expect(M.tor._ohneNetzFuerBank().length).toBe(1);
    const vor = M.tor.ohneNetzVorher();                            // rien ne change ensuite dans la file
    M.tor.ohneNetzGehaltenMerken("schicht", { ...g, schichtKey: "b0:t3:p1" }, null, vor);
    expect(M.tor._ohneNetzFuerBank().length, "refus non gardé : pas de note").toBe(1);
  });

  it("TÉMOIN AUS (bestaetigung:plan_tor_1121 éteint) : rien n'est noté, la file part comme hier — l'app d'aujourd'hui, octet pour octet", async () => {
    const { fehler, noten, inFile } = await tunnel(2, { an: false });
    expect(fehler.length).toBe(1);
    expect(inFile).toEqual(["b0:t2:p1", "b0:t3:p1"]);
    expect(noten, "aucune note sous AUS").toBe(0);
    expect(Object.keys(schichtenVon()).sort(), "la valeur de la file, sous les clés d'alors").toEqual(["b0:t2:p1", "b0:t3:p1"]);
  });
});
