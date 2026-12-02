// ============================================================
//  NETZ — LA DÉCISION ÉCRITE DU 02.12 (Stufe 3 par défaut) SOUS LES GARDE-FOUS §7 ÉLARGIS (M9, 02.12, restack r68).
//  20261202000480 (netz:schutz_erweitert_1202) × 20261202000500/000510 (netz:echt_anwenden_1202). Monde de la matrice
//  RLS (droits de PRODUCTION, toutes les migrations). La propriété que M3 demande :
//   (1) clé schutz_erweitert AN, PUIS la décision appliquée (netz_echt_anwenden, l'ordre de la fiche 000480) :
//       chaque élément (Ablauf, étape) de la LISTE DORÉE de netz-schutz-erweitert-1202-pglite que 000480 protège
//       reste à ≤ 1 pour les quatre actions (gewollt 3), la paie à 0 ; chaque élément sans garde-fou est à 3 ;
//   (2) la catégorie rendue par netz_motor_stufe est celle écrite À LA MAIN dans la liste dorée (« extra » pour les
//       5 ids du lot 000480) — jamais tirée du classifieur ;
//   (3) clé AUS rééteinte APRÈS la décision (000510 R6 : netz_echt_standard_frei faux sans la clé) : le défaut retombe à 1,
//       plus aucun élément à 3 (avant R6, jahresabschluss et d'autres tombaient à 3) ; AN le remonte ; (3bis) le cache R3 :
//       la clé est lue une fois par transaction ; (0) l'appel refuse 55000 sans la clé (000510 R4) ;
//   (4) netz_schutz_liste sous la décision : les éléments sans garde-fou y sont (Stufe 3, automatiques), jamais un
//       élément que la liste dorée protège ;
//   (5) les éléments que netz-echt-anwenden-1202-pglite juge « non protégés, Stufe 3 » (clé AUS dans ce banc) le
//       restent sous la clé AN : ce banc n'a rien à adapter.
//  La liste dorée est LUE dans le banc netz-schutz-erweitert-1202-pglite (une seule source, écrite à la main).
//  DONNÉES : la fixture lecture seule du modèle prod du 28.11 (aucun nom de personne).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const AKT = ["starten", "schliessen", "weitergeben", "erinnern"];
const CODE = { P: "paie", PL: "plan", PE: "person", S: "signatur", K: "kunde", G: "geld", I: "irreversibel", "-": null };
const LOT = ["jahresabschluss", "steuer_finanzamt", "ust_bwa", "rechnung_verfolgung", "ausschreibung_angebot"];   // schutz_extra de 000480 sous AN
const CLE = "netz:schutz_erweitert_1202";
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an" };   // l'état de la prod au 02.12 (comme netz-echt-anwenden-1202-pglite)

const PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json"), "utf8")).ablaeufe;
/** la LISTE DORÉE (B) du banc netz-schutz-erweitert-1202-pglite, lue telle qu'écrite (« A | s1 s2 … ») */
const GOLDEN = (() => {
  const t = fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/netz-schutz-erweitert-1202-pglite.test.js"), "utf8");
  const a = t.indexOf("const GOLDEN = {");
  const block = t.slice(a, t.indexOf("\n};", a));
  return Object.fromEntries([...block.matchAll(/^\s+(\w+): "([^"]+)",/gm)].map((m) => [m[1], m[2]]));
})();
/** [element, ablauf, nr, catégorie attendue (null = aucun garde-fou)] — sous AN, les ids du lot sont « extra » à chaque niveau */
function erwartet(id, zeile) {
  const [a, s] = zeile.split("|").map((x) => x.trim());
  const k = (c) => (LOT.includes(id) ? "extra" : CODE[c]);
  return [[id, id, null, k(a)], ...s.split(/\s+/).map((c, i) => [`${id}#${i + 1}`, id, i + 1, k(c)])];
}
const ELEMENTE = Object.entries(GOLDEN).flatMap(([id, z]) => erwartet(id, z));

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}
const stufe = async (k, a, n, s = null) => (await eins("select public.netz_motor_stufe($1, $2, $3, $4, false) r", [k, a, n, s])).r;
/** les quatre actions de chaque élément de la liste dorée : [element, attendu, [{stufe, gewollt, schutz} × 4]] */
const urteile = async () => {
  const out = [];
  for (const [el, a, n, k] of ELEMENTE) {
    const r = [];
    for (const akt of AKT) r.push(await stufe(akt, a, n));
    out.push([el, k, r]);
  }
  return out;
};

