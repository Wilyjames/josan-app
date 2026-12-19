// ============================================================
//  EXT-17 · 28.10.2026 (R3.5.1) — LES TÊTES ET LE NOMBRE DU MENU EN UNE
//  LECTURE, CALCULÉS À L'ÉCRITURE (20261030240000, 20261030240100).
//
//  Koordinator → EXT-17 (PR #20, 10:20Z). Mesure du Deploy-Agent (Staging,
//  1 159 fiches) : dokumente_koepfe_lesen 859–866 ms, dokumente_offene_pflicht_
//  zaehlen 648–750 ms, dont ≈ 300–340 ms PAR APPEL pour convertir la même
//  ligne ; 7 sessions parallèles → 57014.
//   ① PARITÉ À L'OCTET, 16 rôles (les 15 profils Dispo + le Mitarbeiter) :
//     les deux portes d'aujourd'hui (corps R3.4 rejoués sous un autre nom)
//     contre les enveloppes et la porte unique — après un PATCH entier,
//     après des dokument_setzen (remplacer, ajouter, drapeau qui bascule),
//     après une ligne réécrite par un déclencheur AVANT (empreinte), et
//     déclencheur éteint (le stand périmé n'est jamais servi) ;
//   ② le stand est LU (déterministe : un stand marqué à la main ressort tel
//     quel ; une version différente ne ressort jamais) ;
//   ③ COÛT, Prod (600) et Staging (1 160) fiches, master / lnb / verwaltung /
//     MA : avant = les deux portes d'aujourd'hui (le démarrage du client),
//     après = la porte unique ; médiane de 5 paires alternées < 0,5 × avant,
//     ancre absolue large ; SABOTAGE : la porte unique remise sur le double
//     calcul d'aujourd'hui → le relatif rougit ;
//   ④ l'ordre des déclencheurs : trg_16 AVANT, trg_95 et le stand APRÈS.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { setzen, U } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE } from "../w4/_r32.js";

const KEY = "state:dokumente";
const MIG = "supabase/migrations/";
const ROLLEN = [...PROFILE, "anna"];          // 16
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  const rolle = wer === "anna" ? "mitarbeiter" : "disposition";
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: U[wer], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const text = async (fn) => (await q(`select public.${fn}()::text r`))[0].r;

/** Les deux portes d'AUJOURD'HUI (R3.4), rejouées telles quelles sous le préfixe alt_. */
const altKorper = (f, name) => readFileSync(MIG + f, "utf8")
  .replaceAll(`public.${name}()`, `public.alt_${name}()`);
const ALT = [
  altKorper("20261029160600_r34_dokumente_offene_pflicht_zaehlen.sql", "dokumente_offene_pflicht_zaehlen"),
  altKorper("20261029160610_r34_dokumente_koepfe_lesen.sql", "dokumente_koepfe_lesen"),
];

// Un catalogue varié, déterministe ; fiches ≈ 8 ko (Staging : 9,95 Mo / 1 159).
const PFLICHT = [true, false, "ja", "", 1, 0, { x: 1 }, [1], null];
function fiche(i) {
  if (i % 97 === 13) return [null, "fiche", 7, [1, 2]][i % 4];
  const felder = i % 11 === 0 ? "frei" : i % 17 === 0 ? null
    : { anr: { wert: "A-" + i }, lnNr: i % 3 ? "LN-" + i : undefined, baustelle: { wert: "BS " + (i % 40) },
        kunde: { wert: "K" + i }, text: { wert: "x".repeat(3000) } };
  const d = { id: "d" + i, vorlage: i % 2 ? "lnw" : "checkliste", zustand: i % 3 ? "gesendet" : "Entwurf", version: 1,
    akte: "AKTE-2026-" + String(i).padStart(4, "0"), felder,
    tabellen: { t: Array.from({ length: 40 }, (_, j) => ({ j, v: "y".repeat(100) })) },
    umlauf: [{ id: "u" + i, art: "geoeffnet", von: "Egon Muster" }], verlauf: [] };
  if (i % 5 === 0) d.zuErgaenzen = [{ feld: i % 10 ? "anr" : "  ", label: i % 20 ? "" : "Anr", pflicht: PFLICHT[i % PFLICHT.length] }];
  if (i % 7 === 0) d.zuErgaenzen = [{ feld: "datum", pflicht: true, quittung: i % 14 ? { motiv: "  " } : { motiv: "ok" } }, "x"];
  if (i % 23 === 0) d.zuErgaenzen = "kein array";
  return JSON.parse(JSON.stringify(d));
}
const katalog = (n) => Array.from({ length: n }, (_, i) => fiche(i));

