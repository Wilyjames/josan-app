// ============================================================
//  04.12.2026 · M3 — BANC de scripts/daten/offenbach-projekte-anlegen.mjs.
//  L'outil ENTIER sur PGlite (toutes les migrations, seed, droits de
//  production, 16 comptes : droits-fuites/_basis.js), par sa propre porte SQL :
//   ① essai à blanc : rien n'est écrit (valeur, version, kv_zeilen, photo, Verlauf) ;
//   ② écrire : refus sans --akteur et pour un profil hors Leitung ; avec la
//      Leitung, EXACTEMENT 4 projets par kv_zeilen_setzen (lignes kv_zeilen),
//      la garde trg_18d jugée sur ce chemin, ln_modus posé, Los + LV complets
//      (le moteur M11 les lit : 732 600 € par Los), photo + trace ; la copie
//      relationnelle public.projekte n'est PAS un miroir (rien n'y arrive) ;
//   ③ relancer : rien à faire, aucune écriture ;
//   ④ retour : le monde revient à la photo.
//  DONNÉES INVENTÉES (hors les valeurs du LV et des 4 numéros, qui sont l'objet).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";
import { main, PHOTO_PREFIX, projektId, LV, lvNettoCt } from "../../../scripts/daten/offenbach-projekte-anlegen.mjs";
import { modellStand } from "../../modules/projekte/nachtragModell.js";

const MASTER = KONTEN.master.sub;
const PM = KONTEN.projektmanager.sub;
const ALT = [{ id: "p-erfunden", titel: "Erfundenes Projekt", kunde: "Infrago", pnr: "", anrs: ["A000001"], zeitraum: { von: "", bis: "" } }];
let db, tmp;
const roh = async (q, p) => (await db.query(q, p)).rows;
const sql = async (_w, q) => {
  let res;
  try { res = await db.exec(q); }
  catch (e) { try { await db.exec("rollback"); } catch { /* aucune transaction ouverte */ } throw e; }
  const mit = res.filter((r) => r.fields && r.fields.length);
  return mit.length ? mit[mit.length - 1].rows : [];
};
async function jouer(argv) {
  const out = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a) => out.push(a.join(" ")));
  const err = vi.spyOn(console, "error").mockImplementation((...a) => out.push(`ERR ${a.join(" ")}`));
  const { laufen } = await import("../../../scripts/daten/_daten.mjs");
  let code;
  try { code = await laufen(main, argv, { sql }); } finally { log.mockRestore(); err.mockRestore(); }
  return { code, text: out.join("\n") };
}
const stand = async () => {
  const k = (await roh("select value, version from public.app_state where key = 'state:projekte'"))[0];
  return {
    value: k.value, version: Number(k.version),
    zeilen: (await roh("select count(*)::int n from public.kv_zeilen where schluessel = 'state:projekte' and daten is not null"))[0].n,
    photos: (await roh("select count(*)::int n from public.app_state where key like $1", [`${PHOTO_PREFIX}%`]))[0].n,
    ev: (await roh("select count(*)::int n from public.event_log"))[0].n,
    rel: (await roh("select count(*)::int n from public.projekte"))[0].n,
  };
};

beforeAll(async () => {
  tmp = mkdtempSync(join(tmpdir(), "offb-proj-"));
  process.env.JOSAN_SICHERUNG_DIR = tmp;
  db = await basisAufbauen();
  await roh(`update public.app_config set value = value || '{"schreib_zeile.projekte":"ein","lies_zeile.projekte":"ein"}'::jsonb where key = 'read_from'`);
  await roh("insert into public.app_state (key, value, version) values ('state:projekte', $1, 3) on conflict (key) do update set value = excluded.value, version = 3", [JSON.stringify(ALT)]);
}, 600000);
afterAll(async () => { await db?.close(); if (tmp) rmSync(tmp, { recursive: true, force: true }); });

