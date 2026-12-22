// ============================================================
//  AUDIT-SELBST (plan 1217, 19.12.2026, fenêtre V2-SELBST) — les constats de docs/plan-1217/AUDIT-SELBST.md, rejoués sur
//  le monde PGlite (TOUTES les migrations de l'essai f6dfbfac68, droits de production, comptes inventés ; aucune paie lue).
//  Chaque `it` porte le numéro du constat. Un constat « DÉFAUT » décrit l'état d'aujourd'hui : quand le défaut est corrigé,
//  son test doit être retourné dans le même commit (c'est voulu : le banc dit ce qui est vrai, pas ce qu'on souhaite).
//  ① droits réels des quatre portes (Stopp, Rückgängig, Fälle, Ziele) par compte ;
//  ② niveaux en vigueur (« automatique sauf paie et Projekte ») et l'aperçu compté par le serveur ;
//  ③ effet réel d'un Stopp et de son Rückgängig ; ④ ce que le Stopp NE couvre PAS (D2) ;
//  ⑤ Fälle : jamais de 0 inventé, jamais Lohn ni Geld ; ⑥ Geld au niveau 4 sans ligne ni Stopp à l'écran V2 (D3).
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { serverBauen } from "../zwei-tabs-c1/_zwei-tabs.js";
import { SPALTEN } from "../m2-s-droits/_welt.js";
import { AUSGESCHLOSSEN, NAME } from "../../modules/v2/ansicht/selbst.js";

let S;
const code = (r) => (r && r.__fehler !== undefined ? r.__fehler : "ok");
const KONTEN = SPALTEN.filter((x) => x !== "anon");

beforeAll(async () => {
  S = await serverBauen();
  await S.schalter({ "zwilling:regler_1213": "an", "zwilling:autopilot_1214": "an", "tagesbericht:modul": "an", "tagesbericht:ablauf": "an",
    "autopilot:plan_1214": "an", "concept:vernetzung_1217": "an" });
}, 900_000);
afterAll(async () => { if (S) await S.db.close(); });

describe("① droits réels des portes (serveur)", () => {
  it("D1 · Stopp / Rückgängig : la Geschäftsführung SEULE ; l'Administrator (master) refusé (42501) ; écriture jugée sur le NOM de profil « chefin »", async () => {
    const m = {};
    for (const w of KONTEN) {
      const s = await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 3, p_domaene: "zentral", p_grund: null }, w);
      if (code(s) === "ok") await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: null, p_domaene: "zentral", p_grund: null }, "chefin");
      m[w] = code(s);
    }
    expect(Object.keys(m).filter((w) => m[w] === "ok")).toEqual(["chefin"]);
    expect(m.master).toBe("42501");
    const sql = fs.readFileSync("supabase/migrations/20261214120200_autopilot_autonomie.sql", "utf8");
    expect(sql).toMatch(/zwilling_regler_leitung\(ich\) is distinct from 'chefin'/);
    expect(fs.readFileSync("supabase/migrations/20261218580000_selbst_rueckgaengig_version.sql", "utf8")).toMatch(/is distinct from 'chefin'/);
  }, 600_000);
  it("D1 · lecture de la page : tout le bureau ; « darf » = Geschäftsführung seule ; MA, compte inactif, sans profil : 42501", async () => {
    for (const w of KONTEN) {
      const l = await S.rpc("zwilling_selbststaendigkeit_lesen", {}, w);
      if (["ma", "ma2", "inaktiv", "ohne"].includes(w)) expect(code(l), w).toBe("42501");
      else expect(l.darf, w).toBe(w === "chefin");
    }
  }, 600_000);
  it("D1 · trois portes, trois règles : Fälle = chefin + master ; Ziele (Soll) = chefin + master ; Stopp = chefin", async () => {
    const faelle = [], ziele = [];
    for (const w of KONTEN) {
      if (code(await S.rpc("v2_selbst_faelle", { p_tage: 1 }, w)) === "ok") faelle.push(w);
      const z = await S.rpc("zwilling_regler_soll_setzen", { p_objektiv: "ablauf_fristgerecht:audit_test", p_wert: 80, p_grund: null }, w);
      if (code(z) === "ok") { ziele.push(w); await S.rpc("zwilling_regler_soll_setzen", { p_objektiv: "ablauf_fristgerecht:audit_test", p_wert: null, p_grund: null }, w); }
    }
    expect(faelle.sort()).toEqual(["chefin", "master"]);
    expect(ziele.sort()).toEqual(["chefin", "master"]);
  }, 600_000);
});

describe("② niveaux en vigueur : automatique (4) partout, sauf Projekte (2) et la paie", () => {
  it("global 4 ; chaque Bereich hérite 4, Projekte 2 (graines du 14.12) ; aucune ligne expert", async () => {
    const l = await S.rpc("zwilling_selbststaendigkeit_lesen", {}, "chefin");
    expect(l.global).toBe(4);
    const w = Object.fromEntries(l.bereiche.map((b) => [b.bereich, b.wirksam]));
    expect(w).toEqual({ planung: 4, terrain: 4, leistung: 4, projekte: 2, geld: 4, ressourcen: 4, konformitaet: 4, kommunikation: 4, ablaeufe: 4, zentral: 4 });
    expect((await S.q("select count(*)::int n from public.zwilling_autonomie"))[0].n).toBe(0);
    for (const d of ["netz", "plan", "terrain", "ln", "geld", "res", "verw", "komm"]) expect((await S.q("select public.autopilot_stufe($1) s", [d]))[0].s, d).toBe(4);
  }, 600_000);
  it("D4 · l'aperçu du niveau 4 (compté par le serveur) : restent chez la GF Lohn, Projekte ET les lignes « eigene » (herkunft inhaberin)", async () => {
    const j = (await S.rpc("zwilling_selbststaendigkeit_lesen", {}, "chefin")).jetzt;
    expect(j.allein + j.bleiben).toBe(j.aktionen);
    expect(j.nach_ja).toBe(0);
    expect(j.warum.lohn).toBeGreaterThan(0);
    expect(j.warum.projekte).toBeGreaterThan(0);
    expect(j.warum.eigene).toBeGreaterThan(0);   // D4 : ni paie ni Projekte — à confirmer par la propriétaire
    expect(j.warum.lohn + j.warum.projekte + j.warum.eigene).toBe(j.bleiben);
  }, 600_000);
});

