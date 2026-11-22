// ============================================================
//  M3 NUIT 22.11 · « Dieser Kasten wurde gerade von jemand anderem geändert…
//  NICHT gespeichert » — alors que les deux écritures venaient du MÊME poste.
//  Interrupteur : read_from["planung:schreiben_eine_in_flug_1122"] = "an"
//  (fiche docs/schalter/planung-schreiben-eine-in-flug-1122.md).
//
//  Repris des bancs m4/hotfix-1115-plan-doppel (variante « renvoi ») et
//  m4/hotfix-1115-plan-doppel-perf (variante « file à tabellenSchreiben »),
//  adaptés à la prod 1b24a72e31 et à l'interrupteur.
//
//  LE DÉFAUT. `writeWeek` (persistAll, baustelleCascade, laufendeWoche…) part
//  HORS de la file `sSeriell` de `writeWeekZusammengefuehrt` et rejoint
//  `tabellenSchreiben` sans règle : deux écritures de la même semaine volent
//  ensemble avec les MÊMES empreintes, le serveur (CAS par Kasten) refuse la
//  seconde `kasten_geaendert`. Variante : une lecture partie AVANT ma propre
//  écriture revient APRÈS et remet des empreintes périmées — la saisie
//  suivante est refusée.
//
//  ROUGE sur la prod (①②③④). Témoins verts partout : ⑤ un AUTRE utilisateur
//  est toujours refusé, ⑥ AUS = la prod octet pour octet (mêmes appels, même
//  refus), ⑦ rien ne bloque l'écran (une écriture pendue ne retient pas les
//  autres semaines, ni la suivante au-delà de la borne).
//  Serveur en mémoire (CAS par empreinte). DONNÉES INVENTÉES, aucun réseau.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const srv = vi.hoisted(() => ({
  aufrufe: [], woche: {}, hash: {}, n: 0, imFlug: 0, maxImFlug: 0, beimErsten: null, langsameLesung: 0, haengt: null,
}));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      const tag = args && args.p_tag;
      srv.aufrufe.push({ nom, tag, gelesen: args && args.p_gelesen ? JSON.stringify(args.p_gelesen) : null, t: Date.now() });
      const g = () => ({ struktur: "s1", bloecke: [srv.hash[tag]] });
      if (nom === "plan_woche_lesen") {
        const stand = { woche: srv.woche[tag] || null, gelesen: srv.woche[tag] ? g() : null };   // l'état AU DÉPART de la lecture
        if (srv.langsameLesung) { const ms = srv.langsameLesung; srv.langsameLesung = 0; await new Promise((r) => setTimeout(r, ms)); }
        return { data: stand, error: null };
      }
      if (nom === "plan_woche_schreiben" || nom === "plan_woche_schreiben_zeile") {
        if (srv.haengt === tag) return new Promise(() => {});   // ⑦ : le réseau ne répond jamais
        srv.imFlug++; srv.maxImFlug = Math.max(srv.maxImFlug, srv.imFlug);
        if (srv.beimErsten) { const f = srv.beimErsten; srv.beimErsten = null; f(); }   // la 2e part PENDANT que la 1re vole (42 ms en prod)
        await new Promise((r) => setTimeout(r, 30));
        srv.imFlug--;
        const gelesen = args.p_gelesen && args.p_gelesen.bloecke ? args.p_gelesen.bloecke[0] : null;
        if (srv.woche[tag] && gelesen !== srv.hash[tag]) return { data: { ok: false, code: "kasten_geaendert", kaesten: [0], woche: srv.woche[tag], gelesen: g() }, error: null };
        srv.n++; srv.woche[tag] = args.p_woche; srv.hash[tag] = "h" + srv.n;
        return { data: { ok: true, kv: "server", woche: srv.woche[tag], gelesen: g() }, error: null };
      }
      return { data: null, error: null };
    },
    from: (table) => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => (table === "app_config" ? { data: { value: { planung: "tables" } }, error: null } : { data: null, error: null }) }) }),
      insert: async () => ({ data: null, error: null }),
    }),
  },
}));

