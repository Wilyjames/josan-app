// ============================================================
//  AUDIT-DROITS A1 (06.11.2026, LAUF 4, auditeur adverse) — LA GESCHÄFTSFÜHRUNG
//  PREND LE COMPTE ADMINISTRATOR.
//  Décision du propriétaire (27.10.2026, citée dans rechte_setzen et admin-accounts) :
//  « La modification des droits dans l'app doit être EXCLUSIVEMENT réservée à l'admin. »
//  admin-accounts garde le statut master pour invite/setRole/setDroles (rechte.write),
//  MAIS PAS resetPassword / setActive / delete : la Geschäftsführung (sonder.vollzugriff,
//  sans rechte.write) pose un mot de passe de son choix sur le compte Administrator,
//  le désactive ou le supprime. Avec le mot de passe, elle se connecte en Administrator
//  et porte rechte.write. Ce banc JOUE la fonction (TS → JS, faux Supabase, méthode de
//  src/__tests__/audit-entscheid/d9-konto-umhaengen.test.js). ROUGE tant que la garde manque.
//  Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { transformWithOxc } from "vite";

const SRC = readFileSync(new URL("../../../supabase/functions/admin-accounts/index.ts", import.meta.url), "utf8").replace(/\r\n/g, "\n");
async function fonction() {
  const js = (await transformWithOxc(SRC, "index.ts", { lang: "ts" })).code
    .replace(/^import .*$/m, "").replace(/Deno\.serve\(.*\);?\s*$/m, "")
    .replace(/export (const|function|async function|let) /g, "$1 ");
  return (welt) => new Function("createClient", "Deno", js + "\nreturn { behandeln };")(welt.createClient, welt.Deno).behandeln;
}
const ADMIN = "11111111-1111-4111-8111-111111111111";
const GF = "22222222-2222-4222-8222-222222222222";
const TL = "33333333-3333-4333-8333-333333333333";

