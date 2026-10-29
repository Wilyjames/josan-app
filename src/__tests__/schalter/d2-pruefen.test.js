// Bank SCHALTER D2 (K3-SCHALTER-D2, #36 6498385156) : le garde de ref et les
// octets je Boot, vorher (kv) / nachher (tables). Aucun réseau.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { refZugelassen, bytesJeBoot, bytes, urteil } from "../../../scripts/schalter/d2-pruefen.mjs";

const STAGING = "sbiwnyrmfroabvnbjslj";
const ANDERE = "abcdefghijklmnopqrst";

describe("d2-pruefen · Garde", () => {
  it("Staging frei, jede andere Ref nur mit --nur-lesen-prod", () => {
    expect(refZugelassen(STAGING)).toBe(true);
    expect(refZugelassen(ANDERE)).toBe(false);
    expect(refZugelassen(ANDERE, ["--nur-lesen-prod"])).toBe(true);
    expect(refZugelassen(null)).toBe(false);
  });
  it("ohne --nur-lesen-prod endet das Skript mit Exit 2", () => {
    const r = spawnSync(process.execPath, ["scripts/schalter/d2-pruefen.mjs", "--ref", ANDERE], { encoding: "utf8", env: { PATH: process.env.PATH, SUPABASE_ANON_KEY: "x", KONTO_EMAIL: "x", KONTO_PASSWORT: "x" } });
    expect(r.status).toBe(2);
    expect(r.stderr).toMatch(/Ref nicht zugelassen/);   // la garde, pas l'env manquant (PRÜFER-9 H2)
  });
});

describe("d2-pruefen · Bytes je Boot", () => {
  // Une ligne de 1 000 fiches pleines contre leurs têtes : sous tables le boot tire les têtes seules.
  const fiche = (i) => ({ id: `d${i}`, typ: "ln", titel: `T${i}`, version: 1, inhalt: "x".repeat(3000) });
  const zeile = Array.from({ length: 1000 }, (_, i) => fiche(i));
  const koepfe = { liste: zeile.map(({ id, typ, titel, version }) => ({ id, typ, titel, version })), n: 1000, version: 7 };
  it("tables tirent nettement moins que kv", () => {
    const b = bytesJeBoot({ kvBytes: bytes(zeile), koepfeBytes: bytes(koepfe) });
    expect(b.vorher).toBeGreaterThan(3_000_000);
    expect(b.nachher).toBeLessThan(100_000);
    expect(b.faktor).toBeGreaterThan(30);
  });
  it("Urteil : grün mit Köpfen und lesbarer Fiche, Befund sonst", () => {
    expect(urteil({ modus: "tables", kvBytes: bytes(zeile), koepfe, fiche: { da: true } }).gruen).toBe(true);
    expect(urteil({ modus: "kv", kvBytes: bytes(zeile), koepfe: null, fiche: null }).gruen).toBe(false);
    expect(urteil({ modus: "tables", kvBytes: bytes(zeile), koepfe, fiche: { da: false } }).gruen).toBe(false);
    expect(urteil({ modus: "x", kvBytes: 0, koepfe, fiche: { da: true } }).modus).toBe("kv");
  });
});

// 29.10.2026 (K4-SKRIPT-FIX, Koordinator #43 6499422185) : F2 brach auf Staging mit 42501 ab — der
// Read-only-Pfad (supabase_read_only_user) hat kein EXECUTE. d2-pruefen nimmt diesen Pfad nicht : es
// ruft dokumente_koepfe_stand_lesen / dokument_lesen als angemeldetes Konto (authenticated), dem die
// Migrationen EXECUTE geben. Hier festgehalten, damit niemand die Rufe auf den Lese-Pfad verlegt.
describe("d2-pruefen · read-only ohne EXECUTE (PGlite)", () => {
  let db;
  const q = async (sql) => (await db.query(sql)).rows;
  beforeAll(async () => {
    db = new PGlite({ extensions: { pgcrypto } });
    await db.exec(DECOR);
    for (const f of migrationsListe()) await spielen(db, f);
    await db.exec(fs.readFileSync(SEED, "utf8"));
    await supabaseTischrechte(db);
    await db.exec("create role d2_nur_lesen nologin bypassrls; grant usage on schema public to d2_nur_lesen; grant select on all tables in schema public to d2_nur_lesen");
  }, 300000);
  afterAll(async () => { if (db) await db.close(); });

  it("das Skript ruft die Pforten als authenticated (EXECUTE da), nie über den Lese-Pfad (EXECUTE fehlt)", async () => {
    const quelle = fs.readFileSync("scripts/schalter/d2-pruefen.mjs", "utf8");
    expect(quelle).toMatch(/signInWithPassword/);
    expect(quelle).not.toMatch(/database\/query|read_only|SUPABASE_ACCESS_TOKEN/);
    const rpcs = [...quelle.matchAll(/\.rpc\("([a-z_]+)"/g)].map((m) => m[1]).sort();
    expect(rpcs).toEqual(["dokument_lesen", "dokumente_koepfe_stand_lesen"]);
    const sig = { dokumente_koepfe_stand_lesen: "public.dokumente_koepfe_stand_lesen()", dokument_lesen: "public.dokument_lesen(text, boolean)" };
    for (const f of rpcs) {
      const [r] = await q(`select has_function_privilege('authenticated', '${sig[f]}', 'EXECUTE') as konto,
        has_function_privilege('d2_nur_lesen', '${sig[f]}', 'EXECUTE') as lesepfad`);
      expect(r, f).toEqual({ konto: true, lesepfad: false });
    }
  }, 120000);
});
