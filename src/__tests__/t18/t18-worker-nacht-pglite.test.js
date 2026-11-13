// ============================================================
//  T18 (C) · LE WORKER DE SAUVEGARDE — banc LOCAL (aucun réseau, aucun Cloudflare, aucun secret).
//  Décision du propriétaire (14:08Z) : Worker planifié séparé, liaison R2 native, rôle sicherung_robot,
//  chiffrement hybride (clé PUBLIQUE dans le Worker, clé privée hors ligne).
//  Monde : PGlite + toutes les migrations (432690 v3 et le rôle robot) ; R2 factice (head/put/get) ;
//  la nuit tourne SOUS le rôle sicherung_robot.
//   ① une nuit : quotidienne + mensuelle posées ; le Worker ne peut pas relire (clé publique seule) ; le
//     propriétaire, avec la clé privée, relit le paquet ENTIER (wiederherstellen.lesen) ; preuve R2 posée ;
//   ② la même nuit rejouée : rien d'écrasé, preuve inchangée ; le lendemain : la mensuelle reste ;
//   ③ R2 rend un objet altéré → erreur, AUCUNE preuve ;
//   ④ bout à bout : une photo prouvée, archivée par la rétention, est vidée une nuit suivante (UPDATE) ;
//   ⑤ export au-delà de la borne (24 Mo, mesurée EN SQL) → la nuit s'arrête, la base ne rend PAS le texte,
//     rien sur R2, aucune preuve ; un export PÉRIMÉ (cache Hyperdrive) → arrêt, aucune preuve ;
//   ⑥ une clé PRIVÉE donnée au Worker → refus avant tout geste ;
//   ⑦ le robot : aucune table, aucune autre fonction T18, aucun rôle ; rien de plus que PUBLIC + 3 fonctions ;
//   ⑧ les fichiers du Worker : pas de secret, pas de route HTTP, cron UTC 01:17, liaisons R2 (UE) et Hyperdrive,
//     aucun effacement ; l'outil de clés refuse un chemin dans le dépôt ;
//   ⑨ la relecture R2 hachée EN FLUX (crypto.DigestStream, comme dans le Worker) donne la même somme.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../../../scripts/lib/migrations-bootstrap.mjs";
import { nacht, berlinTag, GRENZE } from "../../../workers/sicherung/src/nacht.js";
import { schluesselpaarErzeugen, hybridEntschluesseln, istHybrid } from "../../../scripts/sicherung/hybrid.mjs";
import { lesen } from "../../../scripts/sicherung/wiederherstellen.mjs";
import { buendelPruefen } from "../../../scripts/sicherung/buendel.mjs";
import { zielPruefen } from "../../../scripts/sicherung/schluesselpaar.mjs";

const DIR = "supabase/migrations";
const ROBOT = fs.readdirSync(DIR).find((f) => /_t18_sicherung_robot\.sql$/.test(f));
let db, paar;
const q1 = async (sql, p) => (await db.query(sql, p)).rows[0];
const alsRobot = async (sql, params = []) => {
  await db.exec("set role sicherung_robot");
  try { return (await db.query(sql, params)).rows; } finally { await db.exec("reset role"); }
};

/** R2 factice : garde les objets et leurs métadonnées ; `kaputt` altère ce que `get` rend. */
function fach() {
  const o = new Map(), methoden = [];
  let kaputt = false;
  return {
    o, methoden, kaputtMachen: () => { kaputt = true; },
    head: async (k) => { methoden.push("head"); return o.has(k) ? { key: k, customMetadata: o.get(k).meta } : null; },
    put: async (k, b, opt) => { methoden.push("put"); o.set(k, { b: new Uint8Array(b), meta: { ...(opt && opt.customMetadata) } }); return { key: k }; },
    get: async (k) => {
      methoden.push("get");
      if (!o.has(k)) return null;
      const x = o.get(k), b = kaputt ? Uint8Array.from(x.b, (v, i) => (i === x.b.length - 1 ? v ^ 1 : v)) : x.b;
      return { customMetadata: x.meta, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) };
    },
  };
}

