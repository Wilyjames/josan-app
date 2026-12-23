// ============================================================
//  K3-LN-MITTEL · 30.10.2026 (Audit 12-6, 12-8) — le planFolger et le réseau.
//
//  12-8 — Quand la lecture des TÊTES tombe (réseau, 5xx), le planFolger
//  retombait sur le catalogue ENTIER `state:dokumente` (≈ 8 Mo, planFolger.js)
//  au démarrage. Désormais il NE MESURE PAS (`nichtGemessen`) : le passage
//  est sauté, son anlass reste pour le suivant (`planAnlassBleibt`). Le menu
//  garde son repli ; un serveur d'avant la porte (404) aussi — sans lui, le
//  planFolger ne tournerait plus jamais là-bas.
//
//  12-6 — « la marque einmalJeTab est consommée avant l'écriture ; une
//  naissance qui tombe (hors ligne, 5xx) n'est plus retentée ». Mesuré dans
//  le code : une naissance (`ohneGeste` AVEC sa fiche) qui tombe sur le
//  réseau part EN FILE (storage.js, R3.5.5) et repart seule ; seul un refus de
//  droit sort de la file (R3.5.5 ④, voulu). La marque ne coûte donc rien :
//  ce banc le fixe, au lieu de changer la règle « une fois par onglet » que
//  r35-planfolger-auf-koepfen ③ tient pour les délais serveur.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const RPC = vi.hoisted(() => ({ stand: null, alt: null, aufrufe: [] }));
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (fn) => {
    RPC.aufrufe.push(fn);
    if (fn === "dokumente_koepfe_stand_lesen") return RPC.stand;
    if (fn === "dokumente_koepfe_lesen") return RPC.alt;
    return { data: null, error: { code: "PGRST202" }, status: 404 };
  } },
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

let W;
async function aufbauen({ netzWeg = false } = {}) {
  const lager = new Map(); const gets = [];
  W = {
    gets,
    st: {
      kontoId() { return null; },
      async get(k) { gets.push(k); const z = lager.get(k); return z ? { value: z.value, version: z.version, da: true } : null; },
      async set(k, v) {
        if (netzWeg) throw new TypeError("Failed to fetch");
        const z = lager.get(k); lager.set(k, { value: v, version: (z ? z.version : 0) + 1 }); return { version: lager.get(k).version };
      },
      subscribe() { return () => {}; },
    },
    legen: (k, w) => lager.set(k, { value: JSON.stringify(w), version: (lager.get(k)?.version || 0) + 1 }),
  };
  const m = new Map();
  vi.stubGlobal("window", { storage: W.st });
  vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } });
  vi.resetModules();
  const S = await import("../storage.js");
  S.setDemo(false);
  // 23.12.2026 : gelesene, leere Schalterkarte (alles AUS) ; ungelesen hält der planFolger an (planfolger-ohne-schalterkarte-1223.test.js)
  (await import("../../data/backendFlag.js"))._readFromFuerBank({});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  return { S, K: await import("../dokument/koepfe.js") };
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); RPC.stand = null; RPC.alt = null; RPC.aufrufe = []; });

const ROH = [{ id: "a", vorlage: "V", felder: { anr: "A" } }];
const katalogGelesen = () => W.gets.filter((k) => k === "state:dokumente").length;
const FUENFHUNDERT = { data: null, error: { code: "57014", message: "statement timeout" }, status: 500 };

