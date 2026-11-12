// ============================================================
//  12.11.2026 · SMART CH12 — 20261112420400 : les ordres permanents sur le COMPTE, préparés
//  par le serveur à l'heure dite, sous un vrai Postgres (PGlite), monde team-t2k (comptes
//  INVENTÉS), avec le vrai client (`src/modules/assistent/dauerauftragServer.js`).
//  Fin du plan : un ordre permanent de banc produit une préparation « wartet auf Ja » à
//  l'heure dite, et AUCUNE écriture sans oui. (Le bilan « verweigert » : banc livré avec
//  m2/zero-smart-bilanz-lesen-1111, src/__tests__/…/smart-bilanz-lesen-recht-pglite.test.js.)
//  ① AUS (défaut) : les portes du compte refusent 42501 ; la préparation rend 0, n'écrit rien ;
//  ② EIN : vendredi 15 h (Berlin) → UNE préparation « wartet_auf_ja », rejouable sans doublon ;
//  ③ aucune autre table n'est écrite par la préparation ni par le oui ;
//  ④ jamais pour un autre compte, ni anon, ni un compte inactif ; la préparation est service_role ;
//  ⑤ la migration est additive, rejouable, ses tables illisibles en direct.
//  Rouge sans 420400 (M_ROT=1).
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { dauerauftragServer, wartendeVorbereitungen, dauerauftragServerAn, SMART_DAUERAUFTRAG_SERVER } from "../../modules/assistent/dauerauftragServer.js";
import { dauerauftragNeu } from "../../lib/assistent/dauerauftraege.js";

export const MIG = "20261112420400_smart_dauerauftrag_server.sql";
const ROT = process.env.M_ROT === "1";
let db;

const schalter = (wert) => db.query(
  "insert into public.app_config (key, value) values ('read_from', jsonb_build_object('smart.dauerauftrag_server', $1::text)) "
  + "on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object('smart.dauerauftrag_server', $1::text)", [wert]);
const client = (wer) => dauerauftragServer({
  rpc: (name, args) => als(db, wer, () => db.query(`select public.${name}(${Object.keys(args).map((k, i) => `${k} => $${i + 1}`).join(", ")}) r`,
    Object.values(args).map((v) => (v !== null && typeof v === "object" ? JSON.stringify(v) : v))))
    .then((x) => x.rows[0].r, (e) => { const f = new Error(e.message); f.code = e.code; throw f; }),
});
const code = (p) => p.then(() => "ok", (e) => e.code);
/** Le serveur à une heure donnée (le Takt pg_cron, rôle de service = superutilisateur du banc). */
const takt = async (iso) => (await db.query("select public.smart_dauerauftraege_vorbereiten($1::timestamptz) n", [iso])).rows[0].n;
/** L'empreinte de TOUTES les tables publiques sauf les deux de CH12 : nombre de lignes et contenu. */
async function abdruck() {
  const t = (await db.query("select tablename from pg_tables where schemaname = 'public' and tablename not in ('smart_dauerauftraege','smart_vorbereitungen') order by 1")).rows;
  const aus = {};
  for (const { tablename } of t) {
    aus[tablename] = (await db.query(`select count(*)::int n, coalesce(md5(string_agg(x::text, '|' order by x::text)), '') h from public."${tablename}" x`)).rows[0];
  }
  return aus;
}

