// ============================================================
//  Z1 HOTFIX 2 (13.12.2026) — 20261213121300_zwilling_nur_hauptprofil, sur l'arbre ENTIER des migrations (PGlite).
//  Plainte de la propriétaire (capture prod « Was bei dir liegt ») : son compte (principal Administrator, 15 profils en
//  secondaire) reçoit « aus dem Katalog » 6 étapes qui ne sont pas à elle :
//    Panne, Schaden oder Unfall mit einem Fahrzeug (0a1d476592 → fuhrpark, material)
//    Fahrzeug nehmen ×2 (c515064200 → fuhrpark) · Monatsabschluss Stunden und Lohn (e107707936 → lohn)
//    Krankmeldung oder Absage (4011837408 → verwaltung, lohn) · Projekt-Controlling (4e19221872 → statistiker, projektmanager)
//  Comptes du banc = la répartition de prod des profils principaux (comptes actifs du bureau) :
//    chefin 3, einsatzleiter 2, lnb 3, lohn 1, master 2, material 2, projektmanager 1, qm 2, teamleiter 1, verwaltung 3 ;
//    aucun compte n'a fuhrpark, kraftstoff, unterkunft, fahrgemeinschaft ou statistiker en principal (secondaire seulement).
//   ① le fichier : additif, RLS sur les deux tables neuves, inverse sans effacement
//   ② clé AUS : chaque fonction re-posée rend À L'OCTET ce qu'elle rendait avant la migration (même base, mêmes données)
//   ③ clé AN : le compte master à 15 profils ne reçoit plus aucune des 6 étapes ; material+fuhrpark reçoit Fuhrpark ;
//      lohn reçoit Monatsabschluss ; chaque compte ne reçoit que l'étape de SON profil ; la direction ne reçoit pas par
//      ses secondaires ; « ohne Hauptträger » visible
//   ④ Träger choisis par la propriétaire : passent avant tout, même un compte de direction (Statistiker) ; droits ; journal
//   ⑤ Vertretung : le Träger résolu absent → la Vertretung reçoit, « pour qui » dit
//   ⑥ inverse : les corps d'hier, les portes neuves fermées, les tables intactes
//  DONNÉES INVENTÉES ; aucune personne réelle, aucune donnée de paie lue.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, DROLES } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213121300_zwilling_nur_hauptprofil.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const KAT = "zwilling:katalog_verteilung_1213";
const FIX = "fix:nur_hauptprofil_1213";

// les comptes de bureau de prod (répartition des principaux), avec leurs secondaires (2 à 15)
const u = (i) => `00000000-0000-4000-8000-0000222200${String(i).padStart(2, "0")}`;
const ALLE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn",
  "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const PROD = {
  master1: { drole: "master", droles: ALLE },                                     // la propriétaire : 15 profils
  master2: { drole: "master", droles: ["master", "chefin", "statistiker"] },
  chefin1: { drole: "chefin", droles: ["chefin", "master", "statistiker", "projektmanager", "kraftstoff", "fuhrpark", "lohn"] },
  chefin2: { drole: "chefin", droles: ["chefin", "unterkunft"] },
  chefin3: { drole: "chefin", droles: ["chefin", "verwaltung"] },
  einsatz1: { drole: "einsatzleiter", droles: ["einsatzleiter", "teamleiter", "fahrgemeinschaft"] },
  einsatz2: { drole: "einsatzleiter", droles: ["einsatzleiter", "lnb"] },
  lnb1: { drole: "lnb", droles: ["lnb", "qm"] },
  lnb2: { drole: "lnb", droles: ["lnb", "einsatzleiter", "teamleiter"] },
  lnb3: { drole: "lnb", droles: ["lnb", "material"] },
  lohn1: { drole: "lohn", droles: ["lohn", "verwaltung"] },
  material1: { drole: "material", droles: ["material", "fuhrpark"] },
  material2: { drole: "material", droles: ["material", "kraftstoff", "fuhrpark", "lnb"] },
  pm1: { drole: "projektmanager", droles: ["projektmanager", "statistiker"] },
  qm1: { drole: "qm", droles: ["qm", "lnb"] },
  qm2: { drole: "qm", droles: ["qm", "projektmanager", "material"] },
  team1: { drole: "teamleiter", droles: ["teamleiter", "einsatzleiter"] },
  verw1: { drole: "verwaltung", droles: ["verwaltung", "fahrgemeinschaft", "lohn", "material", "qm", "lnb", "kraftstoff"] },
  verw2: { drole: "verwaltung", droles: ["verwaltung", "lohn"] },
  verw3: { drole: "verwaltung", droles: ["verwaltung", "projektmanager"] },
};
const NAMEN = Object.keys(PROD);
NAMEN.forEach((n, i) => { PROD[n].sub = u(i + 1); });
const sub = (k) => (PROD[k] ? PROD[k].sub : KONTEN[k].sub);

