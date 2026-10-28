// ============================================================
//  BANC · PERF WP3 (26.10.2026) — UNE SESSION AU REPOS NE RELIT PAS EN BOUCLE.
//
//  MESURÉ (staging, Admin en Disposition, 240 s sans un geste) :
//   85 × union du Postfach (state:notifv2 + state:notifstatus),
//   ~18 × sendeAlle/raeumeAuf des sentinelles à l'identique,
//   43 × verlaufListe avec la lecture par préfixe des tranches vives (2,5 Mo),
//   126 × GET foto:<id>, et une relecture TOTALE à chaque tranche vive écrite.
//  Chaque clause tient UNE de ces portes.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { waechterTor, sollSignatur } from "../../modules/notifications/waechterTor.js";
import { invalidierungFuer } from "../echtzeitAbgleich.js";
import { fotoLader } from "../fotoLader.js";

const lies = (p) => readFileSync(new URL("../../../" + p, import.meta.url), "utf8");
const warte = (ms = 0) => new Promise((r) => setTimeout(r, ms));

describe("① la porte des sentinelles", () => {
  it("un soll identique ne repart pas ; un soll neuf repart", async () => {
    const tor = waechterTor();
    let n = 0;
    const fn = async () => { n++; };
    expect(await tor.lauf(sollSignatur(["a"], ["a"]), fn)).toBe(true);
    expect(await tor.lauf(sollSignatur(["a"], ["a"]), fn)).toBe(false);
    expect(await tor.lauf(sollSignatur(["a"], ["a"]), fn)).toBe(false);
    expect(n).toBe(1);
    expect(await tor.lauf(sollSignatur(["a", "b"], ["a", "b"]), fn)).toBe(true);
    expect(n).toBe(2);
  });

  it("jamais deux tours en parallèle : les demandes du tour en cours se fondent en UNE", async () => {
    const tor = waechterTor();
    let parallel = 0, maxParallel = 0, n = 0;
    const fn = async () => { parallel++; maxParallel = Math.max(maxParallel, parallel); n++; await warte(5); parallel--; };
    const r = await Promise.all([tor.lauf("s1", fn), tor.lauf("s2", fn), tor.lauf("s3", fn), tor.lauf("s3", fn)]);
    expect(maxParallel).toBe(1);
    expect(n).toBe(2);                         // s1, puis la plus récente (s3)
    expect(r).toEqual([true, false, false, true]);
  });

  it("un tour échoué n'endort pas la sentinelle (S137-3 / S174-6)", async () => {
    const tor = waechterTor();
    let n = 0;
    await expect(tor.lauf("x", async () => { n++; throw new Error("réseau"); })).rejects.toThrow("réseau");
    expect(await tor.lauf("x", async () => { n++; })).toBe(true);
    expect(n).toBe(2);
  });

  it("une signature identique se ressaisit après le délai de rattrapage", async () => {
    let t = 0;
    const tor = waechterTor({ nachlaufMs: 1000, jetztMs: () => t });
    let n = 0;
    await tor.lauf("x", async () => { n++; });
    t = 999; await tor.lauf("x", async () => { n++; });
    t = 1000; await tor.lauf("x", async () => { n++; });
    expect(n).toBe(2);
  });

  it("les sentinelles passent toutes par la porte", () => {
    for (const p of ["src/modules/fuhrpark/components/FuhrparkWaechter.jsx",
      "src/modules/kraftstoff/components/KraftstoffWaechter.jsx",
      "src/modules/abwesenheit/components/AbwesenheitWaechter.jsx",
      "src/modules/unterkunft/components/UnterkunftWaechter.jsx",
      "src/modules/kraftstoff/components/VerbrauchWoche.jsx"]) {
      const src = lies(p);
      expect(src, p).toMatch(/waechterTor\(\)/);
      // chaque `raeumeAuf` vit à l'intérieur d'un tour de porte
      const tours = src.split(/\.lauf\(sollSignatur\(/).length - 1;
      expect(tours, p).toBeGreaterThan(0);
    }
  });
});

describe("② l'union du Postfach a sa propre racine", () => {
  it("elle n'est plus sous `notifications`, et ses deux sources la relancent", async () => {
    const pf = lies("src/modules/notifications/postfach.js");
    expect(pf).not.toMatch(/queryKey:\s*\["notifications",\s*"postfach",\s*"union"\]/);
    expect(pf).toMatch(/queryKey:\s*POSTFACH_UNION_QK/);
    const { POSTFACH_UNION_QK } = await import("../../modules/notifications/postfach.js");
    expect(POSTFACH_UNION_QK[0]).not.toBe("notifications");
    for (const k of ["state:notifv2", "state:notifstatus"]) {
      const r = invalidierungFuer({ tout: false, keys: [k] });
      expect(r.alle).toBe(false);
      expect(r.queryKeys).toContainEqual(POSTFACH_UNION_QK);
    }
  });

  it("une écriture LOCALE d'une source la relance une fois par rafale ; une autre clé, jamais", async () => {
    vi.resetModules();
    const storage = await import("../storage.js");
    storage.setDemo(true);
    const { unionHorcherSetzen, POSTFACH_UNION_QK } = await import("../../modules/notifications/postfach.js");
    const aufrufe = [];
    const qc = { invalidateQueries: (o) => aufrufe.push(o.queryKey) };
    const ab = unionHorcherSetzen({ qc, rafaleMs: 10 });
    try {
      await storage.sSet("state:material", { x: 1 });
      await warte(25);
      expect(aufrufe).toEqual([]);
      await storage.sSet("state:notifv2", []);
      await storage.sSet("state:notifstatus", {});
      await storage.sSet("state:notifv2", [{ id: "a" }]);
      await warte(25);
      expect(aufrufe).toEqual([POSTFACH_UNION_QK]);
    } finally { ab(); storage.setDemo(false); }
  });
});

describe("③ le temps réel : une tranche vive n'est plus une clé inconnue", () => {
  it("`state:eventlog_tag_<jour>` relance le Verlauf, et rien d'autre", () => {
    const r = invalidierungFuer({ tout: false, keys: ["state:eventlog_tag_2026-10-25", "state:eventlog", "state:kaskade_journal"] });
    expect(r).toEqual({ alle: false, queryKeys: [["eventlog"]] });
  });
  it("une clé vraiment inconnue garde le comportement d'avant", () => {
    // W2 P04 (26.10.2026) : `state:material` a désormais ses lecteurs (carte générée) ;
    // seule une clé que le code ne nomme nulle part reste inconnue.
    // 28.10.2026 · EXT-31 P04 (Entscheid Koordinator #38) : une clé inconnue ne relit plus tout — sa famille ou rien ; `tout` relit tout.
    expect(invalidierungFuer({ tout: false, keys: ["state:w2_nirgends_genannt"] })).toEqual({ alle: false, queryKeys: [] });
  });
});

describe("④ verlaufListe garde les tranches vives entre deux écritures", () => {
  let alterWindow, daten, praefixe, gets;
  beforeEach(() => {
    alterWindow = globalThis.window;
    daten = new Map(); praefixe = 0; gets = 0;
    const trier = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
    globalThis.window = {
      storage: {
        PRAEFIX_MAX: 20000,
        async get(key) { gets++; const r = daten.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
        async set(key, value) {
          const r = daten.get(key); const v = ((r && r.version) || 0) + 1;
          daten.set(key, { value, version: v }); return { version: v };
        },
        async getPraefix(praefix) {
          praefixe++;
          const e = [...daten.entries()].filter(([k]) => k.startsWith(praefix)).sort(trier);
          return { zeilen: e.map(([k, r]) => ({ key: k, value: r.value })), abgeschnitten: false };
        },
      },
      addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; },
    };
  });
  afterEach(() => { if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow; });

  const serveur = (k, w) => daten.set(k, { value: JSON.stringify(w), version: 3 });

  it("sans la garde (hors app) : chaque appel relit le préfixe, comme avant", async () => {
    vi.resetModules();
    const storage = await import("../storage.js"); storage.setDemo(false);
    const { verlaufListe } = await import("../verlauf.js");
    serveur("state:eventlog", [{ id: "h", ts: "2026-10-26T08:00:00.000Z" }]);
    serveur("state:eventlog_tag_2026-10-25", [{ id: "g", ts: "2026-10-25T08:00:00.000Z" }]);
    await verlaufListe(); await verlaufListe();
    expect(praefixe).toBe(2);
  });

  it("avec la garde : UNE lecture du préfixe ; la tranche du jour reste relue ; une écriture de tranche l'oublie", async () => {
    vi.resetModules();
    const storage = await import("../storage.js"); storage.setDemo(false);
    const V = await import("../verlauf.js");
    serveur("state:eventlog", [{ id: "h", ts: "2026-10-26T08:00:00.000Z" }]);
    serveur("state:eventlog_tag_2026-10-25", [{ id: "g", ts: "2026-10-25T08:00:00.000Z" }]);
    V.verlaufScheibenCache(true);
    try {
      const a = await V.verlaufListe();
      const gets0 = gets;
      const b = await V.verlaufListe();
      const c = await V.verlaufListe("planung");
      expect(praefixe).toBe(1);
      expect(gets).toBeGreaterThan(gets0);              // `state:eventlog` relu à chaque appel
      expect(a.map((e) => e.id)).toEqual(["h", "g"]);
      expect(b).toEqual(a);
      expect(c).toEqual([]);
      b[1].id = "muté";                                 // chacun sa copie
      expect((await V.verlaufListe()).map((e) => e.id)).toEqual(["h", "g"]);
      expect(praefixe).toBe(1);
      // une écriture LOCALE d'une tranche (rotation, paquet sorti) : relue
      await storage.sSet("state:eventlog_tag_2026-10-24", [{ id: "f", ts: "2026-10-24T08:00:00.000Z" }]);
      expect((await V.verlaufListe()).map((e) => e.id)).toEqual(["h", "g", "f"]);
      expect(praefixe).toBe(2);
      // une écriture DISTANTE, relayée par l'app
      serveur("state:eventlog_tag_2026-10-23", [{ id: "e", ts: "2026-10-23T08:00:00.000Z" }]);
      expect((await V.verlaufListe()).map((e) => e.id)).toEqual(["h", "g", "f"]);
      V.verlaufScheibenVergessen();
      expect((await V.verlaufListe()).map((e) => e.id)).toEqual(["h", "g", "f", "e"]);
      expect(praefixe).toBe(3);
    } finally { V.verlaufScheibenCache(false); }
  });

  it("l'app allume la garde et relaie les écritures distantes des tranches", () => {
    const app = lies("src/legacy/App.jsx");
    expect(app).toMatch(/verlaufScheibenCache\(true\)/);
    expect(app).toMatch(/startsWith\(EVENTLOG_TAG_PRAEFIX\)\)\)verlaufScheibenVergessen\(\)/);
  });
});

