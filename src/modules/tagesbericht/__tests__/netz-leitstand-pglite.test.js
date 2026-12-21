// ============================================================
//  NETZ — LE POSTE DE PILOTAGE (20261201002000, concept §9, Q-V ; M9 01.12, lot C). Contre la vraie base : monde de la
//  matrice RLS (droits de PRODUCTION, toutes les migrations), chaque appel dans la session REST du compte.
//   ① clé netz:leitstand_1201 absente : 55000 pour tout compte connecté (rien d'autre n'est lu) ; anon : 42501 (aucun EXECUTE) ;
//   ② la GF voit tout : 5 Abläufe en cours, vert / orange / rouge, les 4 motifs, les 5 niveaux, les mesures ;
//   ③ l'Einsatzleitung : la partie planning (les dossiers où une fonction de l'Einsatzleitung a une étape, en entier) ;
//   ④ une Abteilung (Fuhrpark) : ses fonctions seulement ;
//   ⑤ Mitarbeiter, compte inactif, Büro sans fonction, anon : 42501 ; jour hors [heute − 7 ; heute] : 22023 ;
//   ⑥ aucun nom, aucun titre, aucun profil dans le résultat ; definer + search_path ; rejouable ; l'inverse refuse sous « an ».
//  DONNÉES INVENTÉES (fonctions, modèles, dossiers, tâches).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (f) => { const p = path.join(process.cwd(), f); return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : ""; };   // absente (preuve du rouge) : chaque cas tombe seul
const MIG = lies("supabase/migrations/20261201002000_netz_leitstand.sql");
const INV = lies("supabase/rollback/20261201002000_netz_leitstand_inverse.sql");