// les 5 Abläufe de la capture (6 étapes ouvertes), avec les Funktionen des étapes de Krankmeldung connues
const ABL = [
  { modell: "fahrzeug_schaden", name: "Panne, Schaden oder Unfall mit einem Fahrzeug", schritte: [{ nr: 1, titel: "Schaden aufnehmen" }] },
  { modell: "fahrzeug_nehmen", name: "Fahrzeug nehmen", schritte: [{ nr: 1, titel: "Fahrzeug übergeben" }, { nr: 2, titel: "Übergabe prüfen" }] },
  { modell: "monatsabschluss_lohn", name: "Monatsabschluss Stunden und Lohn", schritte: [{ nr: 1, titel: "Einsatztabelle abschließen" }] },
  { modell: "abwesenheit_ersatz", name: "Krankmeldung oder Absage", schritte: [{ nr: 1, titel: "Krankmeldung erfassen", funktion_id: "hf2_verwaltung" }, { nr: 2, titel: "Lohnfolgen prüfen", funktion_id: "hf2_lohn" }] },
  { modell: "projekt_controlling", name: "Projekt-Controlling", schritte: [{ nr: 1, titel: "Soll/Ist prüfen" }] },
];
const SECHS = ["Schaden aufnehmen", "Fahrzeug übergeben", "Übergabe prüfen", "Einsatztabelle abschließen", "Krankmeldung erfassen", "Soll/Ist prüfen"];
const ALLE_SCHRITTE = [...SECHS, "Lohnfolgen prüfen"];   // + la 2e étape (Lohn) de Krankmeldung, ajoutée pour prouver la règle par étape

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
const titel = (r) => (r && Array.isArray(r.schritte) ? r.schritte.map((s) => s.titel).sort() : r);

// tout ce que les fonctions re-posées rendent, pour chaque compte (l'horloge et la cloche « neu » retirées)
async function aufnahme() {
  const out = {};
  const ids = ["0a1d476592", "c515064200", "e107707936", "4011837408", "4e19221872",
    (await q("select id from public.zwilling_katalog where profile = '{unterkunft}' order by id limit 1"))[0].id];
  for (const k of NAMEN) {
    out[`${k}:meine`] = await als(k, "select public.zwilling_meine_ablaeufe() r");
    out[`${k}:stand`] = await als(k, "select public.zwilling_katalog_stand() - 'gelesen_am' r");
    const f = await als(k, "select public.zwilling_fakten_lesen() - 'gelesen_am' r");
    if (f && typeof f === "object") f.fakten = f.fakten.map((x) => { const y = { ...x }; delete y.neu; return y; });
    out[`${k}:fakten`] = f;
    for (const a of ABL) for (const s of a.schritte) out[`${k}:darf:${a.modell}:${s.nr}`] = await als(k, "select public.zwilling_darf_schliessen($1, $2) r", [`funktion_folge:${a.modell}:hf2`, s.nr]);
  }
  for (const id of ids) out[`verteilung:${id}`] = await als("chefin1", "select public.zwilling_verteilung($1) r", [id]);
  for (const p of ALLE) {
    out[`abw:${p}`] = (await q("select public.zwilling_profil_abwesend($1, (now() at time zone 'Europe/Berlin')::date) r", [p]))[0].r;
    out[`da:${p}`] = (await q("select public.zwilling_e6_profil_da($1, (now() at time zone 'Europe/Berlin')::date) r", [p]))[0].r;
  }
  for (const k of NAMEN) out[`vertr:${k}`] = (await q("select public.zwilling_vertreten_von($1, (now() at time zone 'Europe/Berlin')::date) r", [sub(k)]))[0].r;
  return out;
}

