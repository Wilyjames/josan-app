// ============================================================
//  Z1 · Q6 16.3 (13.12.2026) — 20261213640300_q6_ersatz_motor, sur l'arbre ENTIER des migrations.
//   ① additif : fonctions neuves, rien de re-posé, aucune table, aucune écriture ; inverse sans effacement
//   ② l'empreinte serveur = kurzHash du navigateur (zwillingZustand/assistenten.js), à l'octet
//   ③ clés et droits : Leitstand AUS → 55000 ; Q6 AUS → 55000 ; hors bureau → 42501 ; case hors borne → 22023
//   ④ ersatzFuer côté serveur : Funktion, déjà planifié ce jour, absent (sans motif), refus, attente — trois options
//      classées par la semaine la moins chargée, avec leur effet calculé, et le compte des suivantes
//   ⑤ une Schicht confirmée n'est jamais défaite : aucune option planifiée ce jour-là, rien n'est écrit
//   ⑥ depuis un fait « ausfall » (référence hachée, aucun nom) : la case est retrouvée, les mêmes options
//   ⑦ inverse : portes fermées, données intactes
//  DONNÉES INVENTÉES (comptes de banc _welt.js ; noms de personnes fictifs, sans personne réelle).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { kurzHash } from "../../zwillingZustand/assistenten.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213640300_q6_ersatz_motor.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const LS = "zwilling:leitstand_voll_1213";
const Q6 = "zwilling:q6_konzept_1213";
const TAG = "banc-kw51";
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (...k) => Promise.all(k.map((x) => q("update public.app_config set value = value - $1 where key = 'read_from'", [x])));
  const kv = (key, value) => q(`insert into public.app_state (key, value) values ($1, $2)
    on conflict (key) do update set value = excluded.value`, [key, J(value)]);
  const kvLesen = async (key) => ((await q("select value from public.app_state where key = $1", [key]))[0] || {}).value;
  return { q, als, schalter, ohne, kv, kvLesen };
};

// La semaine compacte (woche.js#packWeek) : le lundi 14.12.2026 (Berlin), deux blocs.
const leer = () => Array(7).fill(null);
const zeile = (tage) => { const z = leer(); for (const [d, wer] of Object.entries(tage)) z[d] = ["SiPo", wer, "", ""]; return z; };
const UHR = () => Array.from({ length: 7 }, () => ["07:00-16:00", "", "", "", "", "", ""]);
const WOCHE = {
  tag: TAG, monday: "2026-12-13T23:00:00.000Z",
  blocks: [
    { a: "Musterstraße 1", rn: "", t: Array(7).fill("Baustelle Nord (erfunden)"), d: UHR(),
      p: [zeile({ 1: "Ausfall Anton" }), zeile({ 1: "Belegt Berta" }), zeile({ 3: "Nein Emil", 4: "Wartet Frieda" })], m: [] },
    { a: "Musterweg 2", rn: "", t: Array(7).fill("Baustelle Süd (erfunden)"), d: UHR(),
      p: [zeile({ 2: "Frei Hugo" })], m: [] },
  ],
};
const SIPO = ["SiPo Sicherungsposten"];
const STAMMDATEN = { mitarbeiter: [
  { id: "m1", name: "Ausfall Anton", funktionen: SIPO },
  { id: "m2", name: "Belegt Berta", funktionen: SIPO },
  { id: "m3", name: "Urlaub Dora", funktionen: SIPO },
  { id: "m4", name: "Nein Emil", funktionen: SIPO },
  { id: "m5", name: "Wartet Frieda", funktionen: SIPO },
  { id: "m6", name: "Kran Gustav", funktionen: ["Kranfahrer"] },
  { id: "m7", name: "Frei Hugo", funktionen: SIPO },
  { id: "m8", name: "Frei Ida", funktionen: SIPO },
  { id: "m9", name: "Frei Jonas" },
  { id: "m10", name: "Frei Karla", funktionen: ["SiPo"] },
] };
const CONF2 = {
  [`${TAG}_belegt berta`]: { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: "2026-12-10T08:00:00Z" } } },
  [`${TAG}_frei hugo`]: { schichten: { "b1:t2:p0": { st: "bestaetigt", ts: "2026-12-10T08:00:00Z" } } },
  [`${TAG}_nein emil`]: { schichten: { "b0:t3:p2": { st: "abgelehnt", ts: "2026-12-10T08:00:00Z" } } },
};
const ANTRAEGE = [
  { id: "a1", typ: "urlaub", status: "genehmigt", mitarbeiterId: "m3", name: "Urlaub Dora", von: "2026-12-14", bis: "2026-12-18", grund: "privat (erfunden)" },
  { id: "a2", typ: "krank", status: "abgelehnt", mitarbeiterId: "m8", name: "Frei Ida", von: "2026-12-15", bis: "2026-12-15" },
];
const optionen = (H, a = [TAG, 0, 1, 0], k = "chefin") =>
  H.als(k, "select public.zwilling_ersatz_optionen($1, $2::int, $3::int, $4::int) r", a);