const TAG = "23.11-29.11.26";
const TAG2 = "30.11-06.12.26";
const KLE = "planung:schreiben_eine_in_flug_1122";
let store, P, S, W, B;

async function laden({ an = false } = {}) {
  store = { "v2:read_from": "tables" };
  globalThis.localStorage = {
    getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; },
    key: (i) => Object.keys(store)[i] ?? null, get length() { return Object.keys(store).length; },
  };
  globalThis.window = {
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, location: { search: "", hostname: "localhost" },
    storage: {
      kontoId() { return null; },
      async get() { return null; }, async kopf() { return { version: null, am: null, da: false }; },
      async set() { return { version: 1 }; },
      subscribe() { return () => {}; },
    },
  };
  vi.resetModules();
  S = await import("../../lib/storage.js"); S.setDemo(false);
  B = await import("../../data/backendFlag.js");
  B._readFromFuerBank({ planung: "tables", ...(an ? { [KLE]: "an" } : {}) });
  P = await import("../../data/repositories/planung.js");
  W = await import("../../lib/woche.js");
}
function woche(tag = TAG) {
  const b = W.emptyBlock();
  b.titles[0] = "Musterstrecke";
  b.days = b.days.map((d) => ({ ...d, uhrzeit: "07:00 - 15:00", kunde: "Kunde A" }));
  return { tag, monday: new Date(2026, 10, tag === TAG ? 23 : 30).toISOString(), blocks: [b] };
}
const kopie = (x) => JSON.parse(JSON.stringify(x));
const schreibAufrufe = (tag = TAG) => srv.aufrufe.filter((a) => /^plan_woche_schreiben/.test(a.nom) && a.tag === tag);
// La 2e écriture part quand la 1re est AU SERVEUR (en vol) — la situation de la prod.
function zweimal(erste, zweite) {
  let p2 = null;
  srv.beimErsten = () => { p2 = zweite(); };
  const p1 = erste();
  const fertig = p1.catch(() => {}).then(() => (p2 ? p2.catch(() => {}) : null));
  return fertig.then(() => Promise.allSettled([p1, p2 || Promise.reject(new Error("2e jamais partie"))]));
}
const status = (r) => r.map((x) => (x.status === "rejected" ? (x.reason && (x.reason.code || x.reason.message)) : x.status));

beforeEach(() => {
  srv.aufrufe = []; srv.woche = {}; srv.hash = {}; srv.n = 0; srv.imFlug = 0; srv.maxImFlug = 0; srv.beimErsten = null; srv.langsameLesung = 0; srv.haengt = null;
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
});
afterEach(() => { delete globalThis.localStorage; delete globalThis.window; vi.restoreAllMocks(); });

async function start(opts) {
  await laden(opts);
  srv.woche[TAG] = W.packWeek(woche()); srv.hash[TAG] = "h0";
  srv.woche[TAG2] = W.packWeek(woche(TAG2)); srv.hash[TAG2] = "h0";
  return P.planungRepository.readWeek(TAG);
}

