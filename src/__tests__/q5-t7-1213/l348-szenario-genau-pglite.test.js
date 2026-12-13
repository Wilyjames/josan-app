// ============================================================
//  t7 · Q5 (13.12.2026) — ligne 348 : « annehmen » applique EXACTEMENT ce qui a été simulé, avec trace (concept 13.9).
//  20261213627100_q5_t7_szenario_genau sur l'arbre ENTIER des migrations (PGlite). DONNÉES INVENTÉES (comptes de banc).
//   ① le fichier : additif ; l'inverse remet à l'octet le corps de 20261213090000, sans rien effacer
//   ② clé AUS : le comportement d'hier (la base change après la simulation → appliqué quand même ; trace sans résultat)
//   ③ clé AN, Fristen : une Frist du même Ablauf changée après la simulation → PT409, rien d'appliqué ; une Frist d'un
//      AUTRE Ablauf ne bloque pas ; rejoué → appliqué, la trace porte le résultat montré et sa date
//   ④ clé AN, Vertretung : une Vertretung changée après la simulation → PT409, rien d'appliqué ; rejoué → appliqué
//   ⑤ les deux aides neuves : service seulement
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const NAME = "20261213627100_q5_t7_szenario_genau";
const MIG = lies(`supabase/migrations/${NAME}.sql`);
const INV = lies(`supabase/rollback/${NAME}_inverse.sql`);
const ALT = lies("supabase/migrations/20261213090000_zwilling_regler.sql");
const REGLER = "zwilling:regler_1213", Q5 = "zwilling:q5_t7_1213";
const A = "q5t7_a", B = "q5t7_b";
let W;

const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p) => {
  await W.exec("begin");
  try {
    if (k === "service") await W.exec("set local role service_role");
    else { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await W.exec("set local role authenticated"); }
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const speichern = (titel, art, ein) => als("chefin", "select public.zwilling_szenario_speichern($1, $2, 'entwurf', $3::jsonb) r", [titel, art, J(ein)]);
const annehmen = (id) => als("chefin", "select public.zwilling_szenario_annehmen($1::uuid) r", [id]);
const frist = (modell, nr, wert) => als("chefin", "select public.zwilling_frist_setzen('schritt', $1, 'firma', '', $2, 'werktage', 'Banc') r", [`${modell}#${nr}`, wert]);
const fristWert = async (modell, nr) => (await q("select wert::float8 w from public.zwilling_frist where art = 'schritt' and element = $1 and portee = 'firma'", [`${modell}#${nr}`]))[0]?.w ?? null;
const offen = async (id) => (await q("select angenommen_am is null o from public.zwilling_szenario where id = $1", [id]))[0].o;
const spur = async (id) => (await q("select nachher from public.zwilling_regler_verlauf where art = 'szenario' and ziel = $1", [id]))[0]?.nachher ?? null;
const vt = async (p) => (await q("select vertretung from public.zwilling_vertretung where profil = $1", [p]))[0]?.vertretung ?? null;

beforeAll(async () => {
  W = await weltAufbauen();
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1) on conflict do nothing");
  for (const m of [A, B]) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, 'Banc Ablauf', 1, $2) on conflict do nothing",
      [m, J([{ nr: 1, funktion_id: "verwaltung", titel: "Prüfen", frist_werktage: 2 }, { nr: 2, funktion_id: "verwaltung", titel: "Freigeben", frist_werktage: 3 }])]);
  }
  await schalter({ [REGLER]: "an", "zwilling:katalog_verteilung_1213": "an" });   // la Vertretung se règle par la porte de la Verteilung
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("Q5 · 348 — ce qui a été simulé est ce qui est fait", () => {
  it("① additif ; inverse = le corps de 090000 à l'octet, rien effacé", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete\s+from|drop|truncate|alter\s+table)\b/i);
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
    const koerper = (s) => s.slice(s.indexOf("create or replace function public.zwilling_szenario_annehmen"), s.indexOf("$$;", s.indexOf("create or replace function public.zwilling_szenario_annehmen")) + 3);
    expect(koerper(INV)).toBe(koerper(ALT));
    expect(koerper(MIG)).not.toBe(koerper(ALT));
    expect(code).toMatch(/revoke all on function public\.zwilling_szenario_annehmen\(uuid\) from public, anon;/);
  });

  it("② clé AUS : comme hier", async () => {
    await ohne(Q5);
    const s = await speichern("AUS", "frist", { fristen: [{ modell: A, nr: 1, wert: 5 }] });
    expect(await frist(A, 2, 7)).toMatchObject({ wert: 7 });
    expect(await annehmen(s.id)).toMatchObject({ angenommen: true });
    expect(await fristWert(A, 1)).toBe(5);
    expect(await spur(s.id)).not.toHaveProperty("ergebnis");
  });

  it("③ clé AN, Fristen : base changée → PT409 ; autre Ablauf : libre ; rejoué → appliqué avec le résultat montré", async () => {
    await schalter({ [Q5]: "an" });
    const s = await speichern("AN veraltet", "frist", { fristen: [{ modell: A, nr: 1, wert: 9 }] });
    expect(await frist(A, 2, 4)).toMatchObject({ wert: 4 });   // quelqu'un change une autre étape du MÊME Ablauf
    expect(await annehmen(s.id)).toBe("PT409");
    expect(await fristWert(A, 1)).toBe(5);                     // rien d'appliqué
    expect(await offen(s.id)).toBe(true);

    const s2 = await speichern("AN frisch", "frist", { fristen: [{ modell: A, nr: 1, wert: 9 }] });
    expect(await frist(B, 1, 6)).toMatchObject({ wert: 6 });   // un AUTRE Ablauf : la base de s2 n'a pas bougé
    expect(await annehmen(s2.id)).toMatchObject({ angenommen: true });
    expect(await fristWert(A, 1)).toBe(9);
    const t = await spur(s2.id);
    expect(t.eingaben).toEqual({ fristen: [{ modell: A, nr: 1, wert: 9 }] });
    expect(t.ergebnis).toEqual(s2.ergebnis);                   // la trace porte exactement le résultat montré
    expect(typeof t.simuliert_am).toBe("string");
  });

  it("④ clé AN, Vertretung : base changée → PT409, rien d'appliqué ; rejoué → appliqué", async () => {
    const ein = { abwesend: ["fuhrpark"], vertretung: { fuhrpark: "einsatzleiter" } };
    const vorher = await vt("fuhrpark");
    const s = await speichern("Urlaub", "vertretung", ein);
    const x = await als("chefin", "select public.zwilling_vertretung_setzen('kraftstoff', 'einsatzleiter') r");
    expect(x).toMatchObject({ profil: "kraftstoff", vertretung: "einsatzleiter" });   // par la vraie porte
    expect(await annehmen(s.id)).toBe("PT409");
    expect(await vt("fuhrpark")).toBe(vorher);
    const s2 = await speichern("Urlaub neu", "vertretung", ein);
    expect(await annehmen(s2.id)).toMatchObject({ angenommen: true });
    expect(await vt("fuhrpark")).toBe("einsatzleiter");
    expect((await spur(s2.id)).ergebnis).toEqual(s2.ergebnis);
  });

  it("⑤ les aides neuves : service seulement", async () => {
    expect(await als("chefin", "select public.zwilling_q5_t7_an() r")).toBe("42501");
    expect(await als("chefin", "select public.zwilling_szenario_veraltet('frist', '{}'::jsonb, now()) r")).toBe("42501");
    expect(await als("service", "select public.zwilling_q5_t7_an() r")).toBe(true);
  });
});
