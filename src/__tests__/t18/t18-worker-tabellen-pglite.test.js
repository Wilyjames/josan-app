// ============================================================
//  T18 (C) v3 · LE WORKER PAR TABLE ET PAR TRANCHES — banc LOCAL (aucun réseau, aucun Cloudflare, aucun secret).
//  Mesure M2 (14:44Z) : 193 Mo exportés en prod (app_state 70,8 Mo) → la borne de 24 Mo du paquet entier est
//  dépassée ; export PAR TABLE, tranches bornées EN SQL, gzip + AES-GCM par segment, R2 multipart, SHA-256 par
//  segment et manifeste.
//  Monde : PGlite + toutes les migrations (432690 v3, 432700, 432710) ; R2 factice AVEC multipart (il refuse des
//  parties de tailles inégales, comme R2) ; la nuit tourne SOUS le rôle sicherung_robot, le plan et les tranches
//  dans UNE transaction REPEATABLE READ READ ONLY.
//   ① une nuit : manifeste + données (quotidienne et mensuelle) ; le Worker ne peut pas relire ; le propriétaire
//     (clé privée) relit un paquet ÉGAL à sicherung_export_buendel (mêmes tables, comptes, md5, LIGNES) ; preuve ;
//   ② petites tranches et petites parties : beaucoup de segments, parties égales, même paquet ; une grosse ligne
//     (plus grosse que la tranche) part seule dans son segment ; la restauration SQL v1 rejoue et contrôle ;
//   ③ rejouée : rien n'est réexporté ni réenvoyé, preuve inchangée ; le lendemain la mensuelle reste ;
//   ④ R2 rend des données altérées → erreur, AUCUNE preuve ; un segment déplacé ne se déchiffre pas (AAD) ;
//   ⑤ une ligne > GRENZE, ou un plan périmé → arrêt AVANT tout envoi ; une panne au milieu de l'envoi →
//     multipart ANNULÉ, aucun manifeste, aucune preuve ; la nuit suivante repart proprement ;
//   ⑥ la tranche est bornée EN SQL et refuse les tables hors export ; le plan égale les empreintes de 432690 ;
//   ⑦ le robot : PUBLIC + ses CINQ fonctions (les trois de 432700 + plan et tranche), aucune table ;
//   ⑧ les fichiers : index.js appelle la v3 dans une transaction RR READ ONLY, pas de secret, pas de route,
//     aucun effacement ; TEIL ≥ 5 Mio, GRENZE 16 Mo (une ligne seule) ;
//   ⑨ mémoire (avis chef-serveur-2 14:48Z) : le Worker ne fait JAMAIS JSON.parse d'une tranche de données
//     (seulement le plan et les manifestes), avec une ligne de 40 ko pleine d'umlauts ;
//   ⑩ décision M2 15:10Z : ALARME au manifeste et au journal pour une ligne > 10 Mo (la nuit continue, prouvée) ;
//     le robot : statement_timeout 5 min, idle_in_transaction_session_timeout 20 min (432710) ;
//   ⑪ décision M2 15:16Z : le PLAN mesure sa durée (manifeste plan_ms) ; > 3 min → alarme T18_PLAN_LANG ;
//   ⑫ avis chef-serveur-2 (M2 15:44Z) : table > 256 Mo → T18_TABELLE_GROSS (md5 d'une table = une valeur, 1 Go max) ;
//     transaction (elle retient le VACUUM) mesurée, tx_ms au manifeste ; > 10 min → T18_TX_LANG. Nuit prouvée.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../../../scripts/lib/migrations-bootstrap.mjs";
import { nachtTabellen, GRENZE, WARNUNG, PLAN_LANG, TABELLE_GROSS, TX_LANG, SCHEIBE, TEIL, schluessel3Fuer } from "../../../workers/sicherung/src/tabellen.js";
import { schluesselpaarErzeugen } from "../../../scripts/sicherung/hybrid.mjs";
import { umschlagOeffnen, segmentEntschluesseln, PLAN } from "../../../scripts/sicherung/segmente.mjs";
import { lesen3, wiederherstellungsSql } from "../../../scripts/sicherung/wiederherstellen.mjs";
import { buendelPruefen } from "../../../scripts/sicherung/buendel.mjs";

