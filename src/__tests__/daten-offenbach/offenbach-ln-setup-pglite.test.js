// ============================================================
//  11.12.2026 · M3 — BANC PGlite du mode --ln-setup de
//  scripts/daten/offenbach-projekte-anlegen.mjs : les 4 projets créés par
//  l'outil, puis `ln_buchstabe` (F/K/L/M) et `nachtragModell: true` posés par
//  la même porte (kv_zeilen_setzen, Leitung ; gardes trg_18d / trg_18e
//  réelles) : essai à blanc = rien, refus hors Leitung, CAS refusé, écriture +
//  photo + trace, relance = « déjà », le tirage ln_nummer_ziehen donne
//  F-2026-0001 sans ligne d'initialisation, doublon de lettre arrêté, retour =
//  la photo. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";
import { main, PHOTO_PREFIX_LN_SETUP, lnSetupPlan } from "../../../scripts/daten/offenbach-projekte-anlegen.mjs";
import { lnNummerFormat, buchstabeGueltig } from "../../modules/ln/lnNummerKern.js";
import { modellProjekt } from "../../modules/projekte/nachtragModell.js";

const MASTER = KONTEN.master.sub;
const PM = KONTEN.projektmanager.sub;
const ALT = [{ id: "p-erfunden", titel: "Erfundenes Projekt", kunde: "Infrago", pnr: "", anrs: ["A000001"], zeitraum: { von: "", bis: "" } }];
let db, tmp;
let casFalle = false;
const roh = async (q, p) => (await db.query(q, p)).rows;
const sql = async (_w, q) => {
  if (casFalle && q.includes("OFFB_REFUS")) { casFalle = false; await db.exec("update public.app_state set version = version + 1 where key = 'state:projekte'"); }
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
    photos: (await roh("select count(*)::int n from public.app_state where key like $1", [`${PHOTO_PREFIX_LN_SETUP}%`]))[0].n,
    ev: (await roh("select count(*)::int n from public.event_log"))[0].n,
    zaehler: (await roh("select count(*)::int n from public.ln_nummer_zaehler"))[0].n,
  };
};
const ohne = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== "ln_buchstabe" && k !== "nachtragModell"));
const offb = (value) => JSON.parse(value).filter((p) => String(p.id).startsWith("offenbach-"));
const spuren = async () => (await roh("select count(*)::int n from public.event_log where idempotenz_key like 'verlauf:offenbach-projekte-ln-setup-%'"))[0].n;

beforeAll(async () => {
  tmp = mkdtempSync(join(tmpdir(), "offb-ln-"));
  process.env.JOSAN_SICHERUNG_DIR = tmp;
  db = await basisAufbauen();
  await roh(`update public.app_config set value = value || '{"schreib_zeile.projekte":"ein","lies_zeile.projekte":"ein"}'::jsonb where key = 'read_from'`);
  await roh("insert into public.app_state (key, value, version) values ('state:projekte', $1, 3) on conflict (key) do update set value = excluded.value, version = 3", [JSON.stringify(ALT)]);
}, 600000);

afterAll(async () => { await db?.close(); if (tmp) rmSync(tmp, { recursive: true, force: true }); });

