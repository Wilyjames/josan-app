// ============================================================
//  Q8 · 13.12.2026 — LE MONDE DES GESTES DU MITARBEITER (banc de bout en bout).
//
//  Une base PGlite aux droits de PRODUCTION (m2-s-droits/_welt.js : toutes les
//  migrations, role_permissions de la prod, interrupteurs MA armés, privilèges
//  par défaut de la plateforme, AUCUN `supabaseTischrechte`), et le CLIENT RÉEL
//  par-dessus : src/supabase.js, src/lib/storage.js et les repositories, dont
//  seul `@supabase/supabase-js` est remplacé par la porte PostgREST jouée en SQL
//  (w4/_pglite-rest.js + k4/_glocke-rest.js), sous la session du compte courant.
//
//  Une SESSION = un graphe de modules neuf (vi.resetModules) pour UN compte de
//  KONTEN (ma = Anna Arndt, Mitarbeiter sans profil Dispo ; einsatzleiter, …).
//  `G.netzWeg` (booléen) : toute requête répond comme un réseau coupé (supabase-js
//  rend `{ error: { message: "TypeError: Failed to fetch" } }`).
//  DONNÉES INVENTÉES.
// ============================================================
import { vi } from "vitest";
import { AsyncLocalStorage } from "node:async_hooks";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

export { KONTEN };
export const ALS = new AsyncLocalStorage();
export const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));

/** La porte réseau coupée : même forme que supabase-js après un `fetch` qui tombe. */
const NETZ_FEHLER = { message: "TypeError: Failed to fetch", details: "", hint: "", code: "" };
export function netzKlient(basis, G) {
  const weg = () => ({ data: null, error: NETZ_FEHLER, status: 0 });
  // la porte commune (w4/_pglite-rest.js) ignore `range` et cite chaque colonne telle quelle : la lecture PAR PAGES de
  // role_permissions (lib/rechte.js#rechteLaden) n'y finissait jamais (page pleine à chaque tour → mémoire épuisée), et
  // « rolle, permission » y devenait la colonne « " permission" » (400). PostgREST ignore les blancs et coupe la page :
  // ici, la 1re page rend tout, les suivantes rien.
  const seiteLeer = new WeakSet();
  const kette = (echt) => new Proxy(echt, {
    get(t, p) {
      if (p === "then") {
        if (G.netzWeg) return (ok, nein) => Promise.resolve(weg()).then(ok, nein);
        if (seiteLeer.has(t)) return (ok, nein) => Promise.resolve({ data: [], error: null, status: 200 }).then(ok, nein);
        return t.then?.bind(t);
      }
      if (p === "maybeSingle" || p === "single") return G.netzWeg ? () => Promise.resolve(weg()) : t[p].bind(t);
      const v = t[p];
      if (p === "range" && typeof v === "function") return (a, ...rest) => { if (Number(a) > 0) seiteLeer.add(t); const r = v.call(t, a, ...rest); return r && typeof r === "object" ? kette(r) : r; };
      if (p === "select" && typeof v === "function") return (c, ...rest) => { const r = v.call(t, typeof c === "string" ? c.replace(/\s*,\s*/g, ",").trim() : c, ...rest); return r && typeof r === "object" ? kette(r) : r; };
      return typeof v === "function" ? (...a) => { const r = v.apply(t, a); return r && typeof r === "object" ? kette(r) : r; } : v;
    },
  });
  return { ...basis,
    from: (n) => kette(basis.from(n)),
    rpc: (n, a) => kette(basis.rpc(n, a)),
  };
}

export const MA_UUID = "00000000-0000-4000-8000-00000008a001";
export const MA2_UUID = "00000000-0000-4000-8000-00000008a002";
export const STAMMDATEN = {
  firma: "Josan (erfunden)", schreibrechte: {},
  mitarbeiter: [
    { id: "anna-a", name: "Anna Arndt", email: "ma@m2droits.test", tel: "0151 000001" },
    { id: "bernd-b", name: "Bernd Baum", email: "ma2@m2droits.test", tel: "0151 000002" },
  ],
};

