// ============================================================
//  11.12.2026 · M3 — BANC PGlite du mode --baustellen de
//  scripts/daten/offenbach-projekte-anlegen.mjs : les 4 projets créés par
//  l'outil, puis `baustellen` complété par la même porte (kv_zeilen_setzen,
//  Leitung) : essai à blanc = rien, CAS refusé, écriture + photo + trace,
//  relance = « déjà », einsatzProjektLos rattache « Kaiserlei », retour =
//  la photo. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";
import { main, PHOTO_PREFIX_BAUSTELLEN, baustellenPlan } from "../../../scripts/daten/offenbach-projekte-anlegen.mjs";
import { einsatzProjektLos } from "../../modules/projekte/einsatzProjekt.js";

const MASTER = KONTEN.master.sub;
const PM = KONTEN.projektmanager.sub;
const ALT = [{ id: "p-erfunden", titel: "Erfundenes Projekt", kunde: "Infrago", pnr: "", anrs: ["A000001"], zeitraum: { von: "", bis: "" } }];
let db, tmp;
let casFalle = false;
const roh = async (q, p) => (await db.query(q, p)).rows;
const sql = async (_w, q) => {
  // CAS : un autre écrivain passe entre la lecture et le bloc DO.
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
    bst: (await roh("select count(*)::int n from public.kv_zeilen where schluessel = 'state:projekte' and daten ? 'baustellen'"))[0].n,
    photos: (await roh("select count(*)::int n from public.app_state where key like $1", [`${PHOTO_PREFIX_BAUSTELLEN}%`]))[0].n,
    ev: (await roh("select count(*)::int n from public.event_log"))[0].n,
    rel: (await roh("select count(*)::int n from public.projekte"))[0].n,
  };
};
async function leitungSetzt(id, aendern) {
  const liste = JSON.parse((await stand()).value);
  const vorher = liste.find((p) => p.id === id);
  const nachher = aendern(vorher);
  await db.exec("begin");
  try {
    await roh("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: MASTER, role: "authenticated" })]);
    const r = await roh("select public.kv_zeilen_setzen('state:projekte', $1::jsonb, null) r", [JSON.stringify([{ teil: "", id, alt: vorher, neu: JSON.stringify(nachher) }])]);
    expect(r[0].r.ok, JSON.stringify(r[0].r)).toBe(true);
    await db.exec("commit");
  } catch (e) { await db.exec("rollback"); throw e; }
}

beforeAll(async () => {
  tmp = mkdtempSync(join(tmpdir(), "offb-bst-"));
  process.env.JOSAN_SICHERUNG_DIR = tmp;
  db = await basisAufbauen();
  await roh(`update public.app_config set value = value || '{"schreib_zeile.projekte":"ein","lies_zeile.projekte":"ein"}'::jsonb where key = 'read_from'`);
  await roh("insert into public.app_state (key, value, version) values ('state:projekte', $1, 3) on conflict (key) do update set value = excluded.value, version = 3", [JSON.stringify(ALT)]);
}, 600000);

afterAll(async () => { await db?.close(); if (tmp) rmSync(tmp, { recursive: true, force: true }); });

const offb = (value) => JSON.parse(value).filter((p) => String(p.id).startsWith("offenbach-"));
const ohneBst = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== "baustellen"));

