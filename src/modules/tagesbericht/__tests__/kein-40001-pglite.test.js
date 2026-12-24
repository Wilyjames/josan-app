// ============================================================
//  Tagesbericht FIX6 (20261125120000) — plus aucune fonction du module ne lève 40001.
//  PostgREST 14 rejoue 40001 sans fin (incident CPU du 21.10, 20261021225500) ; la version
//  dépassée se dit PT409 (HTTP 409, jamais rejoué). Sous un vrai Postgres (PGlite, toutes
//  les migrations) :
//   ① la migration recrée MOT POUR MOT les deux écrivains, seul errcode 40001 → PT409 change ;
//   ② après toutes les migrations : aucune fonction tagesbericht* ne contient 40001,
//      tag_schreiben porte 3 PT409, text_schwaerzen 1 ; droits inchangés (pas d'anon) ;
//   ③ l'inverse rend les corps d'avant (40001), la migration se rejoue (PT409).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { weltAufbauen } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const DIR = path.join(process.cwd(), "supabase");
const MIG = "20261125120000_tagesbericht_kein_40001.sql";
const lies = (...p) => fs.readFileSync(path.join(DIR, ...p), "utf8");
const block = (sql, name) => {
  const a = sql.indexOf(`create or replace function public.${name}(`);
  const g = sql.indexOf(`grant execute on function public.${name}(`, a);
  return sql.slice(a, sql.indexOf("\n", g));
};
let db;
const q = async (sql) => (await db.query(sql)).rows;
const zaehl = (name, wort) => q(`select (select count(*) from regexp_matches(p.prosrc, '${wort}', 'g'))::int as n
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = '${name}'`);

beforeAll(async () => { db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", "20261125210000_tagesbericht_vorrat.sql", "20261125260000_tagesbericht_auftrag.sql", "20261125340000_tagesbericht_auftrag_auskunft.sql", "20261125350000_tagesbericht_auskunft_vorschlag.sql", "20261125360000_tagesbericht_purge_zielgespraech.sql", "20261125370000_tagesbericht_purge_auftrag_empfang.sql", "20261125380000_tagesbericht_auskunft_zielgespraech.sql", "20261125390000_tagesbericht_purge_fenster_offen.sql", "20261125410000_tagesbericht_purge_ablauf.sql", "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql", "20261125430000_tagesbericht_purge_ablauf_verlauf.sql", "20261126100000_tagesbericht_kompakt.sql", "20261126110000_tagesbericht_vorrat_ruhe.sql", "20261126120000_tagesbericht_fristen.sql", "20261126200000_tagesbericht_konten_namen.sql", "20261126210000_tagesbericht_hinweis_textfassung3.sql", "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261126240000_tagesbericht_hinweis_textfassung4.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128301000_tagesbericht_hinweis_textfassung5.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql", "20261125270000_tagesbericht_ablauf.sql", "20261125320000_tagesbericht_uebergabe.sql"] }); }, 240000);   // C1-a hors du monde : elle exige D1 (garde) ; son banc vorrat-pglite ⑪ refait ② avec D1 et C ; G1 (260000, et 340000 qui exige D4) hors du monde (intégration TB.2)   // D4 (320000) hors du monde (intégration TB.2 ; D1 reste dans le monde de tb2/int)
afterAll(async () => { await db?.close?.(); });

describe("FIX6 · kein 40001 im Tagesbericht", () => {
  it("① mot pour mot : seul errcode 40001 → PT409 change", () => {
    expect(migrationsListe()).toContain(MIG);
    const neu = lies("migrations", MIG);
    const paare = [["tagesbericht_tag_schreiben", "20261124210000_tagesbericht_basis.sql", 3],
      ["tagesbericht_text_schwaerzen", "20261125100000_tagesbericht_datenschutz.sql", 1]];
    for (const [name, quelle, n] of paare) {
      const alt = block(lies("migrations", quelle), name);
      const jetzt = block(neu, name);
      expect(jetzt.length, name).toBeGreaterThan(500);
      expect(jetzt, name).toBe(alt.replaceAll("40001", "PT409"));
      expect((alt.match(/errcode = '40001'/g) || []).length, name).toBe(n);
      expect(block(lies("rollback", MIG.replace(".sql", "_inverse.sql")), name), name + " (inverse)").toBe(alt);
    }
  });

  it("② toutes les migrations jouées : aucune fonction tagesbericht* ne lève 40001 ; PT409 posé ; pas d'anon", async () => {
    const reste = await q(`select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc ~ '40001'`);
    expect(reste).toEqual([]);
    expect(await zaehl("tagesbericht_tag_schreiben", "PT409")).toEqual([{ n: 3 }]);
    expect(await zaehl("tagesbericht_text_schwaerzen", "PT409")).toEqual([{ n: 1 }]);
    const anon = await q(`select has_function_privilege('anon', 'public.tagesbericht_tag_schreiben(date,jsonb,integer)', 'execute') as a,
      has_function_privilege('anon', 'public.tagesbericht_text_schwaerzen(uuid,date,uuid,text,integer)', 'execute') as b,
      has_function_privilege('authenticated', 'public.tagesbericht_tag_schreiben(date,jsonb,integer)', 'execute') as c`);
    expect(anon).toEqual([{ a: false, b: false, c: true }]);
  });

  it("③ l'inverse rend 40001, la migration se rejoue", async () => {
    await db.exec(ohneSupabaseExtension(lies("rollback", MIG.replace(".sql", "_inverse.sql"))));
    expect(await zaehl("tagesbericht_tag_schreiben", "40001")).toEqual([{ n: 3 }]);
    await db.exec(ohneSupabaseExtension(lies("migrations", MIG)));
    expect(await zaehl("tagesbericht_tag_schreiben", "40001")).toEqual([{ n: 0 }]);
    expect(await zaehl("tagesbericht_text_schwaerzen", "PT409")).toEqual([{ n: 1 }]);
  });
});
