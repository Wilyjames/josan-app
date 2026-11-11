// ============================================================
//  LOT L (sécurité, 11.11.2026) · EDGE — admin-accounts : la garde « seul
//  l'Administrator donne ou retire master » se jugeait sur drole ET droles du
//  corps, alors que setRole n'écrit que `drole` et setDroles que `droles`.
//  Un champ LEURRE (`drole: "master"` dans un setDroles, `droles: ["master"]`
//  dans un setRole) faisait croire que master restait : la Geschäftsführung
//  (sans rechte.write) retirait le profil Administrator d'un compte.
//
//  Le banc JOUE la fonction (TS → JS, faux Supabase), comme audit2 EDGE-1.
//  Sans la correction, ① et ② sont rouges (200 et le compte perd master).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { transformWithOxc } from "vite";

const SRC = readFileSync(new URL("../../../supabase/functions/admin-accounts/index.ts", import.meta.url), "utf8")
  .replace(/\r\n/g, "\n");

async function fonction(welt) {
  const js = (await transformWithOxc(SRC, "index.ts", { lang: "ts" })).code
    .replace(/^import .*$/m, "")
    .replace(/Deno\.serve\(.*\);?\s*$/m, "")
    .replace(/export (const|function|async function|let) /g, "$1 ");
  return new Function("createClient", "Deno", js + "\nreturn { behandeln };")(welt.createClient, welt.Deno).behandeln;
}

const GF = "11111111-1111-4111-8111-111111111111";      // Geschäftsführung : vollzugriff, sans rechte.write
const MA = "33333333-3333-4333-8333-333333333333";
const DISPO = "44444444-4444-4444-8444-444444444444";
const ADMIN = "55555555-5555-4555-8555-555555555555"; // Administrator : rechte.write

function neueWelt() {
  const profiles = [
    { id: GF, email: "gf@x.invalid", role: "disposition", drole: "chefin", droles: ["chefin"], aktiv: true },
    { id: MA, email: "ma@x.invalid", role: "mitarbeiter", drole: null, droles: null, aktiv: true, mitarbeiter_id: "m01" },
    { id: DISPO, email: "d@x.invalid", role: "disposition", drole: "lohn", droles: ["lohn"], aktiv: true },
    { id: ADMIN, email: "a@x.invalid", role: "disposition", drole: "master", droles: ["master"], aktiv: true },
  ];
  const rechte = { [GF]: ["sonder.vollzugriff"], [ADMIN]: ["sonder.vollzugriff", "rechte.write"] };
  const spuren = [], links = [];
  const query = () => {
    const st = { op: "select", cols: "*", f: [], payload: null };
    const treffer = () => profiles.filter((r) => st.f.every(([k, v]) => r[k] === v));
    const exec = async () => {
      if (st.op === "update") { treffer().forEach((r) => Object.assign(r, st.payload)); return { data: null, error: null }; }
      return { data: treffer().map((r) => ({ ...r })), error: null };
    };
    const q = {
      select(c) { st.cols = c; return q; },
      update(p) { st.op = "update"; st.payload = p; return q; },
      eq(k, v) { st.f.push([k, v]); return q; },
      async maybeSingle() { const r = await exec(); return { data: r.data[0] || null, error: null }; },
      then(res, rej) { return exec().then(res, rej); },
    };
    return q;
  };
  return {
    profiles, spuren, links,
    createClient: () => ({
      auth: { resetPasswordForEmail: async (mail) => { links.push(mail); return { error: null }; }, getUser: async (jwt) => (jwt === "JWT-GF" ? { data: { user: { id: GF } }, error: null } : jwt === "JWT-ADMIN" ? { data: { user: { id: ADMIN } }, error: null } : { data: { user: null }, error: { message: "invalid" } }) },
      from: () => query(),
      rpc: async (name, args) => {
        if (name === "hat_recht_fuer") return { data: (rechte[args.p_uid] || []).includes(args.p_recht), error: null };
        if (name === "verlauf_anhaengen") { spuren.push(args); return { data: { neu: 1 }, error: null }; }
        return { data: null, error: { message: "unbekannt" } };
      },
    }),
    Deno: { env: { get: (k) => ({ SUPABASE_URL: "http://sb.invalid", SUPABASE_SERVICE_ROLE_KEY: "SERVICE", SUPABASE_ANON_KEY: "ANON" })[k] } },
  };
}

async function rufe(w, body, jwt = "JWT-GF") {
  const behandeln = await fonction(w);
  const r = await behandeln(new Request("http://fn.invalid/admin-accounts", {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + jwt }, body: JSON.stringify(body),
  }));
  return { status: r.status, body: await r.json() };
}

