// ============================================================
//  AUDIT 05.11.2026 · LOT E9 · AUD-BACK-G6-013 — les 4 CHECK … NOT VALID
//  de 20261105090000_audit_e9_status_check_4.sql (docs/BUSINESS-AUDIT-20261104-E9).
//
//  La preuve, sur le schéma COMPLET (toutes les migrations avant E9) :
//   ① chaque contrainte existe, NOT VALID, et sa définition est EXACTEMENT
//     celle que compte le script lecture seule (scripts/status-check-e9-trocken.mjs) ;
//   ② une ligne hors liste posée AVANT la migration survit (NOT VALID), le
//     script la compte, et seule sa modification est refusée ;
//   ③ chaque valeur de la liste passe, une valeur hors liste est refusée
//     (23514), NULL comme décidé ;
//   ④ les listes = les constantes des écrivains client (import réel / source).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { PRUEFUNGEN, trockenSql, validateSql } from "../../../scripts/status-check-e9-trocken.mjs";
import { FG_PROBLEM_TYPEN } from "../../modules/fahrgemeinschaft/repository.js";
import { KASKADE_ART_BAUSTELLE } from "../../lib/baustelleCascade.js";
import { PERIODEN } from "../../modules/dokumentation/logic.js";

const E9 = "20261105090000_audit_e9_status_check_4.sql";
const ROOT = process.cwd();
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const fehler = (p) => p.then(() => null, (e) => ({ code: e.code, message: String(e.message || e) }));
const P = Object.fromEntries(PRUEFUNGEN.map((p) => [p.tabelle, p]));
// 15.11.2026 · train 41 · VW-05 part 3 — LE SCRIPT PORTE LA RÈGLE COURANTE, CE BANC
// JUGE L'ÉTAT DE 20261105090000. Depuis la migration 20261113433312, la liste de
// kaskaden.art compte DEUX arts ('mitarbeiter_entfernt' s'ajoute), et
// status-check-e9-trocken.mjs les porte tous les deux : une règle en SQL = la même
// en JS. Mais ce banc-ci ne joue les migrations que JUSQU'À 090000 : à cet état-là,
// la contrainte posée n'admet encore que 'baustelle_geloescht'. Les deux vérités
// cohabitent, et il faut les distinguer au lieu de les confondre — sinon le banc
// mesurerait le script au lieu de mesurer la base.
const BEI_090000 = Object.freeze({ kaskaden: { werte: ["baustelle_geloescht"], ausdruck: "art is null or art in ('baustelle_geloescht')" } });
const alsPose = (p) => ({ ...p, ...(BEI_090000[p.tabelle] || {}) });
let nr = 0;
const id = () => `e9-${++nr}`;

