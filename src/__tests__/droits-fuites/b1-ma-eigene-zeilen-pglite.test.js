// ============================================================
//  DROITS-FUITES · B1 (06.11.2026) — LA SESSION MITARBEITER NE REÇOIT PLUS
//  LES BLOBS ENTIERS DE SES COLLÈGUES (r35 : « DER MITARBEITER SIEHT NUR SICH
//  SELBST »). Migration 20261106120000.
//
//  Base de bout en bout (toutes les migrations, interrupteurs de la chaîne).
//  Bert = Mitarbeiter simple ; Anna = Mitarbeiter Sakra du Block 0, jour 1,
//  où Bert travaille aussi ; Carl = un collègue d'un autre chantier.
//   ① ce que la REST rend (GET app_state) : aucune entrée d'un autre ;
//   ② les miroirs *_kv_* et les portes kv_tabellen_lesen / kv_zeilen_lesen ;
//   ③ sa part : ses lignes ; le Sakra : sa Schicht ;
//   ④ l'écran MA : saisir ses heures, confirmer, sa disponibilité, sa
//     qualification — par le chemin réel (part → app_state_eigen_schreiben) ;
//   ⑤ l'écriture n'écrase pas les entrées des autres ; celle d'un autre : 42501 ;
//   ⑥ la Dispo lit toujours la ligne entière.
//  DF_ROT=1 : la même base SANS 20261106120000 (le banc doit être rouge).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { baseAufbauen, setzen, lesen, aendern, eigenLesen, schreiben, U } from "../w4/_ma-schreiben.js";

export const B1 = "20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql";
const ROT = process.env.DF_ROT === "1";

const z = (fn, name, id) => [fn, name, "", "", id];
const leer = () => ["", "", "", "", ""];
const WOCHE = { tag: "KW45", monday: new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate() + 8 - (new Date().getUTCDay() || 7))).toISOString(), blocks: [
  { a: "Baustelle A", rn: "", t: ["", "A", "", "", "", "", ""], d: [], m: [],
    p: [[leer(), z("SAKRA", "Anna Arndt", "anna-a"), leer(), leer(), leer(), leer(), leer()],
        [leer(), z("100", "Bert Brandt", "bert-b"), leer(), leer(), leer(), leer(), leer()]] },
  { a: "Baustelle B", rn: "", t: ["", "B", "", "", "", "", ""], d: [], m: [],
    p: [[leer(), z("100", "Carl Cohn", "carl-c"), leer(), leer(), leer(), leer(), leer()]] }] };

const WERTE = {
  "state:ist": { KW45_0_1_0: { von: "07:00", bis: "15:00", st: "offen" }, KW45_0_1_1: { von: "07:00", bis: "16:00", st: "offen" },
    KW45_1_1_0: { von: "06:00", bis: "18:00", st: "offen", notiz: "carl" } },
  "state:conf": { "KW45_anna arndt": "2026-11-01T10:00:00Z", "KW45_bert brandt": "2026-11-01T10:00:00Z", "KW45_carl cohn": "2026-11-01T10:00:00Z" },
  "state:conf2": { "KW45_anna arndt": { ts: 1, schichten: { "b0:t1:p0": { st: "ok" } } },
    "KW45_bert brandt": { ts: 1, schichten: { "b0:t1:p1": { st: "ok" } } },
    "KW45_carl cohn": { ts: 1, schichten: { "b1:t1:p0": { st: "nein", grund: "krank" } } } },
  "state:wa": { "KW45_anna arndt": "2026-11-01T09:00:00Z", "KW45_bert brandt": "2026-11-01T09:00:00Z", "KW45_carl cohn": "2026-11-01T09:00:00Z" },
  "state:durchfuehrung": { "KW45_anna arndt": { ts: 1, schichten: { "b0:t1:p0": { st: "durchgefuehrt" } } },
    "KW45_bert brandt": { ts: 1, schichten: { "b0:t1:p1": { st: "durchgefuehrt" } } },
    "KW45_carl cohn": { ts: 1, schichten: { "b1:t1:p0": { st: "nicht_durchgefuehrt" } } } },
  "state:verf": { "anna-a": { "2026-11-03": "ja" }, "bert-b": { "2026-11-03": "ja" }, "carl-c": { "2026-11-03": "nein" } },
  "state:qualis": [{ id: "q1", maId: "bert-b", name: "Kran" }, { id: "q2", maId: "carl-c", name: "Stapler" }, { id: "q3", maId: "anna-a", name: "SAKRA" }],
};
const SCHLUESSEL = Object.keys(WERTE);
// Les traces de Carl dans chaque valeur (ce qu'aucune session MA autre que la sienne ne doit recevoir).
const CARL = /carl/i;
const SPIEGEL = ["bestaetigungen", "durchfuehrung", "qualis", "ist", "verf", "wa"];

