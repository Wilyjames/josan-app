// ============================================================
//  T23 · 12.11.2026 — admin-accounts et konfig, joués en entier (code LIVRÉ).
//   ① limite d'appels : la base dit « non » (edge_drossel_zaehlen) → 429, et
//     plus aucun geste (ni droits, ni profil) ; base muette → la Map de
//     l'instance limite (konfig : 60 / 10 min, admin-accounts : 200 / 10 min) ;
//   ② erreurs en clair : le texte brut d'Auth / de Postgres ne sort plus dans
//     la réponse (champ `roh`, `error` = message brut), il reste au journal ;
//   ③ FUNKTION_VERSION dans chaque fonction.
//  Sans le correctif : ① ② ③ rouges. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { ladeFunktion, anfrage, ENV, zaehle, quelle } from "../m2-s-edge/_welt.js";

const ADMIN = "dddddddd-dddd-4ddd-8ddd-000000000001", ZIEL = "dddddddd-dddd-4ddd-8ddd-000000000002";
const BRUT = "duplicate key value violates unique constraint \"profiles_geheim_idx\" (intern-xyz)";

function welt({ drossel } = {}) {
  const w = { env: ENV, jwts: { "J-ADMIN": ADMIN }, drosselRufe: [] };
  w.tabellen = {
    profiles: async (a) => {
      if (a.op === "select" && a.einzel && a.filter.includes("eq id " + ADMIN))
        return { data: [{ id: ADMIN, email: "a@x.invalid", role: "disposition", drole: "master", droles: ["master"], aktiv: true }] };
      if (a.op === "select" && a.filter.includes("eq id " + ZIEL))
        return { data: [{ id: ZIEL, email: "z@x.invalid", role: "mitarbeiter", drole: null, droles: null }] };
      if (a.op === "delete") return { error: { message: BRUT } };
      if (a.op === "upsert") return { error: { message: BRUT } };
      return { data: [] };
    },
    app_config: async () => ({ data: [{ value: { planung: "tables" } }] }),
  };
  w.rpc = { hat_recht_fuer: async () => ({ data: true }) };
  if (drossel) w.rpc.edge_drossel_zaehlen = async (a) => { w.drosselRufe.push(a); return { data: drossel(a) }; };
  w.authAdmin = {
    getUserById: async () => ({ data: { user: { id: ZIEL, email: "z@x.invalid" } }, error: null }),
    deleteUser: async () => ({ error: { message: "AuthApiError: " + BRUT } }),
    listUsers: async () => ({ data: { users: [] }, error: null }),
    inviteUserByEmail: async () => ({ data: null, error: { message: "smtp relay 10.0.0.7 refused: " + BRUT, status: 500 } }),
    generateLink: async () => ({ data: null, error: { message: BRUT } }),
    updateUserById: async () => ({ error: { message: BRUT } }),
  };
  return w;
}
const gesten = (w) => zaehle(w, (l) => (l.art === "rpc" && l.name !== "edge_drossel_zaehlen") || l.art === "from");

describe("T23 ① limite d'appels → 429", () => {
  for (const [fn, bereich, body] of [["admin-accounts", "admin_accounts", { action: "list" }], ["konfig", "konfig", { action: "lesen" }]]) {
    it(`${fn} : la base dit non → 429, aucun geste derrière`, async () => {
      const w = welt({ drossel: () => false });
      const r = await (await ladeFunktion(fn))(w)(anfrage(body, { jwt: "J-ADMIN" }));
      expect(r.status).toBe(429);
      const j = await r.json();
      expect(j.grund).toBe("zu_viele_anfragen");
      expect(j.error).toMatch(/Zu viele Anfragen/);
      expect(w.drosselRufe).toEqual([{ p_uid: ADMIN, p_bereich: bereich, p_max: expect.any(Number), p_fenster_s: 600 }]);
      expect(gesten(w)).toBe(0);
    });
    it(`${fn} : la base dit oui → la requête passe (pas de 429)`, async () => {
      const w = welt({ drossel: () => true });
      const r = await (await ladeFunktion(fn))(w)(anfrage(body, { jwt: "J-ADMIN" }));
      expect(r.status).not.toBe(429);
      expect(w.drosselRufe.length).toBe(1);
    });
  }
  it("konfig : base muette → la Map de l'instance, le 61e appel en 10 min est un 429", async () => {
    const w = welt();
    const h = (await ladeFunktion("konfig"))(w);
    const st = [];
    for (let i = 0; i < 61; i++) st.push((await h(anfrage({ action: "lesen" }, { jwt: "J-ADMIN" }))).status);
    expect(st.slice(0, 60).every((s) => s === 200)).toBe(true);
    expect(st[60]).toBe(429);
  });
  it("admin-accounts : base muette → la Map de l'instance, le 201e appel en 10 min est un 429", async () => {
    const w = welt();
    const h = (await ladeFunktion("admin-accounts"))(w);
    const st = [];
    for (let i = 0; i < 201; i++) st.push((await h(anfrage({ action: "nichts" }, { jwt: "J-ADMIN" }))).status);
    expect(st.slice(0, 200).every((s) => s !== 429)).toBe(true);
    expect(st[200]).toBe(429);
  });
});

