// ============================================================
//  M40-W2 (06.12) — 20261206110300 : sous netz:kunde_stufe3_1204, la FACTURATION et les étapes d'un Ablauf « paie » restent ≤ 1
//  (décision M3 13:12Z, après le OUI de la propriétaire à la clé). Monde : toutes les migrations + le catalogue 1204
//  (katalogModelle-1204.gen.json : 53 Abläufe, 251 étapes = 304 gestes, le compte mesuré par M3 en prod), noms et titres repris
//  de l'export prod du 28.11 quand l'Ablauf / l'étape y figure (ids, noms, titres — aucune personne, aucune donnée de paie).
//  La BASE = l'inverse de 20261206110300 joué dans une transaction annulée (= 20261204200310 en vigueur).
//   ① clé AUS : corps de départ à l'octet (lignes « -- W2 1206 » ôtées) ; moteur (× 4 actions), jumeau (verlauf) et motifs de la
//      proposition (netz_stufe3_grund) = la base, à l'octet (md5)
//   ② clé AN : rouge avant / vert après sur les gestes cités par M3 (Rechnung, Storno, Lexoffice, abrechnen ; étapes « paie »)
//   ③ clé AN : la liste COMPLÈTE des gestes qui montent (avant / après) — seuls des gestes sans argent ni paie
//   ④ le jumeau (geldGeste + verlauf.kunde_geld) est aussi strict que le moteur, geste par geste ; la base ne l'était pas
//   ⑤ objets et droits ; ⑥ inverse : 55000 sous la clé, corps de 200310 à l'octet, re-aller ; ⑦ paie jamais lue, 0 DELETE
//   NON de RK (16:11Z) → décisions M3 : ③ bis les 40 SIGNAUX « kunde » × 4 actions (schritt:/ende:/kette: résolus vers leur Ablauf,
//   règle ③ « Ablauf geld », racines abrech / angebot), listes avant / après écrites ; numéro 20261206110300. Monde SAISIE : …-saisie-pglite.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { geldGeste, geldStufe1Von, kundeGeldVon } from "../reglerSimulation.js";

const J = (x) => JSON.stringify(x);
const KCLE = "netz:kunde_stufe3_1204";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261206110300_netz_kunde_stufe3_rechnung.sql");
const INV = lies("supabase/rollback/20261206110300_netz_kunde_stufe3_rechnung_inverse.sql");
const M200310 = lies("supabase/migrations/20261204200310_netz_kunde_stufe3.sql");
const md5 = (s) => crypto.createHash("md5").update(typeof s === "string" ? s : J(s)).digest("hex");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const KOMMA = "'[]'::jsonb) end,   -- lot T14 · W2 1206 : la virgule pour kunde_geld (hier : « end)); »)";
const ohneW2 = (s) => s.split("\n").filter((l) => !l.includes("-- W2 1206")).join("\n").replace(KOMMA, "'[]'::jsonb) end));   -- lot T14");
const AKT = ["starten", "schliessen", "weitergeben", "erinnern"];
const K14 = JSON.parse(lies("src/lib/zwilling/katalogModelle-1204.gen.json"));
const P28 = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json")).ablaeufe;
const MODELLE = Array.isArray(K14.modelle) ? K14.modelle : Object.values(K14.modelle);
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an",
  "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an" };

// Les gestes cités par M3 (13:12Z) : de l'argent que le mot d'argent ne voyait pas, et des étapes d'Abläufe « paie ».
const ZITIERT_RECHNUNG = ["einsatz_zur_rechnung#4", "einsatz_zur_rechnung#5", "einsatz_zur_rechnung#6", "storno_ausgangsrechnung#1",
  "storno_ausgangsrechnung#2", "storno_ausgangsrechnung#4", "storno_ausgangsrechnung#5", "baustellenende#3", "nachtrag#5", "nachtrag#6", "nachtrag#7"];
