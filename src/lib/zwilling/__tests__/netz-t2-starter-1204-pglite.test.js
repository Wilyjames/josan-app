// ============================================================
//  LOT T2 (M10, 04.12) — LES DÉMARREURS VISIBLES AU SERVEUR, CÔTÉ BASE. Monde de la matrice RLS (droits de PRODUCTION,
//  toutes les migrations, dont 20261204200200…200230).
//  Par famille : clés AUS = rien lu, rien écrit, la sortie d'hier ; AN = départ proposé au niveau ≤ 1 (paie et argent : la
//  Leitung décide) ; la SORTE seule (jamais contenu, montant, date, nom) ; B05 clôt ; Kette sans nom ; règle sans « melden » ;
//  le moteur : corps d'hier + lignes « -- lot T2 » seulement (md5), jugement sous la clé ; droits ; inverses ; mesure < 1 s.
//  Le passage de la fonction edge netz-vorschlaege est rejoué ici avec le VRAI noyau (mêmes appels, même ordre).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { performance } from "node:perf_hooks";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzLauf, ereignisseSammeln, NETZ_EREIGNIS_GRUPPEN, t2Gruppen, antragIdsAus, antragArtAnwenden, t2FaktenAufteilen } from "../netzLauf.js";
import { drahtKatalog, DRAHT_VORSCHLAEGE, T2_SCHALTER, t2Schalter } from "../drahtVorschlaege.js";
import KERN from "../netzKern.gen.json";
import ENTSCHEIDUNGEN from "../draht-entscheidungen-20261128.json";

