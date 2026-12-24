// ============================================================
//  12.11.2026 · SMART · LE BOUTON « ASSISTENT KI » (20261113432960) — BANC SERVEUR.
//  Sous un vrai Postgres (PGlite) : toutes les migrations du dépôt, le seed, les droits
//  de PRODUCTION (supabase/baseline/rollenrechte-produktion.json), puis 432960 rejouée
//  comme à son premier passage en prod. Seize profils (un compte par valeur de l'enum
//  `rolle`), plus anon. DONNÉES INVENTÉES.
//   ① AUS (smart.ki_knopf absent, défaut) : 42501 pour les 16 et anon, read_from inchangé ;
//   ② lire : les 16 lisent la même carte qu'avant (rien ne change pour la lecture) ;
//   ③ EIN : administrator et geschaeftsfuehrung écrivent (aus puis an) : read_from exact,
//      autres clés gardées, UNE ligne event_log « smart.ki_schalter » par geste ;
//      les 14 autres → 42501, read_from inchangé, aucune ligne ;
//   ④ anon → 42501 (exécution révoquée) ; p_an null → 22023 ;
//   ⑤ le droit est LU (Rechte-Editor) : donné au teamleiter → passe, retiré → 42501 ;
//   ⑥ catalogue serveur = catalogue client ; semis : les deux rôles seulement ;
//      un second passage ne rend pas un droit retiré.
//  Mutants tués : garde de l'interrupteur retirée (①), garde du droit retirée (③),
//  droit en dur (⑤), semis élargi (⑥), log oublié (③).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { rechteKatalog } from "../../lib/rechteKatalog.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

