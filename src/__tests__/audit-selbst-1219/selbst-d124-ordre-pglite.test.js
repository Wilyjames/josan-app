// ============================================================
//  AUDIT-SELBST D1 + D4 + D2 (19.12.2026, V2-SELBST, ordre imposé par COORD) — l'ORDRE COMPLET 510000 → 670000 :
//  20261219640000_v2_kein_40001 (RECETTE, PT409) → 650000 (D1, droit nommé) → 660000 (D4, « eigene ») → 670000 (D2, plafond).
//  ① toutes les migrations de 510000 à 670000 sont jouées, dans l'ordre ; ② les corps finaux portent ENSEMBLE PT409, la garde
//  D1, la règle D4 et le plafond D2 (aucune n'en écrase une autre) ; ③ clés AN : ils agissent ensemble (Rückgängig PT409 pour
//  l'Administrator, « eigene » à 4, Stopp = plafond) ; ④ la chaîne des inverses 670000 → 660000 → 650000 rend les corps de
//  l'état 640000 à l'octet. Monde PGlite, comptes inventés ; aucune paie.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { serverBauen } from "../zwei-tabs-c1/_zwei-tabs.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

const R = "sonder.zwilling_selbst_einstellen";
const D124 = ["20261219650000_selbst_recht_1219.sql", "20261219660000_selbst_eigene_1219.sql", "20261219670000_selbst_stopp_deckel_1219.sql"];
let S, VOR;
const def = async (n) => (await S.q("select pg_get_functiondef(p.oid) d from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname = $1", [n]))[0].d;
const NAMEN = ["zwilling_selbststaendigkeit_lesen", "zwilling_selbststaendigkeit_setzen", "zwilling_selbststaendigkeit_zuruecknehmen", "v2_selbst_faelle",
  "zwilling_regler_soll_setzen", "zwilling_selbst_stufe_mit", "zwilling_autonomie_stufen", "zwilling_selbst_vorschau", "vernetzung_stufe"];

beforeAll(async () => {
  S = await serverBauen();
  await S.schalter({ "zwilling:regler_1213": "an", "zwilling:autopilot_1214": "an", "autopilot:plan_1214": "an", "concept:vernetzung_1217": "an" });
  // le monde remet role_permissions à la ligne de base de prod après les migrations : la saat de 650000 rejouée telle qu'en prod
  await S.q("delete from public.rechte_katalog where recht = $1", [R]);
  await S.db.exec(fs.readFileSync(`supabase/migrations/${D124[0]}`, "utf8"));
}, 900_000);
afterAll(async () => { if (S) await S.db.close(); });

describe("① l'ordre", () => {
  it("510000 … 640000 (kein_40001) puis 650000, 660000, 670000 — et rien après dans la pose", () => {
    const l = migrationsListe().filter((f) => f >= "20261219510000");
    const i = l.indexOf("20261219640000_v2_kein_40001.sql");
    expect(i).toBeGreaterThanOrEqual(0);
    expect(l.slice(i + 1)).toEqual(D124);
  });
});

describe("② les corps finaux portent tout, ensemble", () => {
  it("zuruecknehmen : PT409 ET la garde D1 ; stufe_mit / ensemble / aperçu : D4 ET D2 ; enveloppe : Pupitre ET D2", async () => {
    const z = await def("zwilling_selbststaendigkeit_zuruecknehmen");
    expect(z).toContain("errcode = 'PT409'");
    expect(z).not.toContain("'40001'");
    expect(z).toContain("public.zwilling_selbst_darf(public.zwilling_regler_garde())");
    for (const n of ["zwilling_selbststaendigkeit_lesen", "zwilling_selbststaendigkeit_setzen", "v2_selbst_faelle", "zwilling_regler_soll_setzen"]) expect(await def(n), n).toMatch(/zwilling_selbst_darf|zwilling_selbst_recht_an/);
    for (const n of ["zwilling_selbst_stufe_mit", "zwilling_autonomie_stufen", "zwilling_selbst_vorschau"]) {
      const d = await def(n);
      expect(d, n).toContain("zwilling_selbst_eigene_an");
      expect(d, n).toContain("zwilling_selbst_stopp_deckel_an");
    }
    const v = await def("vernetzung_stufe");
    expect(v).toContain("zwilling_bereich_stopp_an()");
    expect(v).toContain("selbst_stopp");
  }, 600_000);
});

