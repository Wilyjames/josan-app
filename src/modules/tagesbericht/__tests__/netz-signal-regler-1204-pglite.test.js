// ============================================================
//  M10-A7 (04.12) — 20261204200700 : SCHWELLEN IN TAGEN UND PRIORITÄT EINES SIGNALS (lot T6a ; clé zwilling:signal_regler_1204, AUS).
//  Monde : toutes les migrations (m2-s-droits/_welt.js), droits de production. DONNÉES INVENTÉES, aucune personne.
//   ① AUS : les 4 RPC 55000 avant toute lecture (Leitung et Mitarbeiter), RIEN n'écrit ; les lecteurs des gardiens rendent le
//      standard du catalogue MÊME avec une ligne dans la table ; aucune fonction existante n'a changé (la migration n'en
//      redéfinit aucune : les seules « create or replace function » sont les 9 neuves)
//   ② droits (clé AN) : Leitung oui ; Büro, Abteilungen, Lohn, Mitarbeiter, compte sans profil, inactif : 42501 ; anon : pas d'accès
//   ③ la liste blanche : 4 signaux, 2 réglables ; hors liste / verrouillé : 22023 ; forme fermée, bornes, ordre, priorité
//   ④ Übernehmen : sans simulation 55000 ; version changée PT409 ; inchangé 22023 ; versions ; « gilt » ; Zurücksetzen en un
//      clic (version neuve, l'avant revient), deux fois : PT409 ; les lecteurs suivent sous AN, retombent au standard sous AUS
//   ⑤ la lage : des entiers triés, RIEN d'autre (ni id, ni Kennzeichen, ni date, ni autre branche de state:verwaltung) ;
//      source absente / illisible : gelesen false ; Beleg et Material : jamais lus
//   ⑦ GLEICHLAUF : le jumeau rejoue les standards sur la lage = les cloches des gardiens serveur (TÜV, Führerschein) ;
//      la priorité et les paliers lus par le serveur = ceux du jumeau
//   ⑥ objets (definer, search_path '', droits, RLS, tabellen_klassen) ; inverse : refus sous la clé, aller → retour → re-aller ;
//      0 DELETE ; aucun niveau du moteur touché
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { reglerKatalog, geltenderRegler, reglerAenderung, reglerVergleich, reglerStufePrio } from "../signalRegler.js";

const J = (x) => JSON.stringify(x);
const CLE = "zwilling:signal_regler_1204";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261204200700_netz_signal_regler.sql");
const INV = lies("supabase/rollback/20261204200700_netz_signal_regler_inverse.sql");
const FUNKTIONEN = ["netz_signal_regler_katalog()", "netz_signal_regler_an()", "netz_signal_regler_leitung()", "netz_signal_regler_tage(text)",
  "netz_signal_regler_prio(text,integer)", "netz_signal_regler_lesen()", "netz_signal_regler_lage()",
  "netz_signal_regler_anwenden(jsonb,text,integer,jsonb)", "netz_signal_regler_zurueck(integer,text)"];
const RPC = /lesen|lage|anwenden|zurueck/;
const TUEV = "fahrzeug_tuev_laeuft_ab";
const FS = "fuehrerschein_laeuft_ab";
const BASIS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" };

let db; let heute;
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
const tag = (n) => { const [j, m, t] = heute.split("-").map(Number); return new Date(Date.UTC(j, m - 1, t + n)).toISOString().slice(0, 10); };
const zustand = (key, wert) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [key, typeof wert === "string" ? wert : J(wert)]);
const ERG = (signal) => ({ art: "signal_regler", signal, von: tag(-28), stichtag: heute, bis: tag(28), offen_alt: 2, offen_neu: 3 });
const anwenden = (k, entwurf, { grund = "früher warnen", stand = 0, ergebnis } = {}) =>
  als(k, "select public.netz_signal_regler_anwenden($1::jsonb, $2, $3, $4::jsonb) r", [J(entwurf), grund, stand, ergebnis === undefined ? J(ERG(entwurf.signal)) : ergebnis === null ? null : J(ergebnis)]);
const E = (signal, tage, extra = {}) => ({ art: "signal_regler", signal, tage, ...extra });
const stand = async () => eins(`select (select count(*) from public.netz_signal_regler_versionen)::int v,
  (select md5(coalesce(string_agg(signal || tage::text || prioritaet || version, '|' order by signal), '')) from public.netz_signal_regler) s,
  (select md5(coalesce(string_agg(art || element || aktion || stufe, '|' order by art, element, aktion), '')) from public.netz_motor_stufen) st,
  (select md5(werte::text || version) from public.netz_motor_einstellungen where id = 1) e,
  (select count(*) from public.notifications)::int n`);
