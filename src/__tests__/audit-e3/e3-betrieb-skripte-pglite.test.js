// ============================================================
//  AUDIT 05.11.2026 · LOT E3 · 6a / 6b — les scripts d'opération STAGING
//  (docs/BUSINESS-AUDIT-20261104-E3/*.sql) joués sur une base PGlite qui
//  reproduit l'état mesuré du staging : trocken (ne change rien), ausfuehren
//  (fait ce qu'il dit, trace, sauvegarde, garde qui refuse un second passage
//  ou une base « prod »), rollback (rend l'état d'avant).
//  Aucun de ces scripts n'est joué ici contre le staging : la coordination le fait.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const DIR = path.join(process.cwd(), "docs", "BUSINESS-AUDIT-20261104-E3");
const skript = (f) => fs.readFileSync(path.join(DIR, f), "utf8");
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const trocken = async (f) => {
  await db.exec("begin transaction read only");
  try { return (await db.exec(skript(f))).at(-1).rows[0]; } finally { await db.exec("rollback"); }
};
const fehler = (p) => p.then(() => null, async (e) => { await db.exec("rollback").catch(() => {}); return String(e.message || e); });
const monat08 = () => eins(`select status::text, wiedergeoeffnet_grund is not null as motiv from public.monatsabschluesse where kanal = 'baustelle' and monat = '2026-08'`);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  // l'état mesuré du staging (05.11.2026) : la ligne L.8 SEMIS-213, hors KV
  await db.exec(`
    insert into public.monatsabschluesse (kanal, monat, status, erzwungen, notiz, geschlossen_am, geschlossen_von_name)
    values ('baustelle', '2026-08', 'geschlossen', true, 'SEMIS-213 — Semis de vérification, darf gelöscht werden (Monat erzwungen geschlossen).', '2026-09-03T09:12:00Z', 'Probe Lohn')
    on conflict (kanal, monat) do nothing;
    insert into public.monatsabschluss_verlauf (kanal, monat, aktion, akteur_name, erzwungen, ts)
    values ('baustelle', '2026-08', 'geschlossen', 'Probe Lohn', true, '2026-09-03T09:12:00Z');
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("6a · 2026-08 « geschlossen » hors KV", () => {
  it("trocken : lecture seule, dit ce qu'il changerait", async () => {
    const r = (await trocken("6a-staging-2026-08-trocken.sql")).jsonb_build_object;
    expect(r).toMatchObject({ wuerde_aendern: 1, kv_eintraege_2026_08: 0 });
    expect(r.geschlossene_monate).toContain("2026-08");
    expect((await monat08()).status).toBe("geschlossen");
  });
  it("ausfuehren : offen, motif, sauvegarde, deux traces ; un second passage est refusé", async () => {
    await db.exec(skript("6a-staging-2026-08-ausfuehren.sql"));
    expect(await monat08()).toEqual({ status: "offen", motiv: true });
    expect((await eins(`select count(*)::int n from public.audit_e3_monat_2026_08_sicherung`)).n).toBe(1);
    expect((await eins(`select count(*)::int n from public.monatsabschluss_verlauf where monat = '2026-08' and aktion = 'wiedergeoeffnet'`)).n).toBe(1);
    expect((await eins(`select count(*)::int n from public.event_log where aktion = 'lohn_monat_wieder_geoeffnet' and ref_text = '2026-08'`)).n).toBe(1);
    expect(await fehler(db.exec(skript("6a-staging-2026-08-ausfuehren.sql")))).toMatch(/E3-6a/);
    expect((await monat08()).status).toBe("offen");
  });
  it("rollback : l'état d'avant, tracé", async () => {
    await db.exec(skript("6a-staging-2026-08-rollback.sql"));
    expect(await monat08()).toEqual({ status: "geschlossen", motiv: false });
  });
  it("une base sans la ligne L.8 (la prod) : refus, rien n'est écrit", async () => {
    await db.exec(`update public.monatsabschluesse set notiz = 'echt' where monat = '2026-08'`);
    expect(await fehler(db.exec(skript("6a-staging-2026-08-ausfuehren.sql")))).toMatch(/E3-6a/);
    expect((await monat08()).status).toBe("geschlossen");
  });
});

describe("6b · miroir Stammdaten : allumer et réaligner", () => {
  const sd = { mitarbeiter: [{ id: "e3m1", name: "Probe Eins", tel: "0170 1", email: "eins@e3.test", start: "Weg 1, Ort" }] };
  beforeAll(async () => {
    await db.exec(`update public.app_config set value = value - 'stammdaten' where key = 'kv_spiegel'`);
    const alt = await eins(`select value from public.app_state where key = 'app:stammdaten'`);
    const wert = alt ? JSON.parse(alt.value) : {};
    wert.mitarbeiter = [...(Array.isArray(wert.mitarbeiter) ? wert.mitarbeiter : []), ...sd.mitarbeiter];
    await db.query(`insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 9900)
      on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify(wert)]);
    // la fiche du backfill du 29.10 : contacts vidés
    await db.query(`insert into public.mitarbeiter (source_key, name) values ('e3m1', 'Probe Eins')
      on conflict do nothing`);
    await db.query(`update public.mitarbeiter set tel = null, email = null, start_adresse = null where source_key = 'e3m1'`);
  });
  it("trocken : miroir éteint, parité abweichend > 0", async () => {
    const r = (await trocken("6b-staging-stammdaten-spiegel-trocken.sql")).jsonb_build_object;
    expect(r.spiegel_stammdaten_an).toBe(false);
    expect(r.paritaet.abweichend).toBeGreaterThan(0);
  });
  it("ausfuehren : miroir allumé, parité 0 (abweichend, fehlt), contacts du KV posés, trace ; second passage refusé", async () => {
    await db.exec(skript("6b-staging-stammdaten-spiegel-ausfuehren.sql"));
    const par = (await eins(`select public.kvs_stammdaten_paritaet() p`)).p;
    expect(par).toMatchObject({ abweichend: 0, fehlt: 0 });
    expect(await eins(`select tel, email, start_adresse from public.mitarbeiter where source_key = 'e3m1'`))
      .toEqual({ tel: "0170 1", email: "eins@e3.test", start_adresse: "Weg 1, Ort" });
    expect((await eins(`select count(*)::int n from public.event_log where aktion = 'kv_spiegel_angeglichen' and ref_text = 'kv_spiegel:stammdaten'`)).n).toBe(1);
    expect(await fehler(db.exec(skript("6b-staging-stammdaten-spiegel-ausfuehren.sql")))).toMatch(/E3-6b/);
  });
  it("rollback : miroir éteint, ligne d'avant", async () => {
    await db.exec(skript("6b-staging-stammdaten-spiegel-rollback.sql"));
    expect((await eins(`select public.kv_spiegel_an('stammdaten') a`)).a).toBe(false);
    expect(await eins(`select tel, email, start_adresse from public.mitarbeiter where source_key = 'e3m1'`))
      .toEqual({ tel: null, email: null, start_adresse: null });
  });
});
