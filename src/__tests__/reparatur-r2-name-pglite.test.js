// ============================================================
//  R2, DÉCISION DU COORDINATEUR (06.11.2026) — LES FICHES SANS NOM AU BLOB :
//  de la ligne vers le blob, name et email vides au blob, RIEN D'AUTRE. Mode
//  --modus=blob-aus-zeile : essai à blanc par défaut, --erwartet obligatoire,
//  --akteur pour écrire, CAS par fiche relu, photo relue ; les lignes sans
//  fiche au blob comptées, jamais touchées. L'outil ENTIER sur PGlite,
//  toutes migrations. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";
import { main, R2_ABFRAGEN } from "../../scripts/reparatur/r2-stammdaten.mjs";
import { nameAusZeileEntscheiden } from "../lib/reparatur/r2Stammdaten.js";

const MASTER = "00000000-0000-4000-8000-00000000d202";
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

const ma = (id, name, extra = {}) => ({ id, name, funktionen: ["SAS"], aktiv: true, ...extra });
//  La LIGNE (déposée par la porte de l'app).
const LIGNE = [ma("n1", "Nora Probe", { email: "n1@probe.invalid" }), ma("n2", "Olaf Probe"), ma("n3", "Paul Probe", { tel: "0101" }),
  ma("n4", "Quirin Probe"), ma("n5", ""), ma("z1", "Rita Probe"), ma("z2", "Sven Probe")];
//  Le BLOB : n1 sans nom ni email ; n2 sans nom, email REMPLI au blob et absent à la ligne (non touché, cas prod) ; n3 sans nom, tel vide au blob (hors liste : non touché) ;
//  n4 normale ; n5 sans nom, et sans ligne (la porte refuse une ligne sans nom) : de côté ; z1 z2 : lignes sans fiche au blob.
const BLOB = [ma("n1", ""), ma("n2", null, { email: "n2@blob.invalid" }), ma("n3", " ", { tel: "" }), ma("n4", "Quirin Probe"), ma("n5", "")];
const ARGS = ["--modus=blob-aus-zeile", "--welt=staging"];
const blob = async () => JSON.parse((await roh("select value from public.app_state where key = 'app:stammdaten'"))[0].value);
const blobFiche = async (id) => (await blob()).mitarbeiter.find((m) => m.id === id);
const zeilen = async () => roh("select source_key, to_jsonb(m) - 'updated_at' as r from public.mitarbeiter m where source_key is not null order by source_key");
const NAMEN = ["Nora", "Olaf", "Paul", "Quirin", "Rita", "Sven", "probe.invalid", "blob.invalid", "0101"];

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "rep-r2n-"));
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await roh("insert into auth.users (id, email) values ($1, 'm@r2n.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole, aktiv) values ($1, 'm@r2n.test', 'disposition', 'master', true)", [MASTER]);
  for (const f of LIGNE) await roh("select public.sd_fiche_ablegen($1::jsonb, 'app')", [JSON.stringify(f)]);
  await roh("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 40) on conflict (key) do update set value = excluded.value, version = 40", [JSON.stringify({ mitarbeiter: BLOB, austritte: {} })]);
}, 600000);
afterAll(async () => { await db?.close(); rmSync(dir, { recursive: true, force: true }); });