let VORHER;
beforeAll(async () => {
  // la suite 610000 (profil principal partout) dépend de 121300 : ce banc juge la couche 121300 seule ; la suite a son banc
  // (hotfix-profil-1213-ueberall-pglite.test.js, arbre entier)
  // N1 (13.12, ordre Z1 « plus aucun rouge ») : + la suite posée depuis qui dépend aussi de 121300 et refuse sans elle (42883) —
  // la Messung de Z1 (630000…630950 : zwilling_verteil_profile) et 696300 (suite de 670100) ; même raison que 610000 / 670000 / 670100 ; AUTO-GELD 14.12 : + le Geld-Autopilot 160000 (geld_autopilot_empfaenger lit zwilling_hp_konten, rouge C de la POSE 3) et ses suites 160100 / 160200
  // Z1 (25.12.2026) : + 141000 und 672000, und was zwilling_netz_spiegeln neu setzt : alle bauen auf 121300 (sonst 42883 vor der Migration)
  W = await weltAufbauen({ ohne: [MIGRATION, "20261224016500_ablauf_faecher_1225.sql", "20261222130100_vier_daten_basis_1220.sql", "20261216400200_jumeau_meine_ablaeufe.sql", "20261217200200_fix_traeger_profil.sql", "20261219540000_zwilling_fakt_fuer_mich.sql", "20261216100000_zwilling_echo_still.sql", "20261224005800_fehlalarme_ablaeufe_1224.sql", "20261224004300_ablauf_schritt_an_traeger_1224.sql", "20261224004400_ablauf_schritt_teile_1224.sql", "20261224004900_netz_spiegeln_ein_gang_1224.sql", "20261224008300_schritt_traeger_im_fakt_1224.sql", "20261223672000_zwilling_medizin_filter_1223.sql", "20261223141000_zwilling_niemand_ohne_person_1223.sql", "20261213610000_zwilling_nur_hauptprofil_ueberall.sql", "20261213670000_zwilling_nur_hauptprofil_glocke.sql", "20261213670100_zwilling_nur_hauptprofil_kanaele.sql",
    ...fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => f.startsWith("20261213630") || f.startsWith("20261213696300_") || /^2026121416(00|01|02)00_geld_/.test(f))] });
  // les comptes de banc à un seul profil sortent du bureau actif ; les comptes de prod entrent
  await q("update public.profiles set aktiv = false where id = any ($1::uuid[])", [DROLES.map((d) => KONTEN[d].sub)]);
  for (const n of NAMEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [PROD[n].sub, `${n}@hf2.test`]);
    await q("insert into public.profiles (id, email, role, drole, droles, name, aktiv) values ($1, $2, 'disposition', $3, $4, $5, true)",
      [PROD[n].sub, `${n}@hf2.test`, PROD[n].drole, PROD[n].droles, `Konto ${n}`]);
  }
  // les Funktionen des étapes de Krankmeldung et leur Abteilung (le profil de l'étape)
  await q("insert into public.tagesbericht_funktionen (id, name) values ('hf2_verwaltung', 'Verwaltung Krankmeldung'), ('hf2_lohn', 'Lohn Folgen') on conflict do nothing");
  await q("insert into public.tagesbericht_funktion_abteilungen (funktion_id, rolle) values ('hf2_verwaltung', 'verwaltung'), ('hf2_lohn', 'lohn') on conflict do nothing");
  const ketten = ABL.map((a) => ({ id: `funktion_folge:${a.modell}:hf2`, kette: "funktion_folge", kontext: { folge: { modell: { id: a.modell, name: a.name }, schritte: a.schritte } } }));
  const todos = { todos: ABL.flatMap((a) => a.schritte.map((s) => ({ id: `kette:funktion_folge:${a.modell}:hf2:folge_${s.nr}`, status: "offen", deadline: "2026-12-10T10:00" }))) };
  await q("insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value", [J(ketten)]);
  await q("insert into public.app_state (key, value) values ('state:koordination', $1) on conflict (key) do update set value = excluded.value", [J(todos)]);
  await schalter({ [KAT]: "an", "zwilling:ein_zustand_1213": "an", "zwilling:schliessen_katalog_1213": "an" });
  VORHER = await aufnahme();          // AVANT la migration
  await W.exec(MIG);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif : ni DELETE, ni DROP, ni ALTER d'une table existante ; RLS sur les deux tables neuves ; inverse sans effacement", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\b(drop|truncate)\b/i);
    expect([...code.matchAll(/alter table ([\w.]+)/gi)].map((m) => m[1]).sort()).toEqual(["public.zwilling_profil_traeger", "public.zwilling_profil_traeger_verlauf"]);
    for (const t of ["zwilling_profil_traeger", "zwilling_profil_traeger_verlauf"]) expect(code).toContain(`alter table public.${t} enable row level security`);
    // les gardes de droit gardent leur corps : aucune n'est re-posée
    for (const g of ["zwilling_buero_garde", "zwilling_darf_regeln", "zwilling_konto_profile", "zwilling_profil_konten", "zwilling_zustand_garde"]) {
      expect(code).not.toContain(`function public.${g}(`);
    }
    const inv = INV.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(inv).not.toMatch(/\bdelete\s+from\b|\b(drop|truncate)\b/i);
  });
});

