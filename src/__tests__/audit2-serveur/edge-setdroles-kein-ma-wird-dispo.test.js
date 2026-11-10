// ============================================================
//  AUDIT2 SERVEUR · EDGE-1 (10.11.2026) — `setDroles` PROMOUVAIT UN MITARBEITER.
//
//  BUGS-947 n°24 a fermé ce trou pour `setRole` (« changer un rôle Dispo reste
//  permis ; faire NAÎTRE un accès Dispo par ce geste ne l'est plus »). Sa
//  jumelle `setDroles` — le geste que l'écran « Rollen » envoie réellement —
//  écrivait toujours `role: "disposition"` sans lire le rôle actuel du compte.
//
//  Le banc JOUE la fonction (TS → JS, faux Supabase), comme audit-g1.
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

function neueWelt() {
  const profiles = [
    { id: GF, email: "gf@x.invalid", role: "disposition", drole: "chefin", droles: ["chefin"], aktiv: true },
    { id: MA, email: "ma@x.invalid", role: "mitarbeiter", drole: null, droles: null, aktiv: true, mitarbeiter_id: "m01" },
    { id: DISPO, email: "d@x.invalid", role: "disposition", drole: "lohn", droles: ["lohn"], aktiv: true },
  ];
  const rechte = { [GF]: ["sonder.vollzugriff"] };
  const spuren = [];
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
    profiles, spuren,
    createClient: () => ({
      auth: { getUser: async (jwt) => (jwt === "JWT-GF" ? { data: { user: { id: GF } }, error: null } : { data: { user: null }, error: { message: "invalid" } }) },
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

async function rufe(w, body) {
  const behandeln = await fonction(w);
  const r = await behandeln(new Request("http://fn.invalid/admin-accounts", {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer JWT-GF" }, body: JSON.stringify(body),
  }));
  return { status: r.status, body: await r.json() };
}

describe("audit2 serveur EDGE-1 — setDroles ne fait plus naître un accès Disposition", () => {
  it("un compte Mitarbeiter reste Mitarbeiter : 409 kein_dispo_konto, rien n'est écrit, aucune trace", async () => {
    const w = neueWelt();
    const r = await rufe(w, { action: "setDroles", userId: MA, droles: ["chefin"] });
    expect(r.status).toBe(409);
    expect(r.body.grund).toBe("kein_dispo_konto");
    const ma = w.profiles.find((p) => p.id === MA);
    expect(ma.role, "le compte n'a pas changé de monde").toBe("mitarbeiter");
    expect(ma.drole).toBe(null);
    expect(w.spuren.length, "un refus ne laisse pas de trace « rollen_geaendert »").toBe(0);
  });

  it("le geste ordinaire reste permis : changer les rôles d'un accès Disposition existant", async () => {
    const w = neueWelt();
    const r = await rufe(w, { action: "setDroles", userId: DISPO, droles: ["material", "lohn"] });
    expect(r.status).toBe(200);
    expect(r.body.ok).toBe(true);
    const d = w.profiles.find((p) => p.id === DISPO);
    expect(d.role).toBe("disposition");
    expect(d.drole).toBe("material");
    expect(d.droles).toEqual(["material", "lohn"]);
    expect(w.spuren.length).toBe(1);
  });

  it("le témoin : setRole refusait déjà le même compte, avec le même code", async () => {
    const r = await rufe(neueWelt(), { action: "setRole", userId: MA, drole: "lohn" });
    expect(r.status).toBe(409);
    expect(r.body.grund).toBe("kein_dispo_konto");
  });
});