const DIR = "supabase/migrations";
let db, paar;
const q1 = async (sql, p) => (await db.query(sql, p)).rows[0];
const alsRobot = async (sql, params = []) => {
  await db.exec("set role sicherung_robot");
  try { return (await db.query(sql, params)).rows; } finally { await db.exec("reset role"); }
};
const transaktionen = [];
/** UNE transaction REPEATABLE READ READ ONLY, sous le rôle robot (comme index.js par Hyperdrive). */
const transaktion = async (fn) => {
  await db.exec("begin isolation level repeatable read read only");
  const t = { abfragen: [] }; transaktionen.push(t);
  try {
    const r = await fn(async (sql, p = []) => { t.abfragen.push(sql); return alsRobot(sql, p); });
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); throw e; }
};

/** R2 factice : objets + métadonnées ; multipart avec la règle des parties ÉGALES (sauf la dernière). */
function fach() {
  const o = new Map(), methoden = [], laufend = new Map();
  let kaputt = null, pannePart = null;
  const strom = (b) => new Blob([b]).stream();
  return {
    o, methoden, laufend,
    kaputtMachen: (pos) => { kaputt = pos; },
    panneBeiTeil: (n) => { pannePart = n; },
    head: async (k) => { methoden.push("head"); return o.has(k) ? { key: k, customMetadata: o.get(k).meta } : null; },
    put: async (k, b, opt) => { methoden.push("put"); o.set(k, { b: new Uint8Array(b), meta: { ...(opt && opt.customMetadata) } }); return { key: k }; },
    get: async (k) => {
      methoden.push("get");
      if (!o.has(k)) return null;
      const x = o.get(k);
      const b = kaputt != null && k.endsWith(".daten") ? Uint8Array.from(x.b, (v, i) => (i === kaputt ? v ^ 1 : v)) : x.b;
      return { customMetadata: x.meta, body: strom(b), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) };
    },
    createMultipartUpload: async (k) => {
      methoden.push("createMultipartUpload");
      const teile = [];
      const up = {
        uploadPart: async (nr, wert) => {
          methoden.push("uploadPart");
          if (pannePart === nr) throw new Error("R2 Teil-Panne (Banc)");
          teile[nr - 1] = new Uint8Array(wert);
          return { partNumber: nr, etag: `e${nr}` };
        },
        complete: async (liste) => {
          methoden.push("complete");
          const t = liste.map((l) => teile[l.partNumber - 1]);
          t.slice(0, -1).forEach((x, i) => { if (x.length !== t[0].length) throw new Error(`R2: Teil ${i + 1} ungleich groß`); });
          if (o.has(k)) throw new Error("R2: Objekt existiert (Banc : jamais d'écrasement)");
          o.set(k, { b: new Uint8Array(await new Blob(t).arrayBuffer()), meta: {} });
          laufend.delete(k);
        },
        abort: async () => { methoden.push("abort"); laufend.delete(k); },
      };
      laufend.set(k, up);
      return up;
    },
  };
}

const nachtUm = (iso, extra = {}) => nachtTabellen({ abfrage: alsRobot, transaktion, oeffentlichJwk: paar.oeffentlich, jetzt: new Date(iso), ...extra });

async function paketVon(f, manifestSchluessel) {
  const m = f.o.get(manifestSchluessel).b;
  const daten = f.o.get(JSON.parse(new TextDecoder().decode(m)).daten).b;
  return buendelPruefen(await lesen3(new TextDecoder().decode(m), daten, paar.privat));
}

// L'export entier (la référence) coûte ~5 s : gardé tant que le plan, calculé à chaque demande, donne les mêmes tables, comptes et md5.
let sollGemerkt = { marke: null, soll: null };
async function sollHolen() {
  const marke = JSON.stringify((await q1("select public.sicherung_export_plan() p")).p.tabellen.map((t) => [t.tabelle, t.anzahl, t.md5]));
  if (sollGemerkt.marke !== marke) sollGemerkt = { marke, soll: JSON.parse((await q1("select public.sicherung_export_buendel()::text t")).t) };
  return sollGemerkt.soll;
}

