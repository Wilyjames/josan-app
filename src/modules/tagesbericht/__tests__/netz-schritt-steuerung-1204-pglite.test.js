// ============================================================
//  M10-A9 (04.12, lot t8) — 20261204201000 : STEUERUNG EINES SCHRITTS (Reihenfolge, Einstufung) — simuliert, versioniert,
//  zurücknehmbar ; clé zwilling:schritt_steuerung_1204. DONNÉES INVENTÉES, aucune personne : le volume du réseau
//  (_netz-volumen.js : 48 Abläufe, 4 semaines) + quelques Abläufe nommés pour le banc.
//   ① clé AUS : 55000 EN PREMIER (Leitung, Mitarbeiter, sans profil), rien n'écrit ; l'inverse (sans version) tombe proprement
//   ② clé AN : hors Leitung 42501, rien n'écrit
//   ③ Reihenfolge : pruefen n'écrit rien ; anwenden sans simulation 55000, version périmée PT409 ; échange écrit (modèle +1,
//      une version) ; les pas échangés ne sont plus « frei » (≤ 1) ; Zurücksetzen rend le modèle d'hier et ses classes ;
//      LISTE BLANCHE : un pas non « frei » (Rechnung, Lohn), une Stufe propre, une Endbedingung → 22023, rien écrit
//   ④ Einstufung : par la porte d'hier ; Lohn reste Lohn (22023), « frei » sans confirmation 22023 ; pruefen n'écrit rien ;
//      anwenden + Zurücksetzen (sans ligne d'avant : empreinte morte, l'élément redevient non classé) ; jamais de montée
//   ⑤ inverse refusé sous la clé et tant qu'une version existe ; fichier : 0 DELETE, chaque fonction definer + search_path ''
//   ⑥ temps : chaque RPC < 1 s au volume
//   ⑦ Endbedingung, LISTE FERMÉE (décision du 04.12) : hors catalogue ou pas étranger → 22023 ; la condition du catalogue de CE pas
//      → écrite par la Steuerung existante (simulation annoncée), une version de la Steuerung ; sans simulation → refusé
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzVolumen, SCHALTER_ECHT } from "../../../lib/zwilling/__tests__/_netz-volumen.js";

const J = (x) => JSON.stringify(x);
const CLE = "zwilling:schritt_steuerung_1204";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies("supabase/migrations/20261204201000_netz_schritt_steuerung.sql");
const INV = lies("supabase/rollback/20261204201000_netz_schritt_steuerung_inverse.sql");
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const ERG = (art) => ({ von: "2026-11-06", stichtag: "2026-12-04", art, gesten_geaendert: 0 });
const pruefen = (k, e) => als(k, "select public.netz_schritt_steuerung_pruefen($1::jsonb) r", [J(e)]);
const anwenden = (k, e, st, erg = ERG(e.art)) => als(k, "select public.netz_schritt_steuerung_anwenden($1::jsonb, 'Reihenfolge prüfen', $2, $3::jsonb) r", [J(e), st, erg === null ? null : J(erg)]);
const zurueck = (k, v) => als(k, "select public.netz_schritt_steuerung_zurueck($1, 'zurück bitte') r", [v]);
const lesen = (k) => als(k, "select public.netz_schritt_steuerung_lesen() r");
const modell = (id) => eins("select version, name, schritte from public.tagesbericht_ablaeufe where id = $1", [id]);
const stand = async () => eins(`select (select count(*) from public.netz_schritt_steuerung_versionen)::int v,
  (select md5(coalesce(string_agg(id || version || name || schritte::text, '|' order by id), '')) from public.tagesbericht_ablaeufe) a,
  (select md5(coalesce(string_agg(art || element || kategorie || version || coalesce(fingerabdruck, ''), '|' order by art, element), '')) from public.netz_schutz_klassen) k,
  (select md5(coalesce(string_agg(art || element || aktion || stufe, '|' order by art, element, aktion), '')) from public.netz_motor_stufen) s`);
