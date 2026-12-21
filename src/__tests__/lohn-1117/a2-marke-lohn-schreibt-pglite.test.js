// A2, suite (17.11.2026, mesure CTRL) · la marque `lnAbgleichRegeln` est un champ NEUF à la racine d'app:stammdaten.
// AVANT 20261117100000 : aucune règle de groupe → groupe stamm ; une session Lohn seule l'ajoute « ok » sans que rien
// soit écrit (still_ergaenzt), la modifier = 42501. La suppression d'une version LN-ABGLEICH par le Lohn ne tenait donc pas.
// CORRIGÉ (20261117100000, additif, moule L21) : lnAbgleichRegeln = {"g":["stamm","lohn"]}.
// Le banc mesure dans UNE base : ① le Lohn seul pose la marque → relue ; ② tous les rôles × (ajouter | modifier),
// AVANT (forme ramenée par le ROLLBACK, transaction annulée) et APRÈS : seul le Lohn change, personne ne perd ;
// ③ rejouable, ROLLBACK. Harnais PGlite (droits-fuites/_basis.js : migrations, droits de PRODUCTION), sans réseau.
// DONNÉES INVENTÉES.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";

const MIG = "20261117100000_a2_ln_versionen_marke_lohn.sql";
const ROLLBACK = `update public.app_state_feldprojektion
   set form = form #- '{teile,lnAbgleichRegeln}'
 where grundschluessel = 'app:stammdaten'`;

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const roh = async () => { const r = (await q("select value, version from public.app_state where key = 'app:stammdaten'"))[0]; return { v: typeof r.value === "string" ? JSON.parse(r.value) : r.value, ver: r.version }; };
const lesen = async () => { const r = (await q("select public.app_state_eigen_lesen('app:stammdaten') r"))[0].r; return { v: typeof r.value === "string" ? JSON.parse(r.value) : r.value, ver: r.version }; };
const BASIS = { mitarbeiter: [{ id: "ma-t1", name: "Testperson Eins", vertrag: "vollzeit" }], vertragStunden: { vollzeit: 40 }, kunden: ["Kunde Test"] };

// valeur posée par l'éditeur des Zuschläge sous lohn:ln_versionen_marke_1117 ; « alt » = valeur déjà là pour le cas « modifier »
const FELDER = { lnAbgleichRegeln: { neu: "eingespielt", alt: "aus" } };   // src/modules/lohn/lnVersionenMarke.js
const ROLLEN = [...DROLES, "ma"];

async function setzeBasis(extra = {}) {
  await db.exec("set session_replication_role = replica");
  await db.query("update public.app_state set value = $1, version = 1 where key = 'app:stammdaten'", [JSON.stringify({ ...BASIS, ...extra })]);
  await db.exec("set session_replication_role = origin");
}

/** Écrit, dans une transaction ANNULÉE, et classe : geschrieben | still | <code>. vorher = forme d'avant (ROLLBACK). */
async function versuch(rolle, { vorher = false, extra = {}, aendern, ohnePlan = false }) {
  await db.exec("begin");
  try {
    if (vorher) await db.exec(ROLLBACK);
    if (ohnePlan) await db.exec(`update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"stammdaten.schreiben_ohne_plan":"ein"}'::jsonb where key = 'read_from'`);
    await setzeBasis(extra);
    const a = await roh();
    const neu = aendern(a.v);
    const c = await als(db, rolle, async () => {
      await db.exec("savepoint s");
      try { await q("select public.app_state_eigen_schreiben('app:stammdaten', $1, $2)", [JSON.stringify(neu), a.ver]); await db.exec("release savepoint s"); return "ok"; }
      catch (e) { await db.exec("rollback to savepoint s"); return e.code || String(e.message || e); }
    });
    const b = await roh();
    return { c, nach: b.v, neu, ver: b.ver - a.ver };
  } finally { await db.exec("rollback"); }
}
const urteil = (r, feld) => (r.c !== "ok" ? r.c : JSON.stringify(r.nach[feld]) === JSON.stringify(r.neu[feld]) ? "geschrieben" : "still");

beforeAll(async () => {
  db = await basisAufbauen();
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(BASIS)]);
  await db.exec("set session_replication_role = origin");
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
}, 300_000);
afterAll(async () => { if (db) await db.close(); });