describe("③ le Stopp et son Rückgängig font ce qu'ils disent", () => {
  it("Stopp Planung → autopilot_an('plan') faux, Vernetzung niveau 1 ; Rückgängig (version) → retour, autopilot_an vrai", async () => {
    const an = async () => (await S.q("select public.autopilot_an('plan') a"))[0].a;
    const vs = async () => (await S.q("select public.vernetzung_stufe('audit_unbekannt', null, null, 'plan') j"))[0].j;
    expect(await an()).toBe(true);
    const st = await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 1, p_domaene: "planung", p_grund: null });
    expect(st.vorher).toBeNull();
    expect(await an()).toBe(false);
    expect((await vs()).wirksam).toBe(1);
    expect(code(await S.rpc("zwilling_selbststaendigkeit_zuruecknehmen", { p_stufe: null, p_domaene: "planung", p_version_erwartet: st.version + 5 }))).toBe("PT409");   // v2_kein_40001 (640000) : conflit de version = PT409
    expect(code(await S.rpc("zwilling_selbststaendigkeit_zuruecknehmen", { p_stufe: null, p_domaene: "planung", p_version_erwartet: st.version }))).toBe("ok");
    expect(await an()).toBe(true);
    expect((await vs()).wirksam).toBe(4);
  }, 600_000);
});

describe("④ D2 · ce que le Stopp d'un Bereich ne couvre pas (« hält neue Starts an » est trop fort)", () => {
  it("une ligne réglée en expert (zwilling_autonomie) reste à 4 sous un Stopp du Bereich", async () => {
    const k = (await S.q(`select k.id from public.zwilling_katalog k where k.art = 'aktion' and public.zwilling_selbst_bereich(k.id) = 'planung'
      and public.zwilling_autonomie_grenze(k.id) >= 4 and k.herkunft <> 'inhaberin' order by k.id limit 1`))[0];
    expect(code(await S.rpc("zwilling_autonomie_setzen", { p_id: k.id, p_stufe: 4, p_grund: null }))).toBe("ok");
    const st = await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 1, p_domaene: "planung", p_grund: null });
    expect((await S.q("select public.zwilling_autonomie_stufe($1) s", [k.id]))[0].s).toBe(4);
    await S.rpc("zwilling_selbststaendigkeit_zuruecknehmen", { p_stufe: null, p_domaene: "planung", p_version_erwartet: st.version });
    await S.q("delete from public.zwilling_autonomie where katalog_id = $1", [k.id]);
  }, 600_000);
  it("un niveau Netz posé sur un Ablauf (netz_motor_stufen) l'emporte sur le Stopp du domaine", async () => {
    await S.q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'audit_ablauf', 'alle', 3)");
    const st = await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 1, p_domaene: "planung", p_grund: null });
    const j = (await S.q("select public.vernetzung_stufe('audit_ablauf', null, null, 'plan') j"))[0].j;
    expect(j.quelle).not.toBe("domaene");
    expect(j.wirksam).toBe(4);
    await S.rpc("zwilling_selbststaendigkeit_zuruecknehmen", { p_stufe: null, p_domaene: "planung", p_version_erwartet: st.version });
    await S.q("delete from public.netz_motor_stufen where element = 'audit_ablauf'");
  }, 600_000);
});

describe("⑤ Fälle : jamais un 0 inventé, jamais Lohn ni Geld", () => {
  it("v2_selbst_faelle ne rend aucun Bereich sans trace (Projekte, Zentrale, Leistung → « nicht gemessen ») ni Lohn ni Geld", async () => {
    const f = await S.rpc("v2_selbst_faelle", { p_tage: 7 }, "chefin");
    const keys = Object.keys(f.bereiche);
    for (const k of ["lohn", "geld", "projekte", "zentral", "leistung"]) expect(keys, k).not.toContain(k);
    for (const k of keys) for (const [s, n] of Object.entries(f.bereiche[k])) if (n != null) expect(Number.isInteger(n) && n >= 0, `${k}.${s}`).toBe(true);
  }, 600_000);
});

describe("⑥ D3 · Geld : niveau 4 au serveur, mais l'écran V2 le range « ausgeschlossen · nie automatisch », sans ligne ni Stopp", () => {
  it("Geld wirksam 4 et des actions Geld « allein » ; l'écran V2 n'a pas de Stopp Geld", async () => {
    const l = await S.rpc("zwilling_selbststaendigkeit_lesen", {}, "chefin");
    expect(l.bereiche.find((b) => b.bereich === "geld").wirksam).toBe(4);
    const n = (await S.q("select count(*)::int n from public.zwilling_katalog k where k.art = 'aktion' and public.zwilling_selbst_bereich(k.id) = 'geld' and public.zwilling_autonomie_stufe(k.id) >= 4"))[0].n;
    expect(n).toBeGreaterThan(0);
    expect(AUSGESCHLOSSEN.find((x) => x.key === "geld").stufe).toBe("nie automatisch");
    expect("geld" in NAME).toBe(false);
  }, 600_000);
});
