// ============================================================
//  RÉPARATION R3 (06.11.2026) — fiches de state:dokumente écrasées par une
//  fusion automatique, v2 reconstruite depuis event_log et reposée par
//  dokument_setzen (CAS par fiche) quand elle manque aussi en ligne.
//  L'outil ENTIER sur PGlite, toutes migrations. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";
import { main, r3Abfragen, r3Werte, ausFakten } from "../../scripts/reparatur/r3-dokumente.mjs";
import { nurLesend } from "../../scripts/reparatur/_rahmen.mjs";
import { r3Plan, pfadLesen, r3Entscheiden, entscheidungKern } from "../lib/reparatur/r3Dokumente.js";

const MASTER = "00000000-0000-4000-8000-00000000d301";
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

const fiche = (id, kunde, extra = {}) => ({ id, wurzel: id, version: 1, vorlage: "PROBE-1", zustand: "Entwurf", felder: { kunde: { wert: kunde } }, verlauf: [], ...extra });
const A_V2 = fiche("dok-a", "Alt GmbH"), A_JETZT = fiche("dok-a", "Neu GmbH");
const B_V2 = fiche("dok-b", "Bleibt GmbH", { zustand: "gesendet" }), B_JETZT = fiche("dok-b", "Bleibt GmbH");
const C_JETZT = fiche("dok-c", "Spaeter GmbH");
const D_JETZT = fiche("dok-d", "Kurz GmbH");
const E = fiche("dok-e", "Unberuehrt GmbH");
//  Un chemin qui traverse une liste par id.
const F_JETZT = fiche("dok-f", "F GmbH", { verlauf: [{ id: "t0", von: "x" }, { id: "t1", von: "Neu" }] });
const F_V2 = fiche("dok-f", "F GmbH", { verlauf: [{ id: "t0", von: "x" }, { id: "t1", von: "Alt" }] });
//  Écrasée deux fois, la valeur actuelle est le DERNIER `nachher` : la v2 est le PREMIER `vorher`.
const G_JETZT = fiche("dok-g", "G2 GmbH"), G_V2 = fiche("dok-g", "G0 GmbH");
const DOKUMENTE = [A_JETZT, B_JETZT, C_JETZT, D_JETZT, E, F_JETZT, G_JETZT];
const UEBER = [
  { pfad: "[dok-a].felder.kunde.wert", vorher: JSON.stringify("Alt GmbH"), nachher: JSON.stringify("Neu GmbH") },
  { pfad: "[dok-b]", vorher: JSON.stringify(B_V2), nachher: JSON.stringify(B_JETZT) },
  { pfad: "[dok-c].felder.kunde.wert", vorher: JSON.stringify("Frueher GmbH"), nachher: JSON.stringify("Zwischen GmbH") },
  { pfad: "[dok-d].felder.kunde.wert", vorher: "\"" + "x".repeat(50) + "…", nachher: JSON.stringify("Kurz GmbH") },
  { pfad: "[dok-f].verlauf[t1].von", vorher: JSON.stringify("Alt"), nachher: JSON.stringify("Neu") },
];
const VON = "2026-10-30T07:50:00Z", BIS = "2026-10-30T08:00:00Z";
const ARGS = ["--welt=staging", `--von=${VON}`, `--bis=${BIS}`, "--erwartet=6"];
const kvFiche = async (id) => JSON.parse((await roh("select value from public.app_state where key = 'state:dokumente'"))[0].value).find((d) => d.id === id);

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "rep-r3-"));
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await roh("insert into auth.users (id, email) values ($1, 'm@r3.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole, aktiv) values ($1, 'm@r3.test', 'disposition', 'master', true)", [MASTER]);
  await roh("insert into public.app_state (key, value, version) values ('state:dokumente', $1, 20)", [JSON.stringify(DOKUMENTE)]);
  //  La ligne de dok-b porte déjà la v2 ; dok-a n'a pas de ligne qui la porte.
  await roh("insert into public.ausgangsdokumente (id, wurzel, vorlage, daten) values ('dok-b', 'dok-b', 'PROBE-1', $1::jsonb) on conflict (id) do update set daten = excluded.daten", [JSON.stringify(B_V2)]);
  const ev = (am, ueber) => roh("insert into public.event_log (am, typ, domaene, aktion, ref_text, rolle, payload) values ($1, 'verlauf', 'system', 'ausstand_automatisch_zusammengefuehrt', 'state:dokumente', 'administrator', $2::jsonb)",
    [am, JSON.stringify({ details: { key: "state:dokumente", ueberschrieben: ueber } })]);
  await ev("2026-10-30T07:53:00Z", [...UEBER.slice(0, 3), UEBER[4], { pfad: "[dok-g].felder.kunde.wert", vorher: JSON.stringify("G0 GmbH"), nachher: JSON.stringify("G1 GmbH") }]);
  await ev("2026-10-30T07:53:30Z", [UEBER[3], { pfad: "[dok-g].felder.kunde.wert", vorher: JSON.stringify("G1 GmbH"), nachher: JSON.stringify("G2 GmbH") }, { pfad: "[dok-c].felder.kunde.wert", vorher: JSON.stringify("Zwischen GmbH"), nachher: JSON.stringify("Zwischen2 GmbH") }]);
  //  hors fenêtre : ignorée
  await ev("2026-10-30T09:00:00Z", [{ pfad: "[dok-e].felder.kunde.wert", vorher: JSON.stringify("Z"), nachher: JSON.stringify("Unberuehrt GmbH") }]);
}, 600000);
afterAll(async () => { await db?.close(); rmSync(dir, { recursive: true, force: true }); });