export const MIG = "20261113432960_smart_ki_schalter.sql";
const S1_EIN = "20261103180290_s1_schalter_ein.sql";
// WILY-1224 : en production 432960 passe d'abord, 007200 renomme ensuite ; rejouer 432960 seul remettrait l'ancien texte au catalogue.
const WILY = "20261224007200_wily_name_1224.sql";
const RECHT = "sonder.josan_ki";
const SCHREIBER = ["administrator", "geschaeftsfuehrung"];
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000042060${String(i).padStart(2, "0")}`;
const K = Object.fromEntries(ROLLEN.map((r, i) => [r, { sub: uid(i + 1), rolle: r, email: `${r}@ki-knopf.test` }]));

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(k, fn) {
  const claims = k ? { sub: k.sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(k ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const setzen = (k, an) => als(k, () => db.query("select public.smart_ki_setzen($1) r", [an]))
  .then((x) => ({ ok: true, karte: x.rows[0].r }), (e) => ({ ok: false, code: e.code }));
const karte = async () => (await q("select value v from public.app_config where key = 'read_from'"))[0]?.v;
const logs = async (k) => (await q("select typ, tabelle, akteur::text a, payload from public.event_log where typ = 'smart.ki_schalter'"
  + (k ? " and akteur = $1 order by am, id" : " order by am, id"), k ? [k.sub] : undefined));
const rollenMitRecht = async () => (await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [RECHT])).map((x) => x.r);
const roh = async (sql, p) => { await db.exec("set session_replication_role = replica"); try { return await q(sql, p); } finally { await db.exec("set session_replication_role = origin"); } };
const knopf = (wert) => (wert == null
  ? roh("update public.app_config set value = value - 'smart.ki_knopf' where key = 'read_from'")
  : roh("update public.app_config set value = value || jsonb_build_object('smart.ki_knopf', $1::text) where key = 'read_from'", [wert]));

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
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
  // le premier passage de 432960 en prod : le catalogue ne connaît pas encore le droit
  await q("delete from public.rechte_katalog where recht = $1", [RECHT]);
  await spielen(db, MIG);
  await spielen(db, WILY);
  for (const k of Object.values(K)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    if (k.rolle === "mitarbeiter") {
      await q("insert into public.profiles (id, email, role, name, aktiv) values ($1, $2, 'mitarbeiter', $3, true)", [k.sub, k.email, k.rolle]);
    } else {
      await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', $3, $4, true)", [k.sub, k.email, ROLLE_ZU_DROLE[k.rolle], k.rolle]);
    }
  }
  await roh("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await roh("update public.app_config set value = (case when jsonb_typeof(value) = 'object' then value else '{}'::jsonb end) || '{\"andere.kollegin\": \"ein\", \"smart.ziele_44\": \"ein\"}'::jsonb where key = 'read_from'");
  await knopf(null);
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("① AUS (smart.ki_knopf absent) : rien ne change", () => {
  it("les 16 profils et anon → 42501, dans les deux sens ; read_from inchangé ; aucune ligne de journal", async () => {
    const vorher = await karte();
    expect(vorher["smart.ki_knopf"]).toBeUndefined();
    expect(ROLLEN).toHaveLength(16);
    for (const k of [...Object.values(K), null]) for (const an of [true, false]) {
      expect([k ? k.rolle : "anon", an, await setzen(k, an)]).toEqual([k ? k.rolle : "anon", an, { ok: false, code: "42501" }]);
    }
    expect(await karte()).toEqual(vorher);
    expect(await logs()).toEqual([]);
  });
  it("« aus » ou toute autre valeur que « ein » : toujours AUS", async () => {
    for (const w of ["aus", "an", "EIN", ""]) {
      await knopf(w);
      expect(await setzen(K.administrator, false)).toEqual({ ok: false, code: "42501" });
    }
    await knopf(null);
    expect(await logs()).toEqual([]);
  });
});

describe("② lire : la carte se lit comme avant", () => {
  it("chacun des 16 profils lit la même chose qu'aujourd'hui (la migration n'ouvre ni ne ferme aucune lecture)", async () => {
    const soll = await karte();
    for (const k of Object.values(K)) {
      const r = await als(k, () => db.query("select value v from public.app_config where key = 'read_from'")).then((x) => x.rows, (e) => e.code);
      // la lecture d'app_config est celle de la prod : soit la carte entière, soit rien (RLS) — jamais une carte modifiée
      if (Array.isArray(r) && r.length) expect([k.rolle, r[0].v]).toEqual([k.rolle, soll]);
      else expect([k.rolle, Array.isArray(r) ? r : "refus"]).toEqual([k.rolle, Array.isArray(r) ? [] : "refus"]);
    }
  });
});

describe("③ EIN : les deux seuls profils écrivent", () => {
  it("administrator et geschaeftsfuehrung : aus puis an, read_from exact, autres clés gardées, une ligne par geste", async () => {
    await knopf("ein");
    const basis = await karte();
    expect(basis["smart.kein_modell"]).toBeUndefined();
    for (const r of SCHREIBER) {
      const k = K[r];
      const aus = await setzen(k, false);
      expect([r, aus]).toEqual([r, { ok: true, karte: { ...basis, "smart.kein_modell": "ein" } }]);
      expect(await karte()).toEqual({ ...basis, "smart.kein_modell": "ein" });
      const an = await setzen(k, true);
      expect([r, an]).toEqual([r, { ok: true, karte: basis }]);
      expect(await karte()).toEqual(basis);
      const l = await logs(k);
      expect([r, l]).toEqual([r, [
        { typ: "smart.ki_schalter", tabelle: "app_config", a: k.sub, payload: { vorher: null, nachher: "ein", von: k.sub } },
        { typ: "smart.ki_schalter", tabelle: "app_config", a: k.sub, payload: { vorher: "ein", nachher: null, von: k.sub } },
      ]]);
      const [z] = await q("select geaendert_von::text v from public.app_config where key = 'read_from'");
      expect(z.v).toBe(k.sub);
    }
    expect(await logs()).toHaveLength(4);
  });
  it("les 14 autres profils → 42501 dans les deux sens ; read_from inchangé ; aucune ligne", async () => {
    const vorher = await karte(); const n = (await logs()).length;
    const andere = ROLLEN.filter((r) => !SCHREIBER.includes(r));
    expect(andere).toHaveLength(14);
    for (const r of andere) for (const an of [false, true]) {
      expect([r, an, await setzen(K[r], an)]).toEqual([r, an, { ok: false, code: "42501" }]);
    }
    expect(await karte()).toEqual(vorher);
    expect(await logs()).toHaveLength(n);
  });
  it("un compte inactif perd le geste", async () => {
    await roh("update public.profiles set aktiv = false where id = $1", [K.geschaeftsfuehrung.sub]);
    expect(await setzen(K.geschaeftsfuehrung, false)).toEqual({ ok: false, code: "42501" });
    await roh("update public.profiles set aktiv = true where id = $1", [K.geschaeftsfuehrung.sub]);
  });
});

describe("④ anon et entrées", () => {
  it("anon → 42501 (exécution révoquée) ; authenticated a le droit d'exécuter", async () => {
    expect(await setzen(null, true)).toEqual({ ok: false, code: "42501" });
    const [p] = await q("select has_function_privilege('anon', 'public.smart_ki_setzen(boolean)', 'execute') a, has_function_privilege('authenticated', 'public.smart_ki_setzen(boolean)', 'execute') u");
    expect(p).toEqual({ a: false, u: true });
  });
  it("p_an null → 22023, rien n'est écrit", async () => {
    const vorher = await karte();
    expect(await setzen(K.administrator, null)).toEqual({ ok: false, code: "22023" });
    expect(await karte()).toEqual(vorher);
  });
});

describe("⑤ le droit est LU (Rechte-Editor), pas un nom de rôle", () => {
  it("donné au teamleiter → passe ; retiré → 42501", async () => {
    await q("insert into public.role_permissions (rolle, permission) values ('teamleiter', $1)", [RECHT]);
    expect((await setzen(K.teamleiter, true)).ok).toBe(true);
    await q("delete from public.role_permissions where rolle = 'teamleiter' and permission = $1", [RECHT]);
    expect(await setzen(K.teamleiter, true)).toEqual({ ok: false, code: "42501" });
    expect(await rollenMitRecht()).toEqual(SCHREIBER);
  });
});

describe("⑥ catalogue et semis", () => {
  it("semis du premier passage : les deux rôles seulement", async () => {
    expect(await rollenMitRecht()).toEqual(SCHREIBER);
  });
  it("catalogue serveur = catalogue client ; master inamovible", async () => {
    const [z] = await q("select art, gruppe, label, erklaerung, standard, unentziehbar from public.rechte_katalog where recht = $1", [RECHT]);
    const c = rechteKatalog().find((e) => e.recht === RECHT);
    expect(c).toBeTruthy();
    expect(z).toMatchObject({ art: "sonder", gruppe: c.gruppe, label: c.label, erklaerung: c.erklaerung });
    expect([...z.standard].sort()).toEqual([...c.standard].sort());
    expect([...c.standard].sort()).toEqual(SCHREIBER.map((r) => ROLLE_ZU_DROLE[r]).sort());
    expect(z.unentziehbar).toEqual(["master"]);
  });
  it("un second passage ne rend pas un droit retiré, et ne change pas read_from", async () => {
    const vorher = await karte();
    await q("delete from public.role_permissions where rolle = 'geschaeftsfuehrung' and permission = $1", [RECHT]);
    await spielen(db, MIG);
    expect(await rollenMitRecht()).toEqual(["administrator"]);
    await q("insert into public.role_permissions (rolle, permission) values ('geschaeftsfuehrung', $1)", [RECHT]);
    expect(await karte()).toEqual(vorher);
  });
  it("la migration ne pose aucun déclencheur et ne touche pas app_state", () => {
    const s = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(s).not.toMatch(/create\s+(or\s+replace\s+)?trigger/i);
    expect(s).not.toMatch(/app_state/i);
    expect(s).not.toMatch(/\bdelete\s+from\b/i);
    expect(s).toMatch(/revoke all on function public\.smart_ki_setzen\(boolean\) from public, anon;/);
  });
});

describe("⑦ la fiche docs/schalter/smart-ki-knopf.md", () => {
  it("Zählung, Umlegen, Zurück : une ligne SQL chacun, rejouées ici", async () => {
    const fiche = fs.readFileSync(path.join(process.cwd(), "docs/schalter/smart-ki-knopf.md"), "utf8");
    const block = (titel) => {
      const ab = fiche.indexOf("## " + titel);
      const m = /```sql\n([^\n]+)\n```/.exec(fiche.slice(ab));
      expect(ab, titel).toBeGreaterThan(-1);
      return m[1];
    };
    await knopf(null);
    const [z0] = await q(block("Zählung"));
    expect(z0).toMatchObject({ knopf: null, rollen: 2 });
    expect((await q(block("Umlegen")))[0]).toEqual({ v: "ein" });
    expect((await setzen(K.administrator, false)).ok).toBe(true);
    await q(block("Zurück"));
    expect((await karte())["smart.ki_knopf"]).toBeUndefined();
    expect(await setzen(K.administrator, true)).toEqual({ ok: false, code: "42501" });
    expect((await karte())["smart.kein_modell"]).toBe("ein");
    await roh("update public.app_config set value = value - 'smart.kein_modell' where key = 'read_from'");
  });
});
