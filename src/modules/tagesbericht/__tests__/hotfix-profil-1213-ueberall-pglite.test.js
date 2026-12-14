// ============================================================
//  Z1 HOTFIX 2, suite (13.12.2026) — 20261213610000_zwilling_nur_hauptprofil_ueberall, sur l'arbre ENTIER (PGlite).
//  Le profil principal PARTOUT (clé fix:nur_hauptprofil_1213) : la matrice du Regler (zwilling_regler_lesen), les comptes
//  d'un profil (zwilling_profil_konten), l'Ablauf-Kontrolle (ce que je vois, le profil de la personne qui porte l'étape).
//   ① le fichier : additif ; les gardes de droit ne sont pas re-posées ; inverse sans effacement
//   ② clé AUS : matrice, Kontrolle, katalog_lesen, comptes de chaque profil À L'OCTET comme avant la migration
//   ③ clé AN : un compte n'est compté qu'à son profil principal, comme titulaire choisi, ou comme Träger de repli d'un
//      profil sans titulaire principal (secondaire hors direction) — jamais par la somme de ses 15 profils
//   ④ Kontrolle : un compte Verwaltung (lohn, material… en secondaire) ne voit plus les Abläufe Lohn / Material ; le
//      Träger personne est nommé par son profil principal ; la Leitung voit tout (droit inchangé)
//   ⑤ inverse : les corps d'hier
//  Comptes = la répartition de prod (comme hotfix-profil-1213-pglite). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, DROLES } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213610000_zwilling_nur_hauptprofil_ueberall.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const FIX = "fix:nur_hauptprofil_1213";
const ALLE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn",
  "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const PROD = {
  master1: { drole: "master", droles: ALLE }, master2: { drole: "master", droles: ["master", "chefin", "statistiker"] },
  chefin1: { drole: "chefin", droles: ["chefin", "master", "statistiker", "projektmanager", "kraftstoff", "fuhrpark", "lohn"] },
  chefin2: { drole: "chefin", droles: ["chefin", "unterkunft"] }, chefin3: { drole: "chefin", droles: ["chefin", "verwaltung"] },
  einsatz1: { drole: "einsatzleiter", droles: ["einsatzleiter", "teamleiter", "fahrgemeinschaft"] }, einsatz2: { drole: "einsatzleiter", droles: ["einsatzleiter", "lnb"] },
  lnb1: { drole: "lnb", droles: ["lnb", "qm"] }, lnb2: { drole: "lnb", droles: ["lnb", "einsatzleiter", "teamleiter"] }, lnb3: { drole: "lnb", droles: ["lnb", "material"] },
  lohn1: { drole: "lohn", droles: ["lohn", "verwaltung"] },
  material1: { drole: "material", droles: ["material", "fuhrpark"] }, material2: { drole: "material", droles: ["material", "kraftstoff", "fuhrpark", "lnb"] },
  pm1: { drole: "projektmanager", droles: ["projektmanager", "statistiker"] },
  qm1: { drole: "qm", droles: ["qm", "lnb"] }, qm2: { drole: "qm", droles: ["qm", "projektmanager", "material"] },
  team1: { drole: "teamleiter", droles: ["teamleiter", "einsatzleiter"] },
  verw1: { drole: "verwaltung", droles: ["verwaltung", "fahrgemeinschaft", "lohn", "material", "qm", "lnb", "kraftstoff"] },
  verw2: { drole: "verwaltung", droles: ["verwaltung", "lohn"] }, verw3: { drole: "verwaltung", droles: ["verwaltung", "projektmanager"] },
};
const NAMEN = Object.keys(PROD);
NAMEN.forEach((n, i) => { PROD[n].sub = `00000000-0000-4000-8000-0000333300${String(i + 1).padStart(2, "0")}`; });
const sub = (k) => (PROD[k] ? PROD[k].sub : KONTEN[k].sub);
const ABL = [
  { modell: "fahrzeug_schaden", name: "Panne, Schaden oder Unfall mit einem Fahrzeug", schritte: [{ nr: 1, titel: "Schaden aufnehmen" }], besitzer: "material1@hf2u.test" },
  { modell: "monatsabschluss_lohn", name: "Monatsabschluss Stunden und Lohn", schritte: [{ nr: 1, titel: "Einsatztabelle abschließen" }] },
  { modell: "abwesenheit_ersatz", name: "Krankmeldung oder Absage", schritte: [{ nr: 1, titel: "Krankmeldung erfassen" }] },
];

