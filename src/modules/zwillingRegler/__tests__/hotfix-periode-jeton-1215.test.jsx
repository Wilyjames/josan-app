// ============================================================
//  HOTFIX 15.12.2026 — correction 14 (R28) : un résultat tardif de l'ancienne période ne s'affiche plus sous la nouvelle
//  date (clé hotfix:periode_jeton_1215). Les lecteurs par période du jumeau :
//   · useLeitstandDaten(heute)   — Leitstand, Lage (Leitstand + Ziele du profil), Regler (Glieder, Vergleich, Einstellen,
//                                   Fristen durchspielen) ;
//   · useStundenKetteDaten(heute) — Kette der Stunde, Ziele du Regler, KettenZiele, Kette-Reste ;
//   · conceptPlanHolen / useConceptPlan (la semaine) — Drill du Leitstand, Faden, Kette-Reste, matrice du Regler,
//                                   « Warum zuerst » de la Lage.
//  Le banc de la consigne : DEUX requêtes, la première résolue APRÈS la seconde → on attend la valeur de la seconde.
//  Et R28 : pendant la lecture de la nouvelle période, l'ancienne valeur n'est jamais montrée sous la nouvelle date.
//  Clé AUS : le comportement d'aujourd'hui (relevé ici tel quel). Moteur de hooks du dépôt (miniHooks.js). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { miniReact, rendern, finden, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";

