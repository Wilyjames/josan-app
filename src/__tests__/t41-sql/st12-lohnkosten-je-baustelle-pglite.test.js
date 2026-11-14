// ============================================================
//  14.11.2026 · train 41 · couloir SQL du domaine (M1.a3-sql, compte M5).
//  ST-12 : public.lohnkosten_je_baustelle(mois, demo) — la somme par chantier
//  et par mois de la photo state:lohnkosten, sous
//  read_from["statistik:lohnkosten_server"] = "an". Droit = celui de la clé
//  aujourd'hui (personalkosten.select ou lohn.select). Sans seuil (C7).
//  SQL SANS NUMÉRO (supabase/vorschlaege/t41_st12_*.sql) : M4 numérote.
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, als, SPALTEN } from "../m2-s-droits/_welt.js";

// Une fois numéroté par A.mig (supabase/migrations/<n°>_t41_st12_lohnkosten_je_baustelle.sql), le banc lit CE fichier et le
// retire du monde de départ : l'« avant » reste l'avant, le fichier joué reste celui qui part.
const ST12_POSE = fs.readdirSync(path.join(process.cwd(), "supabase", "migrations")).filter((f) => f.endsWith("_t41_st12_lohnkosten_je_baustelle.sql"));
const ST12 = fs.readFileSync(ST12_POSE.length === 1
  ? path.join(process.cwd(), "supabase", "migrations", ST12_POSE[0])
  : path.join(process.cwd(), "supabase", "vorschlaege", "t41_st12_lohnkosten_je_baustelle.sql"), "utf8");
const SCHALTER = "statistik:lohnkosten_server";
const FOTO = {
  "2026-10": { "VT2609-A Mannheim": 1072020, "VT2609-B Speyer": 50000.4, "#ohneBaustelle:abwesenheit": 15600, _ts: "2026-10-31T10:00:00Z", _koepfe: { x: 1 }, kaputt: "abc" },
  "2026-11": { "VT2611-C Worms": 1000, _ts: "2026-11-14T08:00:00Z" },
};
const DEMO = { "2026-10": { "Demo-Baustelle": 777 } };
let db;
const M = {};
const auf = (wer, monat, demo = false) => als(db, wer, async () => {
  try { return (await db.query("select * from public.lohnkosten_je_baustelle($1, $2)", [monat, demo])).rows; } catch (e) { return e.code || String(e.message || e); }
});
const schluesselLesbar = (wer) => als(db, wer, async () => {
  try { return (await db.query("select 1 from public.app_state where key = 'state:lohnkosten'")).rows.length === 1; } catch { return false; }
});
const schalter = (an) => db.query(
  an ? "update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'"
     : "update public.app_config set value = value - $1::text where key = 'read_from'", [SCHALTER]);
async function setzeFoto(key, wert) {
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, wert]);
  await db.exec("set session_replication_role = origin");
}
async function matrix() {
  const r = {};
  for (const w of SPALTEN) { const x = await auf(w, "2026-10"); r[w] = Array.isArray(x) ? (x.length ? "rows" : "leer") : x; }
  return r;
}