describe("M3 22.11 · AN — une seule écriture en vol par semaine", () => {
  it("① deux writeWeek directs de la même semaine qui se croisent : les deux passent, aucune Schicht perdue", async () => {
    const gelesen = await start({ an: true });
    const w1 = kopie(gelesen); w1.blocks[0].days[0].uhrzeit = "06:00 - 14:00";
    const w2 = kopie(w1); w2.blocks[0].days[1].uhrzeit = "06:00 - 14:00";
    const r = await zweimal(() => P.planungRepository.writeWeek(TAG, w1), () => P.planungRepository.writeWeek(TAG, w2));
    expect(status(r)).toEqual(["fulfilled", "fulfilled"]);
    const w = W.unpackWeek(srv.woche[TAG]);
    expect(w.blocks[0].days[0].uhrzeit).toBe("06:00 - 14:00");
    expect(w.blocks[0].days[1].uhrzeit).toBe("06:00 - 14:00");
  });

  it("② jamais deux écritures de la même semaine EN VOL ensemble ; la 2e part sur les empreintes NOUVELLES", async () => {
    const gelesen = await start({ an: true });
    const w1 = kopie(gelesen); w1.blocks[0].days[0].kunde = "Treffpunkt Nord";
    const w2 = kopie(w1); w2.blocks[0].days[1].kunde = "Treffpunkt Nord";
    await zweimal(() => P.planungRepository.writeWeek(TAG, w1), () => P.planungRepository.writeWeek(TAG, w2));
    expect(srv.maxImFlug).toBe(1);
    const s = schreibAufrufe();
    expect(s.length).toBe(2);
    expect(s[0].gelesen).not.toBe(s[1].gelesen);
  });

  it("③ l'écriture fusionnée de la file (writeWeekZusammengefuehrt) ET un writeWeek direct : aucun refus, aucune perte, pas de blocage", async () => {
    const gelesen = await start({ an: true });
    const w1 = kopie(gelesen); w1.blocks[0].days[3].uhrzeit = "05:00 - 13:00";
    const w2 = kopie(w1); w2.blocks[0].days[4].uhrzeit = "05:00 - 13:00";
    const t0 = Date.now();
    const r = await zweimal(() => P.planungRepository.writeWeekZusammengefuehrt(TAG, w1), () => P.planungRepository.writeWeek(TAG, w2));
    expect(status(r)).toEqual(["fulfilled", "fulfilled"]);
    expect(Date.now() - t0, "la file ne s'attend pas elle-même").toBeLessThan(3000);
    const w = W.unpackWeek(srv.woche[TAG]);
    expect(w.blocks[0].days[3].uhrzeit).toBe("05:00 - 13:00");
    expect(w.blocks[0].days[4].uhrzeit).toBe("05:00 - 13:00");
  });

  it("④ une lecture partie AVANT ma propre écriture revient APRÈS : elle ne remet pas les empreintes périmées, la saisie suivante passe", async () => {
    const gelesen = await start({ an: true });
    const w1 = kopie(gelesen); w1.blocks[0].days[0].kunde = "Erste Eingabe";
    // La lecture part PENDANT que mon écriture vole (état h0 au départ), revient 80 ms plus tard ;
    // l'écriture rend h1 (MA saisie) à 30 ms. (Partir pendant le vol évite aussi l'artefact des deux
    // import() simultanés d'un module simulé, cf. banc d'origine.)
    let lesung = null;
    srv.beimErsten = () => { srv.langsameLesung = 80; lesung = P.planungRepository.readWeek(TAG); };
    await P.planungRepository.writeWeek(TAG, w1);
    const spaet = await lesung;
    expect(spaet.blocks[0].days[0].kunde, "la lecture rendue porte ma saisie").toBe("Erste Eingabe");
    const w2 = kopie(spaet); w2.blocks[0].days[1].kunde = "Zweite Eingabe";
    await expect(P.planungRepository.writeWeek(TAG, w2)).resolves.toBeUndefined();
    const w = W.unpackWeek(srv.woche[TAG]);
    expect(w.blocks[0].days[0].kunde).toBe("Erste Eingabe");
    expect(w.blocks[0].days[1].kunde).toBe("Zweite Eingabe");
  });
});