vi.mock("react", async (orig) => miniReact(await orig()));
const PLAN = { offen: [] };
vi.mock("../../../data/repositories/planung.js", async (orig) => ({
  ...(await orig()),
  planungRepository: { listWeeks: () => new Promise((resolve) => { PLAN.offen.push(resolve); }) },
  wochenLesen: async (tags) => tags.map((t) => ({ tag: t, monday: PLAN.montag.get(t) })),
}));
vi.mock("../../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: async () => null }));
vi.setConfig({ testTimeout: 180000 });

const R = await import("react");
const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
const SK = await import("../../../lib/schalterKarte.js");
const { useLeitstandDaten } = await import("../leitstand/laden.js");
const { useStundenKetteDaten, tagFuerMontag } = await import("../stundenKetteLaden.js");
const CR = await import("../conceptReste/laden.js");
await Promise.all([import("../../durchfuehrung/logic.js"), import("../../../data/repositories/planung.js"), import("../../../lib/storage.js")]);   // lus d'avance : les import() du lecteur reviennent vite

const PJ = "hotfix:periode_jeton_1215";
const BASIS = { "zwilling:leitstand_voll_1213": "an", "zwilling:stundenkette_1213": "an", "zwilling:concept_reste_1213": "an" };
const karte = (k) => { _readFromFuerBank(k); SK.schalterLeserSetzen(() => k); };
PLAN.montag = new Map(["2026-12-14", "2026-12-21"].map((iso) => { const [y, m, d] = iso.split("-").map(Number); return [tagFuerMontag(iso), new Date(y, m - 1, d)]; }));

/** Un lecteur dont chaque appel attend qu'on le résolve : lesen.offen[i](wert). */
function lecteur() {
  const offen = [];
  const lesen = () => new Promise((resolve) => { offen.push(resolve); });
  lesen.offen = offen;
  return lesen;
}
const flush = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
const A = "2026-12-14", B = "2026-12-21";

function SondeLeitstand({ heute, lesen }) {
  const { daten } = useLeitstandDaten(heute, { lesen });
  return R.createElement("p", { "data-sonde": `${heute} · ${daten ? daten.wer : "wird gelesen"}` });
}
function SondeKette({ heute, lesen }) {
  const { daten } = useStundenKetteDaten(heute, { lesen });
  return R.createElement("p", { "data-sonde": `${heute} · ${daten ? daten.wer : "wird gelesen"}` });
}
const zeigt = async (Sonde, heute, lesen) => finden(await rendern(R.createElement(Sonde, { heute, lesen }), R), "data-sonde")[0].props["data-sonde"];

beforeEach(() => { zuruecksetzen(); });

for (const [name, Sonde] of [["useLeitstandDaten (Leitstand, Lage, Ziele, Regler)", SondeLeitstand], ["useStundenKetteDaten (Kette, Ziele)", SondeKette]]) {
  describe(`${name}`, () => {
    it("clé AN — deux requêtes, la première résolue après la seconde : la valeur de la seconde", async () => {
      karte({ ...BASIS, [PJ]: "an" });
      const lesen = lecteur();
      await zeigt(Sonde, A, lesen);
      expect(await zeigt(Sonde, B, lesen)).toBe(`${B} · wird gelesen`);
      expect(lesen.offen).toHaveLength(2);
      lesen.offen[1]({ wer: "KW 52" }); await flush();
      expect(await zeigt(Sonde, B, lesen)).toBe(`${B} · KW 52`);
      lesen.offen[0]({ wer: "KW 51" }); await flush();
      expect(await zeigt(Sonde, B, lesen)).toBe(`${B} · KW 52`);
    });
    it("clé AN — R28 : pendant la lecture de la nouvelle date, l'ancienne valeur n'est pas montrée sous elle", async () => {
      karte({ ...BASIS, [PJ]: "an" });
      const lesen = lecteur();
      await zeigt(Sonde, A, lesen);
      lesen.offen[0]({ wer: "KW 51" }); await flush();
      expect(await zeigt(Sonde, A, lesen)).toBe(`${A} · KW 51`);
      expect(await zeigt(Sonde, B, lesen)).toBe(`${B} · wird gelesen`);
      lesen.offen[1]({ wer: "KW 52" }); await flush();
      expect(await zeigt(Sonde, B, lesen)).toBe(`${B} · KW 52`);
    });
    it("clé AUS — le comportement d'aujourd'hui, tel quel : la valeur de la seconde à la fin, l'ancienne montrée pendant la lecture", async () => {
      karte(BASIS);
      const lesen = lecteur();
      await zeigt(Sonde, A, lesen);
      lesen.offen[0]({ wer: "KW 51" }); await flush();
      expect(await zeigt(Sonde, B, lesen)).toBe(`${B} · KW 51`);   // aujourd'hui : l'ancienne valeur sous la nouvelle date
      lesen.offen[1]({ wer: "KW 52" }); await flush();
      expect(await zeigt(Sonde, B, lesen)).toBe(`${B} · KW 52`);
    });
  });
}

describe("conceptPlanHolen / useConceptPlan (la semaine du plan)", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); PLAN.offen.length = 0; CR._conceptPlanSetzen(null); });
  afterEach(() => { vi.useRealTimers(); });
  const woche = (d) => (d && Array.isArray(d.weeks) && d.weeks[0] ? d.weeks[0].tag : null);

  it("clé AN — deux requêtes (KW 51 puis KW 52), la première résolue après la seconde : la seconde reçoit KW 52 ; le cache aussi", async () => {
    karte({ ...BASIS, [PJ]: "an" });
    vi.setSystemTime(new Date(`${A}T08:00:00Z`));
    const p1 = CR.conceptPlanHolen(A);
    await flush(); await new Promise((x) => setTimeout(x, 20)); await flush();
    vi.setSystemTime(new Date(`${B}T08:00:00Z`));
    const p2 = CR.conceptPlanHolen(B);
    expect(p2).not.toBe(p1);
    await flush(); await new Promise((x) => setTimeout(x, 20)); await flush();
    expect(PLAN.offen).toHaveLength(2);
    PLAN.offen[1]([tagFuerMontag(B)]);
    expect(woche(await p2)).toBe(tagFuerMontag(B));
    PLAN.offen[0]([tagFuerMontag(A)]);
    expect(woche(await p1)).toBe(tagFuerMontag(A));   // la première revient à son appelant…
    await flush();
    expect(woche(CR.conceptPlanCache())).toBe(tagFuerMontag(B));   // …mais n'écrit pas le cache de la semaine affichée
    vi.setSystemTime(new Date(`${A}T09:00:00Z`));
    expect(CR.conceptPlanCache()).toBe(null);   // la valeur d'une autre semaine n'est jamais rendue sous celle-ci
  });
  it("clé AN — le crochet : la semaine affichée seulement", async () => {
    karte({ ...BASIS, [PJ]: "an" });
    vi.setSystemTime(new Date(`${B}T08:00:00Z`));
    CR._conceptPlanSetzen({ weeks: [{ tag: "szene" }] });   // scène : posé sans semaine, rendu à toutes
    function Sonde() { const d = CR.useConceptPlan(true); return R.createElement("p", { "data-sonde": woche(d) || "wird gelesen" }); }
    expect(finden(await rendern(R.createElement(Sonde), R), "data-sonde")[0].props["data-sonde"]).toBe("szene");
  });
  it("clé AUS — aujourd'hui : la seconde requête reçoit la lecture en vol de la première (KW 51)", async () => {
    karte(BASIS);
    vi.setSystemTime(new Date(`${A}T08:00:00Z`));
    const p1 = CR.conceptPlanHolen(A);
    vi.setSystemTime(new Date(`${B}T08:00:00Z`));
    const p2 = CR.conceptPlanHolen(B);
    expect(p2).toBe(p1);
    await flush(); await new Promise((x) => setTimeout(x, 20)); await flush();
    expect(PLAN.offen).toHaveLength(1);
    PLAN.offen[0]([tagFuerMontag(A)]);
    expect(woche(await p2)).toBe(tagFuerMontag(A));
  });
});

