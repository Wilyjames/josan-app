// ============================================================
//  D9 (04.11.2026) · DÉCISION n°9 DU BUSINESS-AUDIT — « KONTO UMHÄNGEN ».
//
//  Les comptes m01–m11 devaient passer sur des fiches neuves ; l'écran ne
//  savait pas relier un compte existant à une autre fiche (une invitation
//  répond 409). Ce banc JOUE `admin-accounts` (TS → JS, faux Supabase, même
//  méthode que src/__tests__/audit-g1/g1-admin-accounts.test.js) :
//   ① seul l'Administrator / la Geschäftsführung (isAdmin, comme setRole) ;
//      la Verwaltung (porte étroite des invitations) et le MA : 403 ;
//   ② le compte passe sur la nouvelle fiche — mitarbeiter_id seul ; ni rôle,
//      ni droit, ni Auth ne bougent ; le lien v2 suit (déclencheur simulé) ;
//   ③ refus si la fiche cible a déjà un compte (par id KV ou par uuid) ;
//   ④ refus : même fiche, état d'avant périmé, id inconnu (le compte Dispo est
//      accepté depuis M3 konto-fix 1208, B3 — double casquette) ;
//   ⑤ trace SERVEUR au Verlauf (konto_umgehaengt, avant → après, sans secret),
//      et le code a son libellé allemand.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { transformWithOxc } from "vite";
import { AKTION_LABEL } from "../../modules/verlauf/aktionen.js";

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
const MA2 = "55555555-5555-4555-8555-555555555555";
const DISPO2 = "44444444-4444-4444-8444-444444444444";
const UNBEKANNT = "99999999-9999-4999-8999-999999999999";
// Les fiches en base (mitarbeiter.source_key → id) : m01 (ancienne), n01 (neuve, libre), n02 (déjà prise par MA2), n03 (prise par uuid seul)
const FICHEN = { m01: "f0000000-0000-4000-8000-000000000001", n01: "f0000000-0000-4000-8000-000000000101",
  n02: "f0000000-0000-4000-8000-000000000102", n03: "f0000000-0000-4000-8000-000000000103", m02: "f0000000-0000-4000-8000-000000000002" };

function neueWelt() {
  const profiles = [
    { id: ADMIN, email: "admin@x.invalid", role: "disposition", drole: "master", droles: ["master"], aktiv: true, created_at: "1" },
    { id: VERW, email: "verw@x.invalid", role: "disposition", drole: "verwaltung", droles: ["verwaltung"], aktiv: true, created_at: "2" },
    { id: MA, email: "ma@x.invalid", role: "mitarbeiter", drole: null, droles: null, aktiv: true, created_at: "3", mitarbeiter_id: "m01", mitarbeiter_uuid: FICHEN.m01 },
    { id: MA2, email: "ma2@x.invalid", role: "mitarbeiter", drole: null, droles: null, aktiv: true, created_at: "5", mitarbeiter_id: "n02", mitarbeiter_uuid: FICHEN.n02 },
    { id: "66666666-6666-4666-8666-666666666666", email: "ma3@x.invalid", role: "mitarbeiter", aktiv: true, created_at: "6", mitarbeiter_id: "alt-schreibweise", mitarbeiter_uuid: FICHEN.n03 },
    { id: DISPO2, email: "d2@x.invalid", role: "disposition", drole: "lohn", droles: ["lohn"], aktiv: true, created_at: "4", mitarbeiter_id: null },
  ];
  const auth = profiles.map((p) => ({ id: p.id, email: p.email, email_confirmed_at: "2026-01-01" }));
  const authVorher = JSON.stringify(auth);
  const rechte = { [ADMIN]: ["sonder.vollzugriff", "rechte.write", "ansicht.diagnose", "sonder.mitarbeiter_einladen"],
    [VERW]: ["sonder.mitarbeiter_einladen"] };
  const jwts = { "JWT-ADMIN": ADMIN, "JWT-VERW": VERW, "JWT-MA": MA };
  const log = [];
  const w = { profiles, auth, authVorher, log };
  // trg_06_mitarbeiter_link (20261027030100) : un mitarbeiter_id qui CHANGE
  // (uuid non posé dans la même écriture) reçoit profil_mitarbeiter_ziel :
  // la fiche vivante, et aucun autre compte sur elle.
  const ziel = (selbst, ref) => {
    const uuid = FICHEN[ref] || null;
    if (!uuid) return null;
    const besetzt = profiles.some((o) => o.id !== selbst && (o.mitarbeiter_uuid === uuid || FICHEN[o.mitarbeiter_id] === uuid));
    return besetzt ? null : uuid;
  };
  function query() {
    const st = { op: "select", cols: "*", f: [], payload: null, returning: false };
    const projizieren = (r, cols) => (cols === "*" ? { ...r } : Object.fromEntries(cols.split(",").map((c) => [c.trim(), r[c.trim()] ?? null])));
    const treffer = () => profiles.filter((r) => st.f.every(([k, v, neg]) => (neg ? r[k] !== v : r[k] === v)));
    const exec = async () => {
      log.push(["from", st.op, JSON.stringify(st.payload), JSON.stringify(st.f)]);
      if (st.op === "select") return { data: treffer().map((r) => projizieren(r, st.cols)), error: null };
      if (st.op === "update") {
        const t = treffer();
        t.forEach((r) => {
          const alt = r.mitarbeiter_id;
          Object.assign(r, st.payload);
          if ("mitarbeiter_id" in st.payload && !("mitarbeiter_uuid" in st.payload) && st.payload.mitarbeiter_id !== alt)
            r.mitarbeiter_uuid = ziel(r.id, r.mitarbeiter_id);
        });
        return { data: st.returning ? t.map((r) => projizieren(r, st.cols)) : null, error: null };
      }
      return { data: null, error: null };
    };
    const q = {
      select(cols = "*") { if (st.op === "select") st.cols = cols; else { st.returning = true; st.cols = cols; } return q; },
      update(p) { st.op = "update"; st.payload = p; return q; },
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
        admin: {
          listUsers: async () => ({ data: { users: auth }, error: null }),
          getUserById: async (id) => ({ data: { user: auth.find((x) => x.id === id) || null }, error: null }),
          updateUserById: async () => { log.push(["authSchreiben"]); return { error: null }; },
          deleteUser: async () => { log.push(["authSchreiben"]); return { error: null }; },
        },
      },
      from: (t) => query(t),
      rpc: async (name, args) => {
        log.push(["rpc", wer, name, args, jwtKopf]);
        if (name === "hat_recht_fuer") return { data: (rechte[args.p_uid] || []).includes(args.p_recht), error: null };
        if (name === "ma_von_source") return { data: FICHEN[args.p_key] || null, error: null };
        if (name === "verlauf_anhaengen") return { data: { neu: 1, bereits: 0 }, error: null };
        return { data: null, error: { message: "unbekannt" } };
      },
    };
  };
  w.Deno = { env: { get: (k) => ({ SUPABASE_URL: "http://sb.invalid", SUPABASE_SERVICE_ROLE_KEY: "SERVICE", SUPABASE_ANON_KEY: "ANON" })[k] } };
  return w;
}

