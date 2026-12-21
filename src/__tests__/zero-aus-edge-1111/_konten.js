// ============================================================
//  ZERO-AUS edge · 11.11.2026 — le décor commun des bancs admin-accounts.
//  Le code LIVRÉ est joué par le harnais de M2.s-edge (../m2-s-edge/_welt.js :
//  transpilation TS → JS, faux createClient / Deno.serve, aucun réseau).
//  DATEN ERFUNDEN.
// ============================================================
import { ladeFunktion, anfrage, ENV, zaehle } from "../m2-s-edge/_welt.js";

export const id = (n) => "dddddddd-dddd-4ddd-8ddd-" + String(n).padStart(12, "0");
export const ADMIN = id(1), GF = id(2), GF2 = id(3), LOHN = id(4), MA = id(5), NEU_DISPO = id(6), VERW = id(7);

export function welt({ schalter = {} } = {}) {
  const profiles = [
    { id: ADMIN, email: "admin@x.invalid", role: "disposition", drole: "master", droles: ["master"], aktiv: true },
    { id: GF, email: "gf.eins@x.invalid", role: "disposition", drole: "chefin", droles: ["chefin"], aktiv: true },
    { id: GF2, email: "gf.zwei@x.invalid", role: "disposition", drole: "chefin", droles: ["chefin"], aktiv: true },
    { id: LOHN, email: "lohn@x.invalid", role: "disposition", drole: "lohn", droles: ["lohn"], aktiv: true },
    { id: MA, email: "ma.erfunden@x.invalid", role: "mitarbeiter", drole: null, droles: null, aktiv: true, mitarbeiter_id: "m01" },
    { id: NEU_DISPO, email: "neu.dispo@x.invalid", role: "disposition", drole: "teamleiter", droles: ["teamleiter"], aktiv: true },
    { id: VERW, email: "verw@x.invalid", role: "disposition", drole: "verwaltung", droles: ["verwaltung"], aktiv: true },
  ];
  const auth = profiles.map((p) => ({ id: p.id, email: p.email,
    email_confirmed_at: p.id === NEU_DISPO ? null : "2026-01-01", last_sign_in_at: p.id === NEU_DISPO ? null : "2026-11-01" }));
  const rechte = {
    [ADMIN]: ["sonder.vollzugriff", "rechte.write", "ansicht.diagnose", "sonder.mitarbeiter_einladen"],
    [GF]: ["sonder.vollzugriff", "sonder.mitarbeiter_einladen"],
    [GF2]: ["sonder.vollzugriff", "sonder.mitarbeiter_einladen"],
    [VERW]: ["sonder.mitarbeiter_einladen"],
  };
  const w = { env: ENV, profiles, auth, schalter,
    jwts: { "J-ADMIN": ADMIN, "J-GF": GF, "J-VERW": VERW } };
  const passt = (r, f) => {
    const [m, k, ...rest] = f.split(" "); const v = rest.join(" ");
    if (m === "eq") return String(r[k] ?? "") === v;
    if (m === "neq") return String(r[k] ?? "") !== v;
    if (m === "ilike") return String(r[k] ?? "").toLowerCase() === v.replace(/\\(.)/g, "$1").toLowerCase();
    return true;
  };
  w.tabellen = {
    profiles: async (a) => {
      if (w.profilFehler && a.op !== "select") return { error: { message: w.profilFehler } };
      if (w.profilFehlerObj && a.op === "update") return { data: null, error: w.profilFehlerObj };   // G38 : l'erreur Postgres telle que PostgREST la rend
      const t = profiles.filter((r) => a.filter.every((f) => passt(r, f)));
      if (a.op === "select") return { data: t.map((r) => ({ ...r })) };
      if (a.op === "update") { t.forEach((r) => Object.assign(r, a.daten)); return { data: a.zurueck ? t.map((r) => ({ ...r })) : null }; }
      if (a.op === "upsert") { const i = profiles.findIndex((r) => r.id === a.daten.id); if (i >= 0) Object.assign(profiles[i], a.daten); else profiles.push({ ...a.daten }); return { data: null }; }
      if (a.op === "delete") { t.forEach((r) => profiles.splice(profiles.indexOf(r), 1)); return { data: null }; }
      return { data: null };
    },
    app_config: async () => (w.configFehler ? { error: { message: "config kaputt" } } : { data: [{ key: "read_from", value: { ...w.schalter } }] }),
  };
  w.rpc = {
    hat_recht_fuer: async (a) => ({ data: (rechte[a.p_uid] || []).includes(a.p_recht) }),
    ma_von_source: async () => ({ data: null }),
    verlauf_anhaengen: async () => ({ data: null }),
  };
  w.authAdmin = {
    listUsers: async ({ page }) => ({ data: { users: page === 1 ? auth : [] }, error: null }),
    getUserById: async (uid) => { const u = auth.find((x) => x.id === uid); return u ? { data: { user: u }, error: null } : { data: { user: null }, error: { message: "User not found" } }; },
    inviteUserByEmail: async (email) => {
      const u = { id: id(99), email, email_confirmed_at: null, last_sign_in_at: null }; auth.push(u);
      return { data: { user: u }, error: null };
    },
    generateLink: async () => ({ data: null, error: { message: "relation \"auth.geheim_tabelle\" violates constraint" } }),
    updateUserById: async () => ({ error: null }),
    deleteUser: async () => ({ error: null }),
  };
  return w;
}

export const ruf = async (w, body, jwt) => (await ladeFunktion("admin-accounts"))(w)(anfrage(body, { jwt }));
export const passwortGesetzt = (w) => zaehle(w, (l) => l.art === "auth" && l.name === "updateUserById");
export { zaehle };
