// ============================================================
//  ZÉRO PREUVE · EIN `stunden_ohne_plan_write` — LA MATRICE PAR RÔLE.
//  (Demande A.chef-train, 428600 au train 34.)
//
//  Pour chaque rôle concerné, les gestes CLIENT qui écrivent state:ist, wa,
//  conf, conf2, durchfuehrung, anwesen (fichier:ligne calculés à partir d'une
//  ancre du source, qui doit exister), puis chaque geste joué au serveur
//  (PGlite, toutes les migrations, droits de production) dans 4 mondes :
//      AUS sans 428600 · EIN sans 428600 · AUS avec 428600 · EIN avec 428600
//  « sans 428600 » = la ROLLBACK de son en-tête, jouée telle qu'écrite.
//  Résultats : ok (passe) · 42501 (refus ; « 0 ligne » de la RLS compte comme
//  42501, c'est ce que le client lève) · sans_effet (la part du Mitarbeiter
//  ignore ce qui n'est pas à lui). Un geste que l'écran du rôle n'atteint pas
//  est marqué « non atteignable » ; il est quand même SONDÉ au serveur (REST
//  direct) pour montrer ce qu'un appel forgé recevrait.
//  Un tableau console par rôle.  NOMS ET DONNÉES INVENTÉS.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { DISPO_ALLOW, darfSchreiben } from "../../lib/roles.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { maWeltEinstieg } from "../../lib/profil-laden.js";

// 14.11.2026 (M2.a2-droits, P1 P07) : A.mig RENUMÉROTE la migration (428600 → 433300, numéros de A.mig) ; on la trouve
// par son NOM, exactement UNE, quel que soit son numéro (le marqueur « 428600 » des greffes reste, dit A.mig).
const MIGRATION = (() => { const l = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => /^\d{14}_lot_l_stunden_eigene_fiche_wie_mitarbeiter\.sql$/.test(f));
  if (l.length !== 1) throw new Error(`P07 : migration lot_l_stunden_eigene_fiche_wie_mitarbeiter attendue UNE fois, trouvée ${l.length}`); return l[0]; })();
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const PROD = JSON.parse(lies("supabase/baseline/rollenrechte-produktion.json"));
const uid = (i) => `00000000-0000-4000-8000-0000111197${String(i).padStart(2, "0")}`;

// ---------- les acteurs (inventés) ----------
const T = "KW47";
const AKTEURE = {
  "material (fiche)": { sub: uid(1), role: "disposition", drole: "material", name: "Mara Fiktiv", fiche: "zm-mara", bi: 0 },
  "kraftstoff (fiche)": { sub: uid(2), role: "disposition", drole: "kraftstoff", name: "Kai Erfunden", fiche: "zm-kai", bi: 1 },
  "fuhrpark (fiche)": { sub: uid(3), role: "disposition", drole: "fuhrpark", name: "Fenja Ausgedacht", fiche: "zm-fenja", bi: 2 },
  "material (sans fiche)": { sub: uid(4), role: "disposition", drole: "material", name: "Nils Ohne" },
  "kraftstoff (sans fiche)": { sub: uid(5), role: "disposition", drole: "kraftstoff", name: "Kurt Ohne" },
  "fuhrpark (sans fiche)": { sub: uid(6), role: "disposition", drole: "fuhrpark", name: "Frida Ohne" },
  "Mitarbeiter": { sub: uid(7), role: "mitarbeiter", drole: "mitarbeiter", name: "Mia Echt", fiche: "zm-mia", bi: 4 },
  "ln_manager": { sub: uid(8), role: "disposition", drole: "lnb", name: "Lena Probe" },
  "einsatzleiter (plan.anlegen)": { sub: uid(9), role: "disposition", drole: "einsatzleiter", name: "Egon Planer" },
  "statistiker (sans droit plan)": { sub: uid(10), role: "disposition", drole: "statistiker", name: "Stefan Zahl" },
};
const OTTO = { name: "Otto Beispiel", fiche: "zm-otto" };
const nk = (n) => n.toLowerCase();
const MIT_FICHE = Object.values(AKTEURE).filter((a) => a.fiche);

