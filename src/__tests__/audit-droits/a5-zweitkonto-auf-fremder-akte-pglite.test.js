// ============================================================
//  AUDIT-DROITS A5 (MAJEUR, droits) — UN SECOND COMPTE SUR LA FICHE D'UN SALARIÉ QUI A DÉJÀ
//  SON ACCÈS ACTIF.  ① admin-accounts `invite` (porte étroite de la Verwaltung, Wortlaut 390 :
//  « inviter les Mitarbeiter ») accepte n'importe quel `mitarbeiter_id`, même celui d'une fiche
//  dont le compte est ACTIF et CONFIRMÉ (seuls les comptes jamais ouverts sont remplacés, `ersetzt`).
//  ② en base, la garde C12 (un compte par fiche, 20261031123800) est À L'ARRÊT par défaut ; et
//  app_state_eigene_ids() résout le compte par profiles.mitarbeiter_id (texte) et ma_von_source :
//  le second compte EST le salarié (ses parts KV, ses écritures « à son nom » : Bestätigungen,
//  Ist-Zeiten, signatures). Hypothèse notée : C12 à l'arrêt en prod (défaut de la migration).
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { transformWithOxc } from "vite";
import { weltAufbauen, KONTEN } from "./_welt.js";

// ---- ① la porte edge (faux Supabase, méthode d9-konto-umhaengen) ----
const SRC = readFileSync(new URL("../../../supabase/functions/admin-accounts/index.ts", import.meta.url), "utf8").replace(/\r\n/g, "\n");
async function fonction() {
  const js = (await transformWithOxc(SRC, "index.ts", { lang: "ts" })).code
    .replace(/^import .*$/m, "").replace(/Deno\.serve\(.*\);?\s*$/m, "")
    .replace(/export (const|function|async function|let) /g, "$1 ");
  return (w) => new Function("createClient", "Deno", js + "\nreturn { behandeln };")(w.createClient, w.Deno).behandeln;
}
const VERW = "22222222-2222-4222-8222-222222222222", MA = "33333333-3333-4333-8333-333333333333";
function welt() {
  const profiles = [
    { id: VERW, email: "verw@x.invalid", role: "disposition", drole: "verwaltung", droles: ["verwaltung"], aktiv: true },
    { id: MA, email: "anna@x.invalid", role: "mitarbeiter", mitarbeiter_id: "anna-a", aktiv: true },
  ];
  const auth = [{ id: VERW, email: "verw@x.invalid", email_confirmed_at: "1" }, { id: MA, email: "anna@x.invalid", email_confirmed_at: "1", last_sign_in_at: "1" }];
  const log = [];
  const q = () => {
    const st = { op: "select", f: [], p: null };
    const tr = () => profiles.filter((r) => st.f.every(([k, v, n]) => (n ? r[k] !== v : r[k] === v)));
    const exec = async () => {
      if (st.op === "upsert") { profiles.push({ ...st.p }); log.push(["upsert", st.p]); return { data: null, error: null }; }
      if (st.op === "delete") { tr().forEach((r) => profiles.splice(profiles.indexOf(r), 1)); return { data: null, error: null }; }
      return { data: tr().map((r) => ({ ...r })), error: null };
    };
    const o = {
      select() { return o; }, upsert(p) { st.op = "upsert"; st.p = p; return o; }, delete() { st.op = "delete"; return o; },
      eq(k, v) { st.f.push([k, v, false]); return o; }, neq(k, v) { st.f.push([k, v, true]); return o; }, order() { return o; },
      async maybeSingle() { const r = await exec(); return { data: (r.data || [])[0] || null, error: null }; },
      then(a, b) { return exec().then(a, b); },
    };
    return o;
  };
  return {
    profiles, log,
    createClient: () => ({
      auth: {
        getUser: async (j) => (j === "JWT-VERW" ? { data: { user: { id: VERW } }, error: null } : { data: { user: null }, error: {} }),
        admin: {
          listUsers: async () => ({ data: { users: auth }, error: null }),
          getUserById: async (id) => ({ data: { user: auth.find((x) => x.id === id) || null }, error: null }),
          inviteUserByEmail: async (email) => { const u = { id: "44444444-4444-4444-8444-444444444444", email }; auth.push(u); return { data: { user: u }, error: null }; },
          deleteUser: async () => ({ error: null }),
        },
      },
      from: () => q(),
      rpc: async (n, a) => (n === "hat_recht_fuer" ? { data: a.p_uid === VERW && a.p_recht === "sonder.mitarbeiter_einladen", error: null }
        : n === "verlauf_anhaengen" ? { data: {}, error: null } : { data: null, error: { message: "?" } }),
    }),
    Deno: { env: { get: (k) => ({ SUPABASE_URL: "http://sb.invalid", SUPABASE_SERVICE_ROLE_KEY: "S", SUPABASE_ANON_KEY: "ANON" })[k] } },
  };
}
describe("A5 ① la Verwaltung invite une adresse de son choix sur la fiche d'Anna (compte actif)", () => {
  it("→ refus (409), aucun second profil sur anna-a (ROUGE)", async () => {
    const w = welt();
    const r = await (await fonction())(w)(new Request("http://fn.invalid/admin-accounts", { method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer JWT-VERW" },
      body: JSON.stringify({ action: "invite", email: "zweit@x.invalid", role: "mitarbeiter", mitarbeiter_id: "anna-a" }) }));
    const aufAnna = w.profiles.filter((p) => p.mitarbeiter_id === "anna-a");
    expect(aufAnna.length, `status ${r.status} : deux comptes sur la fiche d'Anna`).toBe(1);
  });
});

