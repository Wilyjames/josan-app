// ============================================================
//  M40-P8 (05.12) intégration C — C-4 de RC (décision de M3 17:34Z) : les 3 inverses de C portent la garde D43
//  (modèle 20261205100700⁻¹). Chacun REFUSE 55000 tant que la clé qui protège son objet est « an », sans rien toucher ;
//  sous AUS (clé absente, « aus »), il fait ce qu'il faisait hier :
//   202010⁻¹ (ln:mail_verlauf_1204)          : retire ln_mail_verlauf_eintragen(bigint)
//   202020⁻¹ (ln:mail_signatur_pflicht_1204) : retire ln_mail_buero_signiert(text[])
//   202030⁻¹ (ln:nummer_geburt_rolle_1204)   : rend ln_nummer_ziehen / ln_nummer_zuordnen au corps de 20261204000100 À L'OCTET
//  PGlite, toutes les migrations (m2-s-droits/_welt.js). Aucune donnée de personne ni de paie. Chaque cas dans une transaction annulée.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../../__tests__/m2-s-droits/_welt.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const INV = {
  "202010": { datei: "supabase/rollback/20261204202010_ln_mail_verlauf_1204_inverse.sql", cle: "ln:mail_verlauf_1204" },
  "202020": { datei: "supabase/rollback/20261204202020_ln_mail_signatur_1204_inverse.sql", cle: "ln:mail_signatur_pflicht_1204" },
  "202030": { datei: "supabase/rollback/20261204202030_ln_nummer_geburt_rolle_1204_inverse.sql", cle: "ln:nummer_geburt_rolle_1204" },
};
const SIG = { ziehen: "public.ln_nummer_ziehen(text,integer)", zuordnen: "public.ln_nummer_zuordnen(text,integer,integer,text)",
  verlauf: "public.ln_mail_verlauf_eintragen(bigint)", signiert: "public.ln_mail_buero_signiert(text[])" };
// le prosrc = le texte entre les deux dollar-tags qui suivent « create or replace function public.<nom>( »
const korpus = (s, name) => {
  const i = s.indexOf(`create or replace function public.${name}(`);
  const m = /\nas (\$[a-z_]*\$)/.exec(s.slice(i));
  const a = i + m.index + m[0].length;
  return s.slice(a, s.indexOf(m[1], a));
};
const md5 = (t) => crypto.createHash("md5").update(t).digest("hex");
const BASIS = lies("supabase/migrations/20261204000100_ln_nummer_journal.sql");
const BASIS_MD5 = { ziehen: "0bb105761915b2b5fa240ddb29b1a7d6", zuordnen: "5e49a5b0fc5006f43187a59bf2d55f86" };   // C-1 de RC, preuve 137 C

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, v) => v == null
  ? q("update public.app_config set value = value - $1 where key = 'read_from'", [k])
  : q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({ [k]: v })]);
/** les 4 objets : md5(prosrc) ou null si absents */
const bild = async () => Object.fromEntries(await Promise.all(Object.entries(SIG).map(async ([k, sig]) =>
  [k, (await q("select md5(prosrc) m from pg_proc where oid = to_regprocedure($1)", [sig]))[0]?.m ?? null])));
async function imTx(f) { await db.exec("begin"); try { await f(); } finally { await db.exec("rollback"); } }

beforeAll(async () => { db = await weltAufbauen(); }, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("C-4 : les inverses de C refusent sous clé AN (D43), passent sous AUS", () => {
  it("les 4 objets sont posés ; 202030 a redéfini les deux corps (≠ base)", async () => {
    const b = await bild();
    for (const k of Object.keys(SIG)) expect(b[k], k).not.toBe(null);
    expect(b.ziehen).not.toBe(BASIS_MD5.ziehen);
    expect(b.zuordnen).not.toBe(BASIS_MD5.zuordnen);
  }, 600_000);

  for (const [n, { datei, cle }] of Object.entries(INV)) {
    it(`${n}⁻¹ : clé ${cle} AN → 55000, rien touché ; clé « aus » et absente → passe`, async () => {
      const sql = lies(datei);
      expect(sql.indexOf("do $inv$"), "la garde est en tête, avant tout objet").toBeLessThan(sql.search(/\n(create|drop) /));
      await imTx(async () => {
        await schalter(cle, "an");
        const vorher = await bild();
        await db.exec("savepoint c4");
        let fehler = null;
        try { await db.exec(sql); } catch (e) { fehler = e; }
        await db.exec("rollback to savepoint c4");
        expect(fehler?.code, `${n}⁻¹ sous AN`).toBe("55000");
        expect(fehler?.message).toContain(cle);
        expect(await bild()).toEqual(vorher);
      });
      for (const aus of ["aus", null]) {
        await imTx(async () => {
          await schalter(cle, aus);
          await db.exec(sql);
          const b = await bild();
          if (n === "202010") { expect(b.verlauf).toBe(null); expect(b.signiert).not.toBe(null); }
          if (n === "202020") { expect(b.signiert).toBe(null); expect(b.verlauf).not.toBe(null); }
          if (n === "202030") {
            for (const k of ["ziehen", "zuordnen"]) {
              const ist = (await q("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG[k]]))[0].s;
              expect(ist, k).toBe(korpus(BASIS, `ln_nummer_${k}`));   // le corps de 000100 À L'OCTET
              expect(md5(ist), k).toBe(BASIS_MD5[k]);
            }
          }
          await db.exec(sql);   // rejouable
        });
      }
    }, 600_000);
  }
});
