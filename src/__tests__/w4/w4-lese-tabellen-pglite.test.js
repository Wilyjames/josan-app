// ============================================================
//  W4 « Lese-Umstellung » (27.10.2026) — LIRE UNE CLÉ KV DEPUIS SES TABLES
//  (migration 20261027060000_w4_kv_lesen_tabellen).
//
//  Pour CHAQUE domaine du registre qui a des lignes (kvLeseQuellen.js) :
//   ① miroir + forme allumés, la valeur KV (listes à l'envers de l'ordre des
//     identités, un champ hors spécification) se recompose À L'IDENTIQUE
//     depuis les tables — parité de lecture 0 écart ;
//   ② read_from["kvs:<d>"] = tables : la porte rend, pour CHAQUE rôle, ce que
//     le KV lui rend sous sa propre RLS (zéro ligne quand le KV refuse) ;
//     27.10.2026 : les 16 rôles (15 profils Dispo par drole → rolle_aus_drole,
//     + le Mitarbeiter), comptes réels dans profiles, plus de rôle par claim ;
//   ③ la valeur suivante (une entité changée, une retirée) : toujours égale.
//  Puis les gardes : dual mesure sans changer la valeur, repli sur le KV
//  (miroir éteint, forme d'une autre version, erreur de miroir), plafond de
//  clés, anon sans porte.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { KV_LESE_QUELLEN } from "../../data/kvLeseQuellen.js";

const FAELLE = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/w4/lese-faelle.json"), "utf8"));
// 27.10.2026 — les 16 rôles du serveur : 15 drole Dispo + le Mitarbeiter (profils réels, aktuelle_rollen)
const DISPO = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
const ROLLEN = [...DISPO, "mitarbeiter"];
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, `00000000-0000-4000-8000-0000004${String(i + 1).padStart(5, "0")}`]));
const faelle = { gleich: 0, eigen: 0, verweigert: 0 };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };

async function als(rolle, fn) {
  if (!SUB[rolle]) throw new Error("rôle inconnu du banc : " + rolle);
  const claims = JSON.stringify({ sub: SUB[rolle], role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

let v = 4000;
async function kv(key, wert) {
  v += 1;
  await db.query(
    `insert into public.app_state (key, value, version) values ($1, $2, $3)
     on conflict (key) do update set value = excluded.value, version = excluded.version`,
    [key, JSON.stringify(wert), v]);
}
const setze = (key, wert) => db.query(
  `insert into public.app_config (key, value) values ($1, $2::jsonb)
   on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);

// La forme qui met la recomposition à l'épreuve : listes à rebours de
// l'ordre des identités, un champ que la spécification ne connaît pas.
function erschweren(dom, wert) {
  const spec = KV_LESE_QUELLEN[dom].spec;
  const umk = (l) => (Array.isArray(l) ? [...l].reverse() : l);
  if (spec.length === 1 && !spec[0].pfad.length) return spec[0].form === "liste" ? umk(wert) : wert;
  const w = { ...wert, _w4_feld: { x: 1 } };
  for (const s of spec) if (s.form === "liste" && Array.isArray(w[s.pfad[0]])) w[s.pfad[0]] = umk(w[s.pfad[0]]);
  return w;
}

const DOMAENEN = Object.keys(FAELLE).filter((d) => KV_LESE_QUELLEN[d] && KV_LESE_QUELLEN[d].zeilen);
const spiegelVon = (d) => KV_LESE_QUELLEN[d].spiegel || d;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q(`insert into public.mitarbeiter (name, source_key) values ('Probe Person', 'sp-uk'), ('Verf Probe', 'ma:vf1'), ('Rolle Probe', 'w4-r16')`);
  for (const r of ROLLEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [SUB[r], r + "@w4r16.test"]);
    if (r === "mitarbeiter")
      await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'w4-r16', 'Rolle Probe')", [SUB[r], r + "@w4r16.test"]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [SUB[r], r + "@w4r16.test", r]);
  }
  await setze("kv_spiegel", Object.fromEntries(DOMAENEN.map((d) => [spiegelVon(d), "an"])));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

async function lesenTabellen(rolle, key) {
  return als(rolle, () => q("select key, value, version, quelle, abweichung from public.kv_tabellen_lesen($1::text[])", [[key]]));
}
async function lesenKv(rolle, key) {
  return als(rolle, () => q("select value, version from public.app_state where key = $1", [key]));
}

describe("W4 · le registre client et le registre serveur disent la même chose", () => {
  it("chaque domaine avec lignes est semé, même clé, même spécification", async () => {
    const zeilen = await q("select domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle from public.kv_lese_quellen order by 1");
    const serveur = Object.fromEntries(zeilen.map((z) => [z.domaene, z]));
    const client = Object.entries(KV_LESE_QUELLEN).filter(([, x]) => x.zeilen);
    expect(Object.keys(serveur).sort()).toEqual(client.map(([d]) => d).sort());
    for (const [d, x] of client) {
      expect(serveur[d].schluessel, d).toBe(x.schluessel);
      expect(serveur[d].praefix, d).toBe(!!x.praefix);
      expect(serveur[d].zeilen, d).toBe(x.zeilen);
      expect(serveur[d].spec, d).toEqual(x.spec);
      expect(serveur[d].spiegel, d).toBe(x.spiegel || d);
      if (x.zeilen === "kv4") expect(serveur[d].tabelle, d).toBe(x.tabelle);
    }
  });
  it("les déclencheurs de forme ne portent que des constantes", async () => {
    const t = await q(`select pg_get_triggerdef(oid) d from pg_trigger where tgname like 'trg_96_kv_lese_form%'`);
    expect(t).toHaveLength(2);
    for (const { d } of t) expect(d).not.toMatch(/WHEN \(.*\(\s*select/i);
  });
});

describe("W4 · ① ② ③ — recomposition exacte, pour chaque domaine et chaque rôle", () => {
  for (const dom of DOMAENEN) {
    it(dom, async () => {
      const { key, a, b } = FAELLE[dom];
      await setze("read_from", { ["kvs:" + dom]: "tables" });
      for (const [schritt, wert] of [["a", a], ["b", b]]) {
        if (wert === undefined) continue;
        await kv(key, erschweren(dom, wert));
        expect((await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene in ($1, $2)", [spiegelVon(dom), "lese_" + dom])).n,
          `${dom}/${schritt} erreurs de miroir`).toBe(0);
        const par = (await eins("select public.kv_lese_paritaet($1, false) r", [dom])).r;
        expect(par, `${dom}/${schritt} parité`).toMatchObject({ schluessel: 1, gleich: 1, abweichend: 0, form_fehlt: 0, unlesbar: 0 });
        for (const rolle of ROLLEN) {
          const t = await lesenTabellen(rolle, key);
          const k = await lesenKv(rolle, key);
          if (!k.length) {
            // R3.2 (20261027070000) : refusée → la part du compte (eigen), ou rien (verweigert, da faux) — jamais la valeur
            expect(t.length, `${dom}/${schritt}/${rolle} lignes`).toBe(1);
            const eigen = (await als(rolle, () => q("select public.app_state_eigen_lesen($1) r", [key])))[0].r;
            if (eigen) {
              expect({ quelle: t[0].quelle, value: JSON.parse(t[0].value), version: Number(t[0].version) }, `${dom}/${schritt}/${rolle} part`)
                .toEqual({ quelle: "eigen", value: JSON.parse(eigen.value), version: Number(eigen.version) });
              faelle.eigen += 1;
            } else {
              expect(t[0], `${dom}/${schritt}/${rolle} refus`).toMatchObject({ quelle: "verweigert", value: null });
              faelle.verweigert += 1;
            }
            continue;
          }
          expect(t.length, `${dom}/${schritt}/${rolle} lignes`).toBe(1);
          faelle.gleich += 1;
          expect(t[0].quelle, `${dom}/${schritt}/${rolle} source`).toBe("tabellen");
          expect(JSON.parse(t[0].value), `${dom}/${schritt}/${rolle} valeur`).toEqual(JSON.parse(k[0].value));
          expect(Number(t[0].version)).toBe(Number(k[0].version));
        }
      }
    });
  }
});

describe("W4 · les 16 rôles (27.10.2026)", () => {
  it("chaque compte du banc porte un rôle serveur (aktuelle_rollen), le Mitarbeiter le sien seul", async () => {
    for (const r of ROLLEN) {
      const [{ rollen }] = await als(r, () => q("select public.aktuelle_rollen() rollen"));
      expect(rollen.length, r).toBeGreaterThan(0);
      if (r === "mitarbeiter") expect(rollen).toEqual(["mitarbeiter"]);
      else expect(rollen, r).not.toContain("mitarbeiter");
    }
  });
  it("cas comptés : chaque domaine × chaque valeur × 16 rôles — égal, la part (eigen), ou refusé", () => {
    const werte = DOMAENEN.reduce((n, d) => n + (FAELLE[d].b === undefined ? 1 : 2), 0);
    expect(ROLLEN).toHaveLength(16);
    expect(faelle.gleich + faelle.eigen + faelle.verweigert).toBe(werte * 16);
    expect(faelle.eigen, "la part du Mitarbeiter passe au moins une fois par la porte").toBeGreaterThan(0);
    console.log(`[w4-16] ${DOMAENEN.length} domaines × 16 rôles ; ${werte * 16} cas : ${faelle.gleich} égaux, ${faelle.eigen} parts, ${faelle.verweigert} refusés`);
  });
});

describe("W4 · les gardes de la porte", () => {
  const dom = "qualis";
  const key = "state:qualis";
  it("kv (défaut) : la valeur du KV, source kv", async () => {
    await setze("read_from", {});
    await kv(key, [{ id: "q2", maId: "ma2", name: "Sipo" }, { id: "q1", maId: "ma1", name: "SAKRA" }]);
    const [z] = await lesenTabellen("verwaltung", key);
    expect(z).toMatchObject({ quelle: "kv", abweichung: null });
  });
  it("dual : le KV fait foi ; une ligne de table faussée se note (spiegel), une fois par version", async () => {
    await setze("read_from", { ["kvs:" + dom]: "dual" });
    // 27.10.2026 perf : écrite en mode kv, la clé n'a pas de forme — la bascule en dual la pose (lese-schalter)
    expect((await lesenTabellen("verwaltung", key))[0]).toMatchObject({ quelle: "kv", abweichung: "form" });
    await q("select public.kv_lese_paritaet($1, true)", [dom]);
    expect((await lesenTabellen("verwaltung", key))[0]).toMatchObject({ quelle: "kv", abweichung: "keine" });
    await q(`update public.ma_kv_qualis set daten = daten || '{"name": "faux"}' where quelle = $1 and eintrag_id = 'q1'`, [key]);
    for (let i = 0; i < 2; i++) {
      const [z] = await lesenTabellen("verwaltung", key);
      expect(z.quelle).toBe("kv");
      expect(z.abweichung).toBe("spiegel");
      expect(JSON.parse(z.value)[1].name).toBe("SAKRA");
    }
    expect((await eins("select count(*)::int n from public.kv_lese_abweichungen where domaene = $1 and art = 'spiegel'", [dom])).n).toBe(1);
    // le miroir ne recopie que ce qui CHANGE au KV : une ligne faussée le reste
    // tant que son entité ne bouge pas — c'est ce que la mesure dual attrape.
    expect((await eins("select public.kv_lese_paritaet($1, false) r", [dom])).r).toMatchObject({ abweichend: 1 });
    await q(`update public.ma_kv_qualis set daten = daten || '{"name": "SAKRA"}' where quelle = $1 and eintrag_id = 'q1'`, [key]);
  });
  it("tables : miroir éteint → le KV, dans la même requête (spiegel_aus)", async () => {
    await setze("read_from", { ["kvs:" + dom]: "tables" });
    await setze("kv_spiegel", Object.fromEntries(DOMAENEN.filter((d) => d !== dom).map((d) => [spiegelVon(d), "an"])));
    const [z] = await lesenTabellen("verwaltung", key);
    expect(z).toMatchObject({ quelle: "kv", abweichung: "spiegel_aus" });
    await setze("kv_spiegel", Object.fromEntries(DOMAENEN.map((d) => [spiegelVon(d), "an"])));
  });
  it("tables : forme d'une autre version → le KV (form)", async () => {
    await kv(key, [{ id: "q1", maId: "ma1", name: "SAKRA" }]);
    await q("update public.kv_lese_form set kv_version = kv_version - 1 where schluessel = $1", [key]);
    expect((await lesenTabellen("verwaltung", key))[0]).toMatchObject({ quelle: "kv", abweichung: "form" });
    // le backfill de la forme la remet à la version : la lecture tables revient
    expect((await eins("select public.kv_lese_paritaet($1, true) r", [dom])).r).toMatchObject({ gleich: 1, form_fehlt: 0 });
    expect((await lesenTabellen("verwaltung", key))[0]).toMatchObject({ quelle: "tabellen" });
  });
  it("tables : une erreur de miroir après la quittance → le KV ; quittée → tables", async () => {
    await q(`insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung) values ($1, $2, 1, 'XX000', 'banc')`, [dom, key]);
    expect((await lesenTabellen("verwaltung", key))[0]).toMatchObject({ quelle: "kv", abweichung: "spiegel_fehler" });
    await q("update public.kv_lese_quellen set quittiert_am = now() + interval '1 second' where domaene = $1", [dom]);
    expect((await lesenTabellen("verwaltung", key))[0]).toMatchObject({ quelle: "tabellen" });
  });
  it("une clé que la RLS du KV refuse : aucune valeur (verweigert), comme app_state", async () => {
    await setze("read_from", { "kvs:personalakte": "tables", "kvs:lohnkosten": "tables" });
    for (const key2 of ["state:personalakte", "state:lohnkosten"]) {
      expect(await lesenKv("mitarbeiter", key2), key2).toHaveLength(0);
      expect(await lesenTabellen("mitarbeiter", key2), key2).toEqual([{ key: key2, value: null, version: null, quelle: "verweigert", abweichung: null }]);
    }
  });
  it("clé absente : une ligne da faux ; clé hors registre : la valeur du KV", async () => {
    expect(await als("verwaltung", () => q("select key, value, da from public.kv_tabellen_lesen(array['geo:gibtsnicht'])")))
      .toEqual([{ key: "geo:gibtsnicht", value: null, da: false }]);
    await kv("state:w4_frei", { a: 1 });
    expect((await lesenTabellen("verwaltung", "state:w4_frei"))[0]).toMatchObject({ quelle: "kv", value: '{"a":1}' });
  });
  it("plafond de 60 clés ; anon n'a pas la porte", async () => {
    const viele = Array.from({ length: 61 }, (_, i) => "geo:" + i);
    expect(await fehler(als("verwaltung", () => q("select * from public.kv_tabellen_lesen($1::text[])", [viele])))).toMatch(/trop de clés/);
    await db.exec("set role anon");
    try { expect(await fehler(q("select * from public.kv_tabellen_lesen(array['state:qualis'])"))).toMatch(/permission/); }
    finally { await db.exec("reset role"); }
  });
  it("les fonctions internes restent fermées aux rôles d'API", async () => {
    for (const fn of ["kvl_zeilen('qualis', 'state:qualis')", "kv_lese_paritaet('qualis', false)", "kvl_domaene('state:qualis')"]) {
      expect(await fehler(als("master", () => q(`select public.${fn}`))), fn).toMatch(/permission/);
    }
    // RLS sans policy : zéro ligne, même avec les droits de table par défaut
    for (const t of ["kv_lese_form", "kv_lese_quellen", "kv_lese_abweichungen"]) {
      expect(await als("master", () => q(`select * from public.${t}`)), t).toHaveLength(0);
    }
  });
  it("clé effacée : la forme part avec elle", async () => {
    await q("delete from public.app_state where key = $1", [key]);
    expect((await eins("select count(*)::int n from public.kv_lese_form where schluessel = $1", [key])).n).toBe(0);
  });
});

describe("W4 · scripts/w4/lese-schalter.mjs — son SQL sur la base reconstruite", () => {
  it("form → parité → dual (pose :seit) → tables ; rückweg retire les deux", async () => {
    const { sqlFuer, bedingungen } = await import("../../../scripts/w4/lese-schalter.mjs");
    const dom = "wa";
    await setze("read_from", {});
    await kv("state:wa", { "19.10-25.10.26_anna probe": "2026-10-18T10:00:00Z" });
    expect((await eins(sqlFuer("form", dom))).r).toMatchObject({ schluessel: 1, gleich: 1 });
    const paritaet = (await eins(sqlFuer("paritaet", dom))).r;
    const spiegelParitaet = (await eins(sqlFuer("spiegelparitaet", dom))).r.paritaet;
    let [stand] = await q(sqlFuer("status", dom));
    expect(stand).toMatchObject({ domaene: dom, modus: "kv", spiegel_an: true });
    expect(bedingungen(dom, "tables", { stand, paritaet, spiegelParitaet, abweichungenSeit: 0 })).toEqual(["tables nur nach dual (Messung)"]);
    expect(bedingungen(dom, "dual", { stand, paritaet, spiegelParitaet, abweichungenSeit: 0 })).toEqual([]);
    expect((await eins(sqlFuer("schalten", dom, "dual"))).r).toBe("dual");
    [stand] = await q(sqlFuer("status", dom));
    expect((await eins(sqlFuer("abweichungen_seit", dom))).n).toBe(0);
    expect(bedingungen(dom, "tables", { stand, paritaet, spiegelParitaet, abweichungenSeit: 0 })).toEqual([]);
    expect(bedingungen(dom, "tables", { stand, paritaet, spiegelParitaet, abweichungenSeit: 2 })).toEqual(["2 Abweichung(en) seit dual"]);
    expect((await eins(sqlFuer("schalten", dom, "tables"))).r).toBe("tables");
    expect((await lesenTabellen("verwaltung", "state:wa"))[0].quelle).toBe("tabellen");
    expect((await eins(sqlFuer("schalten", dom, "kv"))).r).toBe(null);
    const rf = (await eins("select value from public.app_config where key = 'read_from'")).value;
    expect(Object.keys(rf).filter((k) => k.startsWith("kvs:wa"))).toEqual([]);
    expect((await eins(sqlFuer("quittieren", dom))).r).toBeTruthy();
  });
  it("les domaines gelés sont refusés ; un domaine hors liste ne passe pas dans le SQL", async () => {
    const { sqlFuer, bedingungen } = await import("../../../scripts/w4/lese-schalter.mjs");
    expect(bedingungen("verwaltung", "dual", { stand: { spiegel_an: true }, paritaet: { schluessel: 1, gleich: 1 } })[0]).toMatch(/^gesperrt/);
    expect(bedingungen("verwaltung", "kv", {})).toEqual([]);
    expect(() => sqlFuer("schalten", "wa'; drop table x; --", "dual")).toThrow(/domaine inconnu/);
    expect(() => sqlFuer("schalten", "wa", "alles")).toThrow(/--modus/);
  });
});
