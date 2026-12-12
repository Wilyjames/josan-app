// ============================================================
//  12.12.2026 · M3 — BANC de scripts/daten/ln-alt-entwuerfe-archivieren.mjs.
//  L'outil ENTIER sur PGlite (toutes les migrations, seed, droits de
//  production, 16 comptes : droits-fuites/_basis.js), par sa propre porte SQL :
//   ① le tri (pur et lu) : archive les vieux brouillons LNW (chaîne comprise),
//      garde le LN Büro Offenbach, les signés / partis / tirés / mailés, ceux
//      nés le 12.11 (Berlin) ou après, et toute chaîne dont une fiche est partie ;
//   ② essai à blanc : rien n'est écrit (clé, version, photo, Verlauf) ;
//   ③ refus sans --akteur et pour un profil hors Leitung ;
//   ④ écrire (Leitung) : EXACTEMENT les fiches du tri passent « archiviert »
//      par dokument_setzen (même fonction pure que le bouton), le reste à l'octet
//      près, photo + sauvegarde + une trace par fiche ;
//   ⑤ relancer : rien à faire ; ⑥ retour : le monde revient à la photo ;
//   ⑦ CAS : la clé bouge entre lecture et écriture → refus, rien d'archivé.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { mkdtempSync, rmSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";
import { main, PHOTO_PREFIX, STICHTAG_ISO, gruende, plan, gleich } from "../../../scripts/daten/ln-alt-entwuerfe-archivieren.mjs";

const MASTER = KONTEN.master.sub;
const PM = KONTEN.projektmanager.sub;
const lnw = (id, extra = {}) => ({ id, wurzel: id, vorgaenger: null, version: 1, vorlage: "LNW-FWD", vorlageVersion: "1",
  baustelle: "12.10-18.10.26|8", zeitraum: { von: "2026-10-12", bis: "2026-10-18" }, zustand: "Entwurf",
  erstelltAm: "2026-10-12T05:00:00.000Z", geaendertAm: "2026-10-12T05:00:00.000Z", felder: {}, verlauf: [], ...extra });
const DOKS = [
  lnw("ln-alt-a"),                                                                                                       // archivé
  lnw("ln-alt-b1", { baustelle: "28.09-04.10.26|1", zustand: "Entwurf", erstelltAm: "2026-09-28T06:00:00.000Z" }),      // chaîne b : v1…
  lnw("ln-alt-b2", { wurzel: "ln-alt-b1", vorgaenger: "ln-alt-b1", version: 2, baustelle: "28.09-04.10.26|1", zustand: "zu ergänzen", erstelltAm: "2026-10-08T06:00:00.000Z" }),   // … et v2 : archivées ensemble
  lnw("ln-alt-grenze-vor", { baustelle: "26.10-01.11.26|20", zustand: "zu ergänzen", erstelltAm: "2026-11-11T22:59:00.000Z" }),   // 11.11 23:59 Berlin : archivé
  lnw("ln-offenbach", { vorlage: "LNW-INFRAGO", lnProjekt: "offenbach-g011513011", lnNummer: "K-2026-0001" }),           // Büro : gardé
  lnw("ln-signiert", { unterschriften: [{ zone: "sakra", name: "Erfunden", zeit: "2026-10-13T10:00:00Z" }] }),           // gardé
  lnw("ln-gesendet", { zustand: "gesendet" }),                                                                             // hors tri
  lnw("ln-nach-regel", { erstelltAm: "2026-11-20T08:00:00.000Z" }),                                                        // gardé
  lnw("ln-grenze-nach", { erstelltAm: STICHTAG_ISO }),                                                                     // 12.11 00:00 Berlin : gardé
  lnw("ln-kette-v1", { zustand: "gesendet", verlauf: [{ von: "Entwurf", nach: "gesendet", am: "2026-10-14T09:00:00Z" }] }),
  lnw("ln-kette-v2", { wurzel: "ln-kette-v1", vorgaenger: "ln-kette-v1", version: 2 }),                                  // chaîne partie : gardée
  lnw("ln-ausgabe", { ausgabe: { dateiId: "dokp-x", name: "x.pdf", am: "2026-10-15T09:00:00Z" } }),                      // PDF tiré : gardé
  lnw("ln-umlauf", { umlauf: [{ art: "gelesen", am: "2026-10-15T09:00:00Z" }] }),                                         // gardé
  lnw("ln-gemailt"),                                                                                                       // mail : gardé
  lnw("ln-eingang", { eingang: { quelle: "papier", am: "2026-10-16T09:00:00Z" } }),                                       // gardé
  lnw("ln-archiviert", { zustand: "archiviert" }),                                                                         // ignoré
  { id: "dok-andere", wurzel: "dok-andere", version: 1, vorlage: "CHECKLISTE-1", zustand: "Entwurf", erstelltAm: "2026-10-01T00:00:00Z", verlauf: [] },   // pas LNW
];
const ARCHIV = ["ln-alt-a", "ln-alt-b1", "ln-alt-b2", "ln-alt-grenze-vor"];

