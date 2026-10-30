// ============================================================
//  29.10.2026 · K4-BACKFILL-SICHER (Koordinator #43 6509565934 Punkt 1,
//  Entscheid des Inhabers 6509611437, Analyse 6509595412).
//
//  Staging : `backfill` v12, Phase 1, unter read_from.planung = "tables" —
//  1624 Schichten gelöscht (Kaskade 1966 schicht_zeilen), 343 mit dem älteren
//  KV-Stand überschrieben, Zuweisungen ersetzt. Ein Aufruf OHNE Körper genügte
//  (Standard "alle").
//
//  Diese Bank spielt den GANZEN Handler aus supabase/functions/backfill/
//  index.ts (von den Typen befreit, transformWithOxc) gegen eine PGlite-Basis
//  mit ALLEN Migrationen. Der Service-Client ist ein kleiner PostgREST-Ersatz,
//  der jede Anfrage als SQL auf dieser Basis ausführt und jede Schreibung
//  mitschreibt ; RPCs laufen echt (backfill_woche_ersetzen,
//  backfill_zuweisungen_ersetzen). Nur Anmeldung und Recht sind gestellt.
//   ① planung = tables : Phase 1 verweigert, schichten / schicht_zeilen /
//     zuweisungen unverändert, auch die Tabellen-Schicht ohne KV-Gegenstück ;
//     ebenso "alle" ;
//   ② dual, Schlüssel fehlt, keine Zeile, unlesbar, kein Objekt : verweigert ;
//   ③ leerer Körper, {}, phase null / unbekannt : 400, nichts geschrieben ;
//   ④ kv + trocken : Zählung neu / geändert / fehlend stimmt, nichts geschrieben ;
//   ⑤ kv ohne loeschen : die fehlende Schicht bleibt (mit Kaskaden), gezählt ;
//     die überschriebene steht vorher in der Sicherung ;
//   ⑥ kv + loeschen : gelöscht, und die Sicherung enthält die Zeilen von
//     vorher (schichten, schicht_zeilen, zuweisungen, leistungsnachweise) ;
//   ⑦ die RPC mit zwei Argumenten (Aufruf der deployten v12) löscht nicht mehr.
//  Kein Deploy, kein Projekt. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { transformWithOxc } from "vite";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const TS = readFileSync(new URL("../../../supabase/functions/backfill/index.ts", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const USER = "00000000-0000-4000-8000-00000000b001";
const T = "kw45sicher";

let db;
let handler;
let client;   // le client que createClient() rend au prochain appel
const q = async (sql, p) => (await db.query(sql, p)).rows;

