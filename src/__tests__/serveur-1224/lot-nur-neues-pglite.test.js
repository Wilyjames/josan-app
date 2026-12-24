// ============================================================
//  Z1, audit du serveur (24.12.2026) · supabase.js#getViele : un lot ne reprend que ce qui a changé (vrai client, PostgREST joué dans PGlite).
//   ① après chaque écriture tirée au sort (valeur et version, valeur sans version, heure seule, ligne ôtée puis remise, écriture de cet onglet), le lot rend ce
//      que la base contient ; une valeur inchangée ne voyage pas ; ② la fenêtre d'ouverture répond à la même question sans réseau, ou la laisse passer telle
//      quelle ; ③ peu de caractères : une seule lecture entière, comme avant ; une panne lève, rien n'est gardé.   DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest, fakeSession } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const CHEF = KONTEN.find((k) => k.drole === "chefin"), KEYS = ["state:durchfuehrung", "state:anwesen", "state:verwaltung", "state:conf", "plan:week:z1 lot, (a.b)", "plan:week:21.12-27.12.26", "state:gibtsnicht"];
let db, rest, SP, SB, netz = [], lang = [], tot = false, s = 3; const q = async (x, p) => (await db.query(x, p)).rows;
const zufall = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }, eins = (a) => a[Math.floor(zufall() * a.length)], wert = (n = 400) => JSON.stringify([{ id: "x", t: Array.from({ length: n }, () => Math.floor(zufall() * 9)).join("") }]);
const dienst = async (sql, p) => { await db.exec("begin; select set_config('request.jwt.claims', '{\"role\":\"service_role\"}', true)"); await q(sql, p); await db.exec("commit"); };
const soll = async (k) => { const [z] = await q("select value, version, updated_at::text am from public.app_state where key = $1", [k]); return z ? { value: z.value, version: Number(z.version), am: new Date(z.am).toISOString(), da: true } : undefined; };
const ist = (z) => (z ? { value: z.value, version: Number(z.version), am: z.am ? new Date(z.am).toISOString() : null, da: z.da } : undefined);

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))); const sitz = fakeSession(CHEF), token = "Bearer " + sitz.access_token;
  for (const k of KEYS.slice(0, 5)) await dienst("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, wert(3000)]);
  // les clés du banc se lisent par app_state : c'est cette porte qu'on mesure
  await q("update public.app_config set value = (select jsonb_object_agg(e.key, e.value) from jsonb_each(value) e where e.key !~ '^(kvs:|lies_zeile|schreib_zeile)') where key = 'read_from'");
  const speicher = new Map(); vi.stubGlobal("localStorage", { getItem: (k) => speicher.get(k) ?? null, setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k), key: () => null, length: 0 });
  vi.stubGlobal("navigator", { onLine: true }); vi.stubGlobal("window", { addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
  vi.stubGlobal("fetch", async (u, o = {}) => {
    const url = String(u.url || u), h = Object.fromEntries(new Headers(o.headers || {})); if (tot) return new Response('{"message":"weg"}', { status: 500 });
    const a = await rest.behandeln({ method: o.method || "GET", url, headers: { ...h, authorization: token }, body: o.body }); if (url.includes("/app_state?")) lang.push(url.length), netz.push([decodeURIComponent(url.split("?")[1].replace(/\+/g, " ")), String(a.body || "").length]);
    return new Response(a.body || null, { status: a.status, headers: { "content-type": "application/json", ...(a.headers || {}) } });
  });
  SB = await import("../../supabase.js"); SP = SB.supabaseSpeicher; const { error } = await SB.supabase.auth.setSession({ access_token: sitz.access_token, refresh_token: sitz.refresh_token }); if (error) throw error; await new Promise((r) => setTimeout(r, 1500));
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); await db?.close(); });

describe("ein Lot : nur, was sich geändert hat", () => {
  it("① immer, was in der Datenbank steht ; Unverändertes reist nicht", async () => {
    await SP.getViele(KEYS); netz.length = 0; await SP.getViele(KEYS); const leer = netz.map((x) => x[1]); expect(netz.some((x) => x[0].includes("or=(and(key.eq."))).toBe(true); expect(Math.max(...leer)).toBeLessThan(400);
    let gleich = 0, geaendert = 0;
    for (let i = 0; i < 120; i++) {
      const k = eins(KEYS.slice(0, 5)), was = Math.floor(zufall() * 7), wo = [k, wert(eins([10, 3000]))];
      if (was === 0) await dienst("update public.app_state set value = $2, version = version + 1, updated_at = clock_timestamp() where key = $1", wo);
      else if (was === 1) await dienst("update public.app_state set value = $2, updated_at = clock_timestamp() where key = $1", wo);   // ohne neue Version : nur die Uhr verrät es
      else if (was === 2) await dienst("update public.app_state set updated_at = clock_timestamp() where key = $1", [k]);
      else if (was === 3) { await dienst("delete from public.app_state where key = $1", [k]); await dienst("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, clock_timestamp())", wo); }
      else if (was === 4) { const v = await soll(k); await SP.set(k, wo[1], { version: v.version, da: true }).catch(() => null); }
      const liste = KEYS.filter(() => zufall() < 0.8); if (!liste.length) continue; netz.length = 0; const r = await SP.getViele(liste);
      for (const x of liste) expect(ist(r[x]), `${i} ${was} ${x}`).toEqual(await soll(x)); if (netz.reduce((n, x) => n + x[1], 0) < 1000) gleich += 1; else geaendert += 1;
    }
    expect(gleich).toBeGreaterThan(25); expect(geaendert).toBeGreaterThan(25);
  }, 300000);

  it("② das Fenster der Öffnung beantwortet dieselbe Frage", async () => {
    const { schluesselFensterAuf } = await import("../../modules/zwillingNeu/kern/oeffnungsFenster.js"), KS = KEYS.slice(0, 6); await SP.getViele(KS); const f = schluesselFensterAuf(SB.supabase);
    try {
      netz.length = 0; await SP.getViele(KS); expect(netz.length).toBe(1);   // noch nichts im Fenster : die Frage geht hinaus, wie sie ist
      const { data } = await SB.supabase.from("app_state").select("key,value,version,updated_at").in("key", KS); expect(data.length).toBe(6); netz.length = 0;
      const r = await SP.getViele(KS); expect(netz.length).toBe(0); for (const x of KS) expect(ist(r[x])).toEqual(await soll(x));
    } finally { f.zu(); }
  }, 60000);

  it("③ wenig bekannt : eine ganze Lesung ; eine Panne wirft, danach stimmt wieder alles", async () => {
    SP._lesePufferFuerBank(); netz.length = 0; await SP.getViele(KEYS.slice(0, 3)); await SP.getViele(KEYS.slice(0, 1)); expect(netz.length).toBe(2);
    // 60 clés connues : l'adresse reste courte, les autres se lisent en entier
    const viele = Array.from({ length: 60 }, (_, i) => `plan:week:z1-${String(i).padStart(2, "0")}.12-27.12.26`); for (const k of viele) await dienst("insert into public.app_state (key, value, version) values ($1, $2, 1)", [k, wert(500)]);
    await SP.getViele(viele); lang.length = 0; const r60 = await SP.getViele(viele); expect(lang.length).toBe(2); expect(Math.max(...lang)).toBeLessThan(6000); for (const x of viele) expect(ist(r60[x])).toEqual(await soll(x));
    tot = true; await expect(SP.getViele(KEYS)).rejects.toBeTruthy(); tot = false; const r = await SP.getViele(KEYS); for (const x of KEYS) expect(ist(r[x])).toEqual(await soll(x));
  }, 60000);
});
