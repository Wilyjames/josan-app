// ============================================================
//  M10 (03.12) — 20261203100000 : EINE EINSTELLUNG TESTEN (lot R ; clé zwilling:rejeu_reglage_1203, AUS). DONNÉES INVENTÉES,
//  aucune personne : le volume du réseau (_netz-volumen.js : 48 Abläufe, 4 semaines, quelques milliers de gestes).
//   ① AUS : 55000 avant toute lecture, RIEN n'écrit ; inverse (aller → retour → re-aller, refus sous la clé)
//   ② droits : Leitung oui ; Büro, Abteilungen, Mitarbeiter, compte sans profil : 42501 — et rien n'écrit
//   ③ Übernehmen : sans simulation 55000 ; modèle changé depuis PT409 ; forme fermée (stufe, Frist 31, inchangé) 22023 ;
//      Frist puis Träger : version du modèle + 1, version de réglage, aucune ligne de niveau touchée (paie ≤ 1 inchangée)
//   ④ Zurücksetzen en un clic : l'état d'avant, nouvelle version ; deux fois : PT409 ; « gilt »
//   ④b R1 (revue M3) : Träger d'une étape Lohn → 22023, Geld → 22023, VERS une fonction de paie → 22023 (écriture annulée),
//      étape libre → écrit ; juge en échec → refusé ; retour d'un Träger devenu Lohn → 22023 ; à chaque refus RIEN n'écrit
//   ⑤ temps : chaque RPC < 1 s au volume ; le rejeu du navigateur sur le verlauf réel de ce volume, mesuré
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzVolumen } from "../../../lib/zwilling/__tests__/_netz-volumen.js";
import { aenderungAus, rejeuVergleich } from "../rejeuReglage.js";

const J = (x) => JSON.stringify(x);
const CLE = "zwilling:rejeu_reglage_1203";
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261203100000_netz_reglage_inverse.sql"), "utf8");
const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261203100000_netz_reglage.sql"), "utf8");
const FUNKTIONEN = ["netz_reglage_an()", "netz_reglage_leitung()", "netz_reglage_grund(text)", "netz_reglage_schritt(jsonb,integer)",
  "netz_reglage_schreiben(tagesbericht_ablaeufe,integer,jsonb)", "netz_reglage_anwenden(jsonb,text,integer,jsonb)", "netz_reglage_zurueck(integer,text)", "netz_reglage_versionen()",
  "netz_reglage_schutz(text,integer)"];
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
const ERG = (art) => ({ von: "2026-11-05", stichtag: "2026-12-03", art, gesten_geaendert: 3, verspaetung_alt: 4, verspaetung_neu: 1 });
const anwenden = (k, entwurf, { grund = "Median gemessen", version, ergebnis } = {}) =>
  als(k, "select public.netz_reglage_anwenden($1::jsonb, $2, $3, $4::jsonb) r", [J(entwurf), grund, version, ergebnis === undefined ? J(ERG(entwurf.art)) : ergebnis === null ? null : J(ergebnis)]);
const modell = (id) => eins("select version, schritte from public.tagesbericht_ablaeufe where id = $1", [id]);
const stand = async () => eins(`select (select count(*) from public.netz_reglage_versionen)::int v,
  (select md5(coalesce(string_agg(id || version || schritte::text, '|' order by id), '')) from public.tagesbericht_ablaeufe) a,
  (select md5(coalesce(string_agg(art || element || aktion || stufe, '|' order by art, element, aktion), '')) from public.netz_motor_stufen) s`);
const zeit = async (k, sql, p) => { const t = performance.now(); const r = await als(k, sql, p); return { r, ms: performance.now() - t }; };
let A; let AUFGABE;

