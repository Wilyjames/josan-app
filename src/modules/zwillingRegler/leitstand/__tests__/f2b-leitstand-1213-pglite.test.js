// ============================================================
//  Z1 · lot F2B (13.12.2026) — 20261213700000_zwilling_f2b_leitstand, sur l'arbre ENTIER des migrations.
//   ① le fichier : additif, RLS, aucune paie ; l'inverse n'efface rien ; À LA POSE les corps d'hier à l'octet ; le geste
//      zwilling_f2b_anwenden (clé allumée, Geschäftsführung) pose chaque greffe une fois, zwilling_f2b_zurueck les retire
//   ② l'aide zwilling_frist_wirkt : clé AUS = hier ; Frist réglée = elle ; autre unité = hier
//   ③ les greffes, de bout en bout : délai d'étape du Netz (netz_motor_vorgang_oeffnen), « Aufgabe eskaliert »
//      (aufgabe_eskalation_soll), waechter TÜV 60 (_fz_tuev60_soll), paliers du Netz (zwilling_frist_netz_palier)
//   ④ le simulateur : sortes neuves sous la clé ; bornes ; Übung seulement ; ablauf_ausfall calculé par le serveur
//   ⑤ la cinquième boucle : prévision d'une semaine à venir, une fois ; lecture
//   ⑥ inverse : greffes retirées (texte d'hier), portes fermées, lignes intactes
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213700000_zwilling_f2b_leitstand.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const LS = "zwilling:leitstand_voll_1213";
const FR = "zwilling:fristen_wirken_1213";
const RG = "zwilling:regler_1213";
let W;

const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p) => {
  await W.exec("begin");
  try {
    if (k === "service") { await q("select set_config('request.jwt.claims', $1, true)", [J({ role: "service_role" })]); await W.exec("set local role service_role"); }
    else {
      await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]);
      await W.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
    }
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (...k) => Promise.all(k.map((x) => q("update public.app_config set value = value - $1 where key = 'read_from'", [x])));
const frist = (art, element, wert, einheit) => q(`insert into public.zwilling_frist (art, element, portee, portee_ref, wert, einheit)
  values ($1, $2, 'firma', '', $3, $4) on conflict (art, element, portee, portee_ref) do update set wert = excluded.wert, einheit = excluded.einheit, aktiv = true`,
  [art, element, wert, einheit]);
const def = async (fn) => (await q("select pg_get_functiondef(to_regprocedure($1)) d", [fn]))[0].d;
const GREFFEN = [
  ["public.netz_motor_vorgang_oeffnen(text,integer,text,text,text,uuid)", ["f2b:1"]],
  ["public.netz_motor_ticken()", ["f2b:2"]],
  ["public.aufgabe_eskalation_soll(timestamp with time zone)", ["f2b:3 ", "f2b:3b"]],
  ["public.bestaetigung_erinnern(timestamp with time zone)", ["f2b:4"]],
  ["public.bestaetigung_einsatzplanung_erinnern(timestamp with time zone)", ["f2b:5"]],
  ["public._fz_tuev_soll(jsonb,timestamp with time zone,boolean)", ["f2b:6"]],
  ["public._fz_tuev60_soll(jsonb,timestamp with time zone)", ["f2b:7"]],
  ["public._fz_fs_soll(jsonb,jsonb,timestamp with time zone)", ["f2b:8"]],
  ["public._fz_fs60_soll(jsonb,jsonb,timestamp with time zone)", ["f2b:9"]],
  ["public.zwilling_szenario_rechnen(text,jsonb)", ["f2b:10"]],
  ["public.zwilling_szenario_speichern(text,text,text,jsonb)", ["f2b:11"]],
];
let HIER = {};