beforeAll(async () => {
  expect(ROBOT, "la migration du rôle robot existe").toBeTruthy();
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  for (const f of await migrationsReihenfolge(DIR)) await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(DIR, f), "utf8")));
  paar = await schluesselpaarErzeugen();
}, 600000);

describe("T18 (C) · la nuit du Worker", () => {
  it("① une nuit : posée, illisible pour le Worker, lisible ENTIÈRE par le propriétaire, prouvée", async () => {
    const f = fach();
    const jetzt = new Date("2026-11-12T01:17:00Z");
    expect(berlinTag(jetzt)).toBe("2026-11-12");
    expect(berlinTag(new Date("2026-07-01T01:17:00Z"))).toBe("2026-07-01");   // été : 03:17, même date
    const r = await nacht({ abfrage: alsRobot, fach: f, oeffentlichJwk: paar.oeffentlich, jetzt });
    expect([r.taeglich.stand, r.monatlich.stand]).toEqual(["neu", "neu"]);
    expect([...f.o.keys()].sort()).toEqual(["monatlich/josan-sicherung-2026-11.jsc", "taeglich/josan-sicherung-2026-11-12.jsc"]);
    const datei = f.o.get("taeglich/josan-sicherung-2026-11-12.jsc").b;
    expect(istHybrid(datei)).toBe(true);
    await expect(hybridEntschluesseln(datei, paar.oeffentlich)).rejects.toThrow(/privater Schlüssel erwartet/);   // le Worker ne relit pas
    const b = buendelPruefen(await lesen(datei, { privatJwk: paar.privat }));
    const soll = JSON.parse((await q1("select public.sicherung_export_buendel()::text t")).t);
    expect(Object.keys(b.tabellen).sort()).toEqual(Object.keys(soll.tabellen).sort());
    for (const t of Object.keys(soll.tabellen)) expect(b.tabellen[t].md5, t).toBe(soll.tabellen[t].md5);
    expect(r.bestaetigt).toBe(1);
    const s = await q1("select r2_pruefsumme, art::text art from public.sicherungen where source_key = 'taeglich|2026-11-12'");
    expect(s).toEqual({ r2_pruefsumme: r.r2Pruefsumme, art: "taeglich" });
    expect(JSON.stringify(r)).not.toMatch(/"d":|zeilen":\[/);                  // ni clé privée ni ligne de donnée au journal
  });

  it("② rejouée : rien d'écrasé, preuve inchangée ; le lendemain la mensuelle reste", async () => {
    const f = fach();
    const r1 = await nacht({ abfrage: alsRobot, fach: f, oeffentlichJwk: paar.oeffentlich, jetzt: new Date("2026-11-13T01:17:00Z") });
    const erste = f.o.get("taeglich/josan-sicherung-2026-11-13.jsc").b;
    const r2 = await nacht({ abfrage: alsRobot, fach: f, oeffentlichJwk: paar.oeffentlich, jetzt: new Date("2026-11-13T01:18:00Z") });
    expect([r2.taeglich.stand, r2.monatlich.stand, r2.bestaetigt]).toEqual(["schon_da", "schon_da", 0]);
    expect(f.o.get("taeglich/josan-sicherung-2026-11-13.jsc").b).toEqual(erste);
    expect(r2.r2Pruefsumme).toBe(r1.r2Pruefsumme);
    const r3 = await nacht({ abfrage: alsRobot, fach: f, oeffentlichJwk: paar.oeffentlich, jetzt: new Date("2026-11-14T01:17:00Z") });
    expect([r3.taeglich.stand, r3.monatlich.stand]).toEqual(["neu", "schon_da"]);
    expect(f.methoden.filter((m) => !["head", "put", "get"].includes(m))).toEqual([]);   // aucun effacement
  });

  it("③ R2 rend un objet altéré → erreur, AUCUNE preuve", async () => {
    const f = fach(); f.kaputtMachen();
    await expect(nacht({ abfrage: alsRobot, fach: f, oeffentlichJwk: paar.oeffentlich, jetzt: new Date("2026-11-15T01:17:00Z") })).rejects.toThrow(/stimmt nicht/);
    expect((await q1("select r2_geprueft_am is null leer from public.sicherungen where source_key = 'taeglich|2026-11-15'")).leer).toBe(true);
  });

  it("④ bout à bout : la photo prouvée d'une vieille nuit, archivée ensuite, sort de la base (UPDATE)", async () => {
    const f = fach();
    await nacht({ abfrage: alsRobot, fach: f, oeffentlichJwk: paar.oeffentlich, jetzt: new Date("2024-01-05T01:17:00Z") });
    const alt = await q1("select id, archiviert_am is null offen, r2_geprueft_am is not null bewiesen from public.sicherungen where source_key = 'taeglich|2024-01-05'");
    expect([alt.offen, alt.bewiesen]).toEqual([true, true]);
    const tab = await q1("select count(*)::int n from public.sicherung_tabellen where sicherung_id = $1", [alt.id]);
    const r = await nacht({ abfrage: alsRobot, fach: f, oeffentlichJwk: paar.oeffentlich, jetzt: new Date("2026-11-16T01:17:00Z") });
    expect(r.geleert).toBeGreaterThanOrEqual(1);
    const nach = await q1("select count(*)::int n, coalesce(sum(anzahl), 0)::int z from public.sicherung_tabellen where sicherung_id = $1", [alt.id]);
    expect(nach).toEqual({ n: tab.n, z: 0 });                                     // les lignes restent, vides
    expect((await q1("select geleert_am is not null g from public.sicherungen where id = $1", [alt.id])).g).toBe(true);
    // une photo du jour prouvée mais NON archivée reste pleine
    expect((await q1("select geleert_am is null g from public.sicherungen where source_key = 'taeglich|2026-11-16'")).g).toBe(true);
  });

  it("⑤ borne 24 Mo mesurée en SQL : au-delà, la base ne rend pas le texte ; export périmé → arrêt", async () => {
    expect(GRENZE).toBe(24 * 1024 * 1024);
    const f = fach(), gesehen = [];
    const spion = async (sql, p) => { const r = await alsRobot(sql, p); gesehen.push({ sql, r }); return r; };
    await expect(nacht({ abfrage: spion, fach: f, oeffentlichJwk: paar.oeffentlich, jetzt: new Date("2026-11-17T01:17:00Z"), grenze: 10 }))
      .rejects.toThrow(/> Grenze 10 — nach Tabellen teilen, nichts übertragen, nichts gesendet/);
    const ex = gesehen.find((g) => /sicherung_export_buendel/.test(g.sql));
    expect(ex.sql).toMatch(/with e as materialized \(select public\.sicherung_export_buendel\(\)::text t\) select octet_length\(t\)::bigint n, case when octet_length\(t\) <= \$1 then t end t from e/);
    expect(ex.r[0].t).toBeNull();                                               // rien de l'export n'a quitté la base
    expect(Number(ex.r[0].n)).toBeGreaterThan(10);
    expect(f.o.size).toBe(0);
    expect((await q1("select r2_geprueft_am is null leer from public.sicherungen where source_key = 'taeglich|2026-11-17'")).leer).toBe(true);
    // un export servi d'un cache (erstellt_am vieux d'une heure à l'horloge du Worker) → arrêt, aucune preuve
    const g = fach();
    await expect(nacht({ abfrage: alsRobot, fach: g, oeffentlichJwk: paar.oeffentlich, jetzt: new Date("2026-11-17T01:17:00Z"), uhr: () => Date.now() + 3600_000 }))
      .rejects.toThrow(/Export nicht frisch .* Hyperdrive-Cache\? nichts gesendet/);
    expect(g.o.size).toBe(0);
    expect((await q1("select r2_geprueft_am is null leer from public.sicherungen where source_key = 'taeglich|2026-11-17'")).leer).toBe(true);
  });

  it("⑥ une clé PRIVÉE dans le Worker → refus avant tout geste", async () => {
    const f = fach(); const vorher = (await q1("select count(*)::int n from public.sicherungen")).n;
    await expect(nacht({ abfrage: alsRobot, fach: f, oeffentlichJwk: paar.privat, jetzt: new Date("2026-11-18T01:17:00Z") })).rejects.toThrow(/PRIVATEN Schlüssel/);
    expect(f.methoden).toEqual([]);
    expect((await q1("select count(*)::int n from public.sicherungen")).n).toBe(vorher);
  });

  it("⑦ le robot ne peut rien de plus que PUBLIC + ses fonctions (3 de 432700, 2 de 432710)", async () => {
    const r = await q1("select rolsuper, rolbypassrls, rolcreaterole, rolcreatedb, rolinherit, rolcanlogin, rolconnlimit from pg_roles where rolname = 'sicherung_robot'");
    expect(r).toEqual({ rolsuper: false, rolbypassrls: false, rolcreaterole: false, rolcreatedb: false, rolinherit: false, rolcanlogin: true, rolconnlimit: 2 });
    expect((await q1("select count(*)::int n from pg_auth_members m join pg_roles r on r.oid = m.member where r.rolname = 'sicherung_robot'")).n).toBe(0);
    // aucune table de public, quel que soit le droit
    const tabellen = (await db.query(`select c.relname t from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind in ('r','p','v','m')
        and (has_table_privilege('sicherung_robot', c.oid, 'select') or has_table_privilege('sicherung_robot', c.oid, 'insert')
          or has_table_privilege('sicherung_robot', c.oid, 'update') or has_table_privilege('sicherung_robot', c.oid, 'delete'))`)).rows;
    expect(tabellen).toEqual([]);
    // fonctions : exactement PUBLIC + les trois
    const mehr = (await db.query(`select p.oid::regprocedure::text f from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and has_function_privilege('sicherung_robot', p.oid, 'execute')
        and not coalesce((select bool_or(a.grantee = 0) from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.privilege_type = 'EXECUTE'), false)
      order by 1`)).rows.map((x) => x.f);
    expect(mehr).toEqual(["sicherung_export_buendel()", "sicherung_export_plan()", "sicherung_export_scheibe(text,tid,integer)", "sicherung_nacht_abschluss(date,text)", "sicherung_taeglich(date)"]);   // + 432710 (v3 par table), DÉCLARÉ
    for (const f of ["sicherung_archiv_leeren(uuid,text)", "sicherung_r2_bestaetigen(date,text)", "sicherung_aufbewahrung_markieren(date)", "sicherung_tabellen_schreiben_intern(uuid)"]) {
      expect((await q1("select has_function_privilege('sicherung_robot', $1, 'execute') d", [`public.${f}`])).d, f).toBe(false);
    }
    await expect(alsRobot("select count(*) from public.sicherungen")).rejects.toThrow(/permission denied/);
    await expect(alsRobot("select public.sicherung_archiv_leeren(gen_random_uuid(), $1)", ["a".repeat(64)])).rejects.toThrow(/permission denied/);
    // anon / authenticated n'ont pas la nouvelle porte
    for (const rolle of ["anon", "authenticated"]) expect((await q1("select has_function_privilege($1, 'public.sicherung_nacht_abschluss(date,text)', 'execute') d", [rolle])).d).toBe(false);
  });

  it("⑧ les fichiers du Worker : pas de secret, pas de route, crons 00:17 + 01:17 UTC, R2 UE + Hyperdrive, aucun effacement", () => {
    const toml = fs.readFileSync("workers/sicherung/wrangler.toml", "utf8");
    const code = fs.readFileSync("workers/sicherung/src/index.js", "utf8") + fs.readFileSync("workers/sicherung/src/nacht.js", "utf8");
    const ohne = toml.split("\n").filter((l) => !l.trim().startsWith("#")).join("\n");
    expect(ohne).toMatch(/^crons = \["17 0 \* \* \*", "17 1 \* \* \*"\]$/m); // deux crons + garde uhr.js : OUI M1 07:27Z (bus 20261113T072712Z)
    expect(ohne).toMatch(/\[\[r2_buckets\]\]\nbinding = "SICHERUNG"\nbucket_name = "josan-sicherung"\njurisdiction = "eu"/);
    expect(toml).toMatch(/CACHE ARRÊTÉ \(création avec --caching-disabled\)/);
    expect(fs.readFileSync("docs/sicherung/WORKER-EINRICHTUNG.md", "utf8")).toMatch(/hyperdrive create josan-sicherung-db --caching-disabled/);
    expect(ohne).toMatch(/\[\[hyperdrive\]\]\nbinding = "DB"\nid = "HYPERDRIVE_ID_A_REMPLACER"/);
    expect(ohne).toMatch(/^workers_dev = false/m);
    expect(ohne).not.toMatch(/password|passwort|secret|token|postgres(ql)?:\/\/|"d"\s*:|BEGIN .*PRIVATE/i);
    expect(ohne).not.toMatch(/^\[vars\]/m);
    expect(code).not.toMatch(/\bfetch\s*\(|async fetch\b/);                       // aucune route HTTP
    expect(code).not.toMatch(/\.delete\(|DELETE|truncate/i);
    expect(code).toMatch(/async scheduled\(event, env, ctx\)/);
    expect(fs.readFileSync("wrangler.jsonc", "utf8")).not.toMatch(/sicherung|triggers/);   // l'app n'est pas touchée
    // l'outil de clés : jamais dans le dépôt, jamais par-dessus un fichier
    expect(() => zielPruefen("docs/privat.jwk")).toThrow(/nicht im Repo/);
    const tmp = path.join(os.tmpdir(), `t18-${process.pid}-schon.jwk`); fs.writeFileSync(tmp, "{}");
    try { expect(() => zielPruefen(tmp)).toThrow(/existiert schon/); } finally { fs.rmSync(tmp); }
  });

  it("⑨ relecture hachée EN FLUX (DigestStream du Worker) : même somme que le tampon", async () => {
    const subtle = globalThis.crypto.subtle;
    class DigestStream extends WritableStream {   // le DigestStream des Workers, imité pour Node
      constructor(alg) {
        const teile = [];
        let fertig; const digest = new Promise((r) => { fertig = r; });
        super({ write: (c) => { teile.push(c); }, close: async () => { fertig(await subtle.digest(alg, await new Blob(teile).arrayBuffer())); } });
        this.digest = digest;
      }
    }
    const f = fach();
    const vorher = Object.getOwnPropertyDescriptor(globalThis.crypto, "DigestStream");
    Object.defineProperty(globalThis.crypto, "DigestStream", { value: DigestStream, configurable: true });
    const holen = f.get;
    let strom = 0;
    f.get = async (k) => { const o = await holen(k); if (!o) return o; const b = new Uint8Array(await o.arrayBuffer()); strom++; return { ...o, body: new Blob([b]).stream(), arrayBuffer: async () => { throw new Error("tampon interdit : le flux doit servir"); } }; };
    try {
      const r = await nacht({ abfrage: alsRobot, fach: f, oeffentlichJwk: paar.oeffentlich, jetzt: new Date("2026-11-19T01:17:00Z") });
      expect(strom).toBe(1);
      const { sha256Hex } = await import("../../../scripts/sicherung/hybrid.mjs");
      expect(r.r2Pruefsumme).toBe(await sha256Hex(f.o.get("taeglich/josan-sicherung-2026-11-19.jsc").b));
      expect(r.bestaetigt).toBe(1);
    } finally {
      if (vorher) Object.defineProperty(globalThis.crypto, "DigestStream", vorher); else delete globalThis.crypto.DigestStream;
    }
  });
});