describe("offenbach-projekte-anlegen --ln-setup · sur PGlite", { timeout: 600000 }, () => {
  let basis, ts;
  it("les 4 projets existent (créés par l'outil), Büro, sans lettre ni Nachtrag-Modell", async () => {
    const r = await jouer(["--welt=staging", "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    basis = await stand();
    const o = offb(basis.value);
    expect(o).toHaveLength(4);
    for (const p of o) { expect(p.ln_modus).toBe("infrago_buero"); expect(p.ln_buchstabe).toBeUndefined(); expect(p.nachtragModell).not.toBe(true); }
  });

  it("essai à blanc : le plan, RIEN d'écrit ; refus sans akteur / hors Leitung ; deux modes à la fois refusés", async () => {
    const r = await jouer(["--welt=staging", "--ln-setup"]);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toContain("mode --ln-setup");
    expect(r.text).toContain("ln_buchstabe null, nachtragModell null → ln_buchstabe \"F\", nachtragModell true (change : ln_buchstabe, nachtragModell)");
    expect(r.text).toContain("ln_buchstabe \"M\"");
    expect(r.text).toContain("aucune ligne (le premier LN de chaque projet sera <Lettre>-<AAAA>-0001)");
    expect(r.text).toContain("Rien n'a été écrit (4 projet(s) à régler)");
    expect(await stand()).toEqual(basis);
    expect((await jouer(["--welt=staging", "--ln-setup", "--anwenden"])).code).toBe(2);
    const pm = await jouer(["--welt=staging", "--ln-setup", "--anwenden", `--akteur=${PM}`]);
    expect(pm.code, pm.text).toBe(2);
    expect(pm.text).toContain("n'est pas de la Leitung");
    expect((await jouer(["--welt=staging", "--ln-setup", "--baustellen"])).code).toBe(2);
    expect(await stand()).toEqual(basis);
  });

  it("CAS : la version KV bouge entre lecture et écriture → refus, liste intacte, pas de trace", async () => {
    casFalle = true;
    const r = await jouer(["--welt=staging", "--ln-setup", "--anwenden", `--akteur=${MASTER}`]);
    expect(casFalle).toBe(false);
    expect(r.code, r.text).toBe(1);
    expect(r.text).toContain("OFFB_REFUS");
    const n = await stand();
    expect(n.value).toBe(basis.value);
    expect(n.version).toBe(basis.version + 1);
    expect(await spuren()).toBe(0);
    basis = n;
  });

  it("écrire (Leitung) : F/K/L/M + nachtragModell true, le reste identique, photo relue, trace, AUCUNE ligne de compteur", async () => {
    const r = await jouer(["--welt=staging", "--ln-setup", "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/photo backup:offenbach-projekte-ln-setup:\S+ écrite ET relue/);
    ts = /--wiederherstellen=(\S+)/.exec(r.text)[1];
    const n = await stand();
    const alt = offb(basis.value), neu = offb(n.value);
    const soll = { G011513010: "F", G011513011: "K", G011513012: "L", G011513013: "M" };
    for (let i = 0; i < 4; i++) {
      expect(neu[i].ln_buchstabe).toBe(soll[neu[i].pnr]);
      expect(neu[i].nachtragModell).toBe(true);
      expect(ohne(neu[i])).toEqual(ohne(alt[i]));
      expect(modellProjekt(neu[i])).toBe(true);
      expect(buchstabeGueltig(neu[i].ln_buchstabe, JSON.parse(n.value), neu[i].id)).toEqual({ ok: true });
    }
    expect(JSON.parse(n.value).find((p) => p.id === "p-erfunden")).toEqual(ALT[0]);
    expect(n.version).toBe(basis.version + 1);
    expect(n.photos).toBe(basis.photos + 1);
    expect(n.zaehler).toBe(0);
    const photo = (await roh("select value from public.app_state where key = $1", [`${PHOTO_PREFIX_LN_SETUP}${ts}`]))[0].value;
    const ph = typeof photo === "string" ? JSON.parse(photo) : photo;
    expect(ph.werkzeug).toBe("offenbach-projekte-ln-setup");
    expect(ph.vorher).toEqual(alt);
    const z = await roh("select count(*)::int n from public.kv_zeilen where schluessel = 'state:projekte' and eintrag_id like 'offenbach-%' and daten->>'ln_buchstabe' ~ '^[FKLM]$' and (daten->>'nachtragModell')::boolean");
    expect(z[0].n).toBe(4);
    expect(await spuren()).toBe(1);
  });

  it("relancer (blanc puis --anwenden) : « déjà », rien n'est écrit", async () => {
    const a = await stand();
    const r = await jouer(["--welt=staging", "--ln-setup"]);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toContain("ln_buchstabe déjà « K »");
    expect(r.text).toContain("Rien à faire");
    expect(r.text).not.toMatch(/^\s+~ /m);
    const w = await jouer(["--welt=staging", "--ln-setup", "--anwenden", `--akteur=${MASTER}`]);
    expect(w.code).toBe(0);
    expect(w.text).toContain("Rien à faire");
    expect(await stand()).toEqual(a);
  });

  it("le tirage : clé AN, ln_nummer_ziehen (lnb) → 1 puis 2 sans ligne préalable ; F-2026-0001", async () => {
    await roh(`update public.app_config set value = value || '{"ln:projekt_buero_1203":"an"}'::jsonb where key = 'read_from'`);
    await db.exec("begin");
    try {
      await roh("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.lnb.sub, role: "authenticated" })]);
      const n1 = (await roh("select public.ln_nummer_ziehen('offenbach-g011513010', 2026) n"))[0].n;
      const n2 = (await roh("select public.ln_nummer_ziehen('offenbach-g011513010', 2026) n"))[0].n;
      const k1 = (await roh("select public.ln_nummer_ziehen('offenbach-g011513011', 2026) n"))[0].n;
      expect([n1, n2, k1]).toEqual([1, 2, 1]);
      expect(lnNummerFormat("F", 2026, n1)).toBe("F-2026-0001");
    } finally { await db.exec("rollback"); }
    await roh(`update public.app_config set value = value - 'ln:projekt_buero_1203' where key = 'read_from'`);
  });

  it("retour : lettre et Nachtrag-Modell reviennent à la photo ; relance du retour = rien", async () => {
    const r = await jouer(["--welt=staging", "--ln-setup", `--wiederherstellen=${ts}`, "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toContain("Retour fait.");
    expect(offb((await stand()).value)).toEqual(offb(basis.value));
    expect(await spuren()).toBe(2);
    const z = await jouer(["--welt=staging", "--ln-setup", `--wiederherstellen=${ts}`]);
    expect(z.code).toBe(0);
    expect(z.text).toContain("Rien à remettre");
  });

  it("doublon : une lettre déjà portée par un AUTRE projet Büro (archivé compris) arrête CE projet ; autre lettre déjà posée arrête ; non-Büro = info (pur)", () => {
    const liste = [...JSON.parse(basis.value),
      { id: "p-autre", titel: "Autre", pnr: "", ln_modus: "infrago_buero", archiviert: true, ln_buchstabe: "M" },
      { id: "p-std", titel: "Standard", pnr: "", ln_buchstabe: "L" }];
    liste.find((x) => x.id === "offenbach-g011513011").ln_buchstabe = "Q";
    const plan = lnSetupPlan(liste);
    expect(plan.stop).toHaveLength(2);
    expect(plan.stop.find((s) => s.startsWith("G011513013"))).toMatch(/« M » est déjà celle de p-autre « Autre » \(archivé\)/);
    expect(plan.stop.find((s) => s.startsWith("G011513011"))).toMatch(/porte déjà la lettre "Q"/);
    expect(plan.aendern.map((a) => a.pnr)).toEqual(["G011513010", "G011513012"]);
    expect(plan.info.join(" ")).toContain("p-std");
    const kein = lnSetupPlan(JSON.parse(basis.value).map((x) => (x.id === "offenbach-g011513012" ? { ...x, ln_modus: "standard" } : x)));
    expect(kein.stop.some((s) => s.startsWith("G011513012") && s.includes("P0002"))).toBe(true);
    expect(lnSetupPlan(JSON.parse(basis.value), { G011513010: "F", G011513011: "F", G011513012: "L", G011513013: "M" }).stop.some((s) => s.startsWith("G011513011"))).toBe(true);
  });
});
