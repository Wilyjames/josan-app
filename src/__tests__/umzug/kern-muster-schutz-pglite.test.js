// ============================================================
//  K1-BAU-KERN-N · KERN N1 (31.10.2026, Auflage K1-PRÜFER-R39 N1, Sonde SRX)
//  — EIN UNGÜLTIGES MUSTER IN kv_zeilen_domaenen BLOCKIERT KEINE SCHREIBUNG.
//
//  Server echt (PGlite, ALLE Migrationen). Danach liegt eine Anmeldung mit
//  ungültigem Muster in der Tabelle — so, wie sie vor dem Schutz hineinkommen
//  konnte — und die N1-Migration läuft darüber (sie scheitert nicht daran).
//   (n1a) AUS, kein read_from : eine Schreibung eines ANDEREN Schlüssels geht durch
//   (n1b) AUS, read_from mit fremden Schaltern und schreib_zeile.* = "aus" : geht durch
//   (n1c) ein NEUES ungültiges Muster wird beim Einfügen abgelehnt, ein gültiges nicht
//   (n1d) eine Änderung auf ein ungültiges Muster wird abgelehnt
//   (n1e) die Migration scheitert nicht an der Altzeile : CHECK NOT VALID, Zeile bleibt
//   (n1f) EIN (Altzeile bereinigt) : der Nachzieh-Auslöser zieht wie bisher nach, Marke gesetzt
//   (n1g) Rechte : der Prüf-Helfer ist für anon/authenticated nicht ausführbar
//  Alle Daten erfunden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, MIG, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.setConfig({ testTimeout: 600000, hookTimeout: 600000 });

const UID = "00000000-0000-4000-8000-0000000e1b01";
const N1_MIGRATION = "20261031161950_u1_kern_n1_muster_schutz.sql";
const PROBE = "state:n1probe";
const ANDERS = "state:n1anders";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'muster@kern.test')", [UID]);
  await q("insert into public.profiles (id, email, role, drole, name) values ($1, 'muster@kern.test', 'dispo', 'einsatzleiter', 'Muster Probe')", [UID]);
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: UID, role: "authenticated" })]);
  // Die Altzeile : vor dem Schutz konnte ein ungültiges Muster angemeldet werden. Nachgestellt, indem der
  // CHECK (falls schon da) fällt, die Zeile kommt, und die N1-Migration noch einmal läuft (sie ist wiederholbar).
  await q("alter table public.kv_zeilen_domaenen drop constraint if exists kv_zeilen_domaenen_muster_gueltig");
  await q("insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values ('n1alt', '(', '[]'::jsonb, 'N1-Bank')");
  if (fs.existsSync(path.join(MIG, N1_MIGRATION))) await spielen(db, N1_MIGRATION);
  await q(`insert into public.kv_zeilen_domaenen (domaene, muster, spec, los)
           values ('n1probe', '^state:n1probe$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'N1-Bank')`);
});
afterAll(async () => { if (db) await db.close(); });

const karte = async (k) => {
  if (k == null) { await q("delete from public.app_config where key = 'read_from'"); return; }
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
           on conflict (key) do update set value = excluded.value`, [JSON.stringify(k)]);
};
/** Schreibt einen Schlüssel wie ein alter Client (am Server vorbei an der Tür) ; « durch » oder die Fehlermeldung. */
const schreiben = async (key, wert) => {
  try {
    await q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
             on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1, updated_at = now()`,
    [key, JSON.stringify(wert)]);
    return "durch";
  } catch (e) { return "blockiert: " + String(e.message || e).split("\n")[0]; }
};
const einfuegen = async (domaene, muster) => {
  try {
    await q("insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values ($1, $2, '[]'::jsonb, 'N1-Bank')", [domaene, muster]);
    return "angenommen";
  } catch (e) { return "abgelehnt " + (e.code || "") ; }
};

