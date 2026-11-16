// ============================================================
//  AUDIT2 SERVEUR · EDGE-4 (10.11.2026, restes R8) — `kartenlink` NE LISAIT
//  PAS `profiles.aktiv`.
//
//  Un compte désactivé garde un JWT valable jusqu'à son échéance : `notify`
//  et `admin-accounts` relisent `profiles.aktiv` et le refusent ; `kartenlink`
//  résolvait encore ses liens (un appel sortant du serveur par requête).
//  Même contrôle, même refus que `notify` : 403 « Keine Berechtigung ».
//
//  Le banc JOUE la fonction (TS → JS, faux Supabase, résolution factice — aucun
//  réseau), comme edge-setdroles.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { transformWithOxc } from "vite";
import * as regeln from "../../../supabase/functions/kartenlink/regeln.js";

const SRC = readFileSync(new URL("../../../supabase/functions/kartenlink/index.ts", import.meta.url), "utf8")
  .replace(/\r\n/g, "\n");

const AKTIV = "11111111-1111-4111-8111-111111111111";
const GESPERRT = "22222222-2222-4222-8222-222222222222";
const OHNE_PROFIL = "33333333-3333-4333-8333-333333333333";
const ALT = "44444444-4444-4444-8444-444444444444";       // `aktiv` null : colonne nullable, compte d'avant — actif
const JWT = { "JWT-AKTIV": AKTIV, "JWT-GESPERRT": GESPERRT, "JWT-OHNE": OHNE_PROFIL, "JWT-ALT": ALT };
const LINK = "https://maps.app.goo.gl/AbCdEf123";

function neueWelt({ dienst = true } = {}) {
  const profiles = [{ id: AKTIV, aktiv: true }, { id: GESPERRT, aktiv: false }, { id: ALT, aktiv: null }];
  const w = { aufgeloest: [], gelesenMit: [], drossel: 0 };
  const klient = (schluessel, opt) => ({
    auth: { getUser: async (jwt) => (JWT[jwt] ? { data: { user: { id: JWT[jwt] } }, error: null } : { data: { user: null }, error: { message: "invalid" } }) },
    from: (tabelle) => {
      const f = [];
      const q = {
        select() { return q; },
        eq(k, v) { f.push([k, v]); return q; },
        async maybeSingle() {
          w.gelesenMit.push({ tabelle, schluessel, kopf: opt && opt.global && opt.global.headers && opt.global.headers.Authorization });
          return { data: profiles.find((r) => f.every(([k, v]) => r[k] === v)) || null, error: null };
        },
      };
      return q;
    },
    rpc: async (name) => { if (name === "edge_drossel_zaehlen") { w.drossel += 1; return { data: true, error: null }; } return { data: null, error: { message: "unbekannt" } }; },
  });
  w.createClient = (_url, schluessel, opt) => klient(schluessel, opt);
  w.Deno = { env: { get: (k) => ({ SUPABASE_URL: "http://sb.invalid", SUPABASE_ANON_KEY: "ANON", ...(dienst ? { SUPABASE_SERVICE_ROLE_KEY: "SERVICE" } : {}) })[k] } };
  w.kurzLinkAufloesen = async (url) => { w.aufgeloest.push(url); return { punkt: { lat: 52.5, lon: 13.4 } }; };
  return w;
}

async function fonction(w) {
  const js = (await transformWithOxc(SRC, "index.ts", { lang: "ts" })).code
    .replace(/^import .*$/gm, "")
    .replace(/Deno\.serve\(.*\);?\s*$/m, "");
  return new Function("createClient", "Deno", "kurzLinkAufloesen", "startErlaubt", "anfrageUrlLesen", "MAX_ANFRAGE", js + "\nreturn { behandeln };")(
    w.createClient, w.Deno, w.kurzLinkAufloesen, regeln.startErlaubt, regeln.anfrageUrlLesen, regeln.MAX_ANFRAGE).behandeln;
}

async function rufe(w, jwt, url = LINK) {
  const behandeln = await fonction(w);
  const r = await behandeln(new Request("http://fn.invalid/kartenlink", {
    method: "POST", headers: { "Content-Type": "application/json", ...(jwt ? { Authorization: "Bearer " + jwt } : {}) }, body: JSON.stringify({ url }),
  }));
  return { status: r.status, body: await r.json() };
}

describe("audit2 serveur EDGE-4 — kartenlink refuse un compte désactivé", () => {
  it("compte désactivé au JWT encore valable : 403 « Keine Berechtigung », AUCUNE résolution (aucun appel sortant)", async () => {
    const w = neueWelt();
    const r = await rufe(w, "JWT-GESPERRT");
    expect(r.status).toBe(403);
    expect(r.body).toEqual({ error: "Keine Berechtigung" });
    expect(w.aufgeloest).toEqual([]);
  });

  it("le témoin : un compte actif résout son lien comme avant", async () => {
    const w = neueWelt();
    const r = await rufe(w, "JWT-AKTIV");
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ punkt: { lat: 52.5, lon: 13.4 } });
    expect(w.aufgeloest).toEqual([LINK]);
    expect(w.gelesenMit).toEqual([{ tabelle: "profiles", schluessel: "SERVICE", kopf: undefined }]);
  });

  it("`aktiv` null (colonne nullable, compte d'avant) reste actif — la règle de notify : `aktiv === false` refuse", async () => {
    const r = await rufe(neueWelt(), "JWT-ALT");
    expect(r.status).toBe(200);
  });

  it("aucun profil lisible : refus (fermé, pas ouvert)", async () => {
    const w = neueWelt();
    const r = await rufe(w, "JWT-OHNE");
    expect(r.status).toBe(403);
    expect(w.aufgeloest).toEqual([]);
  });

  it("sans clé de service : le compte lit SA ligne avec SON JWT — le refus tient", async () => {
    const w = neueWelt({ dienst: false });
    expect((await rufe(w, "JWT-GESPERRT")).status).toBe(403);
    expect(w.gelesenMit[0]).toEqual({ tabelle: "profiles", schluessel: "ANON", kopf: "Bearer JWT-GESPERRT" });
    expect(w.aufgeloest).toEqual([]);
    const v = neueWelt({ dienst: false });
    expect((await rufe(v, "JWT-AKTIV")).status).toBe(200);
  });

  it("les refus d'avant tiennent, dans le même ordre : 401 sans JWT / JWT inconnu, 400 hôte interdit", async () => {
    expect((await rufe(neueWelt(), null)).status).toBe(401);
    expect((await rufe(neueWelt(), "JWT-FALSCH")).status).toBe(401);
    const w = neueWelt();
    const r = await rufe(w, "JWT-AKTIV", "https://boese.invalid/x");
    expect(r.status).toBe(400);
    expect(r.body.grund).toBe("nicht_erlaubt");
    expect(w.aufgeloest).toEqual([]);
  });

  it("même forme que notify : la lecture de `profiles.aktiv` et le refus 403", () => {
    const notify = readFileSync(new URL("../../../supabase/functions/notify/index.ts", import.meta.url), "utf8");
    expect(notify).toContain('absender.aktiv === false) return json({ error: "Keine Berechtigung" }, 403);');
    expect(SRC).toContain('if (!profil || profil.aktiv === false) return json({ error: "Keine Berechtigung" }, 403);');
  });
});