const schutz = async (a, nr) => (await eins("select public.netz_reglage_schutz($1, $2) s", [a, nr])).s;
const klasse = async (art, el) => (await eins("select public.netz_schutz_klasse($1, $2) s", [art, el])).s;
const zeit = async (fn) => { const t = performance.now(); const r = await fn(); return { r, ms: performance.now() - t }; };
const ORD = { art: "ordnung", ablauf_id: "ord_frei", nr: 1, wert: 3 };

beforeAll(async () => {
  db = await weltAufbauen();
  await netzVolumen(db, { ablaeufe: 48, tage: 28, dossiers: 300, erledigt: 900, notifications: 2000 });
  const ablauf = (id, name, titel) => q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing`,
    [id, name, J(titel.map((t, i) => ({ nr: i + 1, funktion_id: `f_0${i + 1}`, titel: t, frist_werktage: 2 })))]);
  await ablauf("ord_frei", "Ordnung Muster", ["Foto machen", "Ordner anlegen", "Notiz schreiben"]);
  await ablauf("ord_zwei", "Ordnung Zwei", ["Foto machen", "Ordner anlegen", "Notiz schreiben"]);
  await ablauf("ord_drei", "Ordnung Drei", ["Foto machen", "Ordner anlegen", "Notiz schreiben"]);
  await ablauf("eingang_post", "Eingang Post", ["Rechnung bezahlen", "Ablage", "Notiz schreiben"]);
  await ablauf("neu_muster", "Neu Muster", ["Foto machen", "Ordner anlegen"]);
  // « frei » explicite (empreintes du modèle vivant), comme la Leitung le ferait dans « Einstufung »
  for (const id of ["ord_frei", "ord_zwei", "ord_drei", "eingang_post"]) {
    await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
      select 'ablauf', a.id, 'frei', 'Banc t8', md5(a.name) from public.tagesbericht_ablaeufe a where a.id = $1 on conflict do nothing`, [id]);
    await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
      select 'schritt', a.id || '#' || (s ->> 'nr'), 'frei', 'Banc t8', md5((s ->> 'funktion_id') || '|' || (s ->> 'titel'))
        from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s where a.id = $1 on conflict do nothing`, [id]);
  }
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① clé AUS : 55000 en premier, rien n'écrit", () => {
  it("les quatre RPC, Leitung / Mitarbeiter / sans profil : 55000 ; rien écrit", async () => {
    await schalter({ ...SCHALTER_ECHT, "netz:schutz_erweitert_1202": "an" });
    await ohne(CLE);
    const vor = await stand();
    for (const k of ["chefin", "ma", "ohne"]) {
      expect(await pruefen(k, ORD), k).toMatch(/^55000 /);
      expect(await anwenden(k, ORD, 1), k).toMatch(/^55000 /);
      expect(await zurueck(k, 1), k).toMatch(/^55000 /);
      expect(await lesen(k), k).toMatch(/^55000 /);
    }
    for (const v of ["aus", "AN", "true", ""]) {
      await schalter({ [CLE]: v });
      expect(await anwenden("chefin", ORD, 1), v).toMatch(/^55000 /);
    }
    await ohne(CLE);
    expect(await stand()).toEqual(vor);
  });
  it("l'inverse, sans version et sous AUS, retire les fonctions (transaction annulée) ; la migration rejouée revient", async () => {
    await db.exec("begin");
    try {
      await db.exec(INV);
      expect((await eins("select count(*)::int n from pg_proc where proname like 'netz_schritt_steuerung%'")).n).toBe(0);
      expect((await eins("select to_regclass('public.netz_schritt_steuerung_versionen') t")).t).not.toBeNull();
      await db.exec(MIG);
      expect((await eins("select count(*)::int n from pg_proc where proname like 'netz_schritt_steuerung%'")).n).toBe(16);
    } finally { await db.exec("rollback"); }
  });
});

describe("② clé AN : la Leitung seule", () => {
  it("Mitarbeiter, sans profil, Einsatzleiter : 42501 ; rien écrit", async () => {
    await schalter({ [CLE]: "an" });
    const vor = await stand();
    for (const k of ["ma", "ohne", "einsatzleiter"]) {
      expect(await pruefen(k, ORD), k).toMatch(/^42501 /);
      expect(await anwenden(k, ORD, 1), k).toMatch(/^42501 /);
      expect(await lesen(k), k).toMatch(/^42501 /);
    }
    expect(await stand()).toEqual(vor);
  });
});

describe("③ Reihenfolge", () => {
  it("pruefen : erlaubt, n'écrit rien ; rend les niveaux avant / après", async () => {
    expect(await schutz("ord_frei", 1)).toBeNull();
    expect(await schutz("ord_frei", 3)).toBeNull();
    const vor = await stand();
    const r = await pruefen("chefin", ORD);
    expect(r.erlaubt, J(r)).toBe(true);
    expect(r.stand).toBe(1);
    expect(Object.keys(r.jetzt).sort()).toEqual(["ablauf:ord_frei", "schritt:ord_frei#1", "schritt:ord_frei#2", "schritt:ord_frei#3"]);
    expect(r.dann["schritt:ord_frei#1"].schutz).not.toBeNull();   // échangé : empreinte périmée, plus « frei »
    expect(await stand()).toEqual(vor);
  });
  it("anwenden : sans simulation 55000, version périmée PT409, rien écrit", async () => {
    const vor = await stand();
    expect(await anwenden("chefin", ORD, 1, null)).toMatch(/^55000 Ohne aktuelle Simulation/);
    expect(await anwenden("chefin", ORD, 1, { ...ERG("ordnung"), art: "einstufung" })).toMatch(/^55000 /);
    expect(await anwenden("chefin", ORD, 7)).toMatch(/^PT409 /);
    expect(await anwenden("chefin", { ...ORD, wert: 1 }, 1)).toMatch(/^22023 Keine Änderung/);
    expect(await anwenden("chefin", { ...ORD, extra: 1 }, 1)).toMatch(/^22023 /);
    expect(await stand()).toEqual(vor);
  });
  it("LISTE BLANCHE : pas non « frei » (Rechnung), Lohn, Stufe propre, Endbedingung → 22023, rien écrit", async () => {
    const vor = await stand();
    expect(await anwenden("chefin", { art: "ordnung", ablauf_id: "eingang_post", nr: 1, wert: 3 }, 1)).toMatch(/^22023 Schutz \(/);
    const lohn = await eins("select id, version from public.tagesbericht_ablaeufe where id like 'lohn%' and jsonb_array_length(schritte) >= 2 order by id limit 1");
    if (lohn) expect(await anwenden("chefin", { art: "ordnung", ablauf_id: lohn.id, nr: 1, wert: 2 }, lohn.version)).toMatch(/^22023 /);
    await q("insert into public.netz_motor_stufen (art, element, aktion, stufe, grund) values ('schritt', 'ord_zwei#3', 'erinnern', 1, 'Banc t8')");
    expect(await anwenden("chefin", { art: "ordnung", ablauf_id: "ord_zwei", nr: 1, wert: 3 }, 1)).toMatch(/^22023 Ein Schritt dieser Plätze hat eine eigene Stufe/);
    await q(`update public.netz_motor_einstellungen set werte = werte || '{"schritt_ende": {"ord_zwei#1": {"quelle": "glocke:muster", "wenn": "da"}}}'::jsonb where id = 1`);
    expect(await anwenden("chefin", { art: "ordnung", ablauf_id: "ord_zwei", nr: 1, wert: 2 }, 1)).toMatch(/^22023 Ein Schritt dieser Plätze hat eine Endbedingung/);
    const r = await pruefen("chefin", { art: "ordnung", ablauf_id: "ord_zwei", nr: 1, wert: 2 });
    expect(r).toMatchObject({ erlaubt: false, abgelehnt: true, kennwort: "endbedingung" });
    const s = await stand();
    expect({ ...s, s: vor.s }).toEqual(vor);   // seule la ligne de niveau posée par le banc a changé
  });
  it("anwenden écrit l'échange (modèle + 1, une version) ; lesen : « gilt » ; Zurücksetzen rend le modèle et ses classes", async () => {
    const m0 = await modell("ord_frei");
    const r = await anwenden("chefin", ORD, 1);
    expect(r, J(r)).toMatchObject({ version: 1, feld: "ordnung", element: "tausch:ord_frei#1~3", stand: 2 });
    const m1 = await modell("ord_frei");
    expect(m1.version).toBe(2);
    expect(m1.schritte.map((s) => s.titel)).toEqual(["Notiz schreiben", "Ordner anlegen", "Foto machen"]);
    expect(m1.schritte.map((s) => s.nr)).toEqual([1, 2, 3]);
    expect(await schutz("ord_frei", 1)).not.toBeNull();   // plus « frei » : ≤ 1 jusqu'à une nouvelle Einstufung
    expect(await schutz("ord_frei", 2)).toBeNull();
    const l = await lesen("chefin");
    expect(l.liste[0]).toMatchObject({ version: 1, art: "anwenden", feld: "ordnung", gilt: true, von_ich: true });
    expect(J(l)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/);
    expect(await zurueck("ma", 1)).toMatch(/^42501 /);
    const z = await zurueck("chefin", 1);
    expect(z, J(z)).toMatchObject({ version: 2, feld: "ordnung", stand: 3 });
    const m2 = await modell("ord_frei");
    expect(m2.schritte).toEqual(m0.schritte);
    expect(await schutz("ord_frei", 1)).toBeNull();   // les empreintes d'hier revalent
    const l2 = await lesen("chefin");
    expect(l2.liste.map((x) => [x.version, x.art, x.gilt])).toEqual([[2, "zurueck", true], [1, "anwenden", false]]);
    expect(await zurueck("chefin", 1)).toMatch(/^PT409 /);   // l'état n'est plus celui d'après la version 1
  });
});

describe("④ Einstufung", () => {
  it("Lohn reste Lohn ; « frei » sans confirmation refusé ; signal refusé ici ; rien écrit", async () => {
    const vor = await stand();
    await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
      select 'schritt', 'ord_zwei#3', 'paie', 'Banc t8', md5((s ->> 'funktion_id') || '|' || (s ->> 'titel'))
        from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s where a.id = 'ord_zwei' and s ->> 'nr' = '3'
      on conflict (art, element) do update set kategorie = 'paie'`);
    const v = (await eins("select version from public.netz_schutz_klassen where art = 'schritt' and element = 'ord_zwei#3'")).version;
    const nach = await stand();
    expect(await anwenden("chefin", { art: "einstufung", element_art: "schritt", element: "ord_zwei#3", kategorie: "frei", bestaetigt: true }, v))
      .toMatch(/^22023 Schutz: Lohn bleibt geschützt/);
    expect(await anwenden("chefin", { art: "einstufung", element_art: "schritt", element: "ord_zwei#3", kategorie: "geld" }, v)).toMatch(/^22023 /);
    expect(await anwenden("chefin", { art: "einstufung", element_art: "ablauf", element: "neu_muster", kategorie: "frei" }, 0)).toMatch(/^22023 Bestätigung fehlt/);
    expect(await anwenden("chefin", { art: "einstufung", element_art: "signal", element: "glocke:x", kategorie: "plan" }, 0)).toMatch(/^22023 Hier nur Abläufe und Schritte/);
    expect(await anwenden("chefin", { art: "einstufung", element_art: "ablauf", element: "neu_muster", kategorie: "plan" }, 4)).toMatch(/^PT409 /);
    expect(await stand()).toEqual(nach);
    expect(nach.v).toBe(vor.v);
  });
  it("pruefen n'écrit rien ; anwenden écrit par la porte d'hier ; Zurücksetzen : l'élément redevient non classé, rien ne monte", async () => {
    const e = { art: "einstufung", element_art: "ablauf", element: "neu_muster", kategorie: "frei", bestaetigt: true };
    expect(await klasse("ablauf", "neu_muster")).toBeNull();
    const vor = await stand();
    const p = await pruefen("chefin", e);
    expect(p, J(p)).toMatchObject({ erlaubt: true, stand: 0, kategorie_vorher: null, kategorie_nachher: "frei" });
    expect(await stand()).toEqual(vor);
    const r = await anwenden("chefin", e, 0);
    expect(r, J(r)).toMatchObject({ version: 3, feld: "einstufung", element: "ablauf:neu_muster", stand: 1 });
    expect(await klasse("ablauf", "neu_muster")).toBe("frei");
    expect((await eins("select count(*)::int n from public.netz_schutz_klassen_verlauf where element = 'neu_muster'")).n).toBeGreaterThan(0);
    const l = await lesen("chefin");
    expect(l.liste[0]).toMatchObject({ version: 3, feld: "einstufung", gilt: true });
    expect(l.klassen.find((k) => k.element === "neu_muster")).toMatchObject({ kategorie: "frei", lebendig: true });
    const z = await zurueck("chefin", 3);
    expect(z, J(z)).toMatchObject({ version: 4, feld: "einstufung" });
    expect(await klasse("ablauf", "neu_muster")).toBeNull();   // empreinte morte : « neu — noch nicht eingestuft » (≤ 1), 0 DELETE
    expect((await eins("select count(*)::int n from public.netz_schutz_klassen where element = 'neu_muster'")).n).toBe(1);
    // une Einstufung vers une classe de protection, puis son retour vers « frei » : refusé (le Schutz ne descend pas par un retour)
    const r2 = await anwenden("chefin", { art: "einstufung", element_art: "schritt", element: "ord_frei#2", kategorie: "kunde" }, 1);
    expect(r2, J(r2)).toMatchObject({ feld: "einstufung" });
    expect(await zurueck("chefin", r2.version)).toMatch(/^22023 Schutz: Lohn, Geld und Kunde bleiben geschützt/);
    expect(await klasse("schritt", "ord_frei#2")).toBe("kunde");
  });
});

