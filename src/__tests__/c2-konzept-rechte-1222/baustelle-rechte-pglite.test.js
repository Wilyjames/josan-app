// ============================================================
//  C2-KONZEPT-RECHTE P1 (22.12.2026) · 20261222150000_rechte_je_baustelle_1222 (PGlite, arbre entier). DONNÉES INVENTÉES.
//   ① AUS : la fonction de lecture d'hier, RPC neuves refusées ; ② AN : poser, remplacer, lever ; ③ refus ; ④ la direction n'est
//   jamais restreinte ; ⑤ classe, droits ; ⑥ rejouée ×2, inverse ×2 : la table et ses lignes restent.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = fs.readFileSync("supabase/migrations/20261222150000_rechte_je_baustelle_1222.sql", "utf8");
const INV = fs.readFileSync("supabase/rollback/20261222150000_rechte_je_baustelle_1222_inverse.sql", "utf8");
const KEY = "concept:v2_baustelle_rechte_1222";
const EL = KONTEN.einsatzleiter.sub, TL = KONTEN.teamleiter.sub;
let W;
const q = async (s, p) => (await W.query(s, p)).rows;
const schalter = (w) => q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text))
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [KEY, w]);
const setzen = (wer, konto, l) => als(W, wer, () => W.query("select public.v2_baustelle_rechte_setzen_1222($1, $2) r", [konto, l]));
const lesen = async (wer) => (await als(W, wer, () => W.query("select public.v2_baustelle_rechte_lesen_1222() r"))).rows[0].r;
const sicht = async (wer) => (await als(W, wer, () => W.query("select public.v2_sichtbare_baustellen_1220() r"))).rows[0].r;

beforeAll(async () => { W = await weltAufbauen(); }, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("droits par chantier", () => {
  it("① AUS : aucune ligne au départ, tout le monde voit tout, RPC 55000", async () => {
    expect((await q("select count(*)::int n from public.v2_baustelle_sicht_1220"))[0].n).toBe(0);
    for (const w of ["chefin", "einsatzleiter", "ma"]) expect(await sicht(w)).toEqual({ eingeschraenkt: false });
    expect(await code(setzen("master", EL, ["Nord"]))).toBe("55000");
    expect(await code(lesen("master"))).toBe("55000");
    await q("insert into public.v2_baustelle_sicht_1220 (user_id, baustelle) values ($1, 'Nord')", [KONTEN.chefin.sub]);
    expect(await sicht("chefin")).toEqual({ eingeschraenkt: true, baustellen: ["Nord"] });   // AUS : la règle d'hier, même pour la direction
  });
  it("④ AN : la direction voit tout, même si une ligne traîne", async () => {
    await schalter("an");
    expect(await sicht("chefin")).toEqual({ eingeschraenkt: false });
    await q("delete from public.v2_baustelle_sicht_1220");
  });
  it("② AN : poser, remplacer, lever ; seul le compte visé change ; trace sans nom de chantier", async () => {
    expect((await setzen("master", EL, [" Nord ", "Süd", "Nord", ""])).rows[0].r).toMatchObject({ eingeschraenkt: true, anzahl: 2 });
    expect(await sicht("einsatzleiter")).toEqual({ eingeschraenkt: true, baustellen: ["Nord", "Süd"] });
    expect(await sicht("teamleiter")).toEqual({ eingeschraenkt: false });
    await setzen("master", EL, ["Ost"]);
    expect(await sicht("einsatzleiter")).toEqual({ eingeschraenkt: true, baustellen: ["Ost"] });
    const l = await lesen("master");
    expect(l.konten).toMatchObject([{ konto: EL, baustellen: ["Ost"] }]);
    expect(l.immer_offen).toContain(KONTEN.chefin.sub); expect(l.immer_offen).toContain(KONTEN.master.sub); expect(l.immer_offen).not.toContain(EL);
    await setzen("master", EL, null);
    expect(await sicht("einsatzleiter")).toEqual({ eingeschraenkt: false });
    const spur = await q("select payload::text p from public.event_log where domaene = 'v2_baustelle_sicht' or payload::text like '%eingeschraenkt%'");
    expect(spur.length).toBe(3); for (const s of spur) expect(s.p).not.toMatch(/Nord|Süd|Ost/);
  });
  it("③ refus : autre profil, propre compte, Leitung, liste vide, compte inconnu — rien n'est écrit", async () => {
    for (const w of ["chefin", "einsatzleiter", "ma"]) expect(await code(setzen(w, TL, ["Nord"])), w).toBe("42501");
    expect(await code(lesen("einsatzleiter"))).toBe("42501");
    expect(await code(setzen("anon", TL, ["Nord"]))).toBe("42501");
    expect(await code(setzen("master", KONTEN.master.sub, ["Nord"]))).toBe("42501");
    expect(await code(setzen("master", KONTEN.chefin.sub, ["Nord"]))).toBe("22023");
    expect(await code(setzen("master", TL, []))).toBe("22023");
    expect(await code(setzen("master", TL, [" ", null]))).toBe("22023");
    expect(await code(setzen("master", "00000000-0000-4000-8000-00000000dead", ["Nord"]))).toBe("22023");
    expect((await q("select count(*)::int n from public.v2_baustelle_sicht_1220"))[0].n).toBe(0);
  });
  it("⑤ classe ; fonctions internes fermées ; policy de compte gültig posée", async () => {
    expect((await q("select klasse from public.tabellen_klassen where tabelle = 'v2_baustelle_sicht_1220'"))).toEqual([{ klasse: "referenz" }]);
    expect(await code(als(W, "chefin", () => W.query("select public.v2_baustelle_immer_offen_1222($1)", [EL])))).toBe("42501");
    expect((await q("select count(*)::int n from pg_policies where tablename = 'v2_baustelle_sicht_1220' and policyname = 'konto_gueltig_sperre'"))[0].n).toBe(1);
  });
  it("⑥ rejouée ×2 ; inverse ×2 : corps d'hier, lignes gardées ; re-aller", async () => {
    await W.exec(MIG); await W.exec(MIG); await setzen("master", EL, ["Nord"]);
    await W.exec(INV); await W.exec(INV);
    expect(await sicht("einsatzleiter")).toEqual({ eingeschraenkt: true, baustellen: ["Nord"] });
    expect((await q("select count(*)::int n from pg_proc where proname like 'v2_baustelle_%_1222'"))[0].n).toBe(0);
    await W.exec(MIG); expect((await lesen("master")).konten).toHaveLength(1);
  });
});
