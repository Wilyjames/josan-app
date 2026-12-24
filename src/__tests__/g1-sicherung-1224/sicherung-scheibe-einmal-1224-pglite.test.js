// K7 (24.12.2026) · UNE TRANCHE CALCULE LA LISTE DES MORCEAUX UNE FOIS. Toutes les migrations, monde inventé. Constat : sicherung_export_scheibe
//  appelait sicherung_export_stuecke() (les ~660 morceaux, au catalogue) DEUX fois ; c'était presque tout le temps d'une tranche.
//  ① après 011700 : un appel par tranche (compté par la base), avant : deux ;
//  ② l'export à l'octet : chaque morceau, chaque tranche (texte, compte, octets, ctid, fin) et le plan, avant = après ; les refus aussi ;
//  ③ mêmes droits, même signature, mêmes options ; ④ rejouable ; le retour rend la définition d'avant, puis de nouveau l'aller.
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs"; import path from "node:path"; import { createHash } from "node:crypto";
import { PGlite } from "@electric-sql/pglite"; import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../../../scripts/lib/migrations-bootstrap.mjs";
import { SCHEIBE } from "../../../workers/sicherung/src/tabellen.js";

const DIR = "supabase/migrations", NAME = "20261224011700_sicherung_scheibe_einmal_1224";
let db, MIG, INV, vorher, nachher;
const q = async (s, p) => (await db.query(s, p)).rows, eins = async (s, p) => (await q(s, p))[0];
const alsRobot = async (s, p = []) => { await db.exec("set role sicherung_robot"); try { return await q(s, p); } finally { await db.exec("reset role"); } };
const SCHEIBE_SQL = "select zeilen, n, bytes::text bytes, letzter::text letzter, fertig from public.sicherung_export_scheibe($1, $2::tid, $3)";

/** Ce que la base dit de la fonction : texte, droits, options. */
const funktion = () => eins(`select pg_get_functiondef(p.oid) def, p.proacl::text acl, p.prosecdef, p.provolatile, p.proconfig::text cfg, p.proowner::regrole::text besitzer
  from pg_proc p where p.oid = 'public.sicherung_export_scheibe(text,tid,integer)'::regprocedure`);
/** Combien de fois UNE tranche appelle la liste des morceaux, compté par PostgreSQL. */
async function aufrufe() {
  await db.exec("set track_functions = 'all'; begin");
  try {
    const zahl = async () => Number((await eins("select coalesce(sum(calls), 0) n from pg_stat_xact_user_functions where funcname = 'sicherung_export_stuecke'")).n);
    const a = await zahl();
    await q(SCHEIBE_SQL, ["role_permissions", "(0,0)", 3000]);
    return (await zahl()) - a;
  } finally { await db.exec("rollback; reset track_functions"); }
}
/** Tout l'export, comme le robot le lit : chaque morceau, tranche après tranche ; quelques tables aussi en petites tranches. */
async function alles() {
  const plan = (await eins("select public.sicherung_export_plan() p")).p;
  const h = createHash("sha256"); let scheiben = 0, zeilen = 0;
  const lesen = async (stueck, grenze) => {
    for (let nach = "(0,0)", fertig = false; !fertig;) {
      const [s] = await alsRobot(SCHEIBE_SQL, [stueck, nach, grenze]);
      h.update(JSON.stringify([stueck, grenze, s.zeilen, s.n, s.bytes, s.letzter, s.fertig])); scheiben += 1; zeilen += s.n;
      nach = s.letzter; fertig = s.fertig;
    }
  };
  for (const t of plan.tabellen) for (const s of t.stuecke || [t.tabelle]) await lesen(s, SCHEIBE);
  const klein = plan.tabellen.filter((t) => ["app_state", "event_log", "permissions", "rechte_katalog"].includes(t.tabelle)).flatMap((t) => t.stuecke || [t.tabelle]);
  for (const s of klein) await lesen(s, 2000);
  const refus = [];
  for (const p of [["gibt_es_nicht", "(0,0)", 1000], ["sicherungen", "(0,0)", 1000], [null, "(0,0)", 1000], ["event_log", "(0,0)", 1000], ["app_state", null, 1000], ["app_state", "(0,0)", 0], ["app_state", "(0,0)", null]]) {
    refus.push(await alsRobot(SCHEIBE_SQL, p).then(() => "rendu", (e) => `${e.code} ${e.message}`));
  }
  const { stand: _s, erstellt_am: _e, ...rest } = plan;
  return { plan: rest.tabellen, abdruck: h.digest("hex"), scheiben, zeilen, klein: klein.length, refus };
}

beforeAll(async () => {
  MIG = fs.readFileSync(`${DIR}/${NAME}.sql`, "utf8"); INV = fs.readFileSync(`supabase/rollback/${NAME}_inverse.sql`, "utf8");
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR); await db.exec(SUPABASE_STANDARDRECHTE);
  const liste = await migrationsReihenfolge(DIR);
  for (const f of liste.filter((f) => f < NAME)) await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(DIR, f), "utf8")));
  await db.query("insert into public.app_state (key, value) values ('scheibe-banc', $1)", [JSON.stringify({ x: "äöüß \n \"erfunden\" ".repeat(500) })]);
  vorher = { funktion: await funktion(), aufrufe: await aufrufe(), alles: await alles() };
  await db.exec(MIG);
  nachher = { funktion: await funktion(), aufrufe: await aufrufe(), alles: await alles() };
}, 600000);

describe("011700 · la liste des morceaux une fois par tranche", () => {
  it("① avant : deux appels par tranche ; après : un", () => {
    expect([vorher.aufrufe, nachher.aufrufe]).toEqual([2, 1]);
  });
  it("② l'export à l'octet : plan, chaque tranche de chaque morceau, et les refus", () => {
    expect(vorher.alles.scheiben).toBeGreaterThan(600);
    expect(vorher.alles.klein).toBeGreaterThan(3);
    expect(vorher.alles.refus.every((r) => /^(42501|22023) T18: /.test(r))).toBe(true);
    expect(nachher.alles).toEqual(vorher.alles);
  });
  it("③ mêmes droits, mêmes options ; le robot lit, anon et authenticated non", async () => {
    const ohneText = ({ def: _d, ...x }) => x;
    expect(ohneText(nachher.funktion)).toEqual(ohneText(vorher.funktion));
    for (const [rolle, darf] of [["sicherung_robot", true], ["anon", false], ["authenticated", false]]) {
      expect((await eins("select has_function_privilege($1, 'public.sicherung_export_scheibe(text,tid,integer)', 'execute') d", [rolle])).d, rolle).toBe(darf);
    }
  });
  it("④ rejouable ; le retour rend la définition d'avant ; puis de nouveau l'aller", async () => {
    await db.exec(MIG);
    expect(await funktion()).toEqual(nachher.funktion);
    await db.exec(INV); await db.exec(INV);
    expect(await funktion()).toEqual(vorher.funktion);
    expect(await aufrufe()).toBe(2);
    await db.exec(MIG);
    expect(await funktion()).toEqual(nachher.funktion);
  });
});