let db, tmp, vorDo = null;
const roh = async (q, p) => (await db.query(q, p)).rows;
const sql = async (_w, q) => {
  if (vorDo && q.startsWith("do $")) { const h = vorDo; vorDo = null; await h(); }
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
const liste = async () => { const v = (await roh("select value from public.app_state where key = 'state:dokumente'"))[0].value; return typeof v === "string" ? JSON.parse(v) : v; };
const stand = async () => {
  const k = (await roh("select value, version from public.app_state where key = 'state:dokumente'"))[0];
  return {
    value: typeof k.value === "string" ? k.value : JSON.stringify(k.value), version: Number(k.version),
    photos: (await roh("select count(*)::int n from public.app_state where key like $1", [`${PHOTO_PREFIX}%`]))[0].n,
    ev: (await roh("select count(*)::int n from public.event_log"))[0].n,
  };
};
const fiche = (l, id) => l.find((d) => d.id === id);

beforeAll(async () => {
  tmp = mkdtempSync(join(process.env.TMPDIR || tmpdir(), "ln-arch-"));
  process.env.JOSAN_SICHERUNG_DIR = tmp;
  db = await basisAufbauen();
  await roh("insert into public.app_state (key, value, version) values ('state:dokumente', $1, 7) on conflict (key) do update set value = excluded.value, version = 7", [JSON.stringify(DOKS)]);
  const v = await roh(`insert into public.ln_mail_versand (projekt_key, periode_schluessel, periode_von, periode_bis, inhalt_schluessel, art, absender, status)
    values ('p-erfunden', '2026-KW42', '2026-10-12', '2026-10-18', 'x', 'manuell', 'erfunden@example.invalid', 'gesendet') returning id`);
  await roh("insert into public.ln_mail_versand_ln (versand_id, dok_id, version, datei_id) values ($1, 'ln-gemailt', 1, 'dokp-y')", [v[0].id]);
}, 600000);
afterAll(async () => { await db?.close(); if (tmp) rmSync(tmp, { recursive: true, force: true }); });

describe("ln-alt-entwuerfe-archivieren · l'outil entier sur PGlite", { timeout: 600000 }, () => {
  let ursprung, ts;
  it("① le tri pur : raisons nommées, chaîne entière ou rien, borne du 12.11 Berlin", () => {
    const p = plan(DOKS.filter((d) => d.vorlage.startsWith("LNW-")), { mailIds: new Set(["ln-gemailt"]), jetzt: "2026-12-12T10:00:00.000Z" });
    expect(p.ketten.flatMap((k) => k.glieder.map((g) => g.alt.id)).sort()).toEqual([...ARCHIV].sort());
    expect(p.ketten.find((k) => k.glieder.some((g) => g.alt.id === "ln-alt-b1")).glieder).toHaveLength(2);
    for (const k of p.ketten) for (const g of k.glieder) {
      expect(g.neu.zustand).toBe("archiviert");
      expect(g.neu.verlauf.at(-1)).toMatchObject({ von: g.alt.zustand, nach: "archiviert", am: "2026-12-12T10:00:00.000Z" });
    }
    const gehalten = Object.fromEntries(p.behalten.map((b) => [b.kopf.id, b.glieder.flatMap((g) => g.gruende).join(" | ")]));
    expect(gehalten["ln-offenbach"]).toMatch(/lnProjekt offenbach-g011513011/);
    expect(gehalten["ln-signiert"]).toMatch(/1 signature/);
    expect(gehalten["ln-nach-regel"]).toMatch(/après/);
    expect(gehalten["ln-grenze-nach"]).toMatch(/après/);
    expect(gehalten["ln-kette-v2"]).toMatch(/zustand « gesendet »/);
    expect(gehalten["ln-ausgabe"]).toMatch(/ausgabe/);
    expect(gehalten["ln-umlauf"]).toMatch(/umlauf/);
    expect(gehalten["ln-gemailt"]).toMatch(/mail/);
    expect(gehalten["ln-eingang"]).toMatch(/eingang/);
    expect(p.uebrige).toEqual({ gesendet: 2 });   // ln-gesendet et ln-kette-v1 (comptées ; la chaîne de v1 est gardée par v2)
    expect(gruende({ ...DOKS[0], erstelltAm: "" })).toEqual(["erstelltAm absent ou illisible — naissance non datée"]);
    expect(gruende(DOKS[0])).toEqual([]);
  });

  it("② essai à blanc : le plan imprimé (id, baustelle, zeitraum, erstelltAm), les raisons, et RIEN d'écrit", async () => {
    ursprung = await stand();
    const r = await jouer(["--welt=staging"]);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toContain("À ARCHIVER : 3 chaîne(s), 4 fiche(s)");
    expect(r.text).toContain("ln-alt-a · baustelle « 12.10-18.10.26|8 » · zeitraum 2026-10-12–2026-10-18 · erstelltAm 2026-10-12T05:00:00.000Z");
    expect(r.text).toContain("baustelle « 26.10-01.11.26|20 »");
    expect(r.text).toMatch(/= ln-offenbach .*\n\s+LN Büro/);
    expect(r.text).toContain("parti par mail");
    expect(r.text).toContain("Rien n'a été écrit (4 fiche(s) à archiver)");
    expect(await stand()).toEqual(ursprung);
  });

  it("③ refus : sans --akteur ; avec un profil hors Leitung — rien d'écrit", async () => {
    expect((await jouer(["--welt=staging", "--anwenden"])).code).toBe(2);
    const r = await jouer(["--welt=staging", "--anwenden", `--akteur=${PM}`]);
    expect(r.code).toBe(2);
    expect(r.text).toContain("n'est pas de la Leitung");
    expect(await stand()).toEqual(ursprung);
  });

  it("④ écrire (Leitung) : exactement les 4 fiches archivées par dokument_setzen, le reste intact, photo, sauvegarde, traces", async () => {
    const r = await jouer(["--welt=staging", "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    ts = /--wiederherstellen=(\S+)/.exec(r.text)[1];
    const n = await stand();
    const l = await liste();
    expect(l.map((d) => d.id)).toEqual(DOKS.map((d) => d.id));   // rien d'effacé, rien d'ajouté, même ordre
    for (const d of DOKS) {
      const x = fiche(l, d.id);
      if (ARCHIV.includes(d.id)) {
        expect(x.zustand).toBe("archiviert");
        expect(x.verlauf.at(-1)).toMatchObject({ von: d.zustand, nach: "archiviert", grund: expect.stringContaining("12.11.2026") });
        expect(x.baustelle).toBe(d.baustelle);
      } else expect(gleich(x, d), d.id).toBe(true);
    }
    expect(n.version).toBeGreaterThan(ursprung.version);
    expect(n.photos).toBe(1);
    const ev = await roh("select count(*)::int n from public.event_log where idempotenz_key like 'verlauf:ln-alt-entwuerfe-archiv-%'");
    expect(ev[0].n).toBe(4);
    expect(readdirSync(tmp, { recursive: true }).some((f) => String(f).includes("LN-ALT-ENTWUERFE-SAUVEGARDE-staging-"))).toBe(true);
  });

  it("⑤ relancer : rien à faire, aucune écriture", async () => {
    const a = await stand();
    const r = await jouer(["--welt=staging", "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toContain("Rien à faire");
    expect(await stand()).toEqual(a);
  });

  it("⑥ retour : essai à blanc sans effet, puis chaque fiche reprend son zustand d'avant ; relancé : rien", async () => {
    const a = await stand();
    const d = await jouer(["--welt=staging", `--wiederherstellen=${ts}`]);
    expect(d.code, d.text).toBe(0);
    expect(d.text).toContain("↶ ln-alt-b2");
    expect(await stand()).toEqual(a);
    const r = await jouer(["--welt=staging", `--wiederherstellen=${ts}`, "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    const l = await liste();
    for (const x of DOKS) expect(gleich(fiche(l, x.id), x), x.id).toBe(true);
    const again = await jouer(["--welt=staging", `--wiederherstellen=${ts}`, "--anwenden", `--akteur=${MASTER}`]);
    expect(again.code).toBe(0);
    expect(again.text).toContain("Rien à remettre");
  });

  it("⑦ CAS : la clé bouge entre la lecture et l'écriture → refus du bloc entier, rien d'archivé", async () => {
    vorDo = async () => { await db.exec("update public.app_state set version = version + 1 where key = 'state:dokumente'"); };
    const vor = await liste();
    const r = await jouer(["--welt=staging", "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(1);
    expect(r.text).toContain("la version de la clé a bougé");
    expect(r.text).toContain("RIEN n'est écrit");
    const l = await liste();
    expect(gleich(l, vor)).toBe(true);
    for (const id of ARCHIV) expect(fiche(l, id).zustand).not.toBe("archiviert");
  });
});