describe("⑤ les portraits : une lecture groupée, une fois par session", () => {
  it("dix avatars de trois hommes = UN aller-retour ; l'absence se retient", async () => {
    const appels = [];
    const lesen = async (keys) => { appels.push(keys); return { "foto:a": "data:a" }; };
    const cache = {};
    const holen = fotoLader(cache, { lesen, warteMs: 1, geschrieben: () => false });
    const r = await Promise.all(["a", "b", "c", "a", "b", "a", "c", "c", "b", "a"].map(holen));
    expect(appels).toEqual([["foto:a", "foto:b", "foto:c"]]);
    expect(r[0]).toBe("data:a"); expect(r[1]).toBe(null);
    expect(cache).toEqual({ a: "data:a", b: null, c: null });
    await holen("b"); await holen("a");
    expect(appels.length).toBe(1);
  });

  it("sa propre photo posée pendant la lecture n'est pas écrasée par la réponse", async () => {
    const cache = {};
    let geschrieben = false;
    const holen = fotoLader(cache, { warteMs: 1, geschrieben: () => geschrieben,
      lesen: async () => { cache.me = "neu"; geschrieben = true; return { "foto:me": "alt" }; } });
    expect(await holen("me")).toBe("neu");
    expect(cache.me).toBe("neu");
  });

  it("sGetViele : un aller-retour, la version de chaque clé retenue, l'absente rendue au repli", async () => {
    const alterWindow = globalThis.window;
    const daten = new Map([["foto:a", { value: JSON.stringify("data:a"), version: 4 }]]);
    let viele = 0, einzeln = 0;
    globalThis.window = { storage: {
      VIELE_MAX: 60,
      async get(k) { einzeln++; const r = daten.get(k); return r ? { ...r, da: true } : null; },
      async getViele(keys) { viele++; const o = {}; for (const k of keys) if (daten.has(k)) o[k] = { ...daten.get(k), da: true }; return o; },
      async set() { return {}; },
    }, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
    try {
      vi.resetModules();
      const storage = await import("../storage.js"); storage.setDemo(false);
      const r = await storage.sGetViele(["foto:a", "foto:b", "foto:a"], null);
      expect(r).toEqual({ "foto:a": "data:a", "foto:b": null });
      expect(viele).toBe(1); expect(einzeln).toBe(0);
      expect(storage.gelesenVersion("foto:a")).toEqual({ da: true, v: 4 });
      expect(storage.gelesenVersion("foto:b")).toEqual({ da: false, v: null });
    } finally { if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow; }
  });

  it("l'avatar passe par le chargeur", () => {
    const app = lies("src/legacy/App.jsx");
    expect(app).toMatch(/const fotoHolen=fotoLader\(FOTO\)/);
    expect(app).not.toMatch(/sGet\("foto:"\+id,null\)/);
  });
});

describe("⑥ la marque de rectification ne tombe qu'aux écritures du journal", async () => {
  it("journalSchluessel", async () => {
    const { journalSchluessel } = await import("../../components/RichtigstellungMarke.jsx");
    expect(journalSchluessel("state:eventlog")).toBe(true);
    expect(journalSchluessel("state:eventlog_tag_2026-10-25")).toBe(true);
    expect(journalSchluessel("state:eventlog_archiv_tag_2026-10-25T08")).toBe(true);
    expect(journalSchluessel("plan:praesenz:12.10-18.10.26")).toBe(false);
    expect(journalSchluessel("state:notifv2")).toBe(false);
  });
});
