// ============================================================
//  AUDIT-SELBST D2 (19.12.2026, V2-SELBST) — migration 20261219670000 (sur 660000) : le Stopp d'un Bereich de la
//  Selbstständigkeit est un PLAFOND absolu, sous la clé serveur fix:selbst_stopp_deckel_1219. Monde PGlite, toutes les migrations.
//  ① AUS : comme hier — sous un Stopp Planung, la ligne réglée en expert reste à 4 ; le niveau Netz d'un Ablauf l'emporte ;
//  ② AN : la ligne expert (une ligne ET l'ensemble), la Katalogzeile de la Vernetzung, l'Ablauf Netz : plafonnés à 1 ;
//     un autre Bereich n'est pas touché ; l'aperçu de la page compte la ligne chez la GF ;
//  ③ AN : « Rückgängig » rend exactement l'état d'avant — les lignes de réglage n'ont jamais été touchées ;
//  ④ le Stopp Pupitre (planspiel:pupitre_stopp_1217) reste prioritaire (0) ;
//  ⑤ l'inverse : corps d'avant à l'octet (660000, 450000), la fonction de clé retirée.
//  Comptes et données inventés ; aucune paie.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { serverBauen } from "../zwei-tabs-c1/_zwei-tabs.js";

let S, K, K2;
const stufe = async (id) => (await S.q("select public.zwilling_autonomie_stufe($1) s", [id]))[0].s;
const menge = async (id) => (await S.q("select s.stufe from public.zwilling_autonomie_stufen() s where s.katalog_id = $1", [id]))[0].stufe;
const vs = async (ablauf, dom, katalog = null) => (await S.q("select public.vernetzung_stufe($1, null, $3, $2) j", [ablauf, dom, katalog]))[0].j;
const stopp = async (b) => S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 1, p_domaene: b, p_grund: null });
const zurueck = async (b, st) => S.rpc("zwilling_selbststaendigkeit_zuruecknehmen", { p_stufe: null, p_domaene: b, p_version_erwartet: st.version });
const KAT = (b) => `select k.id from public.zwilling_katalog k where k.art = 'aktion' and public.zwilling_selbst_bereich(k.id) = '${b}'
  and public.zwilling_autonomie_grenze(k.id) >= 4 and k.herkunft <> 'inhaberin' order by k.id limit 1`;

beforeAll(async () => {
  S = await serverBauen();
  await S.schalter({ "zwilling:regler_1213": "an", "zwilling:autopilot_1214": "an", "autopilot:plan_1214": "an", "concept:vernetzung_1217": "an" });
  K = (await S.q(KAT("planung")))[0].id;
  K2 = (await S.q(KAT("terrain")))[0].id;
  for (const id of [K, K2]) expect(await S.rpc("zwilling_autonomie_setzen", { p_id: id, p_stufe: 4, p_grund: null })).toMatchObject({ stufe: 4 });
  await S.q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'd2_ablauf', 'alle', 3)");
}, 900_000);
afterAll(async () => { if (S) await S.db.close(); });

describe("① AUS : les deux trous d'hier", () => {
  it("Stopp Planung : la ligne expert reste 4 ; l'Ablauf Netz reste 4", async () => {
    const st = await stopp("planung");
    expect(await stufe(K)).toBe(4);
    expect(await menge(K)).toBe(4);
    expect((await vs("d2_ablauf", "plan")).wirksam).toBe(4);
    expect((await vs("d2_unbekannt", "plan", K)).wirksam).toBe(4);
    await zurueck("planung", st);
  }, 600_000);
});