describe("lot L EDGE — retirer master : jugé sur ce que le geste écrit", () => {
  it("① setDroles avec un `drole: master` leurre : 403 nur_administrator, le compte reste master", async () => {
    const w = neueWelt();
    const r = await rufe(w, { action: "setDroles", userId: ADMIN, droles: ["teamleiter"], drole: "master" });
    expect(r.status).toBe(403);
    expect(r.body.grund).toBe("nur_administrator");
    const a = w.profiles.find((p) => p.id === ADMIN);
    expect(a.drole).toBe("master");
    expect(a.droles).toEqual(["master"]);
    expect(w.spuren.length).toBe(0);
  });

  it("② setRole avec un `droles: [master]` leurre : 403 nur_administrator, le compte reste master", async () => {
    const w = neueWelt();
    const r = await rufe(w, { action: "setRole", userId: ADMIN, drole: "teamleiter", droles: ["master"] });
    expect(r.status).toBe(403);
    expect(r.body.grund).toBe("nur_administrator");
    expect(w.profiles.find((p) => p.id === ADMIN).drole).toBe("master");
  });

  it("③ témoin : sans leurre, le retrait était déjà refusé à la Geschäftsführung", async () => {
    const r = await rufe(neueWelt(), { action: "setDroles", userId: ADMIN, droles: ["teamleiter"] });
    expect(r.status).toBe(403);
  });

  it("④ rien ne se retire : la Geschäftsführung change toujours les rôles d'un compte ordinaire, l'Administrator donne et retire master", async () => {
    const w = neueWelt();
    expect((await rufe(w, { action: "setDroles", userId: DISPO, droles: ["material", "lohn"] })).status).toBe(200);
    expect((await rufe(w, { action: "setRole", userId: DISPO, drole: "verwaltung" })).status).toBe(200);
    expect((await rufe(w, { action: "setDroles", userId: DISPO, droles: ["master"] }, "JWT-ADMIN")).status).toBe(200);
    expect(w.profiles.find((p) => p.id === DISPO).droles).toEqual(["master"]);
    expect((await rufe(w, { action: "setRole", userId: DISPO, drole: "lohn" }, "JWT-ADMIN")).status).toBe(200);
    expect(w.profiles.find((p) => p.id === DISPO).drole).toBe("lohn");
  });

  it("⑤ donner master reste réservé : la Geschäftsführung ne le donne ni par setRole ni par setDroles", async () => {
    const w = neueWelt();
    expect((await rufe(w, { action: "setRole", userId: DISPO, drole: "master" })).status).toBe(403);
    expect((await rufe(w, { action: "setDroles", userId: DISPO, droles: ["lohn", "master"] })).status).toBe(403);
    expect(w.profiles.find((p) => p.id === DISPO).drole).toBe("lohn");
  });
});

// ------------------------------------------------------------
//  resetPassword : la garde « le compte de l'Administrator ne se gère que par
//  l'Administrator » jugeait `userId` ; sans `newPassword`, le geste envoie
//  pourtant le lien à `email`. Une userId QUELCONQUE + l'e-mail de
//  l'Administrator faisait partir le lien vers lui. Sans la correction, ⑥ est rouge.
// ------------------------------------------------------------
describe("lot L EDGE — resetPassword : la cible jugée est celle qui reçoit le lien", () => {
  it("⑥ userId d'un compte ordinaire + e-mail de l'Administrator : 403, aucun lien ne part", async () => {
    const w = neueWelt();
    const r = await rufe(w, { action: "resetPassword", userId: DISPO, email: "a@x.invalid" });
    expect(r.status).toBe(403);
    expect(r.body.grund).toBe("nur_administrator");
    expect(w.links).toEqual([]);
  });

  it("⑦ rien ne se retire : la Geschäftsführung envoie le lien à un compte ordinaire ; l'Administrator à lui-même", async () => {
    const w = neueWelt();
    expect((await rufe(w, { action: "resetPassword", email: "d@x.invalid" })).status).toBe(200);
    expect((await rufe(w, { action: "resetPassword", userId: DISPO, email: "d@x.invalid" })).status).toBe(200);
    expect((await rufe(w, { action: "resetPassword", email: "a@x.invalid" }, "JWT-ADMIN")).status).toBe(200);
    expect(w.links).toEqual(["d@x.invalid", "d@x.invalid", "a@x.invalid"]);
  });

  it("⑧ témoin : l'e-mail seul de l'Administrator était déjà refusé à la Geschäftsführung", async () => {
    const w = neueWelt();
    expect((await rufe(w, { action: "resetPassword", email: "A@X.invalid " })).status).toBe(403);
    expect(w.links).toEqual([]);
  });
});
