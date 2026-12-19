// ============================================================
//  AUDIT-SELBST D1 (19.12.2026, V2-SELBST) — migration 20261219650000 : le droit de la Selbstständigkeit est le droit
//  NOMMÉ sonder.zwilling_selbst_einstellen (role_permissions), jamais un nom de profil. Monde PGlite, toutes les migrations.
//  ① AUS (fix:selbst_recht_1219 absente) : chaque porte juge comme hier (Stopp chefin ; Fälle et Ziele chefin + master) ;
//  ② AN : Stopp, Rückgängig, Fälle, Ziele, « darf » = Geschäftsführung + Administrator (la saat) ; le reste 42501 ;
//  ③ AN : c'est le DROIT qui décide — donné à l'Einsatzleitung elle passe, retiré à la Geschäftsführung elle est refusée ;
//  ④ l'inverse : corps d'avant à l'octet, fonctions neuves et droit retirés.
//  Comptes inventés ; aucune paie.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { serverBauen } from "../zwei-tabs-c1/_zwei-tabs.js";
import { SPALTEN } from "../m2-s-droits/_welt.js";

const R = "sonder.zwilling_selbst_einstellen";
const KONTEN = SPALTEN.filter((x) => x !== "anon");
let S;
const ok = (r) => !(r && r.__fehler !== undefined);
const PORTEN = ["zwilling_selbststaendigkeit_lesen", "zwilling_selbststaendigkeit_setzen", "zwilling_selbststaendigkeit_zuruecknehmen", "v2_selbst_faelle", "zwilling_regler_soll_setzen"];
const def = async (n) => (await S.q("select pg_get_functiondef(p.oid) d from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname = $1", [n]))[0].d;

async function matrix() {
  const m = { darf: [], stopp: [], rueck: [], faelle: [], ziele: [] };
  for (const w of KONTEN) {
    const l = await S.rpc("zwilling_selbststaendigkeit_lesen", {}, w);
    if (ok(l) && l.darf === true) m.darf.push(w);
    const st = await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 1, p_domaene: "zentral", p_grund: null }, w);
    if (ok(st)) {
      m.stopp.push(w);
      if (ok(await S.rpc("zwilling_selbststaendigkeit_zuruecknehmen", { p_stufe: null, p_domaene: "zentral", p_version_erwartet: st.version }, w))) m.rueck.push(w);
    }
    if (ok(await S.rpc("v2_selbst_faelle", { p_tage: 1 }, w))) m.faelle.push(w);
    if (ok(await S.rpc("zwilling_regler_soll_setzen", { p_objektiv: "ablauf_fristgerecht:d1_test", p_wert: 80, p_grund: null }, w))) {
      m.ziele.push(w);
      await S.rpc("zwilling_regler_soll_setzen", { p_objektiv: "ablauf_fristgerecht:d1_test", p_wert: null, p_grund: null }, w);
    }
  }
  for (const k of Object.keys(m)) m[k].sort();
  return m;
}

beforeAll(async () => {
  S = await serverBauen();
  await S.schalter({ "zwilling:regler_1213": "an", "zwilling:autopilot_1214": "an", "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" });
  // le monde remplace role_permissions par la ligne de base de la prod APRÈS les migrations : la migration est rejouée
  // telle qu'elle tournera en prod (catalogue sans le droit → saat une fois)
  await S.q("delete from public.rechte_katalog where recht = $1", [R]);
  await S.db.exec(__anwenden(() => fs.readFileSync("supabase/migrations/20261219650000_selbst_recht_1219.sql", "utf8")));
}, 900_000);
afterAll(async () => { if (S) await S.db.close(); });

describe("① clé AUS : la règle d'hier, porte par porte", () => {
  it("Stopp / Rückgängig / darf : chefin ; Fälle et Ziele : chefin + master", async () => {
    expect(await matrix()).toEqual({ darf: ["chefin"], stopp: ["chefin"], rueck: ["chefin"], faelle: ["chefin", "master"], ziele: ["chefin", "master"] });
  }, 900_000);
  it("la saat : le droit au catalogue (master unentziehbar) et chez Geschäftsführung + Administrator", async () => {
    expect(await S.q("select standard, unentziehbar from public.rechte_katalog where recht = $1", [R])).toEqual([{ standard: ["master", "chefin"], unentziehbar: ["master"] }]);
    expect((await S.q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [R])).map((x) => x.r)).toEqual(["administrator", "geschaeftsfuehrung"]);
  });
});

