// ============================================================
//  Z1 · Q6 ligne 159 part 2 (13.12.2026) — 20261213640800_q6_ereignis_simulation : une Kette lancée par un événement,
//  simulée sur la copie commune, sur l'arbre ENTIER (N3 20261213661000 fusionné).
//   ① le fichier : rechnen / speichern reposées sur 640700 mot pour mot + la sorte ; l'inverse les rend ; rien n'est effacé
//   ② AUS (clé q6) : 55000
//   ③ la simulation : le même Ablauf que le vrai démarrage (n3_ereignis_start_ziel), ses étapes, Fristen et dates dues ;
//      RIEN d'écrit (ni fait, ni proposition, ni trace) ; « nie automatisch » pour la paie ; « wartet auf Ja » / « selbst
//      möglich » selon le niveau ; « schon » quand la Kette de cet objet est déjà partie ; planaenderung : ohne_ablauf ;
//      modèle archivé : ohne_modell ; santé : 42501
//   ④ enregistrée : seulement comme Übung
//   ⑤ l'inverse
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213640800_q6_ereignis_simulation.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const M640700 = lies("supabase/migrations/20261213640700_q6_szenario_uebernehmen.sql");
const RG = "zwilling:regler_1213";
const Q6 = "zwilling:q6_konzept_1213";
const N3 = "n3:q2_reste_1213";
const ZUSTAND = "zwilling:ein_zustand_1213";
const fn = (src, name) => { const i = src.indexOf(`create or replace function public.${name}(`); return src.slice(i, src.indexOf("$$;", i) + 3); };
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (...k) => Promise.all(k.map((x) => q("update public.app_config set value = value - $1 where key = 'read_from'", [x])));
  return { q, als, schalter, ohne };
};
const vorschau = (H, e, k = "chefin") => H.als(k, "select public.zwilling_szenario_vorschau('ereignis', $1::jsonb) r", [J(e)]);
const zaehlen = async (H) => (await H.q(`select (select count(*) from public.zwilling_fakten)::int f,
  (select count(*) from public.tagesbericht_netz_vorschlaege)::int v, (select count(*) from public.n3_ereignis_start)::int t`))[0];

