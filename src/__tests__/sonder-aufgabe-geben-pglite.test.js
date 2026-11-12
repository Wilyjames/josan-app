// ============================================================
//  07.11.2026 · sonder.aufgabe_geben (20261108210000) — BANC SERVEUR.
//  Décision de le propriétaire (8ost, 2) : « Aufgabe geben » est un vrai droit serveur.
//  Relecteur : C.aud-droits. OBJET D'ACCÈS NEUF : la garde de
//  dispo_nachricht_senden sur l'art « aufgabe ».
//
//  Base : toutes les migrations du dépôt, droits de PRODUCTION
//  (supabase/baseline/rollenrechte-produktion.json), puis 210000 rejouée comme à
//  son premier passage en prod (le catalogue ne connaît pas encore le droit).
//  Mutants tués : ① garde retirée (un rôle hors liste enverrait une Aufgabe) ;
//  ② semis élargi (un rôle hors liste recevrait le droit) ; ③ droit lu en dur
//  (le retrait ou l'octroi par l'administrateur ne changerait rien).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";
import { AUFGABE_GEBER } from "../modules/dispoteam/logic.js";
import { rechteKatalog } from "../lib/rechteKatalog.js";
import { DROLE_ZU_ROLLE } from "../lib/rechteSpeicher.js";

const MIG = "20261108210000_sonder_aufgabe_geben.sql";
const S1_EIN = "20261103180290_s1_schalter_ein.sql";
const uid = (i) => `00000000-0000-4000-8000-0000021000${String(i).padStart(2, "0")}`;
const DROLES = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
const K = Object.fromEntries(DROLES.map((d, i) => [d, { sub: uid(i + 1), drole: d, email: `${d}@aufgabe.test` }]));
const KEY = "state:dispomsgs";
const ARTEN_OHNE_AUFGABE = ["nachricht", "frage", "empfehlung", "verweis", "erinnerung", "audio"];
const SOLL_ROLLEN = ["administrator", "geschaeftsfuehrung", "teamleiter"];

let db; let n = 0;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(k, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const senden = (k, art) => als(k, async () => {
  const msg = { id: `m${++n}`, art, to: [K.einsatzleiter.email], toIds: [K.einsatzleiter.sub], titel: "T", text: "Text " + art };
  try { await q("select public.dispo_nachricht_senden($1::jsonb)", [JSON.stringify(msg)]); return "ok"; }
  catch (e) { return /42501|Keine Berechtigung/.test(String(e.message)) || e.code === "42501" ? "verweigert" : "fehler: " + e.message; }
});
const rollenMitRecht = async () => (await q("select rolle::text r from public.role_permissions where permission = 'sonder.aufgabe_geben' order by 1")).map((x) => x.r);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f !== S1_EIN) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await q("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  // le premier passage de 210000 en prod : le catalogue ne connaît pas encore le droit
  await q("delete from public.rechte_katalog where recht = 'sonder.aufgabe_geben'");
  await spielen(db, MIG);
  for (const k of Object.values(K)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'disposition', $3, $4)", [k.sub, k.email, k.drole, k.drole]);
  }
  await q("insert into public.app_state (key, value, version) values ($1, '[]', 1) on conflict (key) do update set value = '[]'", [KEY]);
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("sonder.aufgabe_geben · le semis (210000, premier passage sur les droits de prod)", () => {
  it("① exactement les trois rôles d'aujourd'hui — rien de plus (mutant « semis élargi » tué)", async () => {
    expect(await rollenMitRecht()).toEqual(SOLL_ROLLEN);
    expect(SOLL_ROLLEN).toEqual([...AUFGABE_GEBER].map((d) => DROLE_ZU_ROLLE[d]).sort());
  });
  it("② le catalogue serveur = le catalogue du code, standard = AUFGABE_GEBER", async () => {
    const [z] = await q("select art, gruppe, label, erklaerung, standard, unentziehbar from public.rechte_katalog where recht = 'sonder.aufgabe_geben'");
    const c = rechteKatalog().find((e) => e.recht === "sonder.aufgabe_geben");
    expect(z).toMatchObject({ art: "sonder", gruppe: c.gruppe, label: c.label, erklaerung: c.erklaerung });
    expect([...z.standard].sort()).toEqual([...c.standard].sort());
    expect([...c.standard].sort()).toEqual([...AUFGABE_GEBER].sort());
    expect(z.unentziehbar).toEqual(["master"]);
  });
  it("③ un second passage ne rend pas un droit retiré entre-temps", async () => {
    await q("delete from public.role_permissions where rolle = 'teamleiter' and permission = 'sonder.aufgabe_geben'");
    await spielen(db, MIG);
    expect(await rollenMitRecht()).toEqual(["administrator", "geschaeftsfuehrung"]);
    await q("insert into public.role_permissions (rolle, permission) values ('teamleiter', 'sonder.aufgabe_geben')");
  });
});

