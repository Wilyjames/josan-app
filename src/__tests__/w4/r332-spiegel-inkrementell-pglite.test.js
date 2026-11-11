// ============================================================
//  HOTFIX 3.3.2 (28.10.2026, ordre de l'Inhaber) — 20261029160500 : LE MIROIR
//  DES DOCUMENTS EST INCRÉMENTIEL.
//  Une écriture ENTIÈRE de `state:dokumente` (PATCH du client, réécriture de
//  la garde du MA) passait par la comparaison générique kv_aenderungen :
//  chaque côté déplié en lignes larges, trié document compris, joint.
//   ① kvs_dokumente_aenderungen = kv_aenderungen(…, 'liste'), cas par cas
//     (changé, né, retiré, doublons d'id, entrées sans id ou non-objets,
//     ordre changé, alt/neu absents, valeur qui n'est pas une liste) ;
//   ② monde Production (550 documents ≈ 4,4 Mo) : 1 document changé → 1
//     ligne du miroir réécrite, 0 changé → 0 ; le déclencheur (UPDATE avec
//     trg_95 moins UPDATE sans) sous 0,6 × le même miroir sur kv_aenderungen
//     (ROUGE SANS LE CORRECTIF) — voir R3.5 plus bas ; variante Staging
//     (≈ 9,7 Mo) mesurée ;
//   ③ ajout, retrait, changement : parité 0 ;
//   ④ le MA écrit la clé entière (PATCH) : la garde filtre, le miroir suit la
//     ligne écrite (sémantique 160410), parité 0.
//  DONNÉES INVENTÉES. R332_ZEIT=1 active les seuils de temps (machine seule) ; par défaut : témoin déterministe seul.
//
//  R3.5 · 28.10.2026 (ordre de la coordination 05:10Z) — ② JUGE LA PROPRIÉTÉ,
//  PLUS LA MACHINE. Dans presque chaque passe complète (tous agents) ②
//  tombait sur la borne ABSOLUE « < 100 ms » (143, 108, 153, 174 ms) alors que
//  la référence du même passage montait d'autant : la charge, pas le miroir.
//  « Incrémentiel au lieu d'entier » se juge maintenant :
//    · DÉTERMINISTE — les lignes de ausgangsdokumente réécrites (xmin changé,
//      nées, retirées) = les documents changés : 1 changé → 1 ligne,
//      0 changé → 0 ligne ; un miroir qui reconstruit tout (sabotage
//      « voller Neuaufbau ») touche les 550 lignes et rougit ;
//    · RELATIF — le coût du déclencheur (médiane de 5 paires alternées) est
//      sous 0,6 × celui de la comparaison d'avant, MÊME passage ;
//    · ancre absolue large (< 1 s) seulement contre une catastrophe.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const KEY = "state:dokumente";
const MA = "00000000-0000-4000-8000-000003320003";
// INVENTAIRE ZÉRO (11.11.2026, A.t32) : dans la suite entière, les seuils de temps (même relatifs, même en
// paires alternées) jugent encore la charge de la machine. La propriété « incrémentiel » est jugée par le témoin
// DÉTERMINISTE (xmin : 1 changé → 1 ligne, 0 → 0 ; un « voller Neuaufbau » touche 550 lignes et rougit). Les
// temps restent mesurés et écrits au rapport ; les seuils ne jouent qu'à la demande (R332_ZEIT=1, machine seule).
const ZEIT = process.env.R332_ZEIT === "1";
let db;
const admin = async (sql, p = []) => (await db.query(sql, p)).rows;
const fueller = (n, s) => (s + "·").repeat(Math.ceil(n / (s.length + 1))).slice(0, n);
/** Une fiche réaliste : en-tête, felder, un tableau par jour, Verlauf. */
const dok = (i, groesse = 8000, extra = {}) => ({
  id: "dok-" + i, wurzel: "dok-" + i, version: 1, modellVersion: 1, vorlage: i % 2 ? "JOS-LNW-FWD" : "JOS-QM-CL-BAU-001",
  vorlageVersion: "3", akte: "AK-" + (i % 60), baustelle: "bs-" + (i % 40), zustand: "Entwurf",
  zeitraum: { von: "2026-10-01", bis: "2026-10-07" }, erstelltAm: "2026-10-01T08:00:00Z", erstelltVon: "Dispo",
  felder: { kunde: { wert: "Kunde " + (i % 40) }, anr: { wert: "A-" + i }, bemerkung: { wert: fueller(groesse / 2, "Text " + i) } },
  tabellen: { blatt1: Array.from({ length: 6 }, (_, j) => ({ name: "MA " + j, menge: j, text: fueller(groesse / 14, "Zeile " + j) })) },
  verlauf: [{ von: "Dispo", aktion: "angelegt", am: "2026-10-01T08:00:00Z" }], unterschriften: [], umlauf: [],
  ...extra,
});
const katalog = (n, groesse) => Array.from({ length: n }, (_, i) => dok(i, groesse));
const schreiben = async (liste) => {
  const t = performance.now();
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(liste), KEY]);
  return performance.now() - t;
};
/** Coût du déclencheur : min(UPDATE avec trg_95) − min(UPDATE sans), même valeur produite par `naechste`.
 *  28.10.2026 (suite complète sur integration/r34 : 22,4 ms sous charge, 0 seul) : un tour d'échauffement
 *  non compté, puis `laeufe` paires ALTERNÉES — la charge d'une suite parallèle frappe les deux côtés pareil ;
 *  7 paires pour « 0 changé » (une différence de quelques ms, la plus sensible au bruit). */
