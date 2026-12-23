// C2-EINSTELLEN C7 (23.12.2026) — 20261223150000 et son inverse sur l'arbre ENTIER des migrations (PGlite). DONNÉES INVENTÉES.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const NAME = "20261223150000_buero_abwesenheit_fiche_1223";
const MIG = fs.readFileSync(`supabase/migrations/${NAME}.sql`, "utf8");
const INV = fs.readFileSync(`supabase/rollback/${NAME}_inverse.sql`, "utf8");
const CLE = "fix:eine_abwesenheit_1217";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const fern = async (k, tag) => (await q("select public.zwilling_konto_abwesend($1, $2::date) z", [KONTEN[k].sub, tag]))[0].z;
const md5 = async () => (await q("select md5(prosrc) m from pg_proc where oid = 'public.zwilling_abwesenheit_zeitraeume()'::regprocedure"))[0].m;
const bild = async () => { const o = {}; for (const k of ["material", "kraftstoff", "chefin", "fuhrpark", "inaktiv"]) o[k] = await fern(k, "2026-12-29"); return o; };

beforeAll(async () => {
  W = await weltAufbauen();
  await schalter({ "zwilling:katalog_ueberall_1213": "an" });
  await q("update public.profiles set name = 'Testperson Kraftstoff' where id = $1", [KONTEN.kraftstoff.sub]);
  await q("update public.profiles set name = 'Testperson Doppelt' where id = $1", [KONTEN.chefin.sub]);
  const fiche = async (name, email) => (await q("insert into public.mitarbeiter (name, email) values ($1, $2) returning id", [name, email]))[0].id;
  const m = await fiche("Testperson Material", "material@m2droits.test");   // même courriel ; la fiche porte déjà un compte Mitarbeiter
  await q("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [m, KONTEN.ma2.sub]);
  const ids = [m, await fiche("testperson  kraftstoff", null), await fiche("Testperson Doppelt", "a@m2droits.test"), await fiche("Testperson Doppelt", "b@m2droits.test")];
  const antrag = (id, i, o = {}) => ({ id: "a" + i, mitarbeiterId: id, von: "2026-12-28", bis: "2026-12-31", status: "genehmigt", typ: "urlaub", ...o });
  await q(`insert into public.app_state (key, value) values ('state:antraege', $1) on conflict (key) do update set value = excluded.value`,
    [JSON.stringify([...ids.map((id, i) => antrag(id, i)), antrag(ids[0], 9, { von: "2027-01-04", bis: "2027-01-05", status: "offen" })])]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("20261223150000", () => {
  it("l'arbre porte la migration ; l'inverse rend le corps de production, au caractère", async () => {
    expect(await md5()).not.toBe("592bf64d51b75335bd7735fbfa201d92");
    await W.exec(INV); expect(await md5()).toBe("592bf64d51b75335bd7735fbfa201d92"); await W.exec(INV);
  });
  it("avant : le congé du bureau n'est pas vu ; après : vu par la fiche unique, même prise par un compte Mitarbeiter", async () => {
    await schalter({ [CLE]: "an" });
    expect(await bild()).toEqual({ material: false, kraftstoff: false, chefin: false, fuhrpark: false, inaktiv: false });
    await W.exec(MIG); await W.exec(MIG);
    expect(await bild()).toEqual({ material: true, kraftstoff: true, chefin: false, fuhrpark: false, inaktiv: false });   // deux fiches possibles : jamais deviné
    expect(await fern("material", "2027-01-04")).toBe(false);   // pas encore approuvé
    expect(await fern("material", "2027-01-02")).toBe(false);
  });
  it("rien n'est relié ; une session n'appelle pas la fonction", async () => {
    expect((await q("select mitarbeiter_uuid u from public.profiles where id = $1", [KONTEN.material.sub]))[0].u).toBe(null);
    expect((await q("select has_function_privilege('authenticated', 'public.zwilling_abwesenheit_zeitraeume()', 'execute') h"))[0].h).toBe(false);
  });
  it("clé éteinte : le résultat d'hier", async () => {
    await schalter({ [CLE]: "aus" });
    expect((await bild()).material).toBe(false);
  });
  it("un corps inconnu : erreur, rien n'est changé", async () => {
    await W.exec("create or replace function public.zwilling_abwesenheit_zeitraeume() returns table(konto uuid, von date, bis date) language plpgsql stable security definer set search_path to '' as 'begin return; end'");
    await expect(W.exec(MIG)).rejects.toThrow(/unbekannte Fassung/);
  });
});