beforeAll(async () => {
  db = await weltAufbauen();
  await netzVolumen(db, { ablaeufe: 48, tage: 28, dossiers: 300, erledigt: 900, notifications: 2000 });
  A = (await eins("select id from public.tagesbericht_ablaeufe where id like 'ablauf_%' and jsonb_array_length(schritte) >= 3 order by id limit 1")).id;
  // une ancre (Aufgabe) sur l'étape 2 de A : un Träger neuf la retire, le retour la rend
  const m = await modell(A);
  AUFGABE = "0000bbbb-0000-4000-8000-000000000001";
  await q(`insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab) values ($1, $2, 'Aufgabe', 1, '2026-01-01')`, [AUFGABE, m.schritte[1].funktion_id]);
  const s = m.schritte.map((x) => (x.nr === 2 ? { ...x, aufgabe_id: AUFGABE } : x));
  await q("update public.tagesbericht_ablaeufe set schritte = $2::jsonb where id = $1", [A, J(s)]);
  // M14 (04.12) F1-ter (20261204100030, LISTE BLANCHE) : seul un pas classé « frei » (Ablauf ET pas) se déplace — les Abläufe
  // neutres du volume sont classés « frei » ici, comme la Leitung le fait (netz_schutz_einstufen) ; Lohn / Geld restent refusés
  await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
    select 'ablauf', a.id, 'frei', 'Banc 1203', md5(a.name) from public.tagesbericht_ablaeufe a where a.id ~ '^ablauf_[0-9]+$'
    union all
    select 'schritt', a.id || '#' || (x ->> 'nr'), 'frei', 'Banc 1203', md5((x ->> 'funktion_id') || '|' || (x ->> 'titel'))
      from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) x where a.id ~ '^ablauf_[0-9]+$'
    on conflict (art, element) do update set kategorie = 'frei', fingerabdruck = excluded.fingerabdruck`);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① AUS", () => {
  it("clé absente : 55000 avant toute lecture, pour chacune des 4 RPC, et RIEN n'écrit", async () => {
    const vor = await stand();
    const m = await modell(A);
    expect(await anwenden("chefin", { art: "frist", ablauf_id: A, nr: 1, wert: 9 }, { version: m.version })).toMatch(/^55000 /);
    expect(await als("chefin", "select public.netz_reglage_zurueck(1, 'zurück bitte') r")).toMatch(/^55000 /);
    expect(await als("chefin", "select public.netz_reglage_versionen() r")).toMatch(/^55000 /);
    expect(await als("ma", "select public.netz_reglage_versionen() r")).toMatch(/^55000 /);   // la clé AVANT le droit
    for (const aus of ["aus", "AN", "true"]) {
      await schalter({ [CLE]: aus });
      expect(await als("chefin", "select public.netz_reglage_versionen() r"), aus).toMatch(/^55000 /);
    }
    await ohne(CLE);
    expect(await stand()).toEqual(vor);
  });
  it("inverse : aller → retour (fonctions parties, table vide restée) → re-aller ; refus 55000 sous la clé", async () => {
    await db.exec("begin");
    await db.exec(INV);
    const n = await eins(`select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace
      where s.nspname = 'public' and p.proname like 'netz_reglage_%'`);
    expect(n.n).toBe(0);
    expect((await eins("select to_regclass('public.netz_reglage_versionen') t")).t).toBe("netz_reglage_versionen");
    await db.exec(MIG);
    for (const f of FUNKTIONEN) expect((await eins("select to_regprocedure($1) p", [`public.${f}`])).p, f).not.toBeNull();
    await db.exec("rollback");
    await schalter({ [CLE]: "an" });
    await expect(db.exec(INV)).rejects.toThrow(/refusé/);
    await ohne(CLE);
  });
});

describe("② droits", () => {
  it("clé AN : la Leitung lit ; Büro, Abteilungen, Mitarbeiter, sans profil : 42501 — rien n'écrit", async () => {
    await schalter({ [CLE]: "an" });
    const vor = await stand();
    const r = await als("chefin", "select public.netz_reglage_versionen() r");
    expect(r.liste).toEqual([]);
    expect(r.ablaeufe.length).toBeGreaterThanOrEqual(48);
    const m = await modell(A);
    for (const k of ["verwaltung", "einsatzleiter", "fuhrpark", "qm", "lohn", "teamleiter", "ma", "ohne"]) {
      expect(await als(k, "select public.netz_reglage_versionen() r"), k).toMatch(/^42501 /);
      expect(await anwenden(k, { art: "frist", ablauf_id: A, nr: 1, wert: 9 }, { version: m.version }), k).toMatch(/^42501 /);
      expect(await als(k, "select public.netz_reglage_zurueck(1, 'zurück bitte') r"), k).toMatch(/^42501 /);
    }
    expect(await stand()).toEqual(vor);
    // aucun droit de table : la table ne se lit pas en direct
    expect(await als("chefin", "select count(*) r from public.netz_reglage_versionen")).toMatch(/^42501 /);
  });
});

describe("③ Übernehmen", () => {
  it("sans simulation : 55000 ; modèle changé depuis : PT409 ; forme fermée : 22023 — rien n'écrit", async () => {
    const vor = await stand();
    const m = await modell(A);
    const f = { art: "frist", ablauf_id: A, nr: 1, wert: m.schritte[0].frist_werktage + 2 };
    expect(await anwenden("chefin", f, { version: m.version, ergebnis: null })).toMatch(/^55000 .*Simulation/);
    expect(await anwenden("chefin", f, { version: m.version, ergebnis: {} })).toMatch(/^55000 /);
    expect(await anwenden("chefin", f, { version: m.version, ergebnis: ERG("traeger") })).toMatch(/^55000 /);   // le rejeu d'un autre changement
    expect(await anwenden("chefin", f, { version: m.version - 1 + 7 })).toMatch(/^PT409 /);
    expect(await anwenden("chefin", { art: "stufe", ablauf_id: A, nr: 1, wert: 3 }, { version: m.version, ergebnis: ERG("stufe") })).toMatch(/^22023 .*Steuerung/);
    expect(await anwenden("chefin", { ...f, wert: 31 }, { version: m.version })).toMatch(/^22023 /);
    expect(await anwenden("chefin", { ...f, wert: m.schritte[0].frist_werktage }, { version: m.version })).toMatch(/^22023 .*Keine Änderung/);
    expect(await anwenden("chefin", { ...f, nr: 9 }, { version: m.version })).toMatch(/^22023 /);
    expect(await anwenden("chefin", { ...f, extra: 1 }, { version: m.version })).toMatch(/^22023 /);
    expect(await anwenden("chefin", { art: "traeger", ablauf_id: A, nr: 1, wert: "gibt_es_nicht" }, { version: m.version })).toMatch(/^22023 /);
    expect(await anwenden("chefin", f, { version: m.version, grund: "x" })).toMatch(/^22023 /);
    expect(await stand()).toEqual(vor);
  });
  it("Frist puis Träger : le modèle monte d'une version à chaque fois, une version de réglage, aucune ligne de niveau touchée", async () => {
    const vor = await stand();
    const m = await modell(A);
    const r1 = await anwenden("chefin", { art: "frist", ablauf_id: A, nr: 1, wert: m.schritte[0].frist_werktage + 2, quelle: "lernen" }, { version: m.version });
    expect(r1).toEqual({ version: 1, ablauf_id: A, ablauf_version: m.version + 1 });
    const m1 = await modell(A);
    expect(m1.schritte[0].frist_werktage).toBe(m.schritte[0].frist_werktage + 2);
    expect(m1.schritte.slice(1)).toEqual(m.schritte.slice(1));
    const neuF = m.schritte[1].funktion_id === "f_05" ? "f_06" : "f_05";
    const r2 = await anwenden("chefin", { art: "traeger", ablauf_id: A, nr: 2, wert: neuF, quelle: "entlastung" }, { version: m1.version });
    expect(r2.version).toBe(2);
    const m2 = await modell(A);
    expect(m2.schritte[1]).toEqual({ nr: 2, funktion_id: neuF, titel: m.schritte[1].titel, frist_werktage: m.schritte[1].frist_werktage });   // l'ancre est partie
    const nach = await stand();
    expect(nach.v).toBe(vor.v + 2);
    expect(nach.s).toBe(vor.s);   // netz_motor_stufen : rien
    const v = await eins("select * from public.netz_reglage_versionen where version = 2");
    expect(v.alt.aufgabe_id).toBe(AUFGABE);
    expect([v.art, v.feld, v.quelle, v.ablauf_version_vorher, v.ablauf_version_nachher]).toEqual(["anwenden", "traeger", "entlastung", m1.version, m2.version]);
    expect(v.ergebnis).toEqual(ERG("traeger"));
    expect(v.geaendert_von).toBe(KONTEN.chefin.sub);
  });
});

describe("④ Zurücksetzen", () => {
  it("en un clic : l'état d'avant (ancre comprise), nouvelle version ; deux fois : PT409 ; « gilt » suit", async () => {
    let h = await als("chefin", "select public.netz_reglage_versionen() r");
    expect(h.liste.map((x) => [x.version, x.gilt, x.von_ich])).toEqual([[2, true, true], [1, true, true]]);
    expect(h.liste[0]).not.toHaveProperty("geaendert_von");
    const m = await modell(A);
    const r = await als("chefin", "select public.netz_reglage_zurueck(2, 'Zurücksetzen auf vorher') r");
    expect(r.version).toBe(3);
    const m3 = await modell(A);
    expect(m3.version).toBe(m.version + 1);
    expect(m3.schritte[1].aufgabe_id).toBe(AUFGABE);
    expect(await als("chefin", "select public.netz_reglage_zurueck(2, 'noch einmal') r")).toMatch(/^PT409 /);
    expect(await als("chefin", "select public.netz_reglage_zurueck(99, 'gibt es nicht') r")).toMatch(/^22023 /);
    expect(await als("chefin", "select public.netz_reglage_zurueck(1, 'x') r")).toMatch(/^22023 /);
    h = await als("chefin", "select public.netz_reglage_versionen() r");
    expect(h.liste.map((x) => [x.version, x.art, x.zurueck_auf, x.gilt])).toEqual([[3, "zurueck", 2, true], [2, "anwenden", null, false], [1, "anwenden", null, true]]);
    // une écriture par l'écran Abläufe d'hier rend la version « non en vigueur » ; zurück : PT409
    const s = m3.schritte.map((x) => (x.nr === 1 ? { ...x, frist_werktage: (x.frist_werktage + 1) % 30 } : x));
    await als("chefin", "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [J({ id: A, name: "Ablauf 1", version: m3.version, schritte: s })]);
    expect(await als("chefin", "select public.netz_reglage_zurueck(1, 'zurück auf vorher') r")).toMatch(/^PT409 /);
    h = await als("chefin", "select public.netz_reglage_versionen() r");
    expect(h.liste.find((x) => x.version === 1).gilt).toBe(false);
  });
});

describe("④b R1 (revue M3) : une étape Lohn / Geld ne se déplace pas — jugé au serveur (netz_reglage_schutz)", () => {
  it("Träger : Lohn 22023, Geld 22023, vers la paie 22023 (annulé), libre : écrit ; rien n'écrit à chaque refus", async () => {
    await schalter({ [CLE]: "an" });
    await q(`insert into public.tagesbericht_funktionen (id, name, position) values ('lohn_buchhaltung', 'Lohnbuchhaltung', 90) on conflict do nothing`);
    await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ('zahlung_frei', 'Zahlung freigeben', 1, $1::jsonb) on conflict do nothing`,
      [J([{ nr: 1, funktion_id: "f_01", titel: "Prüfen", frist_werktage: 2 }, { nr: 2, funktion_id: "f_02", titel: "Überweisung", frist_werktage: 1 }])]);
    expect((await eins("select public.netz_reglage_schutz('lohn_monat', 1) s")).s).toBe("paie");
    expect((await eins("select public.netz_reglage_schutz('zahlung_frei', 2) s")).s).toBe("geld");
    const vor = await stand();
    for (const id of ["lohn_monat", "zahlung_frei"]) {
      const m = await modell(id);
      for (const nr of m.schritte.map((x) => x.nr)) {
        const ziel = m.schritte[nr - 1].funktion_id === "f_03" ? "f_04" : "f_03";
        expect(await anwenden("chefin", { art: "traeger", ablauf_id: id, nr, wert: ziel }, { version: m.version, ergebnis: ERG("traeger") }), `${id}#${nr}`)
          .toMatch(/^22023 Schutz \((paie|geld)\)/);
      }
      expect(await modell(id)).toEqual(m);
    }
    // une étape libre VERS une fonction de paie : écrite, rejugée, annulée
    const B = (await eins("select id from public.tagesbericht_ablaeufe where id like 'ablauf_%' and id <> $1 order by id limit 1", [A])).id;
    const mb = await modell(B);
    const nameB = (await eins("select name from public.tagesbericht_ablaeufe where id = $1", [B])).name;
    expect((await eins("select public.netz_reglage_schutz($1, 1) s", [B])).s).toBeNull();
    expect(await anwenden("chefin", { art: "traeger", ablauf_id: B, nr: 1, wert: "lohn_buchhaltung" }, { version: mb.version })).toMatch(/^22023 Schutz \(paie\)/);
    expect(await modell(B)).toEqual(mb);
    expect(await stand()).toEqual(vor);
    // le juge en échec : dans le doute, refusé
    await db.exec("begin");
    await db.exec(`alter function public.netz_motor_schutz(text, int, text) rename to netz_motor_schutz_weg`);
    await db.exec(`create function public.netz_motor_schutz(text, int, text) returns text language plpgsql as $f$ begin raise exception 'kaputt'; end; $f$`);
    expect((await eins("select public.netz_reglage_schutz($1, 1) s", [B])).s).toBe("unbekannt");
    await db.exec("rollback");
    // étape libre, fonction libre : écrite (une version)
    const ziel = mb.schritte[0].funktion_id === "f_03" ? "f_04" : "f_03";
    const r = await anwenden("chefin", { art: "traeger", ablauf_id: B, nr: 1, wert: ziel }, { version: mb.version });
    expect(r).toMatchObject({ ablauf_id: B, ablauf_version: mb.version + 1 });
    expect((await modell(B)).schritte[0].funktion_id).toBe(ziel);
    // l'étape devient Lohn (renommée par l'écran Abläufe) : le retour du Träger la déplacerait → 22023, rien n'écrit
    const m2 = await modell(B);
    await q("update public.tagesbericht_ablaeufe set name = 'Lohnabrechnung' where id = $1", [B]);
    const vor2 = await stand();
    expect(await als("chefin", "select public.netz_reglage_zurueck($1, 'zurück bitte') r", [r.version])).toMatch(/^22023 Schutz/);
    expect(await stand()).toEqual(vor2);
    await q("update public.tagesbericht_ablaeufe set name = $2 where id = $1", [B, nameB]);
    const z = await als("chefin", "select public.netz_reglage_zurueck($1, 'zurück bitte') r", [r.version]);
    expect(z.version).toBe(r.version + 1);
    expect((await modell(B)).schritte[0].funktion_id).toBe(mb.schritte[0].funktion_id);
    expect(m2.version).toBe(mb.version + 1);
  });
  it("la Frist d'une étape Lohn reste réglable (R1 ne vise que le Träger) ; le juge n'est pas appelable par un compte", async () => {
    const m = await modell("lohn_monat");
    const r = await anwenden("chefin", { art: "frist", ablauf_id: "lohn_monat", nr: 1, wert: (m.schritte[0].frist_werktage + 1) % 30 }, { version: m.version, ergebnis: ERG("frist") });
    expect(r).toMatchObject({ ablauf_id: "lohn_monat", ablauf_version: m.version + 1 });
    expect(await als("chefin", "select public.netz_reglage_schutz('lohn_monat', 1) r")).toMatch(/^42501 /);
  });
});