async function version() { return (await q("select version from public.app_state where key = $1", [KEY]))[0].version; }
const setzenAls = (wer, dok) => als(wer, async () => (await q("select public.dokument_setzen($1, $2, $3) r", [KEY, JSON.stringify(dok), await version()]))[0].r);

/** Parité à l'octet pour un rôle : aujourd'hui contre les enveloppes et la porte unique. */
async function paritaet(wer) {
  return als(wer, async () => {
    const [ak, ap, nk, np, st, re] = [await text("alt_dokumente_koepfe_lesen"), await text("alt_dokumente_offene_pflicht_zaehlen"),
      await text("dokumente_koepfe_lesen"), await text("dokumente_offene_pflicht_zaehlen"),
      await text("dokumente_koepfe_stand_lesen"), await text("dokumente_koepfe_stand_rechnen")];
    const s = st == null ? null : JSON.parse(st);
    const zerlegt = s == null ? [null, null]
      : [JSON.stringify({ am: s.am, liste: s.liste, version: s.version }), JSON.stringify({ n: s.n, am: s.am, version: s.version })];
    return { koepfe: nk === ak, pflicht: np === ap, stand: st === re,
      einzeln: zerlegt[0] == null ? ak == null : JSON.stringify(JSON.parse(ak)) === JSON.stringify(JSON.parse(zerlegt[0])) && JSON.parse(ap).n === s.n,
      lesbar: ak != null };
  });
}
async function alleGleich(was) {
  const aus = {};
  for (const r of ROLLEN) {
    const p = await paritaet(r);
    aus[r] = p;
    expect(p.koepfe && p.pflicht && p.stand && p.einzeln, `${was} · ${r} : ${JSON.stringify(p)}`).toBe(true);
  }
  return aus;
}
const standAktuell = async () => (await q(`select s.version = a.version and s.am = a.updated_at and s.gueltig and s.laenge = octet_length(a.value) ok
  from public.dokumente_kopf_stand s join public.app_state a on a.key = s.key where s.key = $1`, [KEY]))[0]?.ok === true;