beforeAll(async () => {
  // le texte d'hier de chaque fonction greffée : l'arbre SANS ce fichier
  W = await weltAufbauen({ ohne: [MIGRATION] });
  for (const [fn] of GREFFEN) HIER[fn] = await def(fn);
  await W.close();
  W = await weltAufbauen();
}, 1200000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif, RLS, aucune paie, inverse sans effacement", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\b(drop|truncate)\s+(table|function|policy|column)\b/i);
    expect(code).not.toMatch(/perform public\.zwilling_f2b_greffen\('/);   // aucune greffe à la pose
    expect([...code.matchAll(/alter table ([\w.]+)/gi)].map((m) => m[1]).every((t) => ["public.zwilling_szenario", "public.zwilling_prognose_woche"].includes(t))).toBe(true);
    expect(code).toContain("alter table public.zwilling_prognose_woche enable row level security");
    expect(code).not.toMatch(/public\.lohn|\blohn\w*\s*\(/i);
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
  });
  it("à la pose : chaque corps greffable = celui d'hier, à l'octet", async () => {
    for (const [fn] of GREFFEN) expect(await def(fn), fn).toBe(HIER[fn]);
  });
  it("le geste : clés éteintes 55000, hors Leitung 42501 ; clés allumées : chaque greffe une fois ; retour à l'octet ; rejouable", async () => {
    await ohne(FR, LS);
    expect(await als("chefin", "select public.zwilling_f2b_anwenden() r")).toBe("55000");
    await schalter({ [FR]: "an", [LS]: "an" });
    expect(await als("ma", "select public.zwilling_f2b_anwenden() r")).toBe("42501");
    expect(await als("anon", "select public.zwilling_f2b_anwenden() r")).toBe("42501");
    expect((await als("chefin", "select public.zwilling_f2b_anwenden() r")).gesetzt).toHaveLength(12);
    expect((await als("chefin", "select public.zwilling_f2b_zurueck() r")).entfernt).toHaveLength(12);
    for (const [fn] of GREFFEN) expect(await def(fn), fn).toBe(HIER[fn]);
    // une clé seule : sa partie seule
    await ohne(LS);
    expect((await als("chefin", "select public.zwilling_f2b_anwenden() r")).gesetzt).toHaveLength(10);
    await schalter({ [LS]: "an" });
    await als("service", "select public.zwilling_f2b_anwenden() r");
    await als("service", "select public.zwilling_f2b_anwenden() r");   // rejouable
  });
  it("chaque greffe est posée une fois, et seule : le reste du texte est celui d'hier", async () => {
    for (const [fn, marken] of GREFFEN) {
      const d = await def(fn);
      for (const m of marken) expect(d.split(m).length - 1, `${fn} ${m}`).toBe(1);
      expect(d.length).toBeGreaterThan(HIER[fn].length);
    }
  });
});

describe("② l'aide", () => {
  it("clé AUS : hier ; réglée : la Frist ; autre unité : hier", async () => {
    await frist("relance", "banc:aide", 5, "werktage");
    await ohne(FR);
    expect((await q("select public.zwilling_frist_wirkt_int('relance', 'banc:aide', 2, 'werktage') r"))[0].r).toBe(2);
    await schalter({ [FR]: "an" });
    expect((await q("select public.zwilling_frist_wirkt_int('relance', 'banc:aide', 2, 'werktage') r"))[0].r).toBe(5);
    expect((await q("select public.zwilling_frist_wirkt_int('relance', 'banc:aide', 2, 'stunden') r"))[0].r).toBe(2);
    expect((await q("select public.zwilling_frist_wirkt_int('relance', 'banc:fehlt', 2, 'werktage') r"))[0].r).toBe(2);
    expect((await q("select public.zwilling_frist_wirkt_int('relance', 'banc:aide', null, 'werktage') r"))[0].r).toBe(null);
    // aucune porte pour le bureau
    expect(await als("chefin", "select public.zwilling_frist_wirkt_int('relance', 'banc:aide', 2, 'werktage') r")).toBe("42501");
  });
  it("paliers du Netz : général puis étape ; un palier éteint reste éteint", async () => {
    await schalter({ [FR]: "an" });
    await frist("relance", "netz:vertretung", 4, "werktage");
    await frist("relance", "f2b_test#1:vertretung", 6, "werktage");
    expect((await q("select public.zwilling_frist_netz_palier('autre', 1, 2, 2) r"))[0].r).toBe(4);
    expect((await q("select public.zwilling_frist_netz_palier('f2b_test', 1, 2, 2) r"))[0].r).toBe(6);
    expect((await q("select public.zwilling_frist_netz_palier('f2b_test', 1, 2, null) r"))[0].r).toBe(null);
    expect((await q("select public.zwilling_frist_netz_palier('f2b_test', 1, 1, 3) r"))[0].r).toBe(3);
    await ohne(FR);
    expect((await q("select public.zwilling_frist_netz_palier('f2b_test', 1, 2, 2) r"))[0].r).toBe(2);
  });
});