describe("M3 22.11 · témoins (verts sur la prod comme sur la branche)", () => {
  it("⑤ AN : une vraie écriture d'un AUTRE utilisateur entre-temps → kasten_geaendert, rien n'est écrasé (la garde reste)", async () => {
    const gelesen = await start({ an: true });
    const w1 = kopie(gelesen); w1.blocks[0].days[0].kunde = "Meine Eingabe";
    await P.planungRepository.writeWeek(TAG, w1);
    const fremd = woche(); fremd.blocks[0].days[2].kunde = "Kollege";
    srv.woche[TAG] = W.packWeek(fremd); srv.hash[TAG] = "h-kollege";
    const w2 = kopie(w1); w2.blocks[0].days[1].kunde = "Noch eine Eingabe";
    await expect(P.planungRepository.writeWeek(TAG, w2)).rejects.toMatchObject({ code: "kasten_geaendert" });
    expect(W.unpackWeek(srv.woche[TAG]).blocks[0].days[2].kunde).toBe("Kollege");
  });

  it("⑤bis AN : un collègue écrit PENDANT que ma 1re écriture vole → la 2e est refusée kasten_geaendert", async () => {
    const gelesen = await start({ an: true });
    const w1 = kopie(gelesen); w1.blocks[0].days[0].kunde = "Meine Eingabe";
    const w2 = kopie(w1); w2.blocks[0].days[1].kunde = "Zweite";
    const r = await zweimal(() => P.planungRepository.writeWeek(TAG, w1).then((x) => { srv.n++; srv.hash[TAG] = "h-kollege"; return x; }), () => P.planungRepository.writeWeek(TAG, w2));
    expect(status(r)).toEqual(["fulfilled", "kasten_geaendert"]);
  });

  it("⑥ AUS (clé absente, ou autre valeur que \"an\") : la prod d'aujourd'hui — les deux partent ensemble, mêmes empreintes, la 2e refusée", async () => {
    for (const an of [false, "ein"]) {
      srv.aufrufe = []; srv.maxImFlug = 0;
      await laden();
      if (an) B._readFromFuerBank({ planung: "tables", [KLE]: an });
      srv.woche[TAG] = W.packWeek(woche()); srv.hash[TAG] = "h0";
      const gelesen = await P.planungRepository.readWeek(TAG);
      const w1 = kopie(gelesen); w1.blocks[0].days[0].uhrzeit = "06:00 - 14:00";
      const w2 = kopie(w1); w2.blocks[0].days[1].uhrzeit = "06:00 - 14:00";
      const r = await zweimal(() => P.planungRepository.writeWeek(TAG, w1), () => P.planungRepository.writeWeek(TAG, w2));
      expect(status(r)).toEqual(["fulfilled", "kasten_geaendert"]);
      expect(srv.maxImFlug).toBe(2);
      const s = schreibAufrufe();
      expect(s.length).toBe(2);
      expect(s[0].gelesen).toBe(s[1].gelesen);
      expect(srv.aufrufe.map((a) => a.nom)).toEqual(["plan_woche_lesen", "plan_woche_schreiben", "plan_woche_schreiben"]);
    }
  });

  it("⑦ AN, perf : une écriture pendue ne bloque ni une autre semaine, ni la suivante au-delà de la borne", async () => {
    const gelesen = await start({ an: true });
    if (typeof P._efFuerBank === "function") P._efFuerBank(60);
    await P.planungRepository.readWeek(TAG2);
    srv.haengt = TAG;
    const w1 = kopie(gelesen); w1.blocks[0].days[0].kunde = "pendue";
    P.planungRepository.writeWeek(TAG, w1).catch(() => {});        // ne revient jamais
    await new Promise((r) => setTimeout(r, 5));
    const t0 = Date.now();
    const andere = kopie(woche(TAG2)); andere.blocks[0].days[0].kunde = "andere Woche";
    await P.planungRepository.writeWeek(TAG2, andere);
    expect(Date.now() - t0, "une autre semaine part tout de suite").toBeLessThan(50);
    srv.haengt = null;
    const t1 = Date.now();
    const w2 = kopie(w1); w2.blocks[0].days[1].kunde = "danach";
    await P.planungRepository.writeWeek(TAG, w2).catch(() => {});
    expect(Date.now() - t1, "la suivante part au plus tard à la borne").toBeLessThan(1000);
    expect(schreibAufrufe(TAG).length).toBe(2);
  });
});