const ZITIERT_PAIE = ["abwesenheit_ersatz#3", "projekt_controlling#4", "unterkunft_problem#1", "unterkunft_problem#4"];
// ③ La liste ATTENDUE des gestes qui montent sous la clé APRÈS 20261206110300 (action « starten » ; les 4 actions : la même) —
//    chacun justifié dans le rapport W2-kunde-stufe3-pret : aucun mot d'argent, aucune racine de facturation, Ablauf non « paie ».
//    M40-W2 (06.12, NON de RK → décision M3) : la racine « angebot » retient aussi neue_baustelle#2,3,5,6 (nom de l'Ablauf « vom
//    Angebot bis zum Baustellenstart » ; règle stricte sur le texte entier, décision M3 15:03Z) : 16 → 12.
const HOCH_NACH = ["audit_probe", "audit_probe#1", "baustellenende#1", "baustellenende#4", "ln_anforderung#1", "ln_anforderung#2",
  "ln_anforderung#4", "nichtkonformitaet#1", "nichtkonformitaet#2", "nichtkonformitaet#3", "nichtkonformitaet#4", "sicherungsplan#1"];

// R1 (RK) : les signaux « kunde » qui montent APRÈS (× 4 actions, la même liste) — aucun ne porte de racine de facturation ni de
// mot d'argent, aucun ne se résout vers un Ablauf « paie » / « geld » ou un Ablauf dont le texte porte une racine (rapport W2) :
const SIG_HOCH_NACH = ["ende:audit_probe", "ende:nichtkonformitaet", "ereignis:projektierung:geprueft", "glocke:bautagebuch_behinderung",
  "glocke:ln_abgelehnt", "glocke:ln_akzeptiert", "glocke:ln_angefordert", "glocke:ln_eingereicht", "glocke:ln_klaerung", "glocke:machbarkeit_angenommen",
  "glocke:nachtrag_eingereicht", "glocke:nachtrag_entschieden", "glocke:projektierung_erinnerung", "kette:audit_probe", "regel:ln_fehlt", "regel:lv_alarm"];
