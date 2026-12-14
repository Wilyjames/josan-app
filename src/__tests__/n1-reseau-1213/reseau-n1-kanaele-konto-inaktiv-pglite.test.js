// ============================================================
//  N1 · 20261213696300 (13.12.2026, décision Z1) — eigene_meldungs_kanaele() : LA GARDE S-KOMM-10 REVIENT.
//   670100 (HF2) avait re-posé le corps depuis 20261029180800 et perdu la garde de 20261111423130 :
//   sous komm:konto_inaktiv_zu AN, un compte désactivé n'a plus AUCUN canal.
//   ① compte désactivé + komm:konto_inaktiv_zu AN → aucun canal (avec ou sans fix:nur_hauptprofil_1213)
//   ② compte désactivé, clé AUS → comme 670100 ; tout compte actif, clés AN ou AUS → comme 670100, à l'identique
//   ③ le texte : corps de 670100 mot pour mot + la garde ; search_path vidé ; inverse = corps de 670100 ; droits inchangés
//  Données inventées.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, DROLES } from "../m2-s-droits/_welt.js";

const MIG = fs.readFileSync("supabase/migrations/20261213696300_n1_kanaele_konto_inaktiv.sql", "utf8");
const INV = fs.readFileSync("supabase/rollback/20261213696300_n1_kanaele_konto_inaktiv_inverse.sql", "utf8");
const HF2 = fs.readFileSync("supabase/migrations/20261213670100_zwilling_nur_hauptprofil_kanaele.sql", "utf8");
const HF2_INV = fs.readFileSync("supabase/rollback/20261213670100_zwilling_nur_hauptprofil_kanaele_inverse.sql", "utf8");
const S423130 = fs.readFileSync(fs.readdirSync("supabase/migrations").filter((f) => f.startsWith("20261111423130_")).map((f) => `supabase/migrations/${f}`)[0], "utf8");
const ab = (s) => s.slice(s.indexOf("create or replace function public.eigene_meldungs_kanaele()"));
const GARDE = "where not (public.komm_schalter_an('komm:konto_inaktiv_zu') and not public.komm_konto_aktiv())";
const KOMM = "komm:konto_inaktiv_zu";
const FIX = "fix:nur_hauptprofil_1213";
const NAMEN = [...DROLES, "ma", "inaktiv"];

let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
async function kanaele(name) {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[name].sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const r = (await q("select public.eigene_meldungs_kanaele() r"))[0].r;
    return [...r].sort();
  } finally { await W.exec("rollback"); }
}
const ZUSTAENDE = [{}, { [KOMM]: "an" }, { [FIX]: "an" }, { [KOMM]: "an", [FIX]: "an" }];
async function aufnahme() {
  const out = {};
  for (const z of ZUSTAENDE) {
    await ohne(KOMM); await ohne(FIX);
    if (Object.keys(z).length) await schalter(z);
    for (const n of NAMEN) out[`${JSON.stringify(z)}:${n}`] = await kanaele(n);
  }
  await ohne(KOMM); await ohne(FIX);
  return out;
}
const acl = async () => (await q("select proacl::text a, prosecdef s from pg_proc where oid = 'public.eigene_meldungs_kanaele()'::regprocedure"))[0];

