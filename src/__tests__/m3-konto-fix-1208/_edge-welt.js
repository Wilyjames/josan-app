// M3 konto-fix 1208 — faux Supabase pour admin-accounts (méthode d9 / a5) :
// tables profiles + mitarbeiter, et le déclencheur trg_06 simulé
// (profil_mitarbeiter_ziel : fiche vivante, AUCUN autre profil sur elle).
import { readFileSync } from "node:fs";
import { transformWithOxc } from "vite";

const SRC = readFileSync(new URL("../../../supabase/functions/admin-accounts/index.ts", import.meta.url), "utf8").replace(/\r\n/g, "\n");
export async function fonction() {
  const js = (await transformWithOxc(SRC, "index.ts", { lang: "ts" })).code
    .replace(/^import .*$/m, "").replace(/Deno\.serve\(.*\);?\s*$/m, "")
    .replace(/export (const|function|async function|let) /g, "$1 ");
  return (w) => new Function("createClient", "Deno", js + "\nreturn { behandeln };")(w.createClient, w.Deno).behandeln;
}
export const ADMIN = "11111111-1111-4111-8111-111111111111";
export const VERW = "22222222-2222-4222-8222-222222222222";
export const NEU = "44444444-4444-4444-8444-444444444444";

/** fichen : { kvId: { id: uuid, aktiv, austritt, deleted_at } } */
export function welt({ profiles = [], auth = [], fichen = {}, upsertFehler = null } = {}) {
  const P = [
    { id: ADMIN, email: "admin@x.invalid", role: "disposition", drole: "master", droles: ["master"], aktiv: true },
    { id: VERW, email: "verw@x.invalid", role: "disposition", drole: "verwaltung", droles: ["verwaltung"], aktiv: true },
    ...profiles,
  ];
  const A = [{ id: ADMIN, email_confirmed_at: "1" }, { id: VERW, email_confirmed_at: "1" }, ...auth];
  const M = Object.values(fichen);
  const vonSource = (k) => (fichen[String(k ?? "").trim()] || M.find((m) => m.id === k) || null);
  const ziel = (selbst, ref) => {
    const m = vonSource(ref);
    if (!m || m.deleted_at) return null;
    const besetzt = P.some((o) => o.id !== selbst && (o.mitarbeiter_uuid === m.id || (vonSource(o.mitarbeiter_id) || {}).id === m.id));
    return besetzt ? null : m.id;
  };
  const rechte = { [ADMIN]: ["sonder.vollzugriff", "rechte.write", "sonder.mitarbeiter_einladen"], [VERW]: ["sonder.mitarbeiter_einladen"] };
  const log = [];
  const q = (tab) => {
    const st = { op: "select", f: [], p: null, cols: "*", ret: false };
    const rows = tab === "mitarbeiter" ? M : tab === "profiles" ? P : [];
    const tr = () => rows.filter((r) => st.f.every(([k, v, n]) => (n ? r[k] !== v : r[k] === v)));
    const proj = (r) => (st.cols === "*" ? { ...r } : Object.fromEntries(st.cols.split(",").map((c) => [c.trim(), r[c.trim()] ?? null])));
    const exec = async () => {
      if (tab !== "profiles" && tab !== "mitarbeiter") return { data: null, error: null };
      if (st.op === "upsert") {
        if (upsertFehler) return { data: null, error: upsertFehler };
        const neu = { ...st.p };
        const alt = P.find((r) => r.id === neu.id);
        if (alt) Object.assign(alt, neu); else P.push(neu);
        const r = alt || neu;
        if (!("mitarbeiter_uuid" in st.p)) r.mitarbeiter_uuid = ziel(r.id, r.mitarbeiter_id);
        log.push(["upsert", r.id]);
        return { data: null, error: null };
      }
      if (st.op === "delete") { tr().forEach((r) => P.splice(P.indexOf(r), 1)); log.push(["delete"]); return { data: null, error: null }; }
      if (st.op === "update") {
        const t = tr();
        t.forEach((r) => {
          Object.assign(r, st.p);
          if ("mitarbeiter_id" in st.p && !("mitarbeiter_uuid" in st.p)) r.mitarbeiter_uuid = ziel(r.id, r.mitarbeiter_id);
        });
        log.push(["update", st.p]);
        return { data: st.ret ? t.map(proj) : null, error: null };
      }
      return { data: tr().map(proj), error: null };
    };
    const o = {
      select(c = "*") { if (st.op !== "select") st.ret = true; st.cols = c; return o; },
      upsert(p) { st.op = "upsert"; st.p = p; return o; }, update(p) { st.op = "update"; st.p = p; return o; },
      delete() { st.op = "delete"; return o; },
      eq(k, v) { st.f.push([k, v, false]); return o; }, neq(k, v) { st.f.push([k, v, true]); return o; }, order() { return o; },
      async maybeSingle() { const r = await exec(); return { data: (r.data || [])[0] || null, error: r.error }; },
      then(a, b) { return exec().then(a, b); },
    };
    return o;
  };
  return {
    profiles: P, auth: A, log,
    createClient: () => ({
      auth: {
        getUser: async (j) => (j === "JWT-ADMIN" ? { data: { user: { id: ADMIN } }, error: null }
          : j === "JWT-VERW" ? { data: { user: { id: VERW } }, error: null } : { data: { user: null }, error: {} }),
        admin: {
          listUsers: async () => ({ data: { users: A }, error: null }),
          getUserById: async (id) => ({ data: { user: A.find((x) => x.id === id) || null }, error: null }),
          inviteUserByEmail: async (email) => { const u = { id: NEU, email }; A.push(u); return { data: { user: u }, error: null }; },
          deleteUser: async (id) => { const i = A.findIndex((x) => x.id === id); if (i >= 0) A.splice(i, 1); log.push(["authWeg", id]); return { error: null }; },
        },
      },
      from: (t) => q(t),
      rpc: async (n, a) => (n === "hat_recht_fuer" ? { data: (rechte[a.p_uid] || []).includes(a.p_recht), error: null }
        : n === "ma_von_source" ? { data: (vonSource(a.p_key) || {}).id || null, error: null }
        : n === "verlauf_anhaengen" ? { data: { neu: 1 }, error: null } : { data: null, error: { message: "?" } }),
    }),
    Deno: { env: { get: (k) => ({ SUPABASE_URL: "http://sb.invalid", SUPABASE_SERVICE_ROLE_KEY: "S", SUPABASE_ANON_KEY: "ANON" })[k] } },
  };
}
export async function rufen(w, body, jwt = "JWT-ADMIN") {
  const r = await (await fonction())(w)(new Request("http://fn.invalid/admin-accounts", { method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + jwt }, body: JSON.stringify(body) }));
  return { status: r.status, body: await r.json() };
}
