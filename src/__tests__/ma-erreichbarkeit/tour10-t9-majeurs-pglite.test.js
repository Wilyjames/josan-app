// ============================================================
//  LAUF 4 · ma-erreichbarkeit · tour 10 (MJ1, relecture T9) — le renommage au
//  serveur emporte state:wa_ohne (20261113432950). Données inventées.
//   · le rouge d'avant, mesuré : r33 seule laisse state:wa_ohne sous l'ancien nom ;
//   · ① Jon Doe (ma-9) → Jonathan Doe : l'entrée de l'orpheline passe sous la clef
//     neuve et quitte l'ancienne ; l'entrée de John (ma-7) reste ; event_log ;
//   · ② rejouée : rien ; ③ homonyme : rien ne bouge ; ④ refus du droit : rien ;
//   · ⑤ parité : wa_ohne_umbenennen_karte (SQL) = waOhneKarteUmhaengen (JS), fuzz.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { waOhneKarteUmhaengen } from "../../lib/bugs947/umbenennen.js";
import fs from "node:fs";

const DIESE = "20261113432950";
const U = (n) => `00000000-0000-4000-8000-0000000d7${String(n).padStart(3, "0")}`;
const DU = { verwaltung: U(1), einsatzleiter: U(2) };
const T = "09.11-15.11.26";
const STAMM = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-9", name: "Jonathan Doe" }, { id: "ma-1", name: "Ali" }] };
const WA = { [`${T}_john doe`]: "2026-11-09T07:00:00.000Z", [`${T}_jon doe`]: "2026-11-09T07:00:00.000Z" };
const OHNE = { [`${T}_john doe`]: "", [`${T}_jon doe`]: "b0:t2:p1@,b0:t0:p0@ma-7" };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const umbenennen = (sub, id, alt, neu) =>
  als(sub, async () => (await q("select public.mitarbeiter_umbenennen($1, $2, $3) r", [id, alt, neu]))[0].r);
const lesen = async (key) => {
  const r = (await q("select value, version from public.app_state where key = $1", [key]))[0];
  return r ? { v: JSON.parse(r.value), version: Number(r.version) } : null;
};
async function setzen(werte) {
  for (const [k, v] of Object.entries(werte)) {
    await q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
             on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [k, JSON.stringify(v)]);
  }
}
const spuren = async () => q("select aktion, payload from public.event_log where quelle_key = 'mitarbeiter_umbenennen' order by id");