describe("Audit 12-8 — la tête tombe : le planFolger ne lit pas le catalogue entier", () => {
  it("porte unique en 5xx : le planFolger rend « koepfe_ausgefallen », zéro lecture du catalogue", async () => {
    const { K } = await aufbauen();
    W.legen("state:dokumente", ROH); RPC.stand = FUENFHUNDERT;
    await expect(K.koepfeFuerPlanFolger()).rejects.toMatchObject({ code: K.KOEPFE_AUSGEFALLEN });
    expect(katalogGelesen()).toBe(0);
  });

  it("serveur d'avant la porte unique, mais l'ancienne porte en 5xx : même réponse", async () => {
    const { K } = await aufbauen();
    W.legen("state:dokumente", ROH);
    RPC.stand = { data: null, error: { code: "PGRST202" }, status: 404 }; RPC.alt = FUENFHUNDERT;
    await expect(K.koepfeFuerPlanFolger()).rejects.toMatchObject({ code: K.KOEPFE_AUSGEFALLEN });
    expect(katalogGelesen()).toBe(0);
  });

  it("un REFUS de droit ou une réponse invalide n'est pas une panne : le planFolger garde le catalogue (K3-PRÜFER-D ②)", async () => {
    // Une Dispo qui écrit le plan sans lire la porte des têtes dérivait avant par le catalogue ; elle le fait encore.
    for (const antwort of [
      { data: null, error: { code: "42501", message: "permission denied" }, status: 403 },
      { data: { quatsch: true }, error: null, status: 200 },
    ]) {
      const { K } = await aufbauen();
      W.legen("state:dokumente", ROH); RPC.stand = antwort;
      expect((await K.koepfeFuerPlanFolger()).map((d) => d.id)).toEqual(["a"]);
      expect(katalogGelesen()).toBe(1);
    }
    // l'ancienne porte refusée (403) : pareil
    const { K } = await aufbauen();
    W.legen("state:dokumente", ROH);
    RPC.stand = { data: null, error: { code: "PGRST202" }, status: 404 };
    RPC.alt = { data: null, error: { code: "42501" }, status: 403 };
    expect((await K.koepfeFuerPlanFolger()).map((d) => d.id)).toEqual(["a"]);
  });

  it("408, 429 et une exception réseau comptent comme panne", async () => {
    for (const antwort of [{ data: null, error: { code: "408" }, status: 408 }, { data: null, error: { code: "429" }, status: 429 }]) {
      const { K } = await aufbauen();
      W.legen("state:dokumente", ROH); RPC.stand = antwort;
      await expect(K.koepfeFuerPlanFolger()).rejects.toMatchObject({ code: K.KOEPFE_AUSGEFALLEN });
      expect(katalogGelesen()).toBe(0);
    }
  });

  it("le menu garde son repli ; un serveur sans aucune porte des têtes (404, 404) aussi", async () => {
    const { K } = await aufbauen();
    W.legen("state:dokumente", ROH); RPC.stand = FUENFHUNDERT;
    expect((await K.dokumenteKoepfe()).map((d) => d.id)).toEqual(["a"]);
    expect(katalogGelesen()).toBe(1);
    const zwei = await aufbauen();
    W.legen("state:dokumente", ROH);
    RPC.stand = { data: null, error: { code: "PGRST202" }, status: 404 };
    RPC.alt = { data: null, error: { code: "PGRST202" }, status: 404 };
    expect((await zwei.K.koepfeFuerPlanFolger()).map((d) => d.id)).toEqual(["a"]);
  });

  it("le passage sur l'appareil : têtes tombées → nichtGemessen, l'anlass « plan » reste", async () => {
    const { S } = await aufbauen();
    W.legen("state:dokumente", ROH); RPC.stand = FUENFHUNDERT;
    // les droits sont là (sinon le passage s'arrête avant les têtes, pour une autre raison)
    vi.doMock("../rechte.js", async (orig) => ({ ...(await orig()), rechteGeladen: () => true, hatRecht: () => true }));
    const { planFolgenAufGeraet, planAnlassBleibt } = await import("../dokument/planFolger.js");
    const PLANFOLGER_ABGLEICH = Symbol.for("josan.dokumentAblage.nachfuehrenAbgleich");
    S.setDemo(false);
    const nachfuehren = vi.fn(async () => ({ art: "unveraendert" }));
    const ablage = { nachfuehren, [PLANFOLGER_ABGLEICH]: async () => null };
    const b = await planFolgenAufGeraet({ weeks: [{ tag: "x", blocks: [] }] }, {
      ablage, wer: "P-Dispo|dispo", lager: null, kopf: () => null, darf: () => true, rechteFrist: 0 });
    expect(b.nichtGemessen).toBe(true);
    expect(b.koepfeAusgefallen).toBe(true);
    expect(planAnlassBleibt("plan", b)).toBe(true);
    expect(nachfuehren).not.toHaveBeenCalled();
    expect(katalogGelesen()).toBe(0);
    // Audit 12-10 : le passage qui ne mesure rien le dit au diagnostic, une fois par onglet
    const { getFehler } = await import("../../modules/diagnose/errorLog.js");
    const zeilen = () => getFehler().filter((f) => f.kategorie === "planfolger");
    expect(zeilen()).toHaveLength(1);
    expect(zeilen()[0]).toMatchObject({ typ: "warnung" });
    expect(zeilen()[0].message).toContain("Dokument-Köpfe nicht lesbar");
    await planFolgenAufGeraet({ weeks: [{ tag: "x", blocks: [] }] }, {
      ablage, wer: "P-Dispo|dispo", lager: null, kopf: () => null, darf: () => true, rechteFrist: 0 });
    expect(zeilen()).toHaveLength(1);
  });
});

describe("Audit 12-6 — une naissance qui tombe sur le réseau part en file", () => {
  it("dépôt sans geste AVEC sa fiche, réseau coupé : en file, rien de jeté", async () => {
    const { S } = await aufbauen({ netzWeg: true });
    const dok = { id: "dok-geburt", vorlage: "V", version: 1 };
    await S.sSet("state:dokumente", [dok], { dok, ohneGeste: true }).catch(() => {});
    expect(S.ausstehendeSchreibungen().map((x) => x.key)).toContain("state:dokumente");
  });
});