describe("KERN N1 — Muster-Schutz (R39 SRX)", () => {
  it("(n1a) AUS ohne read_from : ein ungültiges Altmuster blockiert die Schreibung eines anderen Schlüssels nicht", async () => {
    await karte(null);
    const erg = await schreiben(ANDERS, { x: 1 });
    console.log("[N1] n1a " + erg);
    expect(erg).toBe("durch");
  });

  it("(n1b) AUS mit read_from (fremde Schalter, schreib_zeile.* = aus) : die Schreibung geht durch", async () => {
    await karte({ "verlauf.x": "supabase", "schreib_zeile.n1probe": "aus", "schreib_zeile_sonst": "ein" });
    const erg = await schreiben(ANDERS, { x: 2 });
    const erg2 = await schreiben(PROBE, [{ id: "a1", t: "x" }]);
    console.log("[N1] n1b " + erg + " / " + erg2);
    expect(erg).toBe("durch");
    expect(erg2).toBe("durch");
    expect((await q("select count(*)::int n from public.kv_zeilen where schluessel = $1", [PROBE]))[0].n, "AUS : keine Zeile").toBe(0);
  });

  it("(n1c) ein neues ungültiges Muster wird beim Einfügen abgelehnt (23514), ein gültiges nicht", async () => {
    const kaputt = await einfuegen("n1neu", "[a-");
    const kaputt2 = await einfuegen("n1neu2", "^state:(x$");
    const gut = await einfuegen("n1gut", "^plan:praesenz:.+$");
    console.log("[N1] n1c " + JSON.stringify({ kaputt, kaputt2, gut }));
    expect(kaputt).toBe("abgelehnt 23514");
    expect(kaputt2).toBe("abgelehnt 23514");
    expect(gut).toBe("angenommen");
    expect((await q("select count(*)::int n from public.kv_zeilen_domaenen where domaene in ('n1neu', 'n1neu2')"))[0].n).toBe(0);
  });

  it("(n1d) eine Änderung auf ein ungültiges Muster wird abgelehnt", async () => {
    let erg = "angenommen";
    try { await q("update public.kv_zeilen_domaenen set muster = '(' where domaene = 'n1gut'"); }
    catch (e) { erg = "abgelehnt " + (e.code || ""); }
    console.log("[N1] n1d " + erg);
    expect(erg).toBe("abgelehnt 23514");
    expect((await q("select muster from public.kv_zeilen_domaenen where domaene = 'n1gut'"))[0].muster).toBe("^plan:praesenz:.+$");
  });

  it("(n1e) die Migration scheitert nicht an der Altzeile : CHECK angelegt (NOT VALID), die Zeile bleibt unverändert", async () => {
    const c = await q(`select convalidated from pg_constraint
                        where conrelid = 'public.kv_zeilen_domaenen'::regclass and conname = 'kv_zeilen_domaenen_muster_gueltig'`);
    const alt = await q("select muster from public.kv_zeilen_domaenen where domaene = 'n1alt'");
    console.log("[N1] n1e " + JSON.stringify({ c, alt }));
    expect(c.length, "CHECK vorhanden").toBe(1);
    expect(c[0].convalidated, "mit Altzeile NOT VALID").toBe(false);
    expect(alt).toEqual([{ muster: "(" }]);
  });

  it("(n1f) EIN (Altzeile bereinigt) : der Nachzieh-Auslöser zieht wie bisher nach, Marke gesetzt ; CHECK validierbar", async () => {
    await q("delete from public.kv_zeilen_domaenen where domaene = 'n1alt'");   // Bank-Daten : die Bereinigung vor EIN (Runbook)
    await q("alter table public.kv_zeilen_domaenen validate constraint kv_zeilen_domaenen_muster_gueltig");
    await karte({ "schreib_zeile.n1probe": "ein" });
    await q("delete from public.app_state where key = $1", [PROBE]);
    await q("delete from public.kv_zeilen where schluessel = $1", [PROBE]);
    await q("delete from public.kv_zeilen_fremd where schluessel = $1", [PROBE]);
    expect(await schreiben(PROBE, [{ id: "a1", t: "x" }, { id: "a2", t: "y" }])).toBe("durch");
    expect(await schreiben(PROBE, [{ id: "a1", t: "x2" }])).toBe("durch");
    const zeilen = await q("select eintrag_id, daten, version from public.kv_zeilen where schluessel = $1 order by eintrag_id", [PROBE]);
    const marke = await q("select version from public.kv_zeilen_fremd where schluessel = $1", [PROBE]);
    const kv = await q("select version from public.app_state where key = $1", [PROBE]);
    console.log("[N1] n1f " + JSON.stringify({ zeilen, marke, kv }));
    expect(zeilen.map((z) => [z.eintrag_id, z.daten, Number(z.version)])).toEqual([["a1", { id: "a1", t: "x2" }, 2], ["a2", null, 2]]);
    expect(marke.map((m) => Number(m.version))).toEqual([Number(kv[0].version)]);
    expect(await schreiben(ANDERS, { x: 3 })).toBe("durch");
  });

  it("(n1g) Rechte : kv_zeilen_muster_gueltig nur für service_role ausführbar", async () => {
    const r = (await q(`select has_function_privilege('anon', 'public.kv_zeilen_muster_gueltig(text)', 'execute') a,
                               has_function_privilege('authenticated', 'public.kv_zeilen_muster_gueltig(text)', 'execute') u,
                               has_function_privilege('service_role', 'public.kv_zeilen_muster_gueltig(text)', 'execute') s`))[0];
    console.log("[N1] n1g " + JSON.stringify(r));
    expect(r).toEqual({ a: false, u: false, s: true });
  });
});
