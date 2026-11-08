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
//  DONNÉES INVENTÉES. R332_ZEIT=0 désactive les seuils de temps (machine chargée).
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
//    · RELATIF — le coût du miroir (corps de kvs_dokumente, temps CPU du fil,
//      médiane des rapports de 7 tours alternés ; cf. B.sondes 08.11.2026 plus
//      bas) est sous 0,6 × celui de la comparaison d'avant, MÊME passage ;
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
const ZEIT = process.env.R332_ZEIT !== "0";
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
/** B.sondes · 08.11.2026 (ordre de Wilfrid, « tous les rouges ») — ② NE LIT PLUS LE MUR.
 *  ② tombait sous charge (suite parallèle), et parfois seul : le coût du miroir s'y lisait comme
 *  UPDATE avec trg_95 − UPDATE sans, deux temps MURAUX (performance.now()) d'environ 300 et 230 ms dont
 *  la différence (≈ 60 contre ≈ 135 ms) est noyée par la charge des autres processus, et neu puis vorher
 *  étaient deux séries successives. Mesuré seul en temps CPU du fil, l'UPDATE sans miroir varie encore de
 *  ± 30 ms : c'est la soustraction qui était bruyante. Aucun seuil touché (0,6 × la comparaison d'avant,
 *  ancres 1 s) ; ce qui change :
 *   · la PROPRIÉTÉ se mesure sur le corps du miroir lui-même : public.kvs_dokumente(alt, neu, version, clé)
 *     contre kvs_dokumente_r332vorher (le même corps sur kv_aenderungen), avec les MÊMES arguments que
 *     trg_95 lui passerait (kv_spiegel_trg : execute format('select public.%I($1, $2, $3, $4)')), dans une
 *     transaction annulée — rien ne reste ; sans l'UPDATE de 4,4 Mo à soustraire ;
 *   · l'horloge est le temps CPU de CE fil (process.threadCpuUsage, user + system) : PGlite y tourne
 *     (WASM synchrone), on ne compte que le travail de la base, pas l'attente d'un cœur ;
 *   · neu et vorher ALTERNÉS tour par tour, 7 tours, le minimum de chacun (le temps CPU n'a qu'un bruit
 *     positif : GC, caches) ;
 *   · le LIEN au déclencheur est prouvé sans horloge : kv_spiegel_quellen(dokumente) = kvs_dokumente, qui
 *     appelle kvs_dokumente_aenderungen et jamais kv_aenderungen (définition lue en base) ;
 *   · l'UPDATE entier (avec − sans) reste mesuré, écrit, et tenu par l'ancre de catastrophe.
 *  Repli : performance.now() si le fil ne sait pas se compter. */
const fil = typeof process.threadCpuUsage === "function"
  ? () => { const u = process.threadCpuUsage(); return (u.user + u.system) / 1000; }
  : () => performance.now();
const schreiben = async (liste) => {
  const v = JSON.stringify(liste);
  const t = fil();
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [v, KEY]);
  return fil() - t;
};
/** Le corps du miroir, neu et vorher ALTERNÉS, sur la paire (valeur en base → valeur suivante). */
const spiegelKosten = async (naechste, laeufe = 7) => {
  const s = { neu: [], vorher: [] };
  // les deux valeurs (≈ 4,4 Mo chacune) sont posées en base AVANT la mesure : ni le passage JS → WASM
  // des paramètres ni leur copie n'entrent dans le temps du miroir.
  await db.exec("create temp table if not exists r332_paar (alt text, neu text, version bigint, key text)");
  try {
    for (let i = 0; i <= laeufe; i++) {
      await db.exec("truncate r332_paar");
      await admin("insert into r332_paar select value, $1, version + 1, key from public.app_state where key = $2", [JSON.stringify(naechste()), KEY]);
      for (const [k, fn] of [["neu", "kvs_dokumente"], ["vorher", "kvs_dokumente_r332vorher"]]) {
        await db.exec("begin");
        try {
          const t = fil();
          await db.query(`select public.${fn}(alt, neu, version, key) from r332_paar`);
          if (i > 0) s[k].push(fil() - t);   // le tour 0 chauffe, il n'est pas compté
        } finally { await db.exec("rollback"); }
      }
    }
  } finally { await db.exec("drop table if exists r332_paar"); }
  // le rapport se prend TOUR PAR TOUR (même paire, même instant), sa médiane juge ; les minima sont écrits
  // et tiennent les ancres
  return { neu: Math.min(...s.neu), vorher: Math.min(...s.vorher), verhaeltnis: median(s.neu.map((n, i) => n / s.vorher[i])) };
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
  // B.sondes · 08.11.2026 : depuis la définition VIVANTE (pg_get_functiondef), plus depuis le fichier de
  // 20261029160500 — kvs_dokumente a été réécrite depuis (20261103120900_perf_dokumente_schreiben), et le
  // « vorher » d'avant comparait donc deux corps différents. Ici, la SEULE différence est la comparaison.
  const def = (await admin("select pg_get_functiondef('public.kvs_dokumente(text,text,bigint,text)'::regprocedure) d"))[0].d;
  expect(def.split("public.kvs_dokumente_aenderungen(p_alt, p_neu)").length, "un seul appel à remplacer").toBe(2);
  await db.exec(def.replace("public.kvs_dokumente(", "public.kvs_dokumente_r332vorher(")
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
    // LE LIEN, sans horloge : le miroir du déclencheur passe par la comparaison étroite.
    expect((await admin("select funktion from public.kv_spiegel_quellen where domaene = 'dokumente'"))[0].funktion).toBe("kvs_dokumente");
    const def = (await admin("select pg_get_functiondef('public.kvs_dokumente(text,text,bigint,text)'::regprocedure) d"))[0].d;
    expect(def, "kvs_dokumente appelle kvs_dokumente_aenderungen").toContain("kvs_dokumente_aenderungen(p_alt, p_neu)");
    expect(def, "kvs_dokumente n'appelle plus kv_aenderungen").not.toMatch(/[^_]kv_aenderungen\(/);
    const { neu: tNeu, vorher: tVorher, verhaeltnis } = await spiegelKosten(() => einer());
    const neu = await triggerKosten(() => (aktuell = einer()), 3);   // l'UPDATE entier : écrit et ancré
    const gleich = await triggerKosten(() => aktuell, 7);   // mit ET ohne de la MÊME série (avant : deux séries distinctes)
    const tGleich = Math.max(0, gleich.paar);
    process.stderr.write(`R332 Produktion ${mo.toFixed(1)} Mo : Auslöser 1 geändert ${Math.round(tNeu)} ms (vorher ${Math.round(tVorher)} ms, Verhältnis ${verhaeltnis.toFixed(2)} ; UPDATE ganz ${Math.round(neu.mit)} ms, ohne Spiegel ${Math.round(neu.ohne)} ms), 0 geändert ${Math.round(tGleich)} ms\n`);
    expect(mo).toBeGreaterThan(4);
    if (ZEIT) {
      expect(verhaeltnis, `neu ${Math.round(tNeu)} ms, vorher ${Math.round(tVorher)} ms (même passage, tours alternés)`).toBeLessThan(0.6);
      expect(tNeu, "ancre : catastrophe").toBeLessThan(1000);
      expect(tGleich, "ancre : catastrophe").toBeLessThan(1000);
      expect(Math.max(0, neu.paar), "ancre : catastrophe (UPDATE entier)").toBeLessThan(1000);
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