describe("R3 · fiches écrasées, v2 reposée", { timeout: 600000 }, () => {
  let ts, rel;
  it("le plan pur : chemins, v2 reconstruite, mise de côté quand on ne sait pas", () => {
    expect(pfadLesen("[dok-a].felder.kunde.wert")).toEqual({ id: "dok-a", weg: [{ k: "felder" }, { k: "kunde" }, { k: "wert" }] });
    expect(pfadLesen("[dok-a].verlauf[t1].von")).toEqual({ id: "dok-a", weg: [{ k: "verlauf" }, { id: "t1" }, { k: "von" }] });
    expect(pfadLesen("dok-a")).toBe(null);
    const p = r3Plan({ ereignisse: [{ id: "1", payload: { details: { ueberschrieben: UEBER } } }], fichen: DOKUMENTE, zeilen: [{ id: "dok-b", daten: B_V2 }] });
    const von = Object.fromEntries(p.map((f) => [f.id, f]));
    expect(von["dok-a"]).toMatchObject({ art: "reposer", v2: A_V2 });
    expect(von["dok-b"]).toMatchObject({ art: "rien" });
    expect(von["dok-b"].grund).toMatch(/ligne ausgangsdokumente porte déjà la v2/);
    expect(von["dok-c"]).toMatchObject({ art: "beiseite" });
    expect(von["dok-c"].grund).toMatch(/changé depuis/);
    expect(von["dok-d"].grund).toMatch(/coupée/);
    const weg = r3Plan({ ereignisse: [{ id: "1", payload: { details: { ueberschrieben: UEBER.slice(0, 1) } } }], fichen: [], zeilen: [] });
    expect(weg[0]).toMatchObject({ id: "dok-a", art: "beiseite" });
    expect(weg[0].grund).toMatch(/n'est plus dans state:dokumente/);
  });

  const entscheidungen = async () => {
    const Q = r3Abfragen(VON, BIS), W = r3Werte(VON, BIS);
    const fakten = r3Entscheiden(ausFakten(await sql(null, Q.fakten)));
    const werte = r3Plan({ ereignisse: await sql(null, W.ereignisse), fichen: (await sql(null, W.fichen)).map((r) => r.fiche), zeilen: await sql(null, W.zeilen) });
    return { fakten: entscheidungKern(fakten), werte: entscheidungKern(werte) };
  };
  it("la décision sur FAITS égale la décision sur VALEURS (tous les cas)", async () => {
    const e = await entscheidungen();
    expect(e.fakten.map((f) => f.art)).toEqual(["reposer", "rien", "beiseite", "beiseite", "reposer", "reposer"]);
    expect(e.fakten).toEqual(e.werte);
  });

  it("le fichier d'essai (--abfragen) ne porte aucune valeur de fiche ni du journal", async () => {
    const daten = {};
    for (const [k, q] of Object.entries(r3Abfragen(VON, BIS))) daten[k] = await sql(null, q);
    const t = JSON.stringify(daten);
    for (const geheim of ["GmbH", "PROBE-1", "Entwurf", "gesendet"]) expect(t, geheim).not.toContain(geheim);
    expect(daten.fakten.map((f) => f.id)).toEqual(["dok-a", "dok-b", "dok-c", "dok-f", "dok-g", "dok-d"]);
  });

  it("la décision des valeurs, relue au moment d'écrire, diffère des faits : refus, rien n'est écrit", async () => {
    const tuer = async (w, q) => (/select id, version, updated_at, daten from public\.ausgangsdokumente/.test(q) ? [{ id: "dok-a", daten: A_V2 }] : sql(w, q));
    const r = await jouer([...ARGS, "--anwenden", AK], { sqlTuer: tuer, freigabe: true });
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/la décision sur les valeurs n'est pas celle des faits/);
    expect(await kvFiche("dok-a")).toEqual(A_JETZT);
  });

  it("--abfragen : la fenêtre est obligatoire, les requêtes sont des lectures", async () => {
    expect((await jouer(["--abfragen"])).code).toBe(2);
    const r = await jouer(["--abfragen", `--von=${VON}`, `--bis=${BIS}`]);
    const f = JSON.parse(r.text.split("\n").slice(1).join("\n"));
    for (const q of Object.values(f)) expect(nurLesend(q), q).toBe(true);
  });

  it("le plan sur la base, et l'essai à blanc identique ; une requête absente est un refus", async () => {
    const b = await jouer(ARGS, { sqlTuer: sql });
    expect(b.code, b.text).toBe(0);
    expect(b.text).toMatch(/journal .* : 2 ligne\(s\) \(administrator\)/);
    expect(b.text).toMatch(/\+ dok-a : v2 absente en ligne/);
    expect(b.text).toMatch(/= dok-b : la ligne ausgangsdokumente porte déjà la v2/);
    expect(b.text).toMatch(/! dok-c : MISE DE CÔTÉ pour le propriétaire/);
    expect(b.text).toMatch(/! dok-d : MISE DE CÔTÉ pour le propriétaire .*coupée/);
    expect(b.text).not.toMatch(/dok-e/);
    const daten = {};
    for (const [k, q] of Object.entries(r3Abfragen(VON, BIS))) daten[k] = await sql(null, q);
    const f = join(dir, "r3.json"); writeFileSync(f, JSON.stringify(daten));
    const a = await jouer([...ARGS, `--lesen-aus=${f}`]);
    const plan = (t) => t.split("\n").filter((l) => !/^argv :|ESSAI À BLANC/.test(l));
    expect(plan(a.text)).toEqual(plan(b.text));
    const ohne = { ...daten }; delete ohne.fakten;
    const g = join(dir, "r3-trou.json"); writeFileSync(g, JSON.stringify(ohne));
    const c = await jouer([...ARGS, `--lesen-aus=${g}`]);
    expect(c.code).toBe(2);
    expect(c.text).toMatch(/« fakten » manque/);
    const w = await jouer([...ARGS, `--lesen-aus=${f}`, "--anwenden", AK], { freigabe: true });
    expect(w.text).toMatch(/essai à blanc ; --anwenden et --pruefen y sont interdits/);
  });

  it("une fenêtre qui ne rend aucune ligne du journal : refus nommé", async () => {
    const r = await jouer(["--welt=staging", "--von=2026-10-30T06:00:00Z", "--bis=2026-10-30T07:00:00Z", "--erwartet=2"], { sqlTuer: sql });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/ne rend AUCUNE ligne du journal alors que --erwartet=2/);
    const ohne = await jouer(["--welt=staging", "--von=2026-10-30T06:00:00Z", "--bis=2026-10-30T07:00:00Z"], { sqlTuer: sql });
    expect(ohne.code).toBe(2);
    const ok = await jouer(ARGS, { sqlTuer: sql });
    expect(ok.text).toMatch(/journal 2026-10-30T07:53:00\.000Z · administrator · 5 écrasement/);
  });

  it("verrouillé dans le code ; --erwartet qui ne colle pas : refus", async () => {
    const journal = [];
    const r = await jouer([...ARGS, "--anwenden", AK], { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); } });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/verrouillé/);
    expect(journal).toEqual([]);
    const e = await jouer(["--welt=staging", `--von=${VON}`, `--bis=${BIS}`, "--erwartet=2", "--anwenden", AK], { sqlTuer: sql, freigabe: true });
    expect(e.code).toBe(2);
    expect(await kvFiche("dok-a")).toEqual(A_JETZT);
  });

  it("la fiche a bougé entre le plan et l'écriture : arrêt", async () => {
    let calls = 0;
    const tuer = async (w, q) => {
      if (/^select a\.version, e as fiche/.test(q) && calls++ === 0) {
        await roh("update public.app_state set value = $1, version = version + 1 where key = 'state:dokumente'", [JSON.stringify([fiche("dok-a", "Dritte GmbH"), B_JETZT, C_JETZT, D_JETZT, E])]);
      }
      return sql(w, q);
    };
    const r = await mitAenderung(async () => {}, () => jouer([...ARGS, "--anwenden", AK], { sqlTuer: tuer, freigabe: true }));
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/ARRÊT : dok-a a bougé depuis le plan/);
  });

  it("--anwenden (déverrouillé pour le banc) : photo, dok-a reposée par dokument_setzen, rien d'autre ne change", async () => {
    const r = await jouer([...ARGS, "--anwenden", AK], { sqlTuer: sql, freigabe: true });
    expect(r.code, r.text).toBe(0);
    ts = /--pruefen=(\S+)/.exec(r.text)[1];
    rel = r;
    expect(await kvFiche("dok-a")).toEqual(A_V2);
    for (const [id, w] of [["dok-b", B_JETZT], ["dok-c", C_JETZT], ["dok-d", D_JETZT], ["dok-e", E]]) expect(await kvFiche(id), id).toEqual(w);
    expect(await kvFiche("dok-f")).toEqual(F_V2);
    expect(await kvFiche("dok-g")).toEqual(G_V2);
    const photo = JSON.parse((await roh("select value from public.app_state where key = $1", [`backup:daten-reparatur:r3:${ts}`]))[0].value);
    expect(photo.plan.find((x) => x.id === "dok-a")).toMatchObject({ art: "reposer", aktuell: A_JETZT, v2: A_V2 });
  });

  it("après l'écriture aussi, faits et valeurs décident pareil", async () => {
    const e = await entscheidungen();
    expect(e.fakten).toEqual(e.werte);
    expect(e.fakten[0]).toMatchObject({ id: "dok-a", art: "rien" });
  });

  it("--pruefen : 0 écart ; la fiche changée depuis : listée", async () => {
    const ok = await jouer(["--welt=staging", `--pruefen=${ts}`, AK], { sqlTuer: sql });
    expect(ok.code, ok.text).toBe(0);
    expect(ok.text).toMatch(/: 0 écart\(s\) \(3 fiche/);
    const anders = await mitAenderung(async () => {
      const l = JSON.parse((await roh("select value from public.app_state where key = 'state:dokumente'"))[0].value).map((d) => (d.id === "dok-a" ? { ...d, zustand: "gesendet" } : d));
      await roh("update public.app_state set value = $1, version = version + 1 where key = 'state:dokumente'", [JSON.stringify(l)]);
    }, () => jouer(["--welt=staging", `--pruefen=${ts}`, AK], { sqlTuer: sql }));
    expect(anders.code).toBe(1);
    expect(anders.text).toMatch(/dok-a : la fiche du KV n'est pas la v2/);
    expect(anders.text).toMatch(/dok-a : dokument_lesen .* ne rend pas la v2/);
  });

  //  06.11 (coordinateur, après l'écriture prod) : (a) la ligne « Relecture »
  //  imprimée doit se JOUER telle quelle (elle oubliait --akteur : rc=2) ;
  //  (b) en prod, dokument_setzen passe par dokumente_fiches_direkt : kv_zeilen
  //  et le miroir portent la v2 tout de suite, le TEXTE de app_state suit après
  //  dokumente_blob_nachziehen (pg_cron). --pruefen lancé entre les deux rendait
  //  de faux écarts : la vérité est kv_zeilen + miroir, et c'est dit.
  it("(a) la commande de relecture imprimée se joue telle quelle", async () => {
    const ligne = /Relecture : node scripts\/reparatur\/r3-dokumente\.mjs (.+)$/m.exec(rel.text)[1];
    const z = await jouer(ligne.trim().split(/\s+/), { sqlTuer: sql });
    expect(z.text).not.toMatch(/REFUS/);
    expect(z.code, z.text).toBe(0);
  });
  //  Le texte en retard, comme en prod : sans déclencheurs (le banc pose
  //  l'état que le chemin direct laisse entre l'écriture et le rattrapage).
  //  Comme en prod (le rattrapage exige le miroir) : kv_spiegel.dokumente allumé. spiegel = null : pas de ligne au miroir ;
  //  zeileVorSeit : la ligne kv_zeilen écrite AVANT le retard déclaré.
  const retard = async ({ zeile = A_V2, spiegel = A_V2, veraltet = true, zeileVorSeit = false } = {}) => {
    await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente": "an"}'::jsonb)
      on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`);
    await roh("select public.kv_spiegel_angleichen('dokumente', true)");
    await db.exec("set local session_replication_role = replica");
    const l = JSON.parse((await roh("select value from public.app_state where key = 'state:dokumente'"))[0].value).map((d) => (d.id === "dok-a" ? A_JETZT : d));
    await roh("update public.app_state set value = $1 where key = 'state:dokumente'", [JSON.stringify(l)]);
    await roh("delete from public.kv_zeilen where schluessel = 'state:dokumente' and eintrag_id = 'dok-a'");
    if (zeile) await roh("insert into public.kv_zeilen (schluessel, teil, eintrag_id, domaene, daten) values ('state:dokumente', '', 'dok-a', 'state:dokumente', $1::jsonb)", [JSON.stringify(zeile)]);
    if (spiegel === null) await roh("delete from public.ausgangsdokumente where id = 'dok-a'");
    else await roh("update public.ausgangsdokumente set daten = $1::jsonb where id = 'dok-a'", [JSON.stringify(spiegel)]);
    if (spiegel !== null && !(await roh("select 1 from public.ausgangsdokumente where id = 'dok-a'")).length) await roh("insert into public.ausgangsdokumente (id, wurzel, vorlage, daten) values ('dok-a', 'dok-a', 'PROBE-1', $1::jsonb)", [JSON.stringify(spiegel)]);
    await roh("insert into public.dokumente_blob_stand (key, veraltet, seit) values ('state:dokumente', $1, now()) on conflict (key) do update set veraltet = excluded.veraltet, seit = excluded.seit", [veraltet]);
    if (zeileVorSeit) await roh("update public.kv_zeilen set geaendert_am = now() - interval '1 hour' where schluessel = 'state:dokumente' and eintrag_id = 'dok-a'");
  };
  it("(b) texte KV en retard (veraltet), kv_zeilen et miroir à la v2 : 0 écart, et le retard est DIT", async () => {
    const r = await mitAenderung(() => retard(), () => jouer(["--welt=staging", `--pruefen=${ts}`, AK], { sqlTuer: sql }));
    expect(r.text).toMatch(/texte de state:dokumente en retard/);
    expect(r.text).toMatch(/: 0 écart\(s\)/);
    expect(r.code, r.text).toBe(0);
  });
  it("(b) mais la vérité doit porter la v2 : kv_zeilen ou miroir faux, ou texte faux sans retard déclaré → écart", async () => {
    const z = await mitAenderung(() => retard({ zeile: A_JETZT }), () => jouer(["--welt=staging", `--pruefen=${ts}`, AK], { sqlTuer: sql }));
    expect(z.code).toBe(1);
    expect(z.text).toMatch(/dok-a : kv_zeilen n'est pas la v2/);
    //  La vérité fausse : le retard du texte n'excuse plus rien.
    expect(z.text).toMatch(/dok-a : la fiche du KV n'est pas la v2/);
    expect(z.text).not.toMatch(/en retard/);
    const sp = await mitAenderung(() => retard({ spiegel: A_JETZT }), () => jouer(["--welt=staging", `--pruefen=${ts}`, AK], { sqlTuer: sql }));
    expect(sp.code).toBe(1);
    expect(sp.text).toMatch(/dok-a : le miroir ausgangsdokumente n'est pas la v2/);
    const frisch = await mitAenderung(() => retard({ veraltet: false }), () => jouer(["--welt=staging", `--pruefen=${ts}`, AK], { sqlTuer: sql }));
    expect(frisch.code).toBe(1);
    expect(frisch.text).toMatch(/dok-a : la fiche du KV n'est pas la v2/);
    const ohne = await mitAenderung(() => retard({ zeile: null }), () => jouer(["--welt=staging", `--pruefen=${ts}`, AK], { sqlTuer: sql }));
    expect(ohne.code).toBe(1);
    expect(ohne.text).toMatch(/dok-a : aucune ligne kv_zeilen alors que le texte est déclaré en retard/);
  });
  //  06.11 (relecture du coordinateur, R3 mineurs) : une ligne miroir absente est un écart ; le retard se juge PAR FICHE.
  it("(c) miroir allumé, aucune ligne ausgangsdokumente : écart, et le retard n'excuse plus le texte", async () => {
    const r = await mitAenderung(() => retard({ spiegel: null }), () => jouer(["--welt=staging", `--pruefen=${ts}`, AK], { sqlTuer: sql }));
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/dok-a : aucune ligne au miroir ausgangsdokumente \(miroir allumé\)/);
    expect(r.text).toMatch(/dok-a : la fiche du KV n'est pas la v2/);
  });
  it("(c) retard déclaré, mais la ligne de CETTE fiche est antérieure au retard : écart (le texte devrait la porter)", async () => {
    const r = await mitAenderung(() => retard({ zeileVorSeit: true }), () => jouer(["--welt=staging", `--pruefen=${ts}`, AK], { sqlTuer: sql }));
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/dok-a : sa ligne kv_zeilen est antérieure au retard déclaré/);
    expect(r.text).toMatch(/dok-a : la fiche du KV n'est pas la v2/);
    expect(r.text).not.toMatch(/en retard \(dokumente_blob_stand/);
  });

  it("rejoué : plus rien à reposer", async () => {
    const r = await jouer([...ARGS, "--anwenden", AK], { sqlTuer: sql, freigabe: true });
    expect(r.text).toMatch(/= dok-a : (le KV|la ligne ausgangsdokumente) porte déjà la v2/);
    expect(r.text).toMatch(/Rien à reposer/);
  });
});
