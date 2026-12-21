// ============================================================
//  ZERO G38 — le code LIVRÉ de supabase/functions/admin-accounts joué par le
//  harnais M2.s-edge (../m2-s-edge/_welt.js), ses écritures `profiles` et Auth
//  servies par la vraie chaîne de migrations (PGlite) : la garde serveur
//  20261113433220 juge ce que l'edge écrit. DATEN ERFUNDEN.
//  AUS : la réactivation d'un doublon et l'invitation concurrente passent.
//  EIN : refusées par la base ; l'edge rend son refus sans laisser de compte.
//  Témoins : invite refusée sur fiche ouverte (A5 ①, inchangé), r33 (adresse
//  mal tapée), fiche libre, kontoUmhaengen vers une fiche libre.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import { ladeFunktion, anfrage, ENV } from "../m2-s-edge/_welt.js";
import { KONTEN } from "../audit-droits/_welt.js";
import { g38Welt, schalten, konto, ANNA, ZWEIT } from "./_g38.js";

let db, fiche;
const ADMIN = KONTEN.master.sub;
beforeAll(async () => {
  ({ db, fiche } = await g38Welt());
  await db.query("insert into public.mitarbeiter (name, source_key) values ('Emil Erfunden', 'emil-e'), ('Frida Fiktiv', 'frida-f'), ('Gero Gedacht', 'gero-g')");
}, 600000);
afterAll(async () => db && db.close());

const COL = /^[a-z_]+$/;
function brueckenWelt({ beimEinladen } = {}) {
  const w = { env: ENV, jwts: { "J-ADMIN": ADMIN } };
  const wo = (filter, params) => {
    const teile = [];
    for (const f of filter) {
      const [m, k, ...rest] = f.split(" ");
      if (!COL.test(k)) throw new Error("banc : colonne " + k);
      if (m === "eq" || m === "neq") { params.push(rest.join(" ")); teile.push(`"${k}"::text ${m === "eq" ? "=" : "<>"} $${params.length}`); }
      else if (m === "ilike") { params.push(rest.join(" ")); teile.push(`"${k}" ilike $${params.length}`); }
    }
    return teile.length ? " where " + teile.join(" and ") : "";
  };
  const spalten = (s) => (!s || s === "*" ? "*" : s.split(",").map((x) => { const c = x.trim(); if (!COL.test(c)) throw new Error("banc : " + c); return `"${c}"`; }).join(","));
  w.tabellen = {
    profiles: async (a) => {
      try {
        const params = [];
        if (a.op === "select") return { data: (await db.query(`select ${spalten(a.spalten)} from public.profiles${wo(a.filter, params)}`, params)).rows };
        if (a.op === "update") {
          const ks = Object.keys(a.daten);
          ks.forEach((k) => { if (!COL.test(k)) throw new Error(k); params.push(a.daten[k]); });
          const set = ks.map((k, i) => `"${k}" = $${i + 1}`).join(", ");
          const r = await db.query(`update public.profiles set ${set}${wo(a.filter, params)} returning ${spalten(a.zurueck || "id")}`, params);
          return { data: a.zurueck ? r.rows : null };
        }
        if (a.op === "upsert" || a.op === "insert") {
          const ks = Object.keys(a.daten);
          ks.forEach((k) => { if (!COL.test(k)) throw new Error(k); });
          const set = ks.filter((k) => k !== "id").map((k) => `"${k}" = excluded."${k}"`).join(", ");
          await db.query(`insert into public.profiles (${ks.map((k) => `"${k}"`).join(",")}) values (${ks.map((_, i) => "$" + (i + 1)).join(",")})`
            + (a.op === "upsert" ? ` on conflict (id) do update set ${set}` : ""), ks.map((k) => a.daten[k]));
          return { data: null };
        }
        if (a.op === "delete") { await db.query(`delete from public.profiles${wo(a.filter, params)}`, params); return { data: null }; }
        return { data: null };
      } catch (e) { return { error: { message: String(e.message), code: e.code } }; }
    },
    app_config: async () => ({ data: (await db.query("select key, value from public.app_config where key = 'read_from'")).rows }),
  };
  w.rpc = {
    hat_recht_fuer: async (a) => ({ data: a.p_uid === ADMIN }),
    ma_von_source: async (a) => ({ data: (await db.query("select public.ma_von_source($1)::text as v", [a.p_key])).rows[0].v }),
    verlauf_anhaengen: async () => ({ data: null }),
  };
  const nutzer = async (id) => (await db.query("select id::text, email, email_confirmed_at, last_sign_in_at from auth.users where id = $1", [id])).rows[0] || null;
  w.authAdmin = {
    listUsers: async () => ({ data: { users: (await db.query("select id::text, email, email_confirmed_at, last_sign_in_at from auth.users")).rows }, error: null }),
    getUserById: async (id) => { const u = await nutzer(id); return u ? { data: { user: u }, error: null } : { data: { user: null }, error: { message: "User not found" } }; },
    inviteUserByEmail: async (email) => {
      if (beimEinladen) await beimEinladen();
      const id = randomUUID();
      await db.query("insert into auth.users (id, email) values ($1, $2)", [id, email]);
      return { data: { user: { id, email } }, error: null };
    },
    deleteUser: async (id) => { await db.query("delete from auth.users where id = $1", [id]); return { error: null }; },
  };
  return w;
}
const ruf = async (w, body) => {
  const r = await (await ladeFunktion("admin-accounts"))(w)(anfrage(body, { jwt: "J-ADMIN" }));
  return { status: r.status, body: await r.json() };
};
const aufFiche = async (ref, uuid) => (await db.query(
  "select id::text, aktiv from public.profiles where btrim(mitarbeiter_id) = $1 or mitarbeiter_uuid::text = $2 order by created_at, id", [ref, uuid || ""])).rows;