describe("③ les greffes, de bout en bout", () => {
  it("délai d'une étape d'Ablauf (netz_motor_vorgang_oeffnen)", async () => {
    await q("insert into public.tagesbericht_funktionen (id, name, position) values ('f2b_fn', 'Banc F2B', 90) on conflict do nothing");
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ('f2b_test', 'Banc F2B', 1, $1::jsonb) on conflict do nothing",
      [J([{ nr: 1, funktion_id: "f2b_fn", titel: "Mappe sichten", frist_werktage: 2 }])]);
    const oeffnen = async (anlass) => {
      const id = (await q("select public.netz_motor_vorgang_oeffnen('f2b_test', 1, $1, null, 'motor', null) id", [anlass]))[0].id;
      expect(id, anlass).toBeTruthy();
      return String((await q("select frist::text f from public.netz_motor_vorgaenge where id = $1", [id]))[0].f);
    };
    const plus = async (n) => String((await q("select public.netz_motor_werktage_plus(public.netz_perf_heute(), $1)::text d", [n]))[0].d);
    await ohne(FR);
    await frist("schritt", "f2b_test#1", 5, "werktage");
    expect(await oeffnen("banc:f2b:1")).toBe(await plus(2));   // clé AUS : la Frist du modèle, hier
    await schalter({ [FR]: "an" });
    expect(await oeffnen("banc:f2b:2")).toBe(await plus(5));   // clé AN : la Frist réglée
    await frist("schritt", "f2b_test#1", 3, "stunden");
    expect(await oeffnen("banc:f2b:3")).toBe(await plus(2));   // autre unité : hier
  });
  it("« Aufgabe eskaliert » suit la Frist « relance · aufgabe_eskalation »", async () => {
    const vor30h = new Date(Date.now() - 30 * 3600 * 1000).toISOString();
    const todos = [{ id: "f2b-t1", titel: "Banc", quelle: "zugewiesen", status: "offen", createdAt: vor30h, besitzerRolle: "verwaltung", gesetztVon: "teamleiter" }];
    await q(`insert into public.app_state (key, value) values ('state:koordination', $1)
      on conflict (key) do update set value = excluded.value`, [J({ todos })]);
    const zeilen = () => q("select quelle_id, text from public.aufgabe_eskalation_soll(now()) where quelle_id like 'aufgabe-eskal:f2b-t1:%'");
    await ohne(FR);
    await frist("relance", "aufgabe_eskalation", 48, "stunden");
    let z = await zeilen();
    expect(z.length).toBe(2);   // poseur + GF, comme hier (24 h)
    expect(z[0].text).toContain("seit über 24 Stunden");
    await schalter({ [FR]: "an" });
    expect((await zeilen()).length).toBe(0);   // 30 h < 48 h
    await frist("relance", "aufgabe_eskalation", 26, "stunden");
    z = await zeilen();
    expect(z.length).toBe(2);
    expect(z[0].text).toContain("seit über 26 Stunden");
  });
  it("waechter TÜV (palier 1) : l'avance réglée ; sans Frist, la règle d'hier", async () => {
    const tag = (n) => { const d = new Date(); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
    const fz = J({ fahrzeuge: [{ id: "f2b-fz", kennzeichen: "B-AN 1", tuevBis: tag(45) }] });
    const zahl = async () => (await q("select count(*)::int n from public._fz_tuev60_soll($1::jsonb, now())", [fz]))[0].n;
    await ohne(FR);
    const hier = await zahl();
    expect(hier).toBeGreaterThan(0);
    await schalter({ [FR]: "an" });
    await q("update public.zwilling_frist set aktiv = false where art = 'vorwarnung'");
    expect(await zahl()).toBe(hier);   // clé AN sans Frist : hier à l'identique
    await frist("vorwarnung", "fahrzeug_tuev_laeuft_ab#1", 40, "tage");
    expect(await zahl()).toBe(0);      // 45 jours > 40 : pas encore
    await frist("vorwarnung", "fahrzeug_tuev_laeuft_ab#1", 20, "tage");   // ordre cassé (20 < 30) : hier
    expect(await zahl()).toBe(hier);
    await ohne(FR);
  });
});