describe("T23 ② admin-accounts : erreurs en clair, sans détail interne", () => {
  const ruf = async (w, body) => {
    const r = await (await ladeFunktion("admin-accounts"))(w)(anfrage(body, { jwt: "J-ADMIN" }));
    return { status: r.status, text: await r.text() };
  };
  const sauber = ({ text }) => {
    expect(text).not.toContain("profiles_geheim_idx");
    expect(text).not.toContain("intern-xyz");
    expect(text).not.toContain("10.0.0.7");
    expect(JSON.parse(text)).not.toHaveProperty("roh");
    expect(JSON.parse(text)).not.toHaveProperty("aufraeumen");
    expect(JSON.parse(text).error).toMatch(/[äöüÄÖÜß]|Bitte|bitte|Konto|Passwort|E-Mail|Einladung|Profil/);
  };
  it("delete : Auth refuse → 400 auth_abgelehnt, le texte brut reste au journal", async () => {
    const w = welt({ drossel: () => true });
    const r = await ruf(w, { action: "delete", userId: ZIEL });
    expect(r.status).toBe(400);
    expect(JSON.parse(r.text).grund).toBe("auth_abgelehnt");
    sauber(r);
    expect(w.journal.some(([s, t]) => s === "error" && t.includes("profiles_geheim_idx"))).toBe(true);
  });
  it("delete : le profil refuse → 400 profil_rest, sans texte brut", async () => {
    const w = welt({ drossel: () => true });
    w.authAdmin.deleteUser = async () => ({ error: null });
    const r = await ruf(w, { action: "delete", userId: ZIEL });
    expect(r.status).toBe(400);
    expect(JSON.parse(r.text).grund).toBe("profil_rest");
    sauber(r);
  });
  it("invite : refus inconnu d'Auth → 400, phrase allemande, pas le message d'Auth", async () => {
    const w = welt({ drossel: () => true });
    const r = await ruf(w, { action: "invite", email: "neu@beispiel.de", role: "mitarbeiter", mitarbeiter_id: "m99" });
    expect(r.status).toBe(400);
    expect(JSON.parse(r.text).grund).toBe("unbekannt");
    expect(w.log.some((l) => l.art === "auth" && l.name === "inviteUserByEmail")).toBe(true);
    sauber(r);
  });
  it("invite : le profil est refusé et le retour arrière échoue → 500 konto_ohne_profil, sans texte brut", async () => {
    const w = welt({ drossel: () => true });
    w.authAdmin.inviteUserByEmail = async () => ({ data: { user: { id: "dddddddd-dddd-4ddd-8ddd-000000000009" } }, error: null });
    const r = await ruf(w, { action: "invite", email: "neu@beispiel.de", role: "mitarbeiter", mitarbeiter_id: "m99" });
    expect(r.status).toBe(500);
    expect(JSON.parse(r.text).grund).toBe("konto_ohne_profil");
    sauber(r);
  });
  it("resetPassword (mot de passe temporaire) : refus d'Auth → 400, sans texte brut", async () => {
    const w = welt({ drossel: () => true });
    const r = await ruf(w, { action: "resetPassword", userId: ZIEL, newPassword: "x" });
    expect(r.status).toBe(400);
    sauber(r);
  });
});

describe("T23 ③ FUNKTION_VERSION dans chaque fonction", () => {
  const wurzel = path.join(process.cwd(), "supabase", "functions");
  const namen = fs.readdirSync(wurzel).filter((n) => fs.existsSync(path.join(wurzel, n, "index.ts")));
  it("au moins les sept fonctions connues", () => {
    expect(namen).toEqual(expect.arrayContaining(["admin-accounts", "assistent-ki", "backfill", "kartenlink", "konfig", "notify", "push-dispatch"]));
  });
  for (const n of ["admin-accounts", "assistent-ki", "backfill", "kartenlink", "konfig", "notify", "push-dispatch"])
    it(n, () => expect(quelle(n)).toMatch(/^(export )?const FUNKTION_VERSION = "[^"]+";/m));
});
