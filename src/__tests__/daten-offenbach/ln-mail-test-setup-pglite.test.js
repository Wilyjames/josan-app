// ============================================================
//  11.12.2026 · M3 — BANC PGlite de scripts/daten/ln-mail-test-setup.mjs :
//  les 4 projets Offenbach (créés par l'outil), puis la boîte d'envoi et les
//  réglages LN-Versand par la porte de l'ÉCRAN (tables sous RLS, rôle
//  authenticated, Leitung, clé ln:mail_ms_1203) : clé AUS = refus, essai à
//  blanc annulé, hors Leitung refusé, CAS, écriture + photo + historique +
//  trace, ligne '*' intacte, relance = « déjà », la fonction de bord
//  choisirait cette boîte et ces destinataires après un Testmail OK, retour
//  (neutralisation faute de porte DELETE). ADRESSES ET DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";
import { main as anlegen } from "../../../scripts/daten/offenbach-projekte-anlegen.mjs";
import { main, PHOTO_PREFIX, testPlan } from "../../../scripts/daten/ln-mail-test-setup.mjs";
import { versandVorbereiten } from "../../../supabase/functions/ln-mail/kern.js";

const MASTER = KONTEN.master.sub;
const PM = KONTEN.projektmanager.sub;
const ABS = "postfach@firma-erfunden.test";
const AN = "pruefer@firma-erfunden.test";
const KEYS = ["offenbach-g011513010", "offenbach-g011513011", "offenbach-g011513012", "offenbach-g011513013"];
const ALT = [{ id: "p-erfunden", titel: "Erfundenes Projekt", kunde: "Infrago", pnr: "", anrs: ["A000001"], zeitraum: { von: "", bis: "" } }];
let db, tmp;
let casFalle = false;
const roh = async (q, p) => (await db.query(q, p)).rows;
const sql = async (_w, q) => {
  // CAS : la Leitung enregistre une ligne 013 dans l'écran entre la lecture et l'écriture.
  if (casFalle && q.includes("LNM_REFUS") && !q.includes("LNM_PROBE_OK")) { casFalle = false; await db.exec("insert into public.ln_mail_einstellungen (projekt_key, aktiv) values ('offenbach-g011513013', false)"); }
  let res;
  try { res = await db.exec(q); }
  catch (e) { try { await db.exec("rollback"); } catch { /* aucune transaction ouverte */ } throw e; }
  const mit = res.filter((r) => r.fields && r.fields.length);
  return mit.length ? mit[mit.length - 1].rows : [];
};
async function jouer(argv, fn = main) {
  const out = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a) => out.push(a.join(" ")));
  const err = vi.spyOn(console, "error").mockImplementation((...a) => out.push(`ERR ${a.join(" ")}`));
  const { laufen } = await import("../../../scripts/daten/_daten.mjs");
  let code;
  try { code = await laufen(fn, argv, { sql }); } finally { log.mockRestore(); err.mockRestore(); }
  return { code, text: out.join("\n") };
}
const ARGS = ["--welt=staging", `--absender=${ABS}`, `--an=${AN.toUpperCase()}`];
const stand = async () => ({
  abs: await roh("select adresse, aktiv, testmail_status, abwesend from public.ln_mail_absender order by id"),
  einst: await roh("select projekt_key, aktiv, zustaendig, vertretung, an, cc, bcc, betreff, text, plan, einladung_absender from public.ln_mail_einstellungen order by projekt_key"),
  verlauf: (await roh("select count(*)::int n from public.ln_mail_einstellungen_verlauf"))[0].n,
  photos: (await roh("select count(*)::int n from public.app_state where key like $1", [`${PHOTO_PREFIX}%`]))[0].n,
  spuren: (await roh("select count(*)::int n from public.event_log where idempotenz_key like 'verlauf:ln-mail-test-setup-%'"))[0].n,
});
const schalter = (an) => roh(`update public.app_config set value = ${an ? `value || '{"ln:mail_ms_1203":"an"}'::jsonb` : "value - 'ln:mail_ms_1203'"} where key = 'read_from'`);

