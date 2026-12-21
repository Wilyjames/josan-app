// ============================================================
//  M1.ba-02 · 12.11.2026 — DÉFAUT 2 « ACCORD EN DOUBLE (state:conf2) ».
//  Migration 20261112418430 ; interrupteur d'AD-5,
//  read_from["bestaetigung.stellvertretend_nur_app"] = "ein" (STANDARD AUS).
//  Toutes les migrations, puis, en session authenticated réelle (claims sub +
//  user_role), chaque geste sur app_state « state:conf2 » dans une transaction
//  annulée. UN BANC PAR CAS (décision d'A, 09:07Z) :
//   AUS : le Teamleiter pose une procuration dans conf2 (le trou d'aujourd'hui).
//   EIN, sans schreiben.bestaetigung (Teamleiter) :
//     ① procuration NOUVELLE (stellvertretend, ou erfasst_von seul) : 42501 ;
//     ② même contenu, ts qui RECULE : 42501 ;
//     ③ CONTENU réécrit d'une procuration existante (st, erfasst_von,
//       stellvertretend retiré) : 42501 ;
//     ⑤ (R2) COPIE sur une autre Schicht (la source la garde) : 42501 ;
//     ④ renumérotation (même contenu DÉPLACÉ, autre Schicht), ligne supprimée, ts qui
//       avance, entrée ordinaire : PASSENT.
//   EIN, avec schreiben.bestaetigung (einsatzleiter, geschaeftsfuehrung,
//   administrator) : tout passe.
//  Rejouable. DONNÉES FICTIVES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "supabase/migrations/20261112418430_conf2_stellvertretend_ad5_garde.sql";
const KLE = "bestaetigung.stellvertretend_nur_app";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ROLLEN = ["administrator", "geschaeftsfuehrung", "einsatzleiter", "teamleiter"];
const BERECHTIGT = ["administrator", "geschaeftsfuehrung", "einsatzleiter"];
const uid = (i) => `00000000-0000-4000-8000-00000000c2${String(i).padStart(2, "0")}`;
const WK = "kw46c2_probe berta";
const PROKURA = { st: "bestaetigt", stellvertretend: true, erfasst_von: "Dispo", ts: "2026-11-10T08:00:00.000Z" };
const OFFEN = { st: "offen", ts: "2026-11-10T07:00:00.000Z" };
const START = () => ({ [WK]: { schichten: { "b0:t0:p0": { ...PROKURA }, "b0:t1:p0": { ...OFFEN } } } });

/** Écrit conf2 = f(START) comme rôle, transaction annulée : "ok" | "42501" | texte. */
async function geste(rolle, f) {
  const i = ROLLEN.indexOf(rolle);
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)",
      [JSON.stringify({ sub: uid(i), role: "authenticated", user_role: rolle })]);
    await db.exec("set local role authenticated");
    const r = await db.query("update public.app_state set value = $1 where key = 'state:conf2'", [JSON.stringify(f(START()))]);
    return r.affectedRows > 0 ? "ok" : "0";
  } catch (e) {
    return e.code === "42501" ? "42501" : String(e.message).split("\n")[0];
  } finally { await db.exec("rollback"); }
}
async function schalter(an) {
  if (an) await q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, 'ein'))
                   on conflict (key) do update set value = public.app_config.value || excluded.value`, [KLE]);
  else await q(`update public.app_config set value = value - $1::text where key = 'read_from'`, [KLE]);
}
const sch = (w) => w[WK].schichten;
const mit = (g) => (w) => { g(sch(w)); return w; };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await supabaseTischrechte(db);
  for (const [i, r] of ROLLEN.entries()) {
    await q("insert into auth.users (id, email) values ($1, $2)", [uid(i), `${r}@c2.test`]);
    await q(`insert into public.profiles (id, email, role, rolle, aktiv) values ($1, $2, 'disposition', $3::public.rolle, true)`, [uid(i), `${r}@c2.test`, r]);
  }
  await q(`insert into public.app_state (key, value, version) values ('state:conf2', $1, 1)
           on conflict (key) do update set value = excluded.value`, [JSON.stringify(START())]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("conf2 · prémisses", () => {
  it("le fichier existe ; AUS par défaut ; Teamleiter : plan.write sans schreiben.bestaetigung", async () => {
    expect(fs.existsSync(MIG), MIG).toBe(true);
    expect((await q(`select public.bestaetigung_stellvertretend_nur_app_an() a`))[0].a).toBe(false);
    expect((await q(`select 1 from public.role_permissions where permission = 'plan.write' and rolle::text = 'teamleiter'`)).length).toBe(1);
    expect((await q(`select 1 from public.role_permissions where permission = 'schreiben.bestaetigung' and rolle::text = 'teamleiter'`)).length).toBe(0);
  });
  it("le déclencheur est posé, après ps01", async () => {
    const t = await q(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname like 'trg_15%conf%' order by 1`);
    expect(t.map((x) => x.tgname)).toContain("trg_15z_conf2_ad5_stellvertretend");
  });
});