describe("② clé AN : une seule règle, le droit nommé", () => {
  it("les cinq portes : chefin + master ; tout autre compte 42501", async () => {
    await S.schalter({ "fix:selbst_recht_1219": "an" });
    const m = await matrix();
    for (const k of Object.keys(m)) expect(m[k], k).toEqual(["chefin", "master"]);
    for (const w of ["ma", "inaktiv", "ohne", "einsatzleiter"]) expect(await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 1, p_domaene: "zentral", p_grund: null }, w), w).toEqual({ __fehler: "42501" });
  }, 900_000);
});

describe("③ clé AN : c'est le droit qui décide, jamais le nom", () => {
  it("donné à l'Einsatzleitung : elle stoppe ; retiré à la Geschäftsführung : refusée (42501)", async () => {
    await S.q("insert into public.role_permissions (rolle, permission) values ('einsatzleiter', $1)", [R]);
    const st = await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 1, p_domaene: "zentral", p_grund: null }, "einsatzleiter");
    expect(ok(st)).toBe(true);
    expect((await S.rpc("zwilling_selbststaendigkeit_lesen", {}, "einsatzleiter")).darf).toBe(true);
    await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: null, p_domaene: "zentral", p_grund: null }, "einsatzleiter");
    await S.q("delete from public.role_permissions where rolle = 'einsatzleiter' and permission = $1", [R]);
    await S.q("delete from public.role_permissions where rolle = 'geschaeftsfuehrung' and permission = $1", [R]);
    expect(await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 1, p_domaene: "zentral", p_grund: null }, "chefin")).toEqual({ __fehler: "42501" });
    expect((await S.rpc("zwilling_selbststaendigkeit_lesen", {}, "chefin")).darf).toBe(false);
    await S.q("insert into public.role_permissions (rolle, permission) values ('geschaeftsfuehrung', $1)", [R]);
    await S.schalter({ "fix:selbst_recht_1219": "aus" });
  }, 600_000);
});

describe("④ l'inverse", () => {
  it("corps d'avant à l'octet ; zwilling_selbst_darf / _recht_an retirées ; droit retiré", async () => {
    await S.db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261219650000_selbst_recht_1219_inverse.sql", "utf8")));
    const src = ["20261214120200_autopilot_autonomie.sql", "20261219640000_v2_kein_40001.sql", "20261218160000_v2_selbst_faelle_2.sql", "20261213090000_zwilling_regler.sql"]
      .map((f) => fs.readFileSync(`supabase/migrations/${f}`, "utf8")).join("\n");
    for (const n of PORTEN) {
      const d = await def(n);
      expect(d, n).not.toMatch(/zwilling_selbst_darf|zwilling_selbst_recht_an/);
      const koerper = d.slice(d.indexOf("$function$") + 10, d.lastIndexOf("$function$"));
      expect(koerper.length, n).toBeGreaterThan(100);
      expect(src.includes(koerper), `${n} : corps d'avant à l'octet`).toBe(true);
    }
    expect(await S.q("select count(*)::int n from pg_proc where proname in ('zwilling_selbst_darf', 'zwilling_selbst_recht_an')")).toEqual([{ n: 0 }]);
    expect(await S.q("select count(*)::int n from public.role_permissions where permission = $1", [R])).toEqual([{ n: 0 }]);
    expect(await S.q("select count(*)::int n from public.rechte_katalog where recht = $1", [R])).toEqual([{ n: 0 }]);
    const m = await matrix();
    expect(m).toEqual({ darf: ["chefin"], stopp: ["chefin"], rueck: ["chefin"], faelle: ["chefin", "master"], ziele: ["chefin", "master"] });
  }, 900_000);
});