describe("② AN : le Stopp plafonne tout son Bereich", () => {
  it("ligne expert, ensemble, Katalogzeile, Ablauf Netz → 1 ; Terrain intouché ; l'aperçu compte la ligne chez la GF", async () => {
    await S.schalter({ "fix:selbst_stopp_deckel_1219": "an" });
    const vor = (await S.rpc("zwilling_selbststaendigkeit_lesen", {}, "chefin")).jetzt;
    const st = await stopp("planung");
    expect(await stufe(K)).toBe(1);
    expect(await menge(K)).toBe(1);
    const a = await vs("d2_ablauf", "plan");
    expect(a).toMatchObject({ wirksam: 1, deckel: 1, deckel_quelle: "selbst_stopp" });
    expect((await vs("d2_unbekannt", "plan", K)).wirksam).toBe(1);
    expect(await stufe(K2)).toBe(4);
    expect((await vs("d2_ablauf", "terrain")).wirksam).toBe(4);
    const nach = (await S.rpc("zwilling_selbststaendigkeit_lesen", {}, "chefin")).jetzt;
    expect(nach.allein).toBeLessThan(vor.allein);
    expect(nach.allein + nach.bleiben).toBe(nach.aktionen);
    const gleich = (await S.q(`select count(*)::int n from public.zwilling_katalog k join public.zwilling_autonomie_stufen() s on s.katalog_id = k.id
      where s.stufe is distinct from public.zwilling_autonomie_stufe(k.id)`))[0].n;
    expect(gleich).toBe(0);
    globalThis.__d2 = st;
  }, 600_000);
});

describe("③ AN : Rückgängig rend l'état d'avant", () => {
  it("ligne expert 4, Ablauf 4 ; les lignes de réglage n'ont pas bougé", async () => {
    expect(await zurueck("planung", globalThis.__d2)).toMatchObject({ bereich: "planung" });
    expect(await stufe(K)).toBe(4);
    expect((await vs("d2_ablauf", "plan")).wirksam).toBe(4);
    expect(await S.q("select stufe from public.zwilling_autonomie where katalog_id = $1", [K])).toEqual([{ stufe: 4 }]);
    expect(await S.q("select stufe from public.netz_motor_stufen where element = 'd2_ablauf'")).toEqual([{ stufe: 3 }]);
  }, 600_000);
});

describe("④ le Stopp Pupitre reste prioritaire", () => {
  it("planspiel:pupitre_stopp_1217 AN + Bereich « plan » stoppé au pupitre → 0, avant le plafond", async () => {
    await S.schalter({ "planspiel:pupitre_stopp_1217": "an" });
    await S.q("insert into public.zwilling_bereich_stopp (domaene) values ('plan')");
    const st = await stopp("planung");
    expect((await vs("d2_ablauf", "plan")).wirksam).toBe(0);
    await zurueck("planung", st);
    await S.q("delete from public.zwilling_bereich_stopp where domaene = 'plan'");
    await S.schalter({ "planspiel:pupitre_stopp_1217": "aus", "fix:selbst_stopp_deckel_1219": "aus" });
  }, 600_000);
});

describe("⑤ l'inverse", () => {
  it("corps d'avant à l'octet ; zwilling_selbst_stopp_deckel_an retirée ; le trou d'hier revient", async () => {
    await S.db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261219670000_selbst_stopp_deckel_1219_inverse.sql", "utf8")));
    const src = ["20261219660000_selbst_eigene_1219.sql", "20261218450000_bereich_stopp.sql"].map((f) => fs.readFileSync(`supabase/migrations/${f}`, "utf8")).join("\n");
    for (const n of ["zwilling_selbst_stufe_mit", "zwilling_autonomie_stufen", "zwilling_selbst_vorschau", "vernetzung_stufe"]) {
      const d = (await S.q("select pg_get_functiondef(p.oid) d from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname = $1", [n]))[0].d;
      const koerper = d.slice(d.indexOf("$function$") + 10, d.lastIndexOf("$function$"));
      expect(koerper.length, n).toBeGreaterThan(100);
      expect(src.includes(koerper), `${n} : corps d'avant à l'octet`).toBe(true);
    }
    expect(await S.q("select count(*)::int n from pg_proc where proname = 'zwilling_selbst_stopp_deckel_an'")).toEqual([{ n: 0 }]);
    await S.schalter({ "fix:selbst_stopp_deckel_1219": "an" });
    const st = await stopp("planung");
    expect(await stufe(K)).toBe(4);
    await zurueck("planung", st);
  }, 600_000);
});