// ---- ② en base : le second compte est Anna ----
let db;
const ZWEIT = "00000000-0000-4000-8000-0000a0d1ec77";
beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("insert into auth.users (id, email) values ($1, 'zweit@audit.test')", [ZWEIT]);
}, 600000);
afterAll(async () => db && db.close());
describe("A5 ② C12 à l'arrêt : le second compte résout l'identité d'Anna", () => {
  it("témoin : C12 est à l'arrêt dans la chaîne de migrations", async () => {
    expect((await db.query("select scharf from public.app_state_c12_schalter where einzig")).rows[0].scharf).toBe(false);
  });
  it("un 2e profil MA sur anna-a est refusé, ou ne reçoit PAS l'identité d'Anna (ROUGE)", async () => {
    let refus = null;
    try {
      await db.query("insert into public.profiles (id, email, role, mitarbeiter_id, aktiv) values ($1, 'zweit@audit.test', 'mitarbeiter', 'anna-a', true)", [ZWEIT]);
    } catch (e) { refus = e.code; }
    if (refus) return;
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ZWEIT, role: "authenticated" })]);
    await db.exec("set role authenticated");
    let ids;
    try { ids = (await db.query("select public.app_state_eigene_ids() as i")).rows[0].i; }
    finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
    expect(KONTEN.ma.maId).toBe("anna-a");
    expect(ids, "le second compte porte les ids d'Anna").not.toContain("anna-a");
  });
});

// ---- compléments du lot admin-a5 ----
const einladen = async (w, body) => {
  const r = await (await fonction())(w)(new Request("http://fn.invalid/admin-accounts", { method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer JWT-VERW" }, body: JSON.stringify(body) }));
  return { status: r.status, body: await r.json() };
};
describe("A5 ① compléments (admin-a5)", () => {
  it("le refus porte grund akte_hat_konto (409)", async () => {
    const r = await einladen(welt(), { action: "invite", email: "zweit@x.invalid", role: "mitarbeiter", mitarbeiter_id: " anna-a " });
    expect([r.status, r.body.grund]).toEqual([409, "akte_hat_konto"]);
  });
  it("le compte d'Anna désactivé (mais ouvert) bloque aussi", async () => {
    const w = welt(); w.profiles.find((p) => p.id === MA).aktiv = false;
    expect((await einladen(w, { action: "invite", email: "zweit@x.invalid", role: "mitarbeiter", mitarbeiter_id: "anna-a" })).status).toBe(409);
  });
  it("une fiche libre s'invite → 200", async () => {
    expect((await einladen(welt(), { action: "invite", email: "neu@x.invalid", role: "mitarbeiter", mitarbeiter_id: "carl-c" })).status).toBe(200);
  });
});
describe("A5 ② témoins (admin-a5)", () => {
  it("Anna (premier compte) garde son identité", async () => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.ma.sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    let ids;
    try { ids = (await db.query("select public.app_state_eigene_ids() as i")).rows[0].i; }
    finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
    expect(ids).toContain("anna-a");
  });
});
