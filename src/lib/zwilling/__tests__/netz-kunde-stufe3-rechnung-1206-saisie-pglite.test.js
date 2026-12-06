// ============================================================
//  M40-W2 (06.12) — 20261206110300 dans le « MONDE SAISIE » de RK (relecture NON 16:11Z, R5 ; décision M3 16:1xZ point 5) :
//  le monde de netz-kunde-stufe3-rechnung-1206-pglite, mais les 5 Abläufe absents de la fixture du 28.11 (ausschreibung_angebot,
//  qm_jahresbewertung, steuer_finanzamt, altfall_klaerung, projekt_wochenstatus) et les 3 étapes ajoutées (neue_baustelle#7,
//  jahresabschluss#6, nichtkonformitaet#5) portent leurs noms et titres de la SAISIE (20261202000100, lus dans le fichier),
//  posés AVANT netz_echt_anwenden. Clé AN : la liste COMPLÈTE des gestes et des signaux « kunde » qui montent, écrite ; chacun
//  sans mot d'argent, sans racine de facturation, sans Ablauf « paie » / « geld ». Clé AUS : la base à l'octet (md5).
//  Ce monde reste une APPROXIMATION de la prod (M3 recontrôle sur la prod après la pose, clé AUS). DONNÉES : ids et titres seulement.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const KCLE = "netz:kunde_stufe3_1204";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const INV = lies("supabase/rollback/20261206110300_netz_kunde_stufe3_rechnung_inverse.sql");
const SAISIE = lies("supabase/migrations/20261202000100_netz_qe_saisie.sql");
const jsonKonst = (name) => { const i = SAISIE.indexOf(`${name} constant jsonb := $j$`); const a = SAISIE.indexOf("$j$", i) + 3; return JSON.parse(SAISIE.slice(a, SAISIE.indexOf("$j$", a))); };
const S_ABL = jsonKonst("c_ablaeufe"), S_ZUS = jsonKonst("c_zusaetze");
const md5 = (s) => crypto.createHash("md5").update(typeof s === "string" ? s : J(s)).digest("hex");
const AKT = ["starten", "schliessen", "weitergeben", "erinnern"];
const K14 = JSON.parse(lies("src/lib/zwilling/katalogModelle-1204.gen.json"));
const P28 = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json")).ablaeufe;
const MODELLE = Array.isArray(K14.modelle) ? K14.modelle : Object.values(K14.modelle);
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an",
  "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an" };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
async function imTx(fn, { basis = false, kunde = false } = {}) {
  await db.exec("begin");
  try { if (basis) await db.exec(INV); if (kunde) await schalter({ [KCLE]: "an" }); return await fn(); } finally { await db.exec("rollback"); }
}
const GESTEN = `with g as (select a.id, n.nr from public.tagesbericht_ablaeufe a
    cross join lateral (select null::int nr union all select (s->>'nr')::int from jsonb_array_elements(a.schritte) s where (s->>'nr') ~ '^[1-8]$') n
   where a.archiviert_am is null)`;
const stufen = async () => (await eins(`${GESTEN} select jsonb_agg(jsonb_build_object('g', g.id || coalesce('#' || g.nr, ''), 'k', k.k,
    'r', public.netz_motor_stufe(k.k, g.id, g.nr, null, false)) order by g.id, g.nr nulls first, k.o) r from g cross join unnest($1::text[]) with ordinality k(k, o)`, [AKT])).r;
const SIGNALE = `with s as (select k.element sig from public.netz_schutz_klassen k where k.art = 'signal' and public.netz_motor_schutz(null, null, k.element) = 'kunde')`;
const sigStufen = async () => (await eins(`${SIGNALE} select jsonb_agg(jsonb_build_object('g', s.sig, 'k', k.k,
    'r', public.netz_motor_stufe(k.k, null, null, s.sig, false)) order by s.sig, k.o) r from s cross join unnest($1::text[]) with ordinality k(k, o)`, [AKT])).r;