async function gleichWieBuendel(b) {
  const soll = await sollHolen();
  // 24.12.2026 (Z0) : depuis 20261224005900 la nuit du Worker copie AUSSI le schéma archiv, que l'export entier n'a jamais porté.
  //  Rien ne manque : la nuit a plus. Ces tables sont comparées à la base elle-même, ligne pour ligne.
  const archiv = Object.keys(b.tabellen).filter((t) => t.startsWith("archiv.")).sort();
  expect(archiv).toEqual((await db.query("select 'archiv.' || c.relname t from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'archiv' and c.relkind in ('r', 'p') and not c.relispartition order by 1")).rows.map((x) => x.t));
  expect(archiv.length).toBeGreaterThan(0);
  for (const t of archiv) {
    const ist = (await db.query(`select to_jsonb(t)::text x from archiv."${t.slice(7)}" t`)).rows.map((x) => JSON.stringify(JSON.parse(x.x))).sort();
    expect(b.tabellen[t].zeilen.map((x) => JSON.stringify(x)).sort(), t).toEqual(ist);
    expect(b.tabellen[t].anzahl, t).toBe(ist.length);
  }
  expect(Object.keys(b.tabellen).filter((t) => !t.startsWith("archiv.")).sort()).toEqual(Object.keys(soll.tabellen).sort());
  for (const t of Object.keys(soll.tabellen)) {
    expect([b.tabellen[t].anzahl, b.tabellen[t].md5], t).toEqual([soll.tabellen[t].anzahl, soll.tabellen[t].md5]);
    const sortiert = (z) => z.map((x) => JSON.stringify(x)).sort();
    expect(sortiert(b.tabellen[t].zeilen), t).toEqual(sortiert(soll.tabellen[t].zeilen));
  }
  expect(b.schema).toBe(soll.schema);
}

// 24.12 · VITESSE. sicherung_export_stuecke() (les ~660 morceaux de l'export, calculés au catalogue : ~8 ms) est appelée DEUX fois par tranche :
// 16 des 17 ms d'une tranche, ~11 s par nuit, pour un schéma qui ne change pas pendant ce banc. Sa réponse est relevée UNE fois sur la vraie
// fonction, rangée hors de l'export (schéma bank_t18) et rendue dans le même ordre ; corps seul remplacé (mêmes droits, mêmes options).
// Prouvé avant tout essai : même liste, et même plan (tables, morceaux, comptes, md5) qu'avec la vraie fonction.
async function stueckeFest() {
  const liste = async () => (await db.query("select tabelle, stueck, rel::regclass::text rel from public.sicherung_export_stuecke()")).rows;
  const plan = async () => (await q1("select public.sicherung_export_plan() p")).p.tabellen;
  const vorher = [await liste(), await plan()];
  await db.exec(`create schema bank_t18;
    create table bank_t18.stuecke as select row_number() over () nr, s.* from public.sicherung_export_stuecke() s;
    create or replace function public.sicherung_export_stuecke() returns table(tabelle text, stueck text, rel oid)
      language sql stable security definer set search_path = public, pg_temp as 'select tabelle, stueck, rel from bank_t18.stuecke order by nr';`);
  expect(vorher[0].length).toBeGreaterThan(600);
  expect([await liste(), await plan()]).toEqual(vorher);
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  for (const f of await migrationsReihenfolge(DIR)) await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(DIR, f), "utf8")));
  // une GROSSE ligne inventée (≈ 40 ko) dans app_state, comme les grosses clés de la prod
  await db.query("insert into public.app_state (key, value) values ('t18-banc-gross', $1)", [JSON.stringify({ x: "x".repeat(40000) })]);
  await stueckeFest();
  paar = await schluesselpaarErzeugen();
}, 600000);

