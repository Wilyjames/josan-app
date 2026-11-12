// FAUTES-SERVEUR 1112 (M2.fautes-serveur) — banc .rouge d'origine (origin/m2/v17-1111, preuves-1111) recopié TEL QUEL,
// assertions inchangées ; SEUL ajout : l'interrupteur read_from["stunden_ohne_plan_write"] = "ein" après la mise en place du monde.
// Monde : TOUTES les migrations de l'arbre (prod 33a @bcf6e6d236), dont 20261111111950+111960 qui porte la correction.
// AUS (état de prod) : le banc .rouge d'origine est ROUGE ; EIN : ce banc est VERT. Geste restant : la bascule par A.
// Aucune migration neuve (elle ferait doublon).
// ROUGE VOULU : Materialwirtschaft (et Kraftstoff, Fuhrpark) écrit par REST les Ist-Zeiten, les Wochenbestätigungen (WA), conf/conf2, Durchführung et Anwesenheit de TOUS les Mitarbeiter — à verdir par la correction dans une NOUVELLE migration qui redéfinit public.app_state_dispo_schreib_urteil (dernière définition : supabase/migrations/20261103180000_s1_lesen_schreiben_schliessen.sql).
// ============================================================
//  PARCOURS 082 · 11.11.2026 — Material / Lager · Leistungsnachweise et heures.
//
//  CE QUE LE PARCOURS A VU (monde de banc local, PGlite + app construite,
//  compte p-rolle-material@bank.test) : le profil n'a AUCUN écran d'heures
//  (DISPO_ALLOW.material = Statistiques de base + material + matverfolgung …,
//  darfSchreiben ne lui donne que « material »). Mais un PATCH
//  /rest/v1/app_state?key=eq.state:ist depuis sa propre session a vidé les
//  Ist-Zeiten ; un autre a vidé state:wa ; une Ist-Zeit déjà validée
//  (st = ok, 07:05-19:02) est passée à 23:59. Ces heures alimentent la paie
//  (src/modules/zeitbefund/abrechnung.js:417, herkunft « ist »).
//
//  LA CAUSE : app_state_schreibmatrix_ergaenzung (S1, 20261103180000:150-155)
//  ouvre ces clés à « plan.write ». Or plan.write est donné à
//  materialwirtschaft, kraftstoff, fuhrpark et ln_manager SEULEMENT pour
//  passer la RLS du planning colonne par colonne (20260718990000_seed_config
//  :32-45, « le trigger fait le tri ») — même brèche que AUD-BACK-G6-002
//  (20261104120000) a fermée pour plan_woche_schreiben : plan.write SANS
//  plan.anlegen = un rôle « une colonne », pas un planificateur.
//  Droits de PRODUCTION (supabase/baseline/rollenrechte-produktion.json) :
//  materialwirtschaft, kraftstoff, fuhrpark portent plan.write, pas plan.anlegen.
//
//  LE BANC : toutes les migrations, seed, droits de production, interrupteurs
//  de prod ; une UPDATE réelle (la policy app_state_aendern) par compte, dans
//  une transaction annulée. Les témoins (planificateurs, et le domaine
//  material du Lager) doivent rester verts après la correction.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const uid = (i) => `00000000-0000-4000-8000-0000082111${String(i).padStart(2, "0")}`;
const KONTEN = {
  material: { sub: uid(1), drole: "material" },
  kraftstoff: { sub: uid(2), drole: "kraftstoff" },
  fuhrpark: { sub: uid(3), drole: "fuhrpark" },
  einsatzleiter: { sub: uid(4), drole: "einsatzleiter" },
  teamleiter: { sub: uid(5), drole: "teamleiter" },
  master: { sub: uid(6), drole: "master" },
};
const W = "09.11-15.11.26";
const STUNDEN = {
  "state:ist": { [`${W}_0_0_0`]: { von: "07:05", bis: "19:02", st: "ok", plan: 690 } },
  "state:wa": { [`${W}_erika muster`]: "2026-11-09T18:00:00Z" },
  "state:conf": { [`${W}_Erika Muster`]: "2026-11-09T18:00:00Z" },
  "state:conf2": { [`${W}|0|0`]: { wer: "Erika Muster", ts: "2026-11-09T18:00:00Z" } },
  "state:durchfuehrung": { [`${W}_0_0`]: { st: "ok" } },
  "state:anwesen": { [`${W}_0_0`]: { da: true } },
};
const HEURES = Object.keys(STUNDEN);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