let db;
let H;   // aujourd'hui à Berlin, lu dans la base
const q = async (sql, p) => (await db.query(sql, p)).rows;
const tag = (n) => { const d = new Date(`${H}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const zeit = (n) => `${tag(n)}T09:00:00.000Z`;

async function leitstand(k, stichtag = null) {
  await db.exec("begin");
  try {
    if (k === "anon") {
      await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "anon" })]);
      await db.exec("set local role anon");
    } else {
      await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
    }
    const r = (await q("select public.netz_leitstand($1::date) r", [stichtag]))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return { code: e.code, message: e.message }; }
}
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(werte)]);

const s = (nr, funktion_id, frist_werktage = 2) => ({ nr, funktion_id, funktion_name: funktion_id, titel: `Geheimtitel ${nr}`, frist_werktage });
const eintrag = (code, stand = "offen") => ({ code, stand, rang: 0, freigabe: stand === "erledigt" ? { von: "Gisela Musterfrau", rolle: "chefin", am: zeit(-6), rang: 1 } : null });
const dossier = (modell, anlass, schritte, eintraege, extra = {}) => ({ id: `funktion_folge:${modell}:${anlass}`, kette: "funktion_folge",
  kontext: { folge: { modell: { id: modell, version: 1, name: modell }, schritte }, anlass: "Anlass Klartext" },
  schritte: eintraege, abgebrochen: null, eroeffnetAm: zeit(-6), eroeffnetVon: "Gisela Musterfrau", ...extra });
const aufgabe = (dossierId, nr, status, extra = {}) => ({ id: `kette:${dossierId}:folge_${nr}`, besitzerId: "profil-geheim", besitzerName: "Otto Beispiel",
  status, titel: "Geheime Aufgabe", refTabelle: "ketten", refId: dossierId, ...extra });

const PLANUNG = [s(1, "disposition_el"), s(2, "fuhrpark_pruefen")];
const FUHRPARK = [s(1, "fuhrpark_pruefen", 1), s(2, "verwaltung_akte")];
const AKTE = [s(1, "akte_ohne_traeger")];

beforeAll(async () => {
  db = await weltAufbauen();
  H = (await q("select to_char(public.tagesbericht_heute(), 'YYYY-MM-DD') h"))[0].h;
  await q(`insert into public.tagesbericht_funktionen (id, name, position) values
    ('disposition_el', 'Disposition', 1), ('fuhrpark_pruefen', 'Fuhrpark prüfen', 2), ('verwaltung_akte', 'Akte', 3), ('akte_ohne_traeger', 'Akte ohne', 4)`);
  await q(`insert into public.tagesbericht_funktion_abteilungen (funktion_id, rolle) values
    ('disposition_el', 'einsatzleiter'), ('fuhrpark_pruefen', 'fuhrpark'), ('verwaltung_akte', 'verwaltung'), ('akte_ohne_traeger', 'verwaltung')`);
  for (const [f, k] of [["disposition_el", "einsatzleiter"], ["fuhrpark_pruefen", "fuhrpark"], ["verwaltung_akte", "verwaltung"]]) {
    await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values (gen_random_uuid(), $1, $2, 'haupt', '2026-01-01')`, [KONTEN[k].sub, f]);
  }
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
    ('planung', 'Planung', 1, $1::jsonb), ('fuhrpark_check', 'Fuhrpark', 1, $2::jsonb), ('akte', 'Akte', 1, $3::jsonb)`,
  [PLANUNG, FUHRPARK, AKTE].map((l) => JSON.stringify(l.map(({ nr, funktion_id, titel, frist_werktage }) => ({ nr, funktion_id, titel, frist_werktage })))));
  const D1 = dossier("planung", "a1", PLANUNG, [eintrag("folge_1", "erledigt"), eintrag("folge_2")]);
  const D2 = dossier("planung", "a2", PLANUNG, [eintrag("folge_1", "erledigt"), eintrag("folge_2", "erledigt")]);
  const D3 = dossier("fuhrpark_check", "b1", FUHRPARK, [eintrag("folge_1", "erledigt"), eintrag("folge_2")]);
  const D4 = dossier("fuhrpark_check", "b2", FUHRPARK, [eintrag("folge_1", "erledigt"), eintrag("folge_2", "erledigt")]);
  const D5 = dossier("akte", "c1", AKTE, [eintrag("folge_1", "erledigt")]);
  const D6 = dossier("planung", "x9", PLANUNG, [eintrag("folge_1", "erledigt")], { abgebrochen: { grund: "doppelt", von: "Gisela Musterfrau", am: zeit(-1) } });
  const ANDERE = { id: "auf-1", kette: "neuer_auftrag", kontext: {}, schritte: [], abgebrochen: null };
  const todos = [
    aufgabe(D1.id, 1, "offen", { deadline: tag(-1), createdAt: zeit(-6) }),                                  // orange : en retard
    aufgabe(D2.id, 1, "erledigt", { deadline: tag(-3), createdAt: zeit(-5), erledigtAm: zeit(-2) }),       // mesure, hors délai
    aufgabe(D2.id, 2, "in_arbeit", { deadline: tag(3), createdAt: zeit(-2) }),                              // vert
    aufgabe(D3.id, 1, "erledigt", { deadline: tag(0), createdAt: zeit(-4), erledigtAm: zeit(-4) }),        // mesure, dans le délai ; puis attend un humain
    aufgabe(D4.id, 1, "geprueft", { deadline: tag(-1), createdAt: zeit(-3), erledigtAm: zeit(-3) }),       // mesure ; puis attend un fait
    aufgabe(D5.id, 1, "offen", { deadline: tag(5), createdAt: zeit(-1) }),                                  // aucun porteur
    aufgabe(D6.id, 1, "offen", { deadline: tag(-9), createdAt: zeit(-6) }),                                 // dossier interrompu : ignoré
    { id: "t-andere", status: "offen", titel: "Fremd", besitzerName: "Otto Beispiel" },
  ];
  await q(`insert into public.app_state (key, value, version) values ('state:ketten', $1, 1), ('state:koordination', $2, 1)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify([ANDERE, D1, D2, D3, D4, D5, D6]), JSON.stringify({ todos })]);
  await q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe, stand, entschieden_von) values
    ('starten', 'planung', null, 'x:1', 'glocke:x', 1, 'offen', null),
    ('starten', 'fuhrpark_check', null, 'x:2', 'glocke:x', 1, 'angenommen', null),
    ('starten', 'akte', null, 'x:3', 'glocke:x', 1, 'verworfen', $1)`, [KONTEN.chefin.sub]);
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" });
}, 900_000);
afterAll(async () => { await db?.close(); });

const motivVon = (r) => Object.fromEntries(r.netz.laeufe.map((l) => [l.dossier.split(":").slice(1).join(":"), l.motiv]));

describe("NETZ · Leitstand (Q-V, filtrage serveur)", () => {
  it("① clé absente : 55000 pour tout compte connecté ; anon : 42501", async () => {
    for (const k of ["chefin", "einsatzleiter", "fuhrpark", "ma", "statistiker"]) expect((await leitstand(k)).code, k).toBe("55000");
    expect((await leitstand("anon")).code).toBe("42501");
    await schalter({ "netz:leitstand_1201": "aus" });
    expect((await leitstand("chefin")).code).toBe("55000");
    await schalter({ "netz:leitstand_1201": "an" });
  });

  it("② la GF voit tout : couleurs, 4 motifs, 5 niveaux, mesures", async () => {
    const r = await leitstand("chefin");
    expect(r.code).toBeUndefined();
    expect(r).toMatchObject({ stichtag: H, profil: "gf", abteilungen: [], gelesen: { dossiers: true, aufgaben: true } });
    expect(motivVon(r)).toEqual({ "planung:a1": "verspaetet", "planung:a2": null, "fuhrpark_check:b1": "wartet_mensch",
      "fuhrpark_check:b2": "wartet_fakt", "akte:c1": "kein_traeger" });
    expect(r.netz).toMatchObject({ gruen: 1, orange: 1, rot: 3 });
    expect(r.netz.laeufe.map((l) => l.farbe)).toEqual(["rot", "rot", "rot", "orange", "gruen"]);
    expect(r.netz.laeufe.find((l) => l.dossier.endsWith(":a1"))).toEqual({ dossier: "funktion_folge:planung:a1", ablauf_id: "planung", nr: 1,
      funktion_id: "disposition_el", abteilung: "einsatzleiter", motiv: "verspaetet", farbe: "orange", frist: tag(-1) });
    expect(r.netz.funktionen.map((f) => [f.funktion_id, f.farbe, f.laufend])).toEqual([
      ["akte_ohne_traeger", "rot", 1], ["disposition_el", "orange", 1], ["fuhrpark_pruefen", "gruen", 1], ["verwaltung_akte", "rot", 2]]);
    const B = r.blockaden;
    expect(B.betrieb).toEqual({ laufend: 5, verspaetet: 1, kein_traeger: 1, wartet_mensch: 1, wartet_fakt: 1 });
    expect(B.schritte.map((x) => `${x.ablauf_id}#${x.nr}`)).toEqual(["akte#1", "fuhrpark_check#2", "planung#1"]);
    expect(B.ablaeufe).toEqual([
      { ablauf_id: "akte", laufend: 1, verspaetet: 0, kein_traeger: 1, wartet_mensch: 0, wartet_fakt: 0 },
      { ablauf_id: "fuhrpark_check", laufend: 2, verspaetet: 0, kein_traeger: 0, wartet_mensch: 1, wartet_fakt: 1 },
      { ablauf_id: "planung", laufend: 2, verspaetet: 1, kein_traeger: 0, wartet_mensch: 0, wartet_fakt: 0 }]);
    expect(B.abteilungen.map((a) => [a.abteilung, a.laufend])).toEqual([["einsatzleiter", 1], ["fuhrpark", 1], ["verwaltung", 3]]);
    expect(B.funktionen.map((f) => f.funktion_id)).toEqual(["akte_ohne_traeger", "disposition_el", "fuhrpark_pruefen", "verwaltung_akte"]);
    const M = r.masse;
    expect(M.schritte.map((x) => [x.ablauf_id, x.nr, x.n, x.mit_frist, x.im_soll])).toEqual([["fuhrpark_check", 1, 2, 2, 2], ["planung", 1, 1, 1, 0]]);
    expect(M.schritte[0].mittel_werktage).toBe(0);
    const frei = (await q("select array_to_json(public.tagesbericht_feiertage_rp(extract(year from $1::date)::int) || public.tagesbericht_feiertage_rp(extract(year from $1::date)::int - 1)) f", [H]))[0].f;
    let wt = 0; for (let i = -4; i <= -2; i += 1) { const d = tag(i); const w = new Date(`${d}T12:00:00Z`).getUTCDay(); if (w !== 0 && w !== 6 && !frei.includes(d)) wt += 1; }
    expect(M.schritte[1].mittel_werktage).toBe(wt);
    expect(M.im_soll_anteil).toBe(0.667);
    expect(M.engpaesse.map((e) => e.funktion_id)).toEqual(["verwaltung_akte", "akte_ohne_traeger", "disposition_el"]);
    expect(M.signale).toEqual({ offen: 1, angenommen: 1, verworfen: 1, automatisch_geschlossen: 1 });
  });

  it("③ l'Einsatzleitung : la partie planning, en entier, et rien d'autre", async () => {
    const r = await leitstand("einsatzleiter");
    expect(r).toMatchObject({ profil: "einsatzleitung", abteilungen: ["einsatzleiter"] });
    expect(motivVon(r)).toEqual({ "planung:a1": "verspaetet", "planung:a2": null });
    expect(r.netz.laeufe.find((l) => l.dossier.endsWith(":a2")).funktion_id).toBe("fuhrpark_pruefen");   // l'étape d'une autre Abteilung, dans un Ablauf de planning
    expect(r.blockaden.betrieb).toEqual({ laufend: 2, verspaetet: 1, kein_traeger: 0, wartet_mensch: 0, wartet_fakt: 0 });
    expect(r.masse.schritte.map((x) => `${x.ablauf_id}#${x.nr}`)).toEqual(["planung#1"]);
    expect(r.masse.signale).toEqual({ offen: 1, angenommen: 0, verworfen: 0, automatisch_geschlossen: 0 });
    expect(JSON.stringify(r)).not.toMatch(/fuhrpark_check|akte|verwaltung/);
  });

  it("④ une Abteilung (Fuhrpark) : ses fonctions seulement", async () => {
    const r = await leitstand("fuhrpark");
    expect(r).toMatchObject({ profil: "abteilung", abteilungen: ["fuhrpark"] });
    expect(motivVon(r)).toEqual({ "planung:a2": null });
    expect(r.netz.funktionen.map((f) => f.funktion_id)).toEqual(["fuhrpark_pruefen"]);
    expect(r.blockaden.betrieb).toEqual({ laufend: 1, verspaetet: 0, kein_traeger: 0, wartet_mensch: 0, wartet_fakt: 0 });
    expect(r.masse.schritte.map((x) => `${x.ablauf_id}#${x.nr}`)).toEqual(["fuhrpark_check#1"]);
    expect(r.masse.funktionen.map((x) => x.funktion_id)).toEqual(["fuhrpark_pruefen"]);
    expect(r.masse.signale).toEqual({ offen: 1, angenommen: 1, verworfen: 0, automatisch_geschlossen: 1 });
    expect(JSON.stringify(r)).not.toMatch(/disposition_el|verwaltung|akte_ohne|einsatzleiter|wartet_mensch":1|kein_traeger":1/);
    // une autre Abteilung (Verwaltung) voit ses trois blocages, pas ceux du Fuhrpark ni du planning
    const v = await leitstand("verwaltung");
    expect(Object.keys(motivVon(v)).sort()).toEqual(["akte:c1", "fuhrpark_check:b1", "fuhrpark_check:b2"]);
  });

  it("⑤ Mitarbeiter, inactif, Büro sans fonction, anon : 42501 ; jour hors fenêtre : 22023", async () => {
    for (const k of ["ma", "inaktiv", "statistiker", "lohn", "anon"]) expect((await leitstand(k)).code, k).toBe("42501");
    expect((await leitstand("chefin", tag(1))).code).toBe("22023");
    expect((await leitstand("chefin", tag(-8))).code).toBe("22023");
    expect((await leitstand("chefin", tag(-7))).stichtag).toBe(tag(-7));
    const alt = await leitstand("chefin", tag(-7));   // sept jours plus tôt : la tâche de a1 n'est pas encore en retard
    expect(motivVon(alt)["planung:a1"]).toBeNull();
  });

  it("⑥ aucun nom ni titre ; definer + search_path ; rejouable ; l'inverse refuse sous « an », puis retire", async () => {
    for (const k of ["chefin", "einsatzleiter", "fuhrpark"]) {
      const roh = JSON.stringify(await leitstand(k));
      expect(roh, k).not.toMatch(/Gisela|Otto|Musterfrau|Beispiel|Geheim|Klartext|profil-geheim|t-andere|0000-4000/);
    }
    const d = (await q("select p.prosecdef d, p.proconfig c from pg_proc p where p.proname = 'netz_leitstand'"))[0];
    expect(d).toEqual({ d: true, c: ["search_path=\"\""] });
    expect((await q("select has_function_privilege('anon', 'public.netz_leitstand(date)', 'execute') x"))[0].x).toBe(false);
    const code = MIG.replace(/--.*$/gm, "");
    expect(code).not.toMatch(/\bdelete\s+from\b|\bdrop\s+|\bupdate\s+public\.|\binsert\s+into\b|\bgrant\s+[a-z, ]+\s+on\s+(table\s+)?public\./i);
    expect(code).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel|besitzerId|freigabe|'titel'|\bname\b/i);
    await db.exec(MIG);
    expect((await leitstand("chefin")).profil).toBe("gf");
    await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });
    expect((await q("select to_regprocedure('public.netz_leitstand(date)') f"))[0].f).not.toBeNull();
    await schalter({ "netz:leitstand_1201": "aus" });
    await db.exec(INV); await db.exec(INV);
    expect((await q("select to_regprocedure('public.netz_leitstand(date)') f"))[0].f).toBeNull();
    await db.exec(MIG);
    await schalter({ "netz:leitstand_1201": "an" });
    expect((await leitstand("fuhrpark")).profil).toBe("abteilung");
  });
});