// ---------- la semaine (à venir) ----------
const zelle = (name, id) => ["Monteur", name, "", "", id, ""];
const leer = () => ["", "", "", ""];
const ZUKUNFT = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate() + 8 - (new Date().getUTCDay() || 7))).toISOString();
const block = (i, leute) => ({ a: `Baustelle ${i}`, rn: "", t: ["", "B", "", "", "", "", ""], d: [], m: [],
  p: leute.map((k) => [leer(), zelle(k.name, k.fiche), leer(), leer(), leer(), leer(), leer()]) });
const WOCHE = { tag: T, monday: ZUKUNFT, blocks: [
  block(0, [AKTEURE["material (fiche)"], OTTO]), block(1, [AKTEURE["kraftstoff (fiche)"], OTTO]),
  block(2, [AKTEURE["fuhrpark (fiche)"], OTTO]), block(3, [OTTO]), block(4, [AKTEURE.Mitarbeiter, OTTO]),
] };
const STAMMDATEN = { firma: "Fiktiv", schreibrechte: {},
  mitarbeiter: [...MIT_FICHE, OTTO].map((k) => ({ id: k.fiche, name: k.name, email: `${k.fiche}@zm.test` })) };
const BESTAND = {
  "state:ist": { [`${T}_3_1_0`]: { von: "07:05", bis: "19:02", st: "ok", name: OTTO.name } },
  "state:conf": { [`${T}_${nk(OTTO.name)}`]: "2026-11-09" },
  "state:conf2": { [`${T}_${nk(OTTO.name)}`]: { schichten: { "b3:t1:p0": { st: "bestaetigt" } } },
    ...Object.fromEntries(MIT_FICHE.map((k) => [`${T}_${nk(k.name)}`, { schichten: { [`b${k.bi}:t1:p0`]: { st: "bestaetigt" } } }])) },
  "state:anwesen": { [`${T}_3_1_0`]: { st: "vorort", name: OTTO.name } },
  "state:wa": { [`${T}_${nk(OTTO.name)}`]: "2026-11-09T18:00:00Z" },
  "state:durchfuehrung": { [`${T}_3_1`]: { st: "ok" } },
};
// Ce que le geste ajoute : SA propre entrée (vue salarié) ; l'entrée d'Otto (bloc 3, étranger à tous).
const EIGEN = {
  "state:ist": (k, v) => ({ ...v, [`${T}_${k.bi}_1_0`]: { von: "07:00", bis: "15:30", st: "gemeldet", maId: k.fiche, name: k.name } }),
  "state:conf2": (k, v) => ({ ...v, [`${T}_${nk(k.name)}`]: { schichten: { [`b${k.bi}:t1:p0`]: { st: "ok" } } } }),
  "state:conf": (k, v) => ({ ...v, [`${T}_${nk(k.name)}`]: "2026-11-11" }),
  "state:anwesen": (k, v) => ({ ...v, [`${T}_${k.bi}_1_0`]: { st: "vorort", name: k.name } }),
};
const FUER_OTTO = {
  "state:ist": (k, v) => ({ ...v, [`${T}_3_1_0`]: { von: "07:00", bis: "23:59", st: "ok", name: OTTO.name } }),
  "state:conf2": (k, v) => ({ ...v, [`${T}_${nk(OTTO.name)}`]: { schichten: { "b3:t1:p0": { st: "offen" } } } }),
  "state:conf": (k, v) => ({ ...v, [`${T}_${nk(OTTO.name)}`]: "2026-11-11" }),
  "state:anwesen": (k, v) => ({ ...v, [`${T}_3_1_0`]: { st: "abwesend", name: OTTO.name } }),
  "state:wa": (k, v) => ({ ...v, [`${T}_${nk(OTTO.name)}`]: "2026-11-11T07:00:00Z" }),
  "state:durchfuehrung": (k, v) => ({ ...v, [`${T}_3_1`]: { st: "nicht_durchgefuehrt" } }),
};