const leser = async (signal) => eins("select public.netz_signal_regler_tage($1) t, public.netz_signal_regler_prio($1, 1) p1, public.netz_signal_regler_prio($1, 2) p2, public.netz_signal_regler_prio($1, 3) p3", [signal]);

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter(BASIS);
  heute = (await eins("select to_char(public.tagesbericht_heute(), 'YYYY-MM-DD') t")).t;
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① AUS : hier à l'octet", () => {
  it("clé absente / « aus » / « AN » / « true » : 55000 avant toute lecture pour les 4 RPC (Leitung ET Mitarbeiter), RIEN n'écrit", async () => {
    const vor = await stand();
    for (const w of [undefined, "aus", "AN", "true"]) {
      if (w === undefined) await ohne(CLE); else await schalter({ [CLE]: w });
      expect(await anwenden("chefin", E(TUEV, [90, 30, 7])), String(w)).toMatch(/^55000 /);
      expect(await als("chefin", "select public.netz_signal_regler_zurueck(1, 'zurück bitte') r"), String(w)).toMatch(/^55000 /);
      expect(await als("chefin", "select public.netz_signal_regler_lesen() r"), String(w)).toMatch(/^55000 /);
      expect(await als("chefin", "select public.netz_signal_regler_lage() r"), String(w)).toMatch(/^55000 /);
      expect(await als("ma", "select public.netz_signal_regler_lesen() r"), String(w)).toMatch(/^55000 /);   // la clé AVANT le droit
      expect(await als("ma", "select public.netz_signal_regler_lage() r"), String(w)).toMatch(/^55000 /);
    }
    await ohne(CLE);
    expect(await stand()).toEqual(vor);
  });
  it("les lecteurs des gardiens : sous AUS, le standard du catalogue (= les constantes d'aujourd'hui) MÊME avec une ligne réglée", async () => {
    await db.exec("begin");
    try {
      await q("insert into public.netz_signal_regler (signal, tage, prioritaet, version) values ($1, '{90,45,14}', 'hoch', 1)", [TUEV]);
      expect(await leser(TUEV)).toEqual({ t: [60, 30, 7], p1: "info", p2: "wichtig", p3: "kritisch" });
      await schalter({ [CLE]: "an" });
      expect(await leser(TUEV)).toEqual({ t: [90, 45, 14], p1: "wichtig", p2: "kritisch", p3: "kritisch" });
    } finally { await db.exec("rollback"); }
    expect(await leser(TUEV)).toEqual({ t: [60, 30, 7], p1: "info", p2: "wichtig", p3: "kritisch" });
    expect(await leser(FS)).toEqual({ t: [60, 30, 7], p1: "info", p2: "wichtig", p3: "kritisch" });
    expect(await leser("beleg_fehlt")).toEqual({ t: [3, 7, 14], p1: "info", p2: "wichtig", p3: "kritisch" });
    expect(await leser("material_rueckgabe_ueberfaellig")).toEqual({ t: [7], p1: "wichtig", p2: null, p3: null });
    expect(await leser("glocke:irgendwas")).toEqual({ t: null, p1: null, p2: null, p3: null });   // hors catalogue : le gardien garde sa constante
  });
  it("la migration ne redéfinit AUCUNE fonction existante, ne lit ni Lohn ni Kraftstoff, n'écrit dans aucune table du moteur", () => {
    const code = MIG.replace(/^\s*--.*$/gm, "").replace(/--[^\n]*/g, "");
    const fn = [...code.matchAll(/create or replace function public\.([a-z0-9_]+)\(/g)].map((m) => m[1]);
    expect(fn.sort()).toEqual(FUNKTIONEN.map((f) => f.replace(/\(.*/, "")).sort());
    expect(fn.every((f) => f.startsWith("netz_signal_regler_"))).toBe(true);
    expect(code).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\s/i);
    // TOUT ce que le code touche dans public, nommé : 3 tables de la maison, 2 tables du lot, 3 fonctions existantes (les juges), 9 neuves
    expect([...new Set([...code.matchAll(/public\.([a-z0-9_]+)/g)].map((m) => m[1]))].sort()).toEqual(["_fz_fs_karte", "app_config", "app_state",
      "netz_signal_regler", "netz_signal_regler_versionen", "tabellen_klassen", "tagesbericht_ablauf_konto", "tagesbericht_heute",
      ...FUNKTIONEN.map((f) => f.replace(/\(.*/, ""))].sort());
    expect([...new Set(code.match(/'state:[a-z_:]+'/g))].sort()).toEqual(["'state:fuhrpark'", "'state:verwaltung'"]);
    expect(code).not.toMatch(/lohn|gehalt|urlaub|abwesen|stundenzettel|zeitbefund|netz_motor_|notifications/i);
    // les seules écritures : les deux tables du lot (et tabellen_klassen)
    expect([...code.matchAll(/\b(?:insert into|update)\s+public\.([a-z_]+)/g)].map((m) => m[1]).filter((t, i, a) => a.indexOf(t) === i).sort())
      .toEqual(["netz_signal_regler", "netz_signal_regler_versionen", "tabellen_klassen"]);
  });
});