describe("⑤ inverse et fichier", () => {
  it("inverse refusé sous la clé AN, puis tant qu'une version existe (55000) ; rien n'est retiré", async () => {
    await db.exec("begin");
    try { await db.exec(INV); expect.unreachable(); } catch (e) { expect(String(e.code)).toBe("55000"); } finally { await db.exec("rollback"); }
    await ohne(CLE);
    await db.exec("begin");
    try { await db.exec(INV); expect.unreachable(); } catch (e) { expect(`${e.code} ${e.message}`).toMatch(/^55000 .*Versionen/); } finally { await db.exec("rollback"); }
    expect((await eins("select count(*)::int n from pg_proc where proname like 'netz_schritt_steuerung%'")).n).toBe(16);
    await schalter({ [CLE]: "an" });
  });
  it("0 DELETE ; chaque fonction SECURITY DEFINER + search_path '' ; rien pour anon ; table fermée", async () => {
    expect(MIG).not.toMatch(/\bdelete\s+from\b/i);
    expect(INV).not.toMatch(/\bdelete\s+from\b/i);
    expect(MIG).not.toMatch(/\bdrop\s+(table|function|column)\b/i);
    expect(INV).not.toMatch(/\bdrop\s+(table|column)\b/i);
    const f = await q(`select proname, prosecdef, proconfig, coalesce(proacl::text, '') acl from pg_proc where proname like 'netz_schritt_steuerung%'`);
    expect(f.length).toBe(16);
    for (const x of f) {
      expect(x.prosecdef, x.proname).toBe(true);
      expect(x.proconfig, x.proname).toEqual(['search_path=""']);
      expect(x.acl, x.proname).not.toMatch(/anon=X/);
    }
    const offen = f.filter((x) => /authenticated=X/.test(x.acl)).map((x) => x.proname).sort();
    expect(offen).toEqual(["netz_schritt_steuerung_anwenden", "netz_schritt_steuerung_ende", "netz_schritt_steuerung_lesen", "netz_schritt_steuerung_pruefen", "netz_schritt_steuerung_zurueck"]);
    expect(await als("chefin", "select count(*)::int r from public.netz_schritt_steuerung_versionen")).toMatch(/^42501 /);
  });
});