// ---------------------------------------------------------------------------
//  Un PostgREST de poche : juste les formes que index.ts emploie.
// ---------------------------------------------------------------------------
function dienstClient({ configFehler = null } = {}) {
  const spur = { schreib: [], rpc: [] };
  const sqlTyp = (k, v) => (v !== null && typeof v === "object" ? "::jsonb" : typeof v === "boolean" ? "::boolean" : k === "p_lauf" ? "::uuid" : "::text");
  const sqlWert = (v) => (v !== null && typeof v === "object" ? JSON.stringify(v) : v);
  class Anfrage {
    constructor(t) { Object.assign(this, { t, op: "select", cols: "*", w: [], p: [], ord: null, rng: null, kopf: false, zaehlen: false, ret: null, form: "liste" }); }
    bind(v) { this.p.push(v); return `$${this.p.length}`; }
    select(cols = "*", opt) { if (this.op === "select") { this.cols = cols; if (opt?.count) this.zaehlen = true; if (opt?.head) this.kopf = true; } else this.ret = cols; return this; }
    eq(c, v) { this.w.push(`${c} = ${this.bind(v)}`); return this; }
    like(c, v) { this.w.push(`${c} like ${this.bind(v)}`); return this; }
    is(c, v) { this.w.push(`${c} is ${v === null ? "null" : v}`); return this; }
    not(c, op, v) { this.w.push(`not (${c} ${op} ${v === null ? "null" : this.bind(v)})`); return this; }
    in(c, arr) { this.w.push(`${c} = any(${this.bind(arr)})`); return this; }
    order(c) { this.ord = c; return this; }
    range(a, b) { this.rng = [a, b]; return this; }
    upsert(rows, opt) { Object.assign(this, { op: "upsert", rows: Array.isArray(rows) ? rows : [rows], conflict: opt?.onConflict }); return this; }
    insert(rows) { Object.assign(this, { op: "insert", rows: Array.isArray(rows) ? rows : [rows] }); return this; }
    update(patch) { Object.assign(this, { op: "update", patch }); return this; }
    delete(opt) { Object.assign(this, { op: "delete", zaehlen: !!opt?.count }); return this; }
    maybeSingle() { this.form = "vielleicht"; return this.los(); }
    single() { this.form = "eins"; return this.los(); }
    then(ok, nein) { return this.los().then(ok, nein); }
    async los() {
      if (this.t === "app_config" && configFehler) return { data: null, error: { message: configFehler } };
      if (this.t === "profiles" && this.op === "select" && String(this.cols).includes("aktiv") && this.p[0] === USER) {
        return { data: { role: "disposition", drole: "master", droles: [], aktiv: true }, error: null };
      }
      const wo = this.w.length ? " where " + this.w.join(" and ") : "";
      let sql;
      if (this.op !== "select") spur.schreib.push(`${this.op} ${this.t}`);
      if (this.op === "select") {
        sql = this.kopf ? `select count(*)::int n from public.${this.t}${wo}`
          : `select ${this.cols} from public.${this.t}${wo}${this.ord ? ` order by ${this.ord}` : ""}`
            + (this.rng ? ` limit ${this.rng[1] - this.rng[0] + 1} offset ${this.rng[0]}` : "");
      } else if (this.op === "upsert" || this.op === "insert") {
        const cols = [...new Set(this.rows.flatMap((r) => Object.keys(r)))];
        const set = cols.filter((c) => c !== this.conflict).map((c) => `${c} = excluded.${c}`).join(", ");
        sql = `insert into public.${this.t} (${cols.join(", ")}) select ${cols.join(", ")} from jsonb_populate_recordset(null::public.${this.t}, ${this.bind(JSON.stringify(this.rows))}::jsonb)`
          + (this.op === "upsert" ? ` on conflict (${this.conflict}) do update set ${set}` : "") + ` returning ${this.ret || "*"}`;
      } else if (this.op === "update") {
        const cols = Object.keys(this.patch);
        const quelle = this.bind(JSON.stringify(this.patch));
        sql = `update public.${this.t} set (${cols.join(", ")}) = (select ${cols.join(", ")} from jsonb_populate_record(null::public.${this.t}, ${quelle}::jsonb))${wo}`;
      } else {
        sql = `delete from public.${this.t}${wo}`;
      }
      try {
        const r = await db.query(sql, this.p);
        if (this.kopf) return { data: null, count: r.rows[0].n, error: null };
        const count = this.zaehlen ? (r.affectedRows ?? r.rows.length) : undefined;
        if (this.form === "eins") return r.rows.length === 1 ? { data: r.rows[0], error: null } : { data: null, error: { message: `${r.rows.length} Zeilen` } };
        if (this.form === "vielleicht") return { data: r.rows[0] ?? null, error: null };
        return { data: r.rows, count, error: null };
      } catch (e) { return { data: null, error: { message: String(e.message || e) } }; }
    }
  }
  return {
    spur,
    auth: { getUser: async () => ({ data: { user: { id: USER } }, error: null }) },
    from: (t) => new Anfrage(t),
    async rpc(name, args = {}) {
      spur.rpc.push(name);
      if (name === "hat_recht_fuer") return { data: true, error: null };   // gestellt : das Recht ist nicht Gegenstand dieser Bank
      spur.schreib.push(`rpc ${name}`);
      const k = Object.keys(args);
      try {
        const r = await db.query(`select public.${name}(${k.map((n, i) => `${n} => $${i + 1}${sqlTyp(n, args[n])}`).join(", ")}) as r`, k.map((n) => sqlWert(args[n])));
        return { data: r.rows[0].r, error: null };
      } catch (e) { return { data: null, error: { message: String(e.message || e) } }; }
    },
  };
}