describe("R2 · blob-aus-zeile : les fiches sans nom au blob reprennent name/email de leur ligne, rien d'autre", { timeout: 600000 }, () => {
  let ts;
  it("pur : name/email vides au blob et remplis à la ligne ; hors liste non touché ; sans ligne nommée de côté ; lignes sans fiche comptées", () => {
    const tok = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { h: JSON.stringify(v), jt: v == null || v === "" ? "—" : String(v) }]));
    const e = nameAusZeileEntscheiden({ blob: [{ id: "a", ohneName: true, felder: tok({ name: "", tel: "" }) }, { id: "b", ohneName: false, felder: tok({ name: "B" }) }],
      zeilen: [{ id: "a", felder: tok({ name: "A", email: "x", tel: "1" }) }, { id: "b", felder: tok({ name: "B", email: "y" }) }, { id: "c", felder: tok({ name: "C" }) }] });
    expect(e.faelle).toEqual([expect.objectContaining({ id: "a", art: "blob_aus_zeile", felder: ["email", "name"], nichtGenommen: ["tel"] })]);
    expect(e.ohneFiche).toEqual(["c"]);
    //  La ligne sans nom, ou rien de permis à reprendre : de côté.
    const z = nameAusZeileEntscheiden({ blob: [{ id: "d", ohneName: true, felder: tok({}) }, { id: "f", ohneName: true, felder: tok({ name: "" }) }],
      zeilen: [{ id: "d", felder: tok({ name: "", email: "x" }) }, { id: "f", felder: tok({ name: "F" }) }], erlaubt: ["email"] });
    expect(z.faelle.map((f) => [f.id, f.art])).toEqual([["d", "beiseite"], ["f", "beiseite"]]);
  });

  it("le plan (essai à blanc) : n1 [email, name], n2 [name], n3 [name] (nom en blancs ; tel NON touché), n5 de côté ; 2 lignes sans fiche comptées ; aucune valeur imprimée", async () => {
    const r = await jouer([...ARGS, "--erwartet=3"], { sqlTuer: sql });
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/← ligne n1 \[email, name\]/);
    expect(r.text).toMatch(/← ligne n2 \[name\] : .*REMPLIS au blob \(la ligne ne les écrase pas\), NON touchés : email/);
    expect(r.text).toMatch(/← ligne n3 \[name\] : .*NON touchés : tel/);
    expect(r.text).toMatch(/! de côté n5 : sans nom au blob, aucune ligne en table/);
    expect(r.text).toMatch(/LIGNES SANS FICHE AU BLOB : 2 \(hors du cas/);
    expect(r.text).not.toMatch(/n4/);
    for (const n of NAMEN) expect(r.text).not.toContain(n);
  });

  it("--erwartet obligatoire et exact ; --modus inconnu : refus ; essai à blanc depuis fichier identique", async () => {
    expect((await jouer(ARGS, { sqlTuer: sql })).text).toMatch(/--erwartet=<n> est obligatoire/);
    const faux = await jouer([...ARGS, "--erwartet=2"], { sqlTuer: sql });
    expect(faux.code).toBe(2);
    expect(faux.text).toMatch(/3 fiche\(s\) à reprendre, --erwartet=2/);
    expect((await jouer(["--modus=autre", "--welt=staging"], { sqlTuer: sql })).code).toBe(2);
    const daten = {};
    for (const k of ["stand", "blob", "zeilen", "journal"]) daten[k] = await sql(null, R2_ABFRAGEN[k]);
    const f = join(dir, "r2n.json"); writeFileSync(f, JSON.stringify(daten));
    for (const n of NAMEN) expect(fs.readFileSync(f, "utf8")).not.toContain(n);
    const a = await jouer([...ARGS, "--erwartet=3", `--lesen-aus=${f}`]);
    const b = await jouer([...ARGS, "--erwartet=3"], { sqlTuer: sql });
    const plan = (t) => t.split("\n").filter((l) => !/^argv :|ESSAI À BLANC/.test(l));
    expect(plan(a.text)).toEqual(plan(b.text));
  });

  it("verrouillé dans le code ; --akteur obligatoire : refus avant toute requête", async () => {
    const journal = [];
    const r = await jouer([...ARGS, "--erwartet=3", "--anwenden", AK], { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); } });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/REPARATUR_FREIGEGEBEN = false/);
    expect(journal).toEqual([]);
    expect((await jouer([...ARGS, "--erwartet=3", "--anwenden"], { sqlTuer: sql, freigabe: true })).text).toMatch(/--akteur=<uuid> est obligatoire/);
  });

  it("la fiche a bougé au blob entre le plan et l'écriture de SA fiche : arrêt, la précédente reste écrite et c'est dit", async () => {
    let n = 0;
    const tuer = async (w, q) => {
      if (/app:stammdaten/.test(q) && /^select value, version/.test(q.trim()) && ++n === 3) {
        const v = await blob(); v.mitarbeiter = v.mitarbeiter.map((m) => (m.id === "n2" ? { ...m, aktiv: false } : m));
        await roh("update public.app_state set value = $1 where key = 'app:stammdaten'", [JSON.stringify(v)]);
      }
      return sql(w, q);
    };
    const r = await mitAenderung(async () => {}, () => jouer([...ARGS, "--erwartet=3", "--anwenden", AK], { sqlTuer: tuer, freigabe: true }));
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/ARRÊT : n2 a bougé au blob depuis le plan\. Complétées : n1\./);
  });

  it("la décision sur les valeurs, relue au moment d'écrire, diffère des empreintes : refus, rien n'est écrit", async () => {
    const tuer = async (w, q) => {
      if (/^select jsonb_build_object\('id', m\.id/.test(q.trim())) {
        await db.exec("set local session_replication_role = replica");
        await roh("update public.mitarbeiter set name = '' where source_key = 'n2'");
      }
      return sql(w, q);
    };
    const r = await mitAenderung(async () => {}, () => jouer([...ARGS, "--erwartet=3", "--anwenden", AK], { sqlTuer: tuer, freigabe: true }));
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/la décision sur les valeurs n'est pas celle des empreintes/);
    expect(r.text).not.toMatch(/photo .* écrite/);
  });

  it("une écriture CAS qui ne se pose pas est un ÉCHEC à la relecture", async () => {
    const tuer = async (w, q) => (/^update public\.app_state set value/.test(q.trim()) && q.includes("'app:stammdaten'") ? [{ key: "app:stammdaten" }] : sql(w, q));
    const r = await mitAenderung(async () => {}, () => jouer([...ARGS, "--erwartet=3", "--anwenden", AK], { sqlTuer: tuer, freigabe: true }));
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/ÉCHEC : n1 ne se relit pas comme écrite \(version 40, attendue 41\)\. Complétées : aucune/);
  });

  it("--anwenden (déverrouillé pour le banc) : n1 n2 n3 reprennent leurs champs, rien d'autre au blob ni en table ; une écriture CAS par fiche, relue", async () => {
    const avant = await blob(), zAvant = await zeilen(), vAvant = Number((await roh("select version from public.app_state where key = 'app:stammdaten'"))[0].version);
    const r = await jouer([...ARGS, "--erwartet=3", "--anwenden", AK], { sqlTuer: sql, freigabe: true });
    expect(r.code, r.text).toBe(0);
    for (const n of NAMEN) expect(r.text).not.toContain(n);
    ts = /--pruefen=(\S+)/.exec(r.text)[1];
    expect(r.text).toMatch(/n1 : \[email, name\] repris de la ligne \(app:stammdaten version 41, relue\)/);
    expect(r.text).toMatch(/n3 : \[name\] repris de la ligne \(app:stammdaten version 43, relue\)/);
    expect(Number((await roh("select version from public.app_state where key = 'app:stammdaten'"))[0].version)).toBe(vAvant + 3);
    const nach = await blob();
    expect(await blobFiche("n1")).toEqual({ ...BLOB[0], name: "Nora Probe", email: "n1@probe.invalid" });
    expect(await blobFiche("n2")).toEqual({ ...BLOB[1], name: "Olaf Probe" });
    expect(await blobFiche("n3")).toEqual({ ...BLOB[2], name: "Paul Probe" });
    //  Rien d'autre : n4, n5, l'ordre, les autres parties du blob ; et la table.
    expect(nach.mitarbeiter.map((m) => m.id)).toEqual(avant.mitarbeiter.map((m) => m.id));
    expect(nach.mitarbeiter.filter((m) => ["n4", "n5"].includes(m.id))).toEqual(avant.mitarbeiter.filter((m) => ["n4", "n5"].includes(m.id)));
    expect({ ...nach, mitarbeiter: null }).toEqual({ ...avant, mitarbeiter: null });
    expect(await zeilen()).toEqual(zAvant);
    const photo = JSON.parse((await roh("select value from public.app_state where key = $1", [`backup:daten-reparatur:r2:${ts}`]))[0].value);
    expect(photo).toMatchObject({ modus: "blob-aus-zeile", ohneFiche: 2 });
    expect(photo.faelle.map((f) => f.id)).toEqual(["n1", "n2", "n3"]);
  });

  it("--pruefen : 0 écart (la relecture imprimée se joue telle quelle) ; une fiche qui bouge ensuite : listée", async () => {
    const ok = await jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql });
    expect(ok.code, ok.text).toBe(0);
    expect(ok.text).toMatch(/blob-aus-zeile\) : 0 écart\(s\) \(3 fiche/);
    const anders = await mitAenderung(async () => {
      const v = await blob(); v.mitarbeiter = v.mitarbeiter.map((m) => (m.id === "n2" ? { ...m, name: "" } : m));
      await roh("update public.app_state set value = $1 where key = 'app:stammdaten'", [JSON.stringify(v)]);
    }, () => jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql }));
    expect(anders.code).toBe(1);
    expect(anders.text).toMatch(/n2 : la fiche du blob n'est pas celle écrite \[name\]/);
    const zeileAnders = await mitAenderung(async () => {
      await db.exec("set local session_replication_role = replica");
      await roh("update public.mitarbeiter set funktionen = '{SAS,HIBA}' where source_key = 'n1'");
    }, () => jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql }));
    expect(zeileAnders.code).toBe(1);
    expect(zeileAnders.text).toMatch(/n1 : la ligne a bougé depuis l'écriture \[funktionen\]/);
    for (const n of NAMEN) expect(anders.text).not.toContain(n);
  });

  it("rejoué : plus rien à reprendre (n5 reste de côté)", async () => {
    const r = await jouer([...ARGS, "--erwartet=0"], { sqlTuer: sql });
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/! de côté n5/);
    expect(r.text).not.toMatch(/← ligne/);
  });
});
