// ============================================================
//  PR-verw-l-04 (11.11.2026, l-revue-b) — CE QU'UNE NAISSANCE DU planFolger
//  COÛTE AU DÉMARRAGE, MESURÉ.
//
//  SIGNALÉ (M2, profils Fuhrpark et Kraftstoff) : au démarrage, sans aucun
//  geste, `state:dokumente` est relu EN ENTIER (≈ 8 Mo). Chaîne donnée :
//  App.jsx:1379 → planFolger.js (`fuehreNach`) → ablage.nachfuehren → lies().
//
//  MESURÉ ICI, catalogue gras (> 1 Mo), passage de CHARGEMENT (`anlass:
//  "laden"`), têtes servies par la porte du serveur :
//   ② rien à faire naître  → ZÉRO octet de catalogue (R3.5 tient : le
//      comparatif juge sur les têtes, `nurGeburt` tient les chaînes) ;
//   ① une fiche manque     → UNE lecture, le catalogue entier ;
//   ③ cinq fiches manquent → UNE lecture aussi (le cliché du passage,
//      R3.5.5, tient d'une naissance à l'autre).
//
//  LE JUGEMENT est donc déjà sur les têtes ; ce qui reste sur le catalogue
//  entier est l'ÉCRITURE : `sSet(clé, listeEntière, { dok })` porte la valeur
//  entière (storage.js : « MEM, file, version, miroir portent la valeur
//  entière »), et il n'existe aucune porte, dans src/lib/dokument/**, qui
//  ajoute UNE fiche à une clé-liste sans la tenir tout entière. Le remède
//  n'est pas ici : il est dans src/lib/storage.js (FAUTE routée).
//
//  Ce banc garde les deux choses qui, elles, sont à nous : ② le passage sans
//  naissance ne doit RIEN lire, et ③ le coût ne doit jamais redevenir « une
//  lecture PAR naissance » (23 naissances sur le plan de démonstration).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const RPC = vi.hoisted(() => ({ stand: null }));
vi.mock("../../../supabase.js", () => ({
  supabase: { rpc: async (fn) => {
    if (fn === "dokumente_koepfe_stand_lesen") return RPC.stand;
    return { data: null, error: { code: "PGRST202" }, status: 404 };
  } },
}));
vi.mock("../../rechte.js", async (orig) => ({ ...(await orig()), rechteGeladen: () => true, hatRecht: () => true }));
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const KEY = "state:dokumente";
let W;
async function aufbauen() {
  const lager = new Map(); const gets = [];
  W = {
    gets,
    st: {
      kontoId() { return null; },
      async get(k) { const z = lager.get(k); gets.push({ k, n: z ? String(z.value).length : 0 }); return z ? { value: z.value, version: z.version, da: true } : null; },
      async set(k, v) { const z = lager.get(k); lager.set(k, { value: v, version: (z ? z.version : 0) + 1 }); return { version: lager.get(k).version }; },
      subscribe() { return () => {}; },
    },
    legen: (k, w) => lager.set(k, { value: JSON.stringify(w), version: (lager.get(k)?.version || 0) + 1 }),
    lesen: (k) => { const z = lager.get(k); return z ? JSON.parse(z.value) : null; },
  };
  const m = new Map();
  vi.stubGlobal("window", { storage: W.st });
  vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } });
  vi.resetModules();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  const S = await import("../../storage.js");
  S.setDemo(false);
  // 23.12.2026 : gelesene, leere Schalterkarte (alles AUS) ; ungelesen hält der planFolger an (planfolger-ohne-schalterkarte-1223.test.js)
  (await import("../../../data/backendFlag.js"))._readFromFuerBank({});
  return S;
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); RPC.stand = null; });

const katalogOktette = () => W.gets.filter((g) => g.k === KEY).reduce((s, g) => s + g.n, 0);
const katalogLesungen = () => W.gets.filter((g) => g.k === KEY).length;

