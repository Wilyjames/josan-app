// ============================================================
//  ZERO-AUS edge · AUS-03 (audit serveur 11.11.2026) — le texte brut d'Auth /
//  de Postgres (`error.message`, `roh`) ne part plus au client (S-EDGE-10) :
//  admin-accounts (invite, reinvite, resetPassword, delete) et backfill
//  (stats.fehler, stats.nfHinweis). Le détail reste au journal du serveur ;
//  le code HTTP de chaque sortie est celui d'avant.
//  Joue le code LIVRÉ (harnais m2-s-edge). DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { welt, ruf, GF2, MA } from "./_konten.js";
import { ladeFunktion, anfrage, ENV } from "../m2-s-edge/_welt.js";

const GEHEIM = 'duplicate key value violates unique constraint "geheim_tabelle_pkey"';
const fehler = (status) => ({ message: GEHEIM, ...(status ? { status } : {}) });

async function pruefe(w, body, status, jwt = "J-ADMIN") {
  const r = await ruf(w, body, jwt);
  const t = await r.text();
  expect(r.status, JSON.stringify(body)).toBe(status);
  expect(t, JSON.stringify(body)).not.toMatch(/geheim_tabelle/);
  expect(t).not.toMatch(/"roh"|"aufraeumen"/);
  expect(JSON.parse(t).error).toMatch(/[A-Za-zÄÖÜäöü]/);
  expect((w.journal || []).map((j) => j[1]).join("\n"), JSON.stringify(body)).toMatch(/geheim_tabelle/);
  return JSON.parse(t);
}

describe("AUS-03 · admin-accounts : aucun texte brut vers le client, mêmes codes HTTP", () => {
  it("invite : refus inconnu (400), limite (429), doublon (409)", async () => {
    for (const [st, code, grund] of [[0, 400, "unbekannt"], [429, 429, "versand_limit"], [422, 409, "konto_besteht"]]) {
      const w = welt();
      w.authAdmin.inviteUserByEmail = async () => ({ data: null, error: fehler(st) });
      const j = await pruefe(w, { action: "invite", email: "neu.erfunden@x.invalid", role: "disposition", drole: "lohn" }, code);
      expect(j.grund).toBe(grund);
    }
  });
  it("invite sans e-mail (adresse de test) : generateLink refusé → 400 lisible", async () => {
    const w = welt();
    w.env = { ...w.env, JOSAN_EINLADUNG_OHNE_MAIL: "1" };
    await pruefe(w, { action: "invite", email: "neu@josan-test.invalid", role: "disposition", drole: "lohn" }, 400);
  });
  it("invite : profil refusé (400 « profil_abgelehnt ») et nettoyage raté (500 « konto_ohne_profil »)", async () => {
    const w = welt(); w.profilFehler = GEHEIM;
    expect((await pruefe(w, { action: "invite", email: "neu.erfunden@x.invalid", role: "disposition", drole: "lohn" }, 400)).grund).toBe("profil_abgelehnt");
    const w2 = welt(); w2.profilFehler = GEHEIM;
    w2.authAdmin.deleteUser = async () => ({ error: fehler() });
    expect((await pruefe(w2, { action: "invite", email: "neu.erfunden@x.invalid", role: "disposition", drole: "lohn" }, 500)).grund).toBe("konto_ohne_profil");
  });
  it("reinvite : refus inconnu (400), limite (429)", async () => {
    for (const [st, code] of [[0, 400], [429, 429]]) {
      const w = welt();
      w.auth.find((a) => a.id === MA).email_confirmed_at = null;
      w.authAdmin.resetPasswordForEmail = async () => ({ error: fehler(st) });
      await pruefe(w, { action: "reinvite", email: "ma.erfunden@x.invalid" }, code);
    }
  });
  it("resetPassword : mot de passe refusé (400), lien refusé (400)", async () => {
    const w = welt();
    w.authAdmin.updateUserById = async () => ({ error: fehler() });
    await pruefe(w, { action: "resetPassword", userId: MA, newPassword: "Banc-Temp-1" }, 400);
    const w2 = welt();
    w2.authAdmin.resetPasswordForEmail = async () => ({ error: fehler() });
    await pruefe(w2, { action: "resetPassword", email: "ma.erfunden@x.invalid" }, 400);
  });
  it("delete : Auth refuse (400 auth_abgelehnt), profil reste (400 profil_rest)", async () => {
    const w = welt();
    w.authAdmin.deleteUser = async () => ({ error: fehler() });
    expect((await pruefe(w, { action: "delete", userId: GF2 }, 400)).grund).toBe("auth_abgelehnt");
    const w2 = welt(); w2.profilFehler = GEHEIM;
    expect((await pruefe(w2, { action: "delete", userId: GF2 }, 400)).grund).toBe("profil_rest");
  });
});

describe("AUS-03 · backfill : stats.fehler nomme la phase, pas la table", () => {
  it("une lecture de table qui échoue : 200, stats.fehler lisible, détail au journal", async () => {
    const GF = "eeeeeeee-eeee-4eee-8eee-0000000000aa";
    const w = { env: ENV, jwts: { "J-GF": GF } };
    w.tabellen = {
      profiles: async (a) => (a.einzel ? { data: [{ role: "disposition", drole: "chefin", droles: ["chefin"], aktiv: true }] } : { data: [] }),
      app_state: async (a) => {
        const k = (a.filter.find((f) => f.startsWith("eq key ")) || "").slice(7);
        const kv = { "app:stammdaten": { mitarbeiter: [{ id: "m1", name: "Banc Eins" }] }, "state:fuhrpark": { fahrzeuge: [{ id: "f1", kennzeichen: "B-AN 1" }] } };
        return { data: kv[k] != null ? [{ value: JSON.stringify(kv[k]) }] : [] };
      },
      app_config: async () => ({ data: [] }),
      mitarbeiter: async (a) => (a.op === "select" ? { data: [{ id: "uuid-m1", source_key: "m1", name: "Banc Eins" }] } : { data: null }),
      fahrzeuge: async () => ({ error: { message: GEHEIM } }),
      kraftstoff_anfragen: async () => ({ error: { message: GEHEIM } }),
    };
    w.rpc = { hat_recht_fuer: async (a) => ({ data: a.p_uid === GF }) };
    const r = await (await ladeFunktion("backfill"))(w)(anfrage({ phase: 2 }, { jwt: "J-GF" }));
    const t = await r.text();
    expect(r.status).toBe(200);
    const k = JSON.parse(t);
    expect(Object.keys(k.stats.fehler || {}).length).toBeGreaterThan(0);
    expect(t).not.toMatch(/geheim_tabelle/);
    expect(w.journal.map((j) => j[1]).join("\n")).toMatch(/geheim_tabelle/);
  });
});