describe("offenbach-projekte-anlegen --baustellen · sur PGlite", { timeout: 600000 }, () => {
  let basis, ts;
  it("les 4 projets existent (créés par l'outil) ; 011 porte déjà « kaiserlei » (saisie Leitung)", async () => {
    const r = await jouer(["--welt=staging", "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    await leitungSetzt("offenbach-g011513011", (p) => ({ ...p, baustellen: ["kaiserlei"] }));
    basis = await stand();
    expect(offb(basis.value)).toHaveLength(4);
    expect(offb(basis.value).find((p) => p.pnr === "G011513011").baustellen).toEqual(["kaiserlei"]);
    // Avant : un Einsatz « Kaiserlei » sans Projekt-Nr. est déjà à 011 (saisie) ; « Offenbach » à aucun projet.
    expect(einsatzProjektLos({ baustelle: "Offenbach", pnr: "" }, JSON.parse(basis.value)).art).toBe("kein_projekt");
  });

  it("essai à blanc : le plan, RIEN d'écrit ; refus sans akteur / hors Leitung", async () => {
    const r = await jouer(["--welt=staging", "--baustellen"]);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toContain("mode --baustellen");
    expect(r.text).toContain('baustellen : ["kaiserlei"] → ["kaiserlei","Offenbach"] (ajout ["Offenbach"])');
    expect(r.text).toContain('baustellen : [] → ["Mühlberg"]');
    expect(r.text).toContain("Rien n'a été écrit (4 projet(s) à compléter)");
    expect(await stand()).toEqual(basis);
    expect((await jouer(["--welt=staging", "--baustellen", "--anwenden"])).code).toBe(2);
    const pm = await jouer(["--welt=staging", "--baustellen", "--anwenden", `--akteur=${PM}`]);
    expect(pm.code).toBe(2);
    expect(await stand()).toEqual(basis);
  });

  it("CAS : la version KV bouge entre lecture et écriture → refus, liste intacte", async () => {
    casFalle = true;
    const r = await jouer(["--welt=staging", "--baustellen", "--anwenden", `--akteur=${MASTER}`]);
    expect(casFalle).toBe(false);
    expect(r.code, r.text).toBe(1);
    expect(r.text).toContain("OFFB_REFUS");
    const n = await stand();
    expect(n.value).toBe(basis.value);
    expect(n.version).toBe(basis.version + 1);
    expect(n.bst).toBe(basis.bst);
    const ev = await roh("select count(*)::int n from public.event_log where idempotenz_key like 'verlauf:offenbach-projekte-baustellen-%'");
    expect(ev[0].n).toBe(0);
    basis = n;
  });

  it("écrire (Leitung) : baustellen fusionnés, le reste identique, photo relue, trace", async () => {
    const r = await jouer(["--welt=staging", "--baustellen", "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/photo backup:offenbach-projekte-baustellen:\S+ écrite ET relue/);
    ts = /--wiederherstellen=(\S+)/.exec(r.text)[1];
    const n = await stand();
    const alt = offb(basis.value), neu = offb(n.value);
    const soll = { G011513010: ["Mühlberg"], G011513011: ["kaiserlei", "Offenbach"], G011513012: ["Ledermuseum"], G011513013: ["Marktplatz"] };
    for (let i = 0; i < 4; i++) {
      expect(neu[i].baustellen).toEqual(soll[neu[i].pnr]);
      expect(ohneBst(neu[i])).toEqual(ohneBst(alt[i]));
    }
    expect(JSON.parse(n.value).find((p) => p.id === "p-erfunden")).toEqual(ALT[0]);
    expect(n.version).toBe(basis.version + 1);
    expect(n.photos).toBe(basis.photos + 1);
    const photo = (await roh("select value from public.app_state where key = $1", [`${PHOTO_PREFIX_BAUSTELLEN}${ts}`]))[0].value;
    const ph = typeof photo === "string" ? JSON.parse(photo) : photo;
    expect(ph.werkzeug).toBe("offenbach-projekte-baustellen");
    expect(ph.vorher).toEqual(alt);
    const z = await roh("select count(*)::int n from public.kv_zeilen where schluessel = 'state:projekte' and eintrag_id like 'offenbach-%' and jsonb_array_length(daten->'baustellen') >= 1");
    expect(z[0].n).toBe(4);
    const ev = await roh("select count(*)::int n from public.event_log where idempotenz_key like 'verlauf:offenbach-projekte-baustellen-%'");
    expect(ev[0].n).toBe(1);
  });

  it("relancer (blanc puis --anwenden) : « déjà », rien n'est écrit", async () => {
    const a = await stand();
    const r = await jouer(["--welt=staging", "--baustellen"]);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toContain("baustellen déjà");
    expect(r.text).toContain("Rien à faire");
    expect(r.text).not.toMatch(/^\s+~ /m);
    const w = await jouer(["--welt=staging", "--baustellen", "--anwenden", `--akteur=${MASTER}`]);
    expect(w.code).toBe(0);
    expect(w.text).toContain("Rien à faire");
    expect(await stand()).toEqual(a);
  });

  it("einsatzProjektLos : { baustelle: « Kaiserlei », pnr: « » } → BS OFF Kaiserlei ; « Offenbach » aussi", async () => {
    const liste = JSON.parse((await stand()).value);
    const r = einsatzProjektLos({ baustelle: "Kaiserlei", pnr: "" }, liste);
    expect(r.art).toBe("ohne_los");
    expect(r.projekt.id).toBe("offenbach-g011513011");
    expect(r.projekt.titel).toBe("BS OFF Kaiserlei");
    expect(einsatzProjektLos({ baustelle: "OFFENBACH", pnr: "" }, liste).projekt.id).toBe("offenbach-g011513011");
    expect(einsatzProjektLos({ baustelle: "mühlberg", pnr: "" }, liste).projekt.id).toBe("offenbach-g011513010");
    expect(einsatzProjektLos({ baustelle: "Ledermuseum", pnr: "" }, liste).projekt.id).toBe("offenbach-g011513012");
    expect(einsatzProjektLos({ baustelle: "Marktplatz", pnr: "" }, liste).projekt.id).toBe("offenbach-g011513013");
    expect(einsatzProjektLos({ baustelle: "Kaiserlei", pnr: "G011513013" }, liste).art).toBe("los");
  });

  it("retour : baustellen revient à la photo ; relance du retour = rien", async () => {
    const r = await jouer(["--welt=staging", "--baustellen", `--wiederherstellen=${ts}`, "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toContain("Retour fait.");
    expect(offb((await stand()).value)).toEqual(offb(basis.value));
    const ev = await roh("select count(*)::int n from public.event_log where idempotenz_key like 'verlauf:offenbach-projekte-baustellen-%'");
    expect(ev[0].n).toBe(2);
    const z = await jouer(["--welt=staging", "--baustellen", `--wiederherstellen=${ts}`]);
    expect(z.code).toBe(0);
    expect(z.text).toContain("Rien à remettre");
  });

  it("ambiguïté : un nom déjà rattaché à un autre projet actif arrête CE projet (pur)", () => {
    const liste = [...JSON.parse(basis.value), { id: "p-autre", titel: "Autre", pnr: "", baustellen: ["MARKTPLATZ"] },
      { id: "p-archiv", titel: "Archiv", pnr: "", archiviert: true, baustellen: ["Ledermuseum"] }];
    const plan = baustellenPlan(liste);
    expect(plan.stop).toHaveLength(1);
    expect(plan.stop[0]).toMatch(/^G011513013 .*ambiguïté.*« Marktplatz » est déjà rattaché à p-autre/);
    expect(plan.aendern.map((a) => a.pnr)).toEqual(["G011513010", "G011513011", "G011513012"]);
    expect(baustellenPlan([...liste.filter((x) => x.id !== "offenbach-g011513012")]).stop.some((s) => s.startsWith("G011513012 : projet absent"))).toBe(true);
  });
});
