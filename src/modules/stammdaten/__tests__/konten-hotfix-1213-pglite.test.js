// ============================================================
//  Z1 HOTFIX 5 (13.12.2026) — 20261213680000_konten_hotfix_akte_verknuepfen, sur l'arbre ENTIER
//  des migrations (PGlite), droits de PRODUCTION (monde m2-s-droits).
//   ① le fichier : additif (aucune table, aucun DELETE), inverse sans effacement
//   ② la porte : seul le droit d'inviter (Verwaltung, Administrator, Geschäftsführung) entre ;
//      Mitarbeiter, profils sans le droit, compte désactivé, anonyme : 42501
//   ③ « Mit Akte verknüpfen » : l'orphelin reçoit mitarbeiter_id (= la clé que l'app lit) ET
//      mitarbeiter_uuid ; Verlauf (qui, quand, vorher, nachher) ; puis le VRAI chemin du client —
//      la ligne lue par ficheAusZeile, eigeneAkte, maStartZiel, weltFuerMa — lui donne son nom et
//      ses Schichten ; côté serveur eigene_mitarbeiter_id() rend sa fiche
//   ④ refus : fiche qui a déjà un compte (par id, par e-mail), compte déjà relié, fiche sortie,
//      fiche inconnue, compte Disposition
//   ⑤ « Konto deaktivieren » : le second compte d'une fiche → aktiv=false ; jamais le dernier ;
//      jamais soi-même ; aucune ligne supprimée
//   ⑥ inverse : les fonctions retirées, les données intactes ; la migration se rejoue
//  DONNÉES INVENTÉES : aucun nom réel, aucune adresse réelle (domaine .test).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { ficheAusZeile } from "../../../data/repositories/stammdatenTabellen.js";
import { eigeneAkte, maStartZiel } from "../../../lib/profil-laden.js";
import { weltFuerMa } from "../../einsatzsteuerung/planSenden.js";
import { wKey } from "../../bestaetigung/logic.js";
import { appAkte, kontenPruefung } from "../kontenHotfix1213.js";

const MIGRATION = "20261213680000_konten_hotfix_akte_verknuepfen.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const ohneKommentar = (s) => s.replace(/--[^\n]*/g, "");

const U = (n) => `00000000-0000-4000-8000-0000686800${String(n).padStart(2, "0")}`;
const KTO = { waise: U(1), doppelA: U(2), doppelB: U(3), perKey: U(4), perMail: U(5), dispo: U(6) };
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const ma = async (sk) => (await eins("select id from public.mitarbeiter where source_key = $1", [sk])).id;
const profil = (id) => eins("select id, email, role, mitarbeiter_id, mitarbeiter_uuid, aktiv from public.profiles where id = $1", [id]);
const rpc = (wer, sql, p) => als(db, wer, () => db.query(sql, p));
const verknuepfen = (wer, konto, akte) => code(rpc(wer, "select public.konto_akte_verknuepfen($1, $2) r", [konto, akte]));
const deaktivieren = (wer, konto) => code(rpc(wer, "select public.konto_zweitkonto_deaktivieren($1) r", [konto]));
const meldung = async (wer, sql, p) => { try { await rpc(wer, sql, p); return "ok"; } catch (e) { return String(e.message); } };
// les fiches comme le client les lit (la ligne → ficheAusZeile, l'id = source_key)
// (to_jsonb : les dates en texte, comme PostgREST les rend)
const clientAkten = async () => (await q("select to_jsonb(m) j from public.mitarbeiter m where deleted_at is null order by name")).map((r) => ficheAusZeile(r.j)).filter(Boolean);
// (les comptes de CE banc : le monde m2-s-droits porte aussi ses deux comptes Mitarbeiter sans fiche)
const clientKonten = async () => (await q("select id, email, role, mitarbeiter_id, mitarbeiter_uuid, aktiv, name from public.profiles where email like '%@khf.test' order by email"))
  .map((p) => ({ ...p, confirmed: true }));