let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p) => {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub(k), role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const matrix = async (k = "chefin1") => Object.fromEntries((await als(k, "select public.zwilling_regler_lesen() -> 'matrix' r")).map((m) => [m.profil, m.konten]));
const befunde = async (k) => (await als(k, "select public.zwilling_ablauf_kontrolle() r")).befunde;

async function aufnahme() {
  const out = { matrix: await als("chefin1", "select public.zwilling_regler_lesen() -> 'matrix' r") };
  for (const k of NAMEN) out[`kontrolle:${k}`] = await als(k, "select public.zwilling_ablauf_kontrolle() r");
  out.katalog = await als("chefin1", "select jsonb_build_object('v', public.zwilling_katalog_lesen() -> 'vertretungen', 'ich', public.zwilling_katalog_lesen() -> 'ich') r");
  for (const p of ALLE) out[`konten:${p}`] = (await q("select public.zwilling_profil_konten($1) r", [p]))[0].r;
  return out;
}

let VORHER;
beforeAll(async () => {
  W = await weltAufbauen({ ohne: [MIGRATION] });
  await q("update public.profiles set aktiv = false where id = any ($1::uuid[])", [DROLES.map((d) => KONTEN[d].sub)]);
  for (const n of NAMEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [PROD[n].sub, `${n}@hf2u.test`]);
    await q("insert into public.profiles (id, email, role, drole, droles, name, aktiv) values ($1, $2, 'disposition', $3, $4, $5, true)",
      [PROD[n].sub, `${n}@hf2u.test`, PROD[n].drole, PROD[n].droles, `Konto ${n}`]);
  }
  const ketten = ABL.map((a) => ({ id: `funktion_folge:${a.modell}:u1`, kette: "funktion_folge", kontext: { folge: { modell: { id: a.modell, name: a.name }, schritte: a.schritte } } }));
  const todos = { todos: ABL.flatMap((a) => a.schritte.map((s) => ({ id: `kette:funktion_folge:${a.modell}:u1:folge_${s.nr}`, status: "offen", deadline: "2020-01-02T10:00",
    ...(a.besitzer ? { besitzerId: a.besitzer } : {}) }))) };
  await q("insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value", [J(ketten)]);
  await q("insert into public.app_state (key, value) values ('state:koordination', $1) on conflict (key) do update set value = excluded.value", [J(todos)]);
  await schalter({ "zwilling:katalog_verteilung_1213": "an", "zwilling:regler_1213": "an", "zwilling:ablauf_kontrolle_1213": "an" });
  VORHER = await aufnahme();
  await W.exec(MIG);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif ; seules zwilling_profil_konten et zwilling_ablauf_kontrolle sont re-posées ; aucune garde ; inverse sans effacement", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b|\b(drop|truncate|alter table)\b/i);
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1]).sort())
      .toEqual(["zwilling_ablauf_kontrolle", "zwilling_hp_hauptprofil", "zwilling_profil_konten"]);
    expect(code).not.toMatch(/function public\.zwilling_regler_lesen\(/);   // la matrice suit sans réécrire la fonction (corps 090000 ou N1 600300)
    const inv = INV.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(inv).not.toMatch(/\bdelete\s+from\b|\b(drop|truncate)\b/i);
  });
});

describe("② clé AUS : à l'octet", () => {
  it("absente puis « aus » : matrice, Kontrolle des 20 comptes, katalog_lesen, comptes de chaque profil identiques", async () => {
    await ohne(FIX);
    expect(await aufnahme()).toEqual(VORHER);
    await schalter({ [FIX]: "aus" });
    expect(await aufnahme()).toEqual(VORHER);
    await ohne(FIX);
  }, 300000);
  it("hier, la matrice comptait la somme des secondaires (master : 3 comptes, Fuhrpark : 4 dont master et chefin)", () => {
    const m = Object.fromEntries(VORHER.matrix.map((x) => [x.profil, x.konten]));
    expect(m.master).toBe(3);
    expect(m.fuhrpark).toBe(4);
    expect(m.statistiker).toBe(4);
    // la scène de captures (browser/hotfix-profil-1213.jsx, ?s=regler) reprend exactement ces chiffres
    expect(m).toEqual({ master: 3, chefin: 5, teamleiter: 4, einsatzleiter: 5, statistiker: 4, kraftstoff: 4, fuhrpark: 4, verwaltung: 6, lohn: 5,
      material: 6, lnb: 8, projektmanager: 5, unterkunft: 2, fahrgemeinschaft: 3, qm: 5 });
  });
});

