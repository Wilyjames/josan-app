// ============================================================
//  NETZ — LA DÉCISION ÉCRITE DU 02.12 (Stufe 3 par défaut) SOUS LE CLASSEMENT EXPLICITE (M9, 02.12, restack r68-final).
//  20261202000480 (netz:schutz_erweitert_1202 : netz_schutz_klassen, darf_3) × 20261202000500/000510
//  (netz:echt_anwenden_1202). Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations).
//  PRINCIPE M3 (F2) : le défaut 3 de la décision ne vaut QUE pour un geste darf_3 (classé « frei », aucun mot §7, clé
//  AN). Tout élément non classé — présent ou créé plus tard — reste à 1 (« neu ») ; un mot §7 = 1 ; la paie = 0.
//  Le banc ne lit RIEN de la table des classes : il juge par l'API de 000480 (netz_schutz_darf_3, darf_3 de
//  netz_motor_stufe, netz_schutz_einstufen, netz_schutz_einstufung, netz_schutz_liste).
//   (0) l'appel refuse 55000 sans la clé (000510 R4) ; puis la décision appliquée (version 2, défaut 3, aucune ligne) ;
//   (1) le modèle prod du 28.11 : niveau 3 ⇔ darf_3, pour chaque Ablauf, chaque étape et les quatre actions ; sinon ≤ 1
//       (schutz jamais nul), paie 0 ; il y a des deux ;
//   (2) un Ablauf créé APRÈS l'appel : 1 (« neu ») — listé dans l'Einstufung, absent d'« Automatisch ohne Schutz » —
//       jusqu'à son classement « frei » par netz_schutz_einstufen, puis 3 ; un mot §7 classé « frei » : 1 ; la paie : 0 ;
//   (3) clé AUS après la décision (R6) : plus rien à 3 ; AN : retour ; (3bis) F3 : un changement de clé DANS la
//       transaction est vu tout de suite par les deux caches (netz_schutz_cache, netz_echt_frei_tx) ;
//   (C) F3 : une instruction (tous les niveaux) et un passage du moteur = UNE lecture de read_from et UNE de la table
//       (000480), UNE évaluation de la condition (000510) ; le nombre de lectures d'app_config ne dépend pas du nombre
//       d'éléments (aucune requête par élément) ;
//   (4) netz_schutz_liste sous la décision : exactement les éléments à ≥ 2 (darf_3), jamais un élément à ≤ 1.
//  DONNÉES : la fixture lecture seule du modèle prod du 28.11 (aucun nom de personne) ; Abläufe du banc inventés.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const AKT = ["starten", "schliessen", "weitergeben", "erinnern"];
const CLE = "netz:schutz_erweitert_1202";
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an" };   // l'état de la prod au 02.12 (comme netz-echt-anwenden-1202-pglite)

const PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json"), "utf8")).ablaeufe;
/** [element, ablauf, nr] : chaque Ablauf du modèle prod et chacune de ses étapes */
const ELEMENTE = PROD.flatMap((a) => [[a.id, a.id, null], ...a.schritte.map((s, i) => [`${a.id}#${s.nr ?? i + 1}`, a.id, s.nr ?? i + 1])]);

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
const darf3 = async (a, n, s = null) => (await eins("select public.netz_schutz_darf_3($1, $2, $3) d", [a, n, s])).d;
/** la Leitung classe UN élément par l'écran (netz_schutz_einstufen) ; la version lue dans le refus PT409 si l'élément existe déjà */
async function einstufen(art, element, kategorie) {
  const rpc = "select public.netz_schutz_einstufen($1, $2, $3, $4, $5, 'banc netz-echt-schutz') r";
  let r = await als("chefin", rpc, [art, element, kategorie, 0, kategorie === "frei"]);
  const m = typeof r === "string" && r.match(/^PT409 .*Version (\d+)/);
  if (m) r = await als("chefin", rpc, [art, element, kategorie, Number(m[1]), kategorie === "frei"]);
  if (typeof r === "string") throw new Error(`einstufen ${art} ${element}: ${r}`);
  return r;
}
const urteile = async () => {
  const out = [];
  for (const [el, a, n] of ELEMENTE) {
    const r = [];
    for (const akt of AKT) r.push(await stufe(akt, a, n));
    out.push([el, a, n, await darf3(a, n), r]);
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
  // (0) sans la clé des garde-fous élargis, la porte refuse (000510 R4)
  await schalter({ "netz:echt_anwenden_1202": "an" });
  try { await q("select public.netz_echt_anwenden() r"); ohneSchutz = "kein Fehler"; } catch (e) { ohneSchutz = `${e.code} ${e.message}`; }
  // l'ordre de la fiche 000480 : la clé AVANT le passage du niveau par défaut à 3
  await schalter({ [CLE]: "an", "netz:echt_anwenden_1202": "an" });
  try { antwort = (await q("select public.netz_echt_anwenden() r"))[0].r; } catch (e) { antwort = `${e.code} ${e.message}`; }
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · décision du 02.12 (000500/000510) × classement explicite (000480) — le niveau 3 seulement pour « frei »", () => {
  it("(0) la décision est appliquée : version 2, réel, défaut 3 pour les quatre actions ; aucune ligne de niveau ; schutz_extra du réglage intact", async () => {
    expect(ohneSchutz).toMatch(/^55000 Erst netz:schutz_erweitert_1202 einschalten/);
    expect(antwort, J(antwort)).toMatchObject({ version: 2, vorher_version: 1, schon_angewendet: false, testmodus: false });
    const w = (await eins("select public.netz_motor_werte() r")).r;
    expect(w).toMatchObject({ testmodus: false, stufe_max: 3, stufen_standard: { starten: 3, schliessen: 3, erinnern: 3, weitergeben: 3 } });
    expect(w.schutz_extra).toEqual([]);
    expect((await eins("select count(*)::int n from public.netz_motor_stufen")).n).toBe(0);   // tout vient du défaut
    expect((await eins("select public.netz_echt_standard_frei() r")).r).toBe(true);
  });

  it("(1) modèle prod : niveau 3 ⇔ darf_3 (classé « frei », aucun mot §7) ; sinon ≤ 1 avec un garde-fou nommé, la paie à 0", async () => {
    await schalter({ [CLE]: "an" });
    const r = await urteile();
    const falsch = [];
    let frei = 0; let geschuetzt = 0; let paie = 0;
    for (const [el, , , d, vier] of r) {
      for (const [i, x] of vier.entries()) {
        const soll = d ? { stufe: 3, gewollt: 3, schutz: null, darf_3: true }
          : { stufe: x.schutz === "paie" ? 0 : 1, gewollt: 3, darf_3: false };
        if (Object.entries(soll).some(([k, v]) => x[k] !== v) || (!d && x.schutz == null)) falsch.push(`${el} ${AKT[i]} ${J(x)} (darf_3 ${d})`);
      }
      if (d) frei += 1; else { geschuetzt += 1; if (vier[0].schutz === "paie") paie += 1; }
    }
    expect(falsch).toEqual([]);
    expect(r.length).toBe(PROD.length + PROD.reduce((n, a) => n + a.schritte.length, 0));
    expect(frei).toBeGreaterThan(0); expect(geschuetzt).toBeGreaterThan(0); expect(paie).toBeGreaterThan(0);
    console.log(`(1) modèle prod : ${r.length} éléments — ${frei} à 3 (darf_3), ${geschuetzt} à ≤ 1 (dont ${paie} paie à 0)`);
    // les ids du lot (schutz_extra sous AN) : protégés à chaque niveau
    for (const id of ["jahresabschluss", "rechnung_verfolgung", "ust_bwa"]) expect(await stufe("starten", id, 2), id).toMatchObject({ stufe: 1, schutz: "extra" });
  });

  it("(2) un Ablauf créé APRÈS l'appel : 1 (« neu ») jusqu'à son classement « frei », puis 3 ; un mot §7 classé « frei » : 1 ; la paie : 0", async () => {
    await schalter({ [CLE]: "an" });
    await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
      ('banc_fotodoku', 'Fotodokumentation', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Fotos ablegen","frist_werktage":1},{"nr":2,"funktion_id":"verwaltung","titel":"Ordner sortieren","frist_werktage":1}]'),
      ('banc_kunde', 'Angebot an den Kunden', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Angebot schicken","frist_werktage":1}]'),
      ('banc_lohn', 'Löhne überweisen', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Überweisung","frist_werktage":1}]')`);
    // neu : chaque élément, chaque action à 1, « neu », jamais darf_3 ; un geste sans sujet aussi
    for (const [a, n] of [["banc_fotodoku", null], ["banc_fotodoku", 1], ["banc_fotodoku", 2], ["banc_kunde", 1]]) {
      for (const akt of AKT) expect(await stufe(akt, a, n), J([akt, a, n])).toMatchObject({ stufe: 1, gewollt: 3, darf_3: false });
    }
    expect((await stufe("starten", "banc_fotodoku", 1)).schutz).toBe("neu");
    expect(await stufe("starten", null, null)).toMatchObject({ stufe: 1, schutz: "neu", darf_3: false });
    expect(await stufe("starten", null, null, "regel:banc_neu")).toMatchObject({ stufe: 1, schutz: "neu", darf_3: false });
    for (const akt of AKT) expect(await stufe(akt, "banc_lohn", 1), akt).toMatchObject({ stufe: 0, schutz: "paie", darf_3: false });
    // l'écran : l'Einstufung le montre (« neu »), « Automatisch ohne Schutz » ne le montre pas
    const e0 = await als("chefin", "select public.netz_schutz_einstufung() r");
    expect(e0.offen.map((z) => `${z.art}:${z.element}`)).toEqual(expect.arrayContaining(["ablauf:banc_fotodoku", "schritt:banc_fotodoku#1", "schritt:banc_fotodoku#2"]));
    const l0 = await als("chefin", "select public.netz_schutz_liste() r");
    expect(l0.liste.filter((z) => z.element.startsWith("banc_"))).toEqual([]);
    // la Leitung classe l'Ablauf et l'étape 1 « frei » : 3 ; l'étape 2, non classée : toujours 1
    await einstufen("ablauf", "banc_fotodoku", "frei");
    await einstufen("schritt", "banc_fotodoku#1", "frei");
    for (const akt of AKT) {
      expect(await stufe(akt, "banc_fotodoku", null), akt).toEqual({ stufe: 3, gewollt: 3, schutz: null, darf_3: true });
      expect(await stufe(akt, "banc_fotodoku", 1), akt).toEqual({ stufe: 3, gewollt: 3, schutz: null, darf_3: true });
      expect(await stufe(akt, "banc_fotodoku", 2), akt).toMatchObject({ stufe: 1, schutz: "neu", darf_3: false });
    }
    expect(await darf3("banc_fotodoku", 1)).toBe(true);
    // un mot §7 (Kunde, Angebot) classé « frei » : 1 ; la paie classée « frei » : 0
    await einstufen("ablauf", "banc_kunde", "frei"); await einstufen("schritt", "banc_kunde#1", "frei");
    await einstufen("ablauf", "banc_lohn", "frei"); await einstufen("schritt", "banc_lohn#1", "frei");
    for (const akt of AKT) {
      expect(await stufe(akt, "banc_kunde", 1), akt).toMatchObject({ stufe: 1, gewollt: 3, schutz: "kunde", darf_3: false });
      expect(await stufe(akt, "banc_lohn", 1), akt).toMatchObject({ stufe: 0, schutz: "paie", darf_3: false });
    }
    const l1 = await als("chefin", "select public.netz_schutz_liste() r");
    expect(l1.liste.filter((z) => z.element.startsWith("banc_")).map((z) => `${z.art}:${z.element}`)).toEqual(["ablauf:banc_fotodoku", "schritt:banc_fotodoku#1"]);
  });

  it("(3) clé AUS après la décision (000510 R6) : plus rien à 3 (défaut 1, gewollt 1), la paie à 0 ; AN le remonte pour les seuls « frei »", async () => {
    await schalter({ [CLE]: "aus" });
    expect((await eins("select public.netz_echt_standard_frei() r")).r).toBe(false);
    const r = await urteile();
    const falsch = [];
    for (const [el, , , d, vier] of r) {
      expect(d).toBe(false);   // AUS : darf_3 jamais
      for (const [i, x] of vier.entries()) if (x.stufe > 1 || x.gewollt !== 1 || "darf_3" in x) falsch.push(`${el} ${AKT[i]} ${J(x)}`);
    }
    expect(falsch).toEqual([]);
    for (const akt of AKT) expect(await stufe(akt, "banc_fotodoku", 1), akt).toEqual({ stufe: 1, gewollt: 1, schutz: null });   // AUS : la forme d'hier
    expect(await als("chefin", "select public.netz_echt_status() r")).toEqual({ echt: true, automatisch: false });
    expect((await eins("select public.netz_zwilling_verlauf_roh(28, null) r")).r.schalter).not.toHaveProperty("standard_frei");
    expect((await eins("select version from public.netz_motor_einstellungen where id = 1")).version).toBe(2);   // la décision n'est pas touchée
    await schalter({ [CLE]: "an" });
    expect((await eins("select public.netz_echt_standard_frei() r")).r).toBe(true);
    expect(await als("chefin", "select public.netz_echt_status() r")).toEqual({ echt: true, automatisch: true });
    expect(await stufe("starten", "banc_fotodoku", 1)).toMatchObject({ stufe: 3, darf_3: true });
    expect(await stufe("starten", "banc_fotodoku", 2)).toMatchObject({ stufe: 1, schutz: "neu" });
  });

  it("(3bis) F3 : un changement de clé DANS la transaction est vu tout de suite, par les deux caches (classement et décision)", async () => {
    await schalter({ [CLE]: "an" });
    await db.exec("begin");
    try {
      expect(await stufe("starten", "banc_fotodoku", 1)).toMatchObject({ stufe: 3, darf_3: true });
      await schalter({ [CLE]: "aus" });
      expect(await stufe("starten", "banc_fotodoku", 1)).toEqual({ stufe: 1, gewollt: 1, schutz: null });   // les deux caches relisent : défaut 1, forme d'hier
      expect((await eins("select public.netz_echt_frei_tx() r")).r).toBe(false);
      await schalter({ [CLE]: "an" });
      expect(await stufe("starten", "banc_fotodoku", 1)).toMatchObject({ stufe: 3, darf_3: true });
      // une écriture directe du réglage (hors Steuerung, sans version) : vue tout de suite, R5 (1)
      await q(`update public.netz_motor_einstellungen set werte = werte || '{"stufen_standard": {"starten": 3, "schliessen": 3, "erinnern": 2, "weitergeben": 3}}'::jsonb where id = 1`);
      expect(await stufe("starten", "banc_fotodoku", 1)).toMatchObject({ stufe: 1, darf_3: true });
    } finally { await db.exec("rollback"); }
    expect(await stufe("starten", "banc_fotodoku", 1)).toMatchObject({ stufe: 3, darf_3: true });
  });

  it("(C) F3 : une instruction et un passage = UNE lecture de read_from, UNE de la table des classes, UNE évaluation de la décision ; rien par élément", async () => {
    await schalter({ [CLE]: "an" });
    await q("create temp table banc_el (a text, n int)");
    for (const [, a, n] of ELEMENTE) await q("insert into banc_el values ($1, $2)", [a, n]);
    const scans = "(select sum(pg_stat_get_xact_numscans(x))::int from (select 'public.app_config'::regclass::oid x union all select i.indexrelid from pg_index i where i.indrelid = 'public.app_config'::regclass) y)";
    const zaehlen = async (sql) => {
      await db.exec("begin");
      try {
        const v = (await eins(`select ${scans} ac`)).ac;
        const r = await eins(sql);
        const n = await eins(`select ${scans} ac, current_setting('josan.netz_schutz_lesungen', true) l, current_setting('josan.netz_schutz_klassen_lesungen', true) kl,
          current_setting('josan.netz_echt_lesungen', true) e`);
        return { ac: n.ac - v, l: n.l, kl: n.kl, e: n.e, r };
      } finally { await db.exec("commit"); }
    };
    const sql = (lim) => `select count(*)::int n, count(*) filter (where (s ->> 'stufe')::int = 3)::int drei from (select public.netz_motor_stufe(k.aktion, e.a, e.n, null, false) s
      from (select * from banc_el order by a, n nulls first limit ${lim}) e cross join unnest(array['starten', 'schliessen', 'weitergeben', 'erinnern']) k(aktion)) x`;
    // N1 (13.12, ordre Z1) : le petit échantillon doit passer par les mêmes chemins que le grand — au moins un niveau 3 :
    // 20261213120000 lit sa clé (zwilling:alle_sinne_1213, une fois par instruction depuis 696400) seulement au-dessus du
    // niveau 1 ; sans niveau 3 dans les 20 premiers éléments, cette lecture unique passait pour « par élément ».
    let klein = await zaehlen(sql(20));
    for (const lim of [50, 100, 200, 400]) { if (klein.r.drei > 0) break; klein = await zaehlen(sql(lim)); }
    expect(klein.r.drei).toBeGreaterThan(0);
    expect(klein.r.n).toBeLessThan(4 * ELEMENTE.length);
    const gross = await zaehlen(sql(100000));
    expect(gross.r.n).toBe(4 * ELEMENTE.length);
    expect(gross.r.drei).toBeGreaterThan(0);
    for (const z of [klein, gross]) expect({ l: z.l, kl: z.kl, e: z.e }, J(z)).toEqual({ l: "1", kl: "1", e: "1" });
    expect(gross.ac).toBe(klein.ac);   // les lectures d'app_config ne dépendent pas du nombre d'éléments (20 × 4 contre tous × 4)
    expect(gross.ac).toBeLessThanOrEqual(4);
    // un passage du moteur réel (une transaction, une instruction) avec du travail : des rappels à juger
    await q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1) on conflict do nothing");
    await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
      (gen_random_uuid(), $1, 'verwaltung', 'haupt', '2026-01-01', null)`, [KONTEN.teamleiter.sub]);
    await q("select public.netz_motor_ticken()");   // le premier passage réel (R3a : echt_seit) — hors compte
    for (let i = 0; i < 6; i += 1) {
      await q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
        values ($1, 1, $2, 'motor', 'verwaltung', $3, '2026-11-20', '2026-11-20 08:00+00')`, [i % 2 ? "banc_fotodoku" : "banc_kunde", `c${i}`, KONTEN.teamleiter.sub]);
    }
    // M13, 04.12 : l'origine lissée du moteur part du jour de son premier passage RÉEL (echt_seit = now()),
    // pas de tb.heute. Écrit le 02.12, le banc posait tb.heute = 04.12, soit deux jours ouvrés après now() ce
    // jour-là. Depuis le 03.12, l'écart tombait à 0 ou 1 : plus aucun geste jugé, rouge à coup sûr. Le jour du
    // passage est désormais « aujourd'hui (Berlin) + 2 jours ouvrés », compté par la fonction du moteur.
    const { h: passTag } = await eins(`select min(d)::date::text h from generate_series((now() at time zone 'Europe/Berlin')::date + 1,
      (now() at time zone 'Europe/Berlin')::date + 14, interval '1 day') d
      where public.netz_motor_werktage_seit((now() at time zone 'Europe/Berlin')::date, d::date) >= 2`);
    await q("select set_config('tb.heute', $1, false)", [passTag]);
    const a0 = (await eins("select count(*)::int n from public.netz_motor_aktionen")).n;
    const lauf = await zaehlen("select public.netz_motor_ticken() r");
    await q("select set_config('tb.heute', '2026-12-02', false)");
    const a1 = (await eins("select count(*)::int n from public.netz_motor_aktionen")).n;
    expect(a1 - a0, J(lauf.r)).toBeGreaterThan(1);   // le passage a jugé des gestes
    expect({ l: lauf.l, kl: lauf.kl, e: lauf.e }, J(lauf)).toEqual({ l: "1", kl: "1", e: "1" });
    console.log(`(C) ${gross.r.n} niveaux en une instruction : app_config ${gross.ac} lecture(s) (${klein.r.n} niveaux : ${klein.ac}) ; read_from ${gross.l}, classes ${gross.kl}, décision ${gross.e} ; un passage : ${lauf.l}/${lauf.kl}/${lauf.e}`);
    await q("drop table banc_el");
  });

  it("(4) netz_schutz_liste sous la décision : exactement les éléments du modèle prod à ≥ 2 (darf_3), jamais un élément à ≤ 1", async () => {
    await schalter({ [CLE]: "an" });
    const l = await als("chefin", "select public.netz_schutz_liste() r");
    expect(l, J(l).slice(0, 300)).toMatchObject({ stufen_an: true });
    const drin = new Map(l.liste.map((z) => [`${z.art}:${z.element}`, z]));
    const r = await urteile();
    const falsch = [];
    for (const [el, , n, d, vier] of r) {
      const key = `${n == null ? "ablauf" : "schritt"}:${el}`;
      const hoch = vier.some((x) => x.stufe >= 2);
      if (hoch !== drin.has(key) || hoch !== d) falsch.push(`${key} liste ${drin.has(key)} stufe ${J(vier.map((x) => x.stufe))} darf_3 ${d}`);
    }
    expect(falsch).toEqual([]);
    for (const z of l.liste) {
      expect(z.hoechste, J(z)).toBeGreaterThanOrEqual(2);
      expect(z.jetzt_automatisch, J(z)).toBe(true);
    }
  });
});