let db;
const MIRROR = {};
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const restLesen = (wer, key) => als(wer, async () => (await q("select value from public.app_state where key = $1", [key]))[0]?.value ?? null);
const ok = (r) => expect(r, JSON.stringify(r)).toMatchObject({ ok: true });

beforeAll(async () => {
  db = await baseAufbauen({ ohne: ROT ? [B1] : [] });
  await setzen(db, "app:stammdaten", { firma: "Josan", schreibrechte: {}, mitarbeiter: [
    { id: "anna-a", name: "Anna Arndt", email: "anna@test", tel: "1" }, { id: "bert-b", name: "Bert Brandt", email: "bert@test", tel: "2" },
    { id: "carl-c", name: "Carl Cohn", email: "carl@test", tel: "3" }] });
  await setzen(db, "plan:week:KW45", WOCHE);
  await setzen(db, "plan:index", ["KW45"]);
  // les miroirs (KV_SPIEGEL) de ces domaines, comme en prod
  await db.query("insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value",
    [JSON.stringify(Object.fromEntries(SPIEGEL.map((d) => [d, "an"])))]);
  for (const [k, v] of Object.entries(WERTE)) await setzen(db, k, v);
  for (const d of SPIEGEL) await db.query("select public.kv_spiegel_angleichen($1, true)", [d]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("B1 · ① la REST ne rend plus les entrées des collègues", () => {
  it("les interrupteurs MA de la chaîne sont armés", async () => {
    const s = (await q("select scharf, lesen_scharf from public.app_state_ma_schalter"))[0];
    expect(s).toEqual({ scharf: true, lesen_scharf: true });
  });
  for (const k of SCHLUESSEL) {
    it(`${k} : GET app_state en rôle mitarbeiter ne contient rien de Carl`, async () => {
      for (const wer of ["anna", "bert"]) {
        const v = await restLesen(wer, k);
        expect(v == null ? "" : v, `${wer} ${k}`).not.toMatch(CARL);
      }
    });
  }
});

describe("B1 · ② miroirs et portes de lecture", () => {
  it("les miroirs kv4 (app_state_lesbar(quelle)) ne rendent rien de Carl", async () => {
    for (const [t, quelle] of [["bestaetigung_kv_eintraege", "state:conf2"], ["bestaetigung_kv_eintraege", "state:conf"],
      ["durchfuehrung_kv_eintraege", "state:durchfuehrung"], ["ma_kv_qualis", "state:qualis"]]) {
      const zeilen = await als("bert", () => q(`select * from public.${t} where quelle = $1`, [quelle]));
      expect(JSON.stringify(zeilen), `${t} ${quelle}`).not.toMatch(/carl/i);
      MIRROR[`${t} ${quelle}`] = JSON.stringify(await q(`select * from public.${t} where quelle = $1`, [quelle])).match(/carl/gi)?.length || 0;
    }
    // non vide : côté service, les miroirs portent bien les entrées de Carl
    expect(Object.values(MIRROR).filter((n) => n > 0).length, JSON.stringify(MIRROR)).toBe(4);
  });
  it("les tables par personne (ist_zeiten, ma_verfuegbarkeit, wochenplan_versand) : rien d'un autre", async () => {
    for (const t of ["ist_zeiten", "ma_verfuegbarkeit", "wochenplan_versand"]) {
      const zeilen = await als("bert", () => q(`select * from public.${t}`));
      expect(JSON.stringify(zeilen), t).not.toMatch(/carl/i);
    }
  });
  it("kv_tabellen_lesen et kv_zeilen_lesen : la part, jamais le blob", async () => {
    const a = await als("bert", () => q("select * from public.kv_tabellen_lesen($1::text[])", [SCHLUESSEL]));
    expect(JSON.stringify(a)).not.toMatch(CARL);
    const b = await als("bert", () => q("select * from public.kv_zeilen_lesen($1::text[])", [SCHLUESSEL]));
    expect(JSON.stringify(b)).not.toMatch(CARL);
  });
});

describe("B1 · ③ sa part : ses lignes ; le Sakra : sa Schicht", () => {
  it("Bert (MA simple) : seulement les siennes", async () => {
    const p = {}; for (const k of SCHLUESSEL) p[k] = (await eigenLesen(db, "bert", k))?.value;
    expect(Object.keys(p["state:ist"])).toEqual(["KW45_0_1_1"]);
    for (const k of ["state:conf", "state:conf2", "state:wa", "state:durchfuehrung"]) expect(Object.keys(p[k]), k).toEqual(["KW45_bert brandt"]);
    expect(Object.keys(p["state:verf"])).toEqual(["bert-b"]);
    expect(p["state:qualis"].map((x) => x.id)).toEqual(["q1"]);
  });
  it("Anna (Sakra b0/t1) : sa Schicht — Bert, jamais Carl", async () => {
    const ist = (await eigenLesen(db, "anna", "state:ist")).value;
    expect(Object.keys(ist).sort()).toEqual(["KW45_0_1_0", "KW45_0_1_1"]);
    for (const k of ["state:conf2", "state:durchfuehrung"]) {
      const v = (await eigenLesen(db, "anna", k)).value;
      expect(Object.keys(v).sort(), k).toEqual(["KW45_anna arndt", "KW45_bert brandt"]);
      expect(Object.keys(v["KW45_bert brandt"].schichten), k).toEqual(["b0:t1:p1"]);
    }
    for (const k of ["state:conf", "state:wa"]) expect(Object.keys((await eigenLesen(db, "anna", k)).value), k).toEqual(["KW45_anna arndt"]);
  });
});

describe("B1 · ④⑤ l'écran MA écrit, sans écraser les autres", () => {
  it("Bert saisit ses heures (saveIst) : Carl et Anna intacts", async () => {
    ok(await aendern(db, "bert", "state:ist", (v) => ({ ...v, KW45_0_1_1: { ...v.KW45_0_1_1, von: "07:30", bis: "16:00", meldung: "ok" } }), {}));
    const v = (await lesen(db, "state:ist")).value;
    expect(v.KW45_0_1_1.von).toBe("07:30");
    expect(v.KW45_1_1_0).toEqual(WERTE["state:ist"].KW45_1_1_0);
    expect(v.KW45_0_1_0).toEqual(WERTE["state:ist"].KW45_0_1_0);
  });
  it("Anna (Sakra) saisit l'heure de Bert de sa Schicht", async () => {
    ok(await aendern(db, "anna", "state:ist", (v) => ({ ...v, KW45_0_1_1: { ...v.KW45_0_1_1, bis: "16:30" } }), {}));
    const v = (await lesen(db, "state:ist")).value;
    expect(v.KW45_0_1_1.bis).toBe("16:30");
    expect(v.KW45_1_1_0).toEqual(WERTE["state:ist"].KW45_1_1_0);
  });
  it("Bert confirme sa Schicht (conf2) et sa semaine (conf) : les autres intacts", async () => {
    ok(await aendern(db, "bert", "state:conf2", (c) => ({ ...c, "KW45_bert brandt": { ts: 2, schichten: { "b0:t1:p1": { st: "bestaetigt", am: "x" } } } }), {}));
    ok(await aendern(db, "bert", "state:conf", (c) => ({ ...c, "KW45_bert brandt": "2026-11-06T08:00:00Z" }), {}));
    const c2 = (await lesen(db, "state:conf2")).value;
    expect(c2["KW45_bert brandt"].ts).toBe(2);
    expect(c2["KW45_carl cohn"]).toEqual(WERTE["state:conf2"]["KW45_carl cohn"]);
    expect(c2["KW45_anna arndt"]).toEqual(WERTE["state:conf2"]["KW45_anna arndt"]);
    const c1 = (await lesen(db, "state:conf")).value;
    expect(c1["KW45_carl cohn"]).toBe(WERTE["state:conf"]["KW45_carl cohn"]);
  });
  it("Bert : sa disponibilité, sa qualification", async () => {
    ok(await aendern(db, "bert", "state:verf", (v) => ({ ...v, "bert-b": { ...v["bert-b"], "2026-11-04": "nein" } }), {}));
    ok(await aendern(db, "bert", "state:qualis", (l) => [...l, { id: "q4", maId: "bert-b", name: "Erste Hilfe" }], []));
    expect((await lesen(db, "state:verf")).value["carl-c"]).toEqual(WERTE["state:verf"]["carl-c"]);
    expect((await lesen(db, "state:qualis")).value.map((x) => x.id).sort()).toEqual(["q1", "q2", "q3", "q4"]);
  });
  it("Bert ne pose pas une entrée d'un autre (42501), rien ne change", async () => {
    const vor = await lesen(db, "state:ist");
    const r = await aendern(db, "bert", "state:ist", (v) => ({ ...v, KW45_1_1_0: { von: "00:00", bis: "23:59", st: "offen" } }), {});
    expect(r.ok).toBe(false);
    expect((await lesen(db, "state:ist")).value).toEqual(vor.value);
    const r2 = await aendern(db, "bert", "state:conf2", (c) => ({ ...c, "KW45_carl cohn": { ts: 9, schichten: {} } }), {});
    expect(r2.ok).toBe(false);
    expect((await lesen(db, "state:conf2")).value["KW45_carl cohn"]).toEqual(WERTE["state:conf2"]["KW45_carl cohn"]);
  });
  it("une valeur vide ou du mauvais type par la part : rien des autres n'est perdu", async () => {
    for (const [k, faux] of [["state:qualis", {}], ["state:qualis", []], ["state:ist", []], ["state:ist", {}], ["state:verf", {}],
      ["state:conf2", {}], ["state:conf2", []], ["state:wa", {}], ["state:durchfuehrung", "x"]]) {
      const vor = (await lesen(db, k)).value;
      await aendern(db, "bert", k, () => faux, null);
      const nach = (await lesen(db, k)).value;
      const fremd = (v) => JSON.stringify(v).match(/carl[^"]*|KW45_1_1_0|q2/gi)?.sort() || [];
      expect(fremd(nach), `${k} ← ${JSON.stringify(faux)}`).toEqual(fremd(vor));
    }
  });
  it("une écriture REST aveugle de la valeur entière (blob) : refusée, rien d'écrasé", async () => {
    const vor = await lesen(db, "state:verf");
    const r = await als("bert", async () => {
      try { return (await q("update public.app_state set value = $2 where key = $1 returning key", ["state:verf", JSON.stringify({ "bert-b": {} })])).length; }
      catch (e) { return e.code; }
    });
    expect(r === 0 || r === "42501").toBe(true);
    expect((await lesen(db, "state:verf")).value).toEqual(vor.value);
  });
});

describe("B1 · ⑥ la Dispo lit la ligne entière", () => {
  it("einsatzleiter : les sept clés, avec Carl", async () => {
    for (const k of SCHLUESSEL) expect(await restLesen("dispo", k), k).toMatch(CARL);
  });
  it("le Dispo écrit encore la valeur entière (schreiben)", async () => {
    ok(await schreiben(db, "dispo", "state:wa", { ...(await lesen(db, "state:wa")).value, "KW45_carl cohn": "2026-11-06T09:00:00Z" }));
  });
});