beforeAll(async () => {
  W = await weltAufbauen();
  const H = helfer(W);
  await H.kv(`plan:week:${TAG}`, WOCHE);
  await H.kv("plan:index", [TAG]);
  await H.kv("app:stammdaten", STAMMDATEN);
  await H.kv("state:conf2", CONF2);
  await H.kv("state:antraege", ANTRAEGE);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("fonctions neuves seulement, aucune table, aucune écriture, aucune paie ; inverse sans effacement", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete\s+from|drop|truncate|alter\s+table|create\s+table|insert\s+into|update\s+public)\b/i);
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(
      ["zwilling_q6_kurz_hash", "zwilling_q6_json", "zwilling_q6_uhrzeit_stunden", "zwilling_ersatz_optionen", "zwilling_ersatz_fuer_fakt", "zwilling_ersatz_offene"]);
    expect(code).toMatch(/zwilling_ersatz_optionen\(p_tag text, p_block int, p_tagnr int, p_pi int\)\s+returns jsonb language plpgsql stable/);
    expect(code).toMatch(/zwilling_ersatz_fuer_fakt\(p_fakt text\)\s+returns jsonb language plpgsql stable/);
    expect(code).not.toMatch(/public\.lohn|lohn_\w+\s*\(/i);
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
  });
});

describe("② l'empreinte", () => {
  it("zwilling_q6_kurz_hash = kurzHash du navigateur", async () => {
    const H = helfer(W);
    for (const s of ["", "a", `${TAG}|1|b0:t1:p0`, "2026-W51|6|b12:t6:p30", "Größe – Straße"]) {
      expect((await H.q("select public.zwilling_q6_kurz_hash($1) h", [s]))[0].h, s).toBe(kurzHash(s));
    }
  });
});

describe("③ clés et droits", () => {
  it("Leitstand AUS → 55000 ; Q6 AUS → 55000 ; hors bureau → 42501 ; hors borne → 22023 ; aides fermées", async () => {
    const H = helfer(W);
    await H.ohne(LS, Q6);
    await H.schalter({ [Q6]: "an" });
    expect(await optionen(H)).toBe("55000");
    await H.schalter({ [LS]: "an" });
    await H.ohne(Q6);
    expect(await optionen(H)).toBe("55000");
    expect(await H.als("chefin", "select public.zwilling_ersatz_fuer_fakt('x:y:z') r")).toBe("55000");
    await H.schalter({ [Q6]: "aus" });
    expect(await optionen(H)).toBe("55000");
    await H.schalter({ [Q6]: "an" });
    for (const k of ["ma", "ohne", "anon"]) expect(await optionen(H, undefined, k), k).toBe("42501");
    for (const a of [["", 0, 1, 0], [TAG, -1, 1, 0], [TAG, 0, 7, 0], [TAG, 0, 1, -1], [TAG, 0, 1, 200]]) {
      expect(await optionen(H, a), J(a)).toBe("22023");
    }
    for (const f of ["zwilling_q6_kurz_hash('a')", "zwilling_q6_json('{}')", "zwilling_q6_uhrzeit_stunden('7-16')"]) {
      expect(await H.als("chefin", `select public.${f} r`), f).toBe("42501");
    }
  });
});

