// ============================================================
//  FIX-PROFILS LOT 3 (REPRISE C7, 17.12.2026) — 20261217200200_fix_traeger_profil sur l'arbre ENTIER (PGlite).
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
//   ① clé AUS : la lecture des Träger = celle du corps d'avant (inverse rejoué), au caractère ; tout compte du bureau
//      peut encore être choisi (le comportement d'hier) ;
//   ② clé AN : seul un compte qui porte le profil ; aucun Träger pour « lohn » (aufheben permis) ; la lecture dit
//      `nur_eigene` et les profils de chaque compte ;
//   ③ le cas existant (Träger hors profil) est SIGNALÉ en agrégats, jamais modifié ;
//   ④ inverse : les corps d'avant, les fonctions du lot retirées, les lignes intactes.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { traegerKonten, traegerWahlGesperrt } from "../../lib/fixTraegerProfil1217.js";

const J = (x) => JSON.stringify(x);
const MIG = fs.readFileSync("supabase/migrations/20261217200200_fix_traeger_profil.sql", "utf8");
const INV = fs.readFileSync("supabase/rollback/20261217200200_fix_traeger_profil_inverse.sql", "utf8");
const CLE = "fix:traeger_profil_1217";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p = []) => {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `FEHLER ${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const LESEN = "select public.zwilling_traeger_lesen() r";
const SETZEN = "select public.zwilling_profil_traeger_setzen($1, $2::uuid[]) r";
const ohneTag = (r) => (r && typeof r === "object" ? J({ ...r, tag: undefined }) : r);

beforeAll(async () => {
  W = await weltAufbauen();
  await schalter({ "fix:nur_hauptprofil_1213": "an", "zwilling:katalog_verteilung_1213": "an" });
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("fix:traeger_profil_1217", () => {
  it("① clé AUS : même lecture qu'avec le corps d'avant ; un compte hors profil passe encore", async () => {
    await ohne(CLE);
    const jetzt = ohneTag(await als("chefin", LESEN));
    await W.exec(INV);
    expect(ohneTag(await als("chefin", LESEN))).toBe(jetzt);
    await W.exec(MIG);
    for (const v of ["aus", "AN"]) { await schalter({ [CLE]: v }); expect(ohneTag(await als("chefin", LESEN)), v).toBe(jetzt); }
    await ohne(CLE);
    const r = await als("chefin", SETZEN, ["fahrgemeinschaft", [KONTEN.material.sub]]);   // le cas de la prod, rejoué
    expect(r.konten).toEqual([KONTEN.material.sub]);
    const l = JSON.parse(jetzt);
    expect(l.nur_eigene).toBeUndefined();
    expect(traegerKonten(l, "fahrgemeinschaft")).toBe(l.konten);                              // client : la même liste
    expect(traegerWahlGesperrt(l, "lohn")).toBe(false);
  });

  it("② clé AN : seulement un porteur du profil ; jamais pour la paie", async () => {
    await schalter({ [CLE]: "an" });
    expect(await als("chefin", SETZEN, ["kraftstoff", [KONTEN.material.sub]])).toBe("FEHLER 22023");
    const ok = await als("chefin", SETZEN, ["kraftstoff", [KONTEN.kraftstoff.sub]]);
    expect(ok.konten).toEqual([KONTEN.kraftstoff.sub]);
    expect(await als("chefin", SETZEN, ["lohn", [KONTEN.lohn.sub]])).toBe("FEHLER 22023");
    expect((await als("chefin", SETZEN, ["kraftstoff", []])).konten).toEqual([]);               // aufheben : permis
    expect(await als("material", SETZEN, ["material", [KONTEN.material.sub]])).toBe("FEHLER 42501");   // droit inchangé
    const l = await als("chefin", LESEN);
    expect(l.nur_eigene).toBe(true);
    const k = l.konten.find((x) => x.id === KONTEN.kraftstoff.sub);
    expect(k.profile).toContain("kraftstoff");
    expect(traegerKonten(l, "kraftstoff").map((x) => x.id)).toContain(KONTEN.kraftstoff.sub);
    expect(traegerKonten(l, "kraftstoff").every((x) => x.profile.includes("kraftstoff"))).toBe(true);
    expect(traegerWahlGesperrt(l, "lohn")).toBe(true);
    expect(traegerWahlGesperrt(l, "kraftstoff")).toBe(false);
  });

  it("③ le Träger hors profil existant est signalé (agrégats, aucun compte), pas modifié", async () => {
    const r = (await q("select public.zwilling_traeger_ohne_profil_lesen() r"))[0].r;
    expect(r).toEqual({ anzahl: 1, profile: ["fahrgemeinschaft"] });
    const n = await q("select count(*)::int n from public.zwilling_profil_traeger where profil = 'fahrgemeinschaft' and entfernt_am is null");
    expect(n[0].n).toBe(1);
    expect(await als("chefin", "select public.zwilling_traeger_ohne_profil_lesen() r")).toBe("FEHLER 42501");
  });

  it("④ inverse : corps d'avant (hors profil de nouveau accepté), fonctions du lot retirées, lignes intactes", async () => {
    const vorher = await q("select profil, konto, entfernt_am is null aktiv from public.zwilling_profil_traeger order by profil, konto");
    await W.exec(INV);
    expect(await q("select profil, konto, entfernt_am is null aktiv from public.zwilling_profil_traeger order by profil, konto")).toEqual(vorher);
    expect((await q("select to_regprocedure('public.fix_traeger_1217_an()') f"))[0].f).toBe(null);
    const r = await als("chefin", SETZEN, ["kraftstoff", [KONTEN.material.sub]]);
    expect(r.konten).toEqual([KONTEN.material.sub]);
  });
});