describe("A2 · la Lohnbuchhaltung seule écrit la marque lnAbgleichRegeln (app:stammdaten) — 20261117100000", () => {
  it("① une session Lohn seule pose la marque : ce qui est relu est ce qui a été écrit", async () => {
    await db.exec("begin");
    let r;
    try {
      const relu = await als(db, "lohn", async () => {
        const a = await lesen(); const neu = { ...a.v, lnAbgleichRegeln: "eingespielt" };
        await q("select public.app_state_eigen_schreiben('app:stammdaten', $1, $2)", [JSON.stringify(neu), a.ver]);
        return (await lesen()).v.lnAbgleichRegeln;
      });
      r = { relu, brut: (await roh()).v.lnAbgleichRegeln };   // la ligne brute, lue hors de la session
    } finally { await db.exec("rollback"); }
    expect(r).toEqual({ relu: "eingespielt", brut: "eingespielt" });
  }, 120_000);

  it("② tous les rôles × (ajouter | modifier) : AVANT le Lohn est muet (still) ou refusé (42501), APRÈS il écrit ; personne d'autre ne change", async () => {
    const abw = [], tabelle = {};
    for (const rolle of ROLLEN) for (const art of ["neu", "aendern"]) {
      const w = FELDER.lnAbgleichRegeln;
      const opt = art === "neu" ? { aendern: (sd) => ({ ...sd, lnAbgleichRegeln: w.neu }) } : { extra: { lnAbgleichRegeln: w.alt }, aendern: (sd) => ({ ...sd, lnAbgleichRegeln: w.neu }) };
      const vor = urteil(await versuch(rolle, { ...opt, vorher: true }), "lnAbgleichRegeln");
      const nach = urteil(await versuch(rolle, opt), "lnAbgleichRegeln");
      (tabelle[art] ||= {})[rolle] = vor === nach ? vor : `${vor}→${nach}`;
      const soll = rolle === "lohn" ? "geschrieben" : vor;
      if (nach !== soll) abw.push(`${rolle} ${art} : avant ${vor}, après ${nach}, attendu ${soll}`);
      if (rolle === "lohn" && vor !== (art === "neu" ? "still" : "42501")) abw.push(`lohn ${art} : avant ${vor} (la faute mesurée par CTRL n'est pas reproduite)`);
    }
    expect(abw).toEqual([]);
    expect([tabelle.neu.lohn, tabelle.aendern.lohn]).toEqual(["still→geschrieben", "42501→geschrieben"]);
    for (const r of ["master", "chefin", "verwaltung"]) expect(tabelle.aendern[r]).toBe("geschrieben");   // témoins : ils écrivaient, ils écrivent
  }, 600_000);

  it("③ écriture mêlée par le Lohn (marque + kunden du groupe stamm) : la marque est écrite, le reste ignoré, sans erreur", async () => {
    const r = await versuch("lohn", { aendern: (sd) => ({ ...sd, lnAbgleichRegeln: "eingespielt", kunden: ["Kunde Neu"] }) });
    expect([r.c, r.nach.lnAbgleichRegeln, r.nach.kunden]).toEqual(["ok", "eingespielt", ["Kunde Test"]]);
  }, 120_000);

  it("④ rejouable (2e passage : forme identique) ; ROLLBACK : la forme revient ; aucune autre règle ne bouge", async () => {
    const form = async () => (await q("select form from public.app_state_feldprojektion where grundschluessel = 'app:stammdaten'"))[0].form;
    const f1 = await form();
    expect(f1.teile.lnAbgleichRegeln).toEqual({ g: ["stamm", "lohn"] });
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    expect(sql).not.toMatch(/\bdelete\s+from\b/i);
    await db.exec("begin");
    try {
      await db.exec(sql);
      expect(await form()).toEqual(f1);
      await db.exec(ROLLBACK);
      const f0 = await form();
      expect(f0.teile.lnAbgleichRegeln).toBeUndefined();
      const rest = { ...f1.teile }; delete rest.lnAbgleichRegeln;
      expect(f0.teile).toEqual(rest);
      await db.exec(sql);
      expect(await form()).toEqual(f1);
    } finally { await db.exec("rollback"); }
  }, 60_000);
});
