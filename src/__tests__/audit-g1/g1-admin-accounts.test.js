// ============================================================
//  AUDIT 04.11.2026 · lot g1 — `admin-accounts` JOUÉE, pas lue.
//
//  Les bancs précédents de cette fonction (bugs947/l15, l16-vivants) lisent
//  le TEXTE de la source, faute de pouvoir monter Deno. Celui-ci traduit
//  index.ts (TS → JS), lui donne un faux Supabase (profils, Auth, droits,
//  journal) et APPELLE `behandeln` : la preuve est un comportement.
//
//   AUD-D01-G1-004  le 403 ne rend plus rôle / drole / uid de l'appelant ;
//   AUD-D01-G1-005  setActive sur un id inconnu → 404 (et plus 200 ok) ;
//   AUD-D01-G1-006  delete : Auth d'abord, 404 si rien, message allemand,
//                   « profilEntfernt » ne ment plus ;
//   AUD-D01-G1-007  GET → « Nur POST erlaubt » (et plus « POST attendu ») ;
//   AUD-D01-G1-009  chaque écriture de compte laisse une trace SERVEUR
//                   (verlauf_anhaengen au nom de l'appelant), sans secret ;
//   AUD-D01-G1-010  les questions de droit partent ensemble, Auth gardé 60 s ;
//   AUD-D01-G1-011  list sans `select *` (ni einstellungen ni avatar_*) ;
//   verify_jwt=false : sans jeton valide, 401 — la fonction juge elle-même.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { transformWithOxc } from "vite";

const SRC = readFileSync(new URL("../../../supabase/functions/admin-accounts/index.ts", import.meta.url), "utf8")
  .replace(/\r\n/g, "\n");

async function fonction() {
  const js = (await transformWithOxc(SRC, "index.ts", { lang: "ts" })).code
    .replace(/^import .*$/m, "")
    .replace(/Deno\.serve\(.*\);?\s*$/m, "")
    .replace(/export (const|function|async function|let) /g, "$1 ");
  return (welt) => new Function("createClient", "Deno", js + "\nreturn { behandeln };")(welt.createClient, welt.Deno).behandeln;
}

const ADMIN = "11111111-1111-4111-8111-111111111111";
const VERW = "22222222-2222-4222-8222-222222222222";
const MA = "33333333-3333-4333-8333-333333333333";
const DISPO2 = "44444444-4444-4444-8444-444444444444";
const UNBEKANNT = "99999999-9999-4999-8999-999999999999";