const anfrage = (jwt, body) => new Request("http://fn.invalid/admin-accounts", {
  method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwt}` }, body: JSON.stringify(body) });
async function rufe(w, jwt, body) {
  const r = await (await fonction())(w)(anfrage(jwt, body));
  return { status: r.status, body: await r.json() };
}
const spuren = (w) => w.log.filter((l) => l[0] === "rpc" && l[2] === "verlauf_anhaengen");
const profil = (w, id) => w.profiles.find((p) => p.id === id);
const UMH = (extra = {}) => ({ action: "kontoUmhaengen", userId: MA, mitarbeiter_id: "n01", vorher_mitarbeiter_id: "m01",
  vorher_name: "Alte Akte", ziel_name: "Neue Akte", ...extra });

describe("D9 · ① wer darf umhängen", () => {
  it("Administrator : 200", async () => {
    expect((await rufe(neueWelt(), "JWT-ADMIN", UMH())).status).toBe(200);
  });
  it("Verwaltung (darf nur einladen) : 403, nichts geschrieben", async () => {
    const w = neueWelt();
    const r = await rufe(w, "JWT-VERW", UMH());
    expect(r.status).toBe(403);
    expect(profil(w, MA).mitarbeiter_id).toBe("m01");
  });
  it("Mitarbeiter : 403", async () => {
    expect((await rufe(neueWelt(), "JWT-MA", UMH())).status).toBe(403);
  });
});

describe("D9 · ② das Konto hängt danach an der neuen Akte — sonst ändert sich nichts", () => {
  it("mitarbeiter_id und der v2-Link folgen ; Rolle, Profile, aktiv, Auth unverändert", async () => {
    const w = neueWelt();
    const vorher = { ...profil(w, MA) };
    const r = await rufe(w, "JWT-ADMIN", UMH());
    expect(r.body).toMatchObject({ ok: true, spur: true, verknuepft: true });
    const p = profil(w, MA);
    expect(p.mitarbeiter_id).toBe("n01");
    expect(p.mitarbeiter_uuid).toBe(FICHEN.n01);
    for (const k of ["role", "drole", "droles", "aktiv", "email"]) expect(p[k], k).toEqual(vorher[k]);
    expect(JSON.stringify(w.auth)).toBe(w.authVorher);
    expect(w.log.some((l) => l[0] === "authSchreiben")).toBe(false);
    const updates = w.log.filter((l) => l[0] === "from" && l[1] === "update");
    expect(updates).toHaveLength(1);
    expect(JSON.parse(updates[0][2])).toEqual({ mitarbeiter_id: "n01" });
    // kein Rechte-Schreiben : nur Lesefragen an hat_recht_fuer
    expect(w.log.filter((l) => l[0] === "rpc").map((l) => l[2]).every((n) => ["hat_recht_fuer", "ma_von_source", "verlauf_anhaengen", "edge_drossel_zaehlen"].includes(n))).toBe(true);   // T23 12.11 : admin-accounts compte ses appels (aucune écriture de droit)
  });
  it("Akte noch nicht in der Datenbank : umgehängt, verknuepft=false (der Auslöser holt es nach)", async () => {
    const w = neueWelt();
    const r = await rufe(w, "JWT-ADMIN", UMH({ mitarbeiter_id: "nur-kv" }));
    expect(r.status).toBe(200);
    expect(r.body.verknuepft).toBe(false);
    expect(profil(w, MA).mitarbeiter_id).toBe("nur-kv");
  });
});

describe("D9 · ③ die Zielakte hat schon ein Konto", () => {
  it("per KV-Id : 409 akte_hat_konto, nichts geschrieben, keine Spur", async () => {
    const w = neueWelt();
    const r = await rufe(w, "JWT-ADMIN", UMH({ mitarbeiter_id: "n02" }));
    expect(r.status).toBe(409);
    expect(r.body.grund).toBe("akte_hat_konto");
    expect(profil(w, MA).mitarbeiter_id).toBe("m01");
    expect(spuren(w)).toHaveLength(0);
  });
  it("per v2-Link (andere Schreibweise der Id) : 409 akte_hat_konto", async () => {
    const w = neueWelt();
    const r = await rufe(w, "JWT-ADMIN", UMH({ mitarbeiter_id: "n03" }));
    expect(r.status).toBe(409);
    expect(r.body.grund).toBe("akte_hat_konto");
  });
});

describe("D9 · ④ M3 konto-fix 1208 (B3) : un Dispositions-Zugang wird verknüpft", () => {
  it("DISPO2 → n01 : 200, nur mitarbeiter_id, Rolle bleibt", async () => {
    const w = neueWelt();
    const r = await rufe(w, "JWT-ADMIN", UMH({ userId: DISPO2, vorher_mitarbeiter_id: "" }));
    expect(r.status).toBe(200);
    const p = w.profiles.find((x) => x.id === DISPO2);
    expect([p.role, p.drole, p.mitarbeiter_id]).toEqual(["disposition", "lohn", "n01"]);
  });
});

describe("D9 · ④ die übrigen Refus", () => {
  const FAELLE = [
    ["gleiche Akte", { mitarbeiter_id: "m01" }, 409, "gleiche_akte"],
    ["veraltetes Vorher", { vorher_mitarbeiter_id: "m02" }, 409, "veraltet"],
    ["unbekannte userId", { userId: UNBEKANNT }, 404, "kein_konto"],
    ["ohne Zielakte", { mitarbeiter_id: "  " }, 400, undefined],
  ];
  for (const [name, extra, status, grund] of FAELLE) {
    it(name, async () => {
      const w = neueWelt();
      const r = await rufe(w, "JWT-ADMIN", UMH(extra));
      expect(r.status).toBe(status);
      if (grund) expect(r.body.grund).toBe(grund);
      expect(typeof r.body.error).toBe("string");
      expect(w.log.some((l) => l[0] === "from" && l[1] === "update")).toBe(false);
      expect(spuren(w)).toHaveLength(0);
    });
  }
});

describe("D9 · ⑤ die Spur am Server", () => {
  it("konto_umgehaengt, alt → neu, im Namen des Aufrufers, mit beiden Akten", async () => {
    const w = neueWelt();
    await rufe(w, "JWT-ADMIN", UMH());
    const s = spuren(w);
    expect(s).toHaveLength(1);
    const [, wer, , args, kopf] = s[0];
    expect(wer).toBe("aufrufer");
    expect(kopf).toBe("Bearer JWT-ADMIN");
    const e = args.p_eintraege[0];
    expect(e).toMatchObject({ domaene: "zugaenge", aktion: "konto_umgehaengt", vorher: "m01", nachher: "n01" });
    expect(JSON.parse(e.ref)).toEqual({ userId: MA });
    expect(e.details).toMatchObject({ quelle: "server", aktion_api: "kontoUmhaengen", akte_vorher_name: "Alte Akte", akte_nachher_name: "Neue Akte" });
  });
  it("der Code hat seinen deutschen Verlauf-Text", () => {
    expect(AKTION_LABEL.konto_umgehaengt).toBe("Konto umgehängt");
  });
});