beforeAll(async () => {
  tmp = mkdtempSync(join(tmpdir(), "lnm-test-"));
  process.env.JOSAN_SICHERUNG_DIR = tmp;
  db = await basisAufbauen();
  await roh(`update public.app_config set value = value || '{"schreib_zeile.projekte":"ein","lies_zeile.projekte":"ein"}'::jsonb where key = 'read_from'`);
  await roh("insert into public.app_state (key, value, version) values ('state:projekte', $1, 3) on conflict (key) do update set value = excluded.value, version = 3", [JSON.stringify(ALT)]);
  // la ligne globale a déjà un réglage de la Leitung : elle ne doit JAMAIS bouger
  await roh("update public.ln_mail_einstellungen set an = '{global@firma-erfunden.test}', plan = '{\"uhrzeit\":\"07:00\"}' where projekt_key = '*'");
}, 600000);

afterAll(async () => { await db?.close(); if (tmp) rmSync(tmp, { recursive: true, force: true }); });

describe("ln-mail-test-setup · sur PGlite", { timeout: 600000 }, () => {
  let basis, ts, global;
  it("les 4 projets Offenbach existent (Büro) ; arguments manquants = refus", async () => {
    const r = await jouer(["--welt=staging", "--anwenden", `--akteur=${MASTER}`], anlegen);
    expect(r.code, r.text).toBe(0);
    basis = await stand();
    global = basis.einst.find((x) => x.projekt_key === "*");
    expect(basis.abs).toEqual([]);
    expect((await jouer(["--welt=staging", `--an=${AN}`])).code).toBe(2);
    expect((await jouer(["--welt=staging", `--absender=${ABS}`])).code).toBe(2);
    expect((await jouer(["--welt=staging", `--absender=${ABS}`, "--an=pas-une-adresse"])).code).toBe(2);
  });

  it("clé AUS : le plan s'imprime, puis refus (la porte RLS refuserait) ; rien n'est écrit", async () => {
    const r = await jouer([...ARGS, `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(2);
    expect(r.text).toContain("clé ln:mail_ms_1203 : AUS");
    expect(r.text).toContain("+ à créer");
    expect(r.text).toContain("REFUS : la clé ln:mail_ms_1203 est AUS");
    expect((await jouer([...ARGS, "--anwenden", `--akteur=${MASTER}`])).code).toBe(2);
    expect(await stand()).toEqual(basis);
  });

  it("clé AN · essai à blanc : sans akteur le plan ; avec akteur la porte l'accepte en transaction ANNULÉE ; hors Leitung refusé", async () => {
    await schalter(true);
    const r = await jouer(ARGS);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toContain("ligne à créer → aktiv true, 1 destinataire(s) To");
    expect(r.text).toContain("ligne globale '*' (NON touchée)");
    expect(r.text).toContain("edge_url VIDE");
    const ohneArgv = r.text.split("\n").slice(1).join("\n");   // la 1re ligne est l'argv (laufen)
    expect(ohneArgv).not.toContain(ABS);
    expect(ohneArgv).not.toContain(AN);
    const b = await jouer([...ARGS, `--akteur=${MASTER}`]);
    expect(b.code, b.text).toBe(0);
    expect(b.text).toContain("la porte de l'écran accepte chaque geste");
    expect(await stand()).toEqual(basis);
    expect((await jouer([...ARGS, "--anwenden"])).code).toBe(2);
    const pm = await jouer([...ARGS, "--anwenden", `--akteur=${PM}`]);
    expect(pm.code, pm.text).toBe(2);
    expect(pm.text).toContain("n'est pas de la Leitung");
    expect(await stand()).toEqual(basis);
  });

  it("CAS : une ligne naît entre lecture et écriture → tout est annulé (ni boîte ni réglage)", async () => {
    casFalle = true;
    const r = await jouer([...ARGS, "--anwenden", `--akteur=${MASTER}`]);
    expect(casFalle).toBe(false);
    expect(r.code, r.text).toBe(1);
    expect(r.text).toContain("LNM_REFUS");
    const n = await stand();
    expect(n.abs).toEqual([]);
    expect(n.einst.map((x) => x.projekt_key)).toEqual(["*", "offenbach-g011513013"]);
    expect(n.spuren).toBe(0);
    basis = n;
  });

  it("écrire (Leitung) : boîte créée (aktiv, Testmail ungeprueft), 4 projets aktiv / To / zuständig, '*' intacte, historique, photo, trace", async () => {
    const r = await jouer([...ARGS, "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toContain("~ G011513013");
    expect(r.text).toMatch(/photo backup:ln-mail-test-setup:\S+ écrite ET relue/);
    expect(r.text).toContain("PROCHAIN GESTE : « Testmail senden »");
    ts = /--wiederherstellen=(\S+)/.exec(r.text)[1];
    const n = await stand();
    expect(n.abs).toEqual([{ adresse: ABS, aktiv: true, testmail_status: "ungeprueft", abwesend: false }]);
    for (const k of KEYS) {
      const z = n.einst.find((x) => x.projekt_key === k);
      expect(z).toMatchObject({ aktiv: true, zustaendig: ABS, vertretung: null, an: [AN], cc: [], bcc: [], betreff: null, text: null, plan: {} });
    }
    expect(n.einst.find((x) => x.projekt_key === "*")).toEqual(global);
    expect(n.einst).toHaveLength(5);
    // 1 boîte + 3 lignes neuves + 2 pour l'upsert de 013 (son BEFORE INSERT journalise avant le conflit, puis le
    // BEFORE UPDATE) : exactement ce que journalise l'upsert de l'écran (einstellungenSpeichern)
    expect(n.verlauf).toBe(basis.verlauf + 6);
    const von = await roh("select distinct von::text v from public.ln_mail_einstellungen_verlauf where id > (select max(id) - 6 from public.ln_mail_einstellungen_verlauf)");
    expect(von).toEqual([{ v: MASTER }]);
    expect(n.photos).toBe(basis.photos + 1);
    expect(n.spuren).toBe(1);
    const ev = (await roh("select payload::text p from public.event_log where idempotenz_key like 'verlauf:ln-mail-test-setup-%'"))[0].p;
    expect(ev).not.toContain(ABS);
    expect(ev).not.toContain(AN);
  });

  it("relancer (blanc puis --anwenden) : « déjà », rien n'est écrit", async () => {
    const a = await stand();
    const r = await jouer(ARGS);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toContain("Rien à faire");
    const w = await jouer([...ARGS, "--anwenden", `--akteur=${MASTER}`]);
    expect(w.code).toBe(0);
    expect(w.text).toContain("Rien à faire");
    expect(await stand()).toEqual(a);
  });

  it("après un Testmail OK (fonction de bord, service), la fonction de bord choisirait cette boîte et ce destinataire (kern.versandVorbereiten)", async () => {
    const lns = [{ id: "ln-1", version: 1, nummer: "F-2026-0001", freigegeben: true, datei_id: "dokp-1" }];
    const periode = { schluessel: "2026-W50", von: "2026-12-07", bis: "2026-12-13", zeitraum: "07.12.–13.12.2026", kw: 50 };
    const sicht = async () => {
      const e = (await roh("select * from public.ln_mail_einstellungen where projekt_key = 'offenbach-g011513011'"))[0];
      const abs = (await roh("select adresse, testmail_status, abwesend, aktiv from public.ln_mail_absender")).map((a) => ({ ...a, testmail_ok: a.testmail_status === "ok" }));
      const projekt = { key: e.projekt_key, name: "BS OFF Kaiserlei", anummer: "", baustelle: "", einstellungen: { zustaendig: e.zustaendig, vertretung: e.vertretung, empfaenger: { an: e.an, cc: e.cc, bcc: e.bcc }, betreff: e.betreff, text: e.text, aktiv: e.aktiv } };
      return versandVorbereiten({ projekt, global: { empfaenger: { an: global.an, cc: [], bcc: [] } }, absender: abs, lns, periode, firma: "Josan GmbH", nummer: {} });
    };
    expect((await sicht()).grund).toBe("kein_absender");
    await roh("select public.ln_mail_testmail_ergebnis($1, true, null)", [ABS]);
    const v = await sicht();
    expect(v.ok, JSON.stringify(v)).toBe(true);
    expect(v.auftrag.absender).toBe(ABS);
    expect(v.auftrag.absender_grund).toBe("zustaendig");
    expect(v.auftrag.empfaenger).toMatchObject({ an: [AN], cc: [], bcc: [], quelle: "projekt" });
  });

  it("retour : réglages et boîte remis (neutralisés faute de porte DELETE) ; '*' intacte ; relance du retour = rien", async () => {
    const r = await jouer(["--welt=staging", `--wiederherstellen=${ts}`, "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toContain("Retour fait.");
    const n = await stand();
    expect(n.abs).toEqual([{ adresse: ABS, aktiv: false, testmail_status: "ok", abwesend: false }]);
    for (const k of KEYS) expect(n.einst.find((x) => x.projekt_key === k)).toMatchObject({ aktiv: false, zustaendig: null, an: [] });
    expect(n.einst.find((x) => x.projekt_key === "*")).toEqual(global);
    expect(n.spuren).toBe(2);
    const z = await jouer(["--welt=staging", `--wiederherstellen=${ts}`]);
    expect(z.code, z.text).toBe(0);
    expect(z.text).toContain("Rien à remettre");
  });

  it("d'autres destinataires ou un autre « zuständig » déjà saisis arrêtent CE projet (pur) ; projet absent / pas Büro arrêté", async () => {
    const projekte = JSON.parse((await roh("select value from public.app_state where key = 'state:projekte'"))[0].value);
    const einst = new Map([["offenbach-g011513010", { aktiv: true, an: ["autre@firma-erfunden.test"], cc: [], bcc: [], plan: {} }],
      ["offenbach-g011513011", { aktiv: false, an: [], zustaendig: "autre@firma-erfunden.test", cc: [], bcc: [], plan: {} }],
      ["offenbach-g011513012", { aktiv: false, an: [AN], cc: ["cc@firma-erfunden.test"], bcc: [], betreff: "B", plan: { uhrzeit: "09:00" } }]]);
    const plan = testPlan({ projekte, absender: null, einst, absenderAdresse: ABS, an: [AN] });
    expect(plan.stop.map((s) => s.slice(0, 10))).toEqual(["G011513010", "G011513011"]);
    const z12 = plan.einst.find((x) => x.pnr === "G011513012");
    expect(z12.felder).toEqual(["aktiv", "zustaendig"]);
    expect(z12.ziel).toMatchObject({ cc: ["cc@firma-erfunden.test"], betreff: "B", plan: { uhrzeit: "09:00" } });
    const ohne = testPlan({ projekte: projekte.map((p) => (p.id === "offenbach-g011513013" ? { ...p, ln_modus: "standard" } : p)).filter((p) => p.id !== "offenbach-g011513012"), absender: null, einst: new Map(), absenderAdresse: ABS, an: [AN] });
    expect(ohne.stop.some((s) => s.startsWith("G011513012") && s.includes("absent"))).toBe(true);
    expect(ohne.stop.some((s) => s.startsWith("G011513013") && s.includes("Büro"))).toBe(true);
    await schalter(false);
  });
});
