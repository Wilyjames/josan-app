// ============================================================
//  M8.conf2 · nuit 21.11.2026 · CONF2-1 (b) — LA RÉPONSE DONNÉE HORS LIGNE,
//  RENVOYÉE DES HEURES APRÈS, REPASSE PAR LA PORTE DU PLAN.
//
//  Le vrai `storage.js` (file hors ligne, CAS de version), le vrai repository
//  des Bestätigungen, un magasin d'équipe simulé (harnais h2/_fusion-welt).
//  Le Mitarbeiter répond dans le tunnel ; pendant ce temps la Disposition
//  renumérote ; au retour du réseau la file repart.
//   ① renumérotée → la confirmation arrive sur SA Schicht (clé du moment) ;
//   ② introuvable → rien n'est écrit, le Mitarbeiter reçoit le refus ;
//   ③ témoin : sans geste de la Dispo, la file part comme hier (la valeur).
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
  // Le backend KV du plan, mot pour mot (`kv.readWeek`) : la copie `plan:week:<tag>` du magasin.
  vi.doMock("../../data/repositories/planung.js", () => ({ planungRepository: { readWeek: async (tag) => { const p = await S.sGet("plan:week:" + tag, null); return p ? woche.unpackWeek(p) : null; } } }));
  const { bestaetigungRepository } = await import("../../modules/bestaetigung/repository.js");
  const logic = await import("../../modules/bestaetigung/logic.js");
  const tor = await import("../../modules/bestaetigung/conf2RejeuTor.js");
  (await import("../../modules/bestaetigung/planTorSchalter.js")).planTorSetzen(true);   // interrupteur EIN
  const { notificationsRepository } = await import("../../modules/notifications/repository.js");
  const glocke = vi.spyOn(notificationsRepository, "sende").mockImplementation(async () => null);
  return { S, woche, repo: bestaetigungRepository, logic, tor, glocke };
}
function bauen(woche) {
  const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
  const zeile = (name, d) => ({ perDay: Array(7).fill(null).map((_, i) => (i === d ? { ...leer(), funktion: "300 SAS", gemeldet: name } : leer())) });
  const kasten = (titel, d, uhrzeit, namen) => { const b = woche.emptyBlock(); b.titles[d] = titel; b.days[d] = { ...b.days[d], uhrzeit, kunde: "Erfunden" }; for (const n of namen) b.pers.push(zeile(n, d)); return b; };
  const wocheVon = (blocks) => ({ tag: TAG, monday: new Date(2026, 10, 23).toISOString(), blocks });
  return { kasten, wocheVon };
}
const schichtenVon = () => { const c = W.lager.get("state:conf2"); const v = c ? JSON.parse(c.value) : {}; const k = Object.keys(v).find((x) => x.startsWith(TAG + "_")); return k ? v[k].schichten : {}; };

beforeEach(() => { W = welt(); P = platte(); W.teamSpeicher.kontoId = () => "u-berta"; vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "info").mockImplementation(() => {}); vi.spyOn(console, "error").mockImplementation(() => {}); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

async function tunnel(nachherBlocks) {
  const M = await lade();
  const { kasten, wocheVon } = bauen(M.woche);
  const vorher = wocheVon([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [A, B])]);
  W.legeAn(KEY, M.woche.packWeek(vorher)); W.legeAn("state:conf2", {}); W.legeAn("state:conf", {});
  // l'écran de Berta lit le plan et ses réponses, en ligne
  await M.S.sGet(KEY, null); await M.S.sGet("state:conf2", {}); await M.S.sGet("state:conf", {});
  const e = M.woche.weekEinsaetze(vorher).find((x) => x.name === B);
  const geste = { tag: TAG, name: B, maId: "ma-berta", schichtKey: M.logic.sKey(e), snap: M.logic.schnappschuss(e, vorher.monday), status: "bestaetigt", quelle: "app", baustelle: e.baustelle };
  expect(geste.schichtKey).toBe("b0:t2:p1");
  // le tunnel : elle touche « Bestätigen », la réponse attend dans la file
  W.wirf(NETZ());
  await M.repo.antwort(geste).catch(() => {});
  expect(M.S.ausstehendeSchreibungen().some((x) => x.key === "state:conf2"), "la réponse attend dans la file").toBe(true);
  expect(M.tor._ohneNetzFuerBank().length, "le geste est noté sur l'appareil").toBe(1);
  // pendant ce temps, la Disposition change le plan (un autre poste)
  if (nachherBlocks) W.fremdSchreibt(KEY, M.woche.packWeek(wocheVon(nachherBlocks(kasten))));
  // des heures après : le réseau revient, la file repart
  W.heile();
  const r = await M.S.ausstandSenden();
  return { M, r };
}

describe("CONF2-1 (b) — la file hors ligne passe par la porte du plan", () => {
  it("① rangée effacée pendant le tunnel : la confirmation arrive sur SA Schicht, pas sur l'ancienne position", async () => {
    await tunnel((kasten) => [kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [B])]);
    const s = schichtenVon();
    expect(Object.keys(s)).toEqual(["b0:t2:p0"]);
    expect(s["b0:t2:p0"].st).toBe("bestaetigt");
  });

  it("② la Schicht n'existe plus telle quelle (autre horaire) : rien n'est écrit, le refus est dit à sa cloche", async () => {
    const { M } = await tunnel((kasten) => [kasten("ERFUNDEN-NORD", 2, "19:00-03:00", [A, B])]);
    expect(schichtenVon()).toEqual({});
    expect(M.S.ausstehendeSchreibungen().some((x) => x.key === "state:conf2"), "plus rien n'attend sous l'ancienne clé").toBe(false);
    await new Promise((r) => setTimeout(r, 30));
    const refus = M.glocke.mock.calls.map((c) => c[0]).find((n) => n && n.titel === "Der Plan wurde geändert — bitte neu ansehen");
    expect(refus && refus.an, "le refus part à la cloche du Mitarbeiter").toBe("ma:ma-berta");
  });

  it("③ témoin : sans geste de la Dispo, la file part comme hier et la confirmation tient", async () => {
    const { M } = await tunnel(null);
    const s = schichtenVon();
    expect(Object.keys(s)).toEqual(["b0:t2:p1"]);
    expect(s["b0:t2:p1"].st).toBe("bestaetigt");
    expect(M.S.ausstehendeSchreibungen().some((x) => x.key === "state:conf2")).toBe(false);
  });
});
