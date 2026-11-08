// ============================================================
//  OKT-UMSCHLÜSSELN · ÉCHEC PARTIEL AU STAGING (06.11.2026) — L'ORDRE DES
//  ÉCRITURES, L'ESSAI À BLANC CÔTÉ SERVEUR, LE RETOUR COMPLET.
//
//  Au staging (semaine 28.09), l'outil a écrit plan:week, les tables et la
//  plupart des magasins recalés, puis state:tankbelegzuordnung a été refusée
//  (23514, trg_10_tankbeleg_freigabe) : le déclencheur juge le rattachement
//  « tag|bi » contre la valeur EN PLACE de state:fuelreq, que l'outil n'avait
//  pas encore recalée (WERT_FAMILIEN met tankbeleg avant fuelreq).
//
//  Ce banc, sur PGlite avec TOUTES les migrations (le vrai déclencheur) :
//   ① le Kasten d'un Tankbeleg change de rang : --anwenden écrit fuelreq
//     AVANT tankbelegzuordnung, et tout passe ;
//   ② un refus du serveur qu'aucun plan ne prévoit : l'essai à blanc (toutes
//     les écritures dans une transaction annulée) l'attrape AVANT la photo,
//     et rien n'est écrit ;
//   ③ le retour après une écriture complète remet le KV ET plan_wochen /
//     plan_bloecke, dans l'ordre que le déclencheur accepte ;
//   ④ le cas du staging : une écriture coupée au milieu (tankbeleg refusée
//     après l'essai) ; le retour depuis la photo remet tout.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as XLSX from "xlsx";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";
import { packWeek } from "../lib/woche.js";
import { planTabellenSchreiben } from "../../scripts/dispo/plan-tabellen.mjs";
import { main, probeLaufen } from "../../scripts/dispo/woche-ersetzen.mjs";

const MASTER = "00000000-0000-4000-8000-00000000c701";
const TAG = "12.10-18.10.26";
let db, dir, xlsx, xlsx3;
const sql = async (_w, q) => (await db.query(q)).rows;
//  La porte des cas : chaque requête dans son point de sauvegarde, comme une
//  requête de l'API Management est sa propre transaction ; une requête refusée
//  n'emporte pas la transaction du cas (annulée à la fin, elle).
let spN = 0;
const sqlSp = async (w, q) => {
  const sp = `okt_sp_${++spN}`;
  await db.exec(`savepoint ${sp}`);
  try { const r = await sql(w, q); await db.exec(`release savepoint ${sp}`); return r; }
  catch (e) { await db.exec(`rollback to savepoint ${sp}`); await db.exec(`release savepoint ${sp}`); throw e; }
};
const roh = async (q, p) => (await db.query(q, p)).rows;