beforeAll(async () => {
  db = await weltAufbauen({ ohne: ST12_POSE });
  await setzeFoto("state:lohnkosten", JSON.stringify(FOTO));
  await setzeFoto("demo:state:lohnkosten", JSON.stringify(DEMO));
  await db.exec(ST12); await db.exec(ST12);
  M.aus = await matrix();
  await schalter(true);
  M.lesbar = {};
  for (const w of SPALTEN) M.lesbar[w] = await schluesselLesbar(w);
  M.an = await matrix();
  M.okt = await auf("statistiker", "2026-10");
  M.nov = await auf("projektmanager", "2026-11");
  M.sep = await auf("statistiker", "2026-09");
  M.demo = await auf("statistiker", "2026-10", true);
  M.falsch = {};
  for (const m of ["2026-13", "2026-1", "2026-10' or '1'='1", "state:lohnsaetze", null]) M.falsch[String(m)] = await auf("statistiker", m);
  M.acl = (await db.query("select has_function_privilege('anon', 'public.lohnkosten_je_baustelle(text, boolean)', 'execute') anon, has_function_privilege('authenticated', 'public.lohnkosten_je_baustelle(text, boolean)', 'execute') auth")).rows[0];
  await setzeFoto("state:lohnkosten", "{kaputt");
  M.kaputt = await auf("statistiker", "2026-10");
  await setzeFoto("state:lohnkosten", JSON.stringify(FOTO));
  // mutants
  await db.exec(ST12.replace(/ {2}if not \(public\.authorize\('personalkosten\.select'\) or public\.authorize\('lohn\.select'\)\) then\n[^\n]*\n[^\n]*\n {2}end if;\n/, ""));
  M.mutOhneRecht = await matrix();
  await schalter(false);
  await db.exec(ST12.replace(/ {2}if not coalesce\(\(select c\.value ->> 'statistik:lohnkosten_server'[^\n]*\n[^\n]*\n {2}end if;\n/, ""));
  M.mutOhneSchalter = await matrix();
}, 600000);

describe("T41 ST-12 · AUS = aujourd'hui", () => {
  it("clé absente : la porte ne rend rien, à personne (aucune erreur pour un lecteur)", () => {
    expect(M.aus.statistiker).toBe("leer");
    expect(M.aus.master).toBe("leer");
    expect(Object.entries(M.aus).filter(([w, v]) => w !== "anon" && v === "rows")).toEqual([]);
  });
});

describe("T41 ST-12 · AN : la somme par chantier et par mois", () => {
  it("octobre : une ligne par chantier et par seau, en centimes, avec la date de la photo ; ni _ts, ni _koepfe, ni texte", () => {
    expect(M.okt).toEqual([
      { baustelle: "#ohneBaustelle:abwesenheit", monat: "2026-10", summe_ct: 15600, stand: "2026-10-31T10:00:00Z" },
      { baustelle: "VT2609-A Mannheim", monat: "2026-10", summe_ct: 1072020, stand: "2026-10-31T10:00:00Z" },
      { baustelle: "VT2609-B Speyer", monat: "2026-10", summe_ct: 50000, stand: "2026-10-31T10:00:00Z" },
    ]);
  });
  it("un autre mois ne rend que ce mois ; un mois non photographié rend zéro ligne", () => {
    expect(M.nov).toEqual([{ baustelle: "VT2611-C Worms", monat: "2026-11", summe_ct: 1000, stand: "2026-11-14T08:00:00Z" }]);
    expect(M.sep).toEqual([]);
  });
  it("le monde de démonstration lit demo:state:lohnkosten, et lui seul", () => {
    expect(M.demo).toEqual([{ baustelle: "Demo-Baustelle", monat: "2026-10", summe_ct: 777, stand: null }]);
  });
  it("un mois mal formé (ou une clé glissée) est refusé AVANT toute lecture : 22023", () => {
    expect(M.falsch).toEqual({ "2026-13": "22023", "2026-1": "22023", "2026-10' or '1'='1": "22023", "state:lohnsaetze": "22023", null: "22023" });
  });
  it("une photo illisible se dit (22P02), elle ne passe pas pour un mois vide", () => {
    expect(M.kaputt).toBe("22P02");
  });
  it("qui passe la porte = qui lit la clé aujourd'hui, profil par profil (aucun lecteur nouveau)", () => {
    const tor = Object.fromEntries(SPALTEN.filter((w) => w !== "anon").map((w) => [w, M.an[w] === "rows"]));
    const heute = Object.fromEntries(SPALTEN.filter((w) => w !== "anon").map((w) => [w, M.lesbar[w]]));
    expect(tor).toEqual(heute);
    expect(tor.statistiker).toBe(true);
    expect(tor.projektmanager).toBe(true);
    expect(tor.ma).toBe(false);
    for (const [w, v] of Object.entries(M.an)) if (w !== "anon" && v !== "rows") expect(v, w).toBe("42501");
  });
  it("anon n'exécute pas la porte ; authenticated oui", () => {
    expect(M.acl).toEqual({ anon: false, auth: true });
    expect(M.an.anon).toBe("42501");
  });
});

describe("T41 ST-12 · mutants (le banc mord)", () => {
  it("sans la garde du droit : le Mitarbeiter lirait les sommes", () => {
    expect(M.mutOhneRecht.ma).toBe("rows");
  });
  it("sans l'interrupteur : la porte s'ouvre dès la pose", () => {
    expect(M.mutOhneSchalter.statistiker).toBe("rows");
  });
});
