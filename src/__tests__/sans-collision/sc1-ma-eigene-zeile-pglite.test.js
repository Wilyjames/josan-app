// ============================================================
//  SANS COLLISION 1 (10.11.2026) — LE MITARBEITER NE TOMBE PLUS QUAND UN
//  AUTRE A ÉCRIT UNE AUTRE LIGNE. Migration 20261110120000
//  (app_state_eigen_schreiben_zeile, interrupteur read_from["eigen_zeile"]).
//
//  Base de bout en bout (toutes les migrations). Bert et Carl : deux
//  Mitarbeiter simples sur deux chantiers ; Anna : Sakra du Block de Bert
//  (elle voit la ligne de Bert) ; une Dispo (einsatzleiter).
//   (a) deux Mitarbeiter écrivent leur ligne à partir de la MÊME version :
//       les deux passent, les deux lignes sont là ;
//   (b) la Dispo écrit la ligne d'un autre entre la lecture et l'écriture du
//       Mitarbeiter : il passe, l'écriture de la Dispo est toujours là ;
//   (c) SA part a changé entre-temps (deux téléphones ; la Dispo sur sa
//       ligne ; le Sakra dont la part contient la ligne de Bert) : refus
//       nommé, rien d'écrasé ;
//   (d) interrupteur AUS : la porte neuve = l'ancienne, sur un jeu varié ;
//   (e) droits : la ligne d'un collègue glissée dans « sa part », session non
//       Mitarbeiter, sans session, clé hors liste : refus comme avant ;
//   (f) forme invalide : comme avant ; le miroir par lignes reste cohérent ;
//   (g) l'interrupteur par clé.
//  SC1_ROT=1 : la même base SANS la migration (le banc doit être rouge).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { baseAufbauen, setzen, lesen, schreiben, U } from "../w4/_ma-schreiben.js";

export const SC1 = "20261110120000_ma_eigen_schreiben_nur_eigene_zeile.sql";
const ROT = process.env.SC1_ROT === "1";
const KONTO = { ...U, carl: "00000000-0000-4000-8000-0000000a4a04" };

const z = (fn, name, id) => [fn, name, "", "", id];
const leer = () => ["", "", "", "", ""];
const heute = new Date();
const WOCHE = { tag: "KW45", monday: new Date(Date.UTC(heute.getUTCFullYear(), heute.getUTCMonth(), heute.getUTCDate() + 8 - (heute.getUTCDay() || 7))).toISOString(), blocks: [
  { a: "Baustelle A", rn: "", t: ["", "A", "", "", "", "", ""], d: [], m: [],
    p: [[leer(), z("SAKRA", "Anna Arndt", "anna-a"), leer(), leer(), leer(), leer(), leer()],
        [leer(), z("100", "Bert Brandt", "bert-b"), leer(), leer(), leer(), leer(), leer()]] },
  { a: "Baustelle B", rn: "", t: ["", "B", "", "", "", "", ""], d: [], m: [],
    p: [[leer(), z("100", "Carl Cohn", "carl-c"), leer(), leer(), leer(), leer(), leer()]] }] };