const hoch = (an, aus, akt = "starten") => an.map((x, i) => [x, aus[i]]).filter(([x, a]) => x.k === akt && x.r.stufe > a.r.stufe).map(([x]) => x.g);
const A = {};

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter(KEYS);
  for (const m of MODELLE) {
    const alt = P28.find((x) => x.id === m.id), sa = S_ABL.find((x) => x.id === m.id), zu = S_ZUS.find((x) => x.id === m.id);
    const schritte = m.schritte.map((s) => {
      const t = alt && alt.schritte.find((x) => (x.nr ?? 0) === s.nr && (x.funktion_id ?? x[0]) === s.funktion_id);
      const st = sa && sa.schritte.find((x) => x.nr === s.nr);
      const z = zu && s.nr === zu.vorher + 1 ? zu.schritt.titel : null;
      return { nr: s.nr, funktion_id: s.funktion_id, titel: t ? (t.titel ?? t[1]) : st ? st.titel : z || "", frist_werktage: s.frist_werktage ?? 1 };
    });
    await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, $3, $4::jsonb)
      on conflict (id) do update set name = excluded.name, schritte = excluded.schritte`, [m.id, alt ? alt.name : sa ? sa.name : m.id, m.version || 1, J(schritte)]);
    if (m.archiviert) await q("update public.tagesbericht_ablaeufe set archiviert_am = now() where id = $1", [m.id]);
  }
  await q("select public.netz_echt_anwenden()");
  await schalter({ "netz:echt_alles_1202": "an" });
  await q("select public.netz_echt_alles_anwenden()");
  await schalter({ "netz:geld_stufe1_1204": "an", "netz:paie_schritt_1204": "an" });
  A.titel = (await eins(`select jsonb_object_agg(a.id, a.name) r from public.tagesbericht_ablaeufe a where a.id in ('ausschreibung_angebot', 'qm_jahresbewertung', 'steuer_finanzamt', 'altfall_klaerung', 'projekt_wochenstatus')`)).r;
  A.aus = { g: await imTx(stufen), gb: await imTx(stufen, { basis: true }), s: await imTx(sigStufen), sb: await imTx(sigStufen, { basis: true }) };
  A.an = { g: await imTx(stufen, { kunde: true }), gb: await imTx(stufen, { basis: true, kunde: true }), s: await imTx(sigStufen, { kunde: true }), sb: await imTx(sigStufen, { basis: true, kunde: true }) };
}, 900000);
afterAll(async () => { await db?.close(); });

// La liste ATTENDUE (× 4 actions, la même) — écrite après relevé ; justifiée geste par geste dans le rapport W2-kunde-stufe3-pret.
const HOCH_G = ["audit_probe", "audit_probe#1", "baustellenende#1", "baustellenende#4", "ln_anforderung#1", "ln_anforderung#2", "ln_anforderung#4",
  "nichtkonformitaet", "nichtkonformitaet#1", "nichtkonformitaet#2", "nichtkonformitaet#3", "nichtkonformitaet#4", "nichtkonformitaet#5",
  "projekt_wochenstatus#1", "projekt_wochenstatus#3", "qm_jahresbewertung", "qm_jahresbewertung#1", "qm_jahresbewertung#3", "sicherungsplan#1"];
const HOCH_S = ["ende:audit_probe", "ende:nichtkonformitaet", "ereignis:projektierung:geprueft", "glocke:bautagebuch_behinderung",
  "glocke:ln_abgelehnt", "glocke:ln_akzeptiert", "glocke:ln_angefordert", "glocke:ln_eingereicht", "glocke:ln_klaerung", "glocke:machbarkeit_angenommen",
  "glocke:nachtrag_eingereicht", "glocke:nachtrag_entschieden", "glocke:projektierung_erinnerung", "kette:audit_probe", "regel:ln_fehlt", "regel:lv_alarm"];

describe("monde SAISIE (RK R5)", () => {
  it("les titres de la SAISIE sont posés (5 Abläufe)", () => {
    expect(Object.keys(A.titel).sort()).toEqual(["altfall_klaerung", "ausschreibung_angebot", "projekt_wochenstatus", "qm_jahresbewertung", "steuer_finanzamt"]);
    expect(A.titel.ausschreibung_angebot).toMatch(/Angebotsabgabe/);
  });
  it("clé AUS : gestes (304 × 4) et signaux (40 × 4) = la base (md5)", () => {
    expect(A.aus.g).toHaveLength(304 * 4);
    expect(A.aus.s).toHaveLength(40 * 4);
    expect(md5(A.aus.g)).toBe(md5(A.aus.gb));
    expect(md5(A.aus.s)).toBe(md5(A.aus.sb));
  });
  it("clé AN : exactement les listes attendues, × 4 actions ; avant : 64 gestes et 33 signaux", () => {
    console.log("[saisie] gestes avant", hoch(A.an.gb, A.aus.g).join(" "));
    console.log("[saisie] gestes après", hoch(A.an.g, A.aus.g).join(" "));
    console.log("[saisie] signaux après", hoch(A.an.s, A.aus.s).join(" "));
    expect(hoch(A.an.gb, A.aus.g)).toHaveLength(64);
    expect(hoch(A.an.sb, A.aus.s)).toHaveLength(33);
    for (const k of AKT) {
      expect(hoch(A.an.g, A.aus.g, k), k).toEqual(HOCH_G);
      expect(hoch(A.an.s, A.aus.s, k), k).toEqual(HOCH_S);
    }
    for (const g of ["ausschreibung_angebot#6", "ausschreibung_angebot#4", "projekt_wochenstatus#2", "neue_baustelle#7"]) expect(hoch(A.an.g, A.aus.g), g).not.toContain(g);
  });
  it("chaque geste et chaque signal qui monte : ni mot d'argent, ni racine de facturation, ni Ablauf « paie » / « geld » (texte de l'Ablauf pour un signal résolu)", async () => {
    const r = await imTx(async () => (await eins(`with x as (select unnest($1::text[]) g),
      y as (select x.g, case when x.g ~ '^(ende|kette|schritt):' then regexp_replace(regexp_replace(x.g, '^(ende|kette|schritt):', ''), '#.*$', '')
                             when x.g ~ ':' then null else regexp_replace(x.g, '#.*$', '') end ab,
                        case when x.g ~ '#[0-9]+$' then substring(x.g from '#([0-9]+)$')::int end nr from x),
      t as (select y.g, y.ab, y.g || ' ' || coalesce(a.name, '') || ' ' || coalesce((select string_agg(coalesce(s ->> 'funktion_id', '') || ' ' || coalesce(s ->> 'titel', ''), ' ')
              from jsonb_array_elements(a.schritte) s where y.nr is null or (s->>'nr') = y.nr::text), '') tx from y left join public.tagesbericht_ablaeufe a on a.id = y.ab)
      select jsonb_object_agg(t.g, jsonb_build_object('geld', public.netz_kunde_stufe3_geldwort(t.tx), 'rechnung', public.netz_kunde_stufe3_rechnungswort(t.tx),
        'ablauf', case when t.ab is null then null else public.netz_motor_schutz(t.ab, null, null) end)) r from t`, [[...HOCH_G, ...HOCH_S]])).r, { kunde: true });
    for (const g of [...HOCH_G, ...HOCH_S]) {
      expect(r[g].geld, `${g} argent`).toBe(false);
      expect(r[g].rechnung, `${g} facturation`).toBe(false);
      expect(["paie", "geld"], `${g} Ablauf`).not.toContain(r[g].ablauf);
    }
  });
});
