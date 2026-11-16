// ============================================================
//  M2.s-paie · S-PAIE-06 (11.11.2026) — migration
//  20261111420100_s_paie_06_ma_einblenden_liste_in_einem_gang.sql
//
//  app_state_ma_einblenden (la part du Mitarbeiter remise dans la valeur
//  entière, par app_state_eigen_schreiben) était QUADRATIQUE sur une liste à
//  identifiants : un dépôt de demande dans state:antraege de 6 000 entrées
//  prenait ≈ 15 s. Le nouveau bloc fait une seule requête.
//
//  DEUX MONDES du même décor (droits-fuites/_basis.js) : « avant » sans la
//  migration, « après » avec.
//   ① MÊME RÉSULTAT : 3 000 triplets (voll, sicht, neu) tirés au hasard (graine
//      fixe) — doublons d'id dans voll, ids numériques, éléments non-objets,
//      objets imbriqués avec sous-listes, éléments vus / retirés / cachés /
//      renvoyés / neufs — même sortie à l'octet dans les deux mondes.
//   ② LA VRAIE PORTE : un Mitarbeiter dépose une demande, en retire une,
//      change une des siennes (app_state_eigen_schreiben, tous les
//      déclencheurs) : même valeur écrite dans les deux mondes.
//   ③ MESURE : dépôt d'une demande dans state:antraege de 3 000 demandes ;
//      « après » au plus le cinquième d'« avant ».
//  ROUGE sans la migration : S_PAIE_ROT=1 → ③ tombe.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";

const MIG = "20261111420100_s_paie_06_ma_einblenden_liste_in_einem_gang.sql";
const ROT = process.env.S_PAIE_ROT === "1";
const W = {};

function zufall(saat) {
  let a = saat >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Un triplet (voll, sicht, neu) qui passe la garde « ids » le plus souvent. */
function triplet(r) {
  const n = 1 + Math.floor(r() * 25);
  const id = (i) => (r() < 0.15 ? i : `e${i}`);   // parfois une id numérique
  const voll = [];
  for (let i = 0; i < n; i++) {
    const w = r();
    if (w < 0.06) voll.push(r() < 0.5 ? "texte" : null);                        // élément non-objet
    else if (w < 0.1) voll.push({ name: "ohne id", x: i });                       // objet sans id
    else if (w < 0.13 && voll.length) voll.push(JSON.parse(JSON.stringify(voll[voll.length - 1])));   // doublon
    else voll.push({ id: id(i), maId: r() < 0.5 ? "anna-a" : "carl-c", status: r() < 0.5 ? "eingereicht" : "genehmigt", sub: { a: i, l: r() < 0.3 ? [{ id: `s${i}`, v: 1 }, { id: `t${i}`, v: 2 }] : [] } });
  }
  // la part vue : des objets à id de voll, sans doublon d'id
  const vu = new Map();
  for (const e of voll) if (e && typeof e === "object" && e.id !== undefined && !vu.has(String(e.id)) && r() < 0.5) vu.set(String(e.id), e);
  const sicht = [...vu.values()].map((e) => (r() < 0.2 ? { ...e, sub: { a: e.sub.a } } : e));   // parfois projetée
  const neu = [];
  for (const e of sicht) {
    const w = r();
    if (w < 0.2) continue;                                                       // retiré
    if (w < 0.5) neu.push({ ...e, status: "zurueckgezogen", sub: { ...e.sub, l: (e.sub.l || []).slice(0, 1) } });   // changé
    else neu.push(e);                                                            // inchangé
  }
  if (r() < 0.3) { const c = voll.find((e) => e && typeof e === "object" && e.id !== undefined && !vu.has(String(e.id))); if (c) neu.push({ ...c, status: "versteckt-geschickt" }); }   // caché renvoyé
  for (let j = 0, m = Math.floor(r() * 3); j < m; j++) neu.push({ id: `neu${j}`, maId: "anna-a", status: "eingereicht" });   // neufs
  if (r() < 0.15) neu.splice(Math.floor(r() * (neu.length + 1)), 0, neu[0] || { id: "x" });   // doublon dans neu : la garde « ids » refuse, autre branche
  if (r() < 0.1 && neu.length > 1) neu.reverse();
  return [voll, sicht, neu];
}

const ein = async (db, t) => (await db.query("select public.app_state_ma_einblenden($1::jsonb, $2::jsonb, $3::jsonb)::text v", t.map((x) => JSON.stringify(x)))).rows[0].v;

async function welt(mitMig, nAntraege) {
  const db = await basisAufbauen({ ohne: mitMig ? [] : [MIG] });
  const mas = Array.from({ length: 300 }, (_, i) => ({ id: i === 0 ? "anna-a" : `ma-${i}`, name: i === 0 ? "Anna Arndt" : `Vor${i} Nach${i}`, email: i === 0 ? "ma@df.test" : null }));
  W.mas = mas;
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify({ mitarbeiter: mas })]);
  await db.exec("set session_replication_role = origin");
  return db;
}
function antraege(n) {
  return Array.from({ length: n }, (_, i) => ({ id: `a${i}`, maId: W.mas[i % 300].id, name: W.mas[i % 300].name, typ: ["urlaub", "frei", "vorschuss"][i % 3], von: "2026-09-01", bis: "2026-09-03", status: "eingereicht", ts: 1760000000000 + i }));
}
async function setzen(db, k, v) {
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(v)]);
  await db.exec("set session_replication_role = origin");
}
/** Le Mitarbeiter lit sa part, la change, la renvoie par la vraie porte. */
async function maGeste(db, mut) {
  return als(db, "ma", async () => {
    const r = (await db.query("select public.app_state_eigen_lesen('state:antraege') j")).rows[0].j;
    const teil = JSON.parse(r.value);
    const t = performance.now();
    let aus;
    try { aus = (await db.query("select public.app_state_eigen_schreiben('state:antraege', $1, $2) j", [JSON.stringify(mut(teil)), r.version])).rows[0].j; } catch (e) { aus = { fehler: e.code }; }
    return { ms: performance.now() - t, aus };
  });
}