async function rufen(koerper, opt) {
  client = dienstClient(opt);
  const req = new Request("http://lokal/backfill", {
    method: "POST", headers: { Authorization: "Bearer probe", "Content-Type": "application/json" },
    body: koerper === undefined ? undefined : typeof koerper === "string" ? koerper : JSON.stringify(koerper),
  });
  const res = await handler(req);
  return { status: res.status, body: await res.json(), spur: client.spur };
}

// ---------------------------------------------------------------------------
//  Le décor : un MA, une semaine KV (lundi 07:00–15:00 et mardi), et la table
//  qui porte lundi à 06:00 (la Tabelle a changé l'horaire) et MERCREDI, que le
//  KV n'a jamais eu (planifié dans les tables), avec ses kaskades.
// ---------------------------------------------------------------------------
const kvSetzen = (key, wert) => q(`insert into public.app_state (key, value) values ($1, $2)
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
const readFrom = (wert) => (wert === undefined
  ? q("delete from public.app_config where key = 'read_from'")
  : q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
       on conflict (key) do update set value = excluded.value`, [JSON.stringify(wert)]));

let MA, BST, S_MO, S_MI;
const Z = {};   // schicht → zuweisung (pour les petits-enfants : checkins, psa_quittungen)
async function aufbauen() {
  await q(`delete from public.schichten where source_key like 'plan:${T}:%'`);
  const neu = async (key, datum, von) => (await q(`insert into public.schichten (source_key, baustelle_id, datum, von, bis, status)
     values ($1, $2, $3::date, $4::time, time '15:00', 'geplant') returning id`, [key, BST, datum, von]))[0].id;
  S_MO = await neu(`plan:${T}:b0:t0`, "2026-11-02", "06:00");
  S_MI = await neu(`plan:${T}:b0:t2`, "2026-11-04", "08:00");
  for (const s of [S_MO, S_MI]) {
    Z[s] = (await q(`insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, 'SIPO') returning id`, [s, MA]))[0].id;
    // Enkel : ils ne tiennent à la Schicht que par la Zuweisung (cascade sur
    // cascade) — sans eux, la descente récursive de la photo n'est pas jugée.
    await q(`insert into public.checkins (zuweisung_id) values ($1)`, [Z[s]]);
    await q(`insert into public.psa_quittungen (zuweisung_id, mitarbeiter_id, bestaetigt_name) values ($1, $2, 'Probe Anna')`, [Z[s], MA]);
    await q(`insert into public.schicht_zeilen (schicht_id, zeilen_index, funktion, gemeldet_name) values ($1, 0, 'SIPO', 'Probe Anna')`, [s]);
  }
  await q(`insert into public.leistungsnachweise (schicht_id, baustelle_id, status) values ($1, $2, 'angefordert')`, [S_MI, BST]);
}

