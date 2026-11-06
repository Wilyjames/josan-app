// ============================================================
//  RÉPARATION R2 (06.11.2026) — app:stammdaten face à la table mitarbeiter :
//  le côté le plus récent d'après le journal fait foi ; indécidable mis de
//  côté ; les fiches sans nom ne sont pas sautées. L'outil ENTIER sur
//  PGlite, toutes migrations. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";
import { main, R2_ABFRAGEN, R2_WERTE, ausHash } from "../../scripts/reparatur/r2-stammdaten.mjs";
import { nurLesend } from "../../scripts/reparatur/_rahmen.mjs";
import { ficheAusZeile } from "../data/repositories/stammdatenTabellen.js";
import { alsJournalText, letzteAussage, journalAusWerten, r2Entscheiden, r2Plan, entscheidungKern } from "../lib/reparatur/r2Stammdaten.js";

const MASTER = "00000000-0000-4000-8000-00000000d201";
let db, dir;
const AK = `--akteur=${MASTER}`;
const sql = async (_w, q) => (await db.query(q)).rows;
const roh = async (q, p) => (await db.query(q, p)).rows;
async function jouer(argv, opts) {
  const out = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a) => out.push(a.join(" ")));
  const err = vi.spyOn(console, "error").mockImplementation((...a) => out.push(`ERR ${a.join(" ")}`));
  let code;
  try { code = await main(argv, opts); } finally { log.mockRestore(); err.mockRestore(); }
  return { code, text: out.join("\n") };
}
async function mitAenderung(aendern, fn) { await db.exec("begin"); try { await aendern(); return await fn(); } finally { await db.exec("rollback"); } }

//  Des champs sensibles (inventés) : ils ne doivent jamais sortir dans le fichier d'essai.
const F10 = { id: "f10", name: "Jan Probe" };
const GEHEIM = { pin: "4711", notfallTel: "0170-9999999", steuerklasse: "3", geburtstag: "1990-01-02", kontoId: "konto-8" };
const ma = (id, name, extra = {}) => ({ id, name, funktionen: ["SAS"], aktiv: true, ...extra });
//  Ce que la LIGNE porte (déposé par sd_fiche_ablegen, la porte de l'app).
const LIGNE = [ma("f1", "Anna Probe"), ma("f2", "Bert Probe"), ma("f3", "Cora Probe"), ma("f4", "Dora Probe"),
  ma("f5", "Emil Probe"), ma("f6", "Fritz Probe"), ma("f7", "Gina Probe"), ma("f8", "Hugo Probe", GEHEIM), ma("f9", "Ida Probe")];
//  Puis les colonnes qu'on fait diverger, et ce que le BLOB porte.
const ZEILE_UPDATES = [
  ["f1", "aktiv = false"], ["f2", "funktionen = '{SAS,HIBA}'"], ["f4", "aktiv = false"],
  ["f6", "funktionen = '{SAS,LOK}'"], ["f7", "aktiv = false, funktionen = '{SAS,HIBA}'"], ["f9", "funktionen = '{SAS,HIBA}'"]];
const BLOB = [ma("f1", "Anna Probe"), ma("f2", "Bert Probe"), ma("f3", ""), ma("f4", "Dora Probe"),
  ma("f5", ""), ma("f6", "Fritz Probe"), ma("f7", "Gina Probe"), ma("f8", "Hugo Probe", { ...GEHEIM, notizLeer: null }), ma("f9", "Ida Probe"), F10];
