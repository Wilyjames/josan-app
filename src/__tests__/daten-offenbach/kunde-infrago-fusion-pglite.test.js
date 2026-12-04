// ============================================================
//  04.12.2026 · M3 — BANC de scripts/daten/kunde-infrago-fusion.mjs.
//  L'outil ENTIER sur PGlite (toutes les migrations, seed, droits de
//  production, 16 comptes), par sa propre porte SQL :
//   ① essai à blanc : l'inventaire, RIEN d'écrit (KV, tables, kv_zeilen, Verlauf) ;
//   ② conflit de prix entre « InfraGo » et « Infrago » → ARRÊT, rien d'écrit ;
//   ③ écrire (Leitung) : seule la valeur exacte « InfraGo » devient « Infrago »
//      dans les Schichten (tables, par plan_woche_schreiben_zeile, + copie KV),
//      app:stammdaten.kunden, state:projekte, state:kundenkataloge (fusion sans
//      conflit), state:akten ; les variantes restent ; une seule transaction ;
//   ④ relancer : rien à faire ;
//   ⑤ retour : le monde revient à la photo.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";
import { main, PHOTO_PREFIX, kundenListe, katalogPlan } from "../../../scripts/daten/kunde-infrago-fusion.mjs";
import { laufen } from "../../../scripts/daten/_daten.mjs";
import { packWeek, unpackWeek } from "../../lib/woche.js";

const MASTER = KONTEN.master.sub;
const TAG = "30.11-06.12.26";
const tg = (k) => ["07:00-15:00", k, "A000001", "", "", "", "", "", "", "", "", "", ""];
const WOCHE = packWeek(unpackWeek({ tag: TAG, monday: "2026-11-30T00:00:00.000Z", blocks: [{ a: "Erfundene Str. 1", rn: "", t: Array(7).fill("Erfundene Baustelle"),
  d: [tg("InfraGo"), tg("InfraGo"), tg("InfraGo - SAG"), tg("Infrago"), tg(""), tg(""), tg("")], p: [], m: [] }] }));
const STAMM = { kunden: ["InfraGo", "InfraGo - SAG", "Kunde Z"] };
const PROJEKTE = [{ id: "p1", titel: "Erfunden Eins", kunde: "InfraGo", pnr: "" }, { id: "p2", titel: "Erfunden Zwei", kunde: "Infrago", pnr: "" }, { id: "p3", titel: "Erfunden Drei", kunde: "INFRAGO", pnr: "" }];
const KATALOG = { InfraGo: { SAKRA: 40 }, Infrago: { SIPO: 30 }, "Kunde Z": { SAKRA: 50 } };
const AKTEN = { eintraege: [{ nummer: "AKTE-2026-9001", kunde: "InfraGo", titel: "Erfunden" }, { nummer: "AKTE-2026-9002", kunde: "Infrago", titel: "Erfunden" }] };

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
  let code;
  try { code = await laufen(main, argv, { sql }); } finally { log.mockRestore(); err.mockRestore(); }
  return { code, text: out.join("\n") };
}
const kv = async (k) => { const r = (await roh("select value, version from public.app_state where key = $1", [k]))[0]; return r ? { value: JSON.parse(r.value), version: Number(r.version) } : null; };
const schichten = async () => Object.fromEntries((await roh("select kunde, count(*)::int n from public.schichten where kunde <> '' group by 1 order by 1")).map((r) => [r.kunde, r.n]));
const stand = async () => ({
  woche: await kv(`plan:week:${TAG}`), stamm: await kv("app:stammdaten"), pj: await kv("state:projekte"), kat: await kv("state:kundenkataloge"), ak: await kv("state:akten"),
  schichten: await schichten(),
  zeilen: (await roh("select count(*)::int n from public.kv_zeilen where daten::text like '%InfraGo%'"))[0].n,
  photos: (await roh("select count(*)::int n from public.app_state where key like $1", [`${PHOTO_PREFIX}%`]))[0].n,
  ev: (await roh("select count(*)::int n from public.event_log"))[0].n,
});
const setzen = (k, v) => roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
const tageKunde = (w) => unpackWeek(w).blocks[0].days.map((d) => d.kunde);

