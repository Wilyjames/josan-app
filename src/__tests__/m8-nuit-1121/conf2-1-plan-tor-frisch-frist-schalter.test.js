// ============================================================
//  M8.conf2 · nuit 21.11.2026 · CONF2-1 — exigences de M6 (verdict 2z9g) :
//   R2      la porte ne juge QUE sur une lecture FRAÎCHE : lecture tombée et
//           miroir divergent → clé du geste inchangée, rien de refusé ;
//   R3      la lecture du plan ne répond jamais → le geste rend la main en
//           PLAN_TOR_FRIST_MS (4 s) et passe comme hier ;
//   TÉMOIN  interrupteur `bestaetigung:plan_tor_1121` AUS → l'écriture d'hier :
//           clé du geste, aucune lecture du plan, rien de noté pour la file.
//  Vrai `storage.js`, vrai repository, magasin d'équipe simulé (h2/_fusion-welt).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, NETZ } from "../h2/_fusion-welt.js";

const TAG = "23.11-29.11.26", KEY = "plan:week:" + TAG;
const A = "Erfunden, Anton", B = "Erfunden, Berta";
let W, P, planLesungen;

async function lade(an) {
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
  const planTor = await import("../../modules/bestaetigung/planTor.js");
  (await import("../../modules/bestaetigung/planTorSchalter.js")).planTorSetzen(an);
  const { notificationsRepository } = await import("../../modules/notifications/repository.js");
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async () => null);
  const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
  const zeile = (name, d) => ({ perDay: Array(7).fill(null).map((_, i) => (i === d ? { ...leer(), funktion: "300 SAS", gemeldet: name } : leer())) });
  const kasten = (namen) => { const b = woche.emptyBlock(); b.titles[2] = "ERFUNDEN-NORD"; b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "Erfunden" }; for (const n of namen) b.pers.push(zeile(n, 2)); return b; };
  const wocheVon = (namen) => ({ tag: TAG, monday: new Date(2026, 10, 23).toISOString(), blocks: [kasten(namen)] });
  const gesteVon = (w) => { const e = woche.weekEinsaetze(w).find((x) => x.name === B); return { tag: TAG, name: B, maId: "ma-berta", schichtKey: logic.sKey(e), snap: logic.schnappschuss(e, w.monday), status: "bestaetigt", quelle: "app" }; };
  return { S, woche, repo: bestaetigungRepository, tor, planTor, wocheVon, gesteVon };
}
const conf2ImLager = () => { const c = W.lager.get("state:conf2"); const v = c ? JSON.parse(c.value) : {}; const k = Object.keys(v).find((x) => x.startsWith(TAG + "_")); return k ? Object.keys(v[k].schichten) : []; };
const conf2InDerFile = () => { const f = JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}")["state:conf2"]; const v = f ? JSON.parse(f.json) : {}; const k = Object.keys(v).find((x) => x.startsWith(TAG + "_")); return k ? Object.keys(v[k].schichten) : []; };

beforeEach(() => {
  W = welt(); P = platte(); W.teamSpeicher.kontoId = () => "u-berta"; planLesungen = 0;
  const get = W.teamSpeicher.get; W.teamSpeicher.get = async (k, ...r) => { if (k === KEY) planLesungen++; return get(k, ...r); };
  vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "info").mockImplementation(() => {}); vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("CONF2-1 — la porte du plan : lecture fraîche, borne, interrupteur", () => {
  it("R2 · lecture tombée, miroir plus vieux que l'écran : la clé du geste ne change pas, rien n'est refusé", async () => {
    const M = await lade(true);
    // le miroir de l'appareil garde l'ANCIEN plan (Anton en p0, Berta en p1)
    W.legeAn(KEY, M.woche.packWeek(M.wocheVon([A, B]))); W.legeAn("state:conf2", {}); W.legeAn("state:conf", {});
    await M.S.sGet(KEY, null); await M.S.sGet("state:conf2", {}); await M.S.sGet("state:conf", {});
    // l'écran, lui, montre déjà le plan du moment (rangée d'Anton effacée) : Berta en p0
    const geste = M.gesteVon(M.wocheVon([B]));
    expect(geste.schichtKey).toBe("b0:t2:p0");
    W.wirf(NETZ());                                             // la lecture du plan tombe : le miroir servirait
    await M.repo.antwort(geste).catch((e) => { expect(String(e && e.message)).not.toContain("Der Plan wurde geändert"); });
    expect(conf2InDerFile(), "la réponse part en file sous la clé du geste, pas sous celle du vieux miroir").toEqual(["b0:t2:p0"]);
  });

  it("R3 · la lecture du plan ne répond jamais : le geste rend la main en 4 s et passe comme hier", async () => {
    const M = await lade(true);
    expect(M.planTor.PLAN_TOR_FRIST_MS).toBe(4000);
    W.legeAn(KEY, M.woche.packWeek(M.wocheVon([A, B]))); W.legeAn("state:conf2", {}); W.legeAn("state:conf", {});
    await M.S.sGet(KEY, null); await M.S.sGet("state:conf2", {}); await M.S.sGet("state:conf", {});
    const geste = M.gesteVon(M.wocheVon([A, B]));
    const get = W.teamSpeicher.get; W.teamSpeicher.get = (k, ...r) => (k === KEY ? new Promise(() => {}) : get(k, ...r));   // muette
    vi.useFakeTimers();
    let fertig = false; const lauf = M.repo.antwort(geste).then(() => { fertig = true; });
    await vi.advanceTimersByTimeAsync(3900);
    expect(fertig, "avant la borne, le geste attend encore la lecture").toBe(false);
    await vi.advanceTimersByTimeAsync(200);
    vi.useRealTimers();
    await Promise.race([lauf, new Promise((r) => setTimeout(r, 1500))]);
    expect(fertig, "à 4 s le geste a rendu la main").toBe(true);
    expect(conf2ImLager()).toEqual(["b0:t2:p1"]);
  }, 15000);

  it("TÉMOIN AUS · interrupteur éteint : clé du geste, aucune lecture du plan, rien de noté pour la file", async () => {
    const M = await lade(false);
    W.legeAn(KEY, M.woche.packWeek(M.wocheVon([A, B]))); W.legeAn("state:conf2", {}); W.legeAn("state:conf", {});
    await M.S.sGet(KEY, null); await M.S.sGet("state:conf2", {}); await M.S.sGet("state:conf", {});
    const geste = M.gesteVon(M.wocheVon([A, B]));              // clé b0:t2:p1
    W.fremdSchreibt(KEY, M.woche.packWeek(M.wocheVon([B])));   // la Dispo efface la rangée d'Anton
    const vorher = planLesungen;
    await M.repo.antwort(geste);
    expect(planLesungen - vorher, "AUS : le plan n'est pas relu").toBe(0);
    expect(conf2ImLager(), "AUS : l'écriture d'hier, sous la clé du geste").toEqual(["b0:t2:p1"]);
    // hors ligne sous AUS : rien n'est noté, la file renverra la valeur comme hier
    W.wirf(NETZ());
    await M.repo.antwort({ ...geste, status: "abgelehnt", grund: "krank" }).catch(() => {});
    expect(M.tor._ohneNetzFuerBank()).toEqual([]);
    W.heile();
    await M.S.ausstandSenden();
    const c = W.wert("state:conf2"); const k = Object.keys(c).find((x) => x.startsWith(TAG + "_"));
    expect(Object.keys(c[k].schichten)).toEqual(["b0:t2:p1"]);
    expect(c[k].schichten["b0:t2:p1"].st).toBe("abgelehnt");
  });
});