/** Insère une ligne où la colonne contrôlée vaut `wert`. */
function zeile(tabelle, wert) {
  switch (tabelle) {
    case "fahrgemeinschaft_probleme":
      return db.query(`insert into public.fahrgemeinschaft_probleme (source_key, typ, beschreibung) values ($1, $2, $3)`, [id(), wert, "E9 " + id()]);
    case "kaskaden":
      return db.query(`insert into public.kaskaden (kaskade_id, art, source_key, offen) values ($1, $2, $3, false)`, [id(), wert, id()]);
    case "lohn_exporte":
      return db.query(`insert into public.lohn_exporte (schluessel, typ, art, source_key) values ($1, 'CSV', $2, $3)`, [id(), wert, id()]);
    case "dokumentationen":
      return db.query(`insert into public.dokumentationen (nummer, schluessel_linie, abteilung_id, art, schluessel, fingerprint)
        values ('DOK-E9', $1, 'el', $2, '2026-11', $3)`, [id(), wert, id()]);
    default: throw new Error("table inconnue " + tabelle);
  }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  const iE9 = alle.indexOf(E9);
  expect(iE9, "E9 dans supabase/migrations").toBeGreaterThan(-1);
  for (const f of alle.slice(0, iE9)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  for (const p of PRUEFUNGEN) await zeile(p.tabelle, "E9-alt-hors-liste");   // ② posées AVANT
  await spielen(db, E9);
  await spielen(db, E9);   // rejouable
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("① les 4 contraintes", () => {
  it("existent, NOT VALID, une seule fois chacune", async () => {
    expect(PRUEFUNGEN).toHaveLength(4);
    const r = await q(`select conname, convalidated from pg_constraint where conname = any ($1)`, [PRUEFUNGEN.map((p) => p.name)]);
    expect(r.map((x) => x.conname).sort()).toEqual(PRUEFUNGEN.map((p) => p.name).sort());
    for (const x of r) expect(x.convalidated, x.conname).toBe(false);
  });
  it("la définition posée = l'expression que compte le script lecture seule", async () => {
    for (const p0 of PRUEFUNGEN) {
      const p = alsPose(p0);   // VW-05 part 3 : pour kaskaden, l'expression de 090000, pas celle d'aujourd'hui
      const t = `e9_kopie_${p.tabelle}`;
      await db.exec(`create temporary table ${t} (like public.${p.tabelle})`);
      await db.exec(`alter table ${t} add constraint ${p.name} check (${p.ausdruck}) not valid`);
      const [ist, soll] = await Promise.all([
        eins(`select pg_get_constraintdef(oid) d from pg_constraint where conname = $1 and conrelid = ('public.' || $2)::regclass`, [p.name, p.tabelle]),
        eins(`select pg_get_constraintdef(oid) d from pg_constraint where conname = $1 and conrelid = $2::regclass`, [p.name, t]),
      ]);
      expect(ist.d, p.name).toBe(soll.d);
    }
  });
  it("aucun VALIDATE dans la migration ; le script ne les rend qu'en commentaire", () => {
    const sql = fs.readFileSync(path.join(ROOT, "supabase/migrations", E9), "utf8");
    expect(sql.split("\n").filter((l) => !/^\s*--/.test(l)).join("\n")).not.toMatch(/validate\s+constraint/i);
    const v = validateSql().split("\n").filter((l) => /validate constraint/.test(l));
    expect(v).toHaveLength(4);
    for (const l of v) expect(l).toMatch(/^-- alter table public\.\w+ validate constraint \w+;$/);
  });
  it("posée en prod (train 15) : sortie d'« ausstehend », les 4 au manifeste de prod, validées", () => {
    const m = JSON.parse(fs.readFileSync(path.join(ROOT, "supabase/baseline/manifest-abweichungen.json"), "utf8"));
    expect(m.ausstehend["20261105090000"]).toBeUndefined();
    const prod = JSON.parse(fs.readFileSync(path.join(ROOT, "supabase/baseline/manifest-produktion.json"), "utf8"));
    expect(prod.migrationen).toEqual(expect.arrayContaining(["20261105090000", "20261105090200"]));
    for (const p of PRUEFUNGEN) {
      const def = prod.schema.constraint[`${p.tabelle}.${p.name}`];
      expect(def, p.name).toMatch(/^CHECK /);
      expect(def, p.name).not.toMatch(/NOT VALID/);
    }
  });
});

describe("② NOT VALID : la ligne d'avant survit, le script la compte", () => {
  it("le SQL du script est lecture seule et compte une violation par contrainte", async () => {
    const sql = trockenSql();
    expect(sql.startsWith("begin transaction read only;")).toBe(true);
    expect(sql.replace(/--.*$/gm, "")).not.toMatch(/\b(insert|update|delete|alter|drop|create|truncate|grant|revoke)\b/i);
    const res = await db.exec(sql);
    const zeilen = res.find((r) => r.fields.some((f) => f.name === "validierbar")).rows;
    expect(zeilen).toHaveLength(4);
    for (const z of zeilen) {
      expect(z.verstoesse, z.constraint_name).toBe(1);
      expect(z.werte_ausserhalb, z.constraint_name).toEqual(["E9-alt-hors-liste"]);
      expect(z.validierbar).toBe(false);
    }
  });
  it("modifier la ligne d'avant hors liste est refusé (23514)", async () => {
    const e = await fehler(db.query(`update public.kaskaden set grund = 'neu' where art = 'E9-alt-hors-liste'`));
    expect(e && e.code).toBe("23514");
    expect(e.message).toMatch(/kaskaden_art_liste/);
  });
});

describe("③ chaque valeur passe, une valeur hors liste est refusée, NULL comme décidé", () => {
  for (const p of PRUEFUNGEN) {
    it(p.name, async () => {
      for (const w of alsPose(p).werte) expect(await fehler(zeile(p.tabelle, w)), w).toBe(null);
      // VW-05 part 3 : les arts que le script porte EN PLUS de l'état 090000 sont
      // refusés ici, et c'est le défaut même — la migration 20261113433312 les ouvre.
      for (const w of p.werte.filter((x) => !alsPose(p).werte.includes(x))) {
        const e = await fehler(zeile(p.tabelle, w));
        expect(e && e.code, `${w} : refusé tant que 20261113433312 n'est pas jouée`).toBe("23514");
      }
      const e = await fehler(zeile(p.tabelle, "E9-faux"));
      expect(e && e.code).toBe("23514");
      expect(e.message).toMatch(new RegExp(p.name));
      const n = await fehler(zeile(p.tabelle, null));
      if (p.nullErlaubt) expect(n, "NULL admis").toBe(null);
      else expect(n && n.code, "NULL : la colonne est NOT NULL").toBe("23502");
    });
  }
});

describe("④ les listes = les constantes des écrivains", () => {
  it("fahrgemeinschaft_probleme.typ = FG_PROBLEM_TYPEN", () => {
    expect([...P.fahrgemeinschaft_probleme.werte].sort()).toEqual([...FG_PROBLEM_TYPEN].sort());
  });
  it("kaskaden.art = KASKADE_ART_BAUSTELLE (liste SQL) ; les écrivains d'absichtSchreiben — VW-05 : le retrait d'un MA en est un, son art n'est PAS encore dans le CHECK", () => {
    const austritt = (fs.readFileSync(path.join(ROOT, "src/modules/verwaltung/repository.js"), "utf8")
      .match(/const KASKADE_ART_AUSTRITT = "([^"]+)"/) || [])[1];   // non exportée : lue dans la source, comme lohn_exporte plus bas
    expect(austritt, "KASKADE_ART_AUSTRITT (verwaltung/repository.js:4013)").toBe("mitarbeiter_entfernt");
    expect(P.kaskaden.werte).toEqual([KASKADE_ART_BAUSTELLE, austritt]);   // VW-05 part 3, migration 20261113433312 : les DEUX arts
    const aufrufe = [];
    const lauf = (d) => { for (const n of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, n.name);
      if (n.isDirectory()) { if (n.name !== "__tests__" && n.name !== "node_modules") lauf(f); }
      else if (/\.(js|jsx)$/.test(n.name) && /absichtSchreiben\(\{/.test(fs.readFileSync(f, "utf8"))) aufrufe.push(path.relative(ROOT, f));
    } };
    lauf(path.join(ROOT, "src"));
    expect(aufrufe.sort()).toEqual(["src/lib/baustelleCascade.js", "src/lib/kaskade-journal.js", "src/modules/verwaltung/repository.js"]);   // VW-05 part 3 (t41, 15.11.2026) : la cascade du RETRAIT d'un MA écrit désormais son intention dans le même journal (verwaltung/repository.js#austrittAbsicht) — elle est le TROISIÈME écrivain, et le second à poser un `art`. ATTENTION, la l.145 ci-dessus reste vraie et c'est un TROU : le CHECK `kaskaden_art_liste` (20261105090000, VALIDÉ par 20261105090200) n'admet que 'baustelle_geloescht', donc une intention de retrait sera REFUSÉE par le serveur (23514) le jour où le miroir KV écrira sa ligne — la table, elle, nommait déjà « 'baustelle_geloescht', 'mitarbeiter_entfernt', … » en commentaire (20260912230000_j1, l.234). Migration à poser par a3-sql/M4 AVANT la mise en service ; ce banc-ci ne la remplace pas.
  });
  it("lohn_exporte.art = les arts d'exportSpur (LohnBereich.jsx)", () => {
    const s = fs.readFileSync(path.join(ROOT, "src/modules/lohn/components/LohnBereich.jsx"), "utf8");
    const arts = new Set([...s.matchAll(/exportSpur\("([a-z]+)"/g)].map((m) => m[1]));
    expect([...arts].sort()).toEqual([...P.lohn_exporte.werte].sort());
  });
  it("dokumentationen.art = PERIODEN + '?'", () => {
    expect([...P.dokumentationen.werte].sort()).toEqual([...PERIODEN, "?"].sort());
  });
});

describe("⑤ 20261105090200 — les VALIDATE posés (train 15, 05.11.2026)", () => {
  const VAL = "20261105090200_audit_e9_validate.sql";
  const zeilen = () => fs.readFileSync(path.join(ROOT, "supabase/migrations", VAL), "utf8")
    .split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("--"));
  it("suit 090000 et 090100 dans supabase/migrations", () => {
    const alle = migrationsListe();
    expect(alle.indexOf(VAL)).toBeGreaterThan(alle.indexOf("20261105090100_audit_e9_warueck_status_st.sql"));
    expect(alle.indexOf(VAL)).toBeGreaterThan(alle.indexOf(E9));
  });
  it("= les 4 VALIDATE du script lecture seule, décommentés, + celui de warueck — rien d'autre", () => {
    const ausSkript = validateSql().split("\n").filter((l) => l.startsWith("-- alter table")).map((l) => l.slice(3).trim());
    expect(ausSkript).toHaveLength(4);
    expect(zeilen()).toEqual([...ausSkript,
      "alter table public.bestaetigung_kv_rueckmeldungen validate constraint bestaetigung_kv_rueckmeldungen_status_liste;"]);
  });
});