describe("④ ersatzFuer côté serveur", () => {
  it("trois options classées, effet calculé, chaque exclusion comptée — jamais un motif", async () => {
    const H = helfer(W);
    await H.schalter({ [LS]: "an", [Q6]: "an" });
    const r = await optionen(H);
    expect(r.grund).toBeNull();
    expect(r.schicht).toEqual({ tag: TAG, block: 0, tagnr: 1, pi: 0, datum: "2026-12-15",
      baustelle: "Baustelle Nord (erfunden)", funktion: "SiPo", uhrzeit: "07:00-16:00", stunden: 9 });
    // Hugo est libre ce jour mais a déjà 9 h : il passe après les trois semaines vides (ordre des Stammdaten ensuite)
    expect(r.optionen.map((o) => o.name)).toEqual(["Frei Ida", "Frei Jonas", "Frei Karla"]);
    expect(r.weitere).toBe(1);
    expect(r.optionen[0]).toMatchObject({ rang: 1, ma_id: "m8", funktion_passt: true, schichten_beruehrt: 0,
      woche_einsaetze_vorher: 0, woche_einsaetze_danach: 1, woche_stunden_vorher: 0, woche_stunden_danach: 9 });
    expect(r.optionen[0].text).toBe("Übernimmt die Schicht (9 Std.) · keine andere Schicht wird verschoben · Woche danach 9 Std. in 1 Einsätzen");
    expect(r.ausgeschlossen).toEqual({ funktion: 1, eingeplant: 1, abwesend: 1, abgelehnt: 1, wartend: 1 });
    expect(J(r)).not.toMatch(/privat|urlaub|krank|Urlaub Dora/);
  });

  it("une case vide de semaine inconnue ou hors grille : nommée, sans exception", async () => {
    const H = helfer(W);
    expect(await optionen(H, ["inconnue", 0, 1, 0])).toEqual({ grund: "woche_unbekannt", optionen: [] });
    expect(await optionen(H, [TAG, 5, 1, 0])).toEqual({ grund: "zelle_unbekannt", optionen: [] });
  });

  it("personne de libre : « niemand_frei », zéro option", async () => {
    const H = helfer(W);
    await H.kv("app:stammdaten", { mitarbeiter: STAMMDATEN.mitarbeiter.slice(0, 6) });
    const r = await optionen(H);
    expect(r.grund).toBe("niemand_frei");
    expect(r.optionen).toEqual([]);
    await H.kv("app:stammdaten", STAMMDATEN);
  });
});