//  f8 : `kontoId` n'a pas de colonne (la ligne le garde dans `weitere`) ; `notizLeer: null` n'existe qu'au blob (absent = null).
const J = (am, aktion, ref, nachher, feld) => ({ am, aktion, ref, nachher, feld });
const JOURNAL = [
  J("2026-10-20T08:00:00Z", "buero_fiche_geloescht", "f1", "gelöscht"),                 // f1 : la ligne (inactive) fait foi
  J("2026-10-21T08:00:00Z", "mitarbeiter_geaendert", "f2", "SAS,HIBA", "funktionen"),   // f2 : la ligne
  J("2026-10-22T08:00:00Z", "mitarbeiter_geaendert", "f3", "Cora Probe", "name"),       // f3 : la ligne (sans nom au blob)
  J("2026-10-01T08:00:00Z", "buero_fiche_geloescht", "f4", "gelöscht"),
  J("2026-10-23T08:00:00Z", "buero_fiche_wiederhergestellt", "f4", "Dora Probe"),       // f4 : le blob (actif) fait foi, plus récent
  J("2026-10-24T08:00:00Z", "mitarbeiter_geaendert", "f5", "—", "name"),                // f5 : le blob sans nom fait foi → de côté
  //  f6 : aucune ligne du journal → indécidable
  J("2026-10-25T08:00:00Z", "mitarbeiter_geaendert", "f7", "SAS", "funktionen"),        // f7 : funktionen → blob…
  J("2026-10-25T09:00:00Z", "buero_fiche_geloescht", "f7", "gelöscht"),                 //      … aktiv → ligne : côtés mêlés
  J("2026-10-26T08:00:00Z", "mitarbeiter_geaendert", "f9", "SAS,LOK", "funktionen"),    // f9 : aucun côté ne dit la valeur du journal
];
const blobFiche = async (id) => JSON.parse((await roh("select value from public.app_state where key = 'app:stammdaten'"))[0].value).mitarbeiter.find((m) => m.id === id);
const zeile = async (id) => (await roh("select name, aktiv, funktionen from public.mitarbeiter where source_key = $1", [id]))[0];

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "rep-r2-"));
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await roh("insert into auth.users (id, email) values ($1, 'm@r2.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole, aktiv) values ($1, 'm@r2.test', 'disposition', 'master', true)", [MASTER]);
  for (const f of LIGNE) await roh("select public.sd_fiche_ablegen($1::jsonb, 'app')", [JSON.stringify(f)]);
  for (const [id, set] of ZEILE_UPDATES) await roh(`update public.mitarbeiter set ${set} where source_key = $1`, [id]);
  //  f10 : une fiche SANS aktiv ni funktionen au blob ; sa ligne garde aktiv = false et des funktionen (cas de la prod, 06.11).
  await roh("select public.sd_fiche_ablegen($1::jsonb, 'app')", [JSON.stringify(F10)]);
  await roh("update public.mitarbeiter set aktiv = false, funktionen = '{SAS,HIBA,LOK}' where source_key = 'f10'");
  await roh("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 30) on conflict (key) do update set value = excluded.value, version = 30", [JSON.stringify({ mitarbeiter: BLOB, austritte: {} })]);
  for (const j of JOURNAL) await roh("insert into public.event_log (am, typ, domaene, aktion, ref_text, nachher, payload) values ($1, 'verlauf', 'stammdaten', $2, $3, $4, $5::jsonb)",
    [j.am, j.aktion, j.ref, j.nachher, JSON.stringify({ details: j.feld ? { feld: j.feld } : {} })]);
}, 600000);
afterAll(async () => { await db?.close(); rmSync(dir, { recursive: true, force: true }); });

