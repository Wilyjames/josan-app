// ============================================================
//  SRV-APP-STATE-DECLENCHEURS (LAUF 4, point 9 de lenteur) — 20261107100000.
//  ① Mêmes effets : sur le même jeu d'écritures, AVANT et APRÈS rendent la même
//    issue (réussie / code + message) à chaque écriture et la même empreinte de
//    toutes les tables publiques.
//  ② Moins d'exécutions : par écriture et par fonction de déclencheur, APRÈS =
//    AVANT quand l'appel est utile, 0 quand il ne l'est pas (NUETZLICH) ; toute
//    autre fonction : mêmes appels. ROUGE sur la base : SRV_TRIG_OHNE=1 joue
//    APRÈS sans la migration, et ② tombe (les appels inutiles sont là).
//  ③ Rejouable : la migration jouée deux fois donne les mêmes déclencheurs et
//    les mêmes effets.
//  ④ Les mutants SQL de la migration sont tués par ① ou ②.
// ============================================================
import process from "node:process";
import fs from "node:fs";
import { describe, it, expect, beforeAll } from "vitest";
import { MIGRATION_SQL, NUETZLICH, SZENARIO, vorlage, kopie, spielen, ausloeserDefs } from "./_welt.js";
import { MUTANTEN } from "./_mutanten.js";

const OHNE = process.env.SRV_TRIG_OHNE === "1";
let VORL, AVANT, APRES, DEFS_AVANT, DEFS_APRES, APRES_DB;

function ausgaengeGleich(a, b) {
  const d = [];
  a.schritte.forEach((s, i) => { if (s.ausgang !== b.schritte[i].ausgang) d.push(`${s.n}: ${s.ausgang} ≠ ${b.schritte[i].ausgang}`); });
  for (const t of Object.keys(a.abdruck)) if (a.abdruck[t] !== b.abdruck[t]) d.push(`table ${t}: ${a.abdruck[t]} ≠ ${b.abdruck[t]}`);
  if (Object.keys(a.abdruck).length !== Object.keys(b.abdruck).length) d.push("nombre de tables");
  return d;
}

export function aufrufeAbweichungen(avant, apres) {
  const d = [];
  avant.schritte.forEach((s, i) => {
    const n = apres.schritte[i].aufrufe;
    for (const f of Object.keys(s.aufrufe)) {
      const soll = NUETZLICH[f] && !NUETZLICH[f](s.op) ? 0 : s.aufrufe[f];
      if ((n[f] ?? 0) !== soll) d.push(`${s.n} · ${f}: ${n[f] ?? 0} appel(s), attendu ${soll}`);
    }
  });
  return d;
}

beforeAll(async () => {
  VORL = await vorlage();
  const a = await kopie(VORL);
  DEFS_AVANT = await ausloeserDefs(a);
  AVANT = await spielen(a);
  await a.close();
  APRES_DB = await kopie(VORL, OHNE ? null : MIGRATION_SQL);
  DEFS_APRES = await ausloeserDefs(APRES_DB);
  APRES = await spielen(APRES_DB);
}, 240000);

describe("SRV-APP-STATE-DECLENCHEURS · les déclencheurs de app_state ne travaillent que quand c'est utile", () => {
  it("calibrage : deux copies AVANT donnent exactement les mêmes issues, appels et empreintes", async () => {
    const b = await kopie(VORL);
    const r = await spielen(b);
    await b.close();
    expect(ausgaengeGleich(AVANT, r)).toEqual([]);
    expect(r.schritte.map((s) => s.aufrufe)).toEqual(AVANT.schritte.map((s) => s.aufrufe));
  });

  it("le jeu couvre chaque fonction touchée : au moins un appel utile ET un appel inutile AVANT, et des refus", () => {
    for (const f of Object.keys(NUETZLICH)) {
      const nuetz = AVANT.schritte.filter((s) => NUETZLICH[f](s.op) && s.aufrufe[f] > 0).length;
      const unnuetz = AVANT.schritte.filter((s) => !NUETZLICH[f](s.op) && s.aufrufe[f] > 0).length;
      expect([f, nuetz > 0, unnuetz > 0]).toEqual([f, true, true]);
    }
    const refus = AVANT.schritte.filter((s) => s.ausgang !== "ok").map((s) => s.n);
    expect(refus).toEqual(expect.arrayContaining(["material-dup", "material-dup-dispo", "material-demo-dup", "ist-dispo-meldung", "ist-demo-dispo-meldung", "anna-fremd"]));
  });

  it("① mêmes effets : issue de chaque écriture et empreinte de toutes les tables publiques", () => {
    expect(ausgaengeGleich(AVANT, APRES)).toEqual([]);
  });

  it("② moins d'exécutions : 0 appel inutile, les appels utiles inchangés", () => {
    expect(aufrufeAbweichungen(AVANT, APRES)).toEqual([]);
    const summe = (r) => r.schritte.reduce((s, x) => s + Object.values(x.aufrufe).reduce((a, b) => a + b, 0), 0);
    expect(summe(APRES)).toBeLessThan(summe(AVANT));
  });

  it("structure : même nombre de déclencheurs, 4 WHEN de plus, aucun nom perdu", () => {
    expect(DEFS_APRES.map((d) => d.tgname)).toEqual(DEFS_AVANT.map((d) => d.tgname));
    const mitWhen = (l) => l.filter((d) => / WHEN /.test(d.d)).length;
    expect(mitWhen(DEFS_APRES) - mitWhen(DEFS_AVANT)).toBe(4);
  });

  it("③ rejouable : la migration jouée une 2e fois ne change ni les déclencheurs ni les effets", async () => {
    const c = await kopie(VORL, OHNE ? null : MIGRATION_SQL + "\n" + MIGRATION_SQL);
    expect(await ausloeserDefs(c)).toEqual(DEFS_APRES);
    const r = await spielen(c);
    await c.close();
    expect(ausgaengeGleich(APRES, r)).toEqual([]);
    expect(r.schritte.map((s) => s.aufrufe)).toEqual(APRES.schritte.map((s) => s.aufrufe));
  });

  it("④ chaque mutant SQL est tué par ① ou ②", async () => {
    const ueberlebt = [];
    for (const m of MUTANTEN) {
      expect([m.name, MIGRATION_SQL.includes(m.von)]).toEqual([m.name, true]);
      const sql = MIGRATION_SQL.replace(m.von, m.nach);
      const c = await kopie(VORL, sql);
      const r = await spielen(c);
      await c.close();
      if (ausgaengeGleich(AVANT, r).length === 0 && aufrufeAbweichungen(AVANT, r).length === 0) ueberlebt.push(m.name);
    }
    expect(ueberlebt).toEqual([]);
  }, 600000);

  it("tableau AVANT/APRÈS des exécutions (journal du banc)", () => {
    const fns = Object.keys(AVANT.schritte[0].aufrufe);
    const zeilen = fns.map((f) => [f, AVANT.schritte.reduce((s, x) => s + x.aufrufe[f], 0), APRES.schritte.reduce((s, x) => s + x.aufrufe[f], 0)])
      .filter(([, a, b]) => a || b);
    const journal = { schritte: SZENARIO.length, zeilen, ausgaenge: AVANT.schritte.map((s) => [s.n, s.ausgang.slice(0, 120)]) };
    if (process.env.SRV_TRIG_JOURNAL) fs.writeFileSync(process.env.SRV_TRIG_JOURNAL, JSON.stringify(journal, null, 1));
    expect(zeilen.length).toBeGreaterThan(0);
  });
});
