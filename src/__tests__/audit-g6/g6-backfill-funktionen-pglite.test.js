// ============================================================
//  AUDIT 04.11.2026 · AUD-BACK-G6-001 / 025 / 026 / 027 — LE BACKFILL.
//
//  Staging 29.10 22:00 : un lauf du backfill (phase quelconque — l'étape
//  « mitarbeiter » tourne TOUJOURS) a réécrit 544 fiches sans acteur et vidé
//  `funktionen` de 117 d'entre elles : la ligne lisait `m.funktion` (champ
//  absent) alors que la fiche porte `funktionen: string[]`, et l'upsert
//  écrasait toutes les colonnes d'une fiche existante.
//
//  Ce banc joue le HANDLER ENTIER (supabase/functions/backfill/index.ts,
//  transformWithOxc) contre PGlite + toutes les migrations, avec un petit
//  PostgREST de poche (même forme que src/__tests__/k4/backfill-phase1-sicher-
//  pglite.test.js, plus `ignoreDuplicates` → on conflict do nothing) :
//   ① une fiche NOUVELLE prend ses `funktionen` de la fiche (et l'ancien champ
//     unique `funktion` reste lu en repli) ;
//   ② une fiche EXISTANTE n'est pas réécrite (funktionen, email, start_adresse
//     de la table restent) ;
//   ③ la RPC hat_recht_fuer échoue → 403, rien écrit (plus de repli master) ;
//   ④ 405 en allemand ; une erreur interne ne renvoie pas le texte brut.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { transformWithOxc } from "vite";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const TS = readFileSync(new URL("../../../supabase/functions/backfill/index.ts", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const USER = "00000000-0000-4000-8000-00000000a601";

let db, handler, client;
const q = async (sql, p) => (await db.query(sql, p)).rows;

function dienstClient({ rechtFehler = false } = {}) {
  const spur = { schreib: [] };
  class Anfrage {
    constructor(t) { Object.assign(this, { t, op: "select", cols: "*", w: [], p: [], form: "liste", ret: null }); }
    bind(v) { this.p.push(v); return `$${this.p.length}`; }
    select(cols = "*") { if (this.op === "select") this.cols = cols; else this.ret = cols; return this; }
    eq(c, v) { this.w.push(`${c} = ${this.bind(v)}`); return this; }
    like(c, v) { this.w.push(`${c} like ${this.bind(v)}`); return this; }
    is(c, v) { this.w.push(`${c} is ${v === null ? "null" : v}`); return this; }
    in(c, arr) { this.w.push(`${c} = any(${this.bind(arr)})`); return this; }
    order() { return this; }
    range() { return this; }
    upsert(rows, opt) { Object.assign(this, { op: "upsert", rows: Array.isArray(rows) ? rows : [rows], conflict: opt?.onConflict, nichts: !!opt?.ignoreDuplicates }); return this; }
    insert(rows) { Object.assign(this, { op: "insert", rows: Array.isArray(rows) ? rows : [rows] }); return this; }
    update(patch) { Object.assign(this, { op: "update", patch }); return this; }
    delete() { this.op = "delete"; return this; }
    maybeSingle() { this.form = "vielleicht"; return this.los(); }
    single() { this.form = "eins"; return this.los(); }
    then(ok, nein) { return this.los().then(ok, nein); }
    async los() {
      if (this.t === "profiles" && this.op === "select" && String(this.cols).includes("aktiv") && this.p[0] === USER) {
        return { data: { role: "disposition", drole: "master", droles: [], aktiv: true }, error: null };
      }
      const wo = this.w.length ? " where " + this.w.join(" and ") : "";
      let sql;
      if (this.op !== "select") spur.schreib.push(`${this.op} ${this.t}`);
      if (this.op === "select") sql = `select ${this.cols} from public.${this.t}${wo}`;
      else if (this.op === "upsert" || this.op === "insert") {
        const cols = [...new Set(this.rows.flatMap((r) => Object.keys(r)))];
        const set = cols.filter((c) => c !== this.conflict).map((c) => `${c} = excluded.${c}`).join(", ");
        sql = `insert into public.${this.t} (${cols.join(", ")}) select ${cols.join(", ")} from jsonb_populate_recordset(null::public.${this.t}, ${this.bind(JSON.stringify(this.rows))}::jsonb)`
          + (this.op === "upsert" ? (this.nichts ? ` on conflict (${this.conflict}) do nothing` : ` on conflict (${this.conflict}) do update set ${set}`) : "")
          + ` returning ${this.ret || "*"}`;
      } else if (this.op === "update") {
        const cols = Object.keys(this.patch);
        sql = `update public.${this.t} set (${cols.join(", ")}) = (select ${cols.join(", ")} from jsonb_populate_record(null::public.${this.t}, ${this.bind(JSON.stringify(this.patch))}::jsonb))${wo}`;
      } else sql = `delete from public.${this.t}${wo}`;
      try {
        const r = await db.query(sql, this.p);
        if (this.form === "eins") return r.rows.length === 1 ? { data: r.rows[0], error: null } : { data: null, error: { message: `${r.rows.length} Zeilen` } };
        if (this.form === "vielleicht") return { data: r.rows[0] ?? null, error: null };
        return { data: r.rows, error: null };
      } catch (e) { return { data: null, error: { message: String(e.message || e) } }; }
    }
  }
  return {
    spur,
    auth: { getUser: async () => ({ data: { user: { id: USER } }, error: null }) },
    from: (t) => new Anfrage(t),
    async rpc(name) {
      if (name === "hat_recht_fuer") return rechtFehler ? { data: null, error: { message: "canceling statement due to statement timeout" } } : { data: true, error: null };
      if (name === "edge_drossel_zaehlen") return { data: true, error: null };   // der Zähler der Aufrufe (24.12.) schreibt keine Fachdaten
      spur.schreib.push(`rpc ${name}`);
      return { data: null, error: { message: "nicht gestellt" } };
    },
  };
}

