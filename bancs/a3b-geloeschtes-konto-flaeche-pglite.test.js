// ============================================================
//  AUDIT-DROITS A3 bis (relecture admin-a3) — LA SURFACE ENTIÈRE d'un compte supprimé dont
//  le jeton est encore valable : chaque table lisible par `authenticated` (RLS), et chaque
//  fonction qui lit encore le claim (jwt_rolle / user_role) sans passer par aktuelle_rollen.
//  Oracle : la GF supprimée + claim user_role=geschaeftsfuehrung ne voit PAS PLUS qu'un
//  uid inconnu SANS claim (aucun droit). Données inventées.
// ============================================================
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "./_welt.js";

let db;
beforeAll(async () => { db = await weltAufbauen(); }, 600000);
afterAll(async () => db && db.close());

const FREMD = "00000000-0000-4000-8000-0000000000ff";
async function sitzung(sub, claims, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated", ...claims })]);
  await db.exec("set role authenticated");
  try { return await fn(); }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
async function tabellen() {
  return (await db.query(`select c.relname from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relkind in ('r','v','p') and has_table_privilege('authenticated', c.oid, 'select') order by 1`)).rows.map((r) => r.relname);
}
async function zaehlen(liste) {
  const out = {};
  for (const t of liste) {
    try { out[t] = Number((await db.query(`select count(*)::int n from public."${t}"`)).rows[0].n); }
    catch (e) { out[t] = "ERR"; }
  }
  return out;
}

it("mesure : fonctions qui lisent le claim sans aktuelle_rollen", async () => {
  const r = (await db.query(`select p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace
     where n.nspname='public' and (p.prosrc ~ 'jwt_rolle\\(' or p.prosrc ~ 'user_role')
       and p.proname not in ('aktuelle_rollen','jwt_rolle','custom_access_token_hook')
       and has_function_privilege('authenticated', p.oid, 'execute') order by 1`)).rows.map((x) => x.proname);
  process.stdout.write("\n"+["[a3b] claim hors aktuelle_rollen, exécutables par authenticated :", JSON.stringify(r)].join(" ")+"\n");
  expect(Array.isArray(r)).toBe(true);
});

it("A3 bis : la GF supprimée (jeton valable) ne lit aucune ligne de plus qu'un inconnu sans claim", async () => {
  const liste = await tabellen();
  const vorher = await sitzung(KONTEN.chefin.sub, { user_role: "geschaeftsfuehrung" }, () => zaehlen(liste));
  await db.exec("set session_replication_role = replica");
  await db.query("delete from public.profiles where id = $1", [KONTEN.chefin.sub]);
  await db.exec("set session_replication_role = origin");
  // le trigger ENABLE ALWAYS doit avoir tracé la suppression même en mode réplica
  expect((await db.query("select count(*)::int n from public.konto_geloescht where uid = $1", [KONTEN.chefin.sub])).rows[0].n).toBe(1);
  const geloescht = await sitzung(KONTEN.chefin.sub, { user_role: "geschaeftsfuehrung" }, () => zaehlen(liste));
  const leer = await sitzung(FREMD, {}, () => zaehlen(liste));
  const mehr = liste.filter((t) => geloescht[t] !== "ERR" && leer[t] !== "ERR" && geloescht[t] > leer[t]).map((t) => `${t}:${leer[t]}→${geloescht[t]}`);
  const sichtbarVorher = liste.filter((t) => typeof vorher[t] === "number" && vorher[t] > 0).length;
  process.stdout.write("\n"+[`[a3b] ${liste.length} tables ; GF active voit ${sichtbarVorher} tables non vides ; en plus pour la GF supprimée :`, JSON.stringify(mehr)].join(" ")+"\n");
  expect(sichtbarVorher).toBeGreaterThan(5);   // témoin : la GF active voit bien quelque chose
  expect(mehr).toEqual([]);
});
