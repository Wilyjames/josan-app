// ============================================================
//  Z1 · ÉTAPE 6 (13.12.2026) — 20261213080000_zwilling_ablauf_kontrolle, sur l'arbre ENTIER des migrations (PGlite).
//   ① le fichier : additif (ni DELETE, ni DROP, ni table, ni ALTER) ; l'inverse n'efface rien
//   ② clé AUS : 55000 ; hors bureau (Mitarbeiter, inactif, sans profil, anonyme) : refus ; aides internes fermées
//   ③ l'Ablauf réel contre son modèle : étape en retard (jours), étape sautée, porteur absent sans Vertretung
//   ④ « Warum? » : la chaîne des causes, de l'écart jusqu'au début de l'Ablauf (absence, Vertretung, étape d'avant en
//      retard) ; une Vertretung présente efface « ohne_vertretung » et entre dans la chaîne
//   ⑤ visibilité : Geschäftsführung/Administrator tout ; un profil ses étapes (compte ou profil) ; jamais de nom, de
//      courriel ni de montant dans la réponse
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213080000_zwilling_ablauf_kontrolle.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const CLE = "zwilling:ablauf_kontrolle_1213";
const sub = (k) => KONTEN[k].sub;
const mail = (k) => `${k}@m2droits.test`;
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: sub(k), role: "authenticated" })]);
      await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  return { q, als, schalter, ohne };
};
const K = "select public.zwilling_ablauf_kontrolle() r";

async function seed(db) {
  const H = helfer(db);
  const heute = (await H.q("select (now() at time zone 'Europe/Berlin')::date::text d"))[0].d;
  const tag = (n) => { const d = new Date(`${heute}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const schritte = [{ nr: 1, titel: "Krankmeldung erfassen" }, { nr: 2, titel: "Ersatz suchen", funktion_id: "fx_disposition" }, { nr: 3, titel: "Plan anpassen" }];
  const ketten = [
    { id: "funktion_folge:abwesenheit_ersatz:k1", kette: "funktion_folge", kontext: { folge: { modell: { id: "abwesenheit_ersatz", name: "Abwesenheit · Ersatz" }, schritte } } },
    { id: "funktion_folge:abwesenheit_ersatz:k2", kette: "funktion_folge", kontext: { folge: { modell: { id: "abwesenheit_ersatz", name: "Abwesenheit · Ersatz" }, schritte } } },
    { id: "funktion_folge:abwesenheit_ersatz:k3", kette: "funktion_folge", abgebrochen: "2026-12-01", kontext: { folge: { modell: { id: "abwesenheit_ersatz" }, schritte } } },
  ];
  const todos = { todos: [
    { id: "kette:funktion_folge:abwesenheit_ersatz:k1:folge_1", status: "erledigt", deadline: tag(-6), erledigtAm: `${tag(-3)}T09:00:00Z`, createdAt: `${tag(-8)}T07:00:00Z`, besitzerId: mail("verwaltung") },
    { id: "kette:funktion_folge:abwesenheit_ersatz:k1:folge_2", status: "zugewiesen", deadline: tag(-2), createdAt: `${tag(-3)}T09:00:00Z`, besitzerId: mail("fuhrpark") },
    { id: "kette:funktion_folge:abwesenheit_ersatz:k2:folge_2", status: "zugewiesen", deadline: tag(5), createdAt: `${tag(-1)}T09:00:00Z`, besitzerRolle: "lohn" },
    { id: "kette:funktion_folge:abwesenheit_ersatz:k3:folge_1", status: "zugewiesen", deadline: tag(-9), createdAt: `${tag(-10)}T09:00:00Z`, besitzerRolle: "lohn" },
  ] };
  await H.q("insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value", [J(ketten)]);
  await H.q("insert into public.app_state (key, value) values ('state:koordination', $1) on conflict (key) do update set value = excluded.value", [J(todos)]);
  await H.q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values (gen_random_uuid(), $1, $2::date, null, 'leitung')`, [sub("fuhrpark"), tag(-4)]);
  return { heute, tag };
}

beforeAll(async () => { W = await weltAufbauen(); W.T = await seed(W); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① ② le fichier, la clé, les droits", () => {
  it("additif ; l'inverse n'efface rien", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete\s+from|drop\s+|truncate|alter\s+table|create\s+table|insert\s+into|update\s+public)\b/i);
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
  });
  it("clé AUS : 55000 ; hors bureau : 42501 ; aides fermées", async () => {
    const H = helfer(W);
    await H.ohne(CLE);
    expect(await H.als("chefin", K)).toBe("55000");
    await H.schalter({ [CLE]: "an" });
    for (const k of ["ma", "inaktiv", "ohne"]) expect(await H.als(k, K), k).toBe("42501");
    expect(await H.als("anon", K)).toBe("42501");
    expect(await H.als("chefin", "select public.zwilling_e6_vertretung(array['fuhrpark'], null, current_date) r")).toBe("42501");
  });
});

