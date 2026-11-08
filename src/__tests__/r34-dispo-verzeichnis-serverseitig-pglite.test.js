// ============================================================
//  R3.4 · 27.10.2026 — 20261029165000 : L'ANNUAIRE DISPO NAÎT AU SERVEUR.
//   ① un profil Dispo créé → entrée { email, drole } dans state:dispoprofiles,
//     version +1 ; un Mitarbeiter → rien ;
//   ② changement de drole → l'entrée suit, nom/téléphone restent ;
//   ③ rien ne change → aucune écriture (version stable) ;
//   ④ la migration rejouée remplit ce qui manque et seulement cela ;
//   ⑤ App.jsx n'écrit plus l'annuaire à l'ouverture.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";

const MIGRATION = "20261029165000_r34_dispo_verzeichnis_serverseitig.sql";
let db;
const verz = async () => {
  const r = (await db.query("select value, version from public.app_state where key = 'state:dispoprofiles'")).rows[0];
  return { v: Number(r.version), d: JSON.parse(r.value) };
};
const profil = (id, email, role, drole) => db.query(
  "insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, $3, $4, true)", [id, email, role, drole]);
const nutzer = (id, email) => db.query("insert into auth.users (id, email) values ($1, $2)", [id, email]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
}, 240000);
afterAll(async () => { await db?.close(); });

describe("R3.4 · Dispo-Verzeichnis serverseitig", () => {
  it("① Dispo-Profil → Eintrag, Mitarbeiter → nichts", async () => {
    const vor = await verz();
    await nutzer("00000000-0000-4000-8000-0000034b0001", "Neu.Lohn@R34.test");
    await profil("00000000-0000-4000-8000-0000034b0001", "Neu.Lohn@R34.test", "disposition", "lohn");
    const nach = await verz();
    // 03.11.2026 (20261103140100) : l'entrée porte aussi l'id du compte (clé du canal de présence)
    expect(nach.d["neu.lohn@r34.test"]).toEqual({ email: "Neu.Lohn@R34.test", drole: "lohn", id: "00000000-0000-4000-8000-0000034b0001" });
    expect(nach.v).toBe(vor.v + 1);
    await nutzer("00000000-0000-4000-8000-0000034b0002", "ma@r34.test");
    await profil("00000000-0000-4000-8000-0000034b0002", "ma@r34.test", "mitarbeiter", null);
    const ma = await verz();
    expect(ma.d["ma@r34.test"]).toBeUndefined();
    expect(ma.v).toBe(nach.v);
  });

  it("② Rollenwechsel: drole folgt, Name/Telefon bleiben; ③ ohne Änderung keine Schreibung", async () => {
    const a = await verz();
    a.d["neu.lohn@r34.test"] = { ...a.d["neu.lohn@r34.test"], name: "Lea Lohn", tel: "0176" };
    await db.query("update public.app_state set value = $1 where key = 'state:dispoprofiles'", [JSON.stringify(a.d)]);
    await db.query("update public.profiles set drole = 'qm' where id = '00000000-0000-4000-8000-0000034b0001'");
    const b = await verz();
    expect(b.d["neu.lohn@r34.test"]).toEqual({ email: "Neu.Lohn@R34.test", drole: "qm", name: "Lea Lohn", tel: "0176", id: "00000000-0000-4000-8000-0000034b0001" });
    await db.query("update public.profiles set aktiv = true where id = '00000000-0000-4000-8000-0000034b0001'");
    await db.query("update public.profiles set drole = 'qm' where id = '00000000-0000-4000-8000-0000034b0001'");
    expect((await verz()).v).toBe(b.v);
  });

  it("④ Migration rejouierbar: füllt nur, was fehlt", async () => {
    const a = await verz();
    delete a.d["neu.lohn@r34.test"];
    await db.query("update public.app_state set value = $1 where key = 'state:dispoprofiles'", [JSON.stringify(a.d)]);
    await spielen(db, MIGRATION);
    const b = await verz();
    expect(b.d["neu.lohn@r34.test"]).toEqual({ email: "Neu.Lohn@R34.test", drole: "qm" });
    await spielen(db, MIGRATION);
    expect((await verz()).v).toBe(b.v);
    expect(fs.existsSync(path.join(MIG, MIGRATION))).toBe(true);
  });

  it("⑤ App.jsx schreibt das Verzeichnis beim Öffnen nicht mehr", () => {
    const app = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(app).not.toMatch(/if\(e\.schreiben\)props\.setDispoProfiles/);
  });
});