describe("sonder.aufgabe_geben · la garde de dispo_nachricht_senden (objet d'accès neuf)", () => {
  it("④ chefin, teamleiter, master envoient une Aufgabe", async () => {
    for (const d of AUFGABE_GEBER) expect([d, await senden(K[d], "aufgabe")]).toEqual([d, "ok"]);
  });
  it("⑤ les 12 autres profils Dispo : Aufgabe REFUSÉE (mutant « garde retirée » tué), rien n'est écrit", async () => {
    const vorher = (await q("select value v from public.app_state where key = $1", [KEY]))[0].v;
    for (const d of DROLES.filter((x) => !AUFGABE_GEBER.includes(x))) expect([d, await senden(K[d], "aufgabe")]).toEqual([d, "verweigert"]);
    expect((await q("select value v from public.app_state where key = $1", [KEY]))[0].v).toEqual(vorher);
  });
  it("⑥ aucune écriture légitime existante ne casse : les 15 profils envoient toutes les autres arts", async () => {
    const kaputt = [];
    for (const d of DROLES) for (const art of [...ARTEN_OHNE_AUFGABE, null]) {
      const r = await senden(K[d], art);
      if (r !== "ok") kaputt.push(`${d}/${art}: ${r}`);
    }
    expect(kaputt).toEqual([]);
  });
  it("⑦ le droit est LU (mutant « liste en dur » tué) : retiré au teamleiter → refus ; accordé à l'einsatzleiter → accord", async () => {
    await q("delete from public.role_permissions where rolle = 'teamleiter' and permission = 'sonder.aufgabe_geben'");
    expect(await senden(K.teamleiter, "aufgabe")).toBe("verweigert");
    expect(await senden(K.teamleiter, "nachricht")).toBe("ok");
    await q("insert into public.role_permissions (rolle, permission) values ('einsatzleiter', 'sonder.aufgabe_geben')");
    expect(await senden(K.einsatzleiter, "aufgabe")).toBe("ok");
    await q("delete from public.role_permissions where rolle = 'einsatzleiter' and permission = 'sonder.aufgabe_geben'");
    await q("insert into public.role_permissions (rolle, permission) values ('teamleiter', 'sonder.aufgabe_geben')");
    expect(await rollenMitRecht()).toEqual(SOLL_ROLLEN);
  });
});

describe("sonder.aufgabe_geben · le corps de la fonction", () => {
  it("⑧ = 20261106150400 à l'identique, plus la seule garde (rien d'autre ne bouge)", () => {
    const fn = (f) => {
      const s = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", f), "utf8");
      return s.slice(s.indexOf("create or replace function public.dispo_nachricht_senden(p_msg jsonb)"),
        s.indexOf("grant execute on function public.dispo_nachricht_senden(jsonb)"));
    };
    const alt = fn("20261106150400_dispoteam_dispomsgs_garde.sql"), neu = fn(MIG);
    const garde = /\n {2}-- 20261108210000 · sonder\.aufgabe_geben[^\n]*\n[^\n]*\n {2}if v_art = 'aufgabe' and not public\.hat_recht\('sonder\.aufgabe_geben'\) then\n[^\n]*42501';\n {2}end if;/;
    expect(neu).toMatch(garde);
    expect(neu.replace(garde, "")).toBe(alt);
  });
});
