// ============================================================
//  M02 · scripts/betrieb/m02-manifest-releve.sql (M3, bus t34p, 29.11) — les 225 écarts anciens du banc M02, en NOMBRES.
//   ① base rebâtie du dépôt, les 20 versions au registre : chaque version « posée telle quelle » (gleich = objekte),
//      225 objets en tout, aucun détail ; la colonne paie marque exactement les migrations de paie ;
//   ② une version absente du registre se lit registriert = false ;
//   ③ un objet réellement changé (une policy) se lit verschieden = 1, et son détail nomme sa section et l'objet ;
//      un objet supprimé se lit fehlt = 1 ;
//   ④ READ ONLY ; la requête de catalogue est EXACTEMENT celle de scripts/db-manifest.mjs ; aucun corps ne sort.
//  Base : la procédure de scripts/db-manifest.mjs (décor Supabase + toutes les migrations). DONNÉES INVENTÉES : aucune.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { MANIFEST_SQL } from "../../../scripts/db-manifest.mjs";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../../../scripts/lib/migrations-bootstrap.mjs";

const RACINE = process.cwd();
const SQL = fs.readFileSync(path.join(RACINE, "scripts/betrieb/m02-manifest-releve.sql"), "utf8");
const MIG = path.join(RACINE, "supabase/migrations");
const VERSIONEN = [...new Set([...SQL.matchAll(/^ {4}\('[^']+', '(\d{14})', '[0-9a-f]{32}', (?:true|false)\)/gm)].map((m) => m[1]))].sort();
const PAIE = ["20261128210000", "20261128250000", "20261128260000", "20261128400200", "20261128412000", "20261128420000"];
// 29.11.2026 (M9, M3 t39p B3) — LES OBJETS DU RELEVÉ QU'UNE MIGRATION D'APRÈS REDÉFINIT, nommés un à un avec leur fichier.
//  Le relevé est la photo du dépôt au 29.11 : un objet redéfini plus tard se lit « verschieden » sur sa version d'origine,
//  et c'est juste. Il doit être nommé ici (sinon ① rougit) ; une ligne dont le fichier ne le redéfinit plus rougit aussi (⑦).
const SPAETER_GEAENDERT = Object.freeze({
  // M9 (01.12) policies-initplan (décision M3) : 003800 passe les appels stables de ces deux policies en sous-select (InitPlan).   Rangées dans l'ordre du relevé (version, section, objet).
  "policy:kraftstoff_beleg_stellvertretend.kbs_select":
    { version: "20261127140000", datei: "20261201003800_policies_initplan_1201.sql", name: "kbs_select", art: "policy", tabelle: "kraftstoff_beleg_stellvertretend" },
  "koerper:kraftstoff_beleg_stellvertretend_protokollieren(p_aktion text, p_transaktion_id text, p_datei_id text, p_datei_name text, p_datei_groesse bigint, p_sha256 text, p_eingang text, p_begruendung text, p_eingang_am date, p_beleg_datum date, p_beleg_betrag numeric, p_liter numeric, p_abweichung_grund text)":
    { version: "20261127150000", datei: "20261129901700_kraftstoff_beleg_stellvertretend_berliner_tag.sql", name: "kraftstoff_beleg_stellvertretend_protokollieren" },
  "policy:kraftstoff_beleg_ablehnung.kba_select":
    { version: "20261128180000", datei: "20261201003800_policies_initplan_1201.sql", name: "kba_select", art: "policy", tabelle: "kraftstoff_beleg_ablehnung" },
});
const SPAETER_DETAIL = Object.entries(SPAETER_GEAENDERT).map(([id, x]) => ({ version: x.version, sektion: id.slice(0, id.indexOf(":")), objekt: id.slice(id.indexOf(":") + 1) }));
const spaeterIn = (v) => SPAETER_DETAIL.filter((d) => d.version === v).length;

let db;
const spiel = async () => (await db.exec(SQL)).filter((r) => Array.isArray(r.fields) && r.fields.length);
const nach = (rows) => Object.fromEntries(rows.map((r) => [r.version, r]));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  for (const f of await migrationsReihenfolge(MIG)) await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8"))));
  for (const v of VERSIONEN) await db.query("insert into supabase_migrations.schema_migrations (version) values ($1)", [v]);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("M02 · relevé des 225 écarts anciens (scripts/betrieb/m02-manifest-releve.sql)", () => {
  it("① dépôt rebâti, tout au registre : chaque version est posée telle quelle ; paie marquée", async () => {
    expect(VERSIONEN.length).toBe(20);
    const [summe, detail] = await spiel();
    expect(summe.fields.map((f) => f.name)).toEqual(["version", "registriert", "objekte", "gleich", "fehlt", "verschieden", "paie"]);
    expect(summe.rows.map((r) => r.version)).toEqual(VERSIONEN);
    for (const r of summe.rows) expect(r, r.version).toMatchObject({ registriert: true, gleich: r.objekte - spaeterIn(r.version), fehlt: 0, verschieden: spaeterIn(r.version) });
    expect(summe.rows.reduce((s, r) => s + r.objekte, 0)).toBe(225);
    expect(summe.rows.filter((r) => r.paie).map((r) => r.version)).toEqual(PAIE);
    expect(detail.rows).toEqual(SPAETER_DETAIL);
  });

  it("② une version absente du registre : registriert = false", async () => {
    await db.query("delete from supabase_migrations.schema_migrations where version = '20261127120000'");
    try {
      const z = nach((await spiel())[0].rows);
      expect(z["20261127120000"]).toMatchObject({ registriert: false, objekte: 48, gleich: 48 });
      expect(z["20261127140000"].registriert).toBe(true);
    } finally { await db.query("insert into supabase_migrations.schema_migrations (version) values ('20261127120000')"); }
  });

  it("③ un objet changé : verschieden = 1 et son détail ; un objet supprimé : fehlt = 1", async () => {
    await db.exec("begin");
    try {
      // M9 (01.12) policies-initplan : l'objet changé est un INDEX — les deux policies du relevé sont redéfinies par 003800
      // (déjà « verschieden » : les changer ne prouverait rien) (hier : alter policy kbs_select … using (false))
      await db.exec("drop index public.kbs_am_idx; create index kbs_am_idx on public.kraftstoff_beleg_stellvertretend (am)");
      await db.exec("drop index public.kba_am_idx");
      const [summe, detail] = await spiel();
      const z = nach(summe.rows);
      expect(z["20261127140000"]).toMatchObject({ verschieden: 1 + spaeterIn("20261127140000"), fehlt: 0, gleich: z["20261127140000"].objekte - 1 - spaeterIn("20261127140000") });
      expect(z["20261128180000"]).toMatchObject({ fehlt: 1, verschieden: spaeterIn("20261128180000") });
      expect(detail.rows).toEqual([{ version: "20261127140000", sektion: "index", objekt: "kbs_am_idx" }, ...SPAETER_DETAIL]);
    } finally { await db.exec("rollback"); }
    expect((await spiel())[1].rows).toEqual(SPAETER_DETAIL);
  });

  it("④ READ ONLY ; la requête du manifeste à l'identique ; aucun corps ne sort", async () => {
    // hors commentaires et hors chaînes (les noms de privilèges 'INSERT', 'DELETE'… de la requête de catalogue)
    const code = SQL.replace(/--.*$/gm, "").replace(/'(?:[^']|'')*'/g, "''");
    expect(code).toMatch(/^\s*begin transaction read only;/m);
    expect(code).toMatch(/^rollback;\s*$/m);
    expect(code).not.toMatch(/\b(insert|update|delete|drop|alter|create|grant|revoke|commit|truncate)\b/i);
    expect(SQL.split(MANIFEST_SQL.trim()).length - 1).toBe(2);
    const roh = JSON.stringify(await spiel());
    expect(roh).not.toMatch(/CHECK|CREATE|begin|select /i);
    await db.exec("begin transaction read only");
    await expect(db.exec("update supabase_migrations.schema_migrations set name = 'x'")).rejects.toThrow(/read-only/i);
    await db.exec("rollback");
  });

  it("⑤ la preuve (docs/m02/ecarts-anciens.json) et le relevé disent la même chose ; rien n'était différent au 25.11", () => {
    const preuve = JSON.parse(fs.readFileSync(path.join(RACINE, "docs/m02/ecarts-anciens.json"), "utf8"));
    const lignes = [...SQL.matchAll(/^ {4}\('([^']+)', '(\d{14})', '([0-9a-f]{32})', (true|false)\)/gm)].map((m) => m.slice(1).join("|"));
    const halb = lignes.slice(0, lignes.length / 2);
    expect(lignes.slice(lignes.length / 2)).toEqual(halb);   // les deux requêtes portent la même liste
    expect(preuve.anzahl).toBe(225);
    expect(halb).toEqual(preuve.objekte.map((o) => [o.id.replace(/'/g, "''"), o.version, o.depot_md5, String(o.paie)].join("|")));
    for (const o of preuve.objekte) {
      expect(o.vor_27_11_gleich_produktion, o.id).toBe(true);
      expect(o.migrationen.length, o.id).toBeGreaterThan(0);
      expect(o.version >= "20261127000000", o.id).toBe(true);
    }
    expect(JSON.stringify(preuve)).not.toMatch(/CHECK \(|CREATE |begin|select /i);
  });

  it("⑥ correction (M3 m02e) : 209 reportés à la valeur constatée ; les 16 de paie « akzeptiert » nommément, leur référence intacte", async () => {
    const { createHash } = await import("node:crypto");
    const md5 = (x) => createHash("md5").update(x, "utf8").digest("hex");
    const preuve = JSON.parse(fs.readFileSync(path.join(RACINE, "docs/m02/ecarts-anciens.json"), "utf8")).objekte;
    const prod = JSON.parse(fs.readFileSync(path.join(RACINE, "supabase/baseline/manifest-produktion.json"), "utf8")).schema;
    const abw = JSON.parse(fs.readFileSync(path.join(RACINE, "supabase/baseline/manifest-abweichungen.json"), "utf8"));
    const wert = (id) => { const i = id.indexOf(":"); return (prod[id.slice(0, i)] || {})[id.slice(i + 1)] ?? null; };
    const paie = preuve.filter((o) => o.paie); const sonst = preuve.filter((o) => !o.paie);
    expect([paie.length, sonst.length]).toEqual([16, 209]);
    for (const o of sonst) {
      if (SPAETER_GEAENDERT[o.id]) continue;   // redéfini plus tard : sa valeur de prod suit la migration d'après (⑦)
      expect(md5(wert(o.id) ?? ""), o.id).toBe(o.depot_md5);
      expect(abw.akzeptiert[o.id], o.id).toBeUndefined();
    }
    for (const o of paie) {
      expect(abw.akzeptiert[o.id], o.id).toMatch(/^paie, hors périmètre M3\/M9, état constaté identique le 29\.11/);
      expect(wert(o.id) === null ? null : md5(wert(o.id)), o.id).toBe(o.produktion_md5);   // ni reporté ni modifié
    }
    const spaeterVersion = (id) => SPAETER_GEAENDERT[id] && SPAETER_GEAENDERT[id].datei.slice(0, 14);
    for (const [v, ids] of Object.entries(abw.ausstehend)) if (Array.isArray(ids)) for (const o of preuve) if (spaeterVersion(o.id) !== v) expect(ids, v).not.toContain(o.id);
  });

  it("⑦ chaque objet redéfini plus tard est nommé avec un fichier qui le redéfinit vraiment, après sa version, et il est au relevé", () => {
    const preuve = JSON.parse(fs.readFileSync(path.join(RACINE, "docs/m02/ecarts-anciens.json"), "utf8")).objekte;
    for (const [id, x] of Object.entries(SPAETER_GEAENDERT)) {
      const o = preuve.find((p) => p.id === id);
      expect(o, id).toBeTruthy();
      expect(o.version, id).toBe(x.version);
      expect(x.datei.slice(0, 14) > x.version, x.datei).toBe(true);
      const t = fs.readFileSync(path.join(MIG, x.datei), "utf8").replace(/--.*$/gm, "");
      if (x.art === "policy") expect(t, x.datei).toMatch(new RegExp(`alter\\s+policy\\s+${x.name}\\s+on\\s+public\\.${x.tabelle}\\s`, "i"));   // M9 (01.12) policies-initplan : une policy redéfinie par ALTER POLICY (hier : fonctions seules)
      else expect(t, x.datei).toMatch(new RegExp(`create\\s+or\\s+replace\\s+function\\s+public\\.${x.name}\\s*\\(`, "i"));
    }
  });
});