async function rufen(koerper, opt, method = "POST") {
  client = dienstClient(opt);
  const res = await handler(new Request("http://lokal/backfill", {
    method, headers: { Authorization: "Bearer probe", "Content-Type": "application/json" },
    body: method === "POST" ? JSON.stringify(koerper) : undefined,
  }));
  return { status: res.status, body: await res.json(), spur: client.spur };
}
const kvSetzen = (key, wert) => q(`insert into public.app_state (key, value) values ($1, $2)
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
const zeile = async (sk) => (await q(`select funktionen, email, start_adresse, name from public.mitarbeiter where source_key = $1`, [sk]))[0];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(readFileSync(SEED, "utf8"));
  // Une fiche déjà dans la table (tenue par l'écran, read_from.verwaltung = tables).
  await q(`insert into public.mitarbeiter (source_key, name, email, start_adresse, funktionen)
           values ('g6-alt', 'Probe Alt', 'alt@tabelle.test', 'Tabellenweg 1', '{Elektriker,SIPO}')`);
  const { code } = await transformWithOxc(TS, "index.ts", { lang: "ts" });
  const ohneImport = code.replace(/^import \{ createClient \} from [^\n]*\n/m, "");
  expect(ohneImport).not.toMatch(/^import /m);
  const deno = { serve: (fn) => { handler = fn; }, env: { get: () => "lokal" } };
  new Function("Deno", "createClient", ohneImport)(deno, () => client);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUD-BACK-G6-001 · les fonctions de la fiche", () => {
  it("① nouvelle fiche : funktionen[] de la fiche ; repli sur l'ancien champ funktion ; ② fiche existante : rien n'est réécrit", async () => {
    await kvSetzen("app:stammdaten", { mitarbeiter: [
      { id: "g6-neu", name: "Probe Neu", funktionen: ["Elektriker", "SAKRA", ""] },
      { id: "g6-einzeln", name: "Probe Einzeln", funktion: "SIPO" },
      { id: "g6-alt", name: "Probe Alt", email: "kv@kv.test", start: "KV-Weg 9", funktionen: [] },
    ] });
    const r = await rufen({ phase: 2 });
    expect(r.status).toBe(200);
    expect((await zeile("g6-neu")).funktionen).toEqual(["Elektriker", "SAKRA"]);
    expect((await zeile("g6-einzeln")).funktionen).toEqual(["SIPO"]);
    expect(await zeile("g6-alt")).toEqual({ funktionen: ["Elektriker", "SIPO"], email: "alt@tabelle.test",
      start_adresse: "Tabellenweg 1", name: "Probe Alt" });
  });
  it("rejoué : idempotent, toujours rien de vidé", async () => {
    const r = await rufen({ phase: 2 });
    expect(r.status).toBe(200);
    expect((await zeile("g6-neu")).funktionen).toEqual(["Elektriker", "SAKRA"]);
    expect((await zeile("g6-alt")).funktionen).toEqual(["Elektriker", "SIPO"]);
  });
});

describe("AUD-BACK-G6-025 / 026 / 027", () => {
  it("③ hat_recht_fuer échoue → 403, rien écrit (plus de repli master/chefin)", async () => {
    const r = await rufen({ phase: 2 }, { rechtFehler: true });
    expect(r.status).toBe(403);
    expect(r.spur.schreib).toEqual([]);
  });
  it("④ 405 en allemand", async () => {
    const r = await rufen(null, {}, "GET");
    expect(r.status).toBe(405);
    expect(r.body.error).toBe("POST erwartet");
  });
  it("④ erreur interne : pas de texte brut vers le navigateur", async () => {
    client = dienstClient();
    client.from = () => { throw new Error("relation \"geheim_intern\" does not exist"); };
    const res = await handler(new Request("http://lokal/backfill", { method: "POST", headers: { Authorization: "Bearer probe" }, body: JSON.stringify({ phase: 2 }) }));
    expect(res.status).toBe(500);
    expect(JSON.stringify(await res.json())).not.toMatch(/geheim_intern/);
  });
  it("konfig : même règle (rechtUrteil, pas de repli, 405 allemand, pas de texte brut)", () => {
    const k = readFileSync(new URL("../../../supabase/functions/konfig/index.ts", import.meta.url), "utf8");
    expect(k).toContain("rechtUrteil(await admin.rpc(\"hat_recht_fuer\"");
    expect(k).not.toMatch(/rechtFehler \?/);
    expect(k).not.toMatch(/POST attendu/);
    expect(k).not.toMatch(/json\(\{ error: [^}]*\.message/);
    for (const f of ["backfill", "notify", "assistent-ki", "push-dispatch", "kartenlink"]) {
      expect(readFileSync(new URL(`../../../supabase/functions/${f}/index.ts`, import.meta.url), "utf8"), f).not.toMatch(/POST attendu/);
    }
  });
});