function neueWelt({ rpcMs = 0 } = {}) {
  const profiles = [
    { id: ADMIN, email: "admin@x.invalid", role: "disposition", drole: "master", droles: ["master"], aktiv: true, created_at: "1",
      einstellungen: { geheim: 1 }, avatar_path: "a.png", zuletzt_gesehen_am: "2026-11-03", dispo_seit: "x", rolle: "administrator", name: "A" },
    { id: VERW, email: "verw@x.invalid", role: "disposition", drole: "verwaltung", droles: ["verwaltung"], aktiv: true, created_at: "2",
      einstellungen: { geheim: 2 }, rolle: "verwaltung", name: "V" },
    { id: MA, email: "ma@x.invalid", role: "mitarbeiter", drole: null, droles: null, aktiv: true, created_at: "3", mitarbeiter_id: "m01" },
    { id: DISPO2, email: "d2@x.invalid", role: "disposition", drole: "lohn", droles: ["lohn"], aktiv: true, created_at: "4" },
  ];
  const auth = [ADMIN, VERW, MA, DISPO2].map((id) => ({ id, email: profiles.find((p) => p.id === id).email,
    email_confirmed_at: "2026-01-01", last_sign_in_at: "2026-11-03T10:00:00Z" }));
  const rechte = { [ADMIN]: ["sonder.vollzugriff", "rechte.write", "ansicht.diagnose", "sonder.mitarbeiter_einladen"],
    [VERW]: ["sonder.mitarbeiter_einladen"] };
  const jwts = { "JWT-ADMIN": ADMIN, "JWT-VERW": VERW, "JWT-MA": MA };
  const log = [];
  let inFlight = 0, maxInFlight = 0;
  const pause = (ms) => (ms ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve());
  const w = { profiles, auth, rechte, log, authFehlerBeimLoeschen: null, get maxInFlight() { return maxInFlight; } };

  function query(table) {
    const st = { op: "select", cols: "*", f: [], payload: null, returning: false };
    const projizieren = (r, cols) => (cols === "*" ? { ...r } : Object.fromEntries(cols.split(",").map((c) => [c.trim(), r[c.trim()]]).filter(([, v]) => v !== undefined)));
    const treffer = () => profiles.filter((r) => st.f.every(([k, v, neg]) => (neg ? r[k] !== v : r[k] === v)));
    const exec = async () => {
      log.push(["from", table, st.op, st.cols, JSON.stringify(st.f)]);
      if (st.op === "select") return { data: treffer().map((r) => projizieren(r, st.cols)), error: null };
      if (st.op === "update") { const t = treffer(); t.forEach((r) => Object.assign(r, st.payload)); return { data: st.returning ? t.map((r) => projizieren(r, st.cols)) : null, error: null }; }
      if (st.op === "delete") { const t = treffer(); t.forEach((r) => profiles.splice(profiles.indexOf(r), 1)); return { data: null, error: null }; }
      if (st.op === "upsert") { const i = profiles.findIndex((r) => r.id === st.payload.id); if (i >= 0) Object.assign(profiles[i], st.payload); else profiles.push({ ...st.payload }); return { data: null, error: null }; }
      return { data: null, error: null };
    };
    const q = {
      select(cols = "*") { if (st.op === "select") st.cols = cols; else { st.returning = true; st.cols = cols; } return q; },
      update(p) { st.op = "update"; st.payload = p; return q; },
      delete() { st.op = "delete"; return q; },
      upsert(p) { st.op = "upsert"; st.payload = p; return q; },
      eq(k, v) { st.f.push([k, v, false]); return q; },
      neq(k, v) { st.f.push([k, v, true]); return q; },
      order() { return q; },
      async maybeSingle() { const r = await exec(); return { data: (r.data || [])[0] || null, error: r.error }; },
      then(res, rej) { return exec().then(res, rej); },
    };
    return q;
  }

  w.createClient = (_url, key, opts) => {
    const wer = key === "ANON" ? "aufrufer" : "service";
    const jwtKopf = opts?.global?.headers?.Authorization || "";
    return {
      auth: {
        getUser: async (jwt) => (jwts[jwt] ? { data: { user: { id: jwts[jwt] } }, error: null } : { data: { user: null }, error: { message: "invalid JWT" } }),
        resetPasswordForEmail: async () => ({ error: null }),
        admin: {
          listUsers: async ({ page }) => { log.push(["listUsers", page]); return { data: { users: page === 1 ? auth : [] }, error: null }; },
          getUserById: async (id) => { const u = auth.find((x) => x.id === id); return u ? { data: { user: u }, error: null } : { data: { user: null }, error: { message: "User not found" } }; },
          deleteUser: async (id) => {
            log.push(["deleteUser", id]);
            if (w.authFehlerBeimLoeschen) return { error: { message: w.authFehlerBeimLoeschen } };
            const i = auth.findIndex((x) => x.id === id);
            if (i < 0) return { error: { message: "User not found" } };
            auth.splice(i, 1);
            const p = profiles.findIndex((x) => x.id === id); if (p >= 0) profiles.splice(p, 1);   // ON DELETE CASCADE
            return { error: null };
          },
          updateUserById: async () => ({ error: null }),
          generateLink: async () => ({ data: null, error: { message: "nein" } }),
          inviteUserByEmail: async () => ({ data: null, error: { message: "nein" } }),
        },
      },
      from: (t) => query(t),
      rpc: async (name, args) => {
        log.push(["rpc", wer, name, args, jwtKopf]);
        inFlight++; maxInFlight = Math.max(maxInFlight, inFlight);
        await pause(rpcMs);
        inFlight--;
        if (name === "hat_recht_fuer") return { data: (rechte[args.p_uid] || []).includes(args.p_recht), error: null };
        if (name === "verlauf_anhaengen") return { data: { neu: 1, bereits: 0 }, error: null };
        return { data: null, error: { message: "unbekannt" } };
      },
    };
  };
  w.Deno = { env: { get: (k) => ({ SUPABASE_URL: "http://sb.invalid", SUPABASE_SERVICE_ROLE_KEY: "SERVICE", SUPABASE_ANON_KEY: "ANON" })[k] } };
  return w;
}