const vorher = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  for (const f of dateien.filter((x) => x < DIESE)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [d, id] of Object.entries(DU)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, d + "@t10.test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [id, d + "@t10.test", d]);
  }
  //  le rouge d'avant : r33 seule (Stammdaten déjà renommées, comme le fait l'écran)
  await setzen({ "app:stammdaten": STAMM, "state:wa": WA, "state:wa_ohne": OHNE });
  await db.exec("begin");
  vorher.r = await umbenennen(DU.verwaltung, "ma-9", "Jon Doe", "Jonathan Doe");
  vorher.ohne = (await lesen("state:wa_ohne")).v;
  vorher.wa = (await lesen("state:wa")).v;
  await db.exec("rollback");
  for (const f of dateien.filter((x) => x >= DIESE)) await spielen(db, f);
  //  D5 (39) : la part wa_ohne de 432950 est sous read_from « mae:client » (défaut AUS) ; ce banc juge la porte ALLUMÉE.
  //  La porte ÉTEINTE (= 418520) est jugée par d5-39-432950-pglite.test.js.
  await q(`insert into public.app_config (key, value) values ('read_from', '{"mae:client":"an"}'::jsonb)
           on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("tour 10 · MJ1 · mitarbeiter_umbenennen emporte state:wa_ohne (20261113432950)", () => {
  it("le rouge d'avant : r33 recopie la clé d'envoi, PAS sa liste", () => {
    expect(vorher.wa[`${T}_jonathan doe`]).toBe(WA[`${T}_jon doe`]);
    expect(vorher.ohne).toEqual(OHNE);
    expect(vorher.r.zahlen["state:wa_ohne"]).toBeUndefined();
  });
  it("④ Einsatzleitung : refusé, rien n'est écrit", async () => {
    const vor = await lesen("state:wa_ohne");
    await expect(umbenennen(DU.einsatzleiter, "ma-9", "Jon Doe", "Jonathan Doe")).rejects.toThrow(/Berechtigung/);
    expect(await lesen("state:wa_ohne")).toEqual(vor);
  });
  it("① la liste suit ses cellules : l'orpheline passe sous Jonathan, l'entrée de John reste", async () => {
    const n0 = (await spuren()).length;
    const v0 = (await lesen("state:wa_ohne")).version;
    const r = await umbenennen(DU.verwaltung, "ma-9", "Jon Doe", "Jonathan Doe");
    expect(r.geteilt).toBe(false);
    expect(r.zahlen["state:wa_ohne"]).toBe(1);
    const o = await lesen("state:wa_ohne");
    expect(o.v).toEqual({ [`${T}_john doe`]: "", [`${T}_jon doe`]: "b0:t0:p0@ma-7", [`${T}_jonathan doe`]: "b0:t2:p1@" });
    expect(o.version).toBe(v0 + 1);
    expect((await lesen("state:wa")).v[`${T}_jonathan doe`]).toBe(WA[`${T}_jon doe`]);
    const sp = (await spuren()).slice(n0).filter((x) => x.payload.key === "state:wa_ohne");
    expect(sp.length).toBe(1);
    expect(sp[0].aktion).toBe("bestaetigungen_umbenannt");
  });
  it("② rejouée : rien n'est écrit ni tracé", async () => {
    const vor = await lesen("state:wa_ohne"); const n0 = (await spuren()).length;
    const r = await umbenennen(DU.verwaltung, "ma-9", "Jon Doe", "Jonathan Doe");
    expect(r.zahlen["state:wa_ohne"]).toBeUndefined();
    expect(await lesen("state:wa_ohne")).toEqual(vor);
    expect((await spuren()).length).toBe(n0);
  });
  it("③ homonyme : la liste ne bouge pas", async () => {
    await setzen({ "app:stammdaten": { mitarbeiter: [...STAMM.mitarbeiter, { id: "ma-5", name: "Ali Neu" }] },
      "state:wa_ohne": { [`${T}_ali`]: "b0:t3:p0@" } });
    const vor = await lesen("state:wa_ohne");
    const r = await umbenennen(DU.verwaltung, "ma-1", "Ali", "Ali Neu");
    expect(r.geteilt).toBe(true);
    expect(await lesen("state:wa_ohne")).toEqual(vor);
  });
  it("⑤ parité SQL = JS (fuzz, 300 cartes)", async () => {
    let s = 7; const rnd = (n) => { s = (s * 1103515245 + 12345) % 2147483648; return s % n; };
    const namen = ["jon doe", "jonathan doe", "ali"]; const mids = ["", "ma-9", "ma-7", " ma-9 "];
    const tage = ["09.11-15.11.26", "16.11-22.11.26"];
    for (let i = 0; i < 300; i++) {
      const karte = {};
      for (const t of tage) for (const n of namen) {
        const w = rnd(6);
        if (w === 0) continue;
        if (w === 1) { karte[`${t}_${n}`] = { kaputt: true }; continue; }
        const liste = Array.from({ length: rnd(4) }, () => `b${rnd(2)}:t${rnd(3)}:p${rnd(2)}${rnd(5) ? "@" + mids[rnd(4)] : ""}`);
        if (rnd(4) === 0 && liste.length) liste.push(liste[0]);
        karte[`${t}_${n}`] = liste.join(rnd(5) ? "," : ",,");
      }
      const js = waOhneKarteUmhaengen(karte, "Jon Doe", "Jonathan Doe", "ma-9");
      const sql = (await q("select public.wa_ohne_umbenennen_karte($1::jsonb, public.namens_schluessel('Jon Doe'), 'Jonathan Doe', 'ma-9') r", [JSON.stringify(karte)]))[0].r;
      expect({ i, zahl: sql.zahl, karte: sql.karte }).toEqual({ i, zahl: js.zahl, karte: js.karte });
    }
  });
});