beforeAll(async () => {
  tmp = mkdtempSync(join(tmpdir(), "offb-fusion-"));
  process.env.JOSAN_SICHERUNG_DIR = tmp;
  db = await basisAufbauen();
  await roh(`update public.app_config set value = value || '{"planung":"tables","schreib_zeile.plan_week":"ein","schreib_zeile.projekte":"ein","schreib_zeile.stammdaten":"ein","schreib_zeile.kundenkataloge":"ein","schreib_zeile.akten":"ein"}'::jsonb where key = 'read_from'`);
  await setzen("app:stammdaten", STAMM);
  await setzen("state:projekte", PROJEKTE);
  await setzen("state:kundenkataloge", KATALOG);
  await setzen("state:akten", AKTEN);
  //  la semaine, par la porte de l'app (comme un planificateur), sous la Leitung
  await roh("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MASTER, role: "authenticated" })]);
  const r = (await roh("select public.plan_woche_schreiben_zeile($1, $2::jsonb, null) r", [TAG, JSON.stringify(WOCHE)]))[0].r;
  await roh("select set_config('request.jwt.claims', '', false)");
  if (!r || r.ok !== true || r.kv !== "server") throw new Error(`semaine du banc non posée : ${JSON.stringify(r).slice(0, 300)}`);
}, 600000);
afterAll(async () => { await db?.close(); if (tmp) rmSync(tmp, { recursive: true, force: true }); });

describe("kunde-infrago-fusion · pur", () => {
  it("la liste des clients : InfraGo → Infrago sans doublon, les variantes restent", () => {
    expect(kundenListe(["InfraGo", "InfraGo - SAG", "Infrago", "x"])).toEqual(["Infrago", "InfraGo - SAG", "x"]);
  });
  it("le catalogue : union sans conflit ; même code, deux prix = conflit", () => {
    expect(katalogPlan({ InfraGo: { A: 1 }, Infrago: { B: 2 } }).konflikt).toEqual([]);
    expect(katalogPlan({ InfraGo: { A: 1 }, Infrago: { A: 2 } }).konflikt).toEqual([{ code: "A", InfraGo: 1, Infrago: 2 }]);
    expect(katalogPlan({ Infrago: { A: 2 } }).aenderungen).toEqual([]);
  });
});

describe("kunde-infrago-fusion · l'outil entier sur PGlite", { timeout: 600000 }, () => {
  let vorher, ts;
  it("① essai à blanc : l'inventaire juste, RIEN d'écrit", async () => {
    vorher = await stand();
    expect(vorher.schichten).toEqual({ InfraGo: 2, "InfraGo - SAG": 1, Infrago: 1 });
    const r = await jouer(["--welt=staging", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toContain(`${TAG} : tables 2 Schicht(en) kunde=InfraGo · copie KV 2`);
    expect(r.text).toContain("variante NON touchée : « InfraGo - SAG » × 1");
    expect(r.text).toContain("state:projekte : 1 projet(s)");
    expect(r.text).toContain("state:akten : 1 Akte(n)");
    expect(r.text).toContain("Rien n'a été écrit");
    expect(await stand()).toEqual(vorher);
  });

  it("② conflit de prix → ARRÊT avec le rapport, rien d'écrit", async () => {
    await setzen("state:kundenkataloge", { ...KATALOG, Infrago: { SIPO: 30, SAKRA: 41 } });
    const a = await stand();
    const r = await jouer(["--welt=staging", "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code).toBe(2);
    expect(r.text).toContain("CONFLIT DE PRIX");
    expect(r.text).toContain("code SAKRA : InfraGo = 40 · Infrago = 41");
    expect(await stand()).toEqual(a);
    await roh("update public.app_state set value = $1 where key = 'state:kundenkataloge'", [JSON.stringify(KATALOG)]);
    vorher = await stand();
  });

  it("③ écrire : seule la valeur exacte change, par les portes, en une transaction", async () => {
    const r = await jouer(["--welt=staging", "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    ts = /--wiederherstellen=(\S+)/.exec(r.text)[1];
    const n = await stand();
    expect(n.schichten).toEqual({ "InfraGo - SAG": 1, Infrago: 3 });
    expect(tageKunde(n.woche.value).slice(0, 4)).toEqual(["Infrago", "Infrago", "InfraGo - SAG", "Infrago"]);
    expect(n.woche.version).toBeGreaterThan(vorher.woche.version);
    const tage = unpackWeek(n.woche.value).blocks[0].days;
    expect(tage[0].stand && tage[0].stand.am).toBeTruthy();   // Wortlaut 410 : la Schicht changée est datée
    expect(n.stamm.value.kunden).toEqual(["Infrago", "InfraGo - SAG", "Kunde Z"]);
    expect(n.pj.value.map((x) => x.kunde)).toEqual(["Infrago", "Infrago", "INFRAGO"]);
    expect(n.kat.value).toEqual({ Infrago: { SAKRA: 40, SIPO: 30 }, "Kunde Z": { SAKRA: 50 } });
    expect(n.ak.value.eintraege.map((x) => x.kunde)).toEqual(["Infrago", "Infrago"]);
    expect(n.photos).toBe(1);
    expect((await roh("select count(*)::int n from public.event_log where idempotenz_key like 'verlauf:kunde-infrago-fusion-%'"))[0].n).toBe(1);
    const zeilen = await roh("select schluessel, count(*)::int n from public.kv_zeilen where daten::text like '%\"InfraGo\"%' group by 1");
    expect(zeilen).toEqual([]);
  });

  it("④ relancer : rien à faire", async () => {
    const a = await stand();
    const r = await jouer(["--welt=staging", "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code).toBe(0);
    expect(r.text).toContain("Rien à faire");
    expect(await stand()).toEqual(a);
  });

  it("⑤ retour : essai à blanc sans effet, puis le monde revient à la photo", async () => {
    const a = await stand();
    expect((await jouer(["--welt=staging", `--wiederherstellen=${ts}`])).code).toBe(0);
    expect(await stand()).toEqual(a);
    const r = await jouer(["--welt=staging", `--wiederherstellen=${ts}`, "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    const n = await stand();
    expect(n.schichten).toEqual(vorher.schichten);
    expect(unpackWeek(n.woche.value).blocks).toEqual(unpackWeek(vorher.woche.value).blocks);
    expect(n.stamm.value).toEqual(vorher.stamm.value);
    expect(n.pj.value).toEqual(vorher.pj.value);
    expect(n.kat.value).toEqual(vorher.kat.value);
    expect(n.ak.value).toEqual(vorher.ak.value);
    const again = await jouer(["--welt=staging", `--wiederherstellen=${ts}`, "--anwenden", `--akteur=${MASTER}`]);
    expect(again.text).toContain("Rien à remettre");
  });
});