describe("② droits (clé AN)", () => {
  beforeAll(async () => { await schalter({ [CLE]: "an" }); });
  afterAll(async () => { await ohne(CLE); });
  it("Leitung oui ; Büro, Abteilungen, Lohn, Mitarbeiter, compte sans profil, inactif : 42501 — rien n'écrit ; anon : pas d'accès ; tables fermées", async () => {
    const l = await als("chefin", "select public.netz_signal_regler_lesen() r");
    expect(l).toMatchObject({ regler: [], liste: [] });
    expect(l.katalog).toHaveLength(4);
    const vor = await stand();
    for (const k of ["verwaltung", "einsatzleiter", "lohn", "teamleiter", "fuhrpark", "kraftstoff", "material", "ma", "ohne", "inaktiv"]) {
      expect(await anwenden(k, E(TUEV, [90, 30, 7])), k).toMatch(/^42501 /);
      expect(await als(k, "select public.netz_signal_regler_zurueck(1, 'zurück bitte') r"), k).toMatch(/^42501 /);
      expect(await als(k, "select public.netz_signal_regler_lesen() r"), k).toMatch(/^42501 /);
      expect(await als(k, "select public.netz_signal_regler_lage() r"), k).toMatch(/^42501 /);
    }
    expect(await stand()).toEqual(vor);
    for (const f of ["netz_signal_regler_lesen()", "netz_signal_regler_lage()"]) {
      await db.exec("begin");
      try {
        await db.exec("set local role anon");
        await expect(db.query(`select public.${f}`), f).rejects.toMatchObject({ code: "42501" });
      } finally { await db.exec("rollback"); }
    }
    for (const t of ["netz_signal_regler", "netz_signal_regler_versionen"]) {
      for (const k of ["chefin", "ma"]) expect(await als(k, `select count(*) r from public.${t}`), `${t} ${k}`).toMatch(/^42501 /);
    }
    // les lecteurs internes et le catalogue : jamais pour un compte connecté
    for (const s of ["select public.netz_signal_regler_tage('fahrzeug_tuev_laeuft_ab') r", "select public.netz_signal_regler_prio('fahrzeug_tuev_laeuft_ab', 1) r", "select public.netz_signal_regler_katalog() r", "select public.netz_signal_regler_an() r"]) {
      expect(await als("chefin", s), s).toMatch(/^42501 /);
    }
  });
});

