// ============================================================
//  R34 · R1′ (Écran-Retest 3.4, Staging 87e8f555a) — le LN-Manager pose une
//  Rechnung : `plan_woche_schreiben` ne partait pas, et la console disait
//  « Keine Berechtigung: Rolle „lnb“ hat kein Schreibrecht „Einsatztabelle“ ».
//  CAUSE : `planRechtFehler` jugeait la colonne LN contre la COPIE KV
//  (`kv.readWeek`), pendant que la semaine était lue, fusionnée et écrite
//  depuis les TABLES. Tout écart entre les deux (copie absente, ou plus
//  pauvre) entrait dans la différence et faisait refuser un geste qui ne
//  touchait que rechnr / days.re.
//  RÈGLE : le droit se juge contre la MÊME semaine serveur que celle qu'on
//  fusionne et qu'on écrit.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], antworten: {} }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      const a = faux.antworten[nom];
      return { data: typeof a === "function" ? a(args) : a, error: null };
    },
  },
}));

import { planungRepository, FLAG_KEY } from "../repositories/planung.js";
import { packWeek, unpackWeek, emptyBlock } from "../../lib/woche.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const TAG = "26.10-01.11.26";
function woche() {
  const b = emptyBlock();
  b.titles[0] = "ECRAN-TEST";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: "DB InfraGO", anr: "A999001" };
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[0].funktion = "100"; b.pers[0].perDay[0].gemeldet = "M01 Jonas Weber";
  return { tag: TAG, monday: new Date(2026, 9, 26).toISOString(), blocks: [b] };
}
const GELESEN = { struktur: "s1", bloecke: ["h1"] };
let store;
const als = (drole) => setVerlaufAkteur(drole ? { name: "Test " + drole, drole } : null);

beforeEach(() => {
  store = {};
  globalThis.localStorage = {
    getItem: (k) => (k === FLAG_KEY ? "tables" : store[k] ?? null),
    setItem: (k, v) => { store[k] = v; },
    removeItem: (k) => { delete store[k]; },
  };
  faux.aufrufe = [];
  faux.antworten = {
    plan_woche_lesen: { woche: packWeek(woche()), gelesen: GELESEN, version: 3 },
    plan_woche_schreiben: (args) => ({ ok: true, version: 4, geschrieben: [0], woche: args.p_woche, gelesen: { struktur: "s1", bloecke: ["h2"] } }),
  };
  als("lnb");
});
afterEach(() => { als(null); delete globalThis.localStorage; });

const geschrieben = () => faux.aufrufe.filter((x) => x.nom === "plan_woche_schreiben").map((x) => unpackWeek(x.args.p_woche));

describe("R34 · R1′ — le droit du LN-Manager se juge contre la semaine qu'on écrit", () => {
  it("① tables font foi, copie KV ABSENTE : la Nr. + RE partent au serveur", async () => {
    const w = await planungRepository.readWeek(TAG, { basis: false });
    w.blocks[0].rechnr = "RE-VT2609-9007"; w.blocks[0].days[0].re = "X";
    await planungRepository.writeWeekZusammengefuehrt(TAG, w);
    const g = geschrieben();
    expect(g.length, "plan_woche_schreiben est appelé").toBe(1);
    expect(g[0].blocks[0].rechnr).toBe("RE-VT2609-9007");
  });

  it("② copie KV PÉRIMÉE (un autre client) : la Nr. part quand même, sans rien d'autre", async () => {
    const alt = woche(); alt.blocks[0].days[0].kunde = "Alter Kunde (KV)";
    store["plan:week:" + TAG] = JSON.stringify(packWeek(alt));
    const w = await planungRepository.readWeek(TAG);     // l'écran lit, base posée
    w.blocks[0].rechnr = "RE-VT2609-9007"; w.blocks[0].days[0].re = "X";
    await planungRepository.writeWeekZusammengefuehrt(TAG, w);
    const g = geschrieben().pop();
    expect(g && g.blocks[0].rechnr).toBe("RE-VT2609-9007");
  });

  it("③ la frontière tient : le LN-Manager qui change une heure est refusé, mot pour mot", async () => {
    const w = await planungRepository.readWeek(TAG, { basis: false });
    w.blocks[0].rechnr = "RE-1"; w.blocks[0].days[0].uhrzeit = "08:00 - 16:00";
    await expect(planungRepository.writeWeekZusammengefuehrt(TAG, w)).rejects.toThrow(/Keine Berechtigung.*Einsatztabelle/);
    expect(geschrieben()).toEqual([]);
  });

  it("④ une sauvegarde qui ne change rien n'est pas refusée (l'écran qui reprend la semaine écrite)", async () => {
    const w = await planungRepository.readWeek(TAG);
    const r = await planungRepository.writeWeekZusammengefuehrt(TAG, w);
    expect(r.gespeichert).toBe(false);
    expect(geschrieben()).toEqual([]);
  });
});