const anfrage = (jwt, body, method = "POST") => new Request("http://fn.invalid/admin-accounts", {
  method, headers: { "Content-Type": "application/json", ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}) },
  ...(method === "POST" ? { body: JSON.stringify(body) } : {}),
});
async function rufe(w, jwt, body, method) {
  const behandeln = (await fonction())(w);
  const r = await behandeln(anfrage(jwt, body, method));
  return { status: r.status, body: await r.json() };
}
const spuren = (w) => w.log.filter((l) => l[0] === "rpc" && l[2] === "verlauf_anhaengen");

describe("AUD-D01-G1-007 · GET", () => {
  it("antwortet deutsch", async () => {
    const r = await rufe(neueWelt(), "JWT-ADMIN", null, "GET");
    expect(r.status).toBe(405);
    expect(r.body.error).toBe("Nur POST erlaubt");
  });
});

describe("verify_jwt=false · die Funktion prüft den Jeton selbst", () => {
  it("ohne Jeton 401, mit ungültigem Jeton 401", async () => {
    expect((await rufe(neueWelt(), null, { action: "list" })).status).toBe(401);
    expect((await rufe(neueWelt(), "gefaelscht", { action: "list" })).status).toBe(401);
  });
});

describe("AUD-D01-G1-004 · der 403 nennt den Grund, nicht die Person", () => {
  it("weder role= noch drole= noch die uid", async () => {
    const r = await rufe(neueWelt(), "JWT-MA", { action: "setActive", userId: DISPO2, aktiv: false });
    expect(r.status).toBe(403);
    const t = JSON.stringify(r.body);
    expect(t).not.toMatch(/role=|drole=|uid=/);
    expect(t).not.toContain(MA);
    expect(r.body.error).toBe("Keine Berechtigung");
  });
});

describe("AUD-D01-G1-005 · setActive auf unbekannte userId", () => {
  it("404 kein_konto statt 200 ok", async () => {
    const w = neueWelt();
    const r = await rufe(w, "JWT-ADMIN", { action: "setActive", userId: UNBEKANNT, aktiv: false });
    expect(r.status).toBe(404);
    expect(r.body.grund).toBe("kein_konto");
    expect(spuren(w)).toHaveLength(0);
  });
  it("bekannte userId : 200 und das Konto ist deaktiviert", async () => {
    const w = neueWelt();
    const r = await rufe(w, "JWT-ADMIN", { action: "setActive", userId: DISPO2, aktiv: false });
    expect(r.status).toBe(200);
    expect(w.profiles.find((p) => p.id === DISPO2).aktiv).toBe(false);
  });
});

describe("AUD-D01-G1-006 · delete", () => {
  it("unbekannte userId : 404 auf Deutsch, kein « profilEntfernt: true »", async () => {
    const r = await rufe(neueWelt(), "JWT-ADMIN", { action: "delete", userId: UNBEKANNT });
    expect(r.status).toBe(404);
    expect(r.body.error).toBe("Kein Konto zu dieser userId.");
    expect(r.body.profilEntfernt).not.toBe(true);
  });
  it("Auth lehnt ab : das Profil bleibt, und die Antwort sagt es auf Deutsch", async () => {
    const w = neueWelt();
    w.authFehlerBeimLoeschen = "Database error deleting user";
    const r = await rufe(w, "JWT-ADMIN", { action: "delete", userId: DISPO2 });
    expect(r.status).toBe(400);
    expect(r.body.profilEntfernt).toBe(false);
    expect(r.body.error).toMatch(/Anmeldedienst/);
    expect(w.profiles.some((p) => p.id === DISPO2), "kein Konto ohne Profil").toBe(true);
  });
  it("Erfolg : Auth zuerst, dann Profil ; beides weg", async () => {
    const w = neueWelt();
    const r = await rufe(w, "JWT-ADMIN", { action: "delete", userId: DISPO2 });
    expect(r.status).toBe(200);
    const iAuth = w.log.findIndex((l) => l[0] === "deleteUser");
    const iProf = w.log.findIndex((l) => l[0] === "from" && l[2] === "delete");
    expect(iAuth).toBeGreaterThan(-1);
    expect(iAuth).toBeLessThan(iProf);
    expect(w.profiles.some((p) => p.id === DISPO2)).toBe(false);
    expect(w.auth.some((p) => p.id === DISPO2)).toBe(false);
  });
});

