// ============================================================
//  COCKPIT-TEST K4 · Kapitel 05 „Rollen, Zuständigkeiten und Rechte“ — Server-Seite.
//  PGlite mit ALLEN Migrationen (Dekor wie db-test). Katalog:
//  docs/COCKPIT-TEST/K4-K05-KATALOG.md. Grün = Wache ; `it.fails` = gefundener Befund (ROT).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
let nr = 0;
/** Ein Konto mit Profil(en) ; gibt die uid zurück. */
async function konto({ role = "disposition", rolle = null, drole = null, droles = [], aktiv = true }) {
  nr += 1;
  const id = `00000000-0000-4000-8000-00000005${String(nr).padStart(4, "0")}`;
  await q("insert into auth.users (id) values ($1)", [id]);
  await q("insert into public.profiles (id, email, role, rolle, drole, droles, aktiv) values ($1, $2, $3, $4::rolle, $5, $6, $7)",
    [id, `k05-${nr}@beispiel.invalid`, role, rolle, drole, droles, aktiv]);
  return id;
}
/** Die MA-Erkennung des Servers für dieses Konto (Funktion ist nur für interne Aufrufer : Claims ohne Rollenwechsel). */
async function maSitzung(uid) {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: uid, role: "authenticated" })]);
  try { return (await q("select public.app_state_ma_sitzung() ma"))[0].ma; } finally { await q("select set_config('request.jwt.claims', '', false)"); }
}
/** Führt fn als dieses Konto aus ; `extra` = zusätzliche JWT-Claims (z. B. ein gewählter Reiter). */
async function als(uid, fn, extra = {}) {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: uid, role: "authenticated", ...extra })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await q("select set_config('request.jwt.claims', '', false)");
  }
}
const darf = (uid, recht, extra) => als(uid, async () => (await q("select public.authorize($1) ok", [recht]))[0].ok, extra);
const rollenMit = async (recht) => (await q("select array_agg(rolle::text order by rolle::text) r from public.role_permissions where permission = $1", [recht]))[0].r || [];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
}, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("K05 · Konto und Profile", () => {
  it("K05.1 · das Konto bestimmt den Zugriff : authorize liest die Rollen des Kontos aus profiles (nicht aus dem Client)", async () => {
    const tl = await konto({ rolle: "teamleiter", drole: "teamleiter" });
    const lohn = await konto({ rolle: "lohn", drole: "lohn" });
    expect(await darf(tl, "ansicht.koord")).toBe(true);
    expect(await darf(lohn, "ansicht.koord")).toBe(false);
    expect(await darf(lohn, "abschluss.write")).toBe(true);
    // ein deaktiviertes Konto hat keine Rechte mehr
    const weg = await konto({ rolle: "lohn", drole: "lohn", aktiv: false });
    expect(await darf(weg, "abschluss.write")).toBe(false);
  });
  it("K05.2 · mehrere Profile je Konto : die Rechte der Profile werden addiert (A03), nie mehr als eine Rolle allein hat", async () => {
    const zwei = await konto({ rolle: "kraftstoff", drole: "kraftstoff", droles: ["fuhrpark"] });
    expect(await darf(zwei, "ansicht.fuel")).toBe(true);
    expect(await darf(zwei, "schreiben.fuhrpark")).toBe(true);
    // keine Fuhrpark- oder Kraftstoff-Rolle trägt schreiben.plan → auch die Summe nicht
    expect(await darf(zwei, "schreiben.plan")).toBe(false);
  });
  it("K05.3 · ein gewählter Reiter/Profil im Jeton verleiht KEINE zusätzlichen Rechte (Server liest profiles)", async () => {
    const fp = await konto({ rolle: "fuhrpark", drole: "fuhrpark" });
    expect(await darf(fp, "abschluss.write")).toBe(false);
    for (const extra of [{ user_role: "geschaeftsfuehrung" }, { user_roles: ["administrator"] }, { drole: "master" }, { welt: "disposition" }]) {
      expect(await darf(fp, "abschluss.write", extra), JSON.stringify(extra)).toBe(false);
    }
    const ma = await konto({ role: "mitarbeiter", rolle: "mitarbeiter" });
    expect(await darf(ma, "ansicht.plan", { user_role: "einsatzleiter" })).toBe(false);
  });
});