// Vendredi = 4 (0 = lundi), 15:00 Berlin. Le 13.11.2026 est un vendredi ; CET = UTC+1.
const FREITAG_15 = { wochentag: 4, uhrzeit: "15:00" };

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: ROT ? [MIG] : [] });
  // L'ordre est posé le jeudi 12.11 (avant l'échéance) : la colonne erstellt_am prend now() ;
  // le banc la fixe pour être indépendant du jour où il tourne.
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① AUS par défaut", () => {
  it("l'interrupteur client est AUS sans clé", () => {
    expect(SMART_DAUERAUFTRAG_SERVER).toBe("smart.dauerauftrag_server");
    expect(dauerauftragServerAn({})).toBe(false);
    expect(dauerauftragServerAn({ [SMART_DAUERAUFTRAG_SERVER]: "ein" })).toBe(true);
  });
  it("les portes du compte refusent 42501 ; la préparation rend 0 et n'écrit rien", async () => {
    const tom = client("tom");
    expect(await code(tom.lesen())).toBe("42501");
    expect(await code(tom.setzen(dauerauftragNeu({ satz: "LN der Woche vorbereiten", rhythmus: FREITAG_15, jetzt: "2026-11-12T08:00:00.000Z" })))).toBe("42501");
    expect(await code(tom.vorbereitungen())).toBe("42501");
    expect(await takt("2026-11-13T14:05:00Z")).toBe(0);
    expect((await db.query("select count(*)::int n from public.smart_dauerauftraege")).rows[0].n).toBe(0);
    expect((await db.query("select count(*)::int n from public.smart_vorbereitungen")).rows[0].n).toBe(0);
  });
});

describe("② ③ EIN : à l'heure dite, une préparation qui attend le oui — et rien d'autre", () => {
  let auftrag;
  it("l'ordre de Tom se pose sur son compte", async () => {
    await schalter("ein");
    const tom = client("tom");
    auftrag = dauerauftragNeu({ satz: "LN der Woche vorbereiten", rhythmus: FREITAG_15, jetzt: "2026-11-12T08:00:00.000Z" });
    expect((await tom.setzen(auftrag)).stand).toBe("aktiv");
    await db.query("update public.smart_dauerauftraege set erstellt_am = '2026-11-12T08:00:00Z'");
    const l = await tom.lesen();
    expect(l.map((x) => x.satz)).toEqual(["LN der Woche vorbereiten"]);
  });
  it("avant l'heure (vendredi 14:59 Berlin) : rien", async () => {
    expect(await takt("2026-11-13T13:59:00Z")).toBe(0);
    expect(await client("tom").vorbereitungen()).toEqual([]);
  });
  it("à l'heure (vendredi 15:05 Berlin) : UNE préparation « wartet_auf_ja », et aucune autre table touchée", async () => {
    const vorher = await abdruck();
    expect(await takt("2026-11-13T14:05:00Z")).toBe(1);
    expect(await abdruck()).toEqual(vorher);
    const v = await client("tom").vorbereitungen();
    expect(v).toHaveLength(1);
    expect(v[0].stand).toBe("wartet_auf_ja");
    expect(v[0].satz).toBe("LN der Woche vorbereiten");
    expect(new Date(v[0].faelligAm).toISOString()).toBe("2026-11-13T14:00:00.000Z");
    expect(wartendeVorbereitungen(v)).toHaveLength(1);
  });
  it("rejouer le Takt ne double rien ; la semaine suivante en pose une seconde", async () => {
    expect(await takt("2026-11-13T14:20:00Z")).toBe(0);
    expect(await takt("2026-11-16T09:00:00Z")).toBe(0);
    expect(await takt("2026-11-20T14:01:00Z")).toBe(1);
    expect(await client("tom").vorbereitungen()).toHaveLength(2);
  });
  it("le oui ne change que la préparation, une seule fois", async () => {
    const tom = client("tom");
    const [v] = await tom.vorbereitungen();
    const vorher = await abdruck();
    expect((await tom.antworten(v, true)).stand).toBe("ja");
    expect(await abdruck()).toEqual(vorher);
    expect(await code(tom.antworten(v, false))).toBe("P0002");
    expect(wartendeVorbereitungen(await tom.vorbereitungen())).toHaveLength(1);
  });
  it("un ordre en pause ne se prépare pas", async () => {
    const tom = client("tom");
    await tom.setzen({ ...auftrag, stand: "pausiert" });
    expect(await takt("2026-11-27T14:30:00Z")).toBe(0);
  });
  it("un rythme quotidien suit l'heure de Berlin à travers le passage à l'heure d'hiver", async () => {
    const tom = client("tom");
    await tom.setzen(dauerauftragNeu({ satz: "Tagesbericht vorbereiten", rhythmus: { taeglich: true, uhrzeit: "07:30" }, jetzt: "2026-11-12T08:00:00.000Z" }));
    await db.query("update public.smart_dauerauftraege set erstellt_am = '2026-11-12T00:00:00Z' where satz = 'Tagesbericht vorbereiten'");
    expect(await takt("2026-11-13T06:31:00Z")).toBe(1);   // 07:31 CET
    const r = (await db.query("select public.smart_dauer_letzter_termin('{\"taeglich\":true,\"uhrzeit\":\"07:30\"}'::jsonb, '2026-07-01T06:00:00Z') t")).rows[0].t;
    expect(new Date(r).toISOString()).toBe("2026-07-01T05:30:00.000Z");   // 07:30 CEST
  });
});