describe("le jeton (règle pure)", () => {
  it("seul le dernier jeton tiré pose ; une valeur garde sa période ; jamais d'exception", async () => {
    const M = await import("../../../lib/hotfixPeriode1215.js");
    const k = M.jetonKasse();
    const j1 = k.ziehen(A), j2 = k.ziehen(B);
    expect(k.gilt(j1)).toBe(false);
    expect(k.gilt(j2)).toBe(true);
    expect(k.gilt(j2, A)).toBe(false);
    expect(k.gilt(null)).toBe(false);
    const st = M.periodeStand(j2, { wer: "KW 52" });
    expect(M.periodeWert(st, B)).toEqual({ wer: "KW 52" });
    expect(M.periodeWert(st, A)).toBe(null);
    expect(M.periodeWert({ wer: "ohne" }, A)).toEqual({ wer: "ohne" });
    expect(M.periodeWert(null, A)).toBe(null);
    expect(M.wocheVon("2026-12-20")).toBe("2026-12-14");
    expect(M.wocheVon("2026-12-21")).toBe("2026-12-21");
    expect(M.wocheVon("2026-03-29")).toBe("2026-03-23");   // dimanche du passage à l'heure d'été
    expect(M.wocheVon("kaputt")).toBe("kaputt");
    expect(M.wocheVon(null)).toBe("");
  });
  it("le cache par période : une lecture en vol d'une autre période n'est pas rendue ; une lecture tombée rend null", async () => {
    const M = await import("../../../lib/hotfixPeriode1215.js");
    const sp = M.periodeSpeicher();
    let r1; const p1 = sp.holen(A, () => new Promise((x) => { r1 = x; }));
    const p2 = sp.holen(B, async () => "B");
    expect(await p2).toBe("B");
    r1("A");
    expect(await p1).toBe("A");
    expect(sp.wert(B)).toBe("B");
    expect(sp.wert(A)).toBe(null);
    expect(await sp.holen(B, async () => "B2", { frischMs: 60000 })).toBe("B");   // frais : pas de relecture
    expect(await sp.holen(A, async () => { throw new Error("tombé"); })).toBe(null);
    expect(sp.wert(B)).toBe("B");
  });
});