//  Le classeur : Sued (Yann) PUIS Nord (Zora). En base, Nord est le Kasten 0.
function klassor(pfad) {
  const kopf = [], leer = [], abw = [], kSued = [], pYann = [], kNord = [], pZora = [];
  for (let d = 0; d < 7; d++) {
    kopf.push(46307 + d, "", ["MO", "DI", "MI", "DO", "FR", "SA", "SO"][d], "", "Gemeldet als", "Abgerechnet als");
    leer.push("", "", "", "", "", "");
    abw.push(d === 0 ? "Mitarbeiter Abwesendheit" : "", "", "", "", "", "");
    kSued.push(...(d < 2 ? ["Probe Sued", "LN", "LO", "RE", "07:00-15:00", "Kunde Sued"] : ["", "", "", "", "", ""]));
    pYann.push(...(d < 2 ? ["HIBA", "", "", "", "Yann Probe", "Yann Probe"] : ["", "", "", "", "", ""]));
    kNord.push(...(d < 2 ? ["Probe Nord", "LN", "LO", "RE", "06:00-14:00", "Kunde Nord"] : ["", "", "", "", "", ""]));
    pZora.push(...(d < 2 ? ["HIBA", "", "", "", "Zora Erfunden", "Zora Erfunden"] : ["", "", "", "", "", ""]));
  }
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([kopf, leer, abw, kSued, pYann, leer, kNord, pZora]), "12.10.26-18.10.26");
  writeFileSync(pfad, XLSX.write(wb, { type: "buffer", bookType: "xlsx" }));
}
//  Le cas du staging (06.11, 2e essai) : un 3e Kasten « Probe West » (Wim,
//  lundi) dont la Schicht disparaît ; le classeur le garde un mercredi et le
//  met EN TÊTE. Son Tankbeleg suit le chantier par le nom (|2 → |0), mais la
//  Freigabe de sa demande (la Schicht du lundi) est coupée.
function klassor3(pfad) {
  const kopf = [], leer = [], abw = [], kWest = [], pWim = [], kSued = [], pYann = [], kNord = [], pZora = [];
  for (let d = 0; d < 7; d++) {
    kopf.push(46307 + d, "", ["MO", "DI", "MI", "DO", "FR", "SA", "SO"][d], "", "Gemeldet als", "Abgerechnet als");
    leer.push("", "", "", "", "", "");
    abw.push(d === 0 ? "Mitarbeiter Abwesendheit" : "", "", "", "", "", "");
    kWest.push(...(d === 2 ? ["Probe West", "LN", "LO", "RE", "05:00-13:00", "Kunde West"] : ["", "", "", "", "", ""]));
    pWim.push(...(d === 2 ? ["HIBA", "", "", "", "Wim Test", "Wim Test"] : ["", "", "", "", "", ""]));
    kSued.push(...(d < 2 ? ["Probe Sued", "LN", "LO", "RE", "07:00-15:00", "Kunde Sued"] : ["", "", "", "", "", ""]));
    pYann.push(...(d < 2 ? ["HIBA", "", "", "", "Yann Probe", "Yann Probe"] : ["", "", "", "", "", ""]));
    kNord.push(...(d < 2 ? ["Probe Nord", "LN", "LO", "RE", "06:00-14:00", "Kunde Nord"] : ["", "", "", "", "", ""]));
    pZora.push(...(d < 2 ? ["HIBA", "", "", "", "Zora Erfunden", "Zora Erfunden"] : ["", "", "", "", "", ""]));
  }
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([kopf, leer, abw, kWest, pWim, leer, kSued, pYann, leer, kNord, pZora]), "12.10.26-18.10.26");
  writeFileSync(pfad, XLSX.write(wb, { type: "buffer", bookType: "xlsx" }));
}
const zelle = (n) => ({ funktion: "HIBA", gemeldet: n, abgerechnet: n, auto: "" });
const kasten = (titel, kunde, uhr, sidP, n) => ({ addr: "", rechnr: "", titles: [titel, "", "", "", "", "", ""],
  days: Array.from({ length: 7 }, (_, d) => ({ uhrzeit: d < 2 ? uhr : "", kunde: d < 2 ? kunde : "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: d < 2 ? `${sidP}-${d}` : "" })),
  pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d < 2 ? zelle(n) : zelle(""))) }], mat: [] });
const BLOECKE = () => [kasten("Probe Nord", "Kunde Nord", "06:00-14:00", "n", "Zora Erfunden"), kasten("Probe Sued", "Kunde Sued", "07:00-15:00", "s", "Yann Probe")];
const ALT = packWeek({ tag: TAG, monday: "2026-10-12", blocks: BLOECKE() });
const westKasten = () => { const k = kasten("Probe West", "Kunde West", "05:00-13:00", "w", "Wim Test");
  k.days = k.days.map((x, d) => (d === 0 ? x : { ...x, uhrzeit: "", kunde: "", sid: "" }));
  k.pers[0].perDay = k.pers[0].perDay.map((x, d) => (d === 0 ? x : zelle(""))); return k; };