describe("R2 · blob ou ligne : le journal tranche", { timeout: 600000 }, () => {
  let ts;
  it("pur : le texte du journal, la dernière aussée par champ", () => {
    expect([alsJournalText(""), alsJournalText(["SAS", "HIBA"]), alsJournalText([]), alsJournalText(true)]).toEqual(["—", "SAS,HIBA", "—", "true"]);
    const j = journalAusWerten(JOURNAL.map((x, i) => ({ id: String(i), am: x.am, aktion: x.aktion, ref_text: x.ref, nachher: x.nachher, payload: { details: x.feld ? { feld: x.feld } : {} } })));
    expect(letzteAussage(j, "f4", "aktiv")).toMatchObject({ aktion: "buero_fiche_wiederhergestellt", nachher: "true" });
    expect(letzteAussage(j, "f6", "funktionen")).toBe(null);
  });

  const entscheidungen = async () => {
    const hash = r2Entscheiden(ausHash(await sql(null, R2_ABFRAGEN.blob), await sql(null, R2_ABFRAGEN.zeilen), await sql(null, R2_ABFRAGEN.journal)));
    const sd = JSON.parse((await sql(null, R2_WERTE.blob))[0].value);
    const werte = r2Plan({ blob: sd.mitarbeiter, zeilen: (await sql(null, R2_WERTE.zeilen)).map((x) => x.r), journal: await sql(null, R2_WERTE.journal) });
    return { hash: entscheidungKern(hash), werte: entscheidungKern(werte) };
  };
  it("la décision sur EMPREINTES égale la décision sur VALEURS (tous les cas)", async () => {
    const e = await entscheidungen();
    expect(e.hash.length).toBe(8);
    expect(e.hash).toEqual(e.werte);
  });

  it("le fichier d'essai (--abfragen) ne porte aucune valeur : ni nom, ni pin, ni téléphone", async () => {
    const daten = {};
    for (const [k, q] of Object.entries(R2_ABFRAGEN)) daten[k] = await sql(null, q);
    const t = JSON.stringify(daten);
    for (const geheim of ["4711", "0170-9999999", "1990-01-02", "Probe", "SAS", "HIBA"]) expect(t, geheim).not.toContain(geheim);
    expect(daten.blob.find((b) => b.id === "f8").felder.pin.h).toMatch(/^[0-9a-f]{32}$/);
  });

  it("la décision des valeurs, relue au moment d'écrire, diffère des empreintes : refus, rien n'est écrit", async () => {
    const tuer = async (w, q) => (/nachher, payload from public\.event_log/.test(q) ? [] : sql(w, q));
    const vorher = await roh("select key, version from public.app_state order by key");
    const r = await jouer(["--welt=staging", "--anwenden", AK], { sqlTuer: tuer, freigabe: true });
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/la décision sur les valeurs n'est pas celle des empreintes/);
    expect(await roh("select key, version from public.app_state order by key")).toEqual(vorher);
  });

  it("f10 : l'app lit la ligne comme le blob (ficheAusZeile ignore les colonnes hors getragene_felder)", async () => {
    const row = (await sql(null, R2_WERTE.zeilen)).map((x) => x.r).find((r) => r.source_key === "f10");
    expect(row.aktiv).toBe(false);
    expect(row.funktionen).toEqual(["SAS", "HIBA", "LOK"]);
    expect(ficheAusZeile(row)).toEqual(F10);
  });

  it("--abfragen : lecture seule", async () => {
    const r = await jouer(["--abfragen"]);
    const f = JSON.parse(r.text.split("\n").slice(1).join("\n"));
    expect(Object.keys(f)).toEqual(Object.keys(R2_ABFRAGEN));
    for (const q of Object.values(f)) expect(nurLesend(q), q).toBe(true);
  });

  it("le plan : 8 fiches divergent, sans nom comprises ; chacune avec sa source ; les valeurs ne s'impriment pas", async () => {
    const r = await jouer(["--welt=staging", "--erwartet=9"], { sqlTuer: sql });
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/FICHES QUI DIVERGENT : 8 \(dont 2 sans nom au blob, comptées\)/);
    expect(r.text).toMatch(/→ blob\s+f1 \[aktiv\]/);
    expect(r.text).toMatch(/→ blob\s+f2 \[funktionen\]/);
    expect(r.text).toMatch(/→ blob\s+f3 \[name\] \(sans nom au blob\)/);
    expect(r.text).toMatch(/→ ligne\s+f4 \[aktiv\]/);
    expect(r.text).toMatch(/! de côté f5 \[name\] \(sans nom au blob\) : le blob fait foi mais n'a pas de nom/);
    expect(r.text).toMatch(/! de côté f6 \[funktionen\] : indécidable : funktionen \(aucune ligne du journal/);
    expect(r.text).toMatch(/! de côté f7 \[aktiv, funktionen\] : les champs ne font pas foi du même côté/);
    expect(r.text).toMatch(/! de côté f9 \[funktionen\] : indécidable : funktionen \(aucun côté ne dit la valeur du journal\)/);
    expect(r.text).toMatch(/COLONNES QUE LA FICHE NE PORTE PAS .* : 1 fiche/);
    expect(r.text).toMatch(/\? f10 \[aktiv \(colonne aktiv\), funktionen \(colonne funktionen\)\] : l'app \(ficheAusZeile, l'écran\) lit la fiche SANS ce champ/);
    expect(r.text).toMatch(/TOTAL \(fiches qui divergent ∪ colonnes hors fiche\) : 9/);
    expect(r.text).not.toMatch(/f8/);
    expect(r.text).not.toMatch(/Probe/);
  });

  it("essai à blanc identique ; une requête absente est un refus ; --erwartet faux : refus", async () => {
    const daten = {};
    for (const [k, q] of Object.entries(R2_ABFRAGEN)) daten[k] = await sql(null, q);
    const f = join(dir, "r2.json"); writeFileSync(f, JSON.stringify(daten));
    const a = await jouer(["--welt=staging", `--lesen-aus=${f}`]);
    const b = await jouer(["--welt=staging"], { sqlTuer: sql });
    const plan = (t) => t.split("\n").filter((l) => !/^argv :|ESSAI À BLANC/.test(l));
    expect(a.code).toBe(0);
    expect(plan(a.text)).toEqual(plan(b.text));
    const ohne = { ...daten }; delete ohne.journal;
    const g = join(dir, "r2-trou.json"); writeFileSync(g, JSON.stringify(ohne));
    expect((await jouer(["--welt=staging", `--lesen-aus=${g}`])).text).toMatch(/« journal » manque/);
    expect((await jouer(["--welt=staging", "--erwartet=6", "--anwenden", AK], { sqlTuer: sql, freigabe: true })).code).toBe(2);
    const w = await jouer(["--welt=staging", `--lesen-aus=${f}`, "--anwenden", AK], { freigabe: true });
    expect(w.text).toMatch(/essai à blanc ; --anwenden et --pruefen y sont interdits/);
  });

  it("verrouillé dans le code : refus avant toute requête", async () => {
    const journal = [];
    const r = await jouer(["--welt=staging", "--anwenden", AK], { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); } });
    expect(r.code).toBe(2);
    expect(journal).toEqual([]);
  });

  it("--anwenden (déverrouillé pour le banc) : la ligne de f4 reçoit le blob, le blob reçoit f1 f2 f3 ; f5 f6 f7 intactes", async () => {
    const vorher = { f5: [await blobFiche("f5"), await zeile("f5")], f6: [await blobFiche("f6"), await zeile("f6")], f7: [await blobFiche("f7"), await zeile("f7")], f9: [await blobFiche("f9"), await zeile("f9")] };
    const r = await jouer(["--welt=staging", "--erwartet=9", "--anwenden", AK], { sqlTuer: sql, freigabe: true });
    expect(r.code, r.text).toBe(0);
    ts = /--pruefen=(\S+)/.exec(r.text)[1];
    expect(await zeile("f4")).toMatchObject({ aktiv: true });
    expect(await blobFiche("f1")).toMatchObject({ aktiv: false });
    expect(await blobFiche("f2")).toMatchObject({ funktionen: ["SAS", "HIBA"] });
    expect(await blobFiche("f3")).toMatchObject({ name: "Cora Probe" });
    for (const id of ["f5", "f6", "f7", "f9"]) expect([await blobFiche(id), await zeile(id)], id).toEqual(vorher[id]);
    expect(Number((await roh("select version from public.app_state where key = 'app:stammdaten'"))[0].version)).toBe(31);
    //  06.11 (relecture du coordinateur) : l'akteur dans la photo, et la trace au Verlauf par la porte (event_log).
    expect(JSON.parse((await roh("select value from public.app_state where key = $1", [`backup:daten-reparatur:r2:${ts}`]))[0].value).von).toBe(MASTER);
    const ev = await roh("select akteur::text as akteur, ref_text from public.event_log where aktion = 'daten_reparatur_r2'");
    expect(ev.map((e) => e.akteur)).toEqual([MASTER]);
    expect(JSON.parse(ev[0].ref_text)).toEqual({ zeilen: ["f4"], blob: ["f1", "f2", "f3"] });
  });

  it("--pruefen : 0 écart ; une fiche qui rediverge : listée", async () => {
    const ok = await jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql });
    expect(ok.code, ok.text).toBe(0);
    expect(ok.text).toMatch(/: 0 écart\(s\) \(4 fiche/);
    const anders = await mitAenderung(() => roh("update public.mitarbeiter set aktiv = false where source_key = 'f4'"),
      () => jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql }));
    expect(anders.code).toBe(1);
    expect(anders.text).toMatch(/f4 : blob et ligne divergent encore \[aktiv\]/);
  });

  it("après l'écriture aussi, empreintes et valeurs décident pareil", async () => {
    const e = await entscheidungen();
    expect(e.hash).toEqual(e.werte);
  });

  it("rejoué : il ne reste que les 4 fiches de côté", async () => {
    const r = await jouer(["--welt=staging"], { sqlTuer: sql });
    expect(r.text).toMatch(/FICHES QUI DIVERGENT : 4/);
    expect(r.text).toMatch(/0 ligne\(s\) et 0 fiche\(s\) du blob à réécrire ; 4 de côté/);
  });
});