describe("③ clés AN : ils agissent ensemble", () => {
  it("l'Administrator stoppe (D1), la ligne « eigene » suit le Bereich (D4) et tombe à 1 sous le Stopp (D2) ; mauvaise version → PT409", async () => {
    await S.schalter({ "fix:selbst_recht_1219": "an", "fix:selbst_eigene_1219": "an", "fix:selbst_stopp_deckel_1219": "an" });
    const e = (await S.q(`select k.id, public.zwilling_selbst_bereich(k.id) b from public.zwilling_katalog k where k.art = 'aktion' and k.herkunft = 'inhaberin'
      and public.zwilling_autonomie_grenze(k.id) >= 4 and public.zwilling_selbst_bereich(k.id) <> 'projekte' order by k.id limit 1`))[0];
    expect((await S.q("select public.zwilling_autonomie_stufe($1) s", [e.id]))[0].s).toBe(4);
    const st = await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 1, p_domaene: e.b, p_grund: null }, "master");
    expect(st).toMatchObject({ bereich: e.b, stufe: 1 });
    expect((await S.q("select public.zwilling_autonomie_stufe($1) s", [e.id]))[0].s).toBe(1);
    expect(await S.rpc("zwilling_selbststaendigkeit_zuruecknehmen", { p_stufe: null, p_domaene: e.b, p_version_erwartet: st.version + 3 }, "master")).toEqual({ __fehler: "PT409" });
    expect(await S.rpc("zwilling_selbststaendigkeit_zuruecknehmen", { p_stufe: null, p_domaene: e.b, p_version_erwartet: st.version }, "einsatzleiter")).toEqual({ __fehler: "42501" });
    expect(await S.rpc("zwilling_selbststaendigkeit_zuruecknehmen", { p_stufe: null, p_domaene: e.b, p_version_erwartet: st.version }, "master")).toMatchObject({ bereich: e.b });
    expect((await S.q("select public.zwilling_autonomie_stufe($1) s", [e.id]))[0].s).toBe(4);
    await S.schalter({ "fix:selbst_recht_1219": "aus", "fix:selbst_eigene_1219": "aus", "fix:selbst_stopp_deckel_1219": "aus" });
  }, 600_000);
});

describe("④ la chaîne des inverses rend l'état 640000", () => {
  it("670000⁻¹ → 660000⁻¹ → 650000⁻¹ : chaque corps = celui d'avant 650000, à l'octet ; fonctions neuves retirées", async () => {
    for (const f of [...D124].reverse()) await S.db.exec(fs.readFileSync(`supabase/rollback/${f.replace(".sql", "_inverse.sql")}`, "utf8"));
    const src = ["20261214120200_autopilot_autonomie.sql", "20261219640000_v2_kein_40001.sql", "20261218160000_v2_selbst_faelle_2.sql", "20261213090000_zwilling_regler.sql",
      "20261214120800_regler_schnell.sql", "20261218450000_bereich_stopp.sql"].map((f) => fs.readFileSync(`supabase/migrations/${f}`, "utf8")).join("\n");
    for (const n of NAMEN) {
      const d = await def(n);
      const koerper = d.slice(d.indexOf("$function$") + 10, d.lastIndexOf("$function$"));
      expect(koerper.length, n).toBeGreaterThan(100);
      expect(src.includes(koerper), `${n} : corps de l'état 640000 à l'octet`).toBe(true);
    }
    expect(await def("zwilling_selbststaendigkeit_zuruecknehmen")).toContain("errcode = 'PT409'");
    expect(await S.q("select count(*)::int n from pg_proc where proname in ('zwilling_selbst_darf', 'zwilling_selbst_recht_an', 'zwilling_selbst_eigene_an', 'zwilling_selbst_stopp_deckel_an')")).toEqual([{ n: 0 }]);
    expect(await S.q("select count(*)::int n from public.rechte_katalog where recht = $1", [R])).toEqual([{ n: 0 }]);
  }, 600_000);
});