describe("④ chacun son compte ; la préparation n'est pas un geste du client", () => {
  it("Eva ne voit ni les ordres ni les préparations de Tom", async () => {
    const eva = client("eva");
    expect(await eva.lesen()).toEqual([]);
    expect(await eva.vorbereitungen()).toEqual([]);
    const [v] = await client("tom").vorbereitungen();
    expect(await code(eva.antworten(v, true))).toBe("P0002");
  });
  it("anon et compte inactif : 42501 ; un compte connecté ne peut pas lancer la préparation", async () => {
    expect(await code(client(null).lesen())).toBe("42501");
    expect(await code(client("alt").lesen())).toBe("42501");
    expect(await code(als(db, "tom", () => db.query("select public.smart_dauerauftraege_vorbereiten(now())")))).toBe("42501");
  });
  it("un rythme illisible est refusé sans écrire", async () => {
    expect((await client("tom").setzen({ id: "x", satz: "y", rhythmus: { wochentag: 9, uhrzeit: "15:00" } })).refus).toBe("ungueltig");
    expect(await code(als(db, "tom", () => db.query("select public.smart_dauerauftrag_setzen('x','y','{\"wochentag\":9,\"uhrzeit\":\"15:00\"}'::jsonb,'aktiv')")))).toBe("22023");
  });
});

describe("⑤ la migration", () => {
  it("tables illisibles en direct (RLS sans aucune policy) ; aucun droit de table donné ; rejouable", async () => {
    // Le seed du monde de banc redonne les droits de table à authenticated : la garde qui tient est la RLS.
    expect((await db.query("select count(*)::int n from public.smart_dauerauftraege where profil = $1", [KONTEN.tom.sub])).rows[0].n).toBeGreaterThan(0);
    expect((await als(db, "tom", () => db.query("select count(*)::int n from public.smart_dauerauftraege"))).rows[0].n).toBe(0);
    expect((await als(db, "tom", () => db.query("select count(*)::int n from public.smart_vorbereitungen"))).rows[0].n).toBe(0);
    expect((await db.query("select count(*)::int n from pg_policies where tablename in ('smart_dauerauftraege','smart_vorbereitungen')")).rows[0].n).toBe(0);
    const sql = readFileSync(new URL("../../../supabase/migrations/" + MIG, import.meta.url), "utf8");
    expect(sql).not.toMatch(/\bdelete\s+from\b/i);
    expect(sql).not.toMatch(/\bdrop\s+(table|policy|function)\b/i);
    expect(sql).not.toMatch(/grant\s+(select|insert|update|delete|all)[^;]*on\s+table[^;]*to[^;]*\b(anon|authenticated)\b/i);
    await spielen(db, MIG);
    expect((await db.query("select count(*)::int n from public.smart_vorbereitungen")).rows[0].n).toBe(3);
  });
  it("comptes du banc inventés", () => {
    expect(KONTEN.tom.email.endsWith(".test")).toBe(true);
  });
});