// ---------- les gestes client (ancres du source → fichier:ligne) ----------
const ort = (datei, anker) => {
  const zeilen = lies(datei).split("\n");
  const i = zeilen.findIndex((z) => z.includes(anker));
  return i < 0 ? null : `${datei.replace(/^src\//, "")}:${i + 1}`;
};
// Vue salarié (MaPlan) — un vrai Mitarbeiter, ou un compte Disposition entré par SA fiche.
const MA_GESTEN = [
  { key: "state:ist", was: "Ist-Zeit melden", datei: "src/modules/ma/MaPlan.jsx", anker: "rueckmeldung(setIst(p=>({...(p||{}),[e.id]:{von,bis,st,ts" },   // 14.11.2026 ANCRE RÉÉCRITE ET DÉCLARÉE : sortie d'App.jsx vers MaPlan.jsx:183
  { key: "state:conf2", was: "Schicht bestätigen", datei: "src/modules/ma/MaPlan.jsx", anker: "try{await best.antworten(e2,status,grund);" },   // 14.11.2026 ANCRE RÉÉCRITE ET DÉCLARÉE : sortie d'App.jsx vers MaPlan.jsx
  { key: "state:conf", was: "Projektion v1 (onLegacy)", datei: "src/modules/ma/MaPlan.jsx", anker: "if(alleGruen&&!conf[k])setConf({...conf,[k]:new Date().toISOString()});" },   // 14.11.2026 ANCRE RÉÉCRITE ET DÉCLARÉE : sortie d'App.jsx vers MaPlan.jsx
  { key: "state:anwesen", was: "Anwesenheit", datei: "src/modules/ma/MaPlan.jsx", anker: "mutiereAnwesen(e.id,{st:s,ts:new Date().toISOString(),name})" },   // 14.11.2026 ANCRE RÉÉCRITE ET DÉCLARÉE : sortie d'App.jsx vers MaPlan.jsx
];
// Écrans de la Disposition (vue, domaine d'écriture qui les ouvre).
const DISPO_GESTEN = [
  { key: "state:wa", was: "WhatsApp « gesendet »", view: "wa", bereich: "bestaetigung", datei: "src/legacy/App.jsx", anker: "return setWaState({...waState,[curKey]:t," },   // M9 (01.12) : B6bis (264be35ca3, train53) pose l'instant dans t et écrit aussi « <tag>#<maId> » — même geste state:wa, App.jsx:13024 (hier : anker « setWaState({...waState,[curKey]:new Date().toISOString()}) »)
  { key: "state:conf", was: "WhatsApp Bestätigung v1", view: "wa", bereich: "bestaetigung", datei: "src/legacy/App.jsx", anker: "setConf(n);best.refresh();" },
  { key: "state:conf2", was: "WhatsApp Tag zurücknehmen", view: "wa", bereich: "bestaetigung", datei: "src/legacy/App.jsx", anker: "await bestaetigungRepository.antwort({tag:week.tag,name:" },   // 14.11.2026 ANCRE RÉÉCRITE ET DÉCLARÉE (ASM-40) : P18 (vague 3 d App.jsx) écrit `name:mae?(…):cur` — l ancre s arrête avant le nom ; unique sur e0744362ca ET sur le candidat 40
  { key: "state:ist", was: "Zeiterfassung Ist", view: "durchfuehrung", bereich: "zeitbefund", datei: "src/modules/zeitbefund/components/Zeiterfassung.jsx", anker: "await zeitbefundRepository.istSetzen({ sid: z.sid" },
  { key: "state:durchfuehrung", was: "Zeiterfassung Durchführung", view: "durchfuehrung", bereich: "zeitbefund", datei: "src/modules/zeitbefund/components/Zeiterfassung.jsx", anker: "await zeitbefundRepository.durchfuehrungSetzen({ sid: z.sid" },
  { key: "state:anwesen", was: "Zeiterfassung Präsenz", view: "durchfuehrung", bereich: "zeitbefund", datei: "src/modules/zeitbefund/components/Zeiterfassung.jsx", anker: "await zeitbefundRepository.qualifizieren({ sid: z.sid" },
  // LN-Management : la même Zeiterfassung, sicht « ln » (ist / durchfuehrung / anwesen).
  ...["state:ist", "state:durchfuehrung", "state:anwesen"].map((key) => ({ key, was: "LN · Zeiterfassung", view: "ln", bereich: "zeitbefund",
    datei: "src/modules/ln/components/LnManagementView.jsx", anker: '<Zeiterfassung week={week} sicht="ln"' })),
];
const KEYS = ["state:ist", "state:wa", "state:conf", "state:conf2", "state:durchfuehrung", "state:anwesen"];

