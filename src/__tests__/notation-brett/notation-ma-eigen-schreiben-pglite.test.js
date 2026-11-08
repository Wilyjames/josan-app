// AUDIT (lecture seule, 06.11.2026) — notation : ce que le compte Mitarbeiter
// peut LIRE et ÉCRIRE de state:notation par app_state_eigen_lesen/_schreiben,
// toutes migrations jouées (prod a1f95e4a4). Données inventées.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const U = (n) => `00000000-0000-4000-8000-0000000a9${String(n).padStart(3, "0")}`;
const MA1 = U(1), MA2 = U(2), EL = U(3);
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
const fehler = async (p) => { try { await p; return null; } catch (e) { return e; } };
const eigen = (sub, key) => als(sub, async () => {
  const r = (await q("select public.app_state_eigen_lesen($1) r", [key]))[0].r;
  return r ? { value: JSON.parse(r.value), version: Number(r.version) } : null;
});
const schreibt = (sub, key, wert, version) => als(sub, () =>
  q("select public.app_state_eigen_schreiben($1, $2, $3) r", [key, JSON.stringify(wert), version]));
const voll = async (key) => JSON.parse((await q("select value from public.app_state where key = $1", [key]))[0].value);

const NOTATION = {
  bewertungEreignisse: [{ id: "e1", mitarbeiterId: "ma-1", quelle: "puenktlichkeit", delta: -3, createdAt: "2026-10-05" }],
  stellungnahmen: [
    { id: "s1", betreff: "Warnweste fehlt", baustelle: "B-Test", text: "Dispo-Bericht", verursacher: ["ma-1", "ma-2"],
      schuldfrage: { "ma-2": { status: "verschuldet", begruendung: "eingeräumt" } }, status: "offen",
      createdAt: "2026-10-10", antworten: { "ma-2": { text: "Ja." } } },
  ],
  notenVorschlaege: [
    { id: "v-alt", mitarbeiterId: "ma-1", quelle: "puenktlichkeit", status: "angenommen", delta: -3,
      minutenVerspaetung: 40, notiz: "Check-in: 40 Min. später", begruendung: "bestätigt", ereignisId: "e1" },
    { id: "v-neu", mitarbeiterId: "ma-1", quelle: "puenktlichkeit", status: "vorgeschlagen", delta: -5,
      minutenVerspaetung: 65, notiz: "Check-in: 65 Min. später", refId: "ci-9" },
  ],
  regeln: { startwert: 100 },
};
const reset = () => q("update public.app_state set value = $1, version = 1 where key = 'state:notation'", [JSON.stringify(NOTATION)]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1'), ('Bert Beispiel', 'ma-2')");
  for (const [sub, ref, name] of [[MA1, "ma-1", "Anna Muster"], [MA2, "ma-2", "Bert Beispiel"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [sub, ref + "@audit.test"]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', $3, $4)", [sub, ref + "@audit.test", ref, name]);
  }
  await q("insert into auth.users (id, email) values ($1, 'el@audit.test')", [EL]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'el@audit.test', 'dispo', 'einsatzleiter')", [EL]);
  await q("insert into public.app_state (key, value, version) values ('state:notation', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(NOTATION)]);
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("AUDIT notation · le compte Mitarbeiter et state:notation", () => {
  it("témoin : le MA ne lit pas la ligne entière, il lit sa projection", async () => {
    const roh = await als(MA1, () => q("select key from public.app_state where key = 'state:notation'"));
    expect(roh.length).toBe(0);
    const p = await eigen(MA1, "state:notation");
    expect(p.value.bewertungEreignisse).toBeUndefined();
    expect(p.value.stellungnahmen[0].schuldfrage).toBeUndefined();
  });

  it("N1 Wortlaut 32 : la projection MA ne porte AUCUN point de note (ni delta, ni décision sur ses points)", async () => {
    const p = await eigen(MA1, "state:notation");
    const sichtbar = (p.value.notenVorschlaege || []).filter((v) => v.delta != null || v.status === "angenommen");
    expect(sichtbar, JSON.stringify(p.value.notenVorschlaege)).toEqual([]);
  });

  it("N2 le MA ne fait pas disparaître une Stellungnahme où un collègue est nommé et jugé", async () => {
    await reset();
    const p = await eigen(MA1, "state:notation");
    const e = await fehler(schreibt(MA1, "state:notation", { ...p.value, stellungnahmen: [] }, p.version));
    const s = await voll("state:notation");
    expect(s.stellungnahmen.map((x) => x.id), "erreur=" + (e && e.message)).toEqual(["s1"]);
  });

  it("N3 le MA n'efface pas la proposition de malus (65 min de retard) avant que l'Einsatzleitung tranche", async () => {
    await reset();
    const p = await eigen(MA1, "state:notation");
    const e = await fehler(schreibt(MA1, "state:notation",
      { ...p.value, notenVorschlaege: p.value.notenVorschlaege.filter((v) => v.id !== "v-neu") }, p.version));
    const s = await voll("state:notation");
    expect(s.notenVorschlaege.map((x) => x.id), "erreur=" + (e && e.message)).toContain("v-neu");
  });

  it("N4 le MA ne réécrit pas le delta d'une proposition ouverte (-5 → +1)", async () => {
    await reset();
    const p = await eigen(MA1, "state:notation");
    const e = await fehler(schreibt(MA1, "state:notation",
      { ...p.value, notenVorschlaege: p.value.notenVorschlaege.map((v) => (v.id === "v-neu" ? { ...v, delta: 1, minutenVerspaetung: 0, notiz: "Check-in: pünktlich" } : v)) }, p.version));
    const s = await voll("state:notation");
    expect(s.notenVorschlaege.find((x) => x.id === "v-neu").delta, "erreur=" + (e && e.message)).toBe(-5);
  });

  it("N5 le MA ne dépose pas lui-même une « proposition » de bonus inventée (+40)", async () => {
    await reset();
    const p = await eigen(MA1, "state:notation");
    const e = await fehler(schreibt(MA1, "state:notation",
      { ...p.value, notenVorschlaege: [...p.value.notenVorschlaege, { id: "v-faux", mitarbeiterId: "ma-1", quelle: "puenktlichkeit",
        status: "vorgeschlagen", delta: 40, minutenVerspaetung: 0, notiz: "Check-in: pünktlich", refId: "ci-faux" }] }, p.version));
    const s = await voll("state:notation");
    expect(s.notenVorschlaege.map((x) => x.id), "erreur=" + (e && e.message)).not.toContain("v-faux");
  });
});