describe("③④ la liste blanche, Übernehmen, Zurücksetzen (clé AN)", () => {
  beforeAll(async () => { await schalter({ [CLE]: "an" }); });
  afterAll(async () => { await ohne(CLE); });
  it("le catalogue : 4 signaux, 2 réglables, les standards = les constantes des gardiens", async () => {
    const k = (await als("chefin", "select public.netz_signal_regler_lesen() r")).katalog;
    expect(k.map((x) => [x.signal, x.richtung, x.tage, x.min, x.max, x.einstellbar, x.gesperrt_grund])).toEqual([
      [TUEV, "vor", [60, 30, 7], 1, 180, true, null],
      [FS, "vor", [60, 30, 7], 1, 180, true, null],
      ["beleg_fehlt", "nach", [3, 7, 14], 1, 60, false, "kraftstoff_geld"],
      ["material_rueckgabe_ueberfaellig", "nach", [7], 1, 60, false, "faelle_nicht_gelesen"]]);
  });
  it("refus 22023 : hors liste, verrouillé, champ inconnu, art, nombre de paliers, bornes, non entier, ordre, priorité, motif — RIEN n'écrit", async () => {
    const vor = await stand();
    const faelle = [
      [E("glocke:krank_gemeldet", [60, 30, 7]), "hors liste"],
      [E("netz_motor_stufen", [60, 30, 7]), "hors liste (nom de table)"],
      [E("beleg_fehlt", [5, 10, 20]), "verrouillé (Kraftstoff, argent)"],
      [E("material_rueckgabe_ueberfaellig", [10]), "verrouillé (cas non lus)"],
      [{ ...E(TUEV, [90, 30, 7]), stufe: 3 }, "champ inconnu"],
      [{ ...E(TUEV, [90, 30, 7]), art: "signal_schwelle" }, "art"],
      [E(TUEV, [90, 30]), "2 paliers au lieu de 3"],
      [E(TUEV, [90, 30, 7, 1]), "4 paliers"],
      [E(TUEV, [181, 30, 7]), "au-dessus de la borne"],
      [E(TUEV, [60, 30, 0]), "sous la borne"],
      [E(TUEV, [60.5, 30, 7]), "non entier"],
      [E(TUEV, ["60", 30, 7]), "chaîne"],
      [E(TUEV, [60, 60, 7]), "non strictement décroissant"],
      [E(TUEV, [7, 30, 60]), "croissant pour un signal « vor »"],
      [E(TUEV, [90, 30, 7], { prioritaet: "kritisch" }), "priorité hors liste"],
      [E(TUEV, [90, 30, 7], { prioritaet: 3 }), "priorité non texte"],
      [E(TUEV, [90, 30, 7], { quelle: "magie" }), "quelle"],
      [E(TUEV, [60, 30, 7]), "inchangé (= le standard)"],
    ];
    for (const [e, was] of faelle) expect(await anwenden("chefin", e), was).toMatch(/^22023 /);
    expect(await anwenden("chefin", E(TUEV, [90, 30, 7]), { grund: "ab" }), "motif trop court").toMatch(/^22023 /);
    expect(await anwenden("chefin", E(TUEV, [90, 30, 7]), { grund: "x".repeat(301) }), "motif trop long").toMatch(/^22023 /);
    expect(await stand()).toEqual(vor);
  });
  it("sans simulation (ou d'un autre signal, ou trop grosse) : 55000 « Simulation » ; version changée : PT409 — RIEN n'écrit", async () => {
    const vor = await stand();
    for (const erg of [null, {}, { ...ERG(FS) }, { ...ERG(TUEV), art: "signal_schwelle" }, { ...ERG(TUEV), stichtag: "heute" }, { ...ERG(TUEV), fuell: "x".repeat(4100) }]) {
      const r = await anwenden("chefin", E(TUEV, [90, 30, 7]), { ergebnis: erg });
      expect(r, J(erg).slice(0, 60)).toMatch(/^55000 /);
      expect(r).toMatch(/Simulation/);
    }
    expect(await anwenden("chefin", E(TUEV, [90, 30, 7]), { stand: 4 })).toMatch(/^PT409 /);
    expect(await stand()).toEqual(vor);
  });
  it("Übernehmen → version 1 ; un autre signal → version 2 ; « gilt » ; les lecteurs suivent ; Zurücksetzen en un clic → version 3, l'avant revient ; deux fois : PT409", async () => {
    const vor = await stand();
    expect(await anwenden("chefin", E(TUEV, [90, 45, 14], { prioritaet: "hoch" }))).toEqual({ version: 1, signal: TUEV, tage: [90, 45, 14], prioritaet: "hoch" });
    expect(await leser(TUEV)).toEqual({ t: [90, 45, 14], p1: "wichtig", p2: "kritisch", p3: "kritisch" });
    expect(await leser(FS)).toEqual({ t: [60, 30, 7], p1: "info", p2: "wichtig", p3: "kritisch" });   // un signal n'entraîne pas l'autre
    expect(await anwenden("chefin", E(TUEV, [90, 45, 14], { prioritaet: "hoch" }), { stand: 1 }), "inchangé").toMatch(/^22023 /);
    expect(await anwenden("chefin", E(TUEV, [120, 45, 14]), { stand: 0 }), "version lue périmée").toMatch(/^PT409 /);
    expect(await anwenden("chefin", E(FS, [60, 30, 7], { prioritaet: "niedrig", quelle: "entlastung" }), { grund: "weniger Pflicht-Bestätigungen" })).toMatchObject({ version: 2, signal: FS, prioritaet: "niedrig" });
    expect(await leser(FS)).toEqual({ t: [60, 30, 7], p1: "info", p2: "info", p3: "wichtig" });
    let l = await als("chefin", "select public.netz_signal_regler_lesen() r");
    expect(l.regler).toEqual([{ signal: TUEV, tage: [90, 45, 14], prioritaet: "hoch", version: 1 }, { signal: FS, tage: [60, 30, 7], prioritaet: "niedrig", version: 2 }]);
    expect(l.liste.map((v) => [v.version, v.art, v.signal, v.alt, v.neu, v.gilt, v.von_ich, v.quelle, v.grund])).toEqual([
      [2, "anwenden", FS, { tage: [60, 30, 7], prioritaet: "normal" }, { tage: [60, 30, 7], prioritaet: "niedrig" }, true, true, "entlastung", "weniger Pflicht-Bestätigungen"],
      [1, "anwenden", TUEV, { tage: [60, 30, 7], prioritaet: "normal" }, { tage: [90, 45, 14], prioritaet: "hoch" }, true, true, "hand", "früher warnen"]]);
    expect(l.liste[1].ergebnis).toMatchObject({ art: "signal_regler", signal: TUEV, stichtag: heute });
    // Zurücksetzen : une version neuve, le standard revient
    expect(await als("chefin", "select public.netz_signal_regler_zurueck(99, 'zurück bitte') r")).toMatch(/^22023 /);
    expect(await als("chefin", "select public.netz_signal_regler_zurueck(1, 'x') r")).toMatch(/^22023 /);
    expect(await als("chefin", "select public.netz_signal_regler_zurueck(1, 'Zurückgesetzt (Version 1)') r")).toEqual({ version: 3, signal: TUEV, tage: [60, 30, 7], prioritaet: "normal" });
    expect(await leser(TUEV)).toEqual({ t: [60, 30, 7], p1: "info", p2: "wichtig", p3: "kritisch" });
    expect(await als("chefin", "select public.netz_signal_regler_zurueck(1, 'Zurückgesetzt (Version 1)') r"), "deux fois").toMatch(/^PT409 /);
    l = await als("chefin", "select public.netz_signal_regler_lesen() r");
    expect(l.liste.map((v) => [v.version, v.art, v.zurueck_auf, v.gilt])).toEqual([[3, "zurueck", 1, true], [2, "anwenden", null, true], [1, "anwenden", null, false]]);
    // annuler l'annulation : la version 3 se remet elle-même en arrière → 4, [90,45,14] hoch revient
    expect(await als("chefin", "select public.netz_signal_regler_zurueck(3, 'doch wieder') r")).toEqual({ version: 4, signal: TUEV, tage: [90, 45, 14], prioritaet: "hoch" });
    // l'historique ne perd rien, jamais ; le moteur, ses niveaux, les cloches : intacts
    const nach = await stand();
    expect(nach.v).toBe(4);
    expect({ st: nach.st, e: nach.e, n: nach.n }).toEqual({ st: vor.st, e: vor.e, n: vor.n });
    // sous AUS, les lecteurs retombent au standard — la ligne reste (rien n'est effacé)
    await ohne(CLE);
    expect(await leser(TUEV)).toEqual({ t: [60, 30, 7], p1: "info", p2: "wichtig", p3: "kritisch" });
    expect(await leser(FS)).toEqual({ t: [60, 30, 7], p1: "info", p2: "wichtig", p3: "kritisch" });
    await schalter({ [CLE]: "an" });
    expect(await leser(TUEV)).toEqual({ t: [90, 45, 14], p1: "wichtig", p2: "kritisch", p3: "kritisch" });
  });
});