describe("conf2 · AUS = aujourd'hui (le trou, documenté)", () => {
  it("le Teamleiter pose une procuration NOUVELLE dans conf2", async () => {
    await schalter(false);
    expect(await geste("teamleiter", mit((s) => { s["b0:t1:p0"] = { st: "bestaetigt", stellvertretend: true, erfasst_von: "TL", ts: "2026-11-11T08:00:00.000Z" }; }))).toBe("ok");
  });
});

describe("conf2 · EIN, Teamleiter (sans schreiben.bestaetigung)", () => {
  it("① procuration NOUVELLE (stellvertretend vrai) : 42501", async () => {
    await schalter(true);
    expect(await geste("teamleiter", mit((s) => { s["b0:t1:p0"] = { st: "bestaetigt", stellvertretend: true, ts: "2026-11-11T08:00:00.000Z" }; }))).toBe("42501");
  });
  it("① procuration NOUVELLE (erfasst_von seul) : 42501", async () => {
    await schalter(true);
    expect(await geste("teamleiter", mit((s) => { s["b0:t2:p0"] = { st: "bestaetigt", erfasst_von: "TL", ts: "2026-11-11T08:00:00.000Z" }; }))).toBe("42501");
  });
  it("② même contenu, ts qui RECULE : 42501", async () => {
    await schalter(true);
    expect(await geste("teamleiter", mit((s) => { s["b0:t0:p0"] = { ...PROKURA, ts: "2026-11-01T08:00:00.000Z" }; }))).toBe("42501");
  });
  it("③ contenu réécrit : st changé : 42501", async () => {
    await schalter(true);
    expect(await geste("teamleiter", mit((s) => { s["b0:t0:p0"] = { ...PROKURA, st: "abgelehnt", grund: "x" }; }))).toBe("42501");
  });
  it("③ contenu réécrit : erfasst_von changé : 42501", async () => {
    await schalter(true);
    expect(await geste("teamleiter", mit((s) => { s["b0:t0:p0"] = { ...PROKURA, erfasst_von: "TL" }; }))).toBe("42501");
  });
  it("③ contenu réécrit : procuration retirée sous sa Schicht : 42501", async () => {
    await schalter(true);
    expect(await geste("teamleiter", mit((s) => { s["b0:t0:p0"] = { st: "offen", ts: "2026-11-11T08:00:00.000Z" }; }))).toBe("42501");
  });
  it("④ renumérotation : même contenu sous une autre Schicht : PASSE", async () => {
    await schalter(true);
    expect(await geste("teamleiter", mit((s) => { s["b0:t0:p1"] = s["b0:t0:p0"]; s["b0:t0:p0"] = s["b0:t1:p0"]; delete s["b0:t1:p0"]; }))).toBe("ok");
  });
  it("⑤ R2 : COPIE d'une procuration sur une autre Schicht (la source la garde) : 42501", async () => {
    await schalter(true);
    expect(await geste("teamleiter", mit((s) => { s["b0:t1:p0"] = { ...s["b0:t0:p0"] }; }))).toBe("42501");
    expect(await geste("teamleiter", mit((s) => { s["b0:t9:p0"] = { ...s["b0:t0:p0"], ts: "2026-11-11T08:00:00.000Z", quelle: "x" }; }))).toBe("42501");
    expect(await geste("teamleiter", mit((s) => { s["b0:t0:p1"] = { ...s["b0:t0:p0"] }; s["b0:t0:p2"] = { ...s["b0:t0:p0"] }; delete s["b0:t0:p0"]; }))).toBe("42501");
  });
  it("⑤ R2 : déplacement honnête (la source perd la procuration) : PASSE", async () => {
    await schalter(true);
    expect(await geste("teamleiter", mit((s) => { s["b0:t9:p0"] = s["b0:t0:p0"]; delete s["b0:t0:p0"]; }))).toBe("ok");
    expect(await geste("teamleiter", mit((s) => { s["b0:t1:p0"] = s["b0:t0:p0"]; s["b0:t0:p0"] = { ...OFFEN }; }))).toBe("ok");
  });
  it("④ ligne supprimée (l'entrée disparaît) : PASSE", async () => {
    await schalter(true);
    expect(await geste("teamleiter", mit((s) => { delete s["b0:t0:p0"]; }))).toBe("ok");
  });
  it("④ ts qui AVANCE, même contenu : PASSE ; réécriture identique : PASSE", async () => {
    await schalter(true);
    expect(await geste("teamleiter", mit((s) => { s["b0:t0:p0"] = { ...PROKURA, ts: "2026-11-11T09:00:00.000Z" }; }))).toBe("ok");
    expect(await geste("teamleiter", (w) => w)).toBe("ok");
  });
  it("④ entrée ordinaire (sans procuration) : PASSE", async () => {
    await schalter(true);
    expect(await geste("teamleiter", mit((s) => { s["b0:t1:p0"] = { st: "geplant", ts: "2026-11-11T08:00:00.000Z" }; }))).toBe("ok");
  });
});