beforeAll(async () => {
  W = await weltAufbauen();
  const H = helfer(W);
  await H.q("insert into public.tagesbericht_funktionen (id, name) values ('q6_bau', 'Bauleitung (Bank)') on conflict (id) do update set archiviert_am = null");
  const S = (n, f) => ({ nr: n, funktion_id: "q6_bau", titel: `Schritt ${n}`, frist_werktage: f });
  for (const id of ["neue_baustelle", "baustellenende", "abwesenheit_ersatz", "ln_anforderung"]) {
    await H.q("insert into public.tagesbericht_ablaeufe (id, name, schritte) values ($1, $2, $3::jsonb) on conflict (id) do update set name = excluded.name, schritte = excluded.schritte, archiviert_am = null",
      [id, `${id} (Bank)`, J([S(1, 2), S(2, 3), S(3, 1), S(4, 2)])]);
  }
  await H.q("insert into public.tagesbericht_ablaeufe (id, name, schritte) values ('neueinstellung', 'neueinstellung (Bank)', $1::jsonb) on conflict (id) do update set archiviert_am = now()", [J([S(1, 2)])]);
  await H.q("update public.tagesbericht_ablaeufe set archiviert_am = now() where id = 'neueinstellung'");
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("Q6 l.159 ① le fichier", () => {
  it("rechnen / speichern de 640700 mot pour mot + la sorte ; l'inverse les rend ; rien n'est effacé ; rien n'est écrit", () => {
    for (const name of ["zwilling_szenario_rechnen", "zwilling_szenario_speichern"]) {
      for (const l of fn(M640700, name).split("\n").map((x) => x.trim()).filter((x) => x && !x.startsWith("--"))) expect(fn(MIG, name), `${name}: ${l}`).toContain(l);
      expect(INV).toContain(fn(M640700, name));
    }
    const ber = fn(MIG, "zwilling_q6_ereignis_rechnen");
    expect(ber).toMatch(/language plpgsql stable/);
    expect(ber).not.toMatch(/\b(insert|update|delete)\b/i);
    const code = (t) => t.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    for (const t of [MIG, INV]) expect(code(t)).not.toMatch(/\b(delete\s+from|drop\s+(table|function|column)|truncate)\b/i);
  });
});

describe("Q6 l.159 ② AUS", () => {
  it("clé q6 éteinte : 55000", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an" });
    await H.ohne(Q6);
    expect(await vorschau(H, { art: "neuer_auftrag" })).toBe("55000");
  });
});

describe("Q6 l.159 ③ la simulation", () => {
  it("neuer_auftrag : neue_baustelle dès l'étape 1, Fristen et dates dues ; rien n'est écrit", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an" });
    const vorher = await zaehlen(H);
    const r = await vorschau(H, { art: "neuer_auftrag", ab: "2026-12-14" });   // un lundi
    expect(r).toMatchObject({ art: "ereignis", ereignis: "neuer_auftrag", ablauf: "neue_baustelle", tun: "starten", ab_schritt: 1, schon: false, ab: "2026-12-14" });
    expect(r.schritte.map((s) => [s.nr, Number(s.frist), s.faellig])).toEqual([[1, 2, "2026-12-16"], [2, 3, "2026-12-21"], [3, 1, "2026-12-22"], [4, 2, "2026-12-24"]]);
    expect(r.ende).toBe("2026-12-24");
    expect(r.schritte[0].funktion_name).toBe("Bauleitung (Bank)");
    expect(["wartet_auf_ja", "selbst_moeglich"]).toContain(r.start);
    expect(await zaehlen(H)).toEqual(vorher);
  });
  it("ln_abgelehnt : melden ln_anforderung à partir de l'étape 4 ; ausfall : jamais automatique (paie) ; aucun motif", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an" });
    const ln = await vorschau(H, { art: "ln_abgelehnt", ab: "2026-12-14" });
    expect(ln).toMatchObject({ ablauf: "ln_anforderung", tun: "melden", ab_schritt: 4 });
    expect(ln.schritte.map((s) => s.nr)).toEqual([4]);
    const au = await vorschau(H, { art: "ausfall", objekt: "bbbb000000000001" });
    expect(au).toMatchObject({ ablauf: "abwesenheit_ersatz", start: "nie_automatisch" });
    expect(J(au)).not.toMatch(/krank|unfall|urlaub|diagnos|motiv|attest/i);
  });
  it("le niveau est celui du juge du moteur (netz_motor_stufe en simulation), et le mot suit le niveau", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an" });
    await H.q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('signal', 'ereignis:zwilling:baustellenende', 'starten', 2) on conflict (art, element, aktion) do update set stufe = 2");
    const r = await vorschau(H, { art: "baustellenende" });
    const juge = (await H.q("select public.netz_motor_stufe('starten', 'baustellenende', 1, 'ereignis:zwilling:baustellenende', true) j"))[0].j;
    expect(r.stufe).toBe(juge.stufe);
    expect(r.start).toBe(juge.stufe >= 2 ? "selbst_moeglich" : "wartet_auf_ja");
  });
  it("déjà partie pour cet objet : « schon » ; planaenderung : ohne_ablauf ; modèle archivé : ohne_modell ; santé : 42501 ; invalide : 22023", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an", [N3]: "an", [ZUSTAND]: "an" });
    const m = await H.als("einsatzleiter", "select public.zwilling_ereignis_melden('neuer_auftrag', 'projekt', 'aaaa000000000009', 'frei', null) r");
    expect(typeof m).toBe("object");
    const s = await vorschau(H, { art: "neuer_auftrag", objekt: "aaaa000000000009" });
    expect(s.schon).toBe(true);
    expect((await vorschau(H, { art: "neuer_auftrag", objekt: "aaaa00000000000a" })).schon).toBe(false);
    expect(await vorschau(H, { art: "planaenderung" })).toMatchObject({ grund: "ohne_ablauf", schritte: [] });
    expect(await vorschau(H, { art: "aufnahme" })).toMatchObject({ ablauf: "neueinstellung", grund: "ohne_modell" });
    expect(await vorschau(H, { art: "krankmeldung" })).toBe("42501");
    expect(await vorschau(H, { art: "irgendwas" })).toBe("22023");
    expect(await vorschau(H, { art: "neuer_auftrag", ab: "14.12.2026" })).toBe("22023");
  });
});

describe("Q6 l.159 ④ enregistrée : une Übung", () => {
  it("training : oui ; entwurf : 0A000", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an" });
    const sp = (m) => H.als("chefin", "select public.zwilling_szenario_speichern('Neuer Auftrag', 'ereignis', $1, $2::jsonb) r", [m, J({ art: "neuer_auftrag" })]);
    expect((await sp("training")).ergebnis).toMatchObject({ ablauf: "neue_baustelle" });
    expect(await sp("entwurf")).toBe("0A000");
  });
});

describe("Q6 l.159 ⑤ l'inverse", () => {
  it("« ereignis » redevient inconnue ; les Übungen restent", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an" });
    const n = (await H.q("select count(*)::int n from public.zwilling_szenario where art = 'ereignis'"))[0].n;
    await W.exec(INV);
    expect(await vorschau(H, { art: "neuer_auftrag" })).toBe("22023");
    expect((await H.q("select count(*)::int n from public.zwilling_szenario where art = 'ereignis'"))[0].n).toBe(n);
  });
});