beforeAll(async () => {
  db = await r32Base();
  for (const s of ALT) await db.exec(s);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("① parité à l'octet, 16 rôles", () => {
  it("ligne absente → NULL partout ; valeur qui n'est pas une liste ; liste vide", async () => {
    await q("delete from public.app_state where key = $1", [KEY]);
    expect(await q("select count(*)::int n from public.dokumente_kopf_stand")).toEqual([{ n: 0 }]);
    const p = await alleGleich("absente");
    expect(Object.values(p).every((x) => !x.lesbar)).toBe(true);
    await setzen(db, KEY, { keine: "Liste" });
    await alleGleich("objet");
    await setzen(db, KEY, []);
    await alleGleich("vide");
    expect(await standAktuell()).toBe(true);
  }, 120000);

  it("valeur illisible : stand gueltig = false, la porte refait le calcul et son erreur, comme avant", async () => {
    await q("update public.app_state set value = '[{' , version = version + 1 where key = $1", [KEY]);
    expect((await q("select gueltig from public.dokumente_kopf_stand where key = $1", [KEY]))[0].gueltig).toBe(false);
    const fehler = async (fn) => { try { await q(`select public.${fn}()`); return null; } catch (e) { return e.code; } };
    expect(await fehler("dokumente_koepfe_lesen")).toBe(await fehler("alt_dokumente_koepfe_lesen"));
    expect(await fehler("dokumente_offene_pflicht_zaehlen")).toBe("22P02");
  }, 60000);

  it("PATCH entier (600 fiches variées), puis dokument_setzen : remplacer, ajouter, le drapeau bascule", async () => {
    const L = katalog(600);
    await setzen(db, KEY, L);
    expect(await standAktuell()).toBe(true);
    const p = await alleGleich("PATCH");
    expect(p.master.lesbar, "master lit state:dokumente").toBe(true);
    // remplacer : le drapeau monte, descend ; la tête change de felder
    const d5 = L[5];
    expect((await setzenAls("einsatzleiter", { ...d5, zuErgaenzen: [{ feld: "x", pflicht: true }], felder: { anr: "neu" } })).ok).toBe(true);
    expect(await standAktuell()).toBe(true);
    await alleGleich("setzen +");
    expect((await setzenAls("einsatzleiter", { ...L[10], zuErgaenzen: [] })).ok).toBe(true);
    await alleGleich("setzen −");
    // ajouter (née)
    expect((await setzenAls("teamleiter", { id: "neu-1", felder: { anr: "N", lnNr: "L" }, tabellen: { a: [1] }, zuErgaenzen: [{ label: "L", pflicht: 1 }] })).ok).toBe(true);
    expect(await standAktuell()).toBe(true);
    await alleGleich("setzen née");
  }, 300000);

  it("le raccourci est PRIS pour dokument_setzen (pas de calcul entier)", async () => {
    await setzen(db, KEY, katalog(50));
    await db.exec("begin");
    try {
      // un stand marqué : si le déclencheur refaisait le calcul entier, la marque disparaîtrait
      await q("update public.dokumente_kopf_stand set liste = jsonb_set(liste, '{0,marke}', '\"M\"') where key = $1", [KEY]);
      const d3 = fiche(3);
      expect((await setzenAls("teamleiter", { ...d3, umlauf: [...d3.umlauf, { id: "neu", art: "geoeffnet", von: "Egon Muster" }] })).ok).toBe(true);
      expect((await q("select liste -> 0 ->> 'marke' m from public.dokumente_kopf_stand where key = $1", [KEY]))[0].m).toBe("M");
    } finally { await db.exec("rollback"); }
  }, 60000);

  it("une ligne réécrite AVANT (empreinte différente) : le calcul entier, toujours à l'octet", async () => {
    const L = katalog(80);
    await setzen(db, KEY, L);
    await db.exec("begin");
    try {
      // les réglages de dokument_setzen pour la fiche d1, mais la ligne écrite en diffère (comme trg_15 qui réécrit)
      const neu = { ...L[1], zuErgaenzen: [{ feld: "a", pflicht: true }] };
      const geschrieben = L.map((d, i) => (i === 1 ? { ...neu, zustand: "umgeschrieben" } : d));
      await q("select set_config('josan.dokument_teil', 'd1', true), set_config('josan.dokument_teil_daten', $1, true), set_config('josan.dokument_teil_alt', $2, true), set_config('josan.dokument_teil_hat_alt', 't', true), set_config('josan.dokument_teil_md5', md5('autre'), true)",
        [JSON.stringify(neu), JSON.stringify(L[1])]);
      await q("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify(geschrieben)]);
      expect(await standAktuell()).toBe(true);
      await alleGleich("réécrite");
      expect((await q("select liste -> 1 ->> 'zustand' z from public.dokumente_kopf_stand where key = $1", [KEY]))[0].z).toBe("umgeschrieben");
    } finally { await db.exec("rollback"); }
  }, 120000);

  it("déclencheur éteint : le stand périmé n'est jamais servi (version), parité tenue par le calcul", async () => {
    const L = katalog(60);
    await setzen(db, KEY, L);
    await db.exec("alter table public.app_state disable trigger trg_97_dokumente_kopf_stand");
    try {
      expect((await setzenAls("einsatzleiter", { ...L[7], zuErgaenzen: [{ feld: "z", pflicht: true }] })).ok).toBe(true);
      expect(await standAktuell()).toBe(false);
      await alleGleich("éteint");
    } finally { await db.exec("alter table public.app_state enable trigger trg_97_dokumente_kopf_stand"); }
  }, 120000);
});

describe("② le stand est lu", () => {
  it("un stand marqué à la main ressort tel quel ; même ligne, autre version → jamais", async () => {
    await setzen(db, KEY, katalog(30));
    await db.exec("begin");
    try {
      await q("update public.dokumente_kopf_stand set n = 4242 where key = $1", [KEY]);
      expect(await als("master", async () => JSON.parse(await text("dokumente_offene_pflicht_zaehlen")).n)).toBe(4242);
      await q("update public.dokumente_kopf_stand set version = version - 1 where key = $1", [KEY]);
      expect(await als("master", async () => JSON.parse(await text("dokumente_offene_pflicht_zaehlen")).n)).not.toBe(4242);
    } finally { await db.exec("rollback"); }
  }, 60000);
  it("droits : la table du stand ne se lit que là où la ligne se lit ; aucune écriture", async () => {
    await setzen(db, KEY, katalog(10));
    for (const r of ROLLEN) {
      const lesbar = await als(r, async () => (await q("select count(*)::int n from public.app_state where key = $1", [KEY]))[0].n);
      const stand = await als(r, async () => (await q("select count(*)::int n from public.dokumente_kopf_stand"))[0].n);
      expect(stand, r).toBe(lesbar);
      // aucune policy d'écriture : rien ne change (0 ligne) ou refus
      const schreiben = await als(r, async () => { try { return (await db.query("update public.dokumente_kopf_stand set n = 4242")).affectedRows; } catch (e) { return e.code; } });
      expect([0, "42501"], r).toContain(schreiben);
      const weg = await als(r, async () => { try { return (await db.query("delete from public.dokumente_kopf_stand")).affectedRows; } catch (e) { return e.code; } });
      expect([0, "42501"], r).toContain(weg);
    }
    expect((await q("select n from public.dokumente_kopf_stand where key = $1", [KEY]))[0].n).not.toBe(4242);
    const def = await q("select proname, prosecdef from pg_proc where proname in ('dokumente_koepfe_stand_lesen', 'dokumente_koepfe_lesen', 'dokumente_offene_pflicht_zaehlen', 'dokumente_koepfe_stand_rechnen') order by 1");
    expect(def.every((x) => x.prosecdef === false)).toBe(true);
    const vol = await q("select proname, provolatile from pg_proc where proname in ('dokumente_koepfe_stand_lesen', 'dokumente_koepfe_lesen', 'dokumente_offene_pflicht_zaehlen') order by 1");
    expect(vol.every((x) => x.provolatile === "s")).toBe(true);
  }, 60000);
});

const median = (l) => { const t = [...l].sort((a, b) => a - b); return t.length % 2 ? t[(t.length - 1) / 2] : (t[t.length / 2 - 1] + t[t.length / 2]) / 2; };
const rund = (x) => Math.round(x * 10) / 10;
const MESS_ROLLEN = ["master", "lnb", "verwaltung", "anna"];
/** Avant (les deux portes d'aujourd'hui) contre après (la porte unique), en paires alternées, par rôle. */
async function kosten(n, paare = 5) {
  await setzen(db, KEY, katalog(n));
  const messen = (wer, fns) => als(wer, async () => {
    const t0 = performance.now();
    for (const f of fns) await q(`select public.${f}()::text`);
    return performance.now() - t0;
  });
  const VOR = ["alt_dokumente_koepfe_lesen", "alt_dokumente_offene_pflicht_zaehlen"];
  const NACH = ["dokumente_koepfe_stand_lesen"];
  const aus = {};
  for (const wer of MESS_ROLLEN) {
    await messen(wer, VOR); await messen(wer, NACH);   // chauffe
    const v = [], m = [];
    for (let k = 0; k < paare; k++) { v.push(await messen(wer, VOR)); m.push(await messen(wer, NACH)); }
    const e = []; for (let k = 0; k < 3; k++) e.push(await messen(wer, ["dokumente_koepfe_stand_rechnen"]));
    aus[wer] = { vorher: rund(median(v)), nachher: rund(median(m)), max: rund(Math.max(...m)), einParse: rund(median(e)),
      lesbar: await als(wer, async () => (await text("alt_dokumente_koepfe_lesen")) != null) };
  }
  return aus;
}
/** Relatif (rôles qui lisent la ligne) et ancre ; rend ce qui casse. */
function urteil(bericht) {
  const bruch = [];
  for (const [wer, b] of Object.entries(bericht)) {
    if (b.lesbar && !(b.nachher < 0.5 * b.vorher)) bruch.push(`relatif ${wer} : ${b.nachher} ms ≥ 0,5 × ${b.vorher} ms`);
    if (!(b.max < 2000)) bruch.push(`ancre ${wer} : max ${b.max} ms ≥ 2 000 ms`);
  }
  if (!Object.values(bericht).some((b) => b.lesbar)) bruch.push("aucun rôle ne lit la ligne");
  return bruch;
}

describe("③ coût : avant (deux portes) contre après (une porte), Prod et Staging", () => {
  for (const n of [600, 1160]) {
    it(`${n} fiches : après < 0,5 × avant (médiane de 5 paires), ancre 2 s ; parité`, async () => {
      const bericht = await kosten(n);
      console.log(`EXT-17 Kosten ${n} Dokumente (ms, Median) : ${JSON.stringify(bericht)}`);
      expect(urteil(bericht)).toEqual([]);
      for (const wer of MESS_ROLLEN) {
        const p = await paritaet(wer);
        expect(p.koepfe && p.pflicht && p.stand && p.einzeln, `${n} · ${wer}`).toBe(true);
      }
    }, 600000);
  }
  it("SABOTAGE : la porte unique remise sur le double calcul d'aujourd'hui → le relatif rougit", async () => {
    // LOT B 03.11.2026 : der Rückbau nimmt den Körper von heute (20261103171000, Kopf je Fiche)
    const unsere = readFileSync(MIG + "20261103171000_lotb_dokumente_kopf_je_fiche.sql", "utf8")
      .match(/create or replace function public\.dokumente_koepfe_stand_lesen\(\)[\s\S]*?\n\$\$;/)[0];
    await db.exec(`create or replace function public.dokumente_koepfe_stand_lesen() returns jsonb language sql stable security invoker
      set search_path = public, pg_temp as $$
        select (public.alt_dokumente_koepfe_lesen()) || jsonb_build_object('n', public.alt_dokumente_offene_pflicht_zaehlen() -> 'n')
      $$`);
    try {
      const bericht = await kosten(1160);
      console.log(`EXT-17 Kosten SABOTAGE 1160 Dokumente (ms, Median) : ${JSON.stringify(bericht)}`);
      expect(urteil(bericht).some((x) => x.startsWith("relatif")), JSON.stringify(bericht)).toBe(true);
    } finally { await db.exec(unsere); }
    expect(await als("master", async () => (await paritaet("master")).stand)).toBe(true);
  }, 600000);
});

// 28.10.2026 · MESURE PAR DÉCLENCHEUR (Koordinator → EXT-17, PR #26, 11:09Z : « ≤ +25 ms ») —
// la différence de deux écritures entières (≈ 600 ms chacune) ne tenait pas sous la suite
// chargée (PATCH +35 contre setzen +52 : du bruit). EXPLAIN (ANALYZE) d'une écriture rend le
// temps de CHAQUE déclencheur : le stand (trg_97) et la garde du MA (trg_15) se lisent seuls.
// L'écriture est celle de dokument_setzen (mêmes réglages josan.*, même ligne cousue), dans
// une transaction annulée.
async function triggerZeiten(wer, L, i, dok, { teil = true } = {}) {
  const neuText = JSON.stringify(L.map((d, j) => (j === i ? dok : d)));
  await db.exec("begin");
  try {
    if (teil) {
      await q(`select set_config('josan.dokument_teil', $1, true), set_config('josan.dokument_teil_daten', $2, true),
                      set_config('josan.dokument_teil_md5', md5($3), true), set_config('josan.dokument_teil_alt', $4, true),
                      set_config('josan.dokument_teil_hat_alt', 't', true)`, [dok.id, JSON.stringify(dok), neuText, JSON.stringify(L[i])]);
    }
    const r = await als(wer, () => q("explain (analyze, format json) update public.app_state set value = $2, version = version + 1, updated_at = now() where key = $1", [KEY, neuText]));
    let plan = r[0]["QUERY PLAN"];
    if (typeof plan === "string") plan = JSON.parse(plan);
    const zeit = {};
    for (const t of plan[0].Triggers || []) zeit[t["Trigger Name"]] = t.Time;
    return zeit;
  } finally { await db.exec("rollback"); }
}
const STAND = "trg_97_dokumente_kopf_stand";

describe("③b le prix à l'écriture, par déclencheur", () => {
  it("1 160 fiches, Dispo : le stand par dokument_setzen < 0,25 × le calcul entier (PATCH), médiane de 5", async () => {
    const L = katalog(1160);
    await setzen(db, KEY, L);
    const neu = (k) => ({ ...L[(k * 37) % 1160], umlauf: [{ id: "neu-" + k, art: "geoeffnet", von: "Egon Muster" }] });
    const setzenZ = [], patchZ = [];
    for (let k = 0; k <= 5; k++) {
      const i = (k * 37) % 1160;
      if (!L[i] || typeof L[i] !== "object" || Array.isArray(L[i])) continue;
      const a = (await triggerZeiten("teamleiter", L, i, neu(k)))[STAND];
      const b = (await triggerZeiten("teamleiter", L, i, neu(k), { teil: false }))[STAND];
      if (k > 0) { setzenZ.push(a); patchZ.push(b); }
    }
    const k = { setzen: rund(median(setzenZ)), patch: rund(median(patchZ)) };
    console.log(`EXT-17 Schreibkosten 1160 Dokumente (ms, trg_97 allein, Median) : ${JSON.stringify(k)}`);
    expect(k.setzen, JSON.stringify(k)).toBeLessThan(0.25 * k.patch);
    expect(await standAktuell()).toBe(true);
  }, 600000);
});

// LOT B 03.11.2026 (20261103171000) : bei eindeutigen Fiches steht der Kopf je Fiche in dokumente_kopf_zeile
// (je_fiche) — die Marke sitzt dann auf dem ersten Kopf DORT ; sonst wie bisher in der Liste.
const markeSetzen = async () => {
  await q("update public.dokumente_kopf_stand set liste = jsonb_set(liste, '{0,marke}', '\"M\"') where key = $1 and not je_fiche", [KEY]);
  await q("update public.dokumente_kopf_zeile set kopf = jsonb_set(kopf, '{marke}', '\"M\"') where key = $1 and pos = (select min(pos) from public.dokumente_kopf_zeile where key = $1)", [KEY]);
};
const markeLesen = async () => (await q(`select coalesce((select liste -> 0 ->> 'marke' from public.dokumente_kopf_stand where key = $1 and not je_fiche),
  (select kopf ->> 'marke' from public.dokumente_kopf_zeile where key = $1 order by pos limit 1)) m`, [KEY]))[0].m;

describe("⑥ le geste du Mitarbeiter (20261030240200, variante A)", () => {
  // Catalogue du MA : que des fiches-objets à id (la garde refuse sinon toute écriture du MA).
  const maKatalog = (n) => katalog(n + Math.ceil(n / 90)).filter((d) => d && typeof d === "object" && !Array.isArray(d)).slice(0, n);
  const geste = (d, k) => ({ ...d, umlauf: [...(d.umlauf || []), { id: "ma-" + k, art: "geoeffnet", maId: "anna-a", von: "Anna Arndt" }] });
  const umgeschrieben = async (L) => (await q("select md5(value) <> md5($2) u from public.app_state where key = $1", [KEY, JSON.stringify(L)]))[0].u;

  it("la garde réécrit la ligne ; le stand prend le raccourci du MA ; parité à l'octet, 16 rôles", async () => {
    const L = maKatalog(120);
    await setzen(db, KEY, L);
    await db.exec("begin");
    try {
      await markeSetzen();
      const d = geste(L[5], 1);
      expect((await setzenAls("anna", d)).ok).toBe(true);
      expect(await umgeschrieben(L.map((x, i) => (i === 5 ? d : x))), "trg_15 réécrit").toBe(true);
      expect((await markeLesen()), "raccourci pris").toBe("M");
    } finally { await db.exec("rollback"); }
    // sans marque : la parité après plusieurs gestes (le drapeau aussi)
    for (const [i, k] of [[5, 2], [10, 3], [40, 4]]) {
      const cur = JSON.parse((await q("select value from public.app_state where key = $1", [KEY]))[0].value);
      expect((await setzenAls("anna", geste(cur[i], k))).ok).toBe(true);
      expect(await standAktuell()).toBe(true);
    }
    await alleGleich("geste MA");
  }, 300000);

  it("ids doublés : la garde touche aussi l'autre fiche du même id → calcul entier, parité tenue ; SABOTAGE sans la condition → rouge", async () => {
    const L = maKatalog(30);
    L[20] = { ...L[3], umlauf: [], zuErgaenzen: [{ feld: "z", pflicht: true }] };   // même id que L[3]
    // LOT B 03.11.2026 : der Folger lebt heute in 20261103171000 (Kopf je Fiche) — Sabotage und Rückbau auf DIESEM Körper
    const ma = readFileSync(MIG + "20261103171000_lotb_dokumente_kopf_je_fiche.sql", "utf8");
    const folgen = ma.match(/create or replace function public\.dokumente_kopf_stand_folgen\(\)[\s\S]*?\n\$\$;/)[0];
    const lauf = async () => {
      await setzen(db, KEY, L);
      expect((await setzenAls("anna", geste(L[3], 9))).ok).toBe(true);
      const v = JSON.parse((await q("select value from public.app_state where key = $1", [KEY]))[0].value);
      return { zweiteBeruehrt: JSON.stringify(v[20]) !== JSON.stringify(L[20]),
        gleich: (await paritaet("master")).stand && (await paritaet("master")).koepfe };
    };
    const echt = await lauf();
    expect(echt.zweiteBeruehrt, "la garde touche l'autre fiche du même id").toBe(true);
    expect(echt.gleich).toBe(true);
    await alleGleich("ids doublés");
    const ohne = folgen.replace("and v_s.eindeutig is true", "");
    expect(ohne).not.toBe(folgen);
    await db.exec(ohne);
    try { expect((await lauf()).gleich, "sabotage : parité rouge").toBe(false); }
    finally { await db.exec(folgen); }
  }, 300000);

  it("SABOTAGE du hint : id fausse → calcul entier, parité tenue ; fiche non filtrée (reçue) → le raccourci la prend, parité ROUGE", async () => {
    const ma = readFileSync(MIG + "20261030240200_ext17_kopf_stand_ma_geste.sql", "utf8");
    const garde = ma.match(/create or replace function public\.app_state_ma_eigene_garde\(\)[\s\S]*?end \$function\$;/)[0];
    const L = maKatalog(40);
    // le MA envoie son geste ET une mention obligatoire que la garde ne lui laisse pas poser
    const versuch = { ...geste(L[6], 7), zuErgaenzen: [{ feld: "x", pflicht: true }] };
    const lauf = async () => {
      // ① raccourci pris ? (une marque posée sur une AUTRE fiche survit au raccourci, pas au calcul entier)
      await setzen(db, KEY, L);
      let schnell;
      await db.exec("begin");
      try {
        await markeSetzen();
        expect((await setzenAls("anna", versuch)).ok).toBe(true);
        schnell = (await markeLesen()) === "M";
      } finally { await db.exec("rollback"); }
      // ② la parité, sans marque
      await setzen(db, KEY, L);
      expect((await setzenAls("anna", versuch)).ok).toBe(true);
      const v = JSON.parse((await q("select value from public.app_state where key = $1", [KEY]))[0].value);
      expect(v[6].zuErgaenzen, "la garde a filtré").toBeUndefined();
      const p = await paritaet("master");
      return { schnell, gleich: p.stand && p.koepfe && p.pflicht };
    };
    try {
      expect(await lauf(), "garde juste : raccourci, parité").toEqual({ schnell: true, gleich: true });
      const falscheId = garde.replace("perform set_config('josan.dokument_ma_teil', v_teil, true);", "perform set_config('josan.dokument_ma_teil', 'falsch', true);");
      expect(falscheId).not.toBe(garde);
      await db.exec(falscheId);
      expect(await lauf(), "id fausse : calcul entier, parité").toEqual({ schnell: false, gleich: true });
      const roh = garde.replace(/v_dok := jsonb_path_query_first\([^;]*;/, "v_dok := current_setting('josan.dokument_teil_daten', true);");
      expect(roh).not.toBe(garde);
      await db.exec(roh);
      expect(await lauf(), "fiche non filtrée : la bank rougit").toEqual({ schnell: true, gleich: false });
    } finally { await db.exec(garde); }
  }, 300000);

  it("un PATCH du MA (sans dokument_setzen) : calcul entier, parité tenue", async () => {
    const L = maKatalog(40);
    await setzen(db, KEY, L);
    const neu = L.map((d, i) => (i === 7 ? geste(d, 5) : d));
    await als("anna", () => q("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify(neu)]));
    expect(await standAktuell()).toBe(true);
    await alleGleich("PATCH MA");
  }, 120000);

  it("coût, 1 160 fiches : le geste du MA, tout compris (garde + stand) < 0,5 × le stand en calcul entier ; cible ≤ 25 ms rapportée", async () => {
    const L = maKatalog(1160);
    await setzen(db, KEY, L);
    const ganz = readFileSync(MIG + "20261027110100_w4_ma_dokumentregister.sql", "utf8")
      .match(/create or replace function public\.app_state_ma_eigene_garde\(\)[\s\S]*?end \$function\$;/)[0];
    const unsere = readFileSync(MIG + "20261030240200_ext17_kopf_stand_ma_geste.sql", "utf8")
      .match(/create or replace function public\.app_state_ma_eigene_garde\(\)[\s\S]*?end \$function\$;/)[0];
    const GARDE = "trg_15_app_state_ma_eigene";
    const zuschlag = [], voll = [], garde = [];
    try {
      for (let k = 0; k <= 5; k++) {
        const i = (k * 37) % L.length;
        await db.exec(unsere);
        const n = await triggerZeiten("anna", L, i, geste(L[i], k));
        await db.exec(ganz);
        const v = await triggerZeiten("anna", L, i, geste(L[i], k));
        if (k === 0) continue;
        garde.push(n[GARDE] - v[GARDE]);
        zuschlag.push(n[GARDE] - v[GARDE] + n[STAND]);
        voll.push(v[STAND]);
      }
    } finally { await db.exec(unsere); }
    const r = { zuschlag: rund(median(zuschlag)), davonGarde: rund(median(garde)), vollStand: rund(median(voll)) };
    console.log(`EXT-17 MA-Geste 1160 Dokumente (ms, Median ; Ziel Zuschlag ≤ 25) : ${JSON.stringify(r)}`);
    expect(r.zuschlag, JSON.stringify(r)).toBeLessThan(0.5 * r.vollStand);
    expect(r.zuschlag, JSON.stringify(r)).toBeLessThan(250);   // ancre
    expect(await standAktuell()).toBe(true);
  }, 600000);
});

describe("⑤ rejouable", () => {
  it("les deux migrations rejouées sur une base remplie : stand recalculé, parité tenue", async () => {
    await setzen(db, KEY, katalog(40));
    await q("update public.dokumente_kopf_stand set n = 4242 where key = $1", [KEY]);   // stand faux : la reprise le refait
    for (const f of ["20261030240000_ext17_dokumente_ein_parse.sql", "20261030240100_ext17_dokumente_kopf_stand.sql", "20261030240200_ext17_kopf_stand_ma_geste.sql"]) {
      await db.exec(__anwenden(() => readFileSync(MIG + f, "utf8")));
      await db.exec(__anwenden(() => readFileSync(MIG + f, "utf8")));
    }
    expect(await standAktuell()).toBe(true);
    expect((await q("select n from public.dokumente_kopf_stand where key = $1", [KEY]))[0].n).not.toBe(4242);
    await alleGleich("rejoué");
  }, 120000);
});

describe("④ l'ordre des déclencheurs", () => {
  it("trg_16 AVANT ; trg_95 et le stand APRÈS ; le stand après le miroir", async () => {
    const t = await q(`select tgname, (tgtype & 2) <> 0 as vorher from pg_trigger
                        where tgrelid = 'public.app_state'::regclass and not tgisinternal order by tgname`);
    const m = Object.fromEntries(t.map((r) => [r.tgname, r.vorher]));
    expect(m.trg_16_app_state_teilrecht).toBe(true);
    expect(m.trg_95_kv_spiegel).toBe(false);
    expect(m.trg_97_dokumente_kopf_stand).toBe(false);
    expect(m.trg_97_dokumente_kopf_stand_weg).toBe(false);
    const namen = t.map((r) => r.tgname);
    expect(namen.indexOf("trg_97_dokumente_kopf_stand")).toBeGreaterThan(namen.indexOf("trg_95_kv_spiegel"));
  });
});