describe("K05 · die 16 Profile und ihre Hauptaufgabe (Standard der Rollenmatrix)", () => {
  // Profil der Beschreibung → Server-Rolle → ein Recht, das die Hauptaufgabe trägt (Standard nach allen Migrationen)
  const AUFGABE = [
    ["K05.5", "Einsatzleitung", "einsatzleiter", ["schreiben.plan", "schreiben.durchfuehrung", "schreiben.bestaetigung"]],
    ["K05.6", "Teamleiter", "teamleiter", ["schreiben.koordination", "schreiben.entscheidung", "schreiben.ziele", "ansicht.todosall"]],
    ["K05.7", "Geschäftsführung", "geschaeftsfuehrung", ["ansicht.gfcockpit", "schreiben.entscheidung", "ansicht.berichte"]],
    ["K05.8", "Verwaltung", "verwaltung", ["schreiben.verwaltung", "ansicht.dokumente"]],
    ["K05.9", "Lohnbuchhaltung", "lohn", ["abschluss.write", "schreiben.lohn", "ansicht.lohn"]],
    ["K05.10", "LN-Management", "ln_manager", ["ansicht.ln", "schreiben.ln"]],
    ["K05.11", "Kraftstoff", "kraftstoff", ["ansicht.fuel", "schreiben.kraftstoff"]],
    ["K05.12", "Fuhrpark", "fuhrpark", ["ansicht.fzliste", "schreiben.fuhrpark"]],
    ["K05.13", "Materialwirtschaft", "materialwirtschaft", ["ansicht.material", "schreiben.material"]],
    ["K05.14", "Unterkunft", "unterkunft", ["ansicht.unterkunft", "schreiben.unterkunft"]],
    ["K05.15", "Fahrgemeinschaft", "fahrgemeinschaft", ["ansicht.fahrgemeinschaft", "schreiben.fahrgemeinschaft"]],
    ["K05.16", "Statistiker", "statistiker", ["ansicht.statzuord", "ansicht.rentab"]],
    ["K05.17", "Projektmanager", "projektmanager", ["ansicht.projekte", "schreiben.projekte", "schreiben.nachtrag"]],
    ["K05.18", "Qualitätsmanagement", "qualitaetsmanagement", ["ansicht.auditmappe", "schreiben.qm_freigabe", "schreiben.nichtkonformitaet"]],
    ["K05.19", "Administrator", "administrator", ["rechte.write", "ansicht.diagnose", "schreiben.plan"]],
  ];
  it("K05.4 · Mitarbeiter : KEINE Zeile in role_permissions (so erkennt app_state_ma_sitzung die MA-Sitzung)", async () => {
    expect((await q("select count(*)::int n from public.role_permissions where rolle::text = 'mitarbeiter'"))[0].n).toBe(0);
    const ma = await konto({ role: "mitarbeiter", rolle: "mitarbeiter" });
    expect(await maSitzung(ma)).toBe(true);
    const tl = await konto({ rolle: "teamleiter", drole: "teamleiter" });
    expect(await maSitzung(tl)).toBe(false);
  });
  for (const [kid, profil, rolle, rechte] of AUFGABE) {
    it(`${kid} · ${profil} (${rolle}) trägt im Standard : ${rechte.join(", ")}`, async () => {
      const fehlt = [];
      for (const r of rechte) if (!(await rollenMit(r)).includes(rolle)) fehlt.push(r);
      expect(fehlt, `${profil} ohne`).toEqual([]);
    });
  }
  it("K05.4b · die Profile der Beschreibung sind genau die 16 Rollen des Clients, jede außer Mitarbeiter mit Rechten am Server", async () => {
    const server = (await q("select distinct rolle::text r from public.role_permissions")).map((x) => x.r);
    for (const rolle of Object.keys(ROLLE_ZU_DROLE)) {
      if (rolle === "mitarbeiter") expect(server).not.toContain(rolle);
      else expect(server, rolle).toContain(rolle);
    }
  });
});

describe("K05 · Rechte hängen vom Bereich ab", () => {
  it("K05.21 · Standard-Schreibrecht des Plans (schreiben.plan) : genau Administrator, Geschäftsführung, Einsatzleitung", async () => {
    expect(await rollenMit("schreiben.plan")).toEqual(["administrator", "einsatzleiter", "geschaeftsfuehrung"]);
  });
  // BEFUND (ROT) : die Server-Tür des Plans (plan_woche_schreiben, Policies der Plan-Tabellen) prüft nur `plan.write`.
  // Diese Zeile tragen im Standard auch teamleiter, kraftstoff, fuhrpark, materialwirtschaft, ln_manager (und die
  // Alt-Rolle einsatzplaner). Der Teamleiter KANN den Plan also am Server schreiben, obwohl der Client es seit dem
  // 24.10. (DISPO_PLAN_SCHREIBT) verbietet.
  it.fails("K05.22 · der Teamleiter hat am Server KEINE Schreibberechtigung für den Plan (plan.write)", async () => {
    const tl = await konto({ rolle: "teamleiter", drole: "teamleiter" });
    expect(await darf(tl, "plan.write")).toBe(false);
  });
  it.fails("K05.22b · plan.write liegt nur bei den Rollen mit schreiben.plan", async () => {
    expect(await rollenMit("plan.write")).toEqual(await rollenMit("schreiben.plan"));
  });
  it("K05.22c · der Teamleiter trägt keine Schreibrechte fremder Fachbereiche (Material, Fuhrpark, Kraftstoff, Lohn, Unterkunft, LN)", async () => {
    for (const r of ["schreiben.material", "schreiben.fuhrpark", "schreiben.kraftstoff", "schreiben.lohn", "schreiben.unterkunft", "schreiben.ln", "schreiben.plan"]) {
      expect(await rollenMit(r), r).not.toContain("teamleiter");
    }
  });
  it("K05.22d · Beleg : die Schreib-Tür des Plans fragt nur plan.write", async () => {
    const def = (await q("select pg_get_functiondef('public.plan_woche_schreiben_kern(text, jsonb, jsonb)'::regprocedure) d"))[0].d;
    expect(def).toMatch(/authorize\('plan\.write'\)/);
    expect(def).not.toMatch(/schreiben\.plan/);
  });
});