//  Zora (Nord, Kasten 0) a une demande de carburant freigegeben pour sa
//  Schicht ; son Tankbeleg est rattaché au Kasten 0. Après le classeur, Nord
//  est le Kasten 1 : les deux doivent suivre, fuelreq d'abord.
const START = {
  "plan:index": [TAG],
  "app:stammdaten": { mitarbeiter: [{ id: "z1", name: "Zora Erfunden" }, { id: "y1", name: "Yann Probe" }] },
  [`plan:week:${TAG}`]: ALT,
  "state:fuelreq": { anfragen: [{ id: "a1", schichtId: `${TAG}_0_0_0`, baustellen: [{ schichtId: `${TAG}_0_0_0` }], freigegebenFuer: [`${TAG}_0_0_0`] }],
    transaktionen: [{ id: "t1", anfrageId: "a1" }], belege: [{ id: "be-1", transaktionId: "t1" }], bewegungen: [], konten: {}, rueckzahlungen: [], lohnabzuege: [], belegverluste: [], chats: [], verbrauchRegeln: {} },
  "state:tankbelegzuordnung": { "be-1": { baustelleKey: `${TAG}|0` } },
  "state:lnklaerung": [{ id: "k1", ref: { baustelleKey: `${TAG}|0|0` } }],
  "state:msgs": [{ id: "g1", text: "Einsatzplan" }],
};

async function jouer(argv, opts) {
  const out = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a) => out.push(a.join(" ")));
  const err = vi.spyOn(console, "error").mockImplementation((...a) => out.push(`ERR ${a.join(" ")}`));
  const exit = vi.spyOn(process, "exit").mockImplementation((c) => { throw Object.assign(new Error("exit"), { code: c }); });
  let code = null;
  try { await main(argv, opts); } catch (e) { if (e && e.message === "exit") code = e.code; else throw e; }
  finally { log.mockRestore(); err.mockRestore(); exit.mockRestore(); }
  return { code, out, text: out.join("\n") };
}
/** Chaque cas joue dans une transaction annulée ensuite : la base repart de START. */
async function inTx(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }
const wert = async (k) => { const r = (await roh("select value from public.app_state where key = $1", [k]))[0]; return r ? JSON.parse(r.value) : null; };
const stand = async () => roh("select key, version, value from public.app_state where key not like 'backup:%' and key <> 'app:eventlog' order by key");
//  Les tables de la semaine, sans identifiants ni horodatages (le retour les réécrit).
const tabellen = async () => roh(`select b.block_index, to_jsonb(b) - 'id' - 'woche_id' - 'created_at' - 'updated_at' as b
  from public.plan_bloecke b join public.plan_wochen w on w.id = b.woche_id where w.tag = $1 order by b.block_index`, [TAG]);
const photoTs = (text) => { const m = /Photo backup:woche-ersetzen:(\S+) écrite/.exec(text); return m ? m[1] : null; };

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "okt-reihenfolge-"));
  process.env.JOSAN_SICHERUNG_DIR = dir;
  xlsx = join(dir, "klassor.xlsx"); klassor(xlsx);
  xlsx3 = join(dir, "klassor3.xlsx"); klassor3(xlsx3);
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await roh("insert into auth.users (id, email) values ($1, 'master@okt.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole) values ($1, 'master@okt.test', 'disposition', 'master')", [MASTER]);
  for (const [k, w] of Object.entries(START)) await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(w)]);
  expect((await planTabellenSchreiben(sql, null, TAG, ALT, MASTER)).ok).toBe(true);
}, 600000);
afterAll(async () => { await db?.close(); rmSync(dir, { recursive: true, force: true }); });

const ANWENDEN = () => ["--welt=staging", "--montag=12.10", `--klassor=${xlsx}`, "--anwenden", "--unbehandelt-gesehen", `--akteur=${MASTER}`];
const OPTS = { sqlTuer: sqlSp, freigabe: true };

