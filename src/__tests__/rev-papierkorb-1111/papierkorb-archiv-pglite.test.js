// ============================================================
//  11.11.2026 · REVUE papierkorb — PK-7, décision n° 23 (migration
//  20261111302000) : « Endgültig löschen » ARCHIVE, plus aucune perte.
//  Rouge avant la migration : la ligne quittait le Papierkorb sans trace dans
//  papierkorb_verfallen ni dans event_log ; la porte neuve n'existait pas.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base } from "../w4/_r32.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const uid = (i) => `00000000-0000-4000-8000-0000000b70${String(i).padStart(2, "0")}`;
const ROLLEN = ["administrator", "geschaeftsfuehrung", "verwaltung", "teamleiter"];
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

async function versuch(rolle, sql, p) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)",
      [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
    await db.exec("set local role authenticated; savepoint s");
    try { return { code: null, zeilen: (await db.query(sql, p)).rows }; }
    catch (e) { return { code: e.code, message: String(e.message || e) }; }
  } finally { await db.exec("rollback"); }
}
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
async function korbZeile(id, { domaene = "dokumente", tage = 1 } = {}) {
  await q(`insert into public.papierkorb
             (domaene, schluessel, eintrag_id, daten, daten_text, entfernt_am, rolle, grund, quelle, bezeichnung)
           values ($1, 'state:dokumente', $2, $3::jsonb, $4, now() - ($5 || ' days')::interval,
                   'administrator', 'Bank PK-7', 'loeschgeste', 'Fiche ' || $2)`,
  [domaene, id, JSON.stringify({ id, vorlage: "lnw", felder: { a: { wert: "Grüße ✓ 5,5" } } }), JSON.stringify({ id }), String(tage)]);
  return (await q("select id from public.papierkorb where eintrag_id = $1", [id]))[0].id;
}

beforeAll(async () => {
  db = await r32Base();
  for (const [i, r] of ROLLEN.entries()) {
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.pk7@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3) on conflict (id) do nothing",
      [uid(i), `${r}.pk7@test`, ROLLE_ZU_DROLE[r]]);
  }
}, 180000);
afterAll(async () => { if (db) await db.close(); });

describe("① papierkorb_leeren (même porte, PWA en cache) archive avant de retirer", () => {
  it("la ligne ENTIÈRE est dans papierkorb_verfallen, art 'endgueltig', avec qui ; elle n'est plus au Papierkorb", async () => {
    const id = await korbZeile("pk7-a");
    const avant = (await q("select to_jsonb(p) z from public.papierkorb p where id = $1", [id]))[0].z;
    const r = await als("administrator", () => q("select public.papierkorb_leeren($1) ok", [id]));
    expect(r[0].ok).toBe(true);
    expect(await q("select 1 from public.papierkorb where id = $1", [id])).toHaveLength(0);
    const a = await q("select art, verfallen_von, zeile, bezeichnung, eintrag_id from public.papierkorb_verfallen where papierkorb_id = $1", [id]);
    expect(a).toHaveLength(1);
    expect(a[0]).toMatchObject({ art: "endgueltig", verfallen_von: SUB.administrator, bezeichnung: "Fiche pk7-a", eintrag_id: "pk7-a" });
    expect(a[0].zeile).toEqual(avant);   // rien de perdu, emoji et virgule compris
    expect(a[0].zeile.daten.felder.a.wert).toBe("Grüße ✓ 5,5");
  });
  it("une ligne déjà partie → false, rien d'écrit", async () => {
    const r = await als("administrator", () => q("select public.papierkorb_leeren('00000000-0000-4000-8000-00000000dead') ok"));
    expect(r[0].ok).toBe(false);
  });
  it("seul l'administrateur : les autres reçoivent 42501, la ligne reste, l'archive reste vide", async () => {
    const id = await korbZeile("pk7-b");
    for (const rolle of ROLLEN.filter((x) => x !== "administrator")) {
      const r = await versuch(rolle, "select public.papierkorb_leeren($1)", [id]);
      expect(r.code, rolle).toBe("42501");
      const n = await versuch(rolle, "select public.papierkorb_endgueltig_archivieren($1)", [id]);
      expect(n.code, rolle).toBe("42501");
    }
    expect(await q("select 1 from public.papierkorb where id = $1", [id])).toHaveLength(1);
    expect(await q("select 1 from public.papierkorb_verfallen where papierkorb_id = $1", [id])).toHaveLength(0);
  });
});

describe("② la porte neuve : archive + journal", () => {
  it("répond { ok, gefunden, archiviert, protokolliert } et écrit UNE ligne event_log", async () => {
    const id = await korbZeile("pk7-c", { domaene: "ln" });
    const r = await als("administrator", () => q("select public.papierkorb_endgueltig_archivieren($1) r", [id]));
    expect(r[0].r).toEqual({ ok: true, gefunden: true, archiviert: true, protokolliert: true });
    expect(await q("select art from public.papierkorb_verfallen where papierkorb_id = $1", [id])).toEqual([{ art: "endgueltig" }]);
    const ev = await q("select aktion, domaene, akteur, tabelle, grund, payload from public.event_log where ref_id = $1", [id]);
    expect(ev).toHaveLength(1);
    expect(ev[0]).toMatchObject({ aktion: "papierkorb_endgueltig_geloescht", domaene: "ln", akteur: SUB.administrator, tabelle: "papierkorb", grund: "Bank PK-7" });
    expect(ev[0].payload).toMatchObject({ papierkorb_id: id, eintrag_id: "pk7-c", archiv: "papierkorb_verfallen" });
  });
  it("deuxième appel (double tap, autre poste) : gefunden false, pas de seconde ligne de journal", async () => {
    const id = (await q("select papierkorb_id id from public.papierkorb_verfallen where eintrag_id = 'pk7-c'"))[0].id;
    const r = await als("administrator", () => q("select public.papierkorb_endgueltig_archivieren($1) r", [id]));
    expect(r[0].r).toMatchObject({ ok: false, gefunden: false });
    expect(await q("select 1 from public.event_log where ref_id = $1", [id])).toHaveLength(1);
  });
});

describe("③ la purge des 30 jours reste ce qu'elle était", () => {
  it("elle archive en art 'frist', sans auteur", async () => {
    const id = await korbZeile("pk7-alt", { tage: 45 });
    await q("select public.papierkorb_frist_leeren()");
    expect(await q("select art, verfallen_von from public.papierkorb_verfallen where papierkorb_id = $1", [id])).toEqual([{ art: "frist", verfallen_von: null }]);
  });
  it("l'archive reste en lecture seule pour tout profil (aucun droit élargi)", async () => {
    for (const rolle of ROLLEN) {
      const n = await versuch(rolle, "update public.papierkorb_verfallen set art = 'frist' returning 1");
      expect(n.code !== null || n.zeilen.length === 0, rolle).toBe(true);
    }
  });
});
