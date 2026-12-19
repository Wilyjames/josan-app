// ============================================================
//  K-R9 (compte 3, 19.12.2026) — banc PGlite de la migration 20261219680000_v2_lektion (+ inverse). ÉCRITE, JAMAIS
//  APPLIQUÉE ailleurs que dans ce monde PGlite. Monde : src/__tests__/m2-s-droits/_welt.js. Données inventées.
//   ① clé AUS : personne ne lit ni ne note ;
//   ② clé AN : un profil avec la vue « plan » note, MA et anonyme refusés ; la base pose « offen », qui et quand ;
//   ③ seuls chefin / master décident, une fois ; une leçon ne se modifie pas ; aucune suppression ;
//   ④ inverse : tout disparaît, puis la migration se rejoue.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIG = "supabase/migrations/20261219680000_v2_lektion.sql";
const INV = "supabase/rollback/20261219680000_v2_lektion_inverse.sql";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const als = async (k, sql, p = []) => {
  await db.exec("begin");
  try {
    if (k === "anon") { await db.exec("set local role anon"); }
    else {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
    }
    const r = await q(sql, p); await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const schalter = (wert) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ "concept:v2_lernen_1219": wert })]);
const NOTIEREN = `insert into public.v2_lektion (engagement_id, vorfall, vorfall_text, bedingungen, ergebnis, prognose, abweichung_std, quelle, am, entscheidung, erfasst_von)
  values ($1, 'fahrer_ausfall', 'Fahrer fällt nachts aus', '{"plage":"nacht"}', 'nicht_erfuellt', '{"text":"Ersatzfahrer bis 20 Uhr bestätigt"}', -2.5,
          '{"art":"Tagesbericht"}', '2026-12-14', 'angenommen', '00000000-0000-0000-0000-000000000000') returning entscheidung, erfasst_von`;

beforeAll(async () => { db = await weltAufbauen(); }, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("① clé AUS (absente puis « aus »)", () => {
  it("noter et lire : refusé / vide, pour chefin comme pour einsatzleiter", async () => {
    expect(await als("chefin", NOTIEREN, ["e:aus"])).toBe("42501");
    await schalter("aus");
    expect(await als("einsatzleiter", NOTIEREN, ["e:aus"])).toBe("42501");
    await q("insert into public.v2_lektion (engagement_id, vorfall, ergebnis, prognose, quelle, am) values ('e:dienst', 'test', 'erfuellt', '{\"text\":\"t\"}', '{\"art\":\"t\"}', '2026-12-01')");
    expect(await als("chefin", "select count(*)::int n from public.v2_lektion")).toEqual([{ n: 0 }]);
  });
});

describe("② clé AN : noter", () => {
  it("einsatzleiter note : la base pose « offen » et l'auteur, quoi que le client envoie", async () => {
    await schalter("an");
    expect(await als("einsatzleiter", NOTIEREN, ["e:1"])).toEqual([{ entscheidung: "offen", erfasst_von: KONTEN.einsatzleiter.sub }]);
  });
  it("MA, anonyme, compte sans profil : refusés ; une ligne sans source ou au résultat inconnu : refusée", async () => {
    expect(await als("ma", NOTIEREN, ["e:ma"])).toBe("42501");
    expect(await als("anon", NOTIEREN, ["e:anon"])).toBe("42501");
    expect(await als("ohne", NOTIEREN, ["e:ohne"])).toBe("42501");
    expect(await als("chefin", "insert into public.v2_lektion (engagement_id, vorfall, ergebnis, prognose, quelle, am) values ('e:2', 'x', 'erfuellt', '{\"text\":\"t\"}', '{}', '2026-12-01')")).toBe("23514");
    expect(await als("chefin", "insert into public.v2_lektion (engagement_id, vorfall, ergebnis, prognose, quelle, am) values ('e:2', 'x', 'vielleicht', '{\"text\":\"t\"}', '{\"art\":\"t\"}', '2026-12-01')")).toBe("23514");
    expect(await als("ma", "select count(*)::int n from public.v2_lektion")).toEqual([{ n: 0 }]);
  });
});

describe("③ décider", () => {
  it("einsatzleiter ne décide pas ; chefin accepte une fois ; la seconde réponse est refusée", async () => {
    const auf = "update public.v2_lektion set entscheidung = $2 where engagement_id = $1 returning entscheidung, entschieden_von";
    expect(await als("einsatzleiter", auf, ["e:1", "angenommen"])).toEqual([]);
    expect(await als("chefin", auf, ["e:1", "angenommen"])).toEqual([{ entscheidung: "angenommen", entschieden_von: KONTEN.chefin.sub }]);
    expect(await als("master", auf, ["e:1", "abgelehnt"])).toBe("22023");
  });
  it("une leçon ne se modifie pas (colonne non accordée) ; aucune suppression", async () => {
    expect(await als("chefin", "update public.v2_lektion set ergebnis = 'erfuellt' where engagement_id = 'e:1'")).toBe("42501");
    expect(await als("chefin", "delete from public.v2_lektion where engagement_id = 'e:1'")).toBe("42501");
    expect(await q("select ergebnis, entscheidung from public.v2_lektion where engagement_id = 'e:1'")).toEqual([{ ergebnis: "nicht_erfuellt", entscheidung: "angenommen" }]);
  });
  it("même par le service : la garde refuse de changer le contenu d'une leçon", async () => {
    expect(await q("update public.v2_lektion set prognose = '{\"text\":\"anders\"}' where engagement_id = 'e:1'").catch((e) => e.code)).toBe("42501");
  });
});

describe("④ inverse puis rejeu", () => {
  it("l'inverse retire table et fonctions ; la migration se rejoue", async () => {
    await db.exec(fs.readFileSync(INV, "utf8"));
    expect(await q("select to_regclass('public.v2_lektion') is null as weg, (select count(*)::int from pg_proc where proname in ('v2_lernen_an','v2_lektion_garde','v2_lektion_entscheider')) as f")).toEqual([{ weg: true, f: 0 }]);
    await db.exec(fs.readFileSync(MIG, "utf8"));
    expect(await als("einsatzleiter", NOTIEREN, ["e:neu"])).toEqual([{ entscheidung: "offen", erfasst_von: KONTEN.einsatzleiter.sub }]);
  });
});