describe("okt-staging : ordre fuelreq → tankbeleg, essai à blanc, retour complet", { timeout: 600000 }, () => {
  it("le déclencheur est bien là : tankbeleg vers |1 avant fuelreq est refusée (23514), comme au staging", async () => {
    await inTx(async () => {
      await expect(roh("update public.app_state set value = $1, version = version + 1 where key = 'state:tankbelegzuordnung'", [JSON.stringify({ "be-1": { baustelleKey: `${TAG}|1` } })]))
        .rejects.toThrow(/nur für die freigegebenen Baustellen/);
    });
  });

  it("① --anwenden : fuelreq puis tankbelegzuordnung, les deux recalées vers le Kasten 1", async () => {
    await inTx(async () => {
      const r = await jouer(ANWENDEN(), OPTS);
      expect(r.text).not.toMatch(/ÉCHEC/);
      expect(r.code).toBe(0);
      expect((await wert("state:fuelreq")).anfragen[0].freigegebenFuer).toEqual([`${TAG}_1_0_0`]);
      expect(await wert("state:tankbelegzuordnung")).toEqual({ "be-1": { baustelleKey: `${TAG}|1` } });
      const i = r.out.findIndex((l) => /state:fuelreq recalée/.test(l)), j = r.out.findIndex((l) => /state:tankbelegzuordnung recalée/.test(l));
      expect(i).toBeGreaterThan(-1);
      expect(j).toBeGreaterThan(i);
    });
  });

  it("② un refus du serveur que le plan ne prévoit pas : attrapé par l'essai à blanc AVANT la photo, rien n'est écrit", async () => {
    await inTx(async () => {
      //  Une règle serveur inventée qui refuse toute nouvelle valeur de state:lnklaerung.
      await db.exec(`create function pg_temp.okt_nein() returns trigger language plpgsql as $f$ begin
        if new.key = 'state:lnklaerung' then raise exception using errcode = 'check_violation', message = 'okt-banc : refus inventé'; end if; return new; end $f$`);
      await db.exec("create trigger trg_00_okt_nein before update on public.app_state for each row execute function pg_temp.okt_nein()");
      const vorher = await stand(), tabVorher = await tabellen();
      const r = await jouer(ANWENDEN(), OPTS);
      expect(r.code).toBe(2);
      expect(r.text).toMatch(/REFUS : l'essai à blanc.*okt-banc : refus inventé/s);
      expect(r.text).toMatch(/Rien n'est écrit/);
      expect(await stand()).toEqual(vorher);
      expect(await tabellen()).toEqual(tabVorher);
      expect(await roh("select key from public.app_state where key like 'backup:woche-ersetzen:%'")).toEqual([]);
    });
  });

  it("③ le retour après une écriture complète remet le KV ET plan_wochen/plan_bloecke", async () => {
    await inTx(async () => {
      const vorher = await stand(), tabVorher = await tabellen();
      const r = await jouer(ANWENDEN(), OPTS);
      expect(r.code).toBe(0);
      expect(await tabellen()).not.toEqual(tabVorher);
      const ts = photoTs(r.text);
      expect(ts).toBeTruthy();
      const plan = await jouer(["--welt=staging", `--wiederherstellen=${ts}`, "--probe", `--akteur=${MASTER}`], OPTS);
      expect(plan.code).toBe(0);
      expect(plan.text).toMatch(/essai à blanc du retour : le serveur accepte/);
      const z = await jouer(["--welt=staging", `--wiederherstellen=${ts}`, "--anwenden", `--akteur=${MASTER}`], OPTS);
      expect(z.text).not.toMatch(/ATTENTION|REFUS|ÉCHEC/);
      expect(z.code).toBe(0);
      expect(z.text).toMatch(/plan_wochen\/plan_bloecke 12\.10-18\.10\.26 : écrites/);
      const nach = await stand();
      expect(nach.map(({ key, value }) => ({ key, value: JSON.parse(value) })).filter((x) => !x.key.startsWith("state:ist")))
        .toEqual(vorher.map(({ key, value }) => ({ key, value: JSON.parse(value) })).filter((x) => !x.key.startsWith("state:ist")));
      expect(await tabellen()).toEqual(tabVorher);
    });
  });

  it("④ le cas du staging : coupée au milieu (tankbeleg refusée après l'essai), le retour remet tout", async () => {
    await inTx(async () => {
      const vorher = await stand(), tabVorher = await tabellen();
      //  La porte coupe la seule écriture réelle de tankbelegzuordnung (pas l'essai).
      const coupe = async (w, q) => {
        if (/^update /i.test(q.trim()) && q.includes("'state:tankbelegzuordnung'")) throw new Error("staging 400: ERROR: 23514: Dieser Tankbeleg ist nur für die freigegebenen Baustellen verwendbar.");
        return sqlSp(w, q);
      };
      const r = await jouer(ANWENDEN(), { sqlTuer: coupe, freigabe: true });
      expect(r.code).toBe(1);
      expect(r.text).toMatch(/ÉCHEC sur state:tankbelegzuordnung/);
      expect(await wert("state:tankbelegzuordnung")).toEqual(START["state:tankbelegzuordnung"]);
      const ts = photoTs(r.text);
      const z = await jouer(["--welt=staging", `--wiederherstellen=${ts}`, "--anwenden", `--akteur=${MASTER}`], OPTS);
      expect(z.text).not.toMatch(/ATTENTION|REFUS|ÉCHEC/);
      expect(z.code).toBe(0);
      const nach = await stand();
      expect(nach.map(({ key, value }) => ({ key, value: JSON.parse(value) })).filter((x) => !x.key.startsWith("state:ist")))
        .toEqual(vorher.map(({ key, value }) => ({ key, value: JSON.parse(value) })).filter((x) => !x.key.startsWith("state:ist")));
      expect(await tabellen()).toEqual(tabVorher);
    });
  });

  it("⑤ un retour que la base refuserait : refusé par son essai à blanc, rien n'est remis", async () => {
    await inTx(async () => {
      const r = await jouer(ANWENDEN(), OPTS);
      expect(r.code).toBe(0);
      const ts = photoTs(r.text);
      await db.exec(`create function pg_temp.okt_nein2() returns trigger language plpgsql as $f$ begin
        if new.key = 'state:lnklaerung' then raise exception using errcode = 'check_violation', message = 'okt-banc : retour refusé'; end if; return new; end $f$`);
      await db.exec("create trigger trg_00_okt_nein2 before update on public.app_state for each row execute function pg_temp.okt_nein2()");
      const nachSchreiben = await stand(), tab = await tabellen();
      const z = await jouer(["--welt=staging", `--wiederherstellen=${ts}`, "--anwenden", `--akteur=${MASTER}`], OPTS);
      expect(z.code).toBe(2);
      expect(z.text).toMatch(/REFUS : l'essai à blanc du retour.*okt-banc : retour refusé/s);
      expect(await stand()).toEqual(nachSchreiben);
      expect(await tabellen()).toEqual(tab);
    });
  });

  it("⑥ l'essai à blanc juge aussi le compare-and-swap : une version périmée est un refus, et rien ne reste écrit", async () => {
    await inTx(async () => {
      const vorher = await stand();
      const alt = await probeLaufen(sqlSp, null, [{ key: "state:msgs", value: "[]", version: 0 }]);
      expect(alt.ok).toBe(false);
      expect(alt.fehler).toMatch(/OKT_PROBE_KOLLISION/);
      const gut = await probeLaufen(sqlSp, null, [{ key: "state:msgs", value: "[]", version: 1 }, { key: "okt:neu", value: "1", version: null }]);
      expect(gut).toEqual({ ok: true });
      expect(await stand()).toEqual(vorher);
      expect(await roh("select key from public.app_state where key = 'okt:neu'")).toEqual([]);
    });
  });

  it("⑦ Freigabe coupée, Tankbeleg qui suit son chantier : le Tankbeleg est mis de côté (réversible), la semaine s'écrit, le retour le remet", async () => {
    await inTx(async () => {
      const ALT3 = packWeek({ tag: TAG, monday: "2026-10-12", blocks: [...BLOECKE(), westKasten()] });
      await roh("update public.app_state set value = $1 where key = $2", [JSON.stringify(ALT3), `plan:week:${TAG}`]);
      expect((await planTabellenSchreiben(sqlSp, null, TAG, ALT3, MASTER)).ok).toBe(true);
      await roh("update public.app_state set value = $1 where key = 'app:stammdaten'", [JSON.stringify({ mitarbeiter: [{ id: "w1", name: "Wim Test" }, { id: "y1", name: "Yann Probe" }, { id: "z1", name: "Zora Erfunden" }] })]);
      const fr = JSON.parse(JSON.stringify(START["state:fuelreq"]));
      fr.anfragen.push({ id: "a2", schichtId: `${TAG}_2_0_0`, freigegebenFuer: [`${TAG}_2_0_0`] });
      fr.transaktionen.push({ id: "t2", anfrageId: "a2" });
      fr.belege.push({ id: "be-2", transaktionId: "t2" });
      //  be-3 : une autre semaine, Freigabe qui ne le couvre pas — inchangé, donc pas jugé, il reste.
      //  be-4 : demande sans liste freigegebenFuer — rien n'est jugé, il suit Nord.
      fr.anfragen.push({ id: "a3", freigegebenFuer: ["05.10-11.10.26_9_0_0"] }, { id: "a4", freigegebenFuer: [] });
      fr.transaktionen.push({ id: "t3", anfrageId: "a3" }, { id: "t4", anfrageId: "a4" });
      fr.belege.push({ id: "be-3", transaktionId: "t3" }, { id: "be-4", transaktionId: "t4" });
      await roh("update public.app_state set value = $1 where key = 'state:tankbelegzuordnung'", [JSON.stringify({ "be-1": { baustelleKey: `${TAG}|0` }, "be-2": { baustelleKey: `${TAG}|2`, von: "dispo" }, "be-3": { baustelleKey: "05.10-11.10.26|3" }, "be-4": { baustelleKey: `${TAG}|0` } })]);
      //  La demande APRÈS le rattachement : be-3 existait avant que sa Freigabe change.
      await roh("update public.app_state set value = $1 where key = 'state:fuelreq'", [JSON.stringify(fr)]);
      const vorher = await stand(), tabVorher = await tabellen();

      const r = await jouer(["--welt=staging", "--montag=12.10", `--klassor=${xlsx3}`, "--anwenden", "--unbehandelt-gesehen", `--akteur=${MASTER}`], OPTS);
      expect(r.text).not.toMatch(/REFUS|ÉCHEC/);
      expect(r.code).toBe(0);
      const fNeu = await wert("state:fuelreq");
      expect(fNeu.anfragen.find((a) => a.id === "a2").freigegebenFuer).toEqual([`beiseite:${TAG}_2_0_0`]);
      //  Nord (Zora) est maintenant le Kasten 2 : be-1 suit, sa Freigabe aussi.
      expect(fNeu.anfragen.find((a) => a.id === "a1").freigegebenFuer).toEqual([`${TAG}_2_0_0`]);
      expect(await wert("state:tankbelegzuordnung")).toEqual({ "be-1": { baustelleKey: `${TAG}|2` }, "be-3": { baustelleKey: "05.10-11.10.26|3" }, "be-4": { baustelleKey: `${TAG}|2` } });
      const bs = await wert("backup:okt-umschluesseln:12.10-18.10.26");
      expect(bs.eintraege).toEqual(expect.arrayContaining([expect.objectContaining({ key: "state:tankbelegzuordnung", von: "be-2", wert: { baustelleKey: `${TAG}|2`, von: "dispo" } })]));
      expect(r.text).toMatch(/be-2.*Freigabe/);

      const z = await jouer(["--welt=staging", `--wiederherstellen=${photoTs(r.text)}`, "--anwenden", `--akteur=${MASTER}`], OPTS);
      expect(z.text).not.toMatch(/ATTENTION|REFUS|ÉCHEC/);
      expect(z.code).toBe(0);
      const ohneIst = (l) => l.map(({ key, value }) => ({ key, value: JSON.parse(value) })).filter((x) => !x.key.startsWith("state:ist"));
      expect(ohneIst(await stand())).toEqual(ohneIst(vorher));
      expect(await tabellen()).toEqual(tabVorher);
    });
  });
});