const median = (l) => { const s = [...l].sort((a, b) => a - b); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const triggerKosten = async (naechste, laeufe = 3) => {
  const mit = [], ohne = [];
  await schreiben(naechste());
  for (let i = 0; i < laeufe; i++) {
    mit.push(await schreiben(naechste()));
    await db.exec("alter table public.app_state disable trigger trg_95_kv_spiegel");
    try { ohne.push(await schreiben(naechste())); }
    finally { await db.exec("alter table public.app_state enable trigger trg_95_kv_spiegel"); }
  }
  // R3.5 (28.10.2026) : la médiane des différences de PAIRES (même charge des deux côtés), en plus des minima d'avant
  return { mit: Math.min(...mit), ohne: Math.min(...ohne), paar: median(mit.map((m, i) => m - ohne[i])) };
};
/** R3.5 (28.10.2026) : les lignes du miroir qu'une écriture réécrit — xmin changé, nées ou retirées. */
const stand = async () => new Map((await admin("select id, xmin::text x from public.ausgangsdokumente")).map((r) => [r.id, r.x]));
const beruehrt = async (schreib) => {
  const a = await stand();
  await schreib();
  const b = await stand();
  let n = 0;
  for (const [id, x] of b) if (a.get(id) !== x) n++;
  for (const id of a.keys()) if (!b.has(id)) n++;
  return n;
};
const paritaet = async () => (await admin("select public.kvs_dokumente_paritaet() p"))[0].p;
const fehler = async () => (await admin("select count(*)::int n from public.kv_spiegel_fehler where domaene = 'dokumente'"))[0].n;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await admin("insert into auth.users (id, email) values ($1, 'ma@r332.test')", [MA]);
  await admin("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@r332.test', 'mitarbeiter', 'ma-r332', 'Anna Muster')", [MA]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-r332", name: "Anna Muster" }] })]);
  await admin("insert into public.app_config (key, value) values ('kv_spiegel', '{\"dokumente\":\"an\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value");
  // la comparaison d'AVANT, pour mesurer : le même miroir sur kv_aenderungen
  const neu = fs.readFileSync("supabase/migrations/20261029160500_r332_kvs_dokumente_inkrementell.sql", "utf8");
  const a = neu.indexOf("create or replace function public.kvs_dokumente(");
  const e = neu.indexOf("$$;", neu.indexOf("as $$", a) + 5) + 3;
  await db.exec(neu.slice(a, e).replace("public.kvs_dokumente(", "public.kvs_dokumente_r332vorher(")
    .replace("public.kvs_dokumente_aenderungen(p_alt, p_neu)", "public.kv_aenderungen(p_alt, p_neu, 'liste')"));
}, 600000);
afterAll(async () => { if (db) await db.close(); });

const menge = (rows) => rows.map((r) => `${r.eintrag_id}|${r.weg}|${r.daten ? JSON.stringify(r.daten) : ""}`).sort();
const beide = async (alt, neu) => {
  const p = [alt == null ? null : JSON.stringify(alt), neu == null ? null : JSON.stringify(neu)];
  const v = await admin("select * from public.kv_aenderungen($1, $2, 'liste')", p);
  const n = await admin("select * from public.kvs_dokumente_aenderungen($1, $2)", p);
  return [menge(n), menge(v)];
};