/** Construit le monde, branche la porte, pose les globals du navigateur. Rend { G, sitzung, im, dienst }. */
export async function welt() {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  const G = m.G;
  G.db = await weltAufbauen();
  G.netzWeg = false;
  const dienst = (text, p) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return G.db.query(text, p); });
  // la fiche du Mitarbeiter (tables) et son lien de compte — ce que le bureau pose à l'embauche
  await dienst("insert into public.mitarbeiter (id, source_key, name) values ($1, 'anna-a', 'Anna Arndt'), ($2, 'bernd-b', 'Bernd Baum')", [MA_UUID, MA2_UUID]);
  await dienst("update public.profiles set mitarbeiter_uuid = $2 where id = $1", [KONTEN.ma.sub, MA_UUID]);
  await dienst("update public.profiles set mitarbeiter_uuid = $2 where id = $1", [KONTEN.ma2.sub, MA2_UUID]);
  await dienst("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(STAMMDATEN)]);
  // la carte de PROD de la cloche (cartes 1121T0003Z, comme m8-nuit-1121) : la table fait foi, sans copie au magasin
  await dienst(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus" })]);

  const kontoVon = () => { const s = ALS.getStore() || ""; const k = s.split("|")[1]; return KONTEN[k] || KONTEN.ma; };
  Object.defineProperty(G, "sub", { configurable: true, get: () => kontoVon().sub, set: () => {} });
  const lsMaps = {};
  const ls = () => (lsMaps[ALS.getStore() || "_"] = lsMaps[ALS.getStore() || "_"] || new Map());
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls().has(k) ? ls().get(k) : null), setItem: (k, v) => ls().set(k, String(v)),
    removeItem: (k) => ls().delete(k), key: (i) => [...ls().keys()][i] ?? null, get length() { return ls().size; },
  });
  const nav = { onLine: true };
  vi.stubGlobal("navigator", nav);
  const adapter = {};
  const win = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost", origin: "http://bank" }, localStorage: globalThis.localStorage };
  Object.defineProperty(win, "storage", { configurable: true,
    get: () => (ALS.getStore() && adapter[ALS.getStore()]) || win.__speicher,
    set: (v) => { win.__speicher = v; } });
  vi.stubGlobal("window", win);
  for (const k of ["warn", "log", "info", "error"]) vi.spyOn(console, k).mockImplementation(() => {});

  let lfd = 0;
  /** Une session neuve du compte `konto` (graphe de modules rechargé). */
  async function sitzung(konto) {
    const name = `s${++lfd}|${konto}`;
    vi.resetModules();
    return ALS.run(name, async () => {
      delete win.__speicher;
      await import("../../supabase.js");
      adapter[name] = win.__speicher;
      const S = await import("../../lib/storage.js"); S.setDemo(false);
      const BF = await import("../../data/backendFlag.js");
      const N = await import("../../modules/notifications/repository.js");
      for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
      return { name, konto, S, BF, N: N.notificationsRepository, imp: (p) => import(p) };
    });
  }
  const im = (D, fn) => ALS.run(D.name, fn);
  /** La cloche telle que le compte la lit (RLS) : lignes de public.notifications. */
  const glocke = (konto, wo = "true", p = []) => G.reihe(async () => {
    await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[konto].sub, role: "authenticated" })]);
    await G.db.exec("set role authenticated");
    try { return (await G.db.query(`select id, an, typ, prioritaet, titel, text, absender_id from public.notifications where ${wo}`, p)).rows; }
    finally { await G.db.exec("reset role"); }
  });
  /** SQL sous la session REST d'un compte (RLS active). */
  const als = (konto, text, p = []) => G.reihe(async () => {
    await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[konto].sub, role: "authenticated" })]);
    await G.db.exec("set role authenticated");
    try { return (await G.db.query(text, p)).rows; } finally { await G.db.exec("reset role"); }
  });
  const offline = (an) => { nav.onLine = !an; };
  return { G, sitzung, im, dienst, glocke, als, offline };
}

export async function schliessen(G) {
  vi.unstubAllGlobals(); vi.restoreAllMocks();
  if (G && G.db) await Promise.race([G.schliessen().catch(() => {}), schlaf(3000)]);
}
