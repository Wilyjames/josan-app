// OKT-ESSAI-À-BLANC — woche-ersetzen.mjs lit un fichier au lieu de la base.
// Classeur et données INVENTÉS. Le banc joue l'outil en mémoire : la porte
// `SQL` est le fichier (--lesen-aus) ou un bouchon de sql(), jamais une base.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as XLSX from "xlsx";
import { packWeek } from "../../woche.js";
import { main, dateiSql, schluesselListe } from "../../../../scripts/dispo/woche-ersetzen.mjs";

const TAG = "12.10-18.10.26";
function klassor(pfad) {
  const kopf = [], leer = [], abw = [], kasten = [], p1 = [], p2 = [];
  for (let d = 0; d < 7; d++) {
    kopf.push(46307 + d, "", ["MO", "DI", "MI", "DO", "FR", "SA", "SO"][d], "", "Gemeldet als", "Abgerechnet als");
    leer.push("", "", "", "", "", "");
    abw.push(d === 0 ? "Mitarbeiter Abwesendheit" : "", "", "", "", "", "");
    kasten.push(...(d < 2 ? ["Probe Nord", "LN", "LO", "RE", "06:00-14:00", "Kunde Probe"] : ["", "", "", "", "", ""]));
    p1.push(...(d < 2 ? ["HIBA", "", "", "", "Zora Erfunden", "Zora Erfunden"] : ["", "", "", "", "", ""]));
    p2.push(...(d < 2 ? ["HIBA", "", "", "", "Yann Probe", "Yann Probe"] : ["", "", "", "", "", ""]));
  }
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([kopf, leer, abw, kasten, p2, p1]), "12.10.26-18.10.26");
  writeFileSync(pfad, XLSX.write(wb, { type: "buffer", bookType: "xlsx" }));
}

//  La semaine en base : Zora en ligne 0, Yann en ligne 1 ; le classeur les inverse.
const zelle = (n) => ({ funktion: "HIBA", gemeldet: n, abgerechnet: n, auto: "" });
const altWoche = packWeek({ tag: TAG, monday: "2026-10-12", blocks: [{ addr: "", rechnr: "", titles: ["Probe Nord", "", "", "", "", "", ""],
  days: Array.from({ length: 7 }, (_, d) => ({ uhrzeit: d < 2 ? "06:00-14:00" : "", kunde: d < 2 ? "Kunde Probe" : "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: d < 2 ? `sid-${d}` : "" })),
  pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d < 2 ? zelle("Zora Erfunden") : zelle(""))) }, { perDay: Array.from({ length: 7 }, (_, d) => (d < 2 ? zelle("Yann Probe") : zelle(""))) }], mat: [] }] });
const DATEN = {
  "plan:index": { value: ["05.10-11.10.26", TAG], version: 3 },
  "app:stammdaten": { value: { mitarbeiter: [{ id: "z1", name: "Zora Erfunden" }, { id: "y1", name: "Yann Probe" }] }, version: 7 },
  [`plan:week:${TAG}`]: { value: altWoche, version: 11 },
  "state:ist": { value: { [`${TAG}_0_0_0`]: { von: "06:00", bis: "15:00" }, "05.10-11.10.26_0_0_0": { von: "x" } }, version: 5 },
};

/** Un bouchon de sql() écrit SANS dateiSql : il reconnaît la lecture d'une clé. */
const bouchon = (daten, journal) => async (_w, q) => {
  journal.push(q);
  const m = /where key = '((?:[^']|'')*)'/.exec(q);
  if (/^select value, version from public\.app_state/.test(q) && m) { const e = daten[m[1].replace(/''/g, "'")]; return e ? [{ value: e.value, version: e.version }] : []; }
  throw new Error(`bouchon : requête inattendue ${q.slice(0, 30)}`);
};