beforeAll(async () => {
  db = await weltAufbauen();
  const akten = [
    ["Kira Testfeld", "khf-a", "kira.testfeld@khf.test", null],
    ["Lenz Probewald", "khf-b", "lenz.probewald@khf.test", null],
    ["Mira Beispielhof", "khf-c", "mira.beispielhof@khf.test", null],
    ["Nico Musterbach", "khf-d", "nico.musterbach@khf.test", null],
    ["Olga Erfundenau", "khf-e", "olga.erfundenau@khf.test", null],
    ["Paul Ausgeschieden", "khf-f", "paul.ausgeschieden@khf.test", "2026-01-31"],
  ];
  for (const [name, sk, email, austritt] of akten)
    await q("insert into public.mitarbeiter (name, source_key, email, austritt) values ($1, $2, $3, $4)", [name, sk, email, austritt]);
  const konto = async (id, email, role, ref) => {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, email]);
    await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, $2, $3, $4, $5)",
      [id, email, role, role === "disposition" ? "plan" : null, ref]);
  };
  await konto(KTO.waise, "waise.konto@khf.test", "mitarbeiter", "geloescht-0815");   // id ohne Akte, E-Mail ohne Akte
  await konto(KTO.doppelA, "lenz.alt@khf.test", "mitarbeiter", "khf-b");
  await konto(KTO.doppelB, "lenz.neu@khf.test", "mitarbeiter", "khf-b");             // zweites Konto derselben Akte
  await konto(KTO.perKey, "mira.beispielhof@khf.test", "mitarbeiter", "khf-c");     // über source_key verknüpft
  await konto(KTO.perMail, "olga.erfundenau@khf.test", "mitarbeiter", null);       // nur über E-Mail
  await konto(KTO.dispo, "dispo.ohne@khf.test", "disposition", null);
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("① le fichier", () => {
  it("additif : aucune table, aucun DELETE/TRUNCATE/DROP de données ; RLS sans objet (fonctions SECURITY DEFINER, search_path fixé)", () => {
    const s = ohneKommentar(MIG).toLowerCase();
    expect(s).not.toMatch(/\bcreate table\b|\balter table\b|\bdelete from\b|\btruncate\b|\bdrop (table|column|policy)\b/);
    expect((s.match(/security definer/g) || []).length).toBe(4);
    expect((s.match(/set search_path = public, pg_temp/g) || []).length).toBe(4);
    for (const f of ["konto_akte_verknuepfen(uuid, text)", "konto_zweitkonto_deaktivieren(uuid)"])
      expect(s).toContain(`revoke all on function public.${f} from public, anon;`);
  });
  it("inverse : ne retire que les quatre fonctions, n'efface aucune ligne", () => {
    const s = ohneKommentar(INV).toLowerCase();
    expect(s).not.toMatch(/\bdelete\b|\btruncate\b|\bupdate\b|\bdrop table\b/);
    expect((s.match(/drop function if exists/g) || []).length).toBe(4);
  });
});

describe("② la porte (droit sonder.mitarbeiter_einladen, compte Disposition actif)", () => {
  it("Mitarbeiter, profils sans le droit, compte désactivé, anonyme → refus ; le compte reste orphelin", async () => {
    for (const wer of ["ma", "lohn", "material", "fuhrpark", "inaktiv", "anon"])
      expect([wer, await verknuepfen(wer, KTO.waise, "khf-d")]).toEqual([wer, "42501"]);
    expect((await profil(KTO.waise)).mitarbeiter_uuid).toBeNull();
  });
  it("le refus de droit ne dit qu'un mot court (le client le traduit)", async () => {
    expect(await meldung("lohn", "select public.konto_akte_verknuepfen($1, $2)", [KTO.waise, "khf-d"])).toBe("keine_berechtigung");
  });
});