const ficheVon = async (ref) => (await db.query("select public.ma_von_source($1)::text as v", [ref])).rows[0].v;

describe("témoin, AUS et EIN : invite sur la fiche OUVERTE d'Anna → 409 (A5 ①, inchangé)", () => {
  it("AUS", async () => {
    const r = await ruf(brueckenWelt(), { action: "invite", email: "zweit.aus@g38.invalid", role: "mitarbeiter", mitarbeiter_id: "anna-a" });
    expect([r.status, r.body.grund]).toEqual([409, "akte_hat_konto"]);
  });
  it("EIN", async () => {
    await schalten(db, true);
    try {
      const r = await ruf(brueckenWelt(), { action: "invite", email: "zweit.ein@g38.invalid", role: "mitarbeiter", mitarbeiter_id: "anna-a" });
      expect([r.status, r.body.grund]).toEqual([409, "akte_hat_konto"]);
    } finally { await schalten(db, false); }
    expect((await aufFiche("anna-a", fiche)).length).toBe(1);
  });
});

describe("invitation concurrente : un compte OUVERT apparaît sur la fiche pendant l'invitation", () => {
  const konkurrent = (id, mail) => async () => konto(db, id, mail, { mitarbeiter_id: "emil-e" });
  it("AUS (constat) : l'edge écrit quand même le 2e compte → deux comptes actifs sur emil-e", async () => {
    const r = await ruf(brueckenWelt({ beimEinladen: konkurrent(ZWEIT, "emil.eins@g38.invalid") }),
      { action: "invite", email: "emil.zwei@g38.invalid", role: "mitarbeiter", mitarbeiter_id: "emil-e" });
    expect(r.status).toBe(200);
    expect((await aufFiche("emil-e", await ficheVon("emil-e"))).filter((k) => k.aktiv).length).toBe(2);
  });
  it("EIN : la base refuse, l'edge défait le compte Auth (409 akte_hat_konto, zurueckgenommen — M3 konto-fix 1208 : le 23505 est un motif)", async () => {
    await schalten(db, true);
    const dritt = "00000000-0000-4000-8000-0000000c0040";
    try {
      const vorher = (await db.query("select count(*)::int as n from auth.users")).rows[0].n;
      const r = await ruf(brueckenWelt({ beimEinladen: async () => konto(db, dritt, "frida.eins@g38.invalid", { mitarbeiter_id: "frida-f" }) }),
        { action: "invite", email: "frida.zwei@g38.invalid", role: "mitarbeiter", mitarbeiter_id: "frida-f" });
      expect([r.status, r.body.grund, r.body.zurueckgenommen]).toEqual([409, "akte_hat_konto", true]);
      expect((await aufFiche("frida-f", await ficheVon("frida-f"))).map((k) => k.id)).toEqual([dritt]);
      expect((await db.query("select count(*)::int as n from auth.users")).rows[0].n).toBe(vorher + 1);   // seul le concurrent
    } finally { await schalten(db, false); }
  });
});