// Les neuf clés du lot 1 : la valeur de départ, et pour chaque compte « sa » modification.
const A = "KW45_0_1_0", B = "KW45_0_1_1", C = "KW45_1_1_0";
const jeName = (a, b, c) => ({ "KW45_anna arndt": a, "KW45_bert brandt": b, "KW45_carl cohn": c });
const LOT1 = {
  "state:ist": { start: { [A]: { von: "07:00", bis: "15:00", st: "offen" }, [B]: { von: "07:00", bis: "16:00", st: "offen" }, [C]: { von: "06:00", bis: "18:00", st: "offen" } },
    bert: (v, n = 1) => ({ ...v, [B]: { ...v[B], von: "07:3" + n } }), carl: (v, n = 1) => ({ ...v, [C]: { ...v[C], bis: "17:0" + n } }),
    fremd: (v) => ({ ...v, [C]: { von: "00:00", bis: "23:59", st: "offen" } }), meins: (v) => v[B], seins: (v) => v[C] },
  "state:conf2": { start: jeName({ ts: 1, schichten: { "b0:t1:p0": { st: "ok" } } }, { ts: 1, schichten: { "b0:t1:p1": { st: "ok" } } }, { ts: 1, schichten: { "b1:t1:p0": { st: "ok" } } }),
    bert: (v, n = 1) => ({ ...v, "KW45_bert brandt": { ts: 1 + n, schichten: { "b0:t1:p1": { st: "bestaetigt" } } } }),
    carl: (v, n = 1) => ({ ...v, "KW45_carl cohn": { ts: 1 + n, schichten: { "b1:t1:p0": { st: "bestaetigt" } } } }),
    fremd: (v) => ({ ...v, "KW45_carl cohn": { ts: 9, schichten: {} } }), meins: (v) => v["KW45_bert brandt"], seins: (v) => v["KW45_carl cohn"] },
  "state:conf": { start: jeName("2026-11-01T10:00:00Z", "2026-11-01T10:00:00Z", "2026-11-01T10:00:00Z"),
    bert: (v, n = 1) => ({ ...v, "KW45_bert brandt": `2026-11-06T08:0${n}:00Z` }), carl: (v, n = 1) => ({ ...v, "KW45_carl cohn": `2026-11-06T09:0${n}:00Z` }),
    fremd: (v) => ({ ...v, "KW45_carl cohn": "2026-11-09T09:09:09Z" }), meins: (v) => v["KW45_bert brandt"], seins: (v) => v["KW45_carl cohn"] },
  "state:verf": { start: { "anna-a": { "2026-11-03": "ja" }, "bert-b": { "2026-11-03": "ja" }, "carl-c": { "2026-11-03": "nein" } },
    bert: (v, n = 1) => ({ ...v, "bert-b": { ...v["bert-b"], ["2026-11-1" + n]: "nein" } }), carl: (v, n = 1) => ({ ...v, "carl-c": { ...v["carl-c"], ["2026-11-1" + n]: "ja" } }),
    fremd: (v) => ({ ...v, "carl-c": { "2026-11-03": "ja" } }), meins: (v) => v["bert-b"], seins: (v) => v["carl-c"] },
  "state:anwesen": { start: { [A]: { st: "da" }, [B]: { st: "da", wer: "Bert Brandt" }, [C]: { st: "da", wer: "Carl Cohn" } },
    bert: (v, n = 1) => ({ ...v, [B]: { ...v[B], st: "spaet", grund: "Stau " + n } }), carl: (v, n = 1) => ({ ...v, [C]: { ...v[C], st: "spaet", grund: "Bahn " + n } }),
    fremd: (v) => ({ ...v, [C]: { st: "krank", wer: "Carl Cohn" } }), meins: (v) => v[B], seins: (v) => v[C] },
  "state:psaq": { start: { [A]: { ok: true, wer: "Anna Arndt" }, [B]: { ok: true, wer: "Bert Brandt" }, [C]: { ok: true, wer: "Carl Cohn" } },
    bert: (v, n = 1) => ({ ...v, [B]: { ok: false, wer: "Bert Brandt", n } }), carl: (v, n = 1) => ({ ...v, [C]: { ok: false, wer: "Carl Cohn", n } }),
    fremd: (v) => ({ ...v, [C]: { ok: false, wer: "Carl Cohn", x: 1 } }), meins: (v) => v[B], seins: (v) => v[C] },
  "state:wa": { start: jeName("2026-11-01T09:00:00Z", "2026-11-01T09:00:00Z", "2026-11-01T09:00:00Z"),
    bert: (v, n = 1) => ({ ...v, "KW45_bert brandt": `2026-11-06T07:0${n}:00Z` }), carl: (v, n = 1) => ({ ...v, "KW45_carl cohn": `2026-11-06T06:0${n}:00Z` }),
    fremd: (v) => ({ ...v, "KW45_carl cohn": "2026-11-09T09:09:09Z" }), meins: (v) => v["KW45_bert brandt"], seins: (v) => v["KW45_carl cohn"] },
  "state:durchfuehrung": { start: jeName({ ts: 1, schichten: { "b0:t1:p0": { st: "offen" } } }, { ts: 1, schichten: { "b0:t1:p1": { st: "offen" } } }, { ts: 1, schichten: { "b1:t1:p0": { st: "offen" } } }),
    bert: (v, n = 1) => ({ ...v, "KW45_bert brandt": { ts: 1 + n, schichten: { "b0:t1:p1": { st: "durchgefuehrt" } } } }),
    carl: (v, n = 1) => ({ ...v, "KW45_carl cohn": { ts: 1 + n, schichten: { "b1:t1:p0": { st: "durchgefuehrt" } } } }),
    fremd: (v) => ({ ...v, "KW45_carl cohn": { ts: 9, schichten: {} } }), meins: (v) => v["KW45_bert brandt"], seins: (v) => v["KW45_carl cohn"] },
  "state:msgs": { start: [{ id: "x1", maId: "anna-a", from: "ma", text: "Hallo" }, { id: "x2", maId: "bert-b", from: "ma", text: "Bert hier" }, { id: "x3", maId: "carl-c", from: "dispo", text: "An Carl" }],
    bert: (v, n = 1) => [...v, { id: "b" + n, maId: "bert-b", from: "ma", text: "Bert " + n }], carl: (v, n = 1) => [...v, { id: "c" + n, maId: "carl-c", from: "ma", text: "Carl " + n }],
    fremd: (v) => [...v, { id: "f1", maId: "carl-c", from: "ma", text: "im Namen von Carl" }],
    meins: (v) => v.filter((m) => m.maId === "bert-b"), seins: (v) => v.filter((m) => m.maId === "carl-c") },
};
const SCHLUESSEL = Object.keys(LOT1);
// state:wa et state:durchfuehrung : le Mitarbeiter les LIT en part mais n'y écrit pas (trg_15 : « nur der Nachzug ») —
// la Disposition les écrit. Pour elles le banc prouve l'identité du refus ; (a)(b)(c) portent sur les sept autres.
const NUR_LESEN = ["state:wa", "state:durchfuehrung"];
const SCHREIBT = SCHLUESSEL.filter((k) => !NUR_LESEN.includes(k));

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(wer ? { sub: KONTO[wer], role: "authenticated" } : { role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** La part comme le client la reçoit : le TEXTE, la valeur, la version. */
async function teil(wer, key) {
  const r = await als(wer, async () => (await q("select public.app_state_eigen_lesen($1) r", [key]))[0].r);
  return r ? { text: r.value, value: JSON.parse(r.value), version: Number(r.version) } : null;
}
const ruf = (fn, wer, args) => als(wer, async () => {
  try { return { ok: true, r: (await q(`select public.${fn}(${args.map((_, i) => "$" + (i + 1)).join(", ")}) r`, args))[0].r }; }
  catch (e) { return { ok: false, code: e.code, hint: e.hint || null, message: String(e.message || e).split("\n")[0] }; }
});
const alt = (wer, key, wert, version) => ruf("app_state_eigen_schreiben", wer, [key, JSON.stringify(wert), version]);
const neu = (wer, key, wert, version, basis) => ruf("app_state_eigen_schreiben_zeile", wer, [key, typeof wert === "string" ? wert : JSON.stringify(wert), version, basis]);
const schalter = (karte) => db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(karte)]);
const zurueck = async (key) => { await setzen(db, key, LOT1[key].start); };
const stand = async (key) => JSON.stringify(await q("select value::jsonb as value, version from public.app_state where key = $1", [key]));

