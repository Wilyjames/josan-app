// ============================================================
//  EXT-03 · 28.10.2026 — CE QUE COÛTE LA GARDE DE state:dokumente
//  (20261030030300_ext03_dokumente_wache_nur_geaenderte.sql).
//
//  Koordinator → EXT-03 (PR #18, 04:53Z), trois conditions avant reprise :
//    ① la garde ne compare que les fiches changées (différence par id) —
//      banc DÉTERMINISTE : jugées = changées (`josan.teilrecht_verglichen`) ;
//    ② surcoût par écriture, à ≈ 1 200 (taille de la Production) et 2 000
//      fiches — mesuré garde allumée contre garde éteinte (teil_scharf),
//      même écriture, même base (jugement : voir 07:05Z plus bas) ;
//    ③ l'ordre : la garde (trg_16, AVANT) passe avant le miroir (trg_95,
//      APRÈS) ; un refus ne laisse aucune trace dans ausgangsdokumente.
//  Deux chemins d'écriture : dokument_setzen (le chemin du client, R3.3 P3 :
//  une fiche nommée) et le PATCH entier (repli).
//  MESURÉ 28.10.2026 : dokument_setzen tient le budget (≈ 6 ms Ø à 1 200).
//  Le PATCH entier NE le tient PAS (≈ 170–200 ms Ø à 1 200, ≈ 300 à 2 000) :
//  lire deux tableaux de 10–16 Mo coûte à lui seul plus de 50 ms. Ce chemin
//  n'est pris par le client qu'en repli (collision de version, RPC absente,
//  file hors ligne). Rückfall, akzeptiert Koordinator 28.10 (PR #18, 05:30Z) ;
//  le budget du PATCH reste écrit en it.fails, comme rappel.
//
//  28.10.2026 · ZUSICHERUNG ANGEPASST (Koordinator → EXT-03, PR #18, 07:05Z) —
//  ② JUGE LA PROPRIÉTÉ, PLUS LA MACHINE (même modèle que Perf, r332,
//  fix/r35-perf d66152405). Dans le train 3.5, juste après la suite complète,
//  la borne ABSOLUE « setzen Ø < 50 ms, max < 150 ms » tombait (Ø 90 ms ;
//  seul : 5 passes sur 6 vertes) : la charge, pas la garde. Même exigence,
//  jugée autrement :
//    · DÉTERMINISTE (①, inchangé) : 1 fiche nommée → 1 jugée, k changées → k ;
//    · RELATIF : le surcoût de dokument_setzen < 0,2 × celui du PATCH entier
//      de la MÊME liste, médiane de 5 paires alternées dans le MÊME passage
//      (mesuré ≈ 6 contre ≈ 170–200 ms) ; une garde qui rejuge toute la
//      liste fait ≈ 1 × et rougit ;
//    · ANCRE absolue large : setzen Ø < 250 ms, contre une catastrophe ;
//    · SABOTAGE vérifié dans le banc : le corps W4 (rejuge toutes les
//      fiches) remis à la place de la garde → ① et le relatif rougissent.
//  L'it.fails du PATCH (budget 50 / 150 ms) est inchangé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { setzen, lesen, U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

const KEY = "state:dokumente";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: U[wer], user_role: "disposition", role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };

/** Une fiche de la taille de la Production (≈ 4,4 Mo / 550 fiches ≈ 8 ko). */
const fiche = (i) => ({ id: "d" + i, vorlage: "lnw", vorlageVersion: "1", zustand: i % 3 ? "gesendet" : "unterschrieben",
  version: 1, akte: "AKTE-2026-" + String(i).padStart(4, "0"),
  felder: { a: { wert: "x".repeat(4000), schicht: "plan", herkunft: "Wochenplan" } },
  tabellen: { t: Array.from({ length: 30 }, (_, j) => ({ j, v: "y".repeat(80) })) },
  umlauf: [{ id: "u" + i, art: "geoeffnet", von: "Egon Muster" }], unterschriften: [], entscheidungen: [], verlauf: [] });