describe("3.3.2 · miroir des documents incrémentiel", () => {
  it("① même résultat que kv_aenderungen, cas par cas", async () => {
    const A = katalog(6, 400);
    const faelle = {
      gleich: A,
      geaendert: A.map((d, i) => (i === 2 ? { ...d, zustand: "gesendet" } : d)),
      neu: [...A, dok(99, 400)],
      weg: A.slice(1),
      reihenfolge: [...A].reverse(),
      doppelt: [A[0], { ...A[0], zustand: "zweit" }, ...A.slice(1)],
      doppelt_vorne_anders: [{ ...A[0], zustand: "erst" }, A[0], ...A.slice(1)],
      ohne_id: [...A, { zustand: "x" }, { id: "" }, null, 3, "s", [1]],
      leer: [],
    };
    for (const [name, n] of Object.entries(faelle)) {
      const [neu, vorher] = await beide(A, n);
      expect(neu, name).toEqual(vorher);
    }
    for (const [alt, neu] of [[null, A], [A, null], [null, null], [[A[0], A[0]], [A[0]]]]) {
      const [x, y] = await beide(alt, neu);
      expect(x).toEqual(y);
    }
    for (const kaputt of [{ kein: "array" }, "text"]) {
      const err = async (sql) => { try { await admin(sql, [JSON.stringify(kaputt), JSON.stringify(A)]); return null; } catch (e) { return e.code || e.message; } };
      expect(await err("select * from public.kvs_dokumente_aenderungen($1, $2)"))
        .toBe(await err("select * from public.kv_aenderungen($1, $2, 'liste')"));
    }
  });

  it("② + ③ Production (550 documents ≈ 4,4 Mo) : 1 changé → 1 ligne, 0 → 0 ; < 0,6 × la comparaison d'avant ; parité 0", async () => {
    const liste = katalog(Number(process.env.R332_N || 550), 8000);
    const mo = JSON.stringify(liste).length / 1e6;
    await admin("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [KEY, JSON.stringify(liste)]);
    await admin("select public.kv_spiegel_angleichen('dokumente', true)");
    expect(await paritaet()).toMatchObject({ abweichend: 0 });
    let aktuell = liste;
    let z = 0;
    const einer = () => { z++; return aktuell.map((d, k) => (k === 10 + (z % 400) ? { ...d, zustand: z % 2 ? "gesendet" : "Entwurf", geaendertAm: "2026-10-28T10:00:" + String(z % 60).padStart(2, "0") + "Z" } : d)); };
    await schreiben(aktuell = einer());   // échauffement
    // DÉTERMINISTE : 1 changé → 1 ligne réécrite ; 0 changé → aucune (miroir aligné, sans faute)
    await admin("select public.kv_spiegel_angleichen('dokumente', true)");
    expect(await beruehrt(() => schreiben(aktuell = einer())), "1 document changé → 1 ligne du miroir").toBe(1);
    expect(await beruehrt(() => schreiben(aktuell)), "0 changé → 0 ligne du miroir").toBe(0);
    const ausloeser5 = async () => { const k = await triggerKosten(() => (aktuell = einer()), 5); return { ...k, t: Math.max(0, k.paar) }; };
    const neu = await ausloeser5();
    await admin("update public.kv_spiegel_quellen set funktion = 'kvs_dokumente_r332vorher' where domaene = 'dokumente'");
    let vorher;
    try { vorher = await ausloeser5(); }
    finally { await admin("update public.kv_spiegel_quellen set funktion = 'kvs_dokumente' where domaene = 'dokumente'"); }
    const tNeu = neu.t, tVorher = vorher.t;
    const gleich = await triggerKosten(() => aktuell, 7);   // mit ET ohne de la MÊME série (avant : deux séries distinctes)
    const tGleich = Math.max(0, gleich.paar);
    process.stderr.write(`R332 Produktion ${mo.toFixed(1)} Mo : Auslöser 1 geändert ${Math.round(tNeu)} ms (vorher ${Math.round(tVorher)} ms, Verhältnis ${(tNeu / Math.max(1, tVorher)).toFixed(2)} ; UPDATE ganz ${Math.round(neu.mit)} ms, ohne Spiegel ${Math.round(neu.ohne)} ms), 0 geändert ${Math.round(tGleich)} ms\n`);
    expect(mo).toBeGreaterThan(4);
    if (ZEIT) {
      expect(tNeu, `neu ${Math.round(tNeu)} ms, vorher ${Math.round(tVorher)} ms (même passage)`).toBeLessThan(0.6 * tVorher);
      expect(tNeu, "ancre : catastrophe").toBeLessThan(1000);
      expect(tGleich, "ancre : catastrophe").toBeLessThan(1000);
    }
    // les UPDATE « sans » ont laissé le miroir en arrière : on le réaligne
    await admin("select public.kv_spiegel_angleichen('dokumente', true)");
    await admin("delete from public.kv_spiegel_fehler where domaene = 'dokumente'");
    expect(await paritaet()).toMatchObject({ abweichend: 0 });
    // ③ ajout, retrait, changement : parité 0, aucune faute
    await schreiben(aktuell = [...aktuell.slice(0, 100).map((d, i) => (i === 7 ? { ...d, zustand: "gesendet" } : d)), ...aktuell.slice(101), dok(9001, 8000)]);
    expect(await paritaet()).toMatchObject({ abweichend: 0 });
    expect((await admin("select count(*)::int n from public.ausgangsdokumente where id = 'dok-100'"))[0].n).toBe(0);
    expect((await admin("select zustand from public.ausgangsdokumente where id = 'dok-7'"))[0].zustand).toBe("gesendet");
    expect((await admin("select count(*)::int n from public.ausgangsdokumente where id = 'dok-9001'"))[0].n).toBe(1);
    expect(await fehler()).toBe(0);
  }, 600000);

  it("④ le MA écrit la clé entière : la garde filtre, le miroir suit la ligne écrite", async () => {
    await admin("select public.kv_spiegel_angleichen('dokumente', true)");   // indépendant du cas ②
    const roh = (await admin("select value, version from public.app_state where key = $1", [KEY]))[0];
    const liste = JSON.parse(roh.value);
    const sig = { maId: "ma-r332", name: "Anna Muster", am: "2026-10-28T09:00:00Z", art: "unterschrift" };
    const patch = liste.map((d, i) => (i === 5 ? { ...d, unterschriften: [sig] } : i === 6 ? { ...d, zustand: "freigegeben", felder: { gefaelscht: true } } : d));
    await admin("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MA, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { await db.query("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(patch), KEY]); }
    finally { await db.exec("reset role"); await admin("select set_config('request.jwt.claims', '', false)"); }
    const geschrieben = JSON.parse((await admin("select value from public.app_state where key = $1", [KEY]))[0].value);
    expect(geschrieben[5].unterschriften).toEqual([sig]);
    expect(geschrieben[6].zustand, "la garde a retiré le changement interdit").toBe(liste[6].zustand);
    const s6 = (await admin("select zustand, daten from public.ausgangsdokumente where id = $1", [liste[6].id]))[0];
    expect(s6.zustand).toBe(liste[6].zustand);
    expect(s6.daten.felder).toEqual(liste[6].felder);
    expect((await admin("select daten from public.ausgangsdokumente where id = $1", [liste[5].id]))[0].daten.unterschriften).toEqual([sig]);
    expect(await paritaet()).toMatchObject({ abweichend: 0 });
    expect(await fehler()).toBe(0);
  }, 600000);

  it("② variante Staging (≈ 9,7 Mo) : mesurée, parité 0", async () => {
    const liste = katalog(1200, 8000);
    const mo = JSON.stringify(liste).length / 1e6;
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(liste), KEY]);
    await admin("select public.kv_spiegel_angleichen('dokumente', true)");
    let aktuell = liste;
    const zeiten = [];
    let z = 0;
    const kosten = await triggerKosten(() => (aktuell = aktuell.map((d, k) => (k === 50 + (z++ % 500) ? { ...d, zustand: z % 2 ? "gesendet" : "Entwurf" } : d))));
    void zeiten;
    process.stderr.write(`R332 Staging ${mo.toFixed(1)} Mo : Auslöser 1 geändert ${Math.round(Math.max(0, kosten.mit - kosten.ohne))} ms (UPDATE ganz ${Math.round(kosten.mit)} ms)\n`);
    expect(mo).toBeGreaterThan(9);
    await admin("select public.kv_spiegel_angleichen('dokumente', true)");
    await schreiben(aktuell = aktuell.map((d, k) => (k === 3 ? { ...d, zustand: "unterschrieben" } : d)));
    expect(await paritaet()).toMatchObject({ abweichend: 0 });
  }, 600000);
});