describe("③ « Mit Akte verknüpfen » — l'orphelin trouve sa fiche", () => {
  it("avant : le client ne lui trouve aucune fiche (keine_akte : sans nom, sans Schichten) ; l'écran le classe orphelin", async () => {
    const akten = await clientAkten();
    const p = await profil(KTO.waise);
    expect(eigeneAkte({ mitarbeiterId: p.mitarbeiter_id, email: p.email, mitarbeiter: akten })).toBeNull();
    expect(maStartZiel({ role: p.role, mitarbeiterId: p.mitarbeiter_id, email: p.email, mitarbeiter: akten })).toEqual({ ziel: "keine_akte", name: null });
    const pr = kontenPruefung({ konten: await clientKonten(), mitarbeiter: akten, heute: "2026-12-13" });
    expect(pr.verwaist.map((x) => x.id)).toEqual([KTO.waise]);
    expect(pr.freieAkten.map((m) => m.id)).toEqual(["khf-a", "khf-d"]);   // B, C, E ont un compte ; F est sortie
    expect(pr.ohneZugang.map((m) => m.id)).toEqual(["khf-a", "khf-d"]);
    expect(pr.doppelt.map((g) => [g.akte.id, g.konten.map((k) => k.id).sort()])).toEqual([["khf-b", [KTO.doppelA, KTO.doppelB].sort()]]);
  });
  it("Verwaltung relie : mitarbeiter_id = la clé lue par l'app, mitarbeiter_uuid = la fiche", async () => {
    const r = await als(db, "verwaltung", () => db.query("select public.konto_akte_verknuepfen($1, $2) r", [KTO.waise, "khf-d"]));
    const d = await ma("khf-d");
    expect(r.rows[0].r).toMatchObject({ profil: KTO.waise, mitarbeiter_id: "khf-d", mitarbeiter_uuid: d, name: "Nico Musterbach",
      vorher: { mitarbeiter_id: "geloescht-0815", mitarbeiter_uuid: null } });
    expect(await profil(KTO.waise)).toMatchObject({ mitarbeiter_id: "khf-d", mitarbeiter_uuid: d, aktiv: true });
  });
  it("Verlauf : qui (compte et nom), quand, vorher, nachher — domaine zugaenge", async () => {
    const v = await eins(`select akteur, akteur_name, am, domaene, aktion, vorher, nachher, ref_text, payload from public.event_log
                          where aktion = 'konto_mit_akte_verknuepft' order by id desc limit 1`);
    expect(v.akteur).toBe(KONTEN.verwaltung.sub);
    expect(v.akteur_name).toBeTruthy();
    expect(v.am).toBeTruthy();
    expect(v.domaene).toBe("zugaenge");
    expect(v.vorher).toContain("ohne Personalakte");
    expect(v.nachher).toContain("Nico Musterbach");
    expect(JSON.parse(v.ref_text)).toEqual({ userId: KTO.waise, akte: await ma("khf-d") });
    expect(v.payload.details.nachher).toEqual({ mitarbeiter_id: "khf-d", mitarbeiter_uuid: await ma("khf-d") });
  });
  it("après, le VRAI chemin du client : eigeneAkte → la fiche, maStartZiel → « ma » avec son nom", async () => {
    const akten = await clientAkten();
    const p = await profil(KTO.waise);
    expect(eigeneAkte({ mitarbeiterId: p.mitarbeiter_id, email: p.email, mitarbeiter: akten })).toEqual({ id: "khf-d", name: "Nico Musterbach" });
    expect(maStartZiel({ role: p.role, mitarbeiterId: p.mitarbeiter_id, email: p.email, mitarbeiter: akten })).toEqual({ ziel: "ma", name: "Nico Musterbach" });
    expect(appAkte(p, akten)).toEqual({ id: "khf-d", name: "Nico Musterbach" });
  });
  it("après : ses Schichten — la case portée à son nom et à sa maId reste la sienne (weltFuerMa, maId de la session)", async () => {
    const akten = await clientAkten();
    const p = await profil(KTO.waise);
    const ich = eigeneAkte({ mitarbeiterId: p.mitarbeiter_id, email: p.email, mitarbeiter: akten });
    const leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
    const zelle = { funktion: "SAKRA", gemeldet: "Nico Musterbach", abgerechnet: "", maId: "khf-d", auto: "" };
    const welt = { stammdaten: { mitarbeiter: akten }, weeks: [{ tag: "2026-W51", monday: "2026-12-14",
      blocks: [{ name: "Baustelle Erfunden", days: Array(7).fill({}), pers: [{ perDay: [zelle, leer, leer, leer, leer, leer, leer] }] }] }] };
    const sicht = weltFuerMa(welt, ich.name, { [wKey("2026-W51", ich.name)]: "2026-12-12T10:00:00.000Z" }, "2026-12-13", ich.id);
    expect(sicht.weeks[0].blocks[0].pers[0].perDay[0]).toMatchObject({ gemeldet: "Nico Musterbach", maId: "khf-d" });
    // avant (keine_akte) : ni nom ni maId de session — la vue Mitarbeiter ne s'ouvre pas, aucune case n'est à lui
    expect(weltFuerMa(welt, null, {}, "2026-12-13", null)).toBe(welt);
  });
  it("après, côté serveur : eigene_mitarbeiter_id() rend sa fiche (confirmations de Schicht, RLS « eigene »)", async () => {
    const r = await (async () => {
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KTO.waise, role: "authenticated" })]);
      await db.exec("set role authenticated");
      try { return (await db.query("select public.eigene_mitarbeiter_id() r")).rows[0].r; }
      finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
    })();
    expect(r).toBe(await ma("khf-d"));
  });
  it("l'écran ne le classe plus orphelin ; la fiche D n'est plus « ohne App-Zugang »", async () => {
    const pr = kontenPruefung({ konten: await clientKonten(), mitarbeiter: await clientAkten(), heute: "2026-12-13" });
    expect(pr.verwaist).toEqual([]);
    expect(pr.ohneZugang.map((m) => m.id)).toEqual(["khf-a"]);
  });
});