describe("AUD-D01-G1-009 · jede Kontoänderung hinterlässt eine Server-Spur", () => {
  const faelle = [
    [{ action: "setRole", userId: DISPO2, drole: "material" }, "rollen_geaendert"],
    [{ action: "setDroles", userId: DISPO2, droles: ["material", "lohn"] }, "rollen_geaendert"],
    [{ action: "setActive", userId: DISPO2, aktiv: false }, "zugang_deaktiviert"],
    [{ action: "resetPassword", userId: DISPO2, newPassword: "Temp-Geheim-12345" }, "passwort_zurueckgesetzt"],
    [{ action: "delete", userId: DISPO2 }, "zugang_geloescht"],
  ];
  for (const [body, aktion] of faelle) {
    it(`${body.action} → ${aktion}, im Namen des Aufrufers, ohne Geheimnis`, async () => {
      const w = neueWelt();
      const r = await rufe(w, "JWT-ADMIN", body);
      expect(r.status, JSON.stringify(r.body)).toBe(200);
      const s = spuren(w);
      expect(s, "genau eine Spur").toHaveLength(1);
      const [, wer, , args, kopf] = s[0];
      expect(wer, "nicht service_role : auth.uid() muss der Aufrufer sein").toBe("aufrufer");
      expect(kopf).toBe("Bearer JWT-ADMIN");
      const e = args.p_eintraege[0];
      expect(e.domaene).toBe("zugaenge");
      expect(e.aktion).toBe(aktion);
      expect(e.id).toMatch(/^[A-Za-z0-9_-]{4,64}$/);
      expect(JSON.parse(e.ref).userId).toBe(DISPO2);
      expect(JSON.stringify(args)).not.toContain("Temp-Geheim-12345");
      expect(r.body.spur).toBe(true);
    });
  }
  it("setRole trägt vorher → nachher", async () => {
    const w = neueWelt();
    await rufe(w, "JWT-ADMIN", { action: "setRole", userId: DISPO2, drole: "material" });
    const e = spuren(w)[0][3].p_eintraege[0];
    expect(e.vorher).toBe("lohn");
    expect(e.nachher).toBe("material");
  });
  it("ein Refus hinterlässt keine Spur", async () => {
    const w = neueWelt();
    await rufe(w, "JWT-MA", { action: "delete", userId: DISPO2 });
    expect(spuren(w)).toHaveLength(0);
  });
});

describe("AUD-D01-G1-010/011 · list", () => {
  it("liest benannte Spalten : weder einstellungen noch avatar_* noch zuletzt_gesehen_am", async () => {
    const w = neueWelt();
    const r = await rufe(w, "JWT-VERW", { action: "list" });
    expect(r.status).toBe(200);
    const sel = w.log.find((l) => l[0] === "from" && l[1] === "profiles" && l[2] === "select" && l[4] === "[]");
    expect(sel[3]).not.toBe("*");
    for (const p of r.body.profiles) {
      for (const k of ["einstellungen", "avatar_path", "zuletzt_gesehen_am", "dispo_seit", "last_sign_in_at"]) expect(p, k).not.toHaveProperty(k);
      expect(p).toHaveProperty("confirmed");
    }
    // was die Bildschirme lesen, ist noch da
    const a = r.body.profiles.find((p) => p.id === ADMIN);
    for (const k of ["id", "email", "role", "drole", "droles", "aktiv", "name", "rolle"]) expect(a, k).toHaveProperty(k);
    expect(r.body.profiles.find((p) => p.id === MA).mitarbeiter_id).toBe("m01");
  });
  it("die Rechtefragen laufen gleichzeitig (nicht drei Runden nacheinander)", async () => {
    const w = neueWelt({ rpcMs: 30 });
    const r = await rufe(w, "JWT-ADMIN", { action: "list" });
    expect(r.status).toBe(200);
    expect(w.maxInFlight).toBeGreaterThanOrEqual(2);
  });
  it("Auth wird in derselben Instanz 60 s gehalten", async () => {
    const w = neueWelt();
    const behandeln = (await fonction())(w);
    await behandeln(anfrage("JWT-ADMIN", { action: "list" }));
    await behandeln(anfrage("JWT-ADMIN", { action: "list" }));
    expect(w.log.filter((l) => l[0] === "listUsers")).toHaveLength(1);
  });
});