describe("⑤ la lage : des entiers, rien d'autre (clé AN)", () => {
  beforeAll(async () => { await schalter({ [CLE]: "an" }); });
  afterAll(async () => { await ohne(CLE); });
  const lage = () => als("chefin", "select public.netz_signal_regler_lage() r");
  it("source absente, vide ou illisible : rien n'est « gelesen » (jamais zéro, jamais « in Ordnung »)", async () => {
    const leer = { [TUEV]: { gelesen: false }, [FS]: { gelesen: false }, beleg_fehlt: { gelesen: false }, material_rueckgabe_ueberfaellig: { gelesen: false } };
    for (const wert of ["", "{kaputt", "null", "17"]) {
      await db.exec("begin");
      try {
        await zustand("state:fuhrpark", wert);
        await zustand("state:verwaltung", wert);
        await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
        await db.exec("set local role authenticated");
        const r = (await q("select public.netz_signal_regler_lage() r"))[0].r;
        expect(r, wert).toEqual({ stichtag: heute, signale: leer });
      } finally { await db.exec("rollback"); }
    }
  });
  it("TÜV et Führerschein : les jours jusqu'à l'échéance, triés ; stillgelegt, illisible, sans date : écartés ; au-delà de ±400 j : comptés à part", async () => {
    await zustand("state:fuhrpark", {
      fahrzeuge: [
        { id: "fz-1", kennzeichen: "X-AA 1", name: "Kombi", tuevBis: tag(5) },
        { id: "fz-2", kennzeichen: "X-AA 2", tuevBis: tag(30) },
        { id: "fz-3", kennzeichen: "X-AA 3", tuevBis: tag(45) },
        { id: "fz-4", kennzeichen: "X-AA 4", tuevBis: tag(200) },
        { id: "fz-5", kennzeichen: "X-AA 5", tuevBis: tag(-3) },
        { id: "fz-6", kennzeichen: "X-AA 6", tuevBis: tag(10), status: "stillgelegt" },
        { id: "fz-7", kennzeichen: "X-AA 7", tuevBis: "bald" },
        { id: "fz-8", kennzeichen: "X-AA 8" },
        { id: "fz-9", kennzeichen: "X-AA 9", tuevBis: tag(900) },
        { id: "fz-10", kennzeichen: "X-AA 10", tuevBis: `${tag(60)}T10:00:00Z` },
        { kennzeichen: "X-AA 11", tuevBis: tag(1) },
        "kein Objekt",
      ],
      fuehrerscheine: { "ma-9": { gueltigBis: tag(20) }, "ma-1": { gueltigBis: tag(2) } },
      protokolle: [],
    });
    await zustand("state:verwaltung", {
      maDokumente: [
        { id: "dok-fs-ma-1", typId: "typ-fuehrerschein", mitarbeiterId: "ma-1", ablaufAm: tag(50) },
        { id: "dok-2", typId: "typ-fuehrerschein", mitarbeiterId: "ma-2", ablaufAm: tag(-10) },
        { id: "dok-3", typId: "typ-sonstiges", mitarbeiterId: "ma-3", ablaufAm: tag(1) },
        { id: "dok-4", typId: "typ-fuehrerschein", mitarbeiterId: "ma-4", ablaufAm: tag(3), deletedAt: "2026-01-01" },
        { id: "dok-5", typId: "typ-fuehrerschein", mitarbeiterId: "ma-5", ablaufAm: tag(-800) },
      ],
      vertraulich: { betrag: 4711, notiz: "GEHEIM-NICHT-LESEN" },
    });
    const r = await lage();
    expect(r).toEqual({ stichtag: heute, signale: {
      [TUEV]: { gelesen: true, tage: [-3, 5, 30, 45, 60, 200], ausserhalb: 1 },
      [FS]: { gelesen: true, tage: [-10, 20, 50], ausserhalb: 1 },   // ma-1 : la pièce de la Verwaltung gagne sur le repli (le juge existant)
      beleg_fehlt: { gelesen: false }, material_rueckgabe_ueberfaellig: { gelesen: false } } });
    // RIEN d'autre ne sort : ni id, ni Kennzeichen, ni nom, ni date d'échéance, ni autre branche
    const text = J(r);
    expect(text).not.toMatch(/fz-|X-AA|Kombi|ma-\d|dok-|GEHEIM|4711|vertraulich/);
    expect(text.match(/\d{4}-\d{2}-\d{2}/g)).toEqual([heute]);
    // lecture seule : la lage n'écrit rien
    const vor = await stand(); await lage(); expect(await stand()).toEqual(vor);
  });
  it("state:verwaltung sans maDokumente en tableau : le Führerschein n'est pas jugé (comme le tick : ohne_verwaltung) ; une liste nue de véhicules : TÜV lu, pas de permis", async () => {
    await zustand("state:verwaltung", { maDokumente: "nein" });
    expect((await lage()).signale[FS]).toEqual({ gelesen: false });
    await zustand("state:verwaltung", { maDokumente: [] });
    expect((await lage()).signale[FS]).toEqual({ gelesen: true, tage: [2, 20], ausserhalb: 0 });   // le repli de state:fuhrpark (le juge existant)
    await zustand("state:fuhrpark", [{ id: "fz-1", tuevBis: tag(12) }]);
    const r = await lage();
    expect(r.signale[TUEV]).toEqual({ gelesen: true, tage: [12], ausserhalb: 0 });
    expect(r.signale[FS]).toEqual({ gelesen: false });
  });
});

