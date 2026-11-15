// OKT-ESSAI-À-BLANC — woche-ersetzen.mjs lit un fichier au lieu de la base.
// Classeur et données INVENTÉS. Le banc joue l'outil en mémoire : la porte
// `SQL` est le fichier (--lesen-aus) ou un bouchon de sql(), jamais une base.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import * as XLSX from "xlsx";
import { packWeek } from "../../woche.js"; const IMPORT_KONFIG_SQL = "select key, value from public.app_config where key = 'dispo:import_namen' union all select key, jsonb_build_object('dispo:import_alias_aus_daten', value -> 'dispo:import_alias_aus_daten') as value from public.app_config where key = 'read_from'";   // NOMS-A : la requête attendue, ÉCRITE ICI (pas importée) — un code qui l'élargit rend la garde rouge
import { main, dateiSql, schluesselListe, ANWENDEN_FREIGEGEBEN } from "../../../../scripts/dispo/woche-ersetzen.mjs";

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
//  06.11 (étape 5) : le fichier porte CHAQUE clé que le plan lit ; une clé
//  absente de la base y figure avec { value: null } (le gabarit de
//  --schluessel-liste). Une clé absente du FICHIER est un refus.
const LEER = Object.fromEntries(schluesselListe(TAG).appState.map((k) => [k, { value: null, version: null }]));
const DATEN = {
  ...LEER,
  "plan:index": { value: ["05.10-11.10.26", TAG], version: 3 },
  "app:stammdaten": { value: { mitarbeiter: [{ id: "z1", name: "Zora Erfunden" }, { id: "y1", name: "Yann Probe" }] }, version: 7 },
  [`plan:week:${TAG}`]: { value: altWoche, version: 11 },
  "state:ist": { value: { [`${TAG}_0_0_0`]: { von: "06:00", bis: "15:00" }, "05.10-11.10.26_0_0_0": { von: "x" } }, version: 5 },
};