describe("② clé AUS : à l'octet comme avant la migration", () => {
  it("clé absente : chaque sortie identique", async () => {
    await ohne(FIX);
    expect(await aufnahme()).toEqual(VORHER);
  }, 300000);
  it("clé ≠ « an » : identique aussi ; les portes neuves répondent 55000", async () => {
    await schalter({ [FIX]: "aus" });
    expect(await aufnahme()).toEqual(VORHER);
    expect(await als("chefin1", "select public.zwilling_traeger_lesen() r")).toBe("55000");
    await ohne(FIX);
  }, 300000);
  it("le défaut d'hier est bien la plainte : le compte master à 15 profils reçoit les 6 étapes", () => {
    expect(titel(VORHER["master1:meine"])).toEqual([...ALLE_SCHRITTE].sort());
    for (const t of SECHS) expect(titel(VORHER["master1:meine"])).toContain(t);
  });
});

describe("③ clé AN : seul le profil principal compte", () => {
  beforeAll(async () => { await schalter({ [FIX]: "an" }); });
  it("le compte master à 15 profils ne reçoit plus aucune des 6 étapes", async () => {
    const r = await als("master1", "select public.zwilling_meine_ablaeufe() r");
    expect(r.gelesen).toBe(true);
    expect(r.schritte).toEqual([]);
    expect(await als("master2", "select public.zwilling_meine_ablaeufe() r")).toMatchObject({ schritte: [] });
  });
  it("la direction ne reçoit pas par ses secondaires (chefin avec fuhrpark, lohn, statistiker…)", async () => {
    for (const k of ["chefin1", "chefin2", "chefin3"]) expect((await als(k, "select public.zwilling_meine_ablaeufe() r")).schritte, k).toEqual([]);
  });
  it("material + fuhrpark en secondaire reçoit les étapes Fuhrpark (la première étape au profil inconnu de Fahrzeug nehmen)", async () => {
    const r = await als("material1", "select public.zwilling_meine_ablaeufe() r");
    expect(titel(r)).toEqual(["Fahrzeug übergeben", "Schaden aufnehmen"]);
    const nehmen = r.schritte.find((s) => s.titel === "Fahrzeug übergeben");
    expect(nehmen).toMatchObject({ profil: "fuhrpark", traeger_quelle: "neben", vertretung: false, nr: 1, anzahl: 2 });
    // Panne : la ligne nomme fuhrpark ET material ; material1 l'a en principal
    expect(r.schritte.find((s) => s.titel === "Schaden aufnehmen").profil).toMatch(/^(fuhrpark|material)$/);
    expect(titel(await als("material2", "select public.zwilling_meine_ablaeufe() r"))).toEqual(["Fahrzeug übergeben", "Schaden aufnehmen"]);
  });
  it("lohn reçoit Monatsabschluss et l'étape Lohn de Krankmeldung, pas l'étape Verwaltung", async () => {
    const r = await als("lohn1", "select public.zwilling_meine_ablaeufe() r");
    expect(titel(r)).toEqual(["Einsatztabelle abschließen", "Lohnfolgen prüfen"]);
    expect(r.schritte.every((s) => s.profil === "lohn" && s.traeger_quelle === "haupt")).toBe(true);
  });
  it("verwaltung (lohn en secondaire) reçoit seulement l'étape Verwaltung de Krankmeldung", async () => {
    for (const k of ["verw1", "verw2", "verw3"]) {
      const r = await als(k, "select public.zwilling_meine_ablaeufe() r");
      expect(titel(r), k).toEqual(["Krankmeldung erfassen"]);
      expect(r.schritte[0]).toMatchObject({ profil: "verwaltung", nr: 1, anzahl: 2 });
    }
  });
  it("Projekt-Controlling va au projektmanager, et à statistiker (secondaire hors direction : pm1 seulement)", async () => {
    expect(titel(await als("pm1", "select public.zwilling_meine_ablaeufe() r"))).toEqual(["Soll/Ist prüfen"]);
    for (const k of ["qm2", "verw3"]) expect(titel(await als(k, "select public.zwilling_meine_ablaeufe() r")), k).not.toContain("Soll/Ist prüfen");
  });
  it("aucun autre compte ne reçoit d'étape qui n'est pas à son profil principal", async () => {
    for (const k of ["einsatz1", "einsatz2", "lnb1", "lnb2", "lnb3", "qm1", "qm2", "team1"]) {
      expect((await als(k, "select public.zwilling_meine_ablaeufe() r")).schritte, k).toEqual([]);
    }
  });
  it("chaque étape a au moins un destinataire, et aucune n'est perdue", async () => {
    const recu = new Set();
    for (const k of NAMEN) for (const s of (await als(k, "select public.zwilling_meine_ablaeufe() r")).schritte) recu.add(s.titel);
    // « Übergabe prüfen » (2e étape de Fahrzeug nehmen, profil inconnu) attend que la 1re soit faite
    expect([...recu].sort()).toEqual(ALLE_SCHRITTE.filter((t) => t !== "Übergabe prüfen").sort());
  });
  it("Fahrzeug nehmen : la 1re étape faite, la 2e passe au Träger Fuhrpark", async () => {
    const roh = JSON.parse((await q("select value from public.app_state where key = 'state:koordination'"))[0].value);
    const neu = { todos: roh.todos.map((t) => (t.id.endsWith("fahrzeug_nehmen:hf2:folge_1") ? { ...t, status: "erledigt" } : t)) };
    await q("update public.app_state set value = $1 where key = 'state:koordination'", [J(neu)]);
    expect(titel(await als("material1", "select public.zwilling_meine_ablaeufe() r"))).toEqual(["Schaden aufnehmen", "Übergabe prüfen"]);
    expect((await als("master1", "select public.zwilling_meine_ablaeufe() r")).schritte).toEqual([]);
    await q("update public.app_state set value = $1 where key = 'state:koordination'", [J(roh)]);
  });
  it("zwilling_verteilung : les comptes résolus, la source, et « ohne Hauptträger » pour unterkunft", async () => {
    const f = await als("chefin1", "select public.zwilling_verteilung('c515064200') r");
    expect(f.empfang).toEqual([expect.objectContaining({ profil: "fuhrpark", konten: [sub("material1"), sub("material2")].sort(), quelle: "neben", ohne_haupttraeger: false })]);
    const l = await als("chefin1", "select public.zwilling_verteilung('e107707936') r");
    expect(l.empfang[0]).toMatchObject({ profil: "lohn", konten: [sub("lohn1")], quelle: "haupt" });
    const id = (await q("select id from public.zwilling_katalog where profile = '{unterkunft}' order by id limit 1"))[0].id;
    const uk = await als("chefin1", "select public.zwilling_verteilung($1) r", [id]);
    expect(uk.empfang[0]).toMatchObject({ profil: "unterkunft", konten: [], quelle: "ohne", ohne_haupttraeger: true });
  });
  it("la cloche (zwilling_fakten_lesen) et le droit de fermer suivent le profil principal", async () => {
    expect((await als("master1", "select public.zwilling_fakten_lesen() r")).ich).toEqual(["master"]);
    expect((await als("material1", "select public.zwilling_fakten_lesen() r")).ich).toEqual(["fuhrpark", "material"]);
    expect(await als("master1", "select public.zwilling_darf_schliessen('funktion_folge:fahrzeug_nehmen:hf2', 1) r")).toMatchObject({ darf: false });
    expect(await als("material1", "select public.zwilling_darf_schliessen('funktion_folge:fahrzeug_nehmen:hf2', 1) r")).toMatchObject({ darf: true, profil: "fuhrpark" });
    expect(await als("verw1", "select public.zwilling_darf_schliessen('funktion_folge:abwesenheit_ersatz:hf2', 2) r")).toMatchObject({ darf: false });
    expect(await als("verw1", "select public.zwilling_darf_schliessen('funktion_folge:abwesenheit_ersatz:hf2', 1) r")).toMatchObject({ darf: true, profil: "verwaltung" });
  });
  it("les gardes de droit ne bougent pas : la Leitung règle, un compte du bureau lit, Mitarbeiter refusé", async () => {
    expect((await als("master1", "select public.zwilling_katalog_lesen() r")).darf_regeln).toBe(true);
    expect((await als("lohn1", "select public.zwilling_katalog_lesen() r")).darf_regeln).toBe(false);
    expect(await als("ma", "select public.zwilling_meine_ablaeufe() r")).toBe("42501");
  });
});