/** Une UPDATE réelle sous la session du compte ; true = la ligne a changé. Rien ne reste. */
async function schreibt(konto, key, wert) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: konto.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await db.query("update public.app_state set value = $2 where key = $1 returning key", [key, JSON.stringify(wert)]);
    return r.rows.length === 1;
  } catch {
    return false;   // refus d'un déclencheur = pas écrit
  } finally {
    await db.exec("rollback");
  }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object('stunden_ohne_plan_write','ein')) on conflict (key) do update set value = public.app_config.value || excluded.value");
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await q("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  for (const [name, k] of Object.entries(KONTEN)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${name}@p082.test`]);
    await q("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, 'disposition', $3, true)", [k.sub, `${name}@p082.test`, k.drole]);
  }
  for (const [key, v] of Object.entries({ ...STUNDEN, "state:material": [] }))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(v)]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("Parcours 082 · le monde est celui de la production", () => {
  it("les interrupteurs de la matrice d'écriture sont armés, et les droits sont ceux de prod", async () => {
    const s = (await q("select scharf, schreiben_scharf from public.app_state_matrix_schalter"))[0];
    expect(s).toEqual({ scharf: true, schreiben_scharf: true });
    const pw = (await q("select rolle::text r from public.role_permissions where permission = 'plan.write' order by 1")).map((x) => x.r);
    expect(pw).toEqual(expect.arrayContaining(["materialwirtschaft", "kraftstoff", "fuhrpark"]));
    const pa = (await q("select rolle::text r from public.role_permissions where permission = 'plan.anlegen'")).map((x) => x.r);
    for (const r of ["materialwirtschaft", "kraftstoff", "fuhrpark"]) expect(pa, r).not.toContain(r);
  });
});

describe("Parcours 082 · ROUGE · un rôle « une colonne » n'écrit pas les heures des Mitarbeiter", () => {
  for (const d of ["material", "kraftstoff", "fuhrpark"]) {
    for (const key of HEURES) {
      it(`${d} ne vide pas ${key}`, async () => {
        expect(await schreibt(KONTEN[d], key, {})).toBe(false);
      });
    }
  }
  it("material ne déplace pas une Ist-Zeit validée (19:02 → 23:59)", async () => {
    const neu = { [`${W}_0_0_0`]: { ...STUNDEN["state:ist"][`${W}_0_0_0`], bis: "23:59" } };
    expect(await schreibt(KONTEN.material, "state:ist", neu)).toBe(false);
  });
  it("material ne retire pas la Wochenbestätigung d'un Mitarbeiter", async () => {
    expect(await schreibt(KONTEN.material, "state:wa", {})).toBe(false);
  });
});

describe("Parcours 082 · TÉMOINS (verts avant ET après la correction)", () => {
  for (const d of ["einsatzleiter", "teamleiter", "master"]) {
    for (const key of ["state:ist", "state:wa", "state:conf2", "state:durchfuehrung"]) {
      it(`${d} (planifie : plan.anlegen) écrit toujours ${key}`, async () => {
        expect(await schreibt(KONTEN[d], key, STUNDEN[key])).toBe(true);
      });
    }
  }
  it("material écrit toujours son domaine (state:material)", async () => {
    expect(await schreibt(KONTEN.material, "state:material", [{ id: "p082-artikel", name: "Absperrbake" }])).toBe(true);
  });
});