beforeAll(async () => {
  db = await baseAufbauen({ ohne: ROT ? [SC1] : [] });
  await db.query("insert into auth.users (id, email) values ($1, 'carl@test')", [KONTO.carl]);
  await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'carl@test', 'mitarbeiter', null, 'carl-c')", [KONTO.carl]);
  await setzen(db, "app:stammdaten", { firma: "Josan", schreibrechte: {}, mitarbeiter: [
    { id: "anna-a", name: "Anna Arndt", email: "anna@test", tel: "1" }, { id: "bert-b", name: "Bert Brandt", email: "bert@test", tel: "2" },
    { id: "carl-c", name: "Carl Cohn", email: "carl@test", tel: "3" }] });
  await setzen(db, "plan:week:KW45", WOCHE);
  await setzen(db, "plan:index", ["KW45"]);
  for (const k of SCHLUESSEL) await zurueck(k);
  await schalter({ eigen_zeile: "ein" });
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("SC1 · le décor", () => {
  it("la migration ne pose aucun interrupteur (AUS), la porte neuve est là, l'ancienne aussi", async () => {
    const sql = (await import("node:fs")).readFileSync(`supabase/migrations/${SC1}`, "utf8").replace(/^\s*--.*$/gm, "");
    expect(sql).not.toMatch(/\bdelete\s+from\b|\bdrop\s|\btruncate\b|\binsert\s+into\b|\bupdate\s+public|\balter\s+table|\bcreate\s+(table|trigger|policy)/i);
    const f = await q("select proname from pg_proc where proname in ('app_state_eigen_schreiben', 'app_state_eigen_schreiben_zeile', 'app_state_eigen_zeile_an') order by 1");
    expect(f.map((x) => x.proname)).toEqual(["app_state_eigen_schreiben", "app_state_eigen_schreiben_zeile", "app_state_eigen_zeile_an"]);
  });
  it("chaque clé du lot 1 : Bert et Carl ne lisent que leur ligne, la part de l'un ne contient rien de l'autre", async () => {
    for (const k of SCHLUESSEL) {
      const b = await teil("bert", k), c = await teil("carl", k);
      expect(b && c, k).toBeTruthy();
      expect(b.text, k).not.toMatch(/carl/i);
      expect(c.text, k).not.toMatch(/bert|anna/i);
    }
  });
});

describe("SC1 · (a) deux Mitarbeiter, la même version, deux lignes", () => {
  for (const k of SCHREIBT) {
    it(`${k} : les deux passent, les deux lignes sont là, la troisième intacte`, async () => {
      await zurueck(k);
      const vor = await lesen(db, k);
      const b = await teil("bert", k), c = await teil("carl", k);
      expect(b.version).toBe(c.version);
      const rb = await neu("bert", k, LOT1[k].bert(b.value), b.version, b.text);
      expect(rb, k).toMatchObject({ ok: true, r: { version: vor.version + 1 } });
      expect(rb.r.zeile, "version inchangée : l'ancienne porte, sans marque").toBeUndefined();
      // l'ANCIENNE porte refuse Carl (la clé a bougé) — c'est la collision d'aujourd'hui
      expect(await alt("carl", k, LOT1[k].carl(c.value), c.version), k).toMatchObject({ ok: false, code: "PT409" });
      const rc = await neu("carl", k, LOT1[k].carl(c.value), c.version, c.text);
      expect(rc, k).toMatchObject({ ok: true, r: { version: vor.version + 2, zeile: true } });
      const nach = (await lesen(db, k)).value;
      expect(LOT1[k].meins(nach), "la ligne de Bert").toEqual(LOT1[k].meins(LOT1[k].bert(LOT1[k].start)));
      expect(LOT1[k].seins(nach), "la ligne de Carl").toEqual(LOT1[k].seins(LOT1[k].carl(LOT1[k].start)));
      const anna = (v) => (Array.isArray(v) ? v.filter((m) => m.maId === "anna-a") : Object.entries(v).filter(([n]) => n === A || /anna/.test(n)));
      expect(anna(nach), "la ligne d'Anna").toEqual(anna(vor.value));
      expect(anna(nach).length).toBe(1);
    });
  }
  it("state:ist · une chaîne de six écritures croisées sans relecture : aucune n'est perdue", async () => {
    const k = "state:ist"; await zurueck(k);
    let b = await teil("bert", k), c = await teil("carl", k);
    let bw = b.value, cw = c.value, bv = b.version, cv = c.version, bt = b.text, ct = c.text;
    for (let n = 1; n <= 3; n++) {
      bw = LOT1[k].bert(bw, n); const rb = await neu("bert", k, bw, bv, bt); expect(rb.ok, "bert " + n + " " + rb.message).toBe(true); bv = rb.r.version; bt = JSON.stringify(bw);
      cw = LOT1[k].carl(cw, n); const rc = await neu("carl", k, cw, cv, ct); expect(rc.ok, "carl " + n + " " + rc.message).toBe(true); cv = rc.r.version; ct = JSON.stringify(cw);
    }
    const nach = (await lesen(db, k)).value;
    expect(nach[B].von).toBe("07:33"); expect(nach[C].bis).toBe("17:03"); expect(nach[A]).toEqual(LOT1[k].start[A]);
  });
});

describe("SC1 · (b) la Dispo écrit la ligne d'un autre entre la lecture et l'écriture", () => {
  for (const k of SCHREIBT) {
    it(`${k} : le Mitarbeiter passe, l'écriture de la Dispo est toujours là`, async () => {
      await zurueck(k);
      const b = await teil("bert", k);
      const dispo = LOT1[k].carl((await lesen(db, k)).value, 7);
      expect(await schreiben(db, "dispo", k, dispo), "la Dispo écrit").toMatchObject({ ok: true });
      const r = await neu("bert", k, LOT1[k].bert(b.value), b.version, b.text);
      expect(r, k).toMatchObject({ ok: true, r: { version: b.version + 2, zeile: true } });
      const nach = (await lesen(db, k)).value;
      expect(LOT1[k].seins(nach), "l'écriture de la Dispo").toEqual(LOT1[k].seins(dispo));
      expect(LOT1[k].meins(nach), "la ligne de Bert").toEqual(LOT1[k].meins(LOT1[k].bert(LOT1[k].start)));
    });
  }
});

describe("SC1 · (c) SA part a changé entre-temps : refus nommé, rien d'écrasé", () => {
  for (const k of SCHREIBT) {
    it(`${k} : deux téléphones du même compte`, async () => {
      await zurueck(k);
      const t1 = await teil("bert", k);
      const t2 = await teil("bert", k);
      expect(await neu("bert", k, LOT1[k].bert(t2.value, 2), t2.version, t2.text)).toMatchObject({ ok: true });
      const vor = await stand(k);
      const r = await neu("bert", k, LOT1[k].bert(t1.value, 1), t1.version, t1.text);
      expect(r, k).toMatchObject({ ok: false, code: "PT409", hint: "eigen_teil" });
      expect(r.message).toContain("Kollision: " + k);
      expect(await stand(k), "rien d'écrit").toBe(vor);
    });
    it(`${k} : la Dispo a touché SA ligne`, async () => {
      await zurueck(k);
      const b = await teil("bert", k);
      expect(await schreiben(db, "dispo", k, LOT1[k].bert((await lesen(db, k)).value, 5))).toMatchObject({ ok: true });
      const vor = await stand(k);
      expect(await neu("bert", k, LOT1[k].bert(b.value, 1), b.version, b.text), k).toMatchObject({ ok: false, code: "PT409", hint: "eigen_teil" });
      expect(await stand(k)).toBe(vor);
    });
  }
  it("state:ist · le Sakra voit la ligne de Bert : Bert écrit → la part d'Anna a changé → refus ; Carl écrit → elle passe", async () => {
    const k = "state:ist"; await zurueck(k);
    let a = await teil("anna", k);
    expect(Object.keys(a.value).sort()).toEqual([A, B]);
    const c = await teil("carl", k);
    expect(await neu("carl", k, LOT1[k].carl(c.value), c.version, c.text)).toMatchObject({ ok: true });
    expect(await neu("anna", k, { ...a.value, [A]: { ...a.value[A], bis: "15:30" } }, a.version, a.text)).toMatchObject({ ok: true, r: { zeile: true } });
    a = await teil("anna", k);
    const b = await teil("bert", k);
    expect(await neu("bert", k, LOT1[k].bert(b.value), b.version, b.text)).toMatchObject({ ok: true });
    const vor = await stand(k);
    expect(await neu("anna", k, { ...a.value, [A]: { ...a.value[A], bis: "15:45" } }, a.version, a.text)).toMatchObject({ ok: false, code: "PT409", hint: "eigen_teil" });
    expect(await stand(k)).toBe(vor);
  });
  it("une base illisible, vide ou d'un autre compte : refus, rien d'écrit", async () => {
    const k = "state:ist"; await zurueck(k);
    const b = await teil("bert", k), c = await teil("carl", k);
    expect(await neu("carl", k, LOT1[k].carl(c.value), c.version, c.text)).toMatchObject({ ok: true });
    const vor = await stand(k);
    for (const basis of ["{pas du json", "", "{}", "null", c.text, JSON.stringify(LOT1[k].start)]) {
      expect(await neu("bert", k, LOT1[k].bert(b.value), b.version, basis), JSON.stringify(basis)).toMatchObject({ ok: false, code: "PT409" });
      expect(await stand(k), JSON.stringify(basis)).toBe(vor);
    }
    // et la base JUSTE, écrite autrement (ordre des clés, espaces) : la comparaison est en jsonb
    const anders = JSON.stringify(Object.fromEntries(Object.entries(b.value).reverse().map(([n, e]) => [n, Object.fromEntries(Object.entries(e).reverse())])), null, 2);
    expect(await neu("bert", k, LOT1[k].bert(b.value), b.version, anders)).toMatchObject({ ok: true, r: { zeile: true } });
  });
});

describe("SC1 · (d) interrupteur AUS : la porte neuve = l'ancienne", () => {
  /** Joue le même appel par l'ancienne porte puis par la neuve, sur le MÊME état (transaction annulée), et rend les deux issues. */
  async function beide(wer, key, wert, version, basis) {
    const aus = [];
    for (const [fn, args] of [["app_state_eigen_schreiben", [key, wert, version]], ["app_state_eigen_schreiben_zeile", [key, wert, version, basis]]]) {
      await db.exec("begin");
      try {
        const r = await als(wer, async () => {
          await db.exec("savepoint sp");
          try { return { ok: true, r: (await q(`select public.${fn}(${args.map((_, i) => "$" + (i + 1)).join(", ")}) r`, args))[0].r }; }
          catch (e) { await db.exec("rollback to savepoint sp"); return { ok: false, code: e.code, message: String(e.message || e).split("\n")[0] }; }
        });
        aus.push(JSON.stringify({ ...r, stand: await stand(key) }));
      } finally { await db.exec("rollback"); }
    }
    return aus;
  }
  it("AUS (absent, « aus », autre valeur) : mêmes réponses, mêmes refus, même valeur écrite — 9 clés × jeu varié", async () => {
    let n = 0; const arten = {};
    for (const karte of [{}, { eigen_zeile: "aus" }, { eigen_zeile: "an" }, { "eigen_zeile.state:ist": "aus", eigen_zeile: "aus" }]) {
      await schalter(karte);
      for (const k of SCHLUESSEL) {
        await zurueck(k);
        const b = await teil("bert", k);
        await setzen(db, k, LOT1[k].carl(LOT1[k].start));   // la clé bouge (la ligne de Carl), hors session
        const jetzt = await teil("bert", k);
        const faelle = [
          ["bert", JSON.stringify(LOT1[k].bert(b.value)), b.version, b.text],            // version périmée, part intacte → refus (AUS)
          ["bert", JSON.stringify(LOT1[k].bert(jetzt.value)), jetzt.version, jetzt.text], // version courante → passe
          ["bert", JSON.stringify(LOT1[k].bert(jetzt.value)), null, jetzt.text],          // sans version
          ["bert", JSON.stringify(jetzt.value), jetzt.version, jetzt.text],               // inchangé
          ["bert", JSON.stringify(LOT1[k].fremd(jetzt.value)), jetzt.version, jetzt.text], // la ligne d'un autre
          ["bert", "{pas du json", jetzt.version, jetzt.text],                            // forme invalide
          ["bert", JSON.stringify(Array.isArray(jetzt.value) ? {} : []), jetzt.version, jetzt.text],   // mauvais type
          ["dispo", JSON.stringify(LOT1[k].bert(LOT1[k].start)), b.version, b.text],      // session non Mitarbeiter
          [null, JSON.stringify(LOT1[k].bert(b.value)), b.version, b.text],               // sans session
        ];
        for (const f of faelle) { const [x, y] = await beide(...[f[0], k, f[1], f[2], f[3]]); expect(y, `${JSON.stringify(karte)} ${k} ${f[0]} v${f[2]}`).toBe(x); n++; const o = JSON.parse(x); arten[o.ok ? "ok" : o.code] = (arten[o.ok ? "ok" : o.code] || 0) + 1; }
      }
    }
    expect(n).toBe(4 * 9 * 9);
    // le jeu est VARIÉ : des écritures qui passent, des collisions, des refus de droit, des formes refusées
    expect(Object.keys(arten).sort()).toEqual(["22023", "42501", "PT409", "ok"]);
    for (const art of ["ok", "PT409", "42501", "22023"]) expect(arten[art], art + " " + JSON.stringify(arten)).toBeGreaterThanOrEqual(36);
    await schalter({ eigen_zeile: "ein" });
  });
  it("AUS : la collision d'aujourd'hui, sans hint ; EIN sans base ou sans version : l'ancienne porte", async () => {
    const k = "state:ist";
    await schalter({}); await zurueck(k);
    const b = await teil("bert", k), c = await teil("carl", k);
    expect(await neu("carl", k, LOT1[k].carl(c.value), c.version, c.text)).toMatchObject({ ok: true });
    const r = await neu("bert", k, LOT1[k].bert(b.value), b.version, b.text);
    expect(r).toMatchObject({ ok: false, code: "PT409", hint: null });
    await schalter({ eigen_zeile: "ein" });
    expect(await neu("bert", k, LOT1[k].bert(b.value), b.version, null)).toMatchObject({ ok: false, code: "PT409", hint: null });
    expect(await neu("bert", k, LOT1[k].bert(b.value), b.version, b.text)).toMatchObject({ ok: true, r: { zeile: true } });
  });
  it("(g) l'interrupteur par clé : « eigen_zeile.state:ist » seul arme state:ist ; « aus » par clé l'exclut du général", async () => {
    const lauf = async (k) => {
      await zurueck(k);
      const b = await teil("bert", k), c = await teil("carl", k);
      await neu("carl", k, LOT1[k].carl(c.value), c.version, c.text);
      return (await neu("bert", k, LOT1[k].bert(b.value), b.version, b.text)).ok;
    };
    await schalter({ "eigen_zeile.state:ist": "ein" });
    expect([await lauf("state:ist"), await lauf("state:conf2")]).toEqual([true, false]);
    await schalter({ eigen_zeile: "ein", "eigen_zeile.state:ist": "aus" });
    expect([await lauf("state:ist"), await lauf("state:conf2")]).toEqual([false, true]);
    await schalter({ eigen_zeile: "ein" });
  });
});

describe("SC1 · (e) droits : rien de plus qu'avant", () => {
  for (const k of SCHREIBT) {
    it(`${k} : la ligne d'un collègue glissée dans « sa part », clé bougée, base juste → le refus de l'ancienne porte, rien d'écrit`, async () => {
      await zurueck(k);
      const b = await teil("bert", k);
      const dispo = LOT1[k].carl((await lesen(db, k)).value, 4);
      expect(await schreiben(db, "dispo", k, dispo)).toMatchObject({ ok: true });
      const jetzt = await lesen(db, k);
      const mitVersion = await alt("bert", k, LOT1[k].fremd(b.value), jetzt.version);   // ce que l'ancienne porte en dit, version courante
      const vor = await stand(k);
      const r = await neu("bert", k, LOT1[k].fremd(b.value), b.version, b.text);
      if (mitVersion.ok) {
        // l'ancienne porte l'a pris sans écrire la ligne de l'autre (elle ne fond que SA part) : la neuve fait de même
        expect(LOT1[k].seins((await lesen(db, k)).value), k).toEqual(LOT1[k].seins(dispo));
      } else {
        expect({ ok: r.ok, code: r.code }, k).toEqual({ ok: false, code: mitVersion.code });
        expect(await stand(k)).toBe(vor);
      }
      expect(LOT1[k].seins((await lesen(db, k)).value), "la ligne de Carl est celle de la Dispo").toEqual(LOT1[k].seins(dispo));
    });
  }
  for (const k of NUR_LESEN) {
    it(`${k} : le Mitarbeiter n'y écrit pas — clé bougée, base juste, interrupteur EIN : le 42501 de l'ancienne porte, mot pour mot`, async () => {
      await zurueck(k);
      const b = await teil("bert", k);
      await setzen(db, k, LOT1[k].carl(LOT1[k].start));
      const jetzt = await teil("bert", k);
      expect(jetzt.value, "sa part n'a pas bougé").toEqual(b.value);
      const x = await alt("bert", k, LOT1[k].bert(jetzt.value), jetzt.version);
      expect(x).toMatchObject({ ok: false, code: "42501" });
      const vor = await stand(k);
      const y = await neu("bert", k, LOT1[k].bert(b.value), b.version, b.text);
      expect({ code: y.code, message: y.message }).toEqual({ code: x.code, message: x.message });
      expect(await stand(k)).toBe(vor);
    });
  }
  it("sans session, clé hors liste, clé sans part pour ce compte : le refus de l'ancienne porte, à l'identique", async () => {
    const k = "state:ist"; await zurueck(k);
    const b = await teil("bert", k), c = await teil("carl", k);
    await neu("carl", k, LOT1[k].carl(c.value), c.version, c.text);
    for (const [wer, key] of [[null, k], ["bert", "state:lohnsaetze"], ["bert", "state:gibtesnicht"], ["bert", "chat:konv:x"]]) {
      const x = await alt(wer, key, LOT1[k].bert(b.value), b.version);
      const y = await neu(wer, key, LOT1[k].bert(b.value), b.version, b.text);
      expect(x.ok, `${wer} ${key}`).toBe(false);
      expect({ code: y.code, message: y.message }, `${wer} ${key}`).toEqual({ code: x.code, message: x.message });
    }
  });
  it("la porte neuve n'est exécutable que comme l'ancienne ; l'interrupteur n'est pas une porte client", async () => {
    const acl = async (f) => (await q("select coalesce(array_to_string(proacl, ','), '') a from pg_proc where oid = $1::regprocedure", [f]))[0].a;
    const neuAcl = await acl("public.app_state_eigen_schreiben_zeile(text, text, bigint, text)");
    expect(neuAcl).toMatch(/authenticated=X/); expect(neuAcl).toMatch(/service_role=X/); expect(neuAcl).not.toMatch(/anon=|(^|,)=X/);
    const an = await acl("public.app_state_eigen_zeile_an(text)");
    expect(an).not.toMatch(/authenticated=|anon=|(^|,)=X/);
    expect((await ruf("app_state_eigen_zeile_an", "bert", ["state:ist"])).code).toBe("42501");
  });
  it("les droits de la maison n'ont pas bougé : role_permissions et policies de app_state identiques avec et sans la migration", async () => {
    const sql = (await import("node:fs")).readFileSync(`supabase/migrations/${SC1}`, "utf8").replace(/^\s*--.*$/gm, "");
    expect(sql).not.toMatch(/role_permissions|create\s+policy|alter\s+policy|app_state_eigen_spec\s+set|app_state_schreibmatrix|app_state_lesematrix\b.*\b(insert|update)/i);
    expect(sql.match(/create or replace function public\.(\w+)/g)).toEqual(["create or replace function public.app_state_eigen_zeile_an", "create or replace function public.app_state_eigen_schreiben_zeile"]);
  });
});

describe("SC1 · (f) forme, miroir par lignes", () => {
  it("forme invalide, clé bougée, base juste : « valeur illisible » (22023) comme avant", async () => {
    const k = "state:ist"; await zurueck(k);
    const b = await teil("bert", k), c = await teil("carl", k);
    await neu("carl", k, LOT1[k].carl(c.value), c.version, c.text);
    const vor = await stand(k);
    expect(await neu("bert", k, "{pas du json", b.version, b.text)).toMatchObject({ ok: false, code: "22023" });
    expect(await stand(k)).toBe(vor);
  });
  it("schreib_zeile.<d> EIN : après deux écritures croisées, les lignes kv_zeilen = la valeur (parité 0), la marque kv_zeilen_fremd suit la version", async () => {
    const dom = (await q("select (public.kv_zeilen_domaene('state:verf')).domaene as domaene, (public.kv_zeilen_domaene('state:verf')).tuer as tuer"))[0];
    expect(dom.domaene, "state:verf est inscrite au KERN").toBeTruthy();
    expect(dom.tuer, "sans porte propre : le déclencheur refait les lignes").toBeNull();
    const k = "state:verf";
    await schalter({ eigen_zeile: "ein", ["schreib_zeile." + dom.domaene]: "ein" });
    await zurueck(k);
    await q("select public.kv_zeilen_rueckfuellen($1, true)", [dom.domaene]);
    const b = await teil("bert", k), c = await teil("carl", k);
    expect(await neu("bert", k, LOT1[k].bert(b.value), b.version, b.text)).toMatchObject({ ok: true });
    expect(await neu("carl", k, LOT1[k].carl(c.value), c.version, c.text)).toMatchObject({ ok: true, r: { zeile: true } });
    const nach = await lesen(db, k);
    const zeilen = Object.fromEntries((await q("select eintrag_id, daten from public.kv_zeilen where schluessel = $1 and daten is not null", [k])).map((r) => [r.eintrag_id, r.daten]));
    expect(zeilen).toEqual(nach.value);
    expect(Number((await q("select version from public.kv_zeilen_fremd where schluessel = $1", [k]))[0].version)).toBe(nach.version);
    await schalter({ eigen_zeile: "ein" });
  });
});