describe("④ les refus", () => {
  it("fiche qui a déjà un compte (par id, par e-mail), compte déjà relié, fiche sortie, fiche inconnue, compte Disposition", async () => {
    await q("insert into auth.users (id, email) values ($1, $2)", [U(9), "zweite.waise@khf.test"]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id) values ($1, $2, 'mitarbeiter', 'nirgends-1')", [U(9), "zweite.waise@khf.test"]);
    const m = (k, a) => meldung("verwaltung", "select public.konto_akte_verknuepfen($1, $2)", [k, a]);
    expect(await m(U(9), "khf-b")).toBe("akte_hat_konto");       // deux comptes par id
    expect(await m(U(9), "khf-c")).toBe("akte_hat_konto");       // compte par source_key
    expect(await m(U(9), "khf-e")).toBe("akte_hat_konto");       // compte par e-mail seulement
    expect(await m(U(9), "khf-d")).toBe("akte_hat_konto");       // vient d'être reliée
    expect(await m(U(9), "khf-f")).toBe("akte_ausgetreten");
    expect(await m(U(9), "khf-zz")).toBe("akte_unbekannt");
    expect(await m(KTO.perKey, "khf-a")).toBe("schon_verknuepft");
    expect(await m(KTO.dispo, "khf-a")).toBe("kein_ma_konto");
    expect(await m(U(9), "")).toBe("eingabe");
    expect(await profil(U(9))).toMatchObject({ mitarbeiter_id: "nirgends-1", mitarbeiter_uuid: null });
  });
  it("Administrator (master) passe la porte aussi", async () => {
    expect(await verknuepfen("master", U(9), "khf-a")).toBe("ok");
    expect((await profil(U(9))).mitarbeiter_uuid).toBe(await ma("khf-a"));
  });
});

describe("⑤ « Konto deaktivieren » — le second compte d'une fiche", () => {
  it("droits : refus hors du droit d'inviter", async () => {
    for (const wer of ["ma", "lohn", "inaktiv", "anon"]) expect([wer, await deaktivieren(wer, KTO.doppelB)]).toEqual([wer, "42501"]);
    expect((await profil(KTO.doppelB)).aktiv).toBe(true);
  });
  it("Verwaltung désactive le second compte (aktiv=false, Verlauf) ; aucune ligne supprimée", async () => {
    const vor = (await eins("select count(*)::int n from public.profiles")).n;
    expect(await deaktivieren("verwaltung", KTO.doppelB)).toBe("ok");
    expect(await profil(KTO.doppelB)).toMatchObject({ aktiv: false, mitarbeiter_id: "khf-b" });
    expect((await eins("select count(*)::int n from public.profiles")).n).toBe(vor);
    const v = await eins("select akteur, vorher, nachher, grund from public.event_log where aktion = 'zugang_deaktiviert' order by id desc limit 1");
    expect(v).toMatchObject({ akteur: KONTEN.verwaltung.sub, vorher: "aktiv", nachher: "inaktiv" });
    expect(v.grund).toContain("Lenz Probewald");
  });
  it("jamais le dernier compte actif d'une fiche, jamais un compte sans fiche double, jamais soi-même", async () => {
    const m = (k) => meldung("verwaltung", "select public.konto_zweitkonto_deaktivieren($1)", [k]);
    expect(await m(KTO.doppelA)).toBe("kein_zweitkonto");
    expect(await m(KTO.perKey)).toBe("kein_zweitkonto");
    expect(await m(KTO.doppelB)).toBe("schon_inaktiv");
    expect(await m(KTO.dispo)).toBe("kein_ma_konto");
    expect(await m(KONTEN.verwaltung.sub)).toBe("eigenes_konto");
    expect((await profil(KTO.doppelA)).aktiv).toBe(true);
  });
  it("l'écran ne montre plus de double", async () => {
    const pr = kontenPruefung({ konten: await clientKonten(), mitarbeiter: await clientAkten(), heute: "2026-12-13" });
    expect(pr.doppelt).toEqual([]);
  });
});

describe("⑥ l'inverse", () => {
  it("retire les fonctions, laisse les données ; la migration se rejoue", async () => {
    const vor = await q("select id, mitarbeiter_id, mitarbeiter_uuid, aktiv from public.profiles order by id");
    await db.exec(INV);
    for (const f of ["konto_akte_verknuepfen(uuid,text)", "konto_zweitkonto_deaktivieren(uuid)", "konten_hotfix_akte_von(uuid)", "konten_hotfix_garde()"])
      expect((await eins("select to_regprocedure($1) r", [`public.${f}`])).r).toBeNull();
    expect(await q("select id, mitarbeiter_id, mitarbeiter_uuid, aktiv from public.profiles order by id")).toEqual(vor);
    await db.exec(MIG);
    expect((await eins("select to_regprocedure('public.konto_akte_verknuepfen(uuid,text)') r")).r).not.toBeNull();
  });
});
