// ============================================================
//  DISPO-TEAM (03.11.2026) — 20261103140100 : DAS DISPO-VERZEICHNIS TRÄGT
//  DIE KONTO-ID (Schlüssel des Präsenz-Kanals, 20261103140000).
//   ① ein neues Dispo-Konto → Eintrag { email, drole, id } ; ein Mitarbeiter → nichts ;
//   ② ein geändertes Konto (drole) → drole folgt, id gesetzt, Name/Telefon bleiben ;
//   ③ das Auffüllen fügt NUR `id` hinzu : andere Felder, andere Einträge,
//     Einträge ohne Profil oder ohne Objektform bleiben Byte für Byte ;
//   ④ wiederholt : nichts ändert sich mehr (Version stabil) ;
//   ⑤ die Lesung bleibt, wie sie war : der MA liest den Schlüssel nicht und hat
//     keinen Teil ; die Dispo liest ihn, mit den ids.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIGRATION = "20261103140100_dispoprofiles_id.sql";
const U = (n) => `00000000-0000-4000-8000-0000d1d0${String(n).padStart(4, "0")}`;
const ALT = U(1), MA = U(4), NEU = U(5), CHEFIN = U(6);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const verz = async () => {
  const r = (await q("select value, version from public.app_state where key = 'state:dispoprofiles'"))[0];
  return { v: Number(r.version), d: JSON.parse(r.value) };
};
const konto = async (id, email, role, drole, name = null) => {
  await q("insert into auth.users (id, email) values ($1, $2)", [id, email]);
  await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, true)",
    [id, email, role, drole, role === "mitarbeiter" ? "ma-dpid" : null, name]);
};
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const liest = (sub) => als(sub, async () => (await q("select key from public.app_state where key = 'state:dispoprofiles'")).length === 1);
const eigen = (sub) => als(sub, async () => {
  const r = (await q("select public.app_state_eigen_lesen('state:dispoprofiles') r"))[0].r;
  return r ? JSON.parse(r.value) : null;
});

let VOR;   // das Verzeichnis, wie es VOR 20261103140100 stand
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  const i = dateien.findIndex((f) => String(f).includes("20261103140100"));
  expect(i, "die Migration fehlt in der Liste").toBeGreaterThanOrEqual(0);
  for (const f of dateien.slice(0, i)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  // Die Welt von gestern : Einträge ohne id, einer mit Name/Telefon, einer
  // ohne Profil, und ein Nicht-Objekt.
  await konto(ALT, "Alt.Lohn@dpid.test", "disposition", "lohn");
  // (zwei Profile mit derselben Adresse gibt es nicht : profiles_email_lower_unik)
  await konto(MA, "ma@dpid.test", "mitarbeiter", null, "Anna Muster");
  await konto(CHEFIN, "chefin@dpid.test", "disposition", "chefin");
  const d = (await verz()).d;
  d["alt.lohn@dpid.test"] = { ...d["alt.lohn@dpid.test"], name: "Lea Lohn", tel: "0176", geburtstag: "1980-01-01" };
  d["ohne.profil@dpid.test"] = { email: "ohne.profil@dpid.test", drole: "lnb", name: "Ohne" };
  d["seltsam@dpid.test"] = "kein Objekt";
  await q("update public.app_state set value = $1, version = 41 where key = 'state:dispoprofiles'", [JSON.stringify(d)]);
  VOR = await verz();
  for (const f of dateien.slice(i)) await spielen(db, f);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Dispo-Verzeichnis · id des Kontos", () => {
  it("③ das Auffüllen fügt NUR `id` hinzu, wo sie eindeutig ableitbar ist", async () => {
    const nach = await verz();
    expect(nach.v).toBe(VOR.v + 1);
    expect(nach.d["alt.lohn@dpid.test"]).toEqual({ ...VOR.d["alt.lohn@dpid.test"], id: ALT });
    expect(nach.d["chefin@dpid.test"]).toEqual({ ...VOR.d["chefin@dpid.test"], id: CHEFIN });
    // kein Profil, kein Objekt : unverändert
    expect(nach.d["ohne.profil@dpid.test"]).toEqual(VOR.d["ohne.profil@dpid.test"]);
    expect(nach.d["seltsam@dpid.test"]).toBe("kein Objekt");
    // keine Einträge dazu, keine weg
    expect(Object.keys(nach.d).sort()).toEqual(Object.keys(VOR.d).sort());
    // jedes Feld außer `id` Byte für Byte
    for (const [k, e] of Object.entries(nach.d)) {
      if (e && typeof e === "object") { const { id, ...rest } = e; void id; expect(rest, k).toEqual(VOR.d[k]); }
    }
    expect(nach.d["ma@dpid.test"]).toBeUndefined();
  });

  it("④ wiederholt : nichts ändert sich (Version stabil)", async () => {
    const a = await verz();
    await spielen(db, MIGRATION);
    await spielen(db, MIGRATION);
    expect(await verz()).toEqual(a);
  });

  it("① neues Dispo-Konto → { email, drole, id } ; Mitarbeiter → nichts", async () => {
    const a = await verz();
    await konto(NEU, "Neu.Qm@dpid.test", "disposition", "qm");
    const b = await verz();
    expect(b.d["neu.qm@dpid.test"]).toEqual({ email: "Neu.Qm@dpid.test", drole: "qm", id: NEU });
    expect(b.v).toBe(a.v + 1);
    await konto(U(7), "ma2@dpid.test", "mitarbeiter", null, "Bert");
    expect((await verz()).v).toBe(b.v);
    expect((await verz()).d["ma2@dpid.test"]).toBeUndefined();
  });

  it("② geändertes Konto : drole folgt, id gesetzt, Name/Telefon bleiben ; ohne Änderung keine Schreibung", async () => {
    // ein Eintrag, dem die id fehlt (z. B. vor dem Auffüllen von Hand gesetzt)
    const a = await verz();
    const { id, ...ohneId } = a.d["alt.lohn@dpid.test"]; void id;
    a.d["alt.lohn@dpid.test"] = ohneId;
    await q("update public.app_state set value = $1 where key = 'state:dispoprofiles'", [JSON.stringify(a.d)]);
    await q("update public.profiles set drole = 'material' where id = $1", [ALT]);
    const b = await verz();
    expect(b.d["alt.lohn@dpid.test"]).toEqual({ ...ohneId, drole: "material", id: ALT });
    await q("update public.profiles set aktiv = true where id = $1", [ALT]);
    await q("update public.profiles set drole = 'material' where id = $1", [ALT]);
    expect((await verz()).v).toBe(b.v);
  });

  it("⑤ die Lesung bleibt : der MA liest den Schlüssel nicht, die Dispo mit den ids", async () => {
    expect(await liest(MA)).toBe(false);
    expect(await eigen(MA)).toBeNull();
    expect(await liest(CHEFIN)).toBe(true);
    const d = await eigen(CHEFIN);
    expect(d["neu.qm@dpid.test"].id).toBe(NEU);
    const spec = (await q("select spec::text s from public.app_state_eigen_spec where grundschluessel = 'state:dispoprofiles'"))[0].s;
    expect(JSON.parse(spec)).toMatchObject({ lesen_mit: "dispo.kollegen_lesen" });
    expect((await q("select scharf from public.app_state_lesematrix where grundschluessel = 'state:dispoprofiles'"))[0].scharf).toBe(true);
  });
});