describe("conf2 · EIN, avec schreiben.bestaetigung", () => {
  it("einsatzleiter, geschaeftsfuehrung, administrator : procuration nouvelle et réécrite PASSENT", async () => {
    await schalter(true);
    for (const r of BERECHTIGT) {
      expect(await geste(r, mit((s) => { s["b0:t1:p0"] = { st: "bestaetigt", stellvertretend: true, erfasst_von: r, ts: "2026-11-11T08:00:00.000Z" }; })), r).toBe("ok");
      expect(await geste(r, mit((s) => { s["b0:t0:p0"] = { ...PROKURA, st: "abgelehnt", grund: "x" }; })), r).toBe("ok");
    }
  });
});

describe("conf2 · retour et rejeu", () => {
  it("retour (clé retirée) : le Teamleiter retrouve le geste d'aujourd'hui", async () => {
    await schalter(false);
    expect(await geste("teamleiter", mit((s) => { s["b0:t1:p0"] = { st: "bestaetigt", stellvertretend: true, ts: "2026-11-11T08:00:00.000Z" }; }))).toBe("ok");
  });
  it("la migration rejouée ne change rien", async () => {
    await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));
    await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));
    await schalter(true);
    expect(await geste("teamleiter", mit((s) => { s["b0:t1:p0"] = { st: "bestaetigt", stellvertretend: true, ts: "2026-11-11T08:00:00.000Z" }; }))).toBe("42501");
    expect(await geste("einsatzleiter", mit((s) => { s["b0:t1:p0"] = { st: "bestaetigt", stellvertretend: true, ts: "2026-11-11T08:00:00.000Z" }; }))).toBe("ok");
    await schalter(false);
  });
});