/** Les lignes de la matrice d'un acteur : ses gestes atteignables, puis les sondes (non atteignables). */
function zeilenVon(name, a) {
  const z = [];
  const maWelt = a.fiche && maWeltEinstieg({ mitarbeiterId: a.fiche, email: "", mitarbeiter: STAMMDATEN.mitarbeiter }).ziel === "ma";
  if (maWelt) for (const g of MA_GESTEN) z.push({ ...g, wo: ort(g.datei, g.anker), erreichbar: true, eigen: true, fn: EIGEN[g.key] });
  if (a.role === "disposition") {
    const gesehen = new Set();
    for (const g of DISPO_GESTEN) {
      if (!(DISPO_ALLOW[a.drole] || []).includes(g.view) || !darfSchreiben(g.bereich, a.drole, null)) continue;
      const kk = g.key + "|" + g.was;
      if (gesehen.has(kk)) continue;
      gesehen.add(kk);
      z.push({ ...g, wo: ort(g.datei, g.anker), erreichbar: true, eigen: false, fn: FUER_OTTO[g.key] });
    }
  }
  // Sondes : chaque clé, l'entrée d'Otto, par REST direct, quand aucun geste de l'écran ne l'écrit pour lui.
  for (const key of KEYS) {
    if (z.some((x) => x.key === key && !x.eigen)) continue;
    z.push({ key, was: "sonde : entrée d'autrui", wo: "—", erreichbar: false, eigen: false, fn: FUER_OTTO[key] });
  }
  return z;
}

// ---------- la base ----------
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (an) => db.query(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"stunden_ohne_plan_write": "ein"}') on conflict (key) do update set value = public.app_config.value || excluded.value`
  : "update public.app_config set value = value - 'stunden_ohne_plan_write' where key = 'read_from'");

/** Joue l'écriture du client sous la session de `a`, rien ne reste. Dispo : REST (CAS, +1).
 *  Mitarbeiter : REST si sa ligne lui est visible, sinon sa part (app_state_eigen_lesen/_schreiben). */
async function spiele(a, key, fn) {
  const roh = (await q("select value, version from public.app_state where key = $1", [key]))[0];
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)",
      [JSON.stringify({ sub: a.sub, role: "authenticated", user_role: a.role === "mitarbeiter" ? "mitarbeiter" : a.drole })]);
    await db.exec("set local role authenticated");
    const sichtbar = (await db.query("select 1 from public.app_state where key = $1", [key])).rows.length > 0;
    if (a.role === "mitarbeiter" && !sichtbar) {
      const r = (await db.query("select public.app_state_eigen_lesen($1) r", [key])).rows[0].r;
      const teil = r ? { value: JSON.parse(r.value), version: Number(r.version) } : { value: {}, version: null };
      const aus = (await db.query("select public.app_state_eigen_schreiben($1, $2, $3) r", [key, JSON.stringify(fn(a, teil.value)), teil.version])).rows[0].r;
      return aus && aus.unveraendert ? "sans_effet" : "ok";
    }
    const r = await db.query("update public.app_state set value = $2, version = version + 1 where key = $1 and version = $3 returning key",
      [key, JSON.stringify(fn(a, JSON.parse(roh.value))), roh.version]);
    return r.rows.length === 1 ? "ok" : "42501";
  } catch (e) {
    return e.code === "42501" ? "42501" : `${e.code}: ${String(e.message).slice(0, 80)}`;
  } finally {
    await db.exec("rollback");
  }
}