describe("setActive : réactiver un doublon pendant que le titulaire est actif", () => {
  // Le doublon d'emil-e (posé en AUS ci-dessus) : ZWEIT est le premier, l'invité le second.
  it("AUS (constat) : désactivé puis réactivé, 200", async () => {
    const zweitInvite = (await aufFiche("emil-e", await ficheVon("emil-e"))).find((k) => k.id !== ZWEIT).id;
    expect((await ruf(brueckenWelt(), { action: "setActive", userId: zweitInvite, aktiv: false })).status).toBe(200);
    expect((await ruf(brueckenWelt(), { action: "setActive", userId: zweitInvite, aktiv: true })).status).toBe(200);
  });
  it("EIN : la réactivation est refusée par la base, le compte reste inactif", async () => {
    const zweitInvite = (await aufFiche("emil-e", await ficheVon("emil-e"))).find((k) => k.id !== ZWEIT).id;
    expect((await ruf(brueckenWelt(), { action: "setActive", userId: zweitInvite, aktiv: false })).status).toBe(200);
    await schalten(db, true);
    try {
      const r = await ruf(brueckenWelt(), { action: "setActive", userId: zweitInvite, aktiv: true });
      expect([r.status, r.body.grund]).toEqual([500, "datenbank"]);
      expect((await db.query("select aktiv from public.profiles where id = $1", [zweitInvite])).rows[0].aktiv).toBe(false);
      // désactiver reste permis
      expect((await ruf(brueckenWelt(), { action: "setActive", userId: ZWEIT, aktiv: false })).status).toBe(200);
      expect((await ruf(brueckenWelt(), { action: "setActive", userId: ZWEIT, aktiv: true })).status).toBe(200);   // seul actif : permis
    } finally { await schalten(db, false); }
  });
});

describe("EIN — les gestes légitimes passent par l'edge", () => {
  beforeAll(async () => { await schalten(db, true); });
  afterAll(async () => { await schalten(db, false); });
  it("r33 : l'invitation d'une adresse mal tapée (jamais ouverte) est remplacée (ersetzt 1)", async () => {
    const w = brueckenWelt();
    const r1 = await ruf(w, { action: "invite", email: "gero.tippfehler@g38.invalid", role: "mitarbeiter", mitarbeiter_id: "gero-g" });
    expect(r1.status).toBe(200);
    const r2 = await ruf(w, { action: "invite", email: "gero.richtig@g38.invalid", role: "mitarbeiter", mitarbeiter_id: "gero-g" });
    expect([r2.status, r2.body.ersetzt]).toEqual([200, 1]);
    expect((await aufFiche("gero-g", await ficheVon("gero-g"))).map((k) => k.id)).toEqual([r2.body.userId]);
  });
  it("une fiche libre s'invite", async () => {
    const r = await ruf(brueckenWelt(), { action: "invite", email: "hanna@g38.invalid", role: "mitarbeiter", mitarbeiter_id: "hanna-h" });
    expect(r.status).toBe(200);
  });
  it("kontoUmhaengen vers une fiche libre passe ; vers la fiche d'Anna → 409 (inchangé)", async () => {
    const hanna = (await db.query("select id::text from public.profiles where email = 'hanna@g38.invalid'")).rows[0].id;
    const r = await ruf(brueckenWelt(), { action: "kontoUmhaengen", userId: hanna, mitarbeiter_id: "ida-i" });
    expect(r.status).toBe(200);
    const r2 = await ruf(brueckenWelt(), { action: "kontoUmhaengen", userId: hanna, mitarbeiter_id: "anna-a" });
    expect([r2.status, r2.body.grund]).toEqual([409, "akte_hat_konto"]);
  });
  it("Anna (titulaire) se désactive et se réactive par l'edge", async () => {
    expect((await ruf(brueckenWelt(), { action: "setActive", userId: ANNA, aktiv: false })).status).toBe(200);
    expect((await ruf(brueckenWelt(), { action: "setActive", userId: ANNA, aktiv: true })).status).toBe(200);
  });
});