describe("⑦ GLEICHLAUF : le jumeau (signalRegler.js) = le serveur", () => {
  beforeAll(async () => { await schalter({ [CLE]: "an" }); });
  afterAll(async () => { await ohne(CLE); });
  const ANTWORT = async () => als("chefin", "select public.netz_signal_regler_lesen() r");
  // les gardiens d'aujourd'hui (_fz_tuev_soll 20261130020000, _fz_fs_soll 20261130160100) : un objet = un palier
  // (« fz-tuev:<id>:<roh>:<30|7|0|abgelaufen>:<an> ») ; le palier 60 n'existe que dans le navigateur
  const proObjekt = (rows) => {
    const m = new Map();
    for (const r of rows) {
      const teile = r.o_quelle.split(":");
      const stufe = r.o_quelle.startsWith("fz-tuev:") ? teile[teile.length - 3] : teile[3];
      const key = r.o_quelle.startsWith("fz-tuev:") ? teile.slice(0, teile.length - 2).join(":") : teile.slice(0, 4).join(":");
      if (m.has(key)) expect(m.get(key), key).toEqual({ stufe, prio: r.o_prio }); else m.set(key, { stufe, prio: r.o_prio });
    }
    const z = { s30: 0, s7: 0, ab: 0, wichtig: 0, kritisch: 0 };
    for (const v of m.values()) {
      if (v.stufe === "abgelaufen") z.ab += 1; else if (v.stufe === "30") z.s30 += 1; else z.s7 += 1;
      z[v.prio] += 1;
    }
    return z;
  };
  it("les standards (60/30/7, normal) rejoués sur la lage = les cloches que les gardiens serveur poseraient à l'instant (TÜV ET Führerschein)", async () => {
    const tage = [-40, -5, -1, 0, 1, 6, 7, 8, 29, 30, 31, 45, 59, 60, 61, 120, 399, 401];
    await zustand("state:fuhrpark", {
      fahrzeuge: [
        ...tage.map((d, i) => ({ id: `g-${i}`, kennzeichen: `X-GG ${i}`, tuevBis: tag(d) })),
        { id: "g-ts", kennzeichen: "X-GG ts", tuevBis: `${tag(7)}T23:30:00Z` },   // horodatage : le jour de Berlin (lendemain l'hiver)
        { id: "g-ts2", kennzeichen: "X-GG ts2", tuevBis: `${tag(30)}T22:59:00+00:00` },
        { id: "g-st", kennzeichen: "X-GG st", tuevBis: tag(3), status: "stillgelegt" },
        { id: "g-kaputt", kennzeichen: "X-GG k", tuevBis: "31.12.2026" },
      ],
      fuehrerscheine: Object.fromEntries(tage.map((d, i) => [`fs-${i}`, { gueltigBis: tag(d) }])),
      protokolle: [],
    });
    await zustand("state:verwaltung", { maDokumente: [
      { id: "d-1", typId: "typ-fuehrerschein", mitarbeiterId: "fs-0", ablaufAm: tag(25) },   // la pièce gagne sur le repli
      { id: "d-2", typId: "typ-fuehrerschein", mitarbeiterId: "fs-neu", ablaufAm: tag(2) },
    ] });
    const fp = (await eins("select value::jsonb v from public.app_state where key = 'state:fuhrpark'")).v;
    const vw = (await eins("select value::jsonb v from public.app_state where key = 'state:verwaltung'")).v;
    // les gardiens ne lisent pas le réglage (fiche, « Wirkung ») : « alt » = le standard du catalogue, comme eux
    const antwort = { ...(await ANTWORT()), regler: [] };
    const lage = await als("chefin", "select public.netz_signal_regler_lage() r");
    await ohne(CLE);   // M10-A16 (04.12) intégration 6, décision 45 : les gardiens lisent le réglage SOUS LA CLÉ (201960) — les standards sont leur règle clé AUS ; sous AN, le réglage enregistré plus haut (③④) vaudrait (prouvé par a16-signal-regler-waechter-1204-pglite) (hier : sous AN)
    const SOLL = [
      [TUEV, await q("select * from public._fz_tuev_soll($1::jsonb, now(), false)", [J(fp)])],
      [FS, await q("select * from public._fz_fs_soll($1::jsonb, $2::jsonb, now())", [J(fp), J(vw)])],
    ];   // M10-A16 (04.12) décision 45 (hier : dans le for)
    await schalter({ [CLE]: "an" });   // M10-A16 (04.12) décision 45
    for (const [signal, soll] of SOLL) {
      const a = reglerAenderung(E(signal, [90, 30, 7]), antwort);   // « alt » = le standard en vigueur, rejoué par le jumeau
      expect(a.alt, signal).toEqual({ tage: [60, 30, 7], prioritaet: "normal" });
      const r = reglerVergleich(lage, a);
      expect(r.fehler, signal).toBeUndefined();
      const s = proObjekt(soll);
      expect(s.s30 + s.s7 + s.ab, signal).toBeGreaterThan(5);
      // palier 30 (wichtig) / paliers 7 et J (kritisch) / dépassé (kritisch) : mêmes objets, même priorité
      expect({ s30: r.alt.heute[1], s7: r.alt.heute[2], ab: r.alt.abgelaufen }, signal).toEqual({ s30: s.s30, s7: s.s7, ab: s.ab });
      expect({ wichtig: r.alt.prio.wichtig, kritisch: r.alt.prio.kritisch }, signal).toEqual({ wichtig: s.wichtig, kritisch: s.kritisch });
      expect(r.alt.prio.info, signal).toBe(r.alt.heute[0]);   // le palier 60 : le seul que le serveur ne pose pas (navigateur)
    }
  });
  it("la priorité : netz_signal_regler_prio (serveur) = reglerStufePrio (jumeau) pour chaque choix et chaque palier ; les paliers lus = geltenderRegler", async () => {
    const k = reglerKatalog(await ANTWORT()).find((x) => x.signal === TUEV);
    for (const wahl of ["niedrig", "normal", "hoch"]) {
      await db.exec("begin");
      try {
        await q("insert into public.netz_signal_regler (signal, tage, prioritaet, version) values ($1, '{100,40,9}', $2, 77) on conflict (signal) do update set tage = excluded.tage, prioritaet = excluded.prioritaet, version = excluded.version", [TUEV, wahl]);
        const l = await leser(TUEV);
        expect([l.p1, l.p2, l.p3], wahl).toEqual([0, 1, 2].map((i) => reglerStufePrio(k, i, wahl)));
        expect(l.t).toEqual([100, 40, 9]);
        const g = geltenderRegler({ katalog: [k], regler: [{ signal: TUEV, tage: [100, 40, 9], prioritaet: wahl, version: 77 }] }, TUEV);
        expect(g.tage).toEqual(l.t);
      } finally { await db.exec("rollback"); }
    }
  });
});