// les signaux de facturation / paie que RK a vus monter (étape citée, Ablauf « paie », « abrechenbar », Ablauf retenu)
const SIG_ZITIERT = ["schritt:nachtrag#5", "schritt:projekt_controlling#4", "glocke:nachtrag_abrechenbar", "ende:nachtrag", "ende:baustellenende"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
async function imTx(fn, { basis = false, kunde = false } = {}) {
  await db.exec("begin");
  try {
    if (basis) await db.exec(INV);
    if (kunde) await schalter({ [KCLE]: "an" });
    return await fn();
  } finally { await db.exec("rollback"); }
}
const GESTEN = `with g as (select a.id, n.nr from public.tagesbericht_ablaeufe a
    cross join lateral (select null::int nr union all select (s->>'nr')::int from jsonb_array_elements(a.schritte) s where (s->>'nr') ~ '^[1-8]$') n
   where a.archiviert_am is null)`;
/** le moteur sur le catalogue entier × 4 actions, en UNE instruction */
const stufen = async () => (await eins(`${GESTEN} select jsonb_agg(jsonb_build_object('g', g.id || coalesce('#' || g.nr, ''), 'k', k.k,
    'r', public.netz_motor_stufe(k.k, g.id, g.nr, null, false)) order by g.id, g.nr nulls first, k.o) r from g cross join unnest($1::text[]) with ordinality k(k, o)`, [AKT])).r;
const gruende = async () => (await eins(`${GESTEN} select jsonb_agg(jsonb_build_object('g', g.id || coalesce('#' || g.nr, ''),
    'grund', public.netz_stufe3_grund(case when g.nr is null then 'ablauf' else 'schritt' end, g.id || coalesce('#' || g.nr, ''))) order by g.id, g.nr nulls first) r from g`)).r;
const verlauf = async () => (await eins("select public.netz_geld_stufe1_verlauf('s') r")).r;
// R1 (RK) : les SIGNAUX que le juge rend « kunde » (netz_schutz_klassen), × 4 actions, en UNE instruction
const SIGNALE = `with s as (select k.element sig from public.netz_schutz_klassen k where k.art = 'signal' and public.netz_motor_schutz(null, null, k.element) = 'kunde')`;
const sigStufen = async () => (await eins(`${SIGNALE} select jsonb_agg(jsonb_build_object('g', s.sig, 'k', k.k,
    'r', public.netz_motor_stufe(k.k, null, null, s.sig, false)) order by s.sig, k.o) r from s cross join unnest($1::text[]) with ordinality k(k, o)`, [AKT])).r;
const hoch = (an, aus, akt = "starten") => an.map((x, i) => [x, aus[i]]).filter(([x, a]) => x.k === akt && x.r.stufe > a.r.stufe).map(([x]) => x.g);
const A = {};

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter(KEYS);
  for (const m of MODELLE) {
    const alt = P28.find((x) => x.id === m.id);
    const schritte = m.schritte.map((s) => {
      const t = alt && alt.schritte.find((x) => (x.nr ?? 0) === s.nr && (x.funktion_id ?? x[0]) === s.funktion_id);
      return { nr: s.nr, funktion_id: s.funktion_id, titel: t ? (t.titel ?? t[1]) : "", frist_werktage: s.frist_werktage ?? 1 };
    });
    await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, $3, $4::jsonb)
      on conflict (id) do update set name = excluded.name, schritte = excluded.schritte`, [m.id, alt ? alt.name : m.id, m.version || 1, J(schritte)]);
    if (m.archiviert) await q("update public.tagesbericht_ablaeufe set archiviert_am = now() where id = $1", [m.id]);
  }
  await q("select public.netz_echt_anwenden()");
  await schalter({ "netz:echt_alles_1202": "an" });
  await q("select public.netz_echt_alles_anwenden()");
  await schalter({ "netz:geld_stufe1_1204": "an", "netz:paie_schritt_1204": "an" });
  A.gesten = (await eins(`${GESTEN} select count(*)::int n from g`)).n;
  // clé kunde AUS
  A.aus = { stufen: await imTx(stufen), basis: await imTx(stufen, { basis: true }), grund: await imTx(gruende), grundBasis: await imTx(gruende, { basis: true }),
    verlauf: await imTx(verlauf), verlaufBasis: await imTx(verlauf, { basis: true }) };
  // clé kunde AN
  A.an = { stufen: await imTx(stufen, { kunde: true }), basis: await imTx(stufen, { basis: true, kunde: true }),
    verlauf: await imTx(verlauf, { kunde: true }), verlaufBasis: await imTx(verlauf, { basis: true, kunde: true }),
    grund: await imTx(gruende, { kunde: true }) };
  A.sig = { aus: await imTx(sigStufen), an: await imTx(sigStufen, { kunde: true }), basis: await imTx(sigStufen, { basis: true, kunde: true }) };
  // ④ ce que le moteur décide pour chaque geste « kunde » (et chaque signal « kunde ») sous la clé
  A.kunde = await imTx(async () => (await eins(`${GESTEN},
      s as (select null::text id, null::int nr, k.element sig from public.netz_schutz_klassen k where k.art = 'signal'),
      alle as (select g.id, g.nr, null::text sig from g union all select * from s)
    select jsonb_agg(jsonb_build_object('a', alle.id, 'n', alle.nr, 's', alle.sig,
      'p', case when alle.sig is not null and alle.sig ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(alle.sig, 's') else alle.sig end,
      'deckel', public.netz_kunde_stufe3_geld(alle.id, alle.nr, alle.sig, 'kunde'))) r
      from alle where public.netz_motor_schutz(alle.id, alle.nr, alle.sig) = 'kunde'`)).r, { kunde: true });
  A.prosrc = Object.fromEntries((await q(`select proname, prosrc from pg_proc where pronamespace = 'public'::regnamespace
    and proname in ('netz_kunde_stufe3_geld', 'netz_geld_stufe1_verlauf', 'netz_kunde_stufe3_rechnungswort')`)).map((r) => [r.proname, r.prosrc]));
}, 900000);
afterAll(async () => { await db?.close(); });

describe("① clé AUS : hier à l'octet", () => {
  it("les corps redéfinis, lignes « -- W2 1206 » ôtées, = 20261204200310 ; la fonction neuve est celle de la migration", () => {
    for (const f of ["netz_kunde_stufe3_geld", "netz_geld_stufe1_verlauf"]) {
      expect(A.prosrc[f], f).toBe(korpus(MIG, f));
      expect(ohneW2(A.prosrc[f]), `${f} sans W2`).toBe(korpus(M200310, f));
      expect(A.prosrc[f]).not.toBe(korpus(M200310, f));
    }
    expect(A.prosrc.netz_kunde_stufe3_rechnungswort).toBe(korpus(MIG, "netz_kunde_stufe3_rechnungswort"));
    expect(MIG).not.toContain("function public.netz_kunde_stufe3_geldwort(");   // le bloc recopié n'est pas redéfini ici (le banc T14 le compare à netz_schutz_wortliste)
    expect(MIG).not.toContain("netz_schutz_wortliste(");          // la liste globale n'est pas touchée
  });
  it("moteur (304 gestes × 4 actions), verlauf du jumeau, motifs de la proposition = la base (md5)", () => {
    expect(A.gesten).toBe(304);
    expect(A.aus.stufen).toHaveLength(304 * 4);
    expect(md5(A.aus.stufen)).toBe(md5(A.aus.basis));
    expect(md5(A.aus.verlauf)).toBe(md5(A.aus.verlaufBasis));
    expect(A.aus.verlauf.geld_stufe1 ? A.aus.verlauf.geld_stufe1.kunde_geld : undefined).toBeUndefined();
    expect(md5(A.aus.grund)).toBe(md5(A.aus.grundBasis));
  });
});

describe("② clé AN : rouge avant, vert après, sur les gestes cités", () => {
  const ix = (liste) => new Map(liste.map((x) => [`${x.g}|${x.k}`, x.r]));
  it.each([...ZITIERT_RECHNUNG, ...ZITIERT_PAIE])("%s : × 4 actions, la base monte à 3, la migration le garde ≤ 1 (darf_3 faux)", (g) => {
    const vor = ix(A.an.basis), nach = ix(A.an.stufen), aus = ix(A.aus.stufen);
    for (const k of AKT) {
      const v = vor.get(`${g}|${k}`), n = nach.get(`${g}|${k}`), a = aus.get(`${g}|${k}`);
      expect(v, `${g} ${k} existe`).toBeTruthy();
      expect(a.schutz, `${g} ${k} jugé`).toBe("kunde");
      expect(a.stufe, `${g} ${k} T0`).toBeLessThanOrEqual(1);
      expect(v.stufe, `${g} ${k} AVANT (rouge)`).toBeGreaterThan(1);
      expect(n.stufe, `${g} ${k} APRÈS`).toBeLessThanOrEqual(1);
      expect(n.darf_3, `${g} ${k} darf_3`).toBe(false);
    }
  });
});

describe("③ clé AN : la liste complète des gestes qui montent", () => {
  it("après 20261206110300 : exactement la liste attendue, la même pour les 4 actions ; avant : 47 gestes", () => {
    const vor = hoch(A.an.basis, A.aus.stufen), nach = hoch(A.an.stufen, A.aus.stufen);
    console.log(`[kunde-rechnung] avant ${vor.length} : ${vor.join(" ")}`);
    console.log(`[kunde-rechnung] après ${nach.length} : ${nach.join(" ")}`);
    expect(vor).toHaveLength(47);
    expect(nach).toEqual(HOCH_NACH);
    for (const k of AKT) expect(hoch(A.an.stufen, A.aus.stufen, k), k).toEqual(HOCH_NACH);
    // ce qui montait et ne monte plus : exactement ce que la migration retient (aucun geste n'apparaît)
    expect(nach.every((g) => vor.includes(g))).toBe(true);
  });
  it("chaque geste qui monte : ni mot d'argent, ni racine de facturation, ni étape d'un Ablauf « paie »", async () => {
    const r = await imTx(async () => (await eins(`${GESTEN},
      t as (select g.id, g.nr, g.id || ' ' || a.name || ' ' || coalesce((select string_agg(coalesce(s ->> 'funktion_id', '') || ' ' || coalesce(s ->> 'titel', ''), ' ')
              from jsonb_array_elements(a.schritte) s where g.nr is null or (s->>'nr') = g.nr::text), '') tx from g join public.tagesbericht_ablaeufe a on a.id = g.id)
      select jsonb_object_agg(t.id || coalesce('#' || t.nr, ''), jsonb_build_object('geld', public.netz_kunde_stufe3_geldwort(t.tx),
        'rechnung', public.netz_kunde_stufe3_rechnungswort(t.tx), 'ablauf', public.netz_motor_schutz(t.id, null, null))) r from t`)).r, { kunde: true });
    for (const g of HOCH_NACH) {
      expect(r[g].geld, `${g} argent`).toBe(false);
      expect(r[g].rechnung, `${g} facturation`).toBe(false);
      expect(r[g].ablauf, `${g} Ablauf paie`).not.toBe("paie");
    }
  });
  it("la proposition (netz_stufe3_grund) nomme « geld » les gestes retenus, et ne propose jamais un geste de facturation", () => {
    const gr = new Map(A.an.grund.map((x) => [x.g, x.grund]));
    for (const g of [...ZITIERT_RECHNUNG, ...ZITIERT_PAIE]) expect(gr.get(g), g).toBe("geld");
    for (const g of HOCH_NACH) expect(gr.get(g), g).toBeNull();
  });
});

describe("③ bis (R1 de RK) clé AN : les SIGNAUX « kunde » qui montent", () => {
  it("40 signaux × 4 actions : avant 33 montent ; après, exactement la liste attendue (16), la même pour les 4 actions", () => {
    const vor = hoch(A.sig.basis, A.sig.aus), nach = hoch(A.sig.an, A.sig.aus);
    console.log(`[kunde-rechnung] signaux ${A.sig.aus.length / 4} ; avant ${vor.length} : ${vor.join(" ")}`);
    console.log(`[kunde-rechnung] signaux après ${nach.length} : ${nach.join(" ")}`);
    expect(A.sig.aus).toHaveLength(40 * 4);
    expect(md5(A.sig.basis.map((x) => x.g))).toBe(md5(A.sig.an.map((x) => x.g)));
    expect(vor).toHaveLength(33);
    expect(nach).toEqual(SIG_HOCH_NACH);
    for (const k of AKT) expect(hoch(A.sig.an, A.sig.aus, k), k).toEqual(SIG_HOCH_NACH);
    expect(nach.every((g) => vor.includes(g))).toBe(true);
  });
  it("les signaux cités par RK restent ≤ 1 (darf_3 faux) × 4 actions : la base les montait", () => {
    const ix = (liste) => new Map(liste.map((x) => [`${x.g}|${x.k}`, x.r]));
    const vor = ix(A.sig.basis), nach = ix(A.sig.an);
    for (const g of SIG_ZITIERT) for (const k of AKT) {
      expect(vor.get(`${g}|${k}`).stufe, `${g} ${k} AVANT (rouge)`).toBeGreaterThan(1);
      expect(nach.get(`${g}|${k}`).stufe, `${g} ${k} APRÈS`).toBeLessThanOrEqual(1);
      expect(nach.get(`${g}|${k}`).darf_3, `${g} ${k} darf_3`).toBe(false);
    }
  });
  it("chaque signal qui monte : ni mot d'argent, ni racine de facturation, ni Ablauf « paie » / « geld » (texte de l'Ablauf pour un signal résolu)", async () => {
    const r = await imTx(async () => (await eins(`with y as (select x.g, case when x.g ~ '^(ende|kette|schritt):' then regexp_replace(regexp_replace(x.g, '^(ende|kette|schritt):', ''), '#.*$', '') end ab,
                        case when x.g ~ '#[0-9]+$' then substring(x.g from '#([0-9]+)$')::int end nr from (select unnest($1::text[]) g) x),
      t as (select y.g, y.ab, y.g || ' ' || coalesce(a.name, '') || ' ' || coalesce((select string_agg(coalesce(s ->> 'funktion_id', '') || ' ' || coalesce(s ->> 'titel', ''), ' ')
              from jsonb_array_elements(a.schritte) s where y.nr is null or (s->>'nr') = y.nr::text), '') tx, a.id da from y left join public.tagesbericht_ablaeufe a on a.id = y.ab)
      select jsonb_object_agg(t.g, jsonb_build_object('geld', public.netz_kunde_stufe3_geldwort(t.tx), 'rechnung', public.netz_kunde_stufe3_rechnungswort(t.tx),
        'ablauf', case when t.ab is null then null else public.netz_motor_schutz(t.ab, null, null) end, 'da', t.ab is null or t.da is not null)) r from t`, [SIG_HOCH_NACH])).r, { kunde: true });
    for (const g of SIG_HOCH_NACH) {
      expect(r[g].geld, `${g} argent`).toBe(false);
      expect(r[g].rechnung, `${g} facturation`).toBe(false);
      expect(["paie", "geld"], `${g} Ablauf`).not.toContain(r[g].ablauf);
      expect(r[g].da, `${g} Ablauf lisible`).toBe(true);
    }
  });
  it("clé AUS : les 40 signaux × 4 actions = la base (md5)", async () => {
    expect(md5(A.sig.aus)).toBe(md5(await imTx(sigStufen, { basis: true })));
  });
});

describe("④ le jumeau : aussi strict que le moteur", () => {
  it("clé AN : pour chaque geste et chaque signal « kunde », geldGeste(verlauf) = la décision du moteur ; la base laissait passer les gestes retenus", () => {
    const v = A.an.verlauf.geld_stufe1, vb = A.an.verlaufBasis.geld_stufe1;
    expect(v).toMatchObject({ an: true, kunde_frei: true });
    expect(Array.isArray(v.kunde_geld)).toBe(true);
    expect(vb.kunde_geld).toBeUndefined();
    const nach = A.an.verlauf, vor = A.an.verlaufBasis;
    let gehalten = 0, vorFalsch = 0;
    for (const x of A.kunde) {
      const sig = x.s == null ? null : x.p;
      const zwilling = geldGeste(geldStufe1Von(nach), "kunde", x.a, x.n, sig, true, kundeGeldVon(nach));
      expect(zwilling, `${x.a ?? ""}#${x.n ?? ""} ${x.s ?? ""}`).toBe(x.deckel);
      if (x.deckel) gehalten++;
      if (x.deckel && !geldGeste(geldStufe1Von(vor), "kunde", x.a, x.n, sig, true, kundeGeldVon(vor))) vorFalsch++;
    }
    console.log(`[kunde-rechnung] jumeau : ${A.kunde.length} gestes/signaux « kunde », ${gehalten} retenus ≤ 1 ; la base en laissait monter ${vorFalsch}`);
    expect(gehalten).toBeGreaterThan(0);
    expect(vorFalsch).toBeGreaterThan(0);
    for (const g of [...ZITIERT_RECHNUNG, ...ZITIERT_PAIE]) expect(v.kunde_geld, g).toContain(`schritt:${g}`);
    for (const g of HOCH_NACH) expect(v.kunde_geld, g).not.toContain(g.includes("#") ? `schritt:${g}` : `ablauf:${g}`);
  });
  it("clé AUS ou verlauf sans kunde_geld : geldGeste d'hier, à l'octet", () => {
    const geld = new Set(["ablauf:x"]);
    for (const [s, a, n, kf] of [["kunde", "y", 1, true], ["kunde", "y", 1, false], ["geld", "y", null, true], ["plan", "x", 2, true], ["paie", "x", 1, false]]) {
      expect(geldGeste(geld, s, a, n, null, kf, null)).toBe(geldGeste(geld, s, a, n, null, kf));
    }
    expect(kundeGeldVon({ geld_stufe1: { an: true, geld: [] } })).toBeNull();
    expect(kundeGeldVon(null)).toBeNull();
  });
});