beforeAll(async () => {
  W.vor = await welt(false);
  W.nach = await welt(!ROT);
}, 240000);
afterAll(async () => { for (const d of [W.vor, W.nach]) if (d) await d.close(); });

describe("S-PAIE-06 — app_state_ma_einblenden : une liste à id en une requête", () => {
  it("① 3 000 triplets au hasard : même sortie à l'octet", async () => {
    const r = zufall(1111);
    let idsZweig = 0;
    for (let i = 0; i < 3000; i++) {
      const t = triplet(r);
      const a = await ein(W.vor, t);
      const b = await ein(W.nach, t);
      expect(b, `triplet ${i} : ${JSON.stringify(t).slice(0, 300)}`).toBe(a);
      const objs = [...t[1], ...t[2]];
      if (objs.length && objs.every((x) => x && typeof x === "object" && x.id !== undefined && x.id !== "")
        && new Set(t[1].map((x) => String(x.id))).size === t[1].length && new Set(t[2].map((x) => String(x.id))).size === t[2].length) idsZweig++;
    }
    expect(idsZweig).toBeGreaterThan(1500);   // la branche greffée est bien celle qui joue
  }, 600000);

  it("② la vraie porte : déposer, retirer, changer — même valeur écrite", async () => {
    const liste = antraege(400);
    const gesten = [
      (t) => [...t, { id: "neu1", maId: "anna-a", name: "Anna Arndt", typ: "urlaub", von: "2026-12-01", bis: "2026-12-02", status: "eingereicht", ts: 1 }],
      (t) => t.filter((e, i) => !(e.maId === "anna-a" && i === 0)),
      (t) => t.map((e, i) => (e.maId === "anna-a" && i === 1 ? { ...e, bis: "2026-09-04" } : e)),
      (t) => t,
    ];
    for (const [i, g] of gesten.entries()) {
      const werte = [];
      for (const db of [W.vor, W.nach]) {
        await setzen(db, "state:antraege", liste);
        const { aus } = await maGeste(db, g);
        werte.push({ aus, wert: (await db.query("select value from public.app_state where key = 'state:antraege'")).rows[0].value });
      }
      expect(werte[1], `geste ${i}`).toEqual(werte[0]);
      // déposer passe ; retirer ou changer une demande déjà déposée, la garde du domaine
      // (trg_15v) le refuse — à l'identique dans les deux mondes (l'égalité ci-dessus).
      if (i === 0 || i === 3) expect(werte[0].aus.fehler, `geste ${i}`).toBeUndefined();
    }
  }, 300000);

  it("③ mesure : un dépôt dans 3 000 demandes — au plus le cinquième du temps d'avant", async () => {
    const liste = antraege(3000);
    const ms = {};
    for (const [name, db] of Object.entries({ vor: W.vor, nach: W.nach })) {
      let best = Infinity;
      for (let i = 0; i < 2; i++) {
        await setzen(db, "state:antraege", liste);
        const { ms: t, aus } = await maGeste(db, (teil) => [...teil, { id: "neu" + i, maId: "anna-a", name: "Anna Arndt", typ: "urlaub", von: "2026-12-01", bis: "2026-12-02", status: "eingereicht", ts: 2 }]);
        expect(aus.fehler).toBeUndefined();
        best = Math.min(best, t);
      }
      ms[name] = Math.round(best);
    }
    console.log("S-PAIE-06 ms (PGlite) :", JSON.stringify(ms));
    expect(ms.nach * 5).toBeLessThan(ms.vor);
  }, 300000);
});