describe("⑥ temps au volume", () => {
  it("pruefen, anwenden, zurueck, lesen < 1 s", async () => {
    const t1 = await zeit(() => pruefen("chefin", { art: "ordnung", ablauf_id: "ord_drei", nr: 1, wert: 3 }));
    const m = await modell("ord_drei");
    const t2 = await zeit(() => anwenden("chefin", { art: "ordnung", ablauf_id: "ord_drei", nr: 1, wert: 3 }, m.version));
    expect(t2.r, J(t2.r)).toHaveProperty("version");
    const t3 = await zeit(() => zurueck("chefin", t2.r.version));
    const t4 = await zeit(() => lesen("chefin"));
    for (const t of [t1, t2, t3, t4]) expect(t.ms).toBeLessThan(1000);
    console.log(`t8 temps (ms) : pruefen ${t1.ms.toFixed(1)} · anwenden ${t2.ms.toFixed(1)} · zurueck ${t3.ms.toFixed(1)} · lesen ${t4.ms.toFixed(1)}`);
  });
});

describe("⑦ Endbedingung — liste fermée (les 21 conditions du catalogue)", () => {
  it("hors catalogue / pas étranger : 22023 ; hors Leitung : 42501 ; sans simulation : refusé ; condition du catalogue : écrite par la Steuerung", async () => {
    const alt = (await eins("select coalesce(public.netz_motor_werte() -> 'schritt_ende', '{}'::jsonb) e")).e;
    const version = (await eins("select version from public.netz_motor_einstellungen where id = 1")).version;
    const vor = await stand();
    const ende = (ab, nr, quelle, sim = null, k = "chefin") => als(k, "select public.netz_schritt_steuerung_ende($1, $2, $3, 'Ende testen', $4, $5::uuid) r", [ab, nr, quelle, version, sim]);
    expect(await ende("nachtrag", 4, "glocke:frei_erfunden")).toMatch(/^22023 Endbedingung nicht im Katalog/);
    expect(await ende("nachtrag", 5, "glocke:nachtrag_eingereicht")).toMatch(/^22023 Endbedingung nicht im Katalog/);
    expect(await ende("ord_frei", 1, "glocke:nachtrag_eingereicht")).toMatch(/^22023 Endbedingung nicht im Katalog/);
    expect(await ende("nachtrag", 4, "glocke:nachtrag_eingereicht", null, "ma")).toMatch(/^42501 /);
    expect(await ende("nachtrag", 4, "glocke:nachtrag_eingereicht")).toMatch(/^(55000|22023) /);   // sans simulation : la Steuerung refuse
    expect(await stand()).toEqual(vor);
    const werte = { schritt_ende: { ...alt, "nachtrag#4": { quelle: "glocke:nachtrag_eingereicht", wenn: "da" } } };
    const vs = (await eins("select md5(public.netz_zwilling_verlauf_roh(28, null)::text) s")).s;
    const sim = await als("chefin", "select public.netz_steuerung_simulation_melden($1::jsonb, '[]'::jsonb, $2, $3::jsonb) r",
      [J(werte), version, J({ ...ERG("ende"), verlauf_stand: vs, verlauf_tage: 28 })]);
    expect(sim, J(sim)).toHaveProperty("simulation_id");
    const r = await ende("nachtrag", 4, "glocke:nachtrag_eingereicht", sim.simulation_id);
    expect(typeof r, J(r)).toBe("object");
    expect((await eins("select public.netz_motor_werte() -> 'schritt_ende' -> 'nachtrag#4' e")).e).toEqual({ quelle: "glocke:nachtrag_eingereicht", wenn: "da" });
    expect((await eins("select version from public.netz_motor_einstellungen where id = 1")).version).toBe(version + 1);
    expect(await ende("nachtrag", 4, "glocke:nachtrag_eingereicht")).toMatch(/^22023 Keine Änderung/);
  });
});
