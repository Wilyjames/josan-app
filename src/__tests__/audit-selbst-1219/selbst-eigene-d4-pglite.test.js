// ============================================================
//  AUDIT-SELBST D4 (19.12.2026, V2-SELBST) — migration 20261219660000 : les lignes « eigene » (herkunft inhaberin)
//  suivent le niveau comme les autres, sous la clé serveur fix:selbst_eigene_1219. Monde PGlite, toutes les migrations.
//  ① AUS : comme hier — « eigene » à 2, motif « eigene » dans l'aperçu ;
//  ② AN : « eigene » au niveau de leur Bereich, sinon le global (4) ; l'aperçu ne garde chez la GF que paie et Projekte ;
//     un Stopp du Bereich les arrête aussi ;
//  ③ la ligne et l'ensemble disent la même chose (zwilling_autonomie_stufe = zwilling_autonomie_stufen), AUS et AN ;
//  ④ l'inverse : corps d'avant à l'octet, la fonction de clé retirée.
//  Aucune paie lue (les plafonds paie sont lus par leurs noms d'ancres seulement).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { serverBauen } from "../zwei-tabs-c1/_zwei-tabs.js";

let S;
const EIGENE = `select k.id, public.zwilling_selbst_bereich(k.id) b, public.zwilling_autonomie_stufe(k.id) s, public.zwilling_autonomie_grenze(k.id) g
  from public.zwilling_katalog k where k.art = 'aktion' and k.herkunft = 'inhaberin' order by k.id`;
const jetzt = async () => (await S.rpc("zwilling_selbststaendigkeit_lesen", {}, "chefin")).jetzt;
const gleich = async () => (await S.q(`select count(*)::int n from public.zwilling_katalog k join public.zwilling_autonomie_stufen() s on s.katalog_id = k.id
  where s.stufe is distinct from public.zwilling_autonomie_stufe(k.id)`))[0].n;

beforeAll(async () => {
  S = await serverBauen();
  await S.schalter({ "zwilling:regler_1213": "an", "zwilling:autopilot_1214": "an" });
}, 900_000);
afterAll(async () => { if (S) await S.db.close(); });

describe("① AUS : comme hier", () => {
  it("« eigene » à 2 (sous leur plafond) ; l'aperçu les compte « eigene » ; ligne = ensemble", async () => {
    const e = await S.q(EIGENE);
    expect(e.length).toBeGreaterThan(0);
    for (const z of e) expect(z.s, z.id).toBe(Math.min(2, z.g));
    expect((await jetzt()).warum.eigene).toBe(e.filter((z) => z.b !== "projekte").length);
    expect(await gleich()).toBe(0);
  }, 600_000);
});

describe("② AN : « eigene » suivent le niveau", () => {
  it("niveau du Bereich / global (4) sous leur plafond ; l'aperçu : restent paie et Projekte seulement ; ligne = ensemble", async () => {
    const vorher = await jetzt();
    await S.schalter({ "fix:selbst_eigene_1219": "an" });
    const e = await S.q(EIGENE);
    for (const z of e) expect(z.s, z.id).toBe(Math.min(z.b === "projekte" ? 2 : 4, z.g));
    const j = await jetzt();
    expect(j.warum.eigene).toBe(0);
    expect(j.bleiben).toBe(j.warum.lohn + j.warum.projekte);
    expect(j.allein).toBe(vorher.allein + vorher.warum.eigene);
    expect(j.allein + j.bleiben).toBe(j.aktionen);
    expect(await gleich()).toBe(0);
  }, 600_000);
  it("un Stopp du Bereich arrête aussi ses lignes « eigene » ; le retour les rend au niveau", async () => {
    const z = (await S.q(EIGENE)).find((x) => x.b !== "projekte" && x.g >= 4);
    const st = await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 1, p_domaene: z.b, p_grund: null });
    expect((await S.q("select public.zwilling_autonomie_stufe($1) s", [z.id]))[0].s).toBe(1);
    await S.rpc("zwilling_selbststaendigkeit_zuruecknehmen", { p_stufe: null, p_domaene: z.b, p_version_erwartet: st.version });
    expect((await S.q("select public.zwilling_autonomie_stufe($1) s", [z.id]))[0].s).toBe(4);
    await S.schalter({ "fix:selbst_eigene_1219": "aus" });
    expect((await S.q("select public.zwilling_autonomie_stufe($1) s", [z.id]))[0].s).toBe(2);
  }, 600_000);
});

describe("③ l'inverse", () => {
  it("corps d'avant à l'octet ; zwilling_selbst_eigene_an retirée ; « eigene » à 2", async () => {
    await S.db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261219660000_selbst_eigene_1219_inverse.sql", "utf8")));
    const src = ["20261214120200_autopilot_autonomie.sql", "20261214120800_regler_schnell.sql"].map((f) => fs.readFileSync(`supabase/migrations/${f}`, "utf8")).join("\n");
    for (const n of ["zwilling_selbst_stufe_mit", "zwilling_autonomie_stufen", "zwilling_selbst_vorschau"]) {
      const d = (await S.q("select pg_get_functiondef(p.oid) d from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname = $1", [n]))[0].d;
      const koerper = d.slice(d.indexOf("$function$") + 10, d.lastIndexOf("$function$"));
      expect(koerper.length, n).toBeGreaterThan(100);
      expect(src.includes(koerper), `${n} : corps d'avant à l'octet`).toBe(true);
    }
    expect(await S.q("select count(*)::int n from pg_proc where proname = 'zwilling_selbst_eigene_an'")).toEqual([{ n: 0 }]);
    for (const z of await S.q(EIGENE)) expect(z.s, z.id).toBe(Math.min(2, z.g));
    expect(await gleich()).toBe(0);
  }, 600_000);
});