describe("④ les Träger choisis par la propriétaire", () => {
  beforeAll(async () => { await schalter({ [FIX]: "an" }); });
  it("seules la Geschäftsführung et l'Administrator choisissent ; comptes du bureau actifs seulement", async () => {
    expect(await als("lohn1", "select public.zwilling_profil_traeger_setzen('statistiker', array[$1]::uuid[]) r", [sub("master2")])).toBe("42501");
    expect(await als("chefin1", "select public.zwilling_profil_traeger_setzen('gibtsnicht', array[$1]::uuid[]) r", [sub("master2")])).toBe("22023");
    expect(await als("chefin1", "select public.zwilling_profil_traeger_setzen('statistiker', array[$1]::uuid[]) r", [KONTEN.ma.sub])).toBe("22023");
    expect(await als("chefin1", "select public.zwilling_profil_traeger_setzen('statistiker', array[$1]::uuid[]) r", [KONTEN.fuhrpark.sub])).toBe("22023");   // inactif
  });
  it("Statistiker choisi = un compte de direction : il reçoit les tâches Statistiker (le choix passe avant la règle)", async () => {
    const r = await als("chefin1", "select public.zwilling_profil_traeger_setzen('statistiker', array[$1]::uuid[]) r", [sub("master2")]);
    expect(r).toMatchObject({ profil: "statistiker", konten: [sub("master2")], vorher: [], herkunft: "inhaberin" });
    const m = await als("master2", "select public.zwilling_meine_ablaeufe() r");
    expect(titel(m)).toEqual(["Soll/Ist prüfen"]);
    expect(m.schritte[0]).toMatchObject({ profil: "statistiker", traeger_quelle: "inhaberin" });
    expect((await als("master1", "select public.zwilling_meine_ablaeufe() r")).schritte).toEqual([]);   // l'autre master : rien
  });
  it("Fuhrpark → un compte, Kraftstoff → deux, Unterkunft → un, Fahrgemeinschaft → un", async () => {
    await als("master1", "select public.zwilling_profil_traeger_setzen('fuhrpark', array[$1]::uuid[]) r", [sub("material2")]);
    expect(titel(await als("material1", "select public.zwilling_meine_ablaeufe() r"))).toEqual(["Schaden aufnehmen"]);   // material seulement
    expect(titel(await als("material2", "select public.zwilling_meine_ablaeufe() r"))).toEqual(["Fahrzeug übergeben", "Schaden aufnehmen"]);
    await als("chefin1", "select public.zwilling_profil_traeger_setzen('kraftstoff', array[$1, $2]::uuid[]) r", [sub("material2"), sub("verw1")]);
    await als("chefin1", "select public.zwilling_profil_traeger_setzen('unterkunft', array[$1]::uuid[]) r", [sub("verw2")]);
    await als("chefin1", "select public.zwilling_profil_traeger_setzen('fahrgemeinschaft', array[$1]::uuid[]) r", [sub("einsatz1")]);
    const t = await als("lohn1", "select public.zwilling_traeger_lesen() r");   // tout le bureau lit
    const by = Object.fromEntries(t.profile.map((p) => [p.profil, p]));
    expect(by.kraftstoff).toMatchObject({ quelle: "inhaberin", konten: [sub("material2"), sub("verw1")].sort(), ohne_haupttraeger: false });
    expect(by.unterkunft).toMatchObject({ quelle: "inhaberin", konten: [sub("verw2")] });
    expect(by.lohn).toMatchObject({ quelle: "haupt", haupt: 1 });
    expect(by.statistiker.gewaehlt.map((g) => g.konto)).toEqual([sub("master2")]);
    expect(t.konten.length).toBe(NAMEN.length);
    expect(t.darf_regeln).toBe(false);
  });
  it("retirer un choix : la règle du profil principal reprend ; rien n'est effacé ; tout est au journal", async () => {
    expect(await als("master1", "select public.zwilling_profil_traeger_setzen('fuhrpark', array[]::uuid[]) r")).toMatchObject({ konten: [], vorher: [sub("material2")] });
    expect(titel(await als("material1", "select public.zwilling_meine_ablaeufe() r"))).toEqual(["Fahrzeug übergeben", "Schaden aufnehmen"]);
    expect((await q("select count(*)::int n from public.zwilling_profil_traeger where profil = 'fuhrpark' and entfernt_am is not null"))[0].n).toBe(1);
    const v = await q("select profil, von_profil from public.zwilling_profil_traeger_verlauf order by id");
    expect(v.map((x) => x.profil)).toEqual(["statistiker", "fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft", "fuhrpark"]);
    expect(v[1].von_profil).toBe("master");   // le profil PRINCIPAL de l'auteur (master1 a aussi chefin en secondaire)
    expect(v[0].von_profil).toBe("chefin");
    expect(await als("chefin1", "select count(*) r from public.zwilling_profil_traeger")).toBe("42501");   // aucune lecture directe
  });
});