let dir, xlsx, json;
async function jouer(argv, opts) {
  const out = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a) => out.push(a.join(" ")));
  const err = vi.spyOn(console, "error").mockImplementation((...a) => out.push(`ERR ${a.join(" ")}`));
  const exit = vi.spyOn(process, "exit").mockImplementation((c) => { throw Object.assign(new Error("exit"), { code: c }); });
  let code = null;
  try { await main(argv, opts); } catch (e) { if (e && e.message === "exit") code = e.code; else throw e; }
  finally { log.mockRestore(); err.mockRestore(); exit.mockRestore(); }
  return { code, out };
}
//  Ce qui diffère d'un tirage à l'autre (identifiants de fiches neuves tirés
//  par `uid`, chemin daté de la sauvegarde) n'est pas le plan.
const planTeil = (out) => out.filter((l) => !/^argv :|ESSAI À BLANC :|sauvegarde fichier :/.test(l)).map((l) => l.replace(/\(id [a-z0-9]+ ;/g, "(id <uid> ;"));

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "okt-blanc-"));
  process.env.JOSAN_SICHERUNG_DIR = dir;
  xlsx = join(dir, "klassor.xlsx"); klassor(xlsx);
  json = join(dir, "lesen.json"); writeFileSync(json, JSON.stringify(DATEN));
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("--lesen-aus : l'essai à blanc", () => {
  it("donne le MÊME plan que la lecture par sql() bouchonnée", async () => {
    const a = await jouer(["--welt=prod", "--montag=12.10", `--klassor=${xlsx}`, `--lesen-aus=${json}`]);
    const journal = [];
    const b = await jouer(["--welt=prod", "--montag=12.10", `--klassor=${xlsx}`], { sqlTuer: bouchon(DATEN, journal) });
    expect(a.code).toBe(0); expect(b.code).toBe(0);
    expect(planTeil(a.out)).toEqual(planTeil(b.out));
    expect(a.out.join("\n")).toMatch(/Rien n'a été écrit/);
    //  Le plan a bien recalé l'heure réelle : Zora passe de la ligne 0 à la ligne 1.
    expect(a.out.join("\n")).toContain(`${TAG}_0_0_0  ⇒  ${TAG}_0_0_1`);
    expect(journal.every((q) => /^select value, version from public\.app_state where key = /.test(q))).toBe(true);
    //  Chaque clé lue est dans la liste --schluessel-liste.
    const liste = new Set(schluesselListe(TAG).appState);
    for (const q of journal) expect(liste.has(/'((?:[^']|'')*)'/.exec(q)[1])).toBe(true);
  });

  it("--anwenden est REFUSÉ en dur, avant toute lecture", async () => {
    const journal = [];
    const r = await jouer(["--welt=prod", "--montag=12.10", `--klassor=${xlsx}`, `--lesen-aus=${json}`, "--anwenden"], { sqlTuer: bouchon(DATEN, journal) });
    expect(r.code).toBe(2);
    expect(r.out.join("\n")).toMatch(/--anwenden et --wiederherstellen y sont interdits/);
    expect(journal).toEqual([]);
    const w = await jouer(["--welt=prod", `--lesen-aus=${json}`, "--wiederherstellen=2026-11-06T00-00-00-000Z", "--anwenden"]);
    expect(w.code).toBe(2);
  });

  it("la porte du fichier refuse toute écriture, et sert plan_woche_lesen", async () => {
    const tuer = dateiSql({ ...DATEN, [`rpc:plan_woche_lesen:${TAG}`]: { ok: true } });
    await expect(tuer("production", "update public.app_state set value = '1', version = 2 where key = 'plan:index' and version = 1 returning key")).rejects.toThrow(/refusée/);
    await expect(tuer("production", "insert into public.app_state (key) values ('x') returning key")).rejects.toThrow(/refusée/);
    expect(await tuer("production", `with c as (select 1) select public.plan_woche_lesen('${TAG}') as r from c`)).toEqual([{ r: { ok: true } }]);
    expect(await tuer("production", "select value, version from public.app_state where key = 'fehlt'")).toEqual([]);
  });
});

describe("--schluessel-liste", () => {
  it("imprime les clés sans rien lire", async () => {
    const journal = [];
    const r = await jouer(["--schluessel-liste", `--tag=${TAG}`, "--tage=3,4"], { sqlTuer: bouchon(DATEN, journal) });
    expect(r.code).toBe(0);
    expect(journal).toEqual([]);
    for (const k of ["plan:index", "app:stammdaten", `plan:week:${TAG}`, "state:ist", "state:conf2", `backup:okt-umschluesseln:${TAG}`]) expect(r.out).toContain(k);
    expect(r.out.join("\n")).toMatch(/APPELS RPC \(0\)/);
  });
});