describe("④ le simulateur commun", () => {
  const Z = [{ key: "glied:2", heute: 120, simuliert: 96 }, { key: "schichten", heute: 15, simuliert: 12 }, { key: "offen", heute: 0, simuliert: 3 }];
  it("clé AUS : sorte inconnue (22023), comme hier", async () => {
    await schalter({ [RG]: "an" });
    await ohne(LS);
    expect(await als("chefin", "select public.zwilling_szenario_vorschau('ausfall_personal', $1::jsonb) r", [J({ funktion: "Sipo", anzahl: 3, zeilen: Z })])).toBe("22023");
  });
  it("clé AN : ausfall_personal, plan, fahrgemeinschaft bornés ; profils touchés", async () => {
    await schalter({ [RG]: "an", [LS]: "an" });
    const r = await als("chefin", "select public.zwilling_szenario_vorschau('ausfall_personal', $1::jsonb) r", [J({ funktion: "Sipo", anzahl: 3, zeilen: Z, baustellen: 2 })]);
    expect(r.art).toBe("ausfall_personal");
    expect(r.zeilen.map((z) => z.simuliert)).toEqual([96, 12, 3]);
    expect(r.profile.zeilen).toBeGreaterThan(0);
    expect(Object.keys(r.profile.je_profil)).toContain("einsatzleiter");
    // un Ausfall n'ajoute pas d'heures
    expect(await als("chefin", "select public.zwilling_szenario_vorschau('ausfall_personal', $1::jsonb) r",
      [J({ funktion: "Sipo", anzahl: 3, zeilen: [{ key: "glied:2", heute: 10, simuliert: 20 }] })])).toBe("22023");
    expect(await als("chefin", "select public.zwilling_szenario_vorschau('ausfall_personal', $1::jsonb) r", [J({ funktion: "Sipo", anzahl: 30, zeilen: Z })])).toBe("22023");
    const p = await als("chefin", "select public.zwilling_szenario_vorschau('plan', $1::jsonb) r", [J({ baustelle: "BS Nord", zeilen: [{ key: "glied:1", heute: 80, simuliert: 40 }] })]);
    expect(p.baustelle).toBe("BS Nord");
    expect(Object.keys(p.profile.je_profil).length).toBeGreaterThan(0);
    const f = await als("chefin", "select public.zwilling_szenario_vorschau('fahrgemeinschaft', $1::jsonb) r", [J({ empfohlen: "B", zeilen: [{ key: "sz:A", heute: null, simuliert: 3 }, { key: "sz:B", heute: null, simuliert: 2 }] })]);
    expect(f.empfohlen, J(f)).toBe("B");
    expect(f.zeilen[0].heute).toBe(null);
  });
  it("ablauf_ausfall : compté par le serveur sur les étapes ouvertes de la fonction", async () => {
    await schalter({ [RG]: "an", [LS]: "an" });
    const n = (await q("select count(*)::int n from public.netz_motor_vorgaenge where stand = 'offen' and funktion_id = 'f2b_fn'"))[0].n;
    expect(n).toBeGreaterThan(0);
    const r = await als("chefin", "select public.zwilling_szenario_vorschau('ablauf_ausfall', $1::jsonb) r", [J({ funktion_id: "f2b_fn", tage: 60 })]);
    expect(r.zeilen.find((z) => z.key === "schritte").simuliert).toBe(n);
    expect(r.zeilen.find((z) => z.key === "ablaeufe").simuliert).toBe(1);
    expect(await als("chefin", "select public.zwilling_szenario_vorschau('ablauf_ausfall', $1::jsonb) r", [J({ funktion_id: "X Y" })])).toBe("22023");
  });
  it("une sorte neuve ne s'enregistre qu'en Übung, et ne s'applique jamais", async () => {
    await schalter({ [RG]: "an", [LS]: "an" });
    expect(await als("chefin", "select public.zwilling_szenario_speichern('Banc', 'plan', 'entwurf', $1::jsonb) r",
      [J({ baustelle: "BS Nord", zeilen: [{ key: "glied:1", heute: 80, simuliert: 40 }] })])).toBe("0A000");
    const s = await als("chefin", "select public.zwilling_szenario_speichern('Banc', 'plan', 'training', $1::jsonb) r",
      [J({ baustelle: "BS Nord", zeilen: [{ key: "glied:1", heute: 80, simuliert: 40 }] })]);
    expect(s.id).toBeTruthy();
    expect(await als("chefin", "select public.zwilling_szenario_annehmen($1::uuid) r", [s.id])).toBe("0A000");
  });
});