// 60 s par essai : une nuit complète de ~660 tables dure quelques secondes, ② en fait ~2 800 tranches.
describe("T18 (C) v3 · la nuit du Worker par table", { timeout: 60000 }, () => {
  it("① une nuit : manifeste + données, illisible pour le Worker, paquet ÉGAL à l'export entier, prouvée", async () => {
    const f = fach();
    const vorTx = transaktionen.length;
    const r = await nachtUm("2026-11-12T01:17:00Z", { fach: f });
    const k = schluessel3Fuer("2026-11-12");
    expect([r.taeglich.stand, r.monatlich.stand, r.format]).toEqual(["neu", "neu", "JOSAN-SICHERUNG-3"]);
    expect([...f.o.keys()].filter((x) => x.endsWith(".manifest.json")).sort()).toEqual([k.monatlich.manifest, k.taeglich.manifest].sort());
    // une seule transaction : le plan et TOUTES les tranches dedans
    expect(transaktionen.length - vorTx).toBe(1);
    const tx = transaktionen.at(-1).abfragen;
    expect(tx[0]).toMatch(/sicherung_export_plan/);
    expect(tx.slice(1).every((s) => /sicherung_export_scheibe/.test(s))).toBe(true);
    // le manifeste en clair ne porte aucune donnée ; la clé AES est enveloppée (privée nécessaire)
    const mText = new TextDecoder().decode(f.o.get(k.taeglich.manifest).b);
    expect(mText).not.toMatch(/t18-banc-gross|xxxxxxxx|"md5"|"anzahl"/);
    const m = JSON.parse(mText);
    await expect(umschlagOeffnen(m.umschlag, paar.oeffentlich)).rejects.toThrow(/privater Schlüssel erwartet/);
    // le propriétaire relit tout : égal à sicherung_export_buendel, ligne pour ligne
    const b = await paketVon(f, k.taeglich.manifest);
    await gleichWieBuendel(b);
    expect(b.tabellen.app_state.zeilen.some((z) => z.key === "t18-banc-gross")).toBe(true);
    // la mensuelle : mêmes segments, autre objet de données, même paquet
    const mm = JSON.parse(new TextDecoder().decode(f.o.get(k.monatlich.manifest).b));
    expect(mm.daten).not.toBe(m.daten);
    expect(mm.segmente).toEqual(m.segmente);
    await gleichWieBuendel(await paketVon(f, k.monatlich.manifest));
    // preuve : la somme du manifeste relu
    expect(r.bestaetigt).toBe(1);
    const s = await q1("select r2_pruefsumme from public.sicherungen where source_key = 'taeglich|2026-11-12'");
    expect(s.r2_pruefsumme).toBe(r.r2Pruefsumme);
    const { sha256Hex } = await import("../../../scripts/sicherung/hybrid.mjs");
    expect(r.r2Pruefsumme).toBe(await sha256Hex(f.o.get(k.taeglich.manifest).b));
    expect(JSON.stringify(r)).not.toMatch(/"d":|zeilen":\[|umschlag/);              // ni clé, ni ligne, ni enveloppe au journal
  });

  it("② petites tranches, petites parties : beaucoup de segments, parties égales, même paquet ; restauration SQL contrôlée", async () => {
    const f = fach();
    const r = await nachtUm("2026-11-13T01:17:00Z", { fach: f, scheibe: 2000, teil: 4096 });
    const k = schluessel3Fuer("2026-11-13");
    const m = JSON.parse(new TextDecoder().decode(f.o.get(k.taeglich.manifest).b));
    expect(r.segmente).toBe(m.segmente.length);
    expect(r.segmente).toBeGreaterThan(r.tabellen);                               // des tables coupées en plusieurs tranches
    expect(r.teile).toBeGreaterThan(3);
    expect(m.segmente.filter((s) => s.tabelle === "event_log").length).toBeGreaterThan(1);
    // la grosse ligne (40 ko > tranche de 2 000 o) part SEULE dans son segment
    const aes = await umschlagOeffnen(m.umschlag, paar.privat);
    const daten = f.o.get(m.daten).b;
    let allein = 0;
    for (const s of m.segmente.filter((x) => x.tabelle === "app_state")) {
      const text = await segmentEntschluesseln(aes, { lauf: m.lauf, nr: s.nr, tabelle: s.tabelle }, daten.subarray(s.von, s.von + s.laenge));
      const z = text.split("\n");
      if (z.some((l) => l.includes("t18-banc-gross"))) { expect(z.length).toBe(1); allein++; }
      else expect(new TextEncoder().encode(text).length).toBeLessThanOrEqual(2000);
    }
    expect(allein).toBe(1);
    const b = await paketVon(f, k.taeglich.manifest);
    await gleichWieBuendel(b);
    // la restauration v1 (une transaction, empreintes recontrôlées) se génère depuis le paquet v3
    const sql = wiederherstellungsSql(b);
    expect(sql).toMatch(/^begin;$/m);
    expect(sql).toMatch(/Abdrücke weichen ab/);
  });

  it("③ rejouée : rien réexporté ni réenvoyé, preuve inchangée ; le lendemain la mensuelle reste", async () => {
    const f = fach();
    const r1 = await nachtUm("2026-11-14T01:17:00Z", { fach: f });
    const vorher = new Map([...f.o].map(([k, v]) => [k, v.b]));
    const vorTx = transaktionen.length;
    f.methoden.length = 0;
    const r2 = await nachtUm("2026-11-14T01:18:00Z", { fach: f });
    expect([r2.taeglich.stand, r2.monatlich.stand, r2.bestaetigt]).toEqual(["schon_da", "schon_da", 0]);
    expect(transaktionen.length).toBe(vorTx);                                     // aucun export
    expect(f.methoden).not.toContain("createMultipartUpload");
    expect(f.methoden).not.toContain("put");
    expect(r2.r2Pruefsumme).toBe(r1.r2Pruefsumme);
    for (const [k, b] of vorher) expect(f.o.get(k).b, k).toEqual(b);
    const r3 = await nachtUm("2026-11-15T01:17:00Z", { fach: f });
    expect([r3.taeglich.stand, r3.monatlich.stand]).toEqual(["neu", "schon_da"]);
    expect(f.methoden.filter((x) => !["head", "put", "get", "createMultipartUpload", "uploadPart", "complete"].includes(x))).toEqual([]);   // aucun effacement
  });

  it("④ données altérées sur R2 → erreur, AUCUNE preuve ; un segment déplacé ne se déchiffre pas", async () => {
    const f = fach(); f.kaputtMachen(100);
    await expect(nachtUm("2026-11-16T01:17:00Z", { fach: f })).rejects.toThrow(/stimmt nicht/);
    expect((await q1("select r2_geprueft_am is null leer from public.sicherungen where source_key = 'taeglich|2026-11-16'")).leer).toBe(true);
    expect([...f.o.keys()].some((x) => x.endsWith(".manifest.json"))).toBe(false);   // pas de manifeste sans relecture juste
    // AAD : le segment 1 présenté comme le segment 2 → refus
    const g = fach();
    await nachtUm("2026-11-17T01:17:00Z", { fach: g });   // 24.12 : plusieurs segments suffisent (un par table) ; les petites tranches sont l'affaire de ②
    const m = JSON.parse(new TextDecoder().decode(g.o.get(schluessel3Fuer("2026-11-17").taeglich.manifest).b));
    const aes = await umschlagOeffnen(m.umschlag, paar.privat);
    const s1 = m.segmente[1], daten = g.o.get(m.daten).b.subarray(s1.von, s1.von + s1.laenge);
    await expect(segmentEntschluesseln(aes, { lauf: m.lauf, nr: 2, tabelle: s1.tabelle }, daten)).rejects.toThrow();
    await expect(segmentEntschluesseln(aes, { lauf: m.lauf, nr: 0, tabelle: PLAN }, daten)).rejects.toThrow();
    expect((await segmentEntschluesseln(aes, { lauf: m.lauf, nr: 1, tabelle: s1.tabelle }, daten)).length).toBeGreaterThan(0);
  });

  it("⑤ ligne > GRENZE ou plan périmé → rien d'envoyé ; panne au milieu → multipart annulé, pas de preuve ; la nuit suivante repart", async () => {
    expect(GRENZE).toBe(16 * 1024 * 1024);                                        // avis chef-serveur-2 14:48Z
    const f = fach();
    await expect(nachtUm("2026-11-18T01:17:00Z", { fach: f, grenze: 30000 })).rejects.toThrow(/Zeile > Grenze 30000 in app_state — nichts gesendet/);
    expect(f.methoden.filter((x) => x !== "head")).toEqual([]);
    const g = fach();
    await expect(nachtUm("2026-11-18T01:17:00Z", { fach: g, uhr: () => Date.now() + 3600_000 })).rejects.toThrow(/Export nicht frisch .* Hyperdrive-Cache\? nichts gesendet/);
    expect(g.methoden.filter((x) => x !== "head")).toEqual([]);
    const h = fach(); h.panneBeiTeil(3);
    await expect(nachtUm("2026-11-18T01:17:00Z", { fach: h, scheibe: 2000, teil: 4096 })).rejects.toThrow(/Teil-Panne/);
    expect(h.methoden).toContain("abort");
    expect(h.methoden).not.toContain("complete");
    expect(h.laufend.size).toBe(0);
    expect(h.o.size).toBe(0);
    expect((await q1("select r2_geprueft_am is null leer from public.sicherungen where source_key = 'taeglich|2026-11-18'")).leer).toBe(true);
    h.panneBeiTeil(null);
    const r = await nachtUm("2026-11-18T01:19:00Z", { fach: h, teil: 4096 });
    expect([r.taeglich.stand, r.bestaetigt]).toEqual(["neu", 1]);
  });

  it("⑥ la tranche : bornée en SQL, refuse les tables hors export ; le plan égale les empreintes de 432690", async () => {
    // 24.12.2026 (Z0) : depuis 20261224005900 une table partagée se lit morceau par morceau (« stuecke » du plan), comme le fait le Worker ;
    //  par son nom entier elle est refusée, pour qu'aucune ligne ne soit lue deux fois.
    const stuecke = (await q1("select public.sicherung_export_plan() p")).p.tabellen.find((x) => x.tabelle === "event_log").stuecke;
    expect(stuecke.length).toBeGreaterThan(1);
    await expect(alsRobot("select * from public.sicherung_export_scheibe('event_log', '(0,0)'::tid, 3000)")).rejects.toThrow(/mehrere Stücke/);
    let s = null;
    for (const st of stuecke) { [s] = await alsRobot("select n, bytes, fertig from public.sicherung_export_scheibe($1, '(0,0)'::tid, 3000)", [st]); if (s.n > 0 && !s.fertig) break; }
    expect(s.n).toBeGreaterThan(0);
    expect(Number(s.bytes)).toBeLessThanOrEqual(3000);
    expect(s.fertig).toBe(false);
    for (const t of ["sicherungen", "sicherung_tabellen", "gibt_es_nicht"]) {
      await expect(alsRobot("select * from public.sicherung_export_scheibe($1, '(0,0)'::tid, 1000)", [t])).rejects.toThrow(/nicht im Export/);
    }
    await expect(alsRobot("select * from public.sicherung_export_scheibe('event_log', '(0,0)'::tid, 0)")).rejects.toThrow(/ungültig/);
    const plan = (await q1("select public.sicherung_export_plan() p")).p;
    for (const t of plan.tabellen.filter((x) => x.anzahl > 0).slice(0, 12)) {
      const f = (await q1("select public.sicherung_tabelle_fingerabdruck($1) f", [t.tabelle])).f;
      expect([t.anzahl, t.md5], t.tabelle).toEqual([f.anzahl, f.md5]);
    }
    expect(plan.tabellen.find((x) => x.tabelle === "app_state").groesste).toBeGreaterThan(40000);
  });

  it("⑦ le robot ne peut rien de plus que PUBLIC + ses cinq fonctions, aucune table", async () => {
    const mehr = (await db.query(`select p.oid::regprocedure::text f from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and has_function_privilege('sicherung_robot', p.oid, 'execute')
        and not coalesce((select bool_or(a.grantee = 0) from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.privilege_type = 'EXECUTE'), false)
      order by 1`)).rows.map((x) => x.f);
    expect(mehr).toEqual(["sicherung_export_buendel()", "sicherung_export_plan()", "sicherung_export_scheibe(text,tid,integer)", "sicherung_nacht_abschluss(date,text)", "sicherung_taeglich(date)"]);
    const tabellen = (await db.query(`select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind in ('r','p','v','m') and has_table_privilege('sicherung_robot', c.oid, 'select')`)).rows;
    expect(tabellen).toEqual([]);
    for (const rolle of ["anon", "authenticated"]) {
      for (const fn of ["public.sicherung_export_plan()", "public.sicherung_export_scheibe(text,tid,integer)"]) {
        expect((await q1("select has_function_privilege($1, $2, 'execute') d", [rolle, fn])).d, `${rolle} ${fn}`).toBe(false);
      }
    }
  });

  it("⑧ les fichiers : v3 dans une transaction RR READ ONLY, pas de secret, pas de route, aucun effacement ; TEIL ≥ 5 Mio", () => {
    const index = fs.readFileSync("workers/sicherung/src/index.js", "utf8");
    const code = index + fs.readFileSync("workers/sicherung/src/tabellen.js", "utf8") + fs.readFileSync("scripts/sicherung/segmente.mjs", "utf8");
    expect(index).toMatch(/import \{ nachtTabellen \} from "\.\/tabellen\.js";/);
    expect(index).toMatch(/sql\.begin\("isolation level repeatable read read only"/);
    expect(code).not.toMatch(/\bfetch\s*\(|async fetch\b/);
    expect(code).not.toMatch(/\.delete\(|DELETE|truncate/i);
    expect(code).not.toMatch(/exportKey\(/);                                       // la clé AES de la nuit ne s'exporte pas
    expect(TEIL).toBeGreaterThanOrEqual(5 * 1024 * 1024);
    expect(SCHEIBE).toBeLessThan(TEIL);
    const mig = fs.readdirSync(DIR).find((x) => /_t18_sicherung_export_scheiben\.sql$/.test(x));
    const sql = fs.readFileSync(path.join(DIR, mig), "utf8").split("\n").filter((l) => !l.trim().startsWith("--"))
      .filter((l) => !/^alter role sicherung_robot set (statement_timeout|idle_in_transaction_session_timeout) = '\d+min';$/.test(l)).join("\n");   // seuls les délais du robot (⑩), DÉCLARÉ
    expect(sql).not.toMatch(/\b(insert|update|delete|truncate|drop|alter)\b/i);    // lecture seule
    expect(sql).not.toMatch(/\brevoke\b[^;]*\bsicherung_robot\b/i);                 // aucun droit retiré au robot
  });

  it("⑨ mémoire : aucun JSON.parse d'une tranche de données (seulement plan et manifestes), umlauts compris", async () => {
    await db.query("insert into public.app_state (key, value) values ('t18-banc-umlaut', $1)", [JSON.stringify({ x: "äöüß".repeat(10000) })]);
    const echt = JSON.parse, gesehen = [];
    JSON.parse = function (text, ...rest) { gesehen.push(String(text)); return echt.call(this, text, ...rest); };
    let r;
    try { r = await nachtUm("2026-11-20T01:17:00Z", { fach: fach() }); } finally { JSON.parse = echt; }
    expect(r.bestaetigt).toBe(1);
    expect(gesehen.length).toBeGreaterThan(0);
    expect(gesehen.filter((t) => /t18-banc-gross|t18-banc-umlaut|äöüß/.test(t))).toEqual([]);
    expect(gesehen.filter((t) => !/^\{"format": ?"(josan-sicherung-plan|JOSAN-SICHERUNG-3)"/.test(t)).map((t) => t.slice(0, 80))).toEqual([]);   // le plan et les manifestes, rien d'autre
  });

  it("⑩ alarme > 10 Mo au manifeste et au journal (nuit prouvée quand même) ; délais du robot 5 min / 20 min", async () => {
    expect(WARNUNG).toBe(10 * 1024 * 1024);
    expect(WARNUNG).toBeLessThan(GRENZE);
    const f = fach();
    const r = await nachtUm("2026-11-21T01:17:00Z", { fach: f, warnung: 30000 });
    expect(r.bestaetigt).toBe(1);
    expect(r.warnungen.map((w) => w.tabelle)).toEqual(["app_state"]);
    expect(r.warnungen[0].groesste).toBeGreaterThan(40000);
    const m = JSON.parse(new TextDecoder().decode(f.o.get(schluessel3Fuer("2026-11-21").taeglich.manifest).b));
    expect(m.warnungen).toEqual(r.warnungen);
    const ruhig = await nachtUm("2026-11-22T01:17:00Z", { fach: fach() });            // défaut 10 Mo : rien
    expect(ruhig.warnungen).toEqual([]);
    expect(fs.readFileSync("workers/sicherung/src/index.js", "utf8")).toMatch(/console\.warn\(JSON\.stringify\(\{ T18_ALARM: "Zeile > 10 Mo \(Grenze 16 Mo\)", warnungen: r\.warnungen \}\)\)/);
    const conf = (await q1(`select s.setconfig from pg_db_role_setting s join pg_roles r on r.oid = s.setrole
      where r.rolname = 'sicherung_robot' and s.setdatabase = 0`)).setconfig;
    expect(conf).toContain("statement_timeout=5min");
    expect(conf).toContain("idle_in_transaction_session_timeout=20min");
    expect(conf.filter((c) => c.startsWith("statement_timeout="))).toEqual(["statement_timeout=5min"]);
  });

  it("⑪ le PLAN mesure sa durée (plan_ms au manifeste) ; > 3 min → alarme T18_PLAN_LANG, nuit prouvée quand même", async () => {
    expect(PLAN_LANG).toBe(3 * 60 * 1000);
    const f = fach();
    const r = await nachtUm("2026-11-23T01:17:00Z", { fach: f });
    const m = JSON.parse(new TextDecoder().decode(f.o.get(schluessel3Fuer("2026-11-23").taeglich.manifest).b));
    expect(Number.isInteger(m.plan_ms) && m.plan_ms >= 0).toBe(true);
    expect([r.planMs, r.warnungen]).toEqual([m.plan_ms, []]);
    // une horloge qui saute de 4 min pendant le plan (toujours frais : 4 min < 15 min)
    let n = 0;
    const uhr = () => Date.now() + (n++ === 0 ? 0 : 4 * 60 * 1000);
    const g = fach();
    const lang = await nachtUm("2026-11-24T01:17:00Z", { fach: g, uhr });
    expect(lang.bestaetigt).toBe(1);
    expect(lang.planMs).toBeGreaterThanOrEqual(4 * 60 * 1000);
    expect(lang.warnungen).toEqual([{ art: "T18_PLAN_LANG", plan_ms: lang.planMs }]);
    const ml = JSON.parse(new TextDecoder().decode(g.o.get(schluessel3Fuer("2026-11-24").taeglich.manifest).b));
    expect([ml.plan_ms, ml.warnungen]).toEqual([lang.planMs, lang.warnungen]);
    expect(fs.readFileSync("workers/sicherung/src/index.js", "utf8")).toMatch(/console\.warn\(JSON\.stringify\(\{ T18_PLAN_LANG: r\.planMs \}\)\)/);
  });

  it("⑫ table > 256 Mo → T18_TABELLE_GROSS ; transaction > 10 min → T18_TX_LANG (tx_ms au manifeste) ; nuit prouvée", async () => {
    expect([TABELLE_GROSS, TX_LANG]).toEqual([256 * 1024 * 1024, 10 * 60 * 1000]);
    const ruhig = await nachtUm("2026-11-25T01:17:00Z", { fach: fach() });
    expect(Number.isInteger(ruhig.txMs) && ruhig.txMs >= 0).toBe(true);
    expect(ruhig.warnungen).toEqual([]);
    // l'horloge : juste pour le plan et la fraîcheur (3 lectures), puis +11 min (l'envoi R2 traîne)
    let n = 0;
    const uhr = () => Date.now() + (n++ < 3 ? 0 : 11 * 60 * 1000);
    const f = fach();
    const r = await nachtUm("2026-11-26T01:17:00Z", { fach: f, uhr, tabelleGross: 500000 });
    expect(r.bestaetigt).toBe(1);
    expect(r.txMs).toBeGreaterThanOrEqual(11 * 60 * 1000);
    const arten = r.warnungen.map((w) => w.art + ":" + (w.tabelle || "")).sort();
    // N5 13.12.2026 : la liste figée ["event_log"] était devenue fausse — zwilling_katalog (semé le 13.12 par
    //   20261213030000, 0,89 Mo) dépasse aussi le seuil de banc de 500 000 octets, et le Worker l'avertit À JUSTE
    //   TITRE. Même exigence, sans liste figée : event_log averti, CHAQUE avertie au-dessus du seuil, T18_TX_LANG là.
    expect(arten, JSON.stringify(r.warnungen)).toContain("T18_TABELLE_GROSS:event_log");
    expect(arten).toContain("T18_TX_LANG:");
    for (const w of r.warnungen.filter((x) => x.art === "T18_TABELLE_GROSS")) expect(w.bytes, w.tabelle).toBeGreaterThan(500000);
    expect(arten.filter((a) => !a.startsWith("T18_TABELLE_GROSS:"))).toEqual(["T18_TX_LANG:"]);
    const m = JSON.parse(new TextDecoder().decode(f.o.get(schluessel3Fuer("2026-11-26").taeglich.manifest).b));
    expect([m.tx_ms, m.warnungen]).toEqual([r.txMs, r.warnungen]);
    expect(fs.readFileSync("workers/sicherung/src/index.js", "utf8")).toMatch(/x\.art === "T18_TABELLE_GROSS" \|\| x\.art === "T18_TX_LANG"/);
  });

  it("⑬ un timeout SQL (statement_timeout) au PLAN ou au milieu des TRANCHES → échec propre : abort, aucun manifeste, aucune preuve", async () => {
    const timeout = (wann) => async (fn) => transaktion((q) => fn(async (sql, p) => {
      if (wann(sql)) { const e = new Error("canceling statement due to statement timeout"); e.code = "57014"; throw e; }
      return q(sql, p);
    }));
    // au plan : rien n'est commencé sur R2
    const f = fach();
    await expect(nachtTabellen({ abfrage: alsRobot, transaktion: timeout((s) => /sicherung_export_plan/.test(s)), fach: f, oeffentlichJwk: paar.oeffentlich, jetzt: new Date("2026-11-27T01:17:00Z") }))
      .rejects.toThrow(/statement timeout/);
    expect(f.methoden.filter((x) => x !== "head")).toEqual([]);
    // à la 5e tranche : le multipart est ANNULÉ, aucun objet, aucun manifeste
    let n = 0;
    const g = fach();
    await expect(nachtTabellen({ abfrage: alsRobot, transaktion: timeout((s) => /sicherung_export_scheibe/.test(s) && ++n === 5), fach: g, oeffentlichJwk: paar.oeffentlich, jetzt: new Date("2026-11-27T01:17:00Z"), scheibe: 2000, teil: 4096 }))
      .rejects.toThrow(/statement timeout/);
    expect(g.methoden).toContain("abort");
    expect(g.methoden).not.toContain("complete");
    expect([g.o.size, g.laufend.size]).toEqual([0, 0]);
    expect((await q1("select r2_geprueft_am is null leer from public.sicherungen where source_key = 'taeglich|2026-11-27'")).leer).toBe(true);
  });
});