//  Un catalogue GRAS : ce qui pèse dans une vraie fiche, ce sont les `tabellen`
//  — et `dokumentKopf` les retire, donc les têtes restent petites, comme en vrai.
const FUELLUNG = "x".repeat(6000);
const fett = (d) => ({ ...d, tabellen: { ...(d.tabellen || {}), __last: Array.from({ length: 12 }, (_, i) => ({ i, text: FUELLUNG })) } });

async function postenMitPlan({ von = "Petra Plan" } = {}) {
  const { setVerlaufAkteur } = await import("../../verlauf.js");
  const { setSchreibRechteAktuell } = await import("../../roles.js");
  setSchreibRechteAktuell(null);
  setVerlaufAkteur({ name: von, drole: "master" });
  return {
    ablage: (await import("../ablage.js")).dokumentAblage,
    planFolgenAufGeraet: (await import("../planFolger.js")).planFolgenAufGeraet,
    dokumentKopf: (await import("../koepfe.js")).dokumentKopf,
  };
}
const laden = (m, data) => m.planFolgenAufGeraet(data, { ablage: m.ablage, von: "Petra Plan", wer: "P-Dispo|dispo", anlass: "laden", lager: null, kopf: () => null, darf: () => true, rechteFrist: 0 });

describe("PR-verw-l-04 — ce qu'une naissance du planFolger lit au démarrage", () => {
  //  Un catalogue né du plan : l'état normal d'une base déjà ouverte une fois.
  async function katalogAusDemPlan() {
    await aufbauen();
    const m = await postenMitPlan();
    RPC.stand = { data: { liste: [], n: 0, version: 0, am: null }, error: null, status: 200 };
    const data = (await import("../../demoData.js")).demoData();
    await laden(m, data);
    return { katalog: W.lesen(KEY) || [], data };
  }

  //  Un POSTE NEUF (rien en mémoire), le catalogue gras au serveur, `weg` fiches retirées.
  async function passage(weg) {
    const { katalog, data } = await katalogAusDemPlan();
    expect(katalog.length, "le plan a bien donné un catalogue").toBeGreaterThan(1);
    const ohne = katalog.map(fett).filter((_, i) => !weg.includes(i));
    expect(JSON.stringify(ohne).length, "catalogue > 1 Mo").toBeGreaterThan(1024 * 1024);
    await aufbauen();
    W.legen(KEY, ohne);
    const m = await postenMitPlan();
    RPC.stand = { data: { liste: ohne.map(m.dokumentKopf), n: ohne.length, version: 1, am: new Date().toISOString() }, error: null, status: 200 };
    W.gets.length = 0;
    const b = await laden(m, data);
    const r = { geboren: b.ln.angelegt.length + b.checkliste.angelegt.length, gehalten: b.gehalten, lectures: katalogLesungen(), octets: katalogOktette() };
    globalThis.process.stdout.write(`\n[PR-verw-l-04] manquantes=${weg.length} naissances=${r.geboren} gehalten=${r.gehalten} lectures=${r.lectures} octets=${r.octets}\n`);
    return r;
  }

  it("② rien à faire naître : le catalogue n'est pas lu du tout", async () => {
    const r = await passage([]);
    expect(r.geboren).toBe(0);
    expect(r.gehalten).toBeGreaterThan(1);
    expect(r.octets, "le jugement est sur les têtes").toBe(0);
  }, 120000);

  it("① une fiche manque : le catalogue est lu, et UNE seule fois", async () => {
    const r = await passage([0]);
    expect(r.geboren).toBe(1);
    expect(r.lectures, "jamais plus d'une lecture par passage").toBeLessThanOrEqual(1);
  }, 120000);

  it("③ cinq fiches manquent : toujours pas une lecture PAR naissance", async () => {
    const r = await passage([0, 3, 6, 9, 12]);
    expect(r.geboren).toBe(5);
    expect(r.lectures, "le cliché du passage tient d'une naissance à l'autre").toBeLessThanOrEqual(1);
  }, 120000);
});