const liste = (n) => Array.from({ length: n }, (_, i) => fiche(i));
/** Le geste du destinataire : une ligne de plus au journal de la fiche i. */
const geoeffnet = (d, k) => ({ ...d, umlauf: [...d.umlauf, { id: "neu-" + k, art: "geoeffnet", von: "Egon Muster" }] });

async function version() { return (await q("select version from public.app_state where key = $1", [KEY]))[0].version; }
async function setzenAls(wer, dok) {
  return als(wer, async () => (await q("select public.dokument_setzen($1, $2, $3) r", [KEY, JSON.stringify(dok), await version()]))[0].r);
}
async function patchAls(wer, wert) {
  return als(wer, () => q("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify(wert)]));
}
/** Dans UNE transaction : l'écriture, puis ce que la garde dit avoir jugé. */
async function verglichen(fn) {
  await db.exec("begin");
  try { await fn(); return (await q("select current_setting('josan.teilrecht_verglichen', true) n"))[0].n; }
  finally { await db.exec("rollback"); }
}

beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("① jugées = changées (déterministe)", () => {
  it("dokument_setzen : une fiche nommée → UNE fiche jugée, sur 1 200", async () => {
    const L = liste(1200);
    await setzen(db, KEY, L);
    expect(await verglichen(() => setzenAls("teamleiter", geoeffnet(L[700], 1)))).toBe("1");
  }, 120000);
  it("PATCH entier : k fiches changées → k jugées (0, 1, 3) ; une née et une retirée comptent", async () => {
    const L = liste(1200);
    for (const k of [1, 3]) {
      await setzen(db, KEY, L);
      const neu = L.map((d, i) => (i % 400 === 7 && i / 400 < k ? geoeffnet(d, i) : d));
      expect(await verglichen(() => patchAls("teamleiter", neu)), `k=${k}`).toBe(String(k));
    }
    await setzen(db, KEY, L);
    // 28.10.2026 · EXT-19 (3.5.2) : une fiche ne se retire plus par une écriture entière (Notbremse trg_19) ;
    // seule la geste dokumente_entfernen le peut, en posant ce drapeau local. Le banc le pose comme elle,
    // dans la même transaction : trg_16 compte toujours la retirée (née + retirée = 2), zusicherung inchangée.
    expect(await verglichen(async () => {
      await db.query("select set_config('josan.dokumente_schrumpfen_erlaubt', 'ja', true)");
      return patchAls("teamleiter", [...L.slice(0, 1199), { ...fiche(5000) }]);
    })).toBe("2");
  }, 120000);
  it("le jugement reste celui de la règle : une fiche signée réécrite parmi 1 200 est refusée, la base ne bouge pas", async () => {
    const L = liste(1200);
    await setzen(db, KEY, L);
    const r = await fehler(setzenAls("lohn", { ...L[3], felder: {} }));   // d3 : unterschrieben
    expect(r && r.code).toBe("42501");
    expect((await lesen(db, KEY)).value[3]).toEqual(L[3]);
  }, 120000);
});

const BERICHT = {};
const median = (l) => { const t = [...l].sort((a, b) => a - b); return t.length % 2 ? t[(t.length - 1) / 2] : (t[t.length / 2 - 1] + t[t.length / 2]) / 2; };
const rund = (x) => Math.round(x);
/** Le surcoût de la garde (allumée − éteinte, même écriture), en PAIRES ALTERNÉES : à chaque tour, une paire
 *  dokument_setzen PUIS une paire PATCH entier — la charge d'une suite parallèle frappe les deux chemins pareil. */
// 28.10.2026 (EXT-34, 3.5.5) : 17 paires VERSCHRÄNKT (éteinte/allumée, puis allumée/éteinte, …) au lieu de 5 dans le même
// ordre ; la charge qui monte ou descend frappe les deux côtés d'une paire pareil. On juge toujours la MÉDIANE des
// différences ; l'ancre « Ø < 250 ms » porte sur cette médiane (la moyenne suivait un seul tour dérangé). Bornes inchangées
// (0,2 × PATCH ; 250 ms). Le fichier est joué dans le projet vitest `zeitbaenke` (un fichier à la fois, après le reste).
async function kosten(n, paare = 17) {
  const L = liste(n);
  const messen = async (an, weg, k) => {
    await db.query("update public.app_state_ma_schalter set teil_scharf = $1", [an]);
    await setzen(db, KEY, L);
    const t0 = performance.now();
    const r = await fehler(weg(k));
    const dt = performance.now() - t0;
    expect(r, JSON.stringify(r)).toBeNull();
    return dt;
  };
  const wege = {
    setzen: (k) => setzenAls("einsatzleiter", geoeffnet(L[(k * 37) % n], k)),
    patch: (k) => patchAls("einsatzleiter", L.map((d, i) => (i === (k * 37) % n ? geoeffnet(d, k) : d))),
  };
  const mehr = { setzen: [], patch: [] };
  try {
    for (const weg of Object.values(wege)) { await messen(true, weg, 0); await messen(false, weg, 0); }   // chauffe
    for (let k = 1; k <= paare; k++) {
      for (const [name, weg] of Object.entries(wege)) {
        let aus, an;
        if (k % 2) { aus = await messen(false, weg, k); an = await messen(true, weg, k); }
        else { an = await messen(true, weg, k); aus = await messen(false, weg, k); }
        mehr[name].push(an - aus);
      }
    }
  } finally { await db.query("update public.app_state_ma_schalter set teil_scharf = true"); }
  const b = (l) => ({ median: rund(median(l)), avg: rund(l.reduce((a, x) => a + x, 0) / l.length), max: rund(Math.max(...l)) });
  return { setzen: b(mehr.setzen), patch: b(mehr.patch) };
}
/** Les trois jugements de ② ; rend la liste de ce qui casse (vide = tenu). */
function urteil(bericht) {
  const bruch = [];
  if (!(bericht.setzen.median < 0.2 * bericht.patch.median)) bruch.push(`relatif : setzen ${bericht.setzen.median} ms ≥ 0,2 × PATCH ${bericht.patch.median} ms`);
  if (!(bericht.setzen.median < 250)) bruch.push(`ancre : setzen Ø (médiane) ${bericht.setzen.median} ms ≥ 250 ms`);
  return bruch;
}

describe("② le surcoût par écriture, garde allumée contre garde éteinte — relatif, sous charge", () => {
  for (const n of [1200, 2000]) {
    it(`${n} fiches : dokument_setzen < 0,2 × PATCH entier (médiane de 17 paires), Ø < 250 ms`, async () => {
      const bericht = await kosten(n);
      console.log(`EXT-03 Kosten ${n} Dokumente (ms Mehrkosten) : ${JSON.stringify(bericht)}`);
      BERICHT[n] = bericht;
      expect(urteil(bericht)).toEqual([]);
    }, 600000);
    // Rückfall, akzeptiert Koordinator 28.10 (PR #18, 05:30Z, réponse (a)) : le PATCH entier
    // (collision, file hors ligne) dépasse le budget ; la marque reste en rappel. CAUSE PROUVÉE 12.11.2026 (M1.ba-15, décision M1 (b)) : 3 passes complètes, Ø du surcoût PATCH 189/201/246 ms à 1 200 fiches (8,6 Mo) et 440/399/424 ms à 2 000 (14,4 Mo) — échec STABLE, pas une mesure instable. Sonde PGlite : app_state_dokumente_geaendert déplie les DEUX listes entières (json_array_elements + e::text, CTE matérialisées, full join par id), même pour une seule fiche changée : O(taille de la liste), ≈ 258 ms dans le trigger à 1 200 (370 ms − 112 ms de seul passage des textes) ; un dépliage UNIQUE par côté coûte déjà ≥ 2 × 40 ms. 50 ms est donc hors d'atteinte sur CE chemin sans changer la propriété, et on ne monte jamais la borne. Le levier est côté client : en repli, écrire par dokument_setzen chaque fiche changée (≈ 0–15 ms) au lieu du PATCH entier.
    it.fails(`${n} fiches : PATCH entier — moyenne < 50 ms, maximum < 150 ms (Rückfall, akzeptiert Koordinator 28.10)`, () => {
      expect(BERICHT[n], "mesure absente").toBeTruthy();
      expect(BERICHT[n].patch.avg, "patch Ø").toBeLessThan(50);
      expect(BERICHT[n].patch.max, "patch max").toBeLessThan(150);
    });
  }
  it("SABOTAGE : la garde qui rejuge toute la liste (corps W4, 20261027050000) rougit ① et ②", async () => {
    const MIG = "supabase/migrations/";
    const garde = (f) => readFileSync(MIG + f, "utf8").match(/create or replace function public\.app_state_teilrecht_garde\(\)[\s\S]*?end \$function\$;/)[0];
    const voll = garde("20261027050000_w4_rls_schreiben_teilrechte.sql");
    const unsere = garde("20261030030300_ext03_dokumente_wache_nur_geaenderte.sql");
    await db.exec(voll);
    try {
      const L = liste(1200);
      await setzen(db, KEY, L);
      expect(await verglichen(() => setzenAls("teamleiter", geoeffnet(L[700], 1))), "① : 1 nommée ≠ 1 jugée").not.toBe("1");
      const bericht = await kosten(1200);
      console.log(`EXT-03 Kosten SABOTAGE 1200 Dokumente (ms Mehrkosten) : ${JSON.stringify(bericht)}`);
      expect(urteil(bericht).some((x) => x.startsWith("relatif")), JSON.stringify(bericht)).toBe(true);
    } finally { await db.exec(unsere); }
    const L = liste(1200);
    await setzen(db, KEY, L);
    expect(await verglichen(() => setzenAls("teamleiter", geoeffnet(L[700], 1))), "garde rétablie").toBe("1");
  }, 600000);
});

describe("③ la garde avant le miroir ; un refus ne touche pas ausgangsdokumente", () => {
  it("trg_16 est AVANT, trg_95 APRÈS", async () => {
    const t = await q(`select tgname, (tgtype & 2) <> 0 as vorher from pg_trigger
                        where tgrelid = 'public.app_state'::regclass and tgname in ('trg_16_app_state_teilrecht', 'trg_95_kv_spiegel')`);
    expect(Object.fromEntries(t.map((r) => [r.tgname, r.vorher]))).toEqual({ trg_16_app_state_teilrecht: true, trg_95_kv_spiegel: false });
  });
  it("miroir allumé : un geste admis arrive dans ausgangsdokumente, un refusé n'y laisse rien", async () => {
    await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}')
                    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"dokumente":"an"}'`);
    try {
      const L = liste(50);
      await setzen(db, KEY, L);
      const zeile = async (id) => (await q("select daten from public.ausgangsdokumente where id = $1", [id]))[0];
      // admis : le destinataire ouvre d1
      expect((await setzenAls("einsatzleiter", geoeffnet(L[1], 1))).ok).toBe(true);
      expect((await zeile("d1")).daten.umlauf).toHaveLength(2);
      const vorher = await q("select id, daten, kv_version from public.ausgangsdokumente order by id");
      // refusé : le QM réécrit le contenu d'une fiche signée (d0), puis vide la liste
      expect((await fehler(setzenAls("qm", { ...L[0], felder: {} }))).code).toBe("42501");
      expect((await fehler(patchAls("qm", [])))).toMatchObject({ code: "42501" });
      expect(await q("select id, daten, kv_version from public.ausgangsdokumente order by id")).toEqual(vorher);
    } finally {
      await db.query("update public.app_config set value = value - 'dokumente' where key = 'kv_spiegel'");
    }
  }, 120000);
});