describe("⑤ objets et droits", () => {
  it("rechnungswort neuve, service_role seul, search_path '', SECURITY DEFINER ; les deux redéfinies : droits de la base", async () => {
    const lire = async () => (await eins(`select jsonb_object_agg(p.proname, jsonb_build_object('def', p.prosecdef, 'cfg', p.proconfig, 'vol', p.provolatile,
        'acl', (select jsonb_agg(x order by x) from unnest(coalesce(p.proacl::text[], '{}')) x)))
      r from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('netz_kunde_stufe3_geld', 'netz_geld_stufe1_verlauf', 'netz_kunde_stufe3_rechnungswort')`)).r;
    const nach = await lire();
    const vor = await imTx(lire, { basis: true });
    expect(vor.netz_kunde_stufe3_rechnungswort).toBeUndefined();
    for (const f of ["netz_kunde_stufe3_geld", "netz_geld_stufe1_verlauf"]) expect(nach[f], f).toEqual(vor[f]);
    const rw = nach.netz_kunde_stufe3_rechnungswort;
    expect(rw.def).toBe(true);
    expect(rw.cfg).toEqual(['search_path=""']);
    expect(rw.vol).toBe("i");
    expect(rw.acl.filter((x) => /^(anon|authenticated|)=/.test(x))).toEqual([]);
    expect(rw.acl.some((x) => x.startsWith("service_role=X"))).toBe(true);
    const r = (await eins(`select jsonb_build_object('storno', public.netz_kunde_stufe3_rechnungswort('Storno in Lexoffice zuordnen'),
      'schluss', public.netz_kunde_stufe3_rechnungswort('Schlussrechnung der Baustelle schreiben'), 'abr', public.netz_kunde_stufe3_rechnungswort('… bis zur Abrechnung'),
      'gut', public.netz_kunde_stufe3_rechnungswort('Gutschrift'), 'fakt', public.netz_kunde_stufe3_rechnungswort('Fakturierung'),
      'angebot', public.netz_kunde_stufe3_rechnungswort('Angebot an den Kunden schicken'), 'abrechenbar', public.netz_kunde_stufe3_rechnungswort('glocke:nachtrag_abrechenbar'), 'audit', public.netz_kunde_stufe3_rechnungswort('Audit-Probe und Nachweis-Paket'),
      'umlaut', public.netz_kunde_stufe3_rechnungswort('ABRECHNUNG')) r`)).r;
    expect(r).toEqual({ storno: true, schluss: true, abr: true, gut: true, fakt: true, angebot: true, abrechenbar: true, audit: false, umlaut: true });   // décision M3 16:1xZ : « abrech » et « angebot »
  });
});