describe("⑤ une Schicht confirmée n'est jamais défaite", () => {
  it("aucune option n'est planifiée ce jour-là, et rien n'est écrit", async () => {
    const H = helfer(W);
    const vorher = await Promise.all([`plan:week:${TAG}`, "state:conf2", "state:antraege", "app:stammdaten"].map(H.kvLesen));
    const faktenVorher = (await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n;
    for (const pi of [0, 1]) {
      const r = await optionen(H, [TAG, 0, 1, pi]);
      const amTag = new Set(WOCHE.blocks.flatMap((b) => b.p.map((z) => z[1] && z[1][1]).filter(Boolean)));
      for (const o of r.optionen) expect(amTag.has(o.name), o.name).toBe(false);
      expect(r.optionen.map((o) => o.name)).not.toContain("Belegt Berta");
    }
    expect(await Promise.all([`plan:week:${TAG}`, "state:conf2", "state:antraege", "app:stammdaten"].map(H.kvLesen))).toEqual(vorher);
    expect((await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n).toBe(faktenVorher);
  });
});

describe("⑥ depuis un fait « ausfall »", () => {
  it("la case est retrouvée par l'empreinte ; fait inconnu ou d'une autre règle : nommé", async () => {
    const H = helfer(W);
    const ref = kurzHash(`${TAG}|1|b0:t1:p0`);
    await H.q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, daten, frist, schwere)
      values ($1, 'ereignis', 'ausfall', 'ausfall', 'schicht', $2, 'Ausfall (erfunden)', $3::jsonb, '2026-12-15', 'rot')`,
    [`ereignis:ausfall:schicht:${ref}`, ref, J({ tag: "2026-12-15" })]);
    const r = await H.als("chefin", "select public.zwilling_ersatz_fuer_fakt($1) r", [`ereignis:ausfall:schicht:${ref}`]);
    expect(r.fakt).toBe(`ereignis:ausfall:schicht:${ref}`);
    expect(r.schicht).toMatchObject({ tag: TAG, block: 0, tagnr: 1, pi: 0 });
    expect(r.optionen.map((o) => o.name)).toEqual(["Frei Ida", "Frei Jonas", "Frei Karla"]);

    const fremd = kurzHash("woanders|1|b9:t1:p9");
    await H.q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere)
      values ($1, 'ereignis', 'ausfall', 'ausfall', 'schicht', $2, 'Ausfall (erfunden)', '2026-12-15', 'rot')`, [`ereignis:ausfall:schicht:${fremd}`, fremd]);
    expect(await H.als("chefin", "select public.zwilling_ersatz_fuer_fakt($1) r", [`ereignis:ausfall:schicht:${fremd}`]))
      .toEqual({ grund: "zelle_unbekannt", optionen: [], fakt: `ereignis:ausfall:schicht:${fremd}` });
    expect(await H.als("chefin", "select public.zwilling_ersatz_fuer_fakt('nicht:da') r")).toEqual({ grund: "kein_ausfall", optionen: [] });
  });

  it("zwilling_ersatz_offene : les Ausfälle ouverts avec leurs options (au plus 5) ; un fait fermé n'y est pas", async () => {
    const H = helfer(W);
    const ref = kurzHash(`${TAG}|1|b0:t1:p0`);
    await H.q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, daten, schwere)
      values ('ereignis:ausfall:schicht:ohne-frist', 'ereignis', 'ausfall', 'ausfall', 'schicht', $1, 'Ausfall (erfunden)', $2::jsonb, 'rot'),
             ('ereignis:ausfall:schicht:zu', 'ereignis', 'ausfall', 'ausfall', 'schicht', $1, 'Ausfall (erfunden)', $2::jsonb, 'rot')`, [ref, J({ tag: "2026-12-15" })]);
    await H.q("update public.zwilling_fakten set offen = false, geschlossen_am = now() where id = 'ereignis:ausfall:schicht:zu'");
    const liste = await H.als("chefin", "select public.zwilling_ersatz_offene() r");
    expect(Array.isArray(liste)).toBe(true);
    expect(liste.length).toBeLessThanOrEqual(5);
    const e = liste.find((x) => x.fakt === "ereignis:ausfall:schicht:ohne-frist");
    expect(e.ergebnis.optionen.map((o) => o.name)).toEqual(["Frei Ida", "Frei Jonas", "Frei Karla"]);
    expect(liste.some((x) => x.fakt === "ereignis:ausfall:schicht:zu")).toBe(false);
    expect(await H.als("ma", "select public.zwilling_ersatz_offene() r")).toBe("42501");
  });
});

describe("⑦ l'inverse", () => {
  it("les portes se ferment (42501), les données restent", async () => {
    const H = helfer(W);
    const vorher = await H.kvLesen(`plan:week:${TAG}`);
    await W.exec(INV);
    expect(await optionen(H)).toBe("42501");
    expect(await H.als("chefin", "select public.zwilling_ersatz_fuer_fakt('nicht:da') r")).toBe("42501");
    expect(await H.als("chefin", "select public.zwilling_ersatz_offene() r")).toBe("42501");
    expect(await H.kvLesen(`plan:week:${TAG}`)).toBe(vorher);
  });
});