const WELTEN = ["AUS sans 428600", "EIN sans 428600", "AUS avec 428600", "EIN avec 428600"];
const ERGEBNIS = {};   // acteur → [ { …zeile, [welt]: résultat } ]

beforeAll(async () => {
  expect(setRechteZeilen(PROD.zeilen.map(([rolle, permission]) => ({ rolle, permission })))).toBe(true);
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await q("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(PROD.zeilen)]);
  await db.exec("set session_replication_role = origin");
  for (const a of Object.values(AKTEURE)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [a.sub, `${a.sub}@zm.test`]);
    await q("insert into public.profiles (id, email, role, drole, aktiv, mitarbeiter_id) values ($1, $2, $3, $4, true, $5)",
      [a.sub, `${a.sub}@zm.test`, a.role, a.drole, a.fiche || null]);
  }
  const setzen = (key, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(v)]);
  await setzen("app:stammdaten", STAMMDATEN);
  await setzen(`plan:week:${T}`, WOCHE);
  for (const [key, v] of Object.entries(BESTAND)) await setzen(key, v);

  const zeilen = Object.fromEntries(Object.entries(AKTEURE).map(([n, a]) => [n, zeilenVon(n, a)]));
  const runde = async (welt) => {
    for (const [n, a] of Object.entries(AKTEURE)) for (const z of zeilen[n]) z[welt] = await spiele(a, z.key, z.fn);
  };
  // « avec » : la base telle que posée ; puis la ROLLBACK de l'en-tête → « sans ».
  await schalter(false); await runde("AUS avec 428600");
  await schalter(true); await runde("EIN avec 428600");
  const kopf = lies(path.join("supabase/migrations", MIGRATION)).split("\n");
  const ab = kopf.findIndex((l) => l.startsWith("--   do $r$"));
  const bis = kopf.findIndex((l) => l.startsWith("--   drop function if exists public.app_state_stunden_fiche_eigen"));
  await db.exec(kopf.slice(ab, bis + 1).map((l) => l.replace(/^-- {3}/, "")).join("\n"));
  await schalter(false); await runde("AUS sans 428600");
  await schalter(true); await runde("EIN sans 428600");
  await schalter(false);
  Object.assign(ERGEBNIS, zeilen);
  // Un tableau par rôle (console.table ; aussi en texte brut sur stdout, que le rapporteur ne tamise pas).
  for (const [n, z] of Object.entries(zeilen)) {
    const reihen = z.map((x) => ({ geste: `${x.key} · ${x.was}${x.eigen ? " (sa propre entrée)" : ""}`, ou: x.erreichbar ? x.wo : "non atteignable par l'écran",
      ...Object.fromEntries(WELTEN.map((w) => [w, x[w]])) }));
    console.table(reihen);
    const spalten = ["geste", "ou", ...WELTEN];
    const breite = spalten.map((s) => Math.max(s.length, ...reihen.map((r) => String(r[s]).length)));
    const zeile = (r) => "| " + spalten.map((s, i) => String(r[s]).padEnd(breite[i])).join(" | ") + " |";
    process.stdout.write(`\n=== ${n} ===\n${zeile(Object.fromEntries(spalten.map((s) => [s, s])))}\n${reihen.map(zeile).join("\n")}\n`);
  }
}, 900000);
afterAll(async () => { if (db) await db.close(); });

const REFUS = ["42501", "sans_effet"];
const nur = (n, f) => ERGEBNIS[n].filter(f);

describe("ancres : chaque geste atteignable nomme son fichier:ligne", () => {
  it("aucune ancre perdue", () => {
    for (const [n, z] of Object.entries(ERGEBNIS)) for (const x of z.filter((y) => y.erreichbar)) expect(x.wo, `${n} · ${x.key} · ${x.was}`).toMatch(/:\d+$/);
  });
  it("la ROLLBACK a bien rendu la base « sans 428600 »", async () => {
    expect((await q("select to_regprocedure('public.app_state_stunden_fiche_eigen(text)') r"))[0].r).toBeNull();
  });
});