describe("③ ④ l'Ablauf contre son modèle, et « Warum? »", () => {
  it("retard, porteur absent sans Vertretung, étape sautée ; l'Ablauf abandonné est ignoré", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const r = await H.als("chefin", K);
    expect(r.gelesen).toBe(true);
    const b = r.befunde.map((x) => `${x.kette_id.split(":")[2]}#${x.nr}:${x.art}`).sort();
    expect(b).toEqual(["k1#2:ohne_vertretung", "k1#2:verspaetet", "k2#1:uebersprungen"]);   // k1#3 : pas encore à faire (rien après), pas sautée ; k3 abandonné
    const sp = r.befunde.find((x) => x.art === "verspaetet");
    expect(sp).toMatchObject({ tage: 2, frist: W.T.tag(-2), traeger: { art: "person", profil: "fuhrpark" }, name: "Abwesenheit · Ersatz", anzahl: 3 });
    expect(sp.ursachen.map((u) => u.art)).toEqual(["frist", "abwesend", "keine_vertretung", "vorgaenger_spaet", "start"]);
    expect(sp.ursachen[1].am).toBe(W.T.tag(-4));
    expect(sp.ursachen.at(-1).am).toBe(`${W.T.tag(-8)}T07:00:00Z`);
    const ue = r.befunde.find((x) => x.art === "uebersprungen");
    expect(ue.ursachen.map((u) => u.text)).toEqual(["Schritt 1 wurde nie angelegt.", "Schritt 2 läuft bereits.", "Ablauf gestartet."]);
  });
  it("une Vertretung présente : plus de « ohne_vertretung », et elle entre dans la chaîne", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    await H.q("insert into public.zwilling_vertretung (profil, vertretung) values ('fuhrpark', 'einsatzleiter') on conflict (profil) do update set vertretung = excluded.vertretung");
    const r = await H.als("chefin", K);
    expect(r.befunde.some((x) => x.art === "ohne_vertretung")).toBe(false);
    expect(r.befunde.find((x) => x.art === "verspaetet").ursachen.find((u) => u.art === "vertretung")).toMatchObject({ profil: "einsatzleiter" });
    await H.q("update public.zwilling_vertretung set vertretung = null where profil = 'fuhrpark'");
  });
});

describe("⑤ visibilité, et rien de personnel", () => {
  it("chaque profil voit ses étapes ; Leitung voit tout", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const kat = (await H.q("select k.profile from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id where a.art = 'modell' and a.element = 'abwesenheit_ersatz'"))[0].profile;
    const fp = await H.als("fuhrpark", K);
    expect(fp.befunde.filter((x) => x.kette_id.endsWith(":k1")).length).toBe(2);
    expect(fp.befunde.find((x) => x.art === "verspaetet").traeger.ich).toBe(true);
    const lo = await H.als("lohn", K);
    expect(lo.befunde.some((x) => x.kette_id.endsWith(":k2"))).toBe(true);
    const fremd = ["qm", "statistiker", "material"].find((p) => !kat.includes(p) && !kat.includes("cockpit"));
    if (fremd) expect((await H.als(fremd, K)).befunde).toEqual([]);
    expect((await H.als("master", K)).alles).toBe(true);
  });
  it("aucun courriel, aucun nom, aucun montant", async () => {
    const H = helfer(W);
    const t = J(await H.als("chefin", K));
    expect(t).not.toMatch(/@|m2droits|€|betrag|brutto|netto/i);
  });
  it("inverse : la porte fermée", async () => {
    const H = helfer(W);
    await W.exec(INV);
    expect(await H.als("chefin", K)).toBe("42501");
  });
});
