// 14.11.2026 · P3 P122 (train 42, couloir C-PLAN-a) — AUDIT PROD 06.11 § 3.2 :
// « chaque sauvegarde du plan relit la semaine entière avant d'écrire ».
//
// Ce que l'audit mesure : la file d'écriture part après 400 ms sans frappe et
// appelle `writeWeekZusammengefuehrt`, qui relit la semaine. Cette relecture
// est la CONDITION de la fusion (W2, clause 241 ②, n°428) : on ne l'enlève
// pas. Ce qu'on enlève, c'est la SECONDE lecture faite dans la même foulée,
// la copie KV (jusqu'à 81 Ko), alors que le rapprochement a déjà eu lieu au
// chargement et que le serveur réécrit cette copie dans la MÊME transaction
// que l'écriture (§ 3.9).
//
// Donc, sous l'interrupteur `plan:schreiben_eine_lesung` = "ein" :
//   · la sauvegarde lit les tables SEULES — une requête de moins et jusqu'à
//     81 Ko de moins par pause de frappe ;
//   · la lecture ordinaire (chargement, écrans) n'est PAS touchée ;
//   · rien n'est sauté quand une panne de la copie KV est connue.
// AUS (défaut) : tout se passe exactement comme avant. Ce banc le mesure aussi.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => {
  const f = { aufrufe: [], antworten: {} };
  f.client = {
    rpc: async (nom, args) => {
      f.aufrufe.push({ nom, args });
      const a = f.antworten[nom];
      return typeof a === "function" ? a(args) : { data: a, error: null };
    },
    from: (table) => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => (table === "app_config" ? { data: { value: { planung: "tables" } }, error: null } : { data: null, error: null }) }) }),
    }),
    auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }), getSession: async () => ({ data: { session: null }, error: null }) },
  };
  return f;
});
vi.mock("../../supabase.js", () => ({ supabase: faux.client }));
// 25.12 : une semaine vide fait demander « plan_da » (171c7bcc1c3) pendant que la sauvegarde lit : deux import() du même faux module à la fois, et
// vitest rend alors le VRAI au second (sa limite, écrite dans son code). Le vrai module reçoit donc le même client : la sauvegarde lit toujours nos tables.
vi.mock("@supabase/supabase-js", () => ({ createClient: () => faux.client }));

const TAG = "30.11-06.12.26";
let store, kvGets, P, S, W, B;

async function laden({ schalter = null } = {}) {
  store = { "v2:read_from": "tables" }; kvGets = [];
  globalThis.localStorage = {
    getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; },
    key: (i) => Object.keys(store)[i] ?? null, get length() { return Object.keys(store).length; },
  };
  globalThis.window = {
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, location: { search: "", hostname: "localhost" },
    storage: {
      kontoId() { return null; },
      async get(key) { kvGets.push(key); return null; }, async kopf() { return { version: null, am: null, da: false }; },   // P122 v2 (19.11) : la tête de la copie KV (ici absente, comme sa lecture)
      async set() { return { version: 1 }; },
      subscribe() { return () => {}; },
    },
  };
  vi.resetModules();
  S = await import("../../lib/storage.js"); S.setDemo(false);
  B = await import("../../data/backendFlag.js");
  B._readFromFuerBank({ planung: "tables", ...(schalter || {}) });
  P = await import("../../data/repositories/planung.js");
  W = await import("../../lib/woche.js");
}
function woche() {
  const b = W.emptyBlock(); b.titles[0] = "Baustelle Lenteur";
  return { tag: TAG, monday: new Date(2026, 10, 30).toISOString(), blocks: [b] };
}
const kvWochenLesungen = () => kvGets.filter((k) => k === "plan:week:" + TAG).length;

beforeEach(() => {
  faux.aufrufe = []; faux.antworten = {};
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
});
afterEach(() => { delete globalThis.localStorage; delete globalThis.window; vi.restoreAllMocks(); });

describe("P122 · § 3.2 — la sauvegarde ne relit pas DEUX fois la semaine", () => {
  it("l'interrupteur est AUS par défaut, et il se lit sans réseau", async () => {
    await laden();
    expect(P.PLAN_SCHREIBEN_EINE_LESUNG).toBe("plan:schreiben_eine_lesung");
    expect(P.planSchreibenEineLesungAn(), "AUS tant que rien ne l'allume").toBe(false);
  });

  it("AUS : la sauvegarde relit la copie KV — l'app d'aujourd'hui, inchangée", async () => {
    await laden();
    await P.planungRepository.readWeek(TAG).catch(() => {});   // sans base de confiance, pas de fusion (n°428) : l'écran a d'abord lu
    kvGets.length = 0;
    faux.aufrufe.length = 0;
    await P.planungRepository.writeWeekZusammengefuehrt(TAG, woche()).catch(() => {});
    expect(faux.aufrufe.map((x) => x.nom), "la sauvegarde a lu les tables").toContain("plan_woche_lesen");
    expect(kvWochenLesungen(), "la copie KV est relue, comme avant").toBeGreaterThan(0);
  });

  it("EIN, la semaine EST dans les tables : la copie KV n'est plus relue", async () => {
    await laden({ schalter: { "plan:schreiben_eine_lesung": "an" } });
    expect(P.planSchreibenEineLesungAn()).toBe(true);
    const W2 = await import("../../lib/woche.js");
    faux.antworten.plan_woche_lesen = { woche: W2.packWeek(woche()), gelesen: null };   // les tables RENDENT la semaine : c'est le seul cas où le KV se saute
    await P.planungRepository.readWeek(TAG).catch(() => {});   // même départ que le cas AUS : l'écran a lu, la base est posée
    kvGets.length = 0;
    faux.aufrufe.length = 0;
    await P.planungRepository.writeWeekZusammengefuehrt(TAG, woche()).catch(() => {});
    expect(faux.aufrufe.map((x) => x.nom), "la sauvegarde a lu les tables").toContain("plan_woche_lesen");
    expect(kvWochenLesungen(), "plus de seconde lecture par pause de frappe").toBe(0);
  });

  it("EIN, mais la semaine n'est PAS dans les tables : la copie KV est lue quand même (relecture a2-droits ①)", async () => {
    // Sans cette garde, les tables rendent null, la copie KV n'est pas lue, la
    // base de la fusion devient null — et la sauvegarde suivante peut écraser
    // la semaine que seul le KV portait. On ne saute donc la copie KV QUE si
    // les tables ont vraiment rendu la semaine.
    await laden({ schalter: { "plan:schreiben_eine_lesung": "an" } });
    await P.planungRepository.readWeek(TAG).catch(() => {});
    kvGets.length = 0;
    faux.aufrufe.length = 0;
    await P.planungRepository.writeWeekZusammengefuehrt(TAG, woche()).catch(() => {});
    expect(faux.aufrufe.map((x) => x.nom), "la sauvegarde a lu les tables").toContain("plan_woche_lesen");
    expect(kvWochenLesungen(), "tables vides → la copie KV est lue, comme avant").toBeGreaterThan(0);
  });

  it("EIN : la lecture ORDINAIRE n'est pas touchée (chargement, écrans)", async () => {
    await laden({ schalter: { "plan:schreiben_eine_lesung": "an" } });
    await P.planungRepository.readWeek(TAG).catch(() => {});
    expect(kvWochenLesungen(), "le chargement rapproche toujours les deux formes").toBeGreaterThan(0);
  });
});