describe("⑥ objets, inverse", () => {
  it("definer, search_path vide ; RPC : authenticated + service_role, jamais anon ; internes : service_role seul ; RLS, tables fermées, classe « system »", async () => {
    for (const f of FUNKTIONEN) {
      const r = await eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('anon', p.oid, 'execute') an,
        has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('service_role', p.oid, 'execute') sr
        from pg_proc p where p.oid = $1::regprocedure`, [`public.${f}`]);
      expect(r.d, f).toBe(true);
      expect(r.c, f).toEqual(["search_path=\"\""]);
      expect(r.an, f).toBe(false);
      expect(r.sr, f).toBe(true);
      expect(r.au, f).toBe(RPC.test(f));
    }
    for (const t of ["netz_signal_regler", "netz_signal_regler_versionen"]) {
      const r = await eins(`select c.relrowsecurity rls, has_table_privilege('anon', c.oid, 'select') an, has_table_privilege('authenticated', c.oid, 'select') au,
        has_table_privilege('service_role', c.oid, 'delete') del, (select klasse from public.tabellen_klassen where tabelle = $1) k,
        (select count(*) from pg_policy p where p.polrelid = c.oid)::int pol
        from pg_class c where c.oid = ('public.' || $1)::regclass`, [t]);
      expect(r, t).toEqual({ rls: true, an: false, au: false, del: false, k: "system", pol: 0 });
    }
  });
  it("inverse : refus 55000 sous la clé ; aller → retour (fonctions parties, tables ET lignes restées) → re-aller (rejouable, l'état relu)", async () => {
    await schalter({ [CLE]: "an" });
    await db.exec("begin");
    try { await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" }); } finally { await db.exec("rollback"); }
    await ohne(CLE);
    const zeilen = async () => eins("select (select count(*) from public.netz_signal_regler)::int r, (select count(*) from public.netz_signal_regler_versionen)::int v");
    const vor = await zeilen();
    expect(vor.v).toBeGreaterThan(0);
    await db.exec("begin");
    try {
      await db.exec(INV);
      for (const f of FUNKTIONEN) expect((await eins("select to_regprocedure($1) r", [`public.${f}`])).r, f).toBe(null);
      expect(await zeilen()).toEqual(vor);
      await db.exec(MIG);   // re-aller
      await db.exec(MIG);   // rejouable
      for (const f of FUNKTIONEN) expect((await eins("select to_regprocedure($1) r", [`public.${f}`])).r, f).not.toBe(null);
      expect(await zeilen()).toEqual(vor);
      await schalter({ [CLE]: "an" });
      expect((await eins("select public.netz_signal_regler_tage($1) t", [TUEV])).t).toEqual([90, 45, 14]);
    } finally { await db.exec("rollback"); }
    expect(INV.replace(/^--.*$/gm, "")).not.toMatch(/\bdelete\b|\btruncate\b|drop table/i);
  }, 300_000);
});