describe("AUS : identique avec ou sans 428600, pour tous", () => {
  for (const n of Object.keys(AKTEURE)) {
    it(n, () => {
      for (const x of ERGEBNIS[n]) expect(x["AUS avec 428600"], `${x.key} · ${x.was}`).toBe(x["AUS sans 428600"]);
    });
  }
});

describe("EIN : les attendus, rôle par rôle", () => {
  for (const n of ["material (fiche)", "kraftstoff (fiche)", "fuhrpark (fiche)"]) {
    it(`${n} : SES entrées passent avec 428600, 42501 sans ; autrui refusé dans les deux`, () => {
      const eigen = nur(n, (x) => x.eigen);
      expect(eigen.map((x) => x.key).sort()).toEqual(["state:anwesen", "state:conf", "state:conf2", "state:ist"]);
      for (const x of eigen) {
        expect(x["EIN avec 428600"], x.key).toBe("ok");
        expect(x["EIN sans 428600"], x.key).toBe("42501");
        expect(x["AUS sans 428600"], x.key).toBe("ok");
      }
      for (const x of nur(n, (y) => !y.eigen)) {
        expect(x.erreichbar, `${x.key} : aucun écran Dispo ne l'écrit pour ce profil`).toBe(false);
        expect(x["EIN avec 428600"], x.key).toBe("42501");
        expect(x["EIN sans 428600"], x.key).toBe("42501");
        expect(x["AUS sans 428600"], x.key).toBe("ok");   // plan.write : comme avant
      }
    });
  }
  for (const n of ["material (sans fiche)", "kraftstoff (sans fiche)", "fuhrpark (sans fiche)"]) {
    it(`${n} : aucun écran ; refusé à EIN avec ou sans 428600`, () => {
      for (const x of ERGEBNIS[n]) {
        expect(x.erreichbar, x.key).toBe(false);
        expect(x["EIN sans 428600"], x.key).toBe("42501");
        expect(x["EIN avec 428600"], x.key).toBe("42501");
      }
    });
  }
  it("Mitarbeiter : inchangé — ses entrées passent, celles d'autrui non, dans les 4 mondes", () => {
    for (const x of nur("Mitarbeiter", (y) => y.eigen)) for (const w of WELTEN) expect(x[w], `${x.key} ${w}`).toBe("ok");
    for (const x of nur("Mitarbeiter", (y) => !y.eigen)) for (const w of WELTEN) expect(REFUS, `${x.key} ${w}`).toContain(x[w]);
  });
  it("ln_manager : garde state:wa (111960) et ses gestes LN ; rien ne change entre les 4 mondes", () => {
    const z = ERGEBNIS.ln_manager;
    expect(z.filter((x) => x.erreichbar).map((x) => x.key).sort()).toEqual(["state:anwesen", "state:durchfuehrung", "state:ist"]);
    for (const x of z) for (const w of WELTEN) expect(x[w], `${x.key} ${w}`).toBe("ok");
  });
  it("einsatzleiter (plan.anlegen) : ses écrans écrivent les six clés ; inchangé dans les 4 mondes", () => {
    const z = ERGEBNIS["einsatzleiter (plan.anlegen)"];
    expect([...new Set(z.filter((x) => x.erreichbar).map((x) => x.key))].sort()).toEqual([...KEYS].sort());
    for (const x of z) for (const w of WELTEN) expect(x[w], `${x.key} ${w}`).toBe("ok");
  });
  it("statistiker (sans droit plan) : aucun écran ; refusé partout", () => {
    for (const x of ERGEBNIS["statistiker (sans droit plan)"]) {
      expect(x.erreichbar, x.key).toBe(false);
      for (const w of WELTEN) expect(x[w], `${x.key} ${w}`).toBe("42501");
    }
  });
});
