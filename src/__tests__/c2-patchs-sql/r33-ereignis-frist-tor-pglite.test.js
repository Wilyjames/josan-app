// ============================================================
//  I115 C2-SEUL-R33 (compte 2, 19.12.2026) — R33 (concept §18.3, recette A33 41ebcaa173) sur la migration 20261218595600 (F44).
//  Le rouge A33 (pose n 5667ff4185) : le fichier citait « concept:v2_zwei_tabs_c2_1219 » (clé CLIENT, en commentaire) → lu comme une
//  clé V2 au serveur. Déjà corrigé dans la pose n (61dce844ca, commentaire sans le préfixe) ; la redéfinition est fermée par SA porte
//  fix:ereignis_frist_vorwaerts_1219 depuis 00702d4079. Ce banc prouve ce que R33 exige, sans rien changer à la migration :
//   ① le fichier ne lit aucune clé concept:v2_ ; la seule clé lue est fix:ereignis_frist_vorwaerts_1219 ;
//   ② clé AUS : MÊME résultat que le corps d'avant (inverse = 20261213730700) sur un même scénario, fait par fait ;
//   ③ AUS et AN : un compte Mitarbeiter → 42501 (zwilling_zustand_garde, première instruction) ; santé → 42501 ;
//   ④ mêmes droits : ACL, security definer, search_path identiques au corps d'avant ; aller → inverse → aller à l'identique.
//  Monde : _welt.js (pose n). Données inventées. À lancer en TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIG = "supabase/migrations/20261218595600_zwilling_ereignis_frist_vorwaerts.sql";
const INV = "supabase/rollback/20261218595600_zwilling_ereignis_frist_vorwaerts_inverse.sql";
const SIG = "public.zwilling_ereignis_melden(text,text,text,text,date)";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p) => {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
};
const melden = (k, ref, frist) => als(k, "select public.zwilling_ereignis_melden('chat_problem', 'baustelle', $1, 'x', $2::date) r", [ref, frist]);
const schliessen = (ref) => q(`update public.zwilling_fakten set offen = false, geschlossen_am = now() where id = $1`, [`ereignis:chat_problem:baustelle:${ref}`]);
const fakt = async (ref) => (await q("select frist::text frist, offen, titel, geschlossen_am is null offen_zeit from public.zwilling_fakten where id = $1", [`ereignis:chat_problem:baustelle:${ref}`]))[0];
const rechte = async () => (await q(`select p.proacl::text acl, p.prosecdef sd, p.proconfig::text cfg from pg_proc p where p.oid = '${SIG}'::regprocedure`))[0];
const def = async () => (await q(`select pg_get_functiondef('${SIG}'::regprocedure) d`))[0].d;
const schluessel = (wert) => q(`update public.app_config set value = (value - 'fix:ereignis_frist_vorwaerts_1219') || $1::jsonb where key = 'read_from'`,
  [J(wert ? { "fix:ereignis_frist_vorwaerts_1219": wert } : {})]);
// Le même scénario deux appareils : frist posée, fermée, frist plus ancienne, fermée, même frist, frist plus récente.
const szenario = async (ref) => {
  const spur = [];
  await melden("einsatzleiter", ref, "2026-12-18"); spur.push(await fakt(ref));
  await schliessen(ref);
  await melden("einsatzleiter", ref, "2026-12-11"); spur.push(await fakt(ref));
  await schliessen(ref);
  await melden("einsatzleiter", ref, "2026-12-11"); spur.push(await fakt(ref));
  await melden("einsatzleiter", ref, "2026-12-20"); spur.push(await fakt(ref));
  await melden("einsatzleiter", ref, null); spur.push(await fakt(ref));
  return spur;
};

beforeAll(async () => {
  W = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ "zwilling:ein_zustand_1213": "an", "zwilling:chat_ereignis_1219": "an" })]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("R33 · 20261218595600 fermée par sa clé fix:ereignis_frist_vorwaerts_1219", () => {
  it("① le fichier ne lit aucune clé concept:v2_ ; une seule clé lue au serveur", () => {
    const sql = fs.readFileSync(MIG, "utf8");
    expect(sql).not.toMatch(/concept:v2_/);
    expect([...new Set([...sql.matchAll(/->>\s*'([^']+)'/g)].map((m) => m[1]))]).toEqual(["fix:ereignis_frist_vorwaerts_1219"]);
  });

  it("② clé AUS (absente ou « aus ») : même résultat que le corps d'avant (inverse), fait par fait", async () => {
    await schluessel(null);
    await W.exec(__anwenden(() => fs.readFileSync(INV, "utf8")));
    const vorher = await szenario("r33vorher");
    await W.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));
    for (const [wert, ref] of [[null, "r33aus"], ["aus", "r33aus2"], [true, "r33aus3"]]) {
      await schluessel(wert);
      const jetzt = await szenario(ref);
      expect(J(jetzt.map((f) => ({ ...f, titel: f.titel.replace(ref, "") })))).toBe(J(vorher.map((f) => ({ ...f, titel: f.titel.replace("r33vorher", "") }))));
    }
    await schluessel("an");
    const an = await szenario("r33an");
    expect(an[1]).toMatchObject({ frist: "2026-12-18", offen: false });   // AN = F44 : la frist ne recule pas, le fait fermé reste fermé
    expect(vorher[1]).toMatchObject({ frist: "2026-12-11", offen: true }); // AUS = 730700 : recule et rouvre
  });

  it("③ AUS et AN : Mitarbeiter → 42501 (zwilling_zustand_garde) ; santé → 42501", async () => {
    for (const wert of [null, "an"]) {
      await schluessel(wert);
      expect(await melden("ma", "r33ma", "2026-12-18")).toBe("42501");
      expect(await als("einsatzleiter", "select public.zwilling_ereignis_melden('krankmeldung', 'person', 'p1', 'x', null) r")).toBe("42501");
    }
    expect(await q("select count(*)::int n from public.zwilling_fakten where id = 'ereignis:chat_problem:baustelle:r33ma'")).toEqual([{ n: 0 }]);
  });

  it("④ mêmes droits que le corps d'avant ; aller → inverse → aller à l'identique", async () => {
    const mit = await def(), rMit = await rechte();
    await W.exec(__anwenden(() => fs.readFileSync(INV, "utf8")));
    const rOhne = await rechte();
    expect(rMit).toEqual(rOhne);
    expect(rMit.sd).toBe(true);
    await W.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));
    expect(await def()).toBe(mit);
    expect(await rechte()).toEqual(rMit);
  });
});