function neueWelt() {
  const profiles = [
    { id: ADMIN, email: "admin@x.invalid", role: "disposition", drole: "master", droles: ["master"], aktiv: true },
    { id: GF, email: "gf@x.invalid", role: "disposition", drole: "chefin", droles: ["chefin"], aktiv: true },
    { id: TL, email: "tl@x.invalid", role: "disposition", drole: "teamleiter", droles: ["teamleiter"], aktiv: true },
  ];
  const auth = profiles.map((p) => ({ id: p.id, email: p.email }));
  // rollenrechte-produktion.json : sonder.vollzugriff = administrator, geschaeftsfuehrung ; rechte.write = administrator seul.
  const rechte = { [ADMIN]: ["sonder.vollzugriff", "rechte.write"], [GF]: ["sonder.vollzugriff", "sonder.mitarbeiter_einladen"] };
  const jwts = { "JWT-ADMIN": ADMIN, "JWT-GF": GF };
  const log = [];
  function query() {
    const st = { op: "select", cols: "*", f: [], payload: null, returning: false };
    const proj = (r, cols) => (cols === "*" ? { ...r } : Object.fromEntries(cols.split(",").map((c) => [c.trim(), r[c.trim()] ?? null])));
    const treffer = () => profiles.filter((r) => st.f.every(([k, v, neg]) => (neg ? r[k] !== v : r[k] === v)));
    const exec = async () => {
      log.push(["from", st.op, JSON.stringify(st.payload), JSON.stringify(st.f)]);
      if (st.op === "select") return { data: treffer().map((r) => proj(r, st.cols)), error: null };
      if (st.op === "update") { const t = treffer(); t.forEach((r) => Object.assign(r, st.payload)); return { data: st.returning ? t.map((r) => proj(r, st.cols)) : null, error: null }; }
      if (st.op === "delete") { for (const r of treffer()) profiles.splice(profiles.indexOf(r), 1); return { data: null, error: null }; }
      return { data: null, error: null };
    };
    const q = {
      select(cols = "*") { if (st.op === "select") st.cols = cols; else { st.returning = true; st.cols = cols; } return q; },
      update(p) { st.op = "update"; st.payload = p; return q; },
      delete() { st.op = "delete"; return q; },
      eq(k, v) { st.f.push([k, v, false]); return q; }, neq(k, v) { st.f.push([k, v, true]); return q; }, order() { return q; },
      async maybeSingle() { const r = await exec(); return { data: (r.data || [])[0] || null, error: r.error }; },
      then(res, rej) { return exec().then(res, rej); },
    };
    return q;
  }
  const w = { profiles, auth, log };
  w.createClient = () => ({
    auth: {
      getUser: async (jwt) => (jwts[jwt] ? { data: { user: { id: jwts[jwt] } }, error: null } : { data: { user: null }, error: { message: "invalid" } }),
      admin: {
        listUsers: async () => ({ data: { users: auth }, error: null }),
        getUserById: async (id) => ({ data: { user: auth.find((x) => x.id === id) || null }, error: null }),
        updateUserById: async (id, attrs) => { log.push(["authSchreiben", id, Object.keys(attrs)]); return { error: null }; },
        deleteUser: async (id) => { log.push(["authLoeschen", id]); auth.splice(auth.findIndex((x) => x.id === id), 1); return { error: null }; },
      },
      resetPasswordForEmail: async () => ({ error: null }),
    },
    from: () => query(),
    rpc: async (name, args) => {
      if (name === "hat_recht_fuer") return { data: (rechte[args.p_uid] || []).includes(args.p_recht), error: null };
      if (name === "verlauf_anhaengen") return { data: { neu: 1 }, error: null };
      return { data: null, error: { message: "unbekannt" } };
    },
  });
  w.Deno = { env: { get: (k) => ({ SUPABASE_URL: "http://sb.invalid", SUPABASE_SERVICE_ROLE_KEY: "SERVICE", SUPABASE_ANON_KEY: "ANON" })[k] } };
  return w;
}
const rufe = async (w, jwt, body) => {
  const r = await (await fonction())(w)(new Request("http://fn.invalid/admin-accounts", {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwt}` }, body: JSON.stringify(body) }));
  return { status: r.status, body: await r.json() };
};

describe("A1 · témoin : la garde master existe pour setDroles", () => {
  it("GF retire master à l'Administrator par setDroles → 403 (déjà gardé)", async () => {
    const w = neueWelt();
    expect((await rufe(w, "JWT-GF", { action: "setDroles", userId: ADMIN, droles: ["teamleiter"] })).status).toBe(403);
  });
});

describe("A1 · la Geschäftsführung ne touche pas au compte Administrator (ROUGE sur a1f95e4a4)", () => {
  it("resetPassword(Administrator, mot de passe choisi) par la GF → 403, rien écrit dans Auth", async () => {
    const w = neueWelt();
    const r = await rufe(w, "JWT-GF", { action: "resetPassword", userId: ADMIN, newPassword: "choisi-par-la-gf-42" });
    expect(w.log.filter((l) => l[0] === "authSchreiben" && l[1] === ADMIN), "mot de passe de l'Administrator posé par la GF").toEqual([]);
    expect(r.status).toBe(403);
  });
  it("setActive(Administrator, false) par la GF → 403, l'Administrator reste actif", async () => {
    const w = neueWelt();
    const r = await rufe(w, "JWT-GF", { action: "setActive", userId: ADMIN, aktiv: false });
    expect(w.profiles.find((p) => p.id === ADMIN).aktiv).toBe(true);
    expect(r.status).toBe(403);
  });
  it("delete(Administrator) par la GF → 403, le compte reste", async () => {
    const w = neueWelt();
    const r = await rufe(w, "JWT-GF", { action: "delete", userId: ADMIN });
    expect(w.auth.some((x) => x.id === ADMIN)).toBe(true);
    expect(r.status).toBe(403);
  });
  it("contrôle : la GF garde ces gestes sur un compte non-master (Teamleiter) → 200", async () => {
    const w = neueWelt();
    expect((await rufe(w, "JWT-GF", { action: "resetPassword", userId: TL, newPassword: "tmp-tl-1" })).status).toBe(200);
  });
});

describe("A1 · compléments du lot admin-a1", () => {
  it("resetPassword par e-mail seul (casse et espaces changés) sur l'Administrator, par la GF → 403", async () => {
    const w = neueWelt();
    expect((await rufe(w, "JWT-GF", { action: "resetPassword", email: "  ADMIN@x.invalid " })).status).toBe(403);
  });
  it("resetPassword par e-mail sur un Teamleiter, par la GF → 200", async () => {
    const w = neueWelt();
    expect((await rufe(w, "JWT-GF", { action: "resetPassword", email: "tl@x.invalid" })).status).toBe(200);
  });
  it("l'Administrator (rechte.write) garde le geste sur un compte master → 200", async () => {
    const w = neueWelt();
    expect((await rufe(w, "JWT-ADMIN", { action: "resetPassword", userId: ADMIN, newPassword: "tmp-admin-1" })).status).toBe(200);
  });
  it("setActive et delete de la GF sur un Teamleiter → 200", async () => {
    const w = neueWelt();
    expect((await rufe(w, "JWT-GF", { action: "setActive", userId: TL, aktiv: false })).status).toBe(200);
    expect((await rufe(w, "JWT-GF", { action: "delete", userId: TL })).status).toBe(200);
  });
});

describe("A1 · remarque (1) du verdict (admin-a5)", () => {
  it("cible sans drole master mais portant rechte.write (ligne ancienne) → 403 pour la GF", async () => {
    const w = neueWelt(); const a = w.profiles.find((p) => p.id === ADMIN); a.drole = "chefin"; a.droles = ["chefin"];
    expect((await rufe(w, "JWT-GF", { action: "setActive", userId: ADMIN, aktiv: false })).status).toBe(403);
  });
});