describe("⑤ la cinquième boucle", () => {
  it("prévision d'une semaine à venir, une fois ; lecture ; clé AUS 55000", async () => {
    await ohne(LS);
    expect(await als("chefin", "select public.zwilling_lernen_lesen() r")).toBe("55000");
    await schalter({ [LS]: "an" });
    const mo = String((await q("select public.zwilling_montag_heute()::text m"))[0].m);
    const naechste = String((await q("select ($1::date + 7)::text m", [mo]))[0].m);
    expect(await als("chefin", "select public.zwilling_prognose_schreiben($1::date, '{\"1\": 100}'::jsonb) r", [mo])).toBe("22023");   // semaine en cours : non
    expect((await als("chefin", "select public.zwilling_prognose_schreiben($1::date, '{\"1\": 100, \"2\": 90}'::jsonb) r", [naechste])).neu).toBe(2);
    expect((await als("chefin", "select public.zwilling_prognose_schreiben($1::date, '{\"1\": 50}'::jsonb) r", [naechste])).neu).toBe(0);
    expect(await als("chefin", "select public.zwilling_prognose_schreiben($1::date, '{\"6\": 50}'::jsonb) r", [naechste])).toBe("22023");
    const l = await als("chefin", "select public.zwilling_lernen_lesen() r");
    expect(l.prognose.filter((z) => z.montag === naechste).map((z) => Number(z.stunden))).toEqual([100, 90]);
    expect(await als("ma", "select public.zwilling_lernen_lesen() r")).toBe("42501");
    expect(await als("chefin", "select count(*) r from public.zwilling_prognose_woche")).toBe("42501");
  });
});

describe("⑥ inverse", () => {
  it("greffes retirées au caractère près ; portes fermées ; lignes intactes", async () => {
    const vorher = (await q("select count(*)::int n from public.zwilling_prognose_woche"))[0].n;
    await W.exec(INV);
    for (const [fn] of GREFFEN) expect(await def(fn), fn).toBe(HIER[fn]);
    expect(await als("chefin", "select public.zwilling_lernen_lesen() r")).toBe("42501");
    expect((await q("select count(*)::int n from public.zwilling_prognose_woche"))[0].n).toBe(vorher);
    await W.exec(MIG);   // rejouable : rien n'est greffé à la pose ; le geste les remet
    for (const [fn] of GREFFEN) expect(await def(fn), fn).toBe(HIER[fn]);
    await schalter({ [FR]: "an", [LS]: "an" });
    expect((await als("chefin", "select public.zwilling_f2b_anwenden() r")).gesetzt).toHaveLength(12);
    for (const [fn, marken] of GREFFEN) for (const m of marken) expect((await def(fn)).split(m).length - 1, `${fn} ${m}`).toBe(1);
  });
});