describe("⑥ l'inverse", () => {
  it("55000 sous la clé ; clé AUS : corps de 200310 à l'octet, la fonction neuve tombe ; re-aller = la migration", async () => {
    const unter = await imTx(async () => { try { await db.exec(INV); return "ok"; } catch (e) { return e.code; } }, { kunde: true });
    expect(unter).toBe("55000");
    const r = await imTx(async () => {
      await db.exec(INV);
      const nachInv = Object.fromEntries((await q(`select proname, prosrc from pg_proc where pronamespace = 'public'::regnamespace
        and proname in ('netz_kunde_stufe3_geld', 'netz_geld_stufe1_verlauf', 'netz_kunde_stufe3_rechnungswort')`)).map((x) => [x.proname, x.prosrc]));
      await db.exec(MIG);
      const wieder = Object.fromEntries((await q(`select proname, prosrc from pg_proc where pronamespace = 'public'::regnamespace
        and proname in ('netz_kunde_stufe3_geld', 'netz_geld_stufe1_verlauf', 'netz_kunde_stufe3_rechnungswort')`)).map((x) => [x.proname, x.prosrc]));
      return { nachInv, wieder };
    });
    for (const f of ["netz_kunde_stufe3_geld", "netz_geld_stufe1_verlauf"]) {
      expect(r.nachInv[f], f).toBe(korpus(M200310, f));
      expect(r.wieder[f], f).toBe(A.prosrc[f]);
    }
    expect(r.nachInv.netz_kunde_stufe3_rechnungswort).toBeUndefined();
    expect(r.wieder.netz_kunde_stufe3_rechnungswort).toBe(A.prosrc.netz_kunde_stufe3_rechnungswort);
  });
});

describe("⑦ paie jamais lue ; 0 DELETE ; aucune table", () => {
  it("le code de la migration et de l'inverse ne nomme aucune table de paie, ne supprime rien, ne crée aucune table", () => {
    const code = (s) => s.split("\n").map((l) => l.replace(/--.*$/, "")).join("\n").toLowerCase();
    for (const s of [MIG, INV]) {
      expect(code(s)).not.toMatch(/\blohn|gehalt|personalakte|lohnsaetze|abrechnungs?_?monat/);
      expect(code(s)).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bcreate\s+table\b|\balter\s+table\b/);
    }
  });
});