const ROOT = process.cwd();
const lies = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const ohneT2 = (s) => s.split("\n").filter((z) => !/-- lot T2\s*$/.test(z)).join("\n");
const MIG = {
  art: lies("supabase/migrations/20261204200200_netz_antrag_art.sql"),
  kette: lies("supabase/migrations/20261204200210_netz_kette_start_d2.sql"),
  regel: lies("supabase/migrations/20261204200220_netz_regel_server.sql"),
  motor: lies("supabase/migrations/20261204200230_netz_motor_t2.sql"),
};
const INV = {
  art: lies("supabase/rollback/20261204200200_netz_antrag_art_inverse.sql"),
  kette: lies("supabase/rollback/20261204200210_netz_kette_start_d2_inverse.sql"),
  regel: lies("supabase/rollback/20261204200220_netz_regel_server_inverse.sql"),
  motor: lies("supabase/rollback/20261204200230_netz_motor_t2_inverse.sql"),
};
const HIER = {
  ereignisse: korpus(lies("supabase/migrations/20261201001000_netz_motor_grund.sql"), "netz_motor_ereignisse"),
  fakt: korpus(lies("supabase/migrations/20261202000310_netz_perf_lesen.sql"), "netz_motor_fakt_da"),
};
const GEHEIM = "GEHEIMER-TEXT-DARF-NICHT-RAUS";
const T2_KEYS = Object.values(T2_SCHALTER);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const karte = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (public.app_config.value - $2::text[]) || excluded.value`,
[JSON.stringify(Object.fromEntries(an.map((k) => [k, "an"]))), ["tagesbericht:netz", ...T2_KEYS]]);
const state = (key, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, typeof v === "string" ? v : JSON.stringify(v)]);
const eins = async (sql, p) => (await q(sql, p))[0].r;
const arten = (ids) => eins("select public.tagesbericht_netz_antrag_arten($1::text[]) r", [ids]);
const fakten = (g) => eins(`select public.tagesbericht_netz_ereignisse_${g}() r`);
const motorLage = () => eins("select jsonb_build_object('heute', public.tagesbericht_heute(), 'dossiers', public.netz_motor_dossiers(), 'ereignisse', public.netz_motor_ereignisse()) r");
const faktDa = (quelle, anlass, lage) => eins("select public.netz_motor_fakt_da($1, $2, $3::jsonb) r", [quelle, anlass, JSON.stringify(lage)]);
const prosrc = async (name) => eins("select p.prosrc r from pg_proc p where p.oid = to_regproc($1)", [`public.${name}`]);
const stand = () => eins(`select md5(coalesce((select string_agg(key || value, '|' order by key) from public.app_state), '')) || '/' ||
  (select count(*) from public.tagesbericht_netz_vorschlaege) || '/' || md5(coalesce((select string_agg(value::text, '') from public.app_config), '')) r`);

/** Le passage de la fonction edge, appel pour appel (index.ts) ; `t2` absent = la version d'hier (2026-11-30.2). */
async function edgeLauf({ hier = false } = {}) {
  const lage = await eins("select public.tagesbericht_netz_lage($1::timestamptz) r", ["2999-01-01T00:00:00Z"]);
  if (lage && lage.aus) return { aus: true };
  const antworten = [];
  for (const gruppe of NETZ_EREIGNIS_GRUPPEN) {
    try { antworten.push({ gruppe, data: await fakten(gruppe), error: false }); } catch { antworten.push({ gruppe, data: null, error: true }); }
  }
  const gesammelt = ereignisseSammeln(antworten);
  if (hier) return netzLauf({ lage: { ...lage, ereignisse: gesammelt.ereignisse }, register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE });
  const k = (await q("select value r from public.app_config where key = 'read_from'"))[0]?.r || {};
  const t2 = t2Schalter(k);
  const lageT2 = { ...lage, ereignisse: gesammelt.ereignisse };
  if (t2.antragArt) {
    const ids = antragIdsAus(lage.glocken);
    let a = {};
    if (ids.length) { try { a = await arten(ids); } catch { a = null; } }
    lageT2.glocken = antragArtAnwenden(lage.glocken, a);
  }
  const gruppenT2 = t2Gruppen(t2);
  if (gruppenT2.length) {
    const aT2 = [];
    for (const gruppe of gruppenT2) {
      try { aT2.push({ gruppe, data: await fakten(gruppe), error: false }); } catch { aT2.push({ gruppe, data: null, error: true }); }
    }
    Object.assign(lageT2, t2FaktenAufteilen(ereignisseSammeln(aT2, gruppenT2).ereignisse, t2));
  }
  return netzLauf({ lage: lageT2, register: KERN.register, vorschlaege: drahtKatalog(false, t2), t2 });
}
// écrit comme la fonction edge ; le curseur des Glocken est remis avant le monde (sinon le passage suivant ne les voit plus)
const schreiben = async (zeilen) => {
  const r = await eins("select public.tagesbericht_netz_vorschlaege_schreiben($1::jsonb, $2::timestamptz, $3::jsonb) r", [JSON.stringify(zeilen), "2026-12-04T10:00:00Z", "{}"]);
  await q("update public.tagesbericht_netz_uhr set glocken_bis = '2026-12-03T00:00:00Z' where id = 1");
  return r;
};
const kurz = (r) => r.zeilen.filter((z) => !z.quelle.startsWith("kalender:")).map((z) => `${z.tun}:${z.draht_id}:${z.ablauf_id}:${z.anlass}:${z.stufe}`).sort();
const T2_DRAEHTE = ["S02", "S05", "S08", "S09", "S10", "S12", "S17", "B05"];

// ---- le monde (inventé) ----
const ANTRAEGE = [
  { id: "a1", typ: "urlaub", name: GEHEIM, von: "2026-12-20", bis: "2026-12-31", grund: GEHEIM, status: "offen" },
  { id: "a2", typ: "krank", name: GEHEIM, von: "2026-12-04", status: "offen", attest: GEHEIM },
  { id: "a3", typ: "vorschuss", betrag: 777, name: GEHEIM, status: "offen" },
  { id: "a4", typ: "gespraech", name: GEHEIM, grund: GEHEIM },
  { id: "a6", typ: "boese-sorte", name: GEHEIM },
  { id: "nie-zitiert", typ: "urlaub", name: GEHEIM },
  "kein objekt", { typ: "urlaub" },
];
const SONSTIGE = { antraege: [
  { id: "t-1", typ: "tausch", status: "offen", name: GEHEIM, zielMitarbeiterId: GEHEIM, deletedAt: "" },
  { id: "t-2", typ: "tausch", status: "genehmigt" }, { id: "t-3", typ: "tausch", status: "abgelehnt" },
  { id: "t-4", typ: "tausch", status: "offen", deletedAt: "2026-12-01T00:00:00Z" },
  { id: "t-5", typ: "tausch", deletedAt: false }, { id: "t 6", typ: "tausch" }, { id: "t-7", typ: "sonstige", status: "offen" },
  { id: "a4", typ: "sonstige" },   // déjà dans state:antraege : la première sorte gagne
] };
const KETTEN = [
  { id: "aufnahme:ma-neu-1", kette: "aufnahme", eroeffnetAm: "2026-12-02T09:00:00Z", abgebrochen: null, eroeffnetVon: GEHEIM, kontext: { name: GEHEIM } },
  { id: `erneuerung_nachweis:stamm:name:${GEHEIM}|g25`, kette: "erneuerung_nachweis", eroeffnetAm: "2026-11-20", eroeffnetVon: GEHEIM },
  { id: "aufnahme:alt", kette: "aufnahme", eroeffnetAm: "2026-09-01T09:00:00Z" },                       // trop vieille
  { id: "aufnahme:weg", kette: "aufnahme", eroeffnetAm: "2026-12-01T09:00:00Z", abgebrochen: { am: "2026-12-02" } },
  { id: "abwesenheit:x", kette: "abwesenheit", eroeffnetAm: "2026-12-02T09:00:00Z" },                   // autre Kette (doublerait S03)
  { id: "aufnahme:datum", kette: "aufnahme", eroeffnetAm: "2026-02-30" },                               // date illisible
  { id: "aufnahme:", kette: "aufnahme", eroeffnetAm: "2026-12-02" },                                    // id vide
  { id: "funktion_folge:urlaub_antrag:antrag_a9", kette: "funktion_folge", abgebrochen: null,
    kontext: { anlass: GEHEIM, folge: { modell: { id: "urlaub_antrag", name: "x", version: 1 } } }, schritte: [{ code: "folge_1", stand: "offen" }] },
];
const hash = (id) => `k${md5(id).slice(0, 19)}`;

beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261214120700_autopilot_nk_netz.sql", "20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql", "20261208000500_netz_teile_lohn_darf_audit.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208010500_netz_ende_fakten.sql", "20261208021000_netz_frist_mindest.sql", "20261208021500_zwilling_mein_profil_schritte.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261207210500_netz_schritt_profil.sql", "20261207070500_netz_profil_teile.sql", "20261206120500_netz_profil_empfang.sql", "20261204201990_netz_schritt_ende_greffe.sql"] });   // M10-A16c (04.12, décision M10 108) : le monde du lot — 201990 (T1-greffe) repose netz_motor_fakt_da après 200230 ; l'inverse de ce lot refuse désormais 55000 tant que ces lignes de l'intégration 6 sont là (prouvé par a16c-inverse-gardes-1204-pglite) (hier : toutes les migrations)   // rot-p (11.12, PIN) : + les migrations posées depuis qui exigent 201990 ou ses dépendantes (20261206120500 lot 1, 20261207070500 lot 2, 20261207210500, 20261208000500/000700/010500/021000/021500/022000, 20261208034000/034100) — elles sortent avec elle, même liste que netz-signal-schwelle-1204 (6c08d235ae, comme 162200f00f) ; aucune assertion touchée
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-04', false)");
  await karte([]);
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  const abl = ["urlaub_antrag", "abwesenheit_ersatz", "vorschuss", "mitarbeitergespraech", "neueinstellung", "nachweis_ablauf", "schicht_tausch"];
  for (const id of abl) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $1, 1, $2::jsonb) on conflict do nothing",
      [id, JSON.stringify([{ nr: 1, funktion_id: "verwaltung", titel: `${id} 1`, frist_werktage: 1 }])]);
  }
  // les décisions D1 ; la Leitung a passé S05, S08, S09, B05 au niveau 1 (Vorschlagen) — jamais plus haut (CHECK 0..1)
  const ent = { ...ENTSCHEIDUNGEN.entscheidungen };
  for (const id of ["S05", "S08", "S09", "B05"]) ent[id] = { ...ent[id], stufe: 1 };
  await q("insert into public.tagesbericht_draht_entscheidungen (draht_id, entscheidung, stufe) select key, value ->> 'entscheidung', (value ->> 'stufe')::int from jsonb_each($1::jsonb) on conflict do nothing",
    [JSON.stringify(ent)]);
  const glocken = [["antrag_neu", "antrag:a1"], ["antrag_neu", "antrag:a1:lohn"], ["antrag_neu", "antrag:a1:p:buero"], ["antrag_neu", "antrag:a2"],
    ["antrag_neu", "antrag:a3:gf"], ["antrag_neu", "antrag:a4"], ["antrag_neu", "antrag:a6"], ["urlaub_storniert", "urlaub-storno:a9"]];
  for (const [typ, objekt] of glocken) {
    await q("insert into public.notifications (empfaenger_id, typ, titel, text, quelle_id, created_at) values ($1, $2, $3, $3, $4, '2026-12-04T08:00:00Z')",
      [KONTEN.chefin.sub, typ, GEHEIM, objekt]);
  }
  await q("update public.tagesbericht_netz_uhr set glocken_bis = '2026-12-03T00:00:00Z' where id = 1");
  await state("state:antraege", ANTRAEGE);
  await state("state:sonstige_antraege", SONSTIGE);
  await state("state:ketten", KETTEN);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("① AUS : rien lu, rien écrit, la sortie d'hier", () => {
  it("réseau absent → { aus } ; clés T2 absentes → {} / [] ; fonctions STABLE (elles ne peuvent rien écrire)", async () => {
    const vorher = await stand();
    expect(await arten(["a1"])).toEqual({ aus: true });
    for (const g of ["kette", "regel"]) expect(await fakten(g)).toEqual({ aus: true });
    await karte(["tagesbericht:netz"]);
    const mit = await stand();
    expect(await arten(["a1", "a2"])).toEqual({});
    for (const g of ["kette", "regel"]) expect(await fakten(g)).toEqual([]);
    expect(await stand()).toBe(mit);
    expect(vorher.split("/")[1]).toBe(mit.split("/")[1]);
    for (const f of ["tagesbericht_netz_antrag_arten(text[])", "tagesbericht_netz_ereignisse_kette()", "tagesbericht_netz_ereignisse_regel()"]) {
      expect(await eins(`select provolatile r from pg_proc where oid = 'public.${f}'::regprocedure`), f).toBe("s");
    }
  });
  it("le passage edge, clés AUS : exactement les lignes d'hier ; aucune ligne d'un démarreur T2", async () => {
    await karte(["tagesbericht:netz"]);
    const hier = await edgeLauf({ hier: true });
    const heute = await edgeLauf();
    expect(JSON.stringify(heute.zeilen)).toBe(JSON.stringify(hier.zeilen));
    expect(heute.zaehler).toEqual(hier.zaehler);
    expect(heute.zeilen.some((z) => T2_DRAEHTE.includes(z.draht_id))).toBe(false);
  });
  it("le moteur, clés AUS : lage et jugements = ceux du corps d'hier (inverse joué, puis la migration)", async () => {
    await karte(["tagesbericht:netz"]);
    const jetzt = await motorLage();
    const urteile = async (l) => [await faktDa("kette:aufnahme", `aufnahme:${hash("aufnahme:ma-neu-1")}`, l), await faktDa("regel:tausch_offen", "tausch_offen:t-1", l),
      await faktDa("glocke:antrag_neu", "antrag_neu:antrag:a1", l)];
    const uJetzt = await urteile(jetzt);
    await db.exec(INV.motor);
    expect(await prosrc("netz_motor_ereignisse")).toBe(HIER.ereignisse);
    expect(await prosrc("netz_motor_fakt_da")).toBe(HIER.fakt);
    const gestern = await motorLage();
    expect(jetzt).toEqual(gestern);
    expect(await urteile(gestern)).toEqual(uJetzt);
    expect(uJetzt.slice(0, 2)).toEqual([null, null]);
    await db.exec(MIG.motor);
    expect(await prosrc("netz_motor_ereignisse")).toBe(korpus(MIG.motor, "netz_motor_ereignisse"));
  });
});

describe("② (b) netz:antrag_art_1204 — la SORTE seule, départ au niveau ≤ 1", () => {
  it("la sorte des ids cités, rien d'autre : ni contenu, ni montant, ni date, ni nom ; aucune demande découverte", async () => {
    await karte(["tagesbericht:netz", T2_SCHALTER.antragArt]);
    const r = await arten(["a1", "a2", "a3", "a4", "a6", "t-1", "fehlt", "böse id", "x'); drop table x; --"]);
    expect(r).toEqual({ a1: "urlaub", a2: "krank", a3: "vorschuss", a4: "gespraech", "t-1": "tausch" });
    const roh = JSON.stringify(r);
    for (const verboten of [GEHEIM, "777", "2026-", "offen", "nie-zitiert"]) expect(roh).not.toContain(verboten);
    expect(await arten([])).toEqual({});
    expect(await arten(null)).toEqual({});
    expect(Object.keys(await arten(Array.from({ length: 900 }, (_, i) => `x${i}`)))).toEqual([]);
  });
  it("état illisible ou d'une autre forme : {} (jamais d'erreur)", async () => {
    await karte(["tagesbericht:netz", T2_SCHALTER.antragArt]);
    await state("state:antraege", "{kaputt");
    await state("state:sonstige_antraege", "[1,2]");
    expect(await arten(["a1", "t-1"])).toEqual({});
    await state("state:antraege", ANTRAEGE);
    await state("state:sonstige_antraege", SONSTIGE);
  });
  it("passage edge AN : S08, S05, S09, S10 une fois par demande, stufe 1 ; la sorte inconnue ne démarre rien ; écrit en base", async () => {
    await karte(["tagesbericht:netz", T2_SCHALTER.antragArt]);
    const r = await edgeLauf();
    expect(kurz(r).filter((z) => /:S0[589]:|:S10:/.test(z))).toEqual([
      "starten:S05:abwesenheit_ersatz:antrag_neu:antrag:a2:1",
      "starten:S08:urlaub_antrag:antrag_neu:antrag:a1:1",
      "starten:S09:vorschuss:antrag_neu:antrag:a3:1",
      "starten:S10:mitarbeitergespraech:antrag_neu:antrag:a4:1",
    ]);
    expect(r.zeilen.every((z) => z.stufe <= 1)).toBe(true);
    expect(JSON.stringify(r)).not.toContain(GEHEIM);
    const w = await schreiben(r.zeilen.filter((z) => T2_DRAEHTE.includes(z.draht_id)));
    expect(w).toMatchObject({ neu: 4, ungueltig: 0 });
    const rows = await q("select draht_id, stufe, quelle, anlass from public.tagesbericht_netz_vorschlaege where draht_id = any($1) order by draht_id", [["S05", "S08", "S09", "S10"]]);
    expect(rows.map((x) => `${x.draht_id}:${x.stufe}:${x.quelle}:${x.anlass}`)).toEqual([
      "S05:1:glocke:antrag_neu:antrag_neu:antrag:a2", "S08:1:glocke:antrag_neu:antrag_neu:antrag:a1",
      "S09:1:glocke:antrag_neu:antrag_neu:antrag:a3", "S10:1:glocke:antrag_neu:antrag_neu:antrag:a4"]);
  });
  it("paie et argent : le moteur classe urlaub_antrag, abwesenheit_ersatz et vorschuss « paie » (jamais de départ automatique)", async () => {
    for (const [ablauf, quelle] of [["urlaub_antrag", "glocke:antrag_neu"], ["abwesenheit_ersatz", "glocke:antrag_neu"], ["vorschuss", "glocke:antrag_neu"], ["urlaub_antrag", "glocke:urlaub_storniert"]]) {
      expect(await eins("select public.netz_motor_schutz($1, null, $2) r", [ablauf, quelle]), ablauf).toBe("paie");
    }
    let e = null;
    try { await q("update public.tagesbericht_netz_vorschlaege set stufe = 2 where draht_id = 'S08'"); } catch (x) { e = x; }
    expect(e?.code).toBe("23514");
  });
});

describe("③ B05 netz:urlaub_storno_ende_1204 — la fin d'un Urlaub storniert clôt l'Urlaubsantrag", () => {
  it("AUS : aucune fin (la clé de fin n'est pas celle du départ) ; AN : « beenden » B05 au niveau 1", async () => {
    await karte(["tagesbericht:netz"]);
    expect((await edgeLauf()).zeilen.some((z) => z.draht_id === "B05")).toBe(false);
    await karte(["tagesbericht:netz", T2_SCHALTER.urlaubStornoEnde]);
    const r = await edgeLauf();
    expect(kurz(r).filter((z) => z.includes(":B05:"))).toEqual(["beenden:B05:urlaub_antrag:urlaub_storniert:urlaub-storno:a9:1"]);
    expect(await schreiben(r.zeilen.filter((z) => z.draht_id === "B05"))).toMatchObject({ neu: 1, ungueltig: 0 });
  });
  it("un dossier pour une autre demande : rien", async () => {
    await state("state:ketten", KETTEN.map((k) => (k.kette === "funktion_folge" ? { ...k, id: "funktion_folge:urlaub_antrag:antrag_a8" } : k)));
    await karte(["tagesbericht:netz", T2_SCHALTER.urlaubStornoEnde]);
    expect((await edgeLauf()).zeilen.some((z) => z.draht_id === "B05")).toBe(false);
    await state("state:ketten", KETTEN);
  });
});

describe("④ (a) netz:kette_start_d2_1204 — le départ d'une Kette, fait D2 sans nom", () => {
  it("aufnahme et erneuerung_nachweis récentes, non interrompues ; objet = k + md5 ; aucun nom ; date illisible sans erreur", async () => {
    await karte(["tagesbericht:netz", T2_SCHALTER.ketteStart]);
    const f = await fakten("kette");
    expect(f).toEqual([
      { typ: "kette:aufnahme", objekt: hash("aufnahme:ma-neu-1") },
      { typ: "kette:erneuerung_nachweis", objekt: hash(`erneuerung_nachweis:stamm:name:${GEHEIM}|g25`) },
    ].sort((a, b) => a.typ.localeCompare(b.typ) || a.objekt.localeCompare(b.objekt)));
    expect(JSON.stringify(f)).not.toMatch(/GEHEIM|ma-neu|stamm|name/);
    expect(ereignisseSammeln([{ gruppe: "kette", data: f }], ["kette"]).zaehler).toMatchObject({ gruppen: 1, verworfen: 0 });
    await state("state:ketten", "kaputt");
    expect(await fakten("kette")).toEqual([]);
    await state("state:ketten", KETTEN);
  });
  it("passage edge AN : S12 → neueinstellung, S17 → nachweis_ablauf, stufe 1 ; écrit en base", async () => {
    await karte(["tagesbericht:netz", T2_SCHALTER.ketteStart]);
    const r = await edgeLauf();
    expect(kurz(r).filter((z) => /:S1[27]:/.test(z))).toEqual([
      `starten:S12:neueinstellung:aufnahme:${hash("aufnahme:ma-neu-1")}:1`,
      `starten:S17:nachweis_ablauf:erneuerung_nachweis:${hash(`erneuerung_nachweis:stamm:name:${GEHEIM}|g25`)}:1`,
    ]);
    expect(await schreiben(r.zeilen.filter((z) => ["S12", "S17"].includes(z.draht_id)))).toMatchObject({ neu: 2, ungueltig: 0 });
  });
});

describe("⑤ (c) netz:regel_server_1204 — tausch_offen calculé en SQL", () => {
  it("la même définition que la file : typ tausch, non effacé, ni décidé ni retiré ; id seulement", async () => {
    await karte(["tagesbericht:netz", T2_SCHALTER.regelServer]);
    const f = await fakten("regel");
    expect(f).toEqual([{ typ: "regel:tausch_offen", objekt: "t-1" }, { typ: "regel:tausch_offen", objekt: "t-5" }]);
    expect(JSON.stringify(f)).not.toContain(GEHEIM);
    expect(ereignisseSammeln([{ gruppe: "regel", data: f }], ["regel"]).zaehler).toMatchObject({ gruppen: 1, verworfen: 0 });
  });
  it("passage edge AN : S02 → schicht_tausch, stufe 1 ; aucun « melden » dérivé de la règle", async () => {
    await karte(["tagesbericht:netz", T2_SCHALTER.regelServer]);
    const r = await edgeLauf();
    expect(kurz(r).filter((z) => z.includes(":S02:"))).toEqual(["starten:S02:schicht_tausch:tausch_offen:t-1:1", "starten:S02:schicht_tausch:tausch_offen:t-5:1"]);
    expect(r.zeilen.filter((z) => z.quelle.startsWith("regel:") && !z.draht_id)).toEqual([]);
    expect(await schreiben(r.zeilen.filter((z) => z.draht_id === "S02"))).toMatchObject({ neu: 2, ungueltig: 0 });
  });
});

describe("⑥ le moteur (20261204200230) : corps d'hier + lignes « -- lot T2 », jugement sous la clé", () => {
  it("prosrc = la migration ; sans les lignes « -- lot T2 » : le corps d'hier (md5)", async () => {
    for (const [name, hier] of [["netz_motor_ereignisse", HIER.ereignisse], ["netz_motor_fakt_da", HIER.fakt]]) {
      const jetzt = await prosrc(name);
      expect(jetzt, name).toBe(korpus(MIG.motor, name));
      expect(md5(ohneT2(jetzt)), name).toBe(md5(hier));
      expect(jetzt.split("\n").filter((z) => /-- lot T2\s*$/.test(z)).length, name).toBeGreaterThan(3);
    }
  });
  it("AN : la lage du moteur lit kette / regel ; une Kette interrompue → false (signal_weg) ; règle non calculée → null", async () => {
    await karte(["tagesbericht:netz", T2_SCHALTER.ketteStart, T2_SCHALTER.regelServer]);
    const l = await motorLage();
    expect(l.ereignisse.gelesen).toEqual(expect.arrayContaining(["kette", "regel"]));
    const a = `aufnahme:${hash("aufnahme:ma-neu-1")}`;
    expect(await faktDa("kette:aufnahme", a, l)).toBe(true);
    expect(await faktDa("regel:tausch_offen", "tausch_offen:t-1", l)).toBe(true);
    expect(await faktDa("regel:tausch_offen", "tausch_offen:t-2", l)).toBe(false);
    expect(await faktDa("regel:ln_fehlt", "ln_fehlt:x", l)).toBeNull();
    expect(await faktDa("kette:abwesenheit", "abwesenheit:x", l)).toBeNull();
    expect(await faktDa("kette:aufnahme", "aufnahme", l)).toBeNull();
    await state("state:ketten", KETTEN.map((k) => (k.id === "aufnahme:ma-neu-1" ? { ...k, abgebrochen: { am: "2026-12-04" } } : k)));
    expect(await faktDa("kette:aufnahme", a, await motorLage())).toBe(false);
    await state("state:ketten", KETTEN);
    // une seule clé : seul son groupe est jugé
    await karte(["tagesbericht:netz", T2_SCHALTER.ketteStart]);
    const nur = await motorLage();
    expect(nur.ereignisse.gelesen).not.toContain("regel");
    expect(await faktDa("regel:tausch_offen", "tausch_offen:t-1", nur)).toBeNull();
  });
});

describe("⑦ droits, rejouable, inverses", () => {
  it("service_role seul ; definer + search_path '' ; le moteur garde ses droits", async () => {
    for (const sig of ["public.tagesbericht_netz_antrag_arten(text[])", "public.tagesbericht_netz_ereignisse_kette()", "public.tagesbericht_netz_ereignisse_regel()",
      "public.netz_motor_ereignisse()", "public.netz_motor_fakt_da(text, text, jsonb)"]) {
      const f = (r) => eins(`select has_function_privilege($1, '${sig}', 'execute') r`, [r]);
      expect(await f("service_role"), sig).toBe(true);
      expect(await f("authenticated"), sig).toBe(false);
      expect(await f("anon"), sig).toBe(false);
      expect((await q(`select prosecdef d, proconfig c from pg_proc where oid = '${sig}'::regprocedure`))[0], sig).toEqual({ d: true, c: ["search_path=\"\""] });
    }
  });
  it("aucun DELETE, aucune table, aucun droit sur table, aucune table de paie ; chaque migration porte sa clé", async () => {
    for (const [k, s] of Object.entries(MIG)) {
      const code = s.replace(/^--.*$/gm, "").replace(/--[^\n]*/g, "").replace(/comment on function[\s\S]*?';/g, "");
      expect(code, k).not.toMatch(/\bdelete\s+from\b|\bdrop\s+|\bcreate\s+table\b|\btruncate\b|cron\.schedule|\bgrant\s+[a-z, ]+\s+on\s+(table\s+)?public\./i);
      expect(code, k).not.toMatch(/lohn|zeitbefund|stundenzettel|abwesenheit_|betrag|netto|brutto/i);
    }
    expect(MIG.art).toContain("'netz:antrag_art_1204'");
    expect(MIG.kette).toContain("'netz:kette_start_d2_1204'");
    expect(MIG.regel).toContain("'netz:regel_server_1204'");
  });
  it("inverses : refus 55000 sous la clé ; joués clé AUS, la fonction tombe / le corps d'hier revient ; migrations rejouables", async () => {
    const cas = [["art", T2_SCHALTER.antragArt, "public.tagesbericht_netz_antrag_arten(text[])"],
      ["kette", T2_SCHALTER.ketteStart, "public.tagesbericht_netz_ereignisse_kette()"],
      ["regel", T2_SCHALTER.regelServer, "public.tagesbericht_netz_ereignisse_regel()"]];
    for (const [k, key, sig] of cas) {
      await karte(["tagesbericht:netz", key]);
      let e = null;
      try { await db.exec(INV[k]); } catch (x) { e = x; }
      expect(e?.code, k).toBe("55000");
      expect(await eins(`select to_regprocedure('${sig}') is not null r`), k).toBe(true);
      await karte(["tagesbericht:netz"]);
      await db.exec(INV[k]);
      expect(await eins(`select to_regprocedure('${sig}') r`), k).toBeNull();
      await db.exec(MIG[k]);
      await db.exec(MIG[k]);
      expect(await eins(`select to_regprocedure('${sig}') is not null r`), k).toBe(true);
    }
    for (const key of [T2_SCHALTER.ketteStart, T2_SCHALTER.regelServer]) {
      await karte(["tagesbericht:netz", key]);
      let e = null;
      try { await db.exec(INV.motor); } catch (x) { e = x; }
      expect(e?.code, key).toBe("55000");
    }
    await karte(["tagesbericht:netz"]);
    await db.exec(INV.motor);
    expect(await prosrc("netz_motor_fakt_da")).toBe(HIER.fakt);
    expect(await prosrc("netz_motor_ereignisse")).toBe(HIER.ereignisse);
    await db.exec(MIG.motor);
    await db.exec(MIG.motor);
    expect(md5(ohneT2(await prosrc("netz_motor_fakt_da")))).toBe(md5(HIER.fakt));
    // l'inverse ne touche aucune donnée
    expect(INV.motor.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\b|\bupdate\b|\binsert\b|\btruncate\b/i);
  });
});

describe("⑧ mesure au volume : chaque appel < 1 s", () => {
  it("5 000 demandes, 3 000 Ketten, 500 ids : sorte, kette, regel, lage du moteur, 200 jugements", async () => {
    const viele = Array.from({ length: 5000 }, (_, i) => ({ id: `v${i}`, typ: ["urlaub", "krank", "vorschuss", "gespraech"][i % 4], name: GEHEIM, betrag: i }));
    const sonst = { antraege: Array.from({ length: 5000 }, (_, i) => ({ id: `s${i}`, typ: i % 3 ? "tausch" : "sonstige", status: ["offen", "genehmigt", "eingereicht"][i % 3] })) };
    const ketten = [...KETTEN, ...Array.from({ length: 3000 }, (_, i) => ({ id: `${i % 2 ? "aufnahme" : "erneuerung_nachweis"}:m${i}`,
      kette: i % 2 ? "aufnahme" : "erneuerung_nachweis", eroeffnetAm: `2026-11-${String(5 + (i % 25)).padStart(2, "0")}T08:00:00Z`, kontext: { name: GEHEIM } }))];
    await state("state:antraege", viele);
    await state("state:sonstige_antraege", sonst);
    await state("state:ketten", ketten);
    await karte(["tagesbericht:netz", ...T2_KEYS]);
    const mess = {};
    const zeit = async (name, fn) => { const t = performance.now(); const r = await fn(); mess[name] = Math.round(performance.now() - t); return r; };
    const ids = Array.from({ length: 500 }, (_, i) => `v${i * 7}`);
    expect(Object.keys(await zeit("antrag_arten_500", () => arten(ids)))).toHaveLength(500);
    expect((await zeit("ereignisse_kette", () => fakten("kette"))).length).toBeGreaterThan(2000);
    expect((await zeit("ereignisse_regel", () => fakten("regel"))).length).toBeGreaterThan(1000);
    const l = await zeit("motor_lage", () => motorLage());
    expect(l.ereignisse.gelesen).toEqual(expect.arrayContaining(["kette", "regel"]));
    // 200 jugements dans UNE instruction, la lage calculée une fois (comme la phase ⓓ du moteur, en base)
    const urteile = await zeit("fakt_da_200", () => eins(`with l as materialized (select jsonb_build_object('heute', public.tagesbericht_heute(), 'dossiers', public.netz_motor_dossiers(),
        'ereignisse', public.netz_motor_ereignisse()) j)
      select count(*) filter (where x is true)::int r from l, lateral (
        select public.netz_motor_fakt_da('kette:aufnahme', 'aufnahme:k' || left(md5('aufnahme:m' || (2 * i + 1)), 19), l.j) x from generate_series(0, 99) i
        union all select public.netz_motor_fakt_da('regel:tausch_offen', 'tausch_offen:s' || (3 * i + 2), l.j) from generate_series(0, 99) i) u`));
    expect(urteile).toBeGreaterThan(100);
    const lauf = await zeit("edge_passage_complet", () => edgeLauf());
    expect(lauf.zeilen.length).toBeGreaterThan(0);
    console.log("MESURE T2", JSON.stringify(mess));
    for (const [k, ms] of Object.entries(mess)) expect(ms, k).toBeLessThan(1000);
    await state("state:antraege", ANTRAEGE);
    await state("state:sonstige_antraege", SONSTIGE);
    await state("state:ketten", KETTEN);
  });
});
