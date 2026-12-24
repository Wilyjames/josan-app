// ============================================================
//  Z1, audit du serveur (24.12.2026) · 20261224007500 : la part propre (app_state_eigen_lesen), la même réponse au caractère (PGlite, monde de banc).
//   ① chaque clé qui a une règle, cinq comptes, des valeurs tirées au sort (entrées à moi, à un autre, tordues), petit et grand chemin ;
//   ② app_state_ma_ich, app_state_eigen_ist, app_state_ohne_mein sur 6 000 entrées tirées au sort, NULL compris ;
//   ③ signature et droits inchangés, rejouable, inverse au caractère, corps inattendu laissé.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const NAME = "20261224007500_eigen_teil_1224";
const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"));
const MIG = lies(`migrations/${NAME}.sql`), INV = lies(`rollback/${NAME}_inverse.sql`);
const NEU = ["app_state_eigen_ist", "app_state_eigen_lesen_sql", "app_state_ma_ich", "app_state_ma_projektion", "app_state_ma_wkarte_sicht", "app_state_ohne_mein"];
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const stand = async () => (await q("select p.oid::regprocedure::text f, p.proname n, md5(pg_get_functiondef(p.oid)) d, md5(p.prosrc) s, p.proacl::text a, p.proowner o, p.prosecdef x, p.provolatile v, p.proconfig::text c from pg_proc p where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));
let s = 7; const zufall = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; const eins = (a) => a[Math.floor(zufall() * a.length)];
const wuerfel = (n) => Array.from({ length: n }, (_, i) => i);

let meine, namen, felder;
const id = () => (zufall() < 0.35 ? eins(meine) : eins(["fremd-1", "fremd-2", "", " enno-sandmark ", 7, null, "email:x@y.example"]));
const name = () => (zufall() < 0.35 ? eins(namen) : eins(["Alma  Beispiel", "BODO MUSTER", "", null, "enno", 3]));
const klein = () => eins(["x", "", 0, 12.5, true, null, [], {}, ["a", "enno-sandmark"], { grund: "y", id: "enno-sandmark", betrag: 3 }, "krank", "urlaub"]);
const eintrag = () => {
  if (zufall() < 0.04) return eins([null, "text", 5, [], ["enno-sandmark"], {}]);
  const o = {};
  if (zufall() < 0.8) o.id = zufall() < 0.3 ? id() : "e" + Math.floor(zufall() * 40);
  for (const f of ["maId", "mitarbeiterId", "ma"]) if (zufall() < 0.6) o[f] = id();
  for (const f of ["name", "maName"]) if (zufall() < 0.6) o[f] = name();
  if (zufall() < 0.4) o.typ = eins(["krank", "urlaub", "gespraech", "sonstige", "x"]);
  if (zufall() < 0.3) o.person = { maId: id(), name: name() };
  for (let i = 0; i < 5; i++) o[eins(felder)] = eins([klein, klein, id, name])();
  return o;
};
const karte = (n) => Object.fromEntries(wuerfel(n).map((i) => [eins([() => `KW${i % 9}_${name()}`, () => `KW${i % 9}#${id()}`, () => String(id()), () => `e${i}`, () => `KW${i % 9}_${id()}`])(),
  zufall() < 0.5 ? eintrag() : { schichten: { "b0:t1:p0": eintrag(), "b1:t2:p1": eintrag(), x: 1 }, st: "ok" }]));
const liste = (n) => wuerfel(n).map(eintrag);
const wert = (spec, i) => {
  const n = eins([0, 2, 9, 90]);
  if (spec?.ma?.projektor && i < 3) return i === 0 ? liste(80) : i === 1 ? karte(80) : Object.fromEntries(wuerfel(60).map((j) => [eins([() => String(id()), () => `KW${j}_${name()}`])(), eintrag()]));
  if (Array.isArray(spec?.teile) && zufall() < 0.9) return Object.fromEntries([...spec.teile.map((t) => [t.feld, zufall() < 0.08 ? klein() : t.form === "objekt" ? karte(n) : liste(n)]), ["rest", 1]]);
  const o = eins([() => liste(n), () => karte(n), () => karte(n), () => Object.fromEntries(wuerfel(4).map(() => [eins(felder), eins([() => liste(n), () => karte(3)])()])), () => ({ antraege: liste(n), mitarbeiter: liste(n), dokumente: karte(n) }), klein]);
  return o();
};
const sammeln = (x, aus) => { if (typeof x === "string") { for (const w of x.replace(/^!/, "").split(/[,=]/)) if (/^[A-Za-z_]\w*$/.test(w)) aus.add(w); } else if (x && typeof x === "object") for (const v of Object.values(x)) sammeln(v, aus); return aus; };

const teile = async () => { // chaque clé, chaque valeur, chaque compte : le texte de la réponse, ou l'erreur
  const aus = {};
  for (const k of KONTEN.filter((x) => ["mitarbeiter", "einsatzleiter", "statistiker", "lohn", "chefin"].includes(x.drole))) for (const schwelle of ["", "0"]) {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true), set_config('josan.lotc_schwelle', $2, true)", [JSON.stringify({ sub: k.id, role: "authenticated" }), schwelle]);
      aus[k.drole + schwelle] = (await q("select w.nr, w.key, bank_teil(w.key, w.value) t from bank_werte w order by w.nr")).map((r) => `${r.nr} ${r.key} ${r.t}`);
    } finally { await db.exec("rollback"); }
  }
  return aus;
};
const einzeln = async () => (await q(`select w.nr, bank_ruf(format('select app_state_ma_ich(%L::jsonb, %L::text[], %L::text[], %L, %L)', e, idf, nf, i, n)) a,
  bank_ruf(format('select app_state_eigen_ist(%L::jsonb, %L::jsonb, %L::text[], %L, %L::jsonb, %L)', e, regel, ids, n, vw, sl)) b,
  bank_ruf(format('select app_state_ohne_mein(%L::jsonb, %L::jsonb, %L::text[], %L)', e, regel, ids, n)) c from bank_einzeln w order by w.nr`)).map((r) => `${r.nr} ${r.a} ${r.b} ${r.c}`);

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(INV);
  const ma = KONTEN.find((k) => k.drole === "mitarbeiter" || k.role === "mitarbeiter");
  await db.exec("begin"); await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: ma.id, role: "authenticated" })]);
  const [ich] = await q("select app_state_eigene_ids() ids, app_state_eigener_name() n, (app_state_ma_akte()).ma_name m"); await db.exec("rollback");
  expect(ich.ids.length).toBeGreaterThan(0); expect(ich.m || ich.n).toBeTruthy();
  meine = ich.ids; const n = ich.m || ich.n; namen = [n, n.toUpperCase(), ` ${n.replace(" ", "  ")} `];
  const specs = await q("select grundschluessel g, app_state_eigen_spec_von(replace(grundschluessel, '*', 'x')) spec from app_state_eigen_spec where right(grundschluessel, 1) <> '*' order by 1");
  felder = [...sammeln(specs.map((x) => x.spec), new Set(["id", "maId", "name", "betrag", "grund"]))].sort();
  await db.exec(`create table bank_werte (nr int, key text, value text);
    create table bank_einzeln (nr int, e jsonb, idf text[], nf text[], i text, n text, regel jsonb, ids text[], vw jsonb, sl text);
    create function bank_ruf(p text) returns text language plpgsql as $$ declare a text; begin execute p into a; return coalesce(a, '∅'); exception when others then return 'F ' || sqlstate; end $$;
    create function bank_teil(k text, w text) returns text language plpgsql as $$ declare a text; begin
      insert into public.app_state (key, value) values (k, w) on conflict (key) do update set value = excluded.value;
      begin a := public.app_state_eigen_lesen(k) ->> 'value'; exception when others then a := 'F ' || sqlstate; end; return coalesce(a, '∅'); end $$;`);
  await db.exec("alter table public.app_state disable trigger user");
  let nr = 0; for (const x of specs) for (let i = 0; i < 9; i++) await q("insert into bank_werte values ($1, $2, $3)", [nr++, x.g, JSON.stringify(wert(x.spec, i))]);
  const regeln = [null, {}, ...specs.flatMap((x) => [...(x.spec.teile || []), ...(x.spec.ohne || []), ...(x.spec.ma?.ohne || [])]).map((t) => t.eigen).filter(Boolean),
    { felder: ["maId", "id"], namen: ["name", "maName"], enthaelt: ["liste", "maId"], verweis: [{ feld: "ref", teil: "t" }, { feld: "maId", teil: "u" }] }, { schluessel: true }, { schluessel: "x" }, { felder: "maId" }, { namen: null }, { felder: ["maId", null] }, []];
  const ids = () => eins([meine, meine, [...meine, "7", ""], [], null, [null, "fremd-1"]]), nn = () => eins([n, n, null, "", "bodo muster"]);
  const rows = wuerfel(6000).map((i) => ({ nr: i, e: zufall() < 0.02 ? undefined : zufall() < 0.3 ? { ...eintrag(), liste: [id(), id()], ref: id() } : eintrag(), idf: eins([["maId"], ["maId", "id"], [], undefined, [null, "maId"]]), nf: eins([["name"], ["name", "maName"], undefined, []]),
    i: eins([meine[0], meine[0], "", undefined, "7"]), n: nn(), regel: eins(regeln), ids: ids(), vw: eins([undefined, { t: ["fremd-1", "7"], u: meine }, { t: "fremd-1" }]), sl: eins([undefined, meine[0], "fremd-1"]) }));
  for (let i = 0; i < rows.length; i += 500) await q("insert into bank_einzeln select nr, case when e = 'null' then null else e end, idf, nf, i, n, regel, ids, vw, sl from jsonb_to_recordset($1::jsonb) x(nr int, e jsonb, idf text[], nf text[], i text, n text, regel jsonb, ids text[], vw jsonb, sl text)", [JSON.stringify(rows.slice(i, i + 500))]);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("la part propre, sans un appel lourd par entrée", () => {
  it("même réponse au caractère ; formes, rejeu, inverse, corps inattendu", async () => {
    const vorF = await stand(), vor = await teile(), vorE = await einzeln();
    await db.exec(MIG); const nachF = await stand();
    expect(nachF.filter((x, i) => x.s !== vorF[i].s).map((x) => x.n)).toEqual(NEU);
    const form = (l) => l.map((r) => [r.f, r.a, r.o, r.x, r.v, r.c]); expect(form(nachF)).toEqual(form(vorF));
    const nach = await teile(); for (const k of Object.keys(vor)) expect(nach[k], k).toEqual(vor[k]);
    expect(await einzeln()).toEqual(vorE);
    // le banc n'est pas vide : des réponses pleines, des entrées à moi et pas à moi, dans chacune des trois questions
    for (const k of Object.keys(vor)) expect(vor[k].filter((t) => t.length > 60).length, k).toBeGreaterThan(40);
    for (const k of ["msgs", "qualis", "verf", "conf", "wa", "antraege", "fuelreq"]) expect(vor.mitarbeiter.some((t) => t.split(" ")[1] === "state:" + k && t.length > 90), k).toBe(true);
    for (const i of [1, 2, 3]) for (const w of ["t", "f"]) expect(vorE.filter((x) => x.split(" ")[i][0] === w).length, `${i} ${w}`).toBeGreaterThan(300);
    await db.exec(MIG); expect(await stand()).toEqual(nachF); await db.exec(INV); expect(await stand()).toEqual(vorF);
    await db.exec("do $$ begin execute replace(pg_get_functiondef('public.app_state_ohne_mein(jsonb,jsonb,text[],text)'::regprocedure), 'coalesce(jsonb_typeof', 'coalesce( jsonb_typeof'); end $$");
    const x = await stand(); await db.exec(MIG); expect((await stand()).find((f) => f.n === "app_state_ohne_mein")).toEqual(x.find((f) => f.n === "app_state_ohne_mein"));
  }, 600000);
});
