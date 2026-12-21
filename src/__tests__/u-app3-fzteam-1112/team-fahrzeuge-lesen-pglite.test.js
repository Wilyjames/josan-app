// ============================================================================
//  fzteam — RPC public.team_fahrzeuge_lesen() (migration 20261113432740, M2.u-app3-a ; ansicht.fzteam : 20261113432730).
//  PROPRIÉTAIRE 12.11 14:18Z (DECISIONS.md:47) ; voie (b) de M2 14:36Z : le Teamleiter ne lit
//  QUE les véhicules et permis des MA planifiés avec lui cette semaine ; aucun fuhrpark.* donné.
//  ① AUS = rien (même pour le Teamleiter) ; ② EIN : son équipe, et elle seule ; ③ les autres
//  profils : refus ; ④ aucun droit Fuhrpark neuf, la ligne state:fuhrpark reste fermée ;
//  ⑤ aucun numéro de permis, aucune autre donnée du Fuhrpark. DONNÉES INVENTÉES.
//  Rouge sans la migration : FZTEAM_OHNE=1.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261113432740_m2_fzteam_team_fahrzeuge_lesen.sql";   // la RPC ; 20261113432730 (ansicht.fzteam) reste jouée : sans elle, la garde refuse tout
const OHNE = process.env.FZTEAM_OHNE === "1";
const TL = "00000000-0000-4000-8000-0000f27e0001";
const MA = "00000000-0000-4000-8000-0000f27e0002";
const CHEF = "00000000-0000-4000-8000-0000f27e0003";

// Le lundi (Berlin) de la semaine en cours, comme le serveur le calcule.
const heute = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
const montag = (() => { const d = new Date(heute + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); })();
const tag = (status = "") => ["07:00-16:00", "", "", "", "", "", status];
const zeile = (name, maId, tage = [0, 1, 2, 3, 4]) => Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? ["SA", name, "", "", maId] : null));
const block = (titel, zeilen, status = "") => ({ a: titel, rn: "", t: Array(7).fill(titel), d: Array.from({ length: 7 }, () => tag(status)), p: zeilen, m: [] });
const WOCHE = { tag: "KWFZ", monday: montag + "T00:00:00.000Z", blocks: [
  block("BST-A", [zeile("P-Bank-Tom", "t-1"), zeile("P-Bank-Ali", "a-1"), zeile("P-Bank-Zoe", ""), zeile("Kein Bestellung", "")]),
  block("BST-B", [zeile("P-Bank-Bea", "b-1")]),
  block("BST-C", [zeile("P-Bank-Tom", "t-1", [0]), zeile("P-Bank-Cem", "c-1", [0])], "Storniert"),
] };
const STAMM = { mitarbeiter: [{ id: "t-1", name: "P-Bank-Tom" }, { id: "a-1", name: "P-Bank-Ali" }, { id: "a-2", name: "P-Bank-Zoe" },
  { id: "b-1", name: "P-Bank-Bea" }, { id: "c-1", name: "P-Bank-Cem" }] };
const FUHRPARK = {
  fahrzeuge: [{ id: "F1", kennzeichen: "B-FZ-1", name: "Caddy", mitarbeiterId: "a-1", tuevBis: "2027-01-01", kaufpreis: 99999 },
              { id: "F2", kennzeichen: "B-FZ-2", mitarbeiterId: "b-1", tuevBis: "2027-02-02" },
              { id: "F3", kennzeichen: "B-FZ-3", mitarbeiterId: "", tuevBis: "2026-12-01" },
              { id: "F4", kennzeichen: "B-FZ-4", mitarbeiterId: "", tuevBis: "2026-12-02" }],
  protokolle: [{ fahrzeugId: "F3", art: "uebernahme", maId: "a-2", maName: "P-Bank-Zoe", ts: "2026-11-01T08:00:00Z" },
               { fahrzeugId: "F4", art: "uebernahme", maId: "c-1", ts: "2026-11-01T08:00:00Z" }],
  fuehrerscheine: { "a-2": { nummer: "ALT-NR-GEHEIM", klasse: "B", gueltigBis: "2030-01-01" }, "b-1": { nummer: "B-NR-GEHEIM", gueltigBis: "2030-01-01" } },
  ereignisse: [{ id: "E1", text: "Unfall-GEHEIM" }], kfzKosten: [{ betrag: 123 }],
};
const VERWALTUNG = { maDokumente: [
  { typId: "typ-fuehrerschein", mitarbeiterId: "a-1", ablaufAm: "2031-01-01", fuehrerschein: { nummer: "NEU-NR-GEHEIM", klasse: "B" }, pruefung: { status: "geprueft", am: "2026-10-01", wer: "P-Bank-Fp" } },
  { typId: "typ-fuehrerschein", mitarbeiterId: "c-1", ablaufAm: "2031-01-01", fuehrerschein: { nummer: "C-NR-GEHEIM" } },
  { typId: "typ-fuehrerschein", mitarbeiterId: "a-1", ablaufAm: "2020-01-01", deletedAt: "2026-01-01", fuehrerschein: { nummer: "ALT" } },
] };

