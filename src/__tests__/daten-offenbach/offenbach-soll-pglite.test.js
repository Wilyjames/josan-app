// ============================================================
//  04.12.2026 · M3 — BANC PGlite du mode --soll de
//  scripts/daten/offenbach-projekte-anlegen.mjs : les 4 projets créés par
//  l'outil, puis le SOLL rempli par la même porte (kv_zeilen_setzen, Leitung),
//  photo + trace, relance = rien, retour = la photo. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";
import { main, PHOTO_PREFIX_SOLL } from "../../../scripts/daten/offenbach-projekte-anlegen.mjs";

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
    photos: (await roh("select count(*)::int n from public.app_state where key like $1", [`${PHOTO_PREFIX_SOLL}%`]))[0].n,
    ev: (await roh("select count(*)::int n from public.event_log"))[0].n,
    rel: (await roh("select count(*)::int n from public.projekte"))[0].n,
  };
};

beforeAll(async () => {
  tmp = mkdtempSync(join(tmpdir(), "offb-soll-"));
  process.env.JOSAN_SICHERUNG_DIR = tmp;
  db = await basisAufbauen();
  await roh(`update public.app_config set value = value || '{"schreib_zeile.projekte":"ein","lies_zeile.projekte":"ein"}'::jsonb where key = 'read_from'`);
  await roh("insert into public.app_state (key, value, version) values ('state:projekte', $1, 3) on conflict (key) do update set value = excluded.value, version = 3", [JSON.stringify(ALT)]);
}, 600000);

afterAll(async () => { await db?.close(); if (tmp) rmSync(tmp, { recursive: true, force: true }); });

const offb = (value) => JSON.parse(value).filter((p) => String(p.id).startsWith("offenbach-"));

describe("offenbach-projekte-anlegen --soll · sur PGlite", { timeout: 600000 }, () => {
  let basis, ts;
  it("les 4 projets existent (créés par l'outil)", async () => {
    const r = await jouer(["--welt=staging", "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    basis = await stand();
    expect(offb(basis.value)).toHaveLength(4);
  });

  it("essai à blanc : le plan, RIEN d'écrit ; refus sans akteur / hors Leitung", async () => {
    const r = await jouer(["--welt=staging", "--soll"]);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toContain("NON mappé");
    expect(r.text).toContain("budget.gesamt : 0 → 732600");
    expect(r.text).toContain("Rien n'a été écrit (4 projet(s) à remplir)");
    expect(await stand()).toEqual(basis);
    expect((await jouer(["--welt=staging", "--soll", "--anwenden"])).code).toBe(2);
    const pm = await jouer(["--welt=staging", "--soll", "--anwenden", `--akteur=${PM}`]);
    expect(pm.code).toBe(2);
    expect(await stand()).toEqual(basis);
  });

  it("écrire (Leitung) : SOLL rempli (nombres), le reste identique, photo, trace", async () => {
    const r = await jouer(["--welt=staging", "--soll", "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    ts = /--wiederherstellen=(\S+)/.exec(r.text)[1];
    const n = await stand();
    const alt = offb(basis.value), neu = offb(n.value);
    for (let i = 0; i < 4; i++) {
      expect(neu[i].budget).toEqual({ gesamt: 732600 });
      expect(neu[i].sollStunden).toEqual({ 150: 13750, 100: 8750 });
      expect(neu[i].preise).toEqual({ 150: 26, 100: 25 });
      expect(typeof neu[i].preise["150"]).toBe("number");
      const ohne = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !["budget", "sollStunden", "preise"].includes(k)));
      expect(ohne(neu[i])).toEqual(ohne(alt[i]));
    }
    const ALT0 = JSON.parse(n.value).find((p) => p.id === "p-erfunden");
    expect(ALT0).toEqual(ALT[0]);
    expect(n.version).toBe(basis.version + 1);
    expect(n.photos).toBe(1);
    const z = await roh("select count(*)::int n from public.kv_zeilen where schluessel = 'state:projekte' and eintrag_id like 'offenbach-%' and (daten->'budget'->>'gesamt')::numeric = 732600");
    expect(z[0].n).toBe(4);
    const ev = await roh("select count(*)::int n from public.event_log where idempotenz_key like 'verlauf:offenbach-projekte-soll-%'");
    expect(ev[0].n).toBe(1);
  });

  it("relancer : rien à faire", async () => {
    const a = await stand();
    const r = await jouer(["--welt=staging", "--soll", "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code).toBe(0);
    expect(r.text).toContain("Rien à faire");
    expect(await stand()).toEqual(a);
  });

  it("retour : le SOLL revient à la photo", async () => {
    const r = await jouer(["--welt=staging", "--soll", `--wiederherstellen=${ts}`, "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    expect(offb((await stand()).value)).toEqual(offb(basis.value));
  });

  it("valeur saisie entre-temps (Leitung) : ce projet s'arrête, les autres sont remplis", async () => {
    const liste = JSON.parse((await stand()).value);
    const i = liste.findIndex((p) => p.pnr === "G011513012");
    const vorher = liste[i];
    const nachher = { ...vorher, preise: { 150: 28 } };
    await db.exec("begin");
    try {
      await roh("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: MASTER, role: "authenticated" })]);
      const r = await roh("select public.kv_zeilen_setzen('state:projekte', $1::jsonb, null) r", [JSON.stringify([{ teil: "", id: vorher.id, alt: vorher, neu: JSON.stringify(nachher) }])]);
      expect(r[0].r.ok, JSON.stringify(r[0].r)).toBe(true);
      await db.exec("commit");
    } catch (e) { await db.exec("rollback"); throw e; }
    const r = await jouer(["--welt=staging", "--soll", "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/STOP G011513012 .*preise\.150 = 28/);
    const n = offb((await stand()).value);
    expect(n.find((p) => p.pnr === "G011513012").preise).toEqual({ 150: 28 });
    expect(n.find((p) => p.pnr === "G011513012").budget).toEqual({ gesamt: 0 });
    expect(n.filter((p) => p.budget.gesamt === 732600)).toHaveLength(3);
  });
});