describe("③ clé AN : la matrice du Regler ne compte que le profil principal (ou le Träger résolu)", () => {
  beforeAll(async () => { await schalter({ [FIX]: "an" }); });
  it("chaque profil : ses titulaires principaux ; sans principal : le Träger de repli hors direction ; sinon 0", async () => {
    expect(await matrix()).toEqual({ master: 2, chefin: 3, teamleiter: 1, einsatzleiter: 2, statistiker: 1, kraftstoff: 2, fuhrpark: 2,
      verwaltung: 3, lohn: 1, material: 2, lnb: 3, projektmanager: 1, unterkunft: 0, fahrgemeinschaft: 2, qm: 2 });
    expect((await q("select public.zwilling_profil_konten('master') r"))[0].r.sort()).toEqual([sub("master1"), sub("master2")].sort());
  });
  it("le compte master à 15 profils n'est compté qu'une fois, à Administrator", async () => {
    let n = 0;
    for (const p of ALLE) if ((await q("select public.zwilling_profil_konten($1) r", [p]))[0].r.includes(sub("master1"))) n += 1;
    expect(n).toBe(1);
  });
  it("un titulaire choisi par la propriétaire est compté (Statistiker → un compte de direction)", async () => {
    await als("chefin1", "select public.zwilling_profil_traeger_setzen('statistiker', array[$1]::uuid[]) r", [sub("master2")]);
    expect((await matrix()).statistiker).toBe(1);
    expect((await q("select public.zwilling_profil_konten('statistiker') r"))[0].r).toEqual([sub("master2")]);
    await als("chefin1", "select public.zwilling_profil_traeger_setzen('statistiker', array[]::uuid[]) r");
  });
  it("katalog_lesen : le compteur de comptes de la Vertretung suit ; « ich » reste le droit d'hier", async () => {
    const k = await als("chefin1", "select public.zwilling_katalog_lesen() r");
    expect(Object.fromEntries(k.vertretungen.map((v) => [v.profil, v.konten])).fuhrpark).toBe(2);
    expect(k.ich).toEqual(VORHER.katalog.ich);
  });
});

describe("④ Ablauf-Kontrolle", () => {
  beforeAll(async () => { await schalter({ [FIX]: "an" }); });
  const titel = (b) => (Array.isArray(b) ? [...new Set(b.map((x) => x.name))].sort() : b);
  it("un compte Verwaltung (lohn, material… en secondaire) ne voit plus les Abläufe Lohn / Material", async () => {
    const vor = titel(VORHER["kontrolle:verw1"].befunde);
    expect(vor).toEqual(["Krankmeldung oder Absage", "Monatsabschluss Stunden und Lohn", "Panne, Schaden oder Unfall mit einem Fahrzeug"]);
    expect(titel(await befunde("verw1"))).toEqual(["Krankmeldung oder Absage"]);
    expect(titel(await befunde("lohn1"))).toEqual(["Krankmeldung oder Absage", "Monatsabschluss Stunden und Lohn"]);
  });
  it("le Träger personne est nommé par son profil principal (hier : le premier de ses profils, Fuhrpark)", async () => {
    const vor = VORHER["kontrolle:material1"].befunde.find((b) => b.name.startsWith("Panne"));
    expect(vor.traeger).toMatchObject({ art: "person", profil: "fuhrpark" });
    const nach = (await befunde("material1")).find((b) => b.name.startsWith("Panne"));
    expect(nach.traeger).toMatchObject({ art: "person", profil: "material", ich: true });
  });
  it("la Leitung voit tout (droit inchangé) ; un compte hors bureau reste refusé", async () => {
    expect(titel(await befunde("master1"))).toEqual(titel(VORHER["kontrolle:master1"].befunde));
    expect(await als("ma", "select public.zwilling_ablauf_kontrolle() r")).toBe("42501");
  });
});

describe("⑤ inverse", () => {
  it("les corps d'hier : même clé AN, la matrice recompte la somme", async () => {
    await W.exec(INV);
    await schalter({ [FIX]: "an" });
    expect((await matrix()).fuhrpark).toBe(4);
    expect(titel2(await befunde("verw1"))).toContain("Monatsabschluss Stunden und Lohn");
  });
});
const titel2 = (b) => [...new Set(b.map((x) => x.name))];