/** Tout ce que la phase 1 peut toucher, ligne par ligne, sans horodatage. */
const stand = async () => ({
  schichten: await q(`select id, source_key, baustelle_id, datum::text, von::text, bis::text, typ, status::text, kritisch, notiz, version
                        from public.schichten order by source_key`),
  schicht_zeilen: await q(`select id, schicht_id, zeilen_index, funktion, gemeldet_name, zuweisung_id from public.schicht_zeilen order by id`),
  zuweisungen: await q(`select id, schicht_id, mitarbeiter_id, funktion, status::text from public.zuweisungen order by id`),
  leistungsnachweise: await q(`select id, schicht_id from public.leistungsnachweise order by id`),
  checkins: await q(`select id, zuweisung_id from public.checkins order by id`),
  psa_quittungen: await q(`select id, zuweisung_id from public.psa_quittungen order by id`),
  mitarbeiter: await q(`select id, source_key, name from public.mitarbeiter order by id`),
  baustellen: await q(`select id, source_key, name from public.baustellen order by id`),
  profiles: await q(`select id, mitarbeiter_uuid from public.profiles order by id`),
  // Sur la base sans la migration la table manque : le banc doit alors rougir
  // sur ce que la phase 1 FAIT (suppression, réécriture), pas sur son absence.
  sicherungen: (await q("select to_regclass('public.backfill_sicherungen') is not null da"))[0].da
    ? await q(`select count(*)::int n from public.backfill_sicherungen`) : null,
});

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(readFileSync(SEED, "utf8"));
  MA = (await q(`insert into public.mitarbeiter (source_key, name, funktionen) values ('ma-probe', 'Probe Anna', '{SIPO}') returning id`))[0].id;
  BST = (await q(`insert into public.baustellen (source_key, name) values ('bst:probe-gleis', 'Probe Gleis') returning id`))[0].id;
  await kvSetzen("app:stammdaten", { mitarbeiter: [{ id: "ma-probe", name: "Probe Anna", funktion: "SIPO" }] });
  await kvSetzen("plan:index", [T]);
  const tag = (uhrzeit) => ({ uhrzeit, kunde: "Probe Kunde", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
  const leer = { uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" };
  const pd = { funktion: "SIPO", gemeldet: "Probe Anna", abgerechnet: "", auto: "" };
  const pl = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
  await kvSetzen("plan:week:" + T, { tag: T, monday: "2026-11-02", blocks: [{
    addr: "", rechnr: "", titles: ["Probe Gleis", "Probe Gleis", "", "", "", "", ""],
    days: [tag("07:00-15:00"), tag("07:00-15:00"), leer, leer, leer, leer, leer],
    pers: [{ perDay: [pd, pd, pl, pl, pl, pl, pl] }], mat: [] }] });
  await kvSetzen("state:conf2", {});

  // Le handler entier : Deno et createClient sont les seuls points de contact.
  const { code } = await transformWithOxc(TS, "index.ts", { lang: "ts" });
  const ohneImport = code.replace(/^import \{ createClient \} from [^\n]*\n/m, "");
  expect(ohneImport).not.toMatch(/^import /m);
  const deno = { serve: (fn) => { handler = fn; }, env: { get: () => "lokal" } };
  new Function("Deno", "createClient", ohneImport)(deno, () => client);
  expect(typeof handler).toBe("function");
}, 300000);
afterAll(async () => { if (db) await db.close(); });
beforeEach(async () => { await readFrom({ planung: "tables" }); await aufbauen(); });

describe("① read_from.planung = tables : Phase 1 verweigert, die Tabellen bleiben", () => {
  for (const phase of [1, "1", "alle"]) {
    it(`phase ${JSON.stringify(phase)} → 409, schichten / schicht_zeilen / zuweisungen unverändert, auch die Tabellen-Schicht ohne KV`, async () => {
      const vorher = await stand();
      const r = await rufen({ phase });
      // Le dégât d'abord (c'est lui qui rougit sur la base) : la Schicht que
      // seul la table porte, puis l'horaire que la table a changé.
      const nachher = await stand();
      expect(nachher.schichten.find((s) => s.id === S_MI), "Mittwoch, nur in der Tabelle, muss bleiben").toBeTruthy();
      expect(nachher.schichten.find((s) => s.id === S_MO).von, "Montag: der Tabellen-Wert darf nicht überschrieben werden").toBe("06:00:00");
      expect(nachher).toEqual(vorher);
      expect(r.status).toBe(409);
      expect(r.body.error).toMatch(/Phase 1 verweigert.*"tables"/);
      expect(r.spur.schreib, "kein einziges Schreiben").toEqual([]);
    });
  }
});

describe("② dual, fehlend, unlesbar : ebenfalls verweigert", () => {
  const faelle = [
    ["dual", () => readFrom({ planung: "dual" }), {}],
    ["Schlüssel planung fehlt (Team-Standard tables)", () => readFrom({ notifications: "kv" }), {}],
    ["keine Zeile read_from", () => readFrom(undefined), {}],
    ["read_from ist kein Objekt", () => readFrom("kv"), {}],
    ["unbekannter Wert", () => readFrom({ planung: "KV" }), {}],
    ["app_config unlesbar", () => readFrom({ planung: "kv" }), { configFehler: "permission denied for table app_config" }],
  ];
  for (const [name, setzen, opt] of faelle) {
    it(name, async () => {
      await setzen();
      const vorher = await stand();
      const r = await rufen({ phase: 1 }, opt);
      expect(r.status).toBe(409);
      expect(r.body.error).toMatch(/Phase 1 verweigert/);
      expect(r.spur.schreib).toEqual([]);
      expect(await stand()).toEqual(vorher);
    });
  }
});

describe("③ kein Standard : ohne ausdrückliche Phase 400, nichts geschrieben", () => {
  for (const [name, koerper] of [["leerer Körper", undefined], ["kaputtes JSON", "{"], ["{}", {}], ["phase null", { phase: null }],
    ["phase unbekannt", { phase: "x" }], ["phase 7", { phase: 7 }],
    ["phase als Array [\"1\"]", { phase: ["1"] }], ["phase als Array [\"alle\"]", { phase: ["alle"] }], ["phase als Array [1]", { phase: [1] }],
    ["phase als Objekt", { phase: { toString: "1" } }], ["phase true", { phase: true }], ["trocken ohne phase", { trocken: true }], ["trocken mit phase 2", { phase: 2, trocken: true }]]) {
    it(name, async () => {
      await readFrom({ planung: "kv" });   // même sous kv : sans phase, rien
      const vorher = await stand();
      const r = await rufen(koerper);
      expect(r.status).toBe(400);
      expect(r.body.error).toMatch(/phase|trocken/);
      expect(r.spur.schreib).toEqual([]);
      expect(await stand()).toEqual(vorher);
    });
  }
});

describe("④ kv + trocken : die Zählung stimmt, nichts geschrieben", () => {
  it("Woche : 1 neu (Dienstag), 1 geändert (Montag 06:00 → 07:00), 1 fehlend (Mittwoch)", async () => {
    await readFrom({ planung: "kv" });
    const vorher = await stand();
    const r = await rufen({ phase: 1, trocken: true });
    expect(r.status).toBe(200);
    expect(r.spur.schreib, "kein Schreiben, weder mitarbeiter noch baustellen noch RPC").toEqual([]);
    expect(r.body.stats.wocheDetail[T]).toMatchObject({ neu: 1, geaendert: 1, unveraendert: 0, fehlend: 1, altFormat: 0, wuerdeLoeschen: 1 });
    expect(r.body.stats).toMatchObject({ trocken: true, neu: 1, geaendert: 1, fehlend: 1, geloescht: 1, schichten: 0 });
    expect(await stand()).toEqual(vorher);
  });
});

describe("⑤ kv ohne loeschen : fehlende Schichten bleiben, nur gezählt", () => {
  it("Mittwoch bleibt mit Kaskaden ; der Montag mit Inhalt wird nicht mehr überschrieben (QCM D12)", async () => {
    await readFrom({ planung: "kv" });
    const vorher = await stand();
    const r = await rufen({ phase: 1 });
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    expect(r.body.stats.fehler).toBeUndefined();
    expect(r.body.stats).toMatchObject({ fehlend: 1, geloescht: 0, schichten: 2 });
    expect(r.body.stats.hinweis).toMatch(/NICHT gelöscht/);
    const nachher = await stand();
    const mi = (x) => x.filter((z) => z.schicht_id === S_MI);
    expect(nachher.schichten.find((s) => s.id === S_MI)).toEqual(vorher.schichten.find((s) => s.id === S_MI));
    expect(mi(nachher.schicht_zeilen)).toEqual(mi(vorher.schicht_zeilen));
    expect(mi(nachher.zuweisungen)).toEqual(mi(vorher.zuweisungen));
    expect(mi(nachher.leistungsnachweise)).toEqual(mi(vorher.leistungsnachweise));
    // 30.10.2026 · QCM D12 (Entscheid des Inhabers, QCM-2026-10-30.md) :
    // « Recopie vers les nouvelles tables sans écraser → a) Seulement les
    // lignes vides ». Der Montag TRÄGT etwas (seine Zeit, seine Zuweisung,
    // seine Enkel), also fasst der Backfill ihn nicht mehr an — und darum
    // steht hier auch kein Foto « ueberschreiben » mehr. Nichts ist
    // weggefallen: die Wache auf DAS FOTO VOR DEM ÜBERSCHREIBEN steht
    // unverändert im Fall ⑤b darunter, der das Überschreiben ausdrücklich
    // verlangt (`p_nur_leere => false`) — der einzige Weg, auf dem es jetzt
    // noch passiert. Der Aufruf der deployten v12 hat vier Argumente und
    // landet auf dem sicheren Standard.
    expect(nachher.schichten.find((s) => s.id === S_MO).von, "Montag: der Tabellen-Wert bleibt (QCM D12)").toBe("06:00:00");
    expect(nachher.schichten.find((s) => s.id === S_MO)).toEqual(vorher.schichten.find((s) => s.id === S_MO));
    const lauf = r.body.stats.sicherungLauf;
    const mo = await q(`select zeile from public.backfill_sicherungen where lauf_id = $1 and tabelle = 'schichten' and grund = 'ueberschreiben'`, [lauf]);
    expect(mo, "nichts überschrieben, also nichts zu fotografieren").toEqual([]);
    // Und die Zuweisung des Montags wird nicht ersetzt: ihre Enkel bleiben.
    // (Der Dienstag ist neu und bringt seine eigene Zuweisung mit — gezählt
    // wird darum je Schicht, nicht die ganze Tabelle.)
    const moZ = (x) => x.filter((z) => z.schicht_id === S_MO);
    expect(moZ(nachher.zuweisungen)).toEqual(moZ(vorher.zuweisungen));
    expect(nachher.checkins.find((c) => c.zuweisung_id === Z[S_MO]), "Montag nicht angefasst: der Checkin bleibt").toBeTruthy();
    expect(nachher.checkins.find((c) => c.zuweisung_id === Z[S_MI]), "Mittwoch: Checkin bleibt").toBeTruthy();
    const geloeschtGesichert = await q(`select count(*)::int n from public.backfill_sicherungen where lauf_id = $1 and grund = 'loeschen'`, [lauf]);
    expect(geloeschtGesichert[0].n).toBe(0);
  });
});

describe("⑤b das Foto VOR dem Überschreiben, wenn das Überschreiben ausdrücklich verlangt wird (QCM D12)", () => {
  it("p_nur_leere => false : Montag überschrieben, sein Vorher und seine Enkel stehen in der Sicherung", async () => {
    const vorher = await stand();
    const lauf = "11111111-1111-4111-8111-111111111111";
    const koerper = [{ source_key: `plan:${T}:b0:t0`, baustelle_id: BST, datum: "2026-11-02",
      von: "07:00", bis: "15:00", typ: null, status: "geplant", kritisch: false, notiz: null,
      zuweisungen: [{ mitarbeiter_id: MA, funktion: "SIPO" }] }];
    const r = (await q(`select public.backfill_woche_ersetzen($1, $2::jsonb, false, $3::uuid, false, false) r`,
      [T, JSON.stringify(koerper), lauf]))[0].r;
    expect(r).toMatchObject({ nur_leere: false, probe: false, uebersprungen: 0, schichten: 1 });
    const nachher = await stand();
    expect(nachher.schichten.find((s) => s.id === S_MO).von).toBe("07:00:00");
    const mo = await q(`select zeile from public.backfill_sicherungen where lauf_id = $1 and tabelle = 'schichten' and grund = 'ueberschreiben'`, [lauf]);
    expect(mo.map((x) => x.zeile.id)).toEqual([S_MO]);
    expect(mo[0].zeile.von).toBe("06:00:00");
    // La Zuweisung du lundi est remplacée : ses Enkel partent avec elle (cascade)
    // et doivent être dans la photo « ueberschreiben ».
    const enkel = async (tabelle) => (await q(`select zeile from public.backfill_sicherungen
       where lauf_id = $1 and grund = 'ueberschreiben' and tabelle = $2`, [lauf, tabelle])).map((x) => x.zeile);
    expect((await enkel("zuweisungen")).map((z) => z.id)).toEqual([Z[S_MO]]);
    expect((await enkel("checkins")).map((z) => z.zuweisung_id), "Enkel checkins (Rekursion)").toEqual([Z[S_MO]]);
    expect((await enkel("psa_quittungen")).map((z) => z.zuweisung_id), "Enkel psa_quittungen (Rekursion)").toEqual([Z[S_MO]]);
    expect(nachher.checkins.find((c) => c.zuweisung_id === Z[S_MO]), "der Checkin ging mit der ersetzten Zuweisung").toBeUndefined();
    expect(nachher.checkins.find((c) => c.zuweisung_id === Z[S_MI]), "Mittwoch: Checkin bleibt").toBeTruthy();
    expect(vorher.schichten.find((s) => s.id === S_MO).von).toBe("06:00:00");
  });
});

describe("⑥ kv + loeschen : erst die Sicherung, dann die Löschung", () => {
  it("Mittwoch gelöscht ; die Sicherung enthält schichten, schicht_zeilen, zuweisungen, leistungsnachweise von vorher", async () => {
    await readFrom({ planung: "kv" });
    const vorher = await stand();
    const r = await rufen({ phase: 1, loeschen: true });
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    expect(r.body.stats).toMatchObject({ geloescht: 1, loeschen: true });
    const nachher = await stand();
    expect(nachher.schichten.find((s) => s.id === S_MI)).toBeUndefined();
    const lauf = r.body.stats.sicherungLauf;
    const ges = async (tabelle) => (await q(`select zeile from public.backfill_sicherungen
       where lauf_id = $1 and grund = 'loeschen' and tabelle = $2`, [lauf, tabelle])).map((x) => x.zeile);
    const s = await ges("schichten");
    expect(s.map((z) => z.id)).toEqual([S_MI]);
    expect(s[0]).toMatchObject({ source_key: `plan:${T}:b0:t2`, von: "08:00:00", baustelle_id: BST, version: vorher.schichten.find((x) => x.id === S_MI).version });
    const mi = (x) => x.filter((z) => z.schicht_id === S_MI).map((z) => z.id).sort();
    expect((await ges("schicht_zeilen")).map((z) => z.id).sort()).toEqual(mi(vorher.schicht_zeilen));
    expect((await ges("zuweisungen")).map((z) => z.id).sort()).toEqual(mi(vorher.zuweisungen));
    expect((await ges("leistungsnachweise")).map((z) => z.id).sort()).toEqual(mi(vorher.leistungsnachweise));
    expect(mi(vorher.leistungsnachweise).length).toBe(1);
    const enkel = (x) => x.filter((z) => z.zuweisung_id === Z[S_MI]).map((z) => z.id).sort();
    expect(enkel(vorher.checkins).length).toBe(1);
    expect((await ges("checkins")).map((z) => z.id).sort(), "Enkel checkins (Rekursion)").toEqual(enkel(vorher.checkins));
    expect((await ges("psa_quittungen")).map((z) => z.id).sort(), "Enkel psa_quittungen (Rekursion)").toEqual(enkel(vorher.psa_quittungen));
    expect(nachher.checkins.find((c) => c.zuweisung_id === Z[S_MI])).toBeUndefined();
  });
});

describe("⑦ die Migration allein : der Aufruf der deployten v12 (zwei Argumente) löscht nicht mehr", () => {
  it("backfill_woche_ersetzen(tag, []) : fehlend 2, entfernt 0, alles bleibt", async () => {
    const vorher = await stand();
    const r = (await q(`select public.backfill_woche_ersetzen(p_tag => $1, p_schichten => '[]'::jsonb) r`, [T]))[0].r;
    expect(r).toMatchObject({ fehlend: 2, entfernt: 0, loeschen: false });
    const nachher = await stand();
    expect(nachher.schichten).toEqual(vorher.schichten);
    expect(nachher.schicht_zeilen).toEqual(vorher.schicht_zeilen);
    expect(nachher.zuweisungen).toEqual(vorher.zuweisungen);
  });
  it("Rechte : nur service_role führt die neuen Funktionen aus", async () => {
    // QCM D12 (30.10.2026) : die Signatur trägt jetzt p_nur_leere und p_probe.
    // Die alte vierstellige fällt mit der Migration, damit der Aufruf mit vier
    // Argumenten nicht zweideutig wird — die Rechte sind unverändert.
    for (const f of ["public.backfill_woche_ersetzen(text, jsonb, boolean, uuid, boolean, boolean)",
      "public.backfill_schicht_leer(uuid)",
      "public.backfill_sicherung_ablegen(uuid, text, text, text, uuid[], integer)"]) {
      const [x] = await q(`select has_function_privilege('service_role', $1, 'EXECUTE') s, has_function_privilege('authenticated', $1, 'EXECUTE') a,
                                  has_function_privilege('anon', $1, 'EXECUTE') n`, [f]);
      expect(x, f).toEqual({ s: true, a: false, n: false });
    }
    const [t] = await q(`select has_table_privilege('authenticated', 'public.backfill_sicherungen', 'SELECT') a,
                                has_table_privilege('anon', 'public.backfill_sicherungen', 'SELECT') n`);
    expect(t).toEqual({ a: false, n: false });
  });
});