describe("⑤ Vertretung : le Träger résolu absent", () => {
  beforeAll(async () => { await schalter({ [FIX]: "an" }); });
  it("les deux Träger Fuhrpark absents → la Vertretung (einsatzleiter) reçoit, « für Fuhrpark »", async () => {
    for (const k of ["material1", "material2"]) {
      await q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle)
        values (gen_random_uuid(), $1, (now() at time zone 'Europe/Berlin')::date - 1, null, 'leitung')`, [sub(k)]);
    }
    await als("chefin1", "select public.zwilling_vertretung_setzen('fuhrpark', 'einsatzleiter') r");
    const r = await als("einsatz1", "select public.zwilling_meine_ablaeufe() r");
    expect(titel(r)).toEqual(["Fahrzeug übergeben", "Schaden aufnehmen"]);
    expect(r.schritte.find((s) => s.titel === "Fahrzeug übergeben")).toMatchObject({ profil: "fuhrpark", vertretung: true, durch: "einsatzleiter" });
    // hier (clé AUS) : le compte master à 15 profils « portait » fuhrpark, le profil n'était jamais absent
    await ohne(FIX);
    expect((await als("einsatz1", "select public.zwilling_meine_ablaeufe() r")).vertreten).toEqual([]);
    await schalter({ [FIX]: "an" });
  });
});

describe("⑥ inverse", () => {
  it("remet les corps d'hier, ferme les portes neuves, garde les tables et leurs lignes", async () => {
    await W.exec(INV);
    await schalter({ [FIX]: "an" });   // même clé allumée : plus rien ne la lit
    expect(titel(await als("master1", "select public.zwilling_meine_ablaeufe() r"))).toContain("Einsatztabelle abschließen");
    expect(await als("chefin1", "select public.zwilling_traeger_lesen() r")).toBe("42501");
    expect(await als("chefin1", "select public.zwilling_profil_traeger_setzen('lohn', array[]::uuid[]) r")).toBe("42501");
    expect((await q("select count(*)::int n from public.zwilling_profil_traeger"))[0].n).toBeGreaterThan(0);
    expect((await q("select count(*)::int n from public.zwilling_profil_traeger_verlauf"))[0].n).toBe(6);
  });
});