describe("offenbach-projekte-anlegen · l'outil entier sur PGlite", { timeout: 600000 }, () => {
  let vorher, ts;
  it("① essai à blanc : le plan des 4 projets, et RIEN d'écrit", async () => {
    vorher = await stand();
    const r = await jouer(["--welt=staging"]);
    expect(r.code).toBe(0);
    expect(r.text).toContain("+ G011513013 « BS OFF Marktplatz »");
    expect(r.text).toContain("Bestell-Nr. 0011/PQF/42636550");
    expect((r.text.match(/Bestell-Nr\. 0011\/PQF\/42636550/g) || []).length).toBe(1);
    expect(r.text).toContain("Rien n'a été écrit");
    expect(await stand()).toEqual(vorher);
    expect(lvNettoCt()).toBe(73260000);
  });

  it("② refus : sans --akteur ; avec un profil hors Leitung — rien d'écrit", async () => {
    expect((await jouer(["--welt=staging", "--anwenden"])).code).toBe(2);
    const r = await jouer(["--welt=staging", "--anwenden", `--akteur=${PM}`]);
    expect(r.code).toBe(2);
    expect(r.text).toContain("n'est pas de la Leitung");
    expect(await stand()).toEqual(vorher);
  });

  it("② la garde trg_18d juge ce chemin : la même porte, sous un profil projekte hors Leitung → 42501", async () => {
    const neu = { id: "x-probe", titel: "Probe", kunde: "K", pnr: "", ln_modus: "infrago_buero" };
    await db.exec("begin");
    let code = null;
    try {
      await roh("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: PM, role: "authenticated" })]);
      await roh("select public.kv_zeilen_setzen('state:projekte', $1::jsonb, null)", [JSON.stringify([{ teil: "", id: "x-probe", alt: null, neu: JSON.stringify(neu) }])]);
    } catch (e) { code = e.code; } finally { await db.exec("rollback"); }
    expect(code).toBe("42501");
  });

  it("② écrire (Leitung) : exactement 4 projets par kv_zeilen_setzen, photo, trace ; public.projekte inchangée", async () => {
    const r = await jouer(["--welt=staging", "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    ts = /--wiederherstellen=(\S+)/.exec(r.text)[1];
    const n = await stand();
    const liste = JSON.parse(n.value);
    expect(liste).toHaveLength(5);
    expect(liste[0]).toEqual(ALT[0]);
    const neu = liste.slice(1);
    expect(neu.map((p) => p.pnr)).toEqual(["G011513010", "G011513011", "G011513012", "G011513013"]);
    expect(neu.map((p) => p.titel)).toEqual(["BS FFM Mühlberg", "BS OFF Kaiserlei", "BS OFF Ledermuseum", "BS OFF Marktplatz"]);
    for (const p of neu) {
      expect(p.id).toBe(projektId(p.pnr));
      expect(p.kunde).toBe("Infrago");
      expect(p.ln_modus).toBe("infrago_buero");
      expect(p).not.toHaveProperty("unterschrift_vor_freigabe");
      expect(p).not.toHaveProperty("nachtragModell");
      expect(p.lose).toHaveLength(1);
      expect(p.lose[0].projektNr).toBe(p.pnr);
      expect(p.lose[0].positionen).toHaveLength(17);
      expect(p.lose[0].bestellNr).toBe(p.pnr === "G011513013" ? "0011/PQF/42636550" : "");
      // le moteur M11 lit ce Los tel quel : LV netto 732 600 €, code de Los 01x
      const m = modellStand(p, {}, { heute: "2026-12-04" });
      expect(m.lose[0].kpi.lvNetto).toBe(732600);
      expect(m.lose[0].code).toBe(p.pnr.slice(-3));
      expect(m.vertrag.vergabeNr).toBe("26FEI88159");
    }
    expect(n.version).toBe(vorher.version + 1);
    expect(n.zeilen - vorher.zeilen).toBe(4);
    const z = await roh("select eintrag_id, daten->>'ln_modus' m from public.kv_zeilen where schluessel = 'state:projekte' and eintrag_id like 'offenbach-%' order by 1");
    expect(z.map((x) => x.m)).toEqual(["infrago_buero", "infrago_buero", "infrago_buero", "infrago_buero"]);
    expect(n.photos).toBe(1);
    expect(n.rel).toBe(0);   // la copie relationnelle est morte (20261203000700) : aucun déclencheur n'y recopie
    const ev = await roh("select count(*)::int n from public.event_log where idempotenz_key like 'verlauf:offenbach-projekte-anlegen-%'");
    expect(ev[0].n).toBe(1);
    expect(LV[0].kurztext).toBe("[h] Einsatz Sicherungsaufsicht");
  });

  it("③ relancer : rien à faire, aucune écriture", async () => {
    const a = await stand();
    const r = await jouer(["--welt=staging", "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code).toBe(0);
    expect(r.text).toContain("Rien à faire");
    expect(await stand()).toEqual(a);
  });

  it("④ retour : essai à blanc sans effet, puis le monde revient à la photo", async () => {
    const a = await stand();
    const d = await jouer(["--welt=staging", `--wiederherstellen=${ts}`]);
    expect(d.code).toBe(0);
    expect(await stand()).toEqual(a);
    const r = await jouer(["--welt=staging", `--wiederherstellen=${ts}`, "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    const n = await stand();
    expect(JSON.parse(n.value)).toEqual(ALT);
    expect(n.zeilen).toBe(vorher.zeilen);
    const again = await jouer(["--welt=staging", `--wiederherstellen=${ts}`, "--anwenden", `--akteur=${MASTER}`]);
    expect(again.code).toBe(0);
    expect(again.text).toContain("Rien à retirer");
  });
});