describe("⑤ temps (volume : 48 Abläufe, 4 semaines)", () => {
  it("chaque RPC < 1 s ; le rejeu du navigateur sur le verlauf réel de ce volume, mesuré", async () => {
    const m = await modell(A);
    const t1 = await zeit("chefin", "select public.netz_reglage_versionen() r");
    const t2 = await zeit("chefin", "select public.netz_reglage_anwenden($1::jsonb, 'Messung', $2, $3::jsonb) r",
      [J({ art: "frist", ablauf_id: A, nr: 3, wert: (m.schritte[2].frist_werktage + 3) % 30 }), m.version, J(ERG("frist"))]);
    expect(t2.r.version).toBeGreaterThan(0);
    const t3 = await zeit("chefin", "select public.netz_reglage_zurueck($1, 'zurück') r", [t2.r.version]);
    expect(t3.r.version).toBe(t2.r.version + 1);
    const verlauf = await als("chefin", "select public.netz_zwilling_verlauf(28) r");
    expect(typeof verlauf).toBe("object");
    // le rejeu du navigateur : sur A, puis sur l'Ablauf le plus chargé du volume (le pire cas d'un clic « Simulieren »)
    const zaehl = new Map();
    for (const v of verlauf.vorgaenge) zaehl.set(v.ablauf_id, (zaehl.get(v.ablauf_id) || 0) + 1);
    const gross = [...zaehl].sort((x, y) => y[1] - x[1])[0][0];
    const mess = [];
    for (const id of [A, gross]) {
      const s = verlauf.ablaeufe.find((x) => x.id === id).schritte[0];
      for (const e of [{ art: "frist", ablaufId: id, nr: 1, wert: s.frist_werktage + 3, quelle: "lernen" },
        { art: "traeger", ablaufId: id, nr: 1, wert: verlauf.ablaeufe.flatMap((x) => x.schritte).map((x) => x.funktion_id).find((f) => f !== s.funktion_id), quelle: "entlastung" },
        { art: "stufe", ablaufId: id, nr: null, wert: 3, quelle: "hand" }]) {
        const t = performance.now();
        const r = rejeuVergleich(verlauf, aenderungAus(e, verlauf));
        const ms = performance.now() - t;
        expect(r.fehler).toBeUndefined();
        expect(r.ausschnitt).toBe(true);
        if (e.art !== "stufe") expect(r.verspaetung.betroffen).toBeGreaterThan(0);
        mess.push(`${e.art}@${id}(${zaehl.get(id) || 0} Vorgänge) ${ms.toFixed(0)} ms`);
        expect(ms).toBeLessThan(5000); // plafond de banc (machine de CI lente) ; mesuré ≈ 0,2–0,9 s
      }
    }
    // une Eskalation sans Ablauf vaut pour tous : au-delà du plafond, « zu groß » — jamais 35 s de calcul au clic
    const g = rejeuVergleich(verlauf, aenderungAus({ art: "eskalation", wert: ["erinnerung:1", "vertretung:2", "leitung:4"], ablaufId: A, quelle: "lernen" }, verlauf));
    expect(g.fehler).toBeUndefined();
    const t0 = performance.now();
    const z = rejeuVergleich(verlauf, aenderungAus({ art: "eskalation", wert: ["erinnerung:1", "vertretung:2", "leitung:4"], quelle: "lernen" }, verlauf));
    expect(z.zuGross).toBe(true);
    expect(performance.now() - t0).toBeLessThan(200);
    console.log(`MESSUNG netz_reglage_versionen ${t1.ms.toFixed(0)} ms · anwenden ${t2.ms.toFixed(0)} ms · zurueck ${t3.ms.toFixed(0)} ms · `
      + `rejeu navigateur ${mess.join(" · ")} (vorgaenge ${verlauf.vorgaenge.length}, aktionen ${verlauf.aktionen.length}, ablaeufe ${verlauf.ablaeufe.length})`);
    for (const x of [t1, t2, t3]) expect(x.ms).toBeLessThan(1000);
  }, 300_000);
});