let NEU, HIER, ACL_NEU, ACL_HIER;
beforeAll(async () => {
  W = await weltAufbauen();
  await schalter({ "zwilling:katalog_verteilung_1213": "an" });
  NEU = await aufnahme(); ACL_NEU = await acl();
  await W.exec(INV);                 // le corps de 670100
  HIER = await aufnahme(); ACL_HIER = await acl();
  await W.exec(MIG);                 // re-aller
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("① compte désactivé + komm:konto_inaktiv_zu AN : aucun canal", () => {
  it("avec ou sans fix:nur_hauptprofil_1213", () => {
    expect(NEU[`${JSON.stringify({ [KOMM]: "an" })}:inaktiv`]).toEqual([]);
    expect(NEU[`${JSON.stringify({ [KOMM]: "an", [FIX]: "an" })}:inaktiv`]).toEqual([]);
  });
  it("670100 corrigée (Z1 13.12, audit t6 Q7z) ne l'a plus perdue : son corps non plus ne donne aucun canal", () => {
    expect(HIER[`${JSON.stringify({ [KOMM]: "an" })}:inaktiv`]).toEqual([]);
    expect(HIER[`${JSON.stringify({ [KOMM]: "an", [FIX]: "an" })}:inaktiv`]).toEqual([]);
  });
});

describe("② tout le reste : comme 670100, à l'identique", () => {
  it("compte désactivé, komm AUS : les canaux de 670100", () => {
    for (const z of [{}, { [FIX]: "an" }]) {
      const k = `${JSON.stringify(z)}:inaktiv`;
      expect(NEU[k]).toEqual(HIER[k]);
      expect(NEU[k].length).toBeGreaterThan(0);
    }
  });
  it("les 16 comptes actifs, dans les quatre états des clés", () => {
    const diff = Object.keys(HIER).filter((k) => !k.endsWith(":inaktiv") && JSON.stringify(NEU[k]) !== JSON.stringify(HIER[k]));
    expect(diff).toEqual([]);
    expect(Object.keys(HIER).filter((k) => !k.endsWith(":inaktiv")).length).toBe(16 * 4);
  });
  it("re-aller : la garde est revenue", async () => {
    await schalter({ [KOMM]: "an" });
    expect(await kanaele("inaktiv")).toEqual([]);
    await ohne(KOMM);
  });
});

describe("③ le texte et les droits", () => {
  it("corps de 670100 corrigée mot pour mot, garde comprise (search_path vidé : le corps est qualifié)", () => {   // Z1 13.12 : 670100 porte la garde (audit t6 Q7z)
    const hf2 = ab(HF2).replace("set search_path to 'public', 'pg_temp'", "set search_path = ''");
    const neu = ab(MIG);
    const ohneKommentar = (t) => t.split("\n").filter((z) => !z.trim().startsWith("-- S-KOMM-10")).join("\n");
    expect(ohneKommentar(neu)).toBe(ohneKommentar(hf2));
    expect(hf2).toContain(`  ${GARDE}\n$$;`);
    expect(neu).toContain(`  ) s\n  -- S-KOMM-10`);
    expect(neu).toContain(`  ${GARDE}\n$$;`);
  });
  it("l'inverse = le corps de 670100 corrigée (garde comprise), mot pour mot ; il n'efface rien", () => {
    expect(ab(INV)).toBe(ab(HF2));
    expect(INV).not.toMatch(/\bdrop\b|\bdelete\b|\btruncate\b/i);
  });
  it("droits et SECURITY DEFINER inchangés", () => {
    expect(ACL_NEU).toEqual(ACL_HIER);
    expect(ACL_NEU.s).toBe(true);
  });
});

describe("④ l'inverse de 670100 (décision Z1) : il rend 423130, garde comprise — jamais un corps plus ancien", () => {
  const blk = (s) => { const a = s.indexOf("CREATE OR REPLACE FUNCTION public.eigene_meldungs_kanaele()"); return s.slice(a, s.indexOf("$function$;", a) + 11); };
  it("texte : le bloc de 423130 mot pour mot ; rien d'effacé", () => {
    expect(blk(HF2_INV)).toBe(blk(S423130));
    expect(blk(HF2_INV)).toContain("where not (public.komm_schalter_an('komm:konto_inaktiv_zu') and not public.komm_konto_aktiv())");
    expect(HF2_INV.replace(/^\s*--.*$/gm, "")).not.toMatch(/\b(drop|delete|truncate)\b/i);
  });
  it("joué : compte désactivé + komm AN → aucun canal ; actif → ses canaux ; puis re-aller 696300", async () => {
    await W.exec(HF2_INV);
    try {
      await schalter({ [KOMM]: "an" });
      expect(await kanaele("inaktiv")).toEqual([]);
      expect((await kanaele("einsatzleiter")).length).toBeGreaterThan(0);
      await ohne(KOMM);
      expect((await kanaele("inaktiv")).length).toBeGreaterThan(0);
    } finally { await ohne(KOMM); await W.exec(MIG); }
    await schalter({ [KOMM]: "an" });
    expect(await kanaele("inaktiv")).toEqual([]);
    await ohne(KOMM);
  });
});