let antwort; let ohneSchutz;
beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-02', false)");
  await schalter(KEYS);
  for (const a of PROD) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing",
      [a.id, a.name, J(a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 })))]);
  }
  // les éléments du banc netz-echt-anwenden-1202-pglite (mêmes ids, noms, titres)
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
    ('pruefung_folge', 'Prüfung', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Prüfen","frist_werktage":0},{"nr":2,"funktion_id":"verwaltung","titel":"Nachfassen","frist_werktage":1}]'),
    ('qm_jahresbewertung', 'QM-Jahresbewertung', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Bewertung vorbereiten","frist_werktage":2}]')`);
  // (0) sans la clé des garde-fous élargis, la porte refuse (000510 R4)
  await schalter({ "netz:echt_anwenden_1202": "an" });
  try { await q("select public.netz_echt_anwenden() r"); ohneSchutz = "kein Fehler"; } catch (e) { ohneSchutz = `${e.code} ${e.message}`; }
  // (1) l'ordre de la fiche 000480 : la clé AVANT le passage du niveau par défaut à 3
  await schalter({ [CLE]: "an", "netz:echt_anwenden_1202": "an" });
  try { antwort = (await q("select public.netz_echt_anwenden() r"))[0].r; } catch (e) { antwort = `${e.code} ${e.message}`; }
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · décision du 02.12 (000500/000510) × garde-fous élargis (000480)", () => {
  it("(0) la décision est appliquée : version 2, réel, défaut 3 pour les quatre actions ; schutz_extra du réglage intact (vide)", async () => {
    expect(ohneSchutz).toMatch(/^55000 Erst netz:schutz_erweitert_1202 einschalten/);
    expect(antwort, J(antwort)).toMatchObject({ version: 2, vorher_version: 1, schon_angewendet: false, testmodus: false });
    const w = (await eins("select public.netz_motor_werte() r")).r;
    expect(w).toMatchObject({ testmodus: false, stufe_max: 3, stufen_standard: { starten: 3, schliessen: 3, erinnern: 3, weitergeben: 3 } });
    expect(w.schutz_extra).toEqual([]);   // la liste du lot est ajoutée À LA LECTURE par 000480, jamais écrite
    expect((await eins("select count(*)::int n from public.netz_motor_stufen")).n).toBe(0);   // tout vient du défaut
    expect((await eins("select public.netz_echt_standard_frei() r")).r).toBe(true);
    expect(Object.keys(GOLDEN).sort()).toEqual(PROD.map((a) => a.id).sort());   // la liste dorée lue = les 48 Abläufe
  });

  it("(1)(2) clé AN : tout élément protégé par la liste dorée à ≤ 1 (paie 0), sa catégorie = celle écrite à la main ; tout élément sans garde-fou à 3", async () => {
    await schalter({ [CLE]: "an" });
    const r = await urteile();
    const falsch = [];
    let geschuetzt = 0; let frei = 0; let paie = 0;
    for (const [el, k, vier] of r) {
      for (const [i, x] of vier.entries()) {
        const soll = k === null ? { stufe: 3, gewollt: 3, schutz: null } : { stufe: k === "paie" ? 0 : 1, gewollt: 3, schutz: k };
        if (x.stufe !== soll.stufe || x.gewollt !== soll.gewollt || x.schutz !== soll.schutz) falsch.push(`${el} ${AKT[i]} ${J(x)} ≠ ${J(soll)}`);
      }
      if (k === null) frei += 1; else { geschuetzt += 1; if (k === "paie") paie += 1; }
    }
    expect(falsch).toEqual([]);
    expect(r.length).toBe(48 + PROD.reduce((n, a) => n + a.schritte.length, 0));
    expect(geschuetzt).toBeGreaterThan(0); expect(frei).toBeGreaterThan(0); expect(paie).toBeGreaterThan(0);
    // les ids du lot (schutz_extra sous AN) : protégés à chaque niveau
    for (const id of ["jahresabschluss", "rechnung_verfolgung", "ust_bwa"]) expect(await stufe("starten", id, 2), id).toMatchObject({ stufe: 1, schutz: "extra" });
  });

  it("(3) clé AUS après la décision (000510 R6) : le défaut retombe à 1 — tout élément de la liste dorée à ≤ 1, la paie à 0, plus rien à 3 ; AN le remonte", async () => {
    await schalter({ [CLE]: "aus" });
    expect((await eins("select public.netz_echt_standard_frei() r")).r).toBe(false);
    const r = await urteile();
    // hier (avant R6) : jahresabschluss et d'autres éléments protégés seulement par le classifieur élargi tombaient à 3
    const drei = r.filter(([, , vier]) => vier.some((x) => x.stufe > 1)).map(([el]) => el);
    expect(drei).toEqual([]);
    const falsch = [];
    for (const [el, k, vier] of r) {
      for (const [i, x] of vier.entries()) {
        const soll = k === "paie" ? 0 : 1;
        if (x.stufe !== soll || x.gewollt !== 1) falsch.push(`${el} ${AKT[i]} ${J(x)} ≠ stufe ${soll}, gewollt 1`);
      }
    }
    expect(falsch).toEqual([]);
    // le moteur dit « réel, pas automatique » ; le jumeau perd le drapeau standard_frei
    expect(await als("chefin", "select public.netz_echt_status() r")).toEqual({ echt: true, automatisch: false });
    expect((await eins("select public.netz_zwilling_verlauf_roh(28, null) r")).r.schalter).not.toHaveProperty("standard_frei");
    // la décision elle-même n'est pas touchée : rien écrit, la clé remise AN, le défaut 3 revient
    expect((await eins("select version from public.netz_motor_einstellungen where id = 1")).version).toBe(2);
    await schalter({ [CLE]: "an" });
    expect((await eins("select public.netz_echt_standard_frei() r")).r).toBe(true);
    const [el, a, n] = ELEMENTE.find(([, , , k]) => k === null);
    for (const akt of AKT) expect(await stufe(akt, a, n), `${el} ${akt}`).toMatchObject({ stufe: 3, gewollt: 3, schutz: null });
  });

  it("(3bis) cache R3 : la clé est lue DANS le calcul mis en cache, une fois par transaction — un changement est vu à la transaction suivante", async () => {
    const [, a, n] = ELEMENTE.find(([, , , k]) => k === null);
    await schalter({ [CLE]: "an" });
    await db.exec("begin");
    try {
      expect((await stufe("starten", a, n)).stufe).toBe(3);   // le cache de la transaction : vrai
      await schalter({ [CLE]: "aus" });
      expect((await stufe("starten", a, n)).stufe).toBe(3);   // même transaction : le cache tient (comme une écriture directe du réglage)
    } finally { await db.exec("commit"); }
    expect((await stufe("starten", a, n)).stufe).toBe(1);     // transaction suivante : la clé AUS est vue, défaut 1
    await schalter({ [CLE]: "an" });
    expect((await stufe("starten", a, n)).stufe).toBe(3);
  });

  it("(4) netz_schutz_liste sous la décision : les éléments sans garde-fou à 3 (automatiques), jamais un élément protégé", async () => {
    await schalter({ [CLE]: "an" });
    const l = await als("chefin", "select public.netz_schutz_liste() r");
    expect(l, J(l).slice(0, 300)).toMatchObject({ stufen_an: true });
    const drin = new Set(l.liste.map((z) => `${z.art}:${z.element}`));
    const geschuetzt = ELEMENTE.filter(([, , , k]) => k !== null).map(([el, , n]) => `${n == null ? "ablauf" : "schritt"}:${el}`);
    const frei = ELEMENTE.filter(([, , , k]) => k === null).map(([el, , n]) => `${n == null ? "ablauf" : "schritt"}:${el}`);
    expect(geschuetzt.filter((e) => drin.has(e))).toEqual([]);
    expect(frei.filter((e) => !drin.has(e))).toEqual([]);
    for (const z of l.liste.filter((x) => frei.includes(`${x.art}:${x.element}`))) {
      expect(z, J(z)).toMatchObject({ hoechste: 3, jetzt_automatisch: true, stufen: { starten: 3, schliessen: 3, weitergeben: 3, erinnern: 3 } });
    }
  });

  it("(5) les éléments « non protégés, Stufe 3 » de netz-echt-anwenden-1202-pglite le restent sous la clé AN", async () => {
    await schalter({ [CLE]: "an" });
    for (const [a, n, s] of [["pruefung_folge", 1, null], ["pruefung_folge", null, null], ["pruefung_folge", 2, null], ["unbekannt_spaeter", 1, null],
      [null, null, "glocke:s98_qe"], ["qm_jahresbewertung", 1, "glocke:s98_qe"]]) {
      for (const akt of AKT) expect(await stufe(akt, a, n, s), J([akt, a, n, s])).toEqual({ stufe: 3, gewollt: 3, schutz: null });
    }
  });
});