/** Un bouchon de sql() écrit SANS dateiSql : il reconnaît la lecture d'une clé. */
const bouchon = (daten, journal) => async (_w, q) => {
  journal.push(q); if (/^select key, value from public\.app_config/.test(q)) return [];   // NOMS-A : aucune ligne app_config = AUS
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
    expect(journal.every((q) => /^select value, version from public\.app_state where key = /.test(q) || q === IMPORT_KONFIG_SQL)).toBe(true);   // NOMS-A (M4 p4jd) : UNE requête de plus, exacte
    //  Chaque clé lue est dans la liste --schluessel-liste.
    const liste = new Set([...schluesselListe(TAG).appState, ...schluesselListe(TAG).appConfig]);   // NOMS-A : les clés d'app_config entrent dans --schluessel-liste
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
    //  06.11 (étape 5) : absente du FICHIER = refus ; absente de la BASE = { value: null }.
    await expect(tuer("production", "select value, version from public.app_state where key = 'fehlt'")).rejects.toThrow(/absente du fichier/);
    expect(await dateiSql({ fehlt: { value: null, version: null } })("production", "select value, version from public.app_state where key = 'fehlt'")).toEqual([]);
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

describe("étape 5 : les lectures ne devinent pas", () => {
  const ohne = (k) => { const d = { ...DATEN }; delete d[k]; return d; };
  const datei = (name, daten) => { const f = join(dir, name); writeFileSync(f, JSON.stringify(daten)); return f; };
  const ARGS = ["--welt=prod", "--montag=12.10"];
  it("une clé absente du fichier : refus en dur, la clé nommée", async () => {
    const r = await jouer([...ARGS, `--klassor=${xlsx}`, `--lesen-aus=${datei("ohne.json", ohne("state:lnklaerung"))}`]);
    expect(r.code).toBe(2);
    expect(r.out.join("\n")).toMatch(/state:lnklaerung/);
    expect(r.out.join("\n")).not.toMatch(/Rien n'a été écrit/);
  });
  it("une lecture qui échoue : refus en dur, la clé nommée", async () => {
    const tuer = async (w, q) => { if (/state:lnklaerung/.test(q)) throw new Error("coupure"); return bouchon(DATEN, [])(w, q); };
    const r = await jouer([...ARGS, `--klassor=${xlsx}`], { sqlTuer: tuer });
    expect(r.code).toBe(2);
    expect(r.out.join("\n")).toMatch(/state:lnklaerung.*coupure|coupure.*state:lnklaerung/);
  });
  it("une valeur illisible : refus en dur", async () => {
    const r = await jouer([...ARGS, `--klassor=${xlsx}`], { sqlTuer: bouchon({ ...DATEN, "state:lnklaerung": { value: "{kaputt", version: 1 } }, []) });
    expect(r.code).toBe(2);
    expect(r.out.join("\n")).toMatch(/state:lnklaerung.*illisible/);
  });
  it("les fils de chat : imprimés ; un magasin de fil absent du fichier est un refus", async () => {
    const SL = "12-10-18-10-26";
    const zwei = { ...DATEN, "state:chatindex": { value: [`b_${SL}_b0`, `d_b_${SL}_b0_yann-probe__zora-erfunden`], version: 2 },
      [`chat:konv:b_${SL}_b0`]: { value: { messages: [{ id: "m1", text: "t" }] }, version: 1 },
      [`chat:konv:d_b_${SL}_b0_yann-probe__zora-erfunden`]: { value: { messages: [{ id: "m2", text: "t" }] }, version: 1 } };
    const ok = await jouer([...ARGS, `--klassor=${xlsx}`, `--lesen-aus=${datei("chat.json", zwei)}`]);
    expect(ok.code).toBe(0);
    expect(ok.out.join("\n")).toMatch(/state:chatindex : 0 déplacée\(s\), 2 inchangée\(s\)/);
    //  Le Kasten passe en index 1 (un Kasten vide le précède) : le fil le suit, et son magasin doit être lu.
    const vorne = { ...zwei, "state:chatindex": { value: [`b_${SL}_b0`, `b_${SL}_b1`], version: 2 }, [`plan:week:${TAG}`]: { value: { ...altWoche, blocks: [{ ...altWoche.blocks[0], t: ["Probe Sued", "", "", "", "", "", ""] }, altWoche.blocks[0]] }, version: 11 } };
    const fehlt = await jouer([...ARGS, `--klassor=${xlsx}`, `--lesen-aus=${datei("chat2.json", vorne)}`]);
    expect(fehlt.code).toBe(2);
    expect(fehlt.out.join("\n")).toMatch(/chat:konv:/);
  });
  it.skipIf(ANWENDEN_FREIGEGEBEN)("étape 6 : le retour aussi est verrouillé, avant toute requête", async () => {
    const journal = [];
    const r = await jouer(["--welt=prod", "--wiederherstellen=T1", "--anwenden"], { sqlTuer: async (_w, q) => { journal.push(q); return []; } });
    expect(r.code).toBe(2);
    expect(r.out.join("\n")).toMatch(/--anwenden est verrouillé/);
    expect(journal).toEqual([]);
  });
  const AKTEUR = "00000000-0000-4000-8000-0000000004c1";
  it("le retour d'une famille de valeurs ne remet que les chaînes recalées — et pose sa trace au Verlauf (tour 4, n-4c)", async () => {
    const ersetzt = [{ pfad: [0, "ref", "baustelleKey"], von: `${TAG}|0|0`, nach: `${TAG}|1|0` }];
    const photo = { schluessel: { "state:koordination": { value: [{ id: "t1", ref: { baustelleKey: `${TAG}|0|0` } }], version: 4, ersetzungen: ersetzt } } };
    const jetzt = [{ id: "t1", ref: { baustelleKey: `${TAG}|1|0` } }, { id: "t9" }];
    const geschrieben = [];
    const tuer = async (_w, q) => {
      //  tour 4 (n-4c) : le profil nommé, l'essai à blanc de la trace, la trace posée puis relue.
      if (/from public\.profiles where id = /.test(q)) return [{ id: AKTEUR, aktiv: true, email: "probe@josan.example" }];
      if (/^do \$verlauf_probe\$/.test(q.trim())) { spuren.probe.push(q); folge.push("probe"); throw new Error("staging 400: ERROR: P0001: VERLAUF_PROBE_OK_ANNULE"); }
      if (/select public\.verlauf_anhaengen/.test(q)) { spuren.gepostet.push(q); folge.push("trace"); return [{ r: { neu: 1, bereits: 0 } }]; }
      if (/from public\.event_log where idempotenz_key/.test(q)) return [{ x: 1 }];
      if (/^update public\.app_state/.test(q)) { geschrieben.push(q); folge.push("update"); return [{ key: "x" }]; }
      //  06.11 : l'essai à blanc du retour ; le serveur répond par l'exception d'annulation.
      if (/^do \$okt_probe\$/.test(q)) throw new Error("staging 400: ERROR: P0001: OKT_PROBE_OK");
      if (/backup:woche-ersetzen:T1/.test(q)) return [{ value: photo, version: 1 }];
      if (/state:koordination/.test(q)) return [{ value: jetzt, version: 5 }];
      return [];
    };
    const spuren = { probe: [], gepostet: [] }, folge = [];
    const ohne = await jouer(["--welt=prod", "--wiederherstellen=T1", "--anwenden"], { sqlTuer: tuer, freigabe: true });
    expect(ohne.code, "sans --akteur : le retour ne se fait pas (sa trace n'aurait pas d'akteur)").toBe(2);
    expect(ohne.out.join("\n")).toMatch(/--akteur=<uuid> est obligatoire/);
    expect(geschrieben).toEqual([]);
    const r = await jouer(["--welt=prod", "--wiederherstellen=T1", "--anwenden", `--akteur=${AKTEUR}`], { sqlTuer: tuer, freigabe: true });
    expect(r.code, r.out.join("\n")).toBe(0);
    expect(spuren.probe.length, "la trace est éprouvée à blanc AVANT l'écriture").toBe(1);
    expect(spuren.gepostet.length, "puis posée").toBe(1);
    expect(folge, "essai de la trace, écriture, puis la trace").toEqual(["probe", "update", "trace"]);
    expect(spuren.gepostet[0]).toMatch(/plan_woche_zurueckgespielt/);
    expect(spuren.gepostet[0]).toMatch(/backup:woche-ersetzen:T1/);
    expect(r.out.join("\n")).toMatch(/trace posée au Verlauf \(plan_woche_zurueckgespielt\)/);
    const wert = /set value = '((?:[^']|'')*)'/.exec(geschrieben[0])[1].replace(/''/g, "'");
    expect(JSON.parse(wert)).toEqual([{ id: "t1", ref: { baustelleKey: `${TAG}|0|0` } }, { id: "t9" }]);
  });
  it("tour 4 (n-4c) · retour : trace refusée à l'essai → rc 2, RIEN n'est écrit ; trace qui manque après l'écriture → fichier de secours, rc 1", async () => {
    const photo = { schluessel: { "state:koordination": { value: [{ id: "t1" }], version: 4 } } };
    const fabrik = (modus) => {
      const geschrieben = [];
      const tuer = async (_w, q) => {
        if (/from public\.profiles where id = /.test(q)) return [{ id: AKTEUR, aktiv: true, email: "probe@josan.example" }];
        if (/^do \$verlauf_probe\$/.test(q.trim())) throw new Error(modus === "probe" ? "staging 400: ERROR: aktion refusée (banc)" : "staging 400: ERROR: P0001: VERLAUF_PROBE_OK_ANNULE");
        if (/select public\.verlauf_anhaengen/.test(q)) return [{ r: { neu: 0, bereits: 0 } }];
        if (/from public\.event_log where idempotenz_key/.test(q)) return [];
        if (/^update public\.app_state/.test(q)) { geschrieben.push(q); return [{ key: "x" }]; }
        if (/^do \$okt_probe\$/.test(q)) throw new Error("staging 400: ERROR: P0001: OKT_PROBE_OK");
        if (/backup:woche-ersetzen:T2/.test(q)) return [{ value: photo, version: 1 }];
        if (/state:koordination/.test(q)) return [{ value: [{ id: "t1" }, { id: "t9" }], version: 5 }];
        return [];
      };
      return { tuer, geschrieben };
    };
    const a = fabrik("probe");
    const ra = await jouer(["--welt=prod", "--wiederherstellen=T2", "--anwenden", `--akteur=${AKTEUR}`], { sqlTuer: a.tuer, freigabe: true });
    expect(ra.code).toBe(2);
    expect(ra.out.join("\n")).toMatch(/REFUS : la trace du retour serait refusée par la porte du Verlauf .*aktion refusée \(banc\)/s);
    expect(a.geschrieben).toEqual([]);
    const b = fabrik("post");
    const rb = await jouer(["--welt=prod", "--wiederherstellen=T2", "--anwenden", `--akteur=${AKTEUR}`], { sqlTuer: b.tuer, freigabe: true });
    const text = rb.out.join("\n");
    expect(rb.code, text).toBe(1);
    expect(b.geschrieben.length).toBe(1);
    expect(text).toMatch(/VERLAUF-SECOURS-prod-\S+\.json/);
    expect(text).toMatch(/ÉCHEC : le retour EST fait depuis backup:woche-ersetzen:T2, mais sa trace au Verlauf manque/);
    const datei = /est gardée dans (\S+) :/.exec(text)[1];
    expect(JSON.parse(readFileSync(datei, "utf8")).spuren.map((e) => e.aktion)).toEqual(["plan_woche_zurueckgespielt"]);
  });
  //  Tour 5 (relecture R6 T4) : n5-1 retour partiel ; n5-2 clé écrite depuis la photo.
  const retourWelt = ({ photo, jetzt, scheitert = null }) => {
    const log = { updates: [], posts: [] };
    let n = 0;
    const tuer = async (_w, q) => {
      if (/from public\.profiles where id = /.test(q)) return [{ id: AKTEUR, aktiv: true, email: "probe@josan.example" }];
      if (/^do \$verlauf_probe\$/.test(q.trim())) throw new Error("staging 400: ERROR: P0001: VERLAUF_PROBE_OK_ANNULE");
      if (/select public\.verlauf_anhaengen/.test(q)) { log.posts.push(q); return [{ r: { neu: 1, bereits: 0 } }]; }
      if (/from public\.event_log where idempotenz_key/.test(q)) return [{ x: 1 }];
      if (/^update public\.app_state/.test(q)) { n += 1; if (n === scheitert) return []; log.updates.push(q); return [{ key: "x" }]; }
      if (/^do \$okt_probe\$/.test(q)) throw new Error("staging 400: ERROR: P0001: OKT_PROBE_OK");
      if (/backup:woche-ersetzen:T5/.test(q)) return [{ value: photo, version: 1 }];
      for (const [k, v] of Object.entries(jetzt)) if (q.includes(`'${k}'`)) return [v];
      return [];
    };
    return { tuer, log };
  };
  const ZWEI = { schluessel: { "state:aaa": { value: { a: 1 }, version: 4 }, "state:bbb": { value: { b: 1 }, version: 7 } } };

  it("tour 5 (n5-1) · retour sur 2 clés, la 2e écriture échoue : la 1re remise est TRACÉE comme partielle (abbruch), rc 1", async () => {
    const w = retourWelt({ photo: ZWEI, jetzt: { "state:aaa": { value: { a: 2 }, version: 5 }, "state:bbb": { value: { b: 2 }, version: 8 } }, scheitert: 2 });
    const r = await jouer(["--welt=prod", "--wiederherstellen=T5", "--anwenden", `--akteur=${AKTEUR}`], { sqlTuer: w.tuer, freigabe: true });
    const text = r.out.join("\n");
    expect(r.code, text).toBe(1);
    expect(w.log.updates.length).toBe(1);
    expect(w.log.posts.length, "la remise partielle a sa trace").toBe(1);
    const post = w.log.posts[0];
    expect(post).toMatch(/"schluessel":\["state:aaa"\]/);
    expect(post, "pas tracée comme complète").not.toMatch(/"schluessel":\["state:aaa","state:bbb"\]/);
    expect(post).toMatch(/"abbruch":"ÉCHEC du retour sur state:bbb/);
    expect(post).toMatch(/INTERROMPU/);
    expect(post).toMatch(/"geplant":2/);
    expect(text).toMatch(/Remises : state:aaa \(trace posée au Verlauf\)\. La photo backup:woche-ersetzen:T5 reste/);
  });

  it("tour 5 (n5-2) · une clé écrite depuis la photo (version > photo + 1) : ATTENTION, REFUS sans --trotz-neuerer-version, rien n'est écrit ; avec le drapeau : remise", async () => {
    const jetzt = { "state:aaa": { value: { a: 2 }, version: 5 }, "state:bbb": { value: { b: 3 }, version: 9 } };
    const plan = retourWelt({ photo: ZWEI, jetzt });
    const p = await jouer(["--welt=prod", "--wiederherstellen=T5"], { sqlTuer: plan.tuer, freigabe: true });
    expect(p.code).toBe(0);
    expect(p.out.join("\n")).toMatch(/ATTENTION : state:bbb est à la version 9, la photo à 7 : 1 écriture\(s\) APRÈS la nôtre ; le retour les effacerait/);
    expect(p.out.join("\n")).not.toMatch(/ATTENTION : state:aaa/);
    for (const flag of ["--anwenden", "--probe"]) {
      const w = retourWelt({ photo: ZWEI, jetzt });
      const r = await jouer(["--welt=prod", "--wiederherstellen=T5", flag, `--akteur=${AKTEUR}`], { sqlTuer: w.tuer, freigabe: true });
      expect(r.code, flag).toBe(2);
      expect(r.out.join("\n")).toMatch(/REFUS : 1 clé\(s\) écrite\(s\) depuis la photo .*--trotz-neuerer-version.*Rien n'est écrit/);
      expect(w.log.updates).toEqual([]);
      expect(w.log.posts).toEqual([]);
    }
    const ok = retourWelt({ photo: ZWEI, jetzt });
    const r = await jouer(["--welt=prod", "--wiederherstellen=T5", "--anwenden", "--trotz-neuerer-version", `--akteur=${AKTEUR}`], { sqlTuer: ok.tuer, freigabe: true });
    expect(r.code, r.out.join("\n")).toBe(0);
    expect(ok.log.updates.length).toBe(2);
    expect(ok.log.posts.length).toBe(1);
  });
});