let B;
async function bauen() {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!(OHNE && f === NEU)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  await q("insert into auth.users (id, email) values ($1, 'tl@fz.test'), ($2, 'ma@fz.test'), ($3, 'chef@fz.test')", [TL, MA, CHEF]);
  await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, 'tl@fz.test', 'dispo', 'teamleiter', 't-1', 'P-Bank-Tom')", [TL]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@fz.test', 'mitarbeiter', 'a-1', 'P-Bank-Ali')", [MA]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'chef@fz.test', 'dispo', 'master')", [CHEF]);
  const W = { "plan:week:KWFZ": WOCHE, "app:stammdaten": STAMM, "state:fuhrpark": FUHRPARK, "state:verwaltung": VERWALTUNG };
  for (const [k, v] of Object.entries(W))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(v)]);
  const schalter = async (wert) => {
    await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
    await q(wert == null ? "update public.app_config set value = value - 'fuhrpark:team_sicht' where key = 'read_from'"
      : "update public.app_config set value = value || jsonb_build_object('fuhrpark:team_sicht', $1::text) where key = 'read_from'", wert == null ? [] : [wert]);
  };
  const als = async (sub, fn) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return await fn(); } catch (e) { return { fehler: String(e.message || e), code: e.code || null }; } finally {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claims', '', false)");
    }
  };
  const lesen = (sub) => als(sub, async () => (await q("select public.team_fahrzeuge_lesen() as r"))[0].r);
  return { db, q, schalter, als, lesen };
}

beforeAll(async () => { B = await bauen(); }, 600000);
afterAll(async () => { if (B) await B.db.close(); });

describe("fzteam · team_fahrzeuge_lesen", () => {
  it("la fonction existe, SECURITY DEFINER, fermée à anon", async () => {
    const [f] = await B.q("select p.prosecdef as sd, has_function_privilege('anon', p.oid, 'execute') as anon from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'team_fahrzeuge_lesen'");
    expect(f, "team_fahrzeuge_lesen fehlt (Migration " + NEU + ")").toBeTruthy();
    expect(f.sd).toBe(true);
    expect(f.anon).toBe(false);
  });

  it("① AUS (clé absente, ou autre valeur que « ein ») : rien, même pour le Teamleiter", async () => {
    for (const w of [null, "an", "aus"]) {
      await B.schalter(w);
      const r = await B.lesen(TL);
      expect(r.team, String(w)).toEqual([]);
      expect(r.fahrzeuge).toEqual([]);
      expect(r.grund).toBe("aus");
    }
  });

  it("② EIN : le Teamleiter lit son équipe de la semaine, et elle seule", async () => {
    await B.schalter("ein");
    const r = await B.lesen(TL);
    expect(r.woche).toBe("KWFZ");
    expect(r.team).toEqual([{ id: "a-1", name: "P-Bank-Ali" }, { id: "a-2", name: "P-Bank-Zoe" }]);   // Zoe : sans maId dans le plan, rattachée par sa fiche
    expect(r.fahrzeuge.map((f) => f.id).sort()).toEqual(["F1", "F3"]);   // F3 : par la dernière « uebernahme »
    expect(r.fahrzeuge.find((f) => f.id === "F3").mitarbeiterId).toBe("a-2");
    expect(Object.keys(r.fuehrerscheine).sort()).toEqual(["a-1", "a-2"]);
    expect(r.fuehrerscheine["a-1"]).toEqual({ nummer: "•••", klasse: "B", gueltigBis: "2031-01-01", geprueftAm: "2026-10-01", geprueftVon: "P-Bank-Fp" });
    expect(r.fuehrerscheine["a-2"]).toEqual({ nummer: "•••", klasse: "B", gueltigBis: "2030-01-01" });   // l'ancienne fiche, faute de pièce
  });

  it("② hors équipe : l'autre Baustelle (Bea), le jour storniert (Cem) et « Kein Bestellung » n'y sont pas", async () => {
    await B.schalter("ein");
    const t = JSON.stringify(await B.lesen(TL));
    for (const x of ["b-1", "P-Bank-Bea", "c-1", "P-Bank-Cem", "F2", "F4", "Kein Bestellung"]) expect(t, x).not.toContain(x);
  });

  it("⑤ projection blanche : ni numéro de permis, ni coûts, ni événements", async () => {
    await B.schalter("ein");
    const t = JSON.stringify(await B.lesen(TL));
    for (const x of ["GEHEIM", "kaufpreis", "99999", "ereignisse", "kfzKosten", "protokolle"]) expect(t, x).not.toContain(x);
  });

  it("③ EIN : le Mitarbeiter est refusé (42501) ; le Master (qui lit déjà tout le Fuhrpark, fuhrpark.daten_lesen) n'apprend rien de neuf", async () => {
    await B.schalter("ein");
    const r = await B.lesen(MA);
    expect(r && r.code).toBe("42501");
    const m = await B.lesen(CHEF);
    expect(m.team).toEqual([]);   // sans fiche ni plan : pas d'équipe
    expect((await B.q("select count(*)::int n from public.role_permissions where rolle::text = 'administrator' and permission = 'fuhrpark.daten_lesen'"))[0].n).toBe(1);
  });

  it("④ aucun droit Fuhrpark neuf : le Teamleiter ne porte que ansicht.fzteam, et la ligne state:fuhrpark lui reste fermée", async () => {
    // fuhrpark.select (table fahrzeuge) est DÉJÀ au Teamleiter sans cette migration (sonde du 12.11, FZTEAM_OHNE=1) : rien de neuf ici.
    const rp = (await B.q("select permission from public.role_permissions where rolle::text = 'teamleiter' and (permission like 'fuhrpark.%' or permission like '%fzteam%' or permission like 'schreiben.fuhrpark%')")).map((x) => x.permission).sort();
    expect(rp).toEqual(OHNE ? ["fuhrpark.select"] : ["ansicht.fzteam", "fuhrpark.select"]);
    expect((await B.q("select count(*)::int n from public.ansicht_rechte where ansicht = 'fzteam'"))[0].n).toBe(0);
    const zeile = await B.als(TL, () => B.q("select value from public.app_state where key = 'state:fuhrpark'"));
    expect(Array.isArray(zeile) ? zeile.length : zeile).toBe(0);
  });
});
