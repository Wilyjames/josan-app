// ============================================================
//  NETZ D2, groupes 2 à 5 (28.11.2026) — 900500 Rechnung, 900600 Verwaltung (Austritt), 900700 Projektierung,
//  900800 Plan (Baustelle abgeschlossen). Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations).
//  Pour chaque groupe : réseau absent → { aus } ; clé du signal absente → [] ; les bons faits, rien d'autre ;
//  type et id seulement (aucun montant, client, nom, texte) ; état illisible → [] ; service_role seul ; definer +
//  search_path ; rejouable ; inverse. Puis un passage complet avec le vrai noyau (S43, S44, B08, S13, S88, S31).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzLauf, ereignisseSammeln } from "../netzLauf.js";
import { DRAHT_VORSCHLAEGE } from "../drahtVorschlaege.js";
import KERN from "../netzKern.gen.json";
import ENTSCHEIDUNGEN from "../draht-entscheidungen-20261128.json";

const GEHEIM = "GEHEIMER-TEXT-DARF-NICHT-RAUS";
const datei = (d, n) => fs.readFileSync(path.join(process.cwd(), d, n), "utf8");
const GRUPPEN = {
  rechnung: { ver: "20261128900500", keys: ["tagesbericht:netz_rechnung_ueberfaellig", "tagesbericht:netz_rechnung_storno", "tagesbericht:netz_rechnung_bezahlt"] },
  verwaltung: { ver: "20261128900600", keys: ["tagesbericht:netz_austritt"] },
  projektierung: { ver: "20261128900700", keys: ["tagesbericht:netz_projektierung_geprueft"] },
  plan: { ver: "20261128900800", keys: ["tagesbericht:netz_baustelle_abgeschlossen"] },
};
const ALLE_KEYS = Object.values(GRUPPEN).flatMap((g) => g.keys);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (public.app_config.value - $2::text[]) || excluded.value`,
[JSON.stringify(Object.fromEntries(an.map((k) => [k, "an"]))), ["tagesbericht:netz", ...ALLE_KEYS]]);
const fakten = async (g) => (await q(`select public.tagesbericht_netz_ereignisse_${g}() r`))[0].r;
const state = (key, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, typeof v === "string" ? v : JSON.stringify(v)]);
const B1 = "aaaaaaaa-0000-4000-8000-000000000001";
const B2 = "aaaaaaaa-0000-4000-8000-000000000002";

const REG = { stand: "2026-11-30T10:00:00Z", rows: [
  { nr: "RE-2026-101", status: "offen", faellig: "2026-11-20T00:00:00.000Z", datum: "2026-10-21T00:00:00.000Z", netto: 4711, kunde: GEHEIM },   // en retard → oui
  { nr: "RE 2026/102", status: "", faellig: "2026-11-30T00:00:00.000Z", datum: "2026-10-31T00:00:00.000Z" },                                 // en retard, nr assaini → oui
  { nr: "RE-2026-103", status: "bez.", faellig: "2026-11-20T00:00:00.000Z", datum: "2026-10-21T00:00:00.000Z", brutto: 999 },                 // payée → bezahlt
  { nr: "RE-2026-104", status: "storniert", faellig: "2026-11-20T00:00:00.000Z", datum: "2026-11-02T00:00:00.000Z" },                        // storno → oui
  { nr: "RE-2026-105", status: "offen", faellig: "2026-12-10T00:00:00.000Z", datum: "2026-11-10T00:00:00.000Z" },                            // pas encore due → non
  { nr: "RE-2025-001", status: "offen", faellig: "2025-06-01T00:00:00.000Z", datum: "2025-05-01T00:00:00.000Z" },                            // trop vieille → non
  { nr: "RE-2026-106", status: "offen", faellig: "2026-11-25T00:00:00.000Z", datum: "2026-10-26T00:00:00.000Z", nichtMehrImRegister: "2026-11-29" },   // sortie du registre → non
  { nr: "RE-2025-002", status: "Storno", faellig: null, datum: "2025-01-10T00:00:00.000Z" },                                                  // storno ancien → non
  { nr: "", status: "offen", faellig: "2026-11-20T00:00:00.000Z" },
] };
const JOURNAL = [
  { id: "k1", art: "mitarbeiter_entfernt", ziele: ["ma-7"], begonnenAm: "2026-11-25T09:00:00Z", wer: GEHEIM, details: { name: GEHEIM }, offen: false },
  { id: "k2", art: "mitarbeiter_entfernt", ziele: ["ma-3"], begonnenAm: "2026-09-01T09:00:00Z" },     // trop vieux
  { id: "k3", art: "baustelle_entfernt", ziele: ["b-9"], begonnenAm: "2026-11-30T09:00:00Z" },        // autre art
  { id: "k4", art: "mitarbeiter_entfernt", ziele: ["böse id"], begonnenAm: "2026-11-30T09:00:00Z" },
];
const PINDEX = [
  { id: "p1", nummer: GEHEIM, zustand: "geprueft", version: 3, geaendert: "2026-11-27T12:00:00Z" },
  { id: "p2", zustand: "exportiert", version: 4, geaendert: "2026-11-30T12:00:00Z" },
  { id: "p3", zustand: "zur_pruefung", version: 2, geaendert: "2026-11-30T12:00:00Z" },
  { id: "p4", zustand: "geprueft", version: 1, geaendert: "2026-08-01T12:00:00Z" },
];

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-01', false)");
  await state("state:rechnreg", REG);
  await state("state:kaskade_journal", JOURNAL);
  await state("state:projektierung_index", PINDEX);
  await q(`insert into public.baustellen (id, name, status, updated_at) values ($1, $3 || ' A', 'abgeschlossen', '2026-11-28T10:00:00Z'),
    ($2, $3 || ' B', 'aktiv', '2026-11-28T10:00:00Z')`, [B1, B2, GEHEIM]);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ D2 · groupes 2 à 5", () => {
  it("clés : réseau absent → aus partout ; signaux absents → [] ; chaque clé n'allume que son signal", async () => {
    await schalter([]);
    for (const g of Object.keys(GRUPPEN)) expect(await fakten(g), g).toEqual({ aus: true });
    await schalter(["tagesbericht:netz"]);
    for (const g of Object.keys(GRUPPEN)) expect(await fakten(g), g).toEqual([]);
    await schalter(["tagesbericht:netz", "tagesbericht:netz_rechnung_storno"]);
    expect((await fakten("rechnung")).map((f) => f.typ)).toEqual(["rechnung:storno"]);
  });

  it("900500 Rechnung : retard 1–60 j, Storno récent, payée ; rien d'autre ; numéro assaini", async () => {
    await schalter(["tagesbericht:netz", ...ALLE_KEYS]);
    expect(await fakten("rechnung")).toEqual([
      { typ: "rechnung:ausgang_ueberfaellig", objekt: "RE-2026-101" },
      { typ: "rechnung:ausgang_ueberfaellig", objekt: "RE_2026_102" },
      { typ: "rechnung:bezahlt", objekt: "RE-2026-103" },
      { typ: "rechnung:storno", objekt: "RE-2026-104" },
    ]);
  });

  it("900600 Austritt : geste des 30 derniers jours, id du compte seulement", async () => {
    expect(await fakten("verwaltung")).toEqual([{ typ: "verwaltung:austritt", objekt: "ma-7" }]);
  });

  it("900700 Projektierung : geprüft ou exportiert, changé dans les 30 jours", async () => {
    expect(await fakten("projektierung")).toEqual([{ typ: "projektierung:geprueft", objekt: "p1" }, { typ: "projektierung:geprueft", objekt: "p2" }]);
  });

  it("900800 Plan : chantier abgeschlossen récemment ; supprimé ou aktiv : rien", async () => {
    expect(await fakten("plan")).toEqual([{ typ: "plan:baustelle_abgeschlossen", objekt: B1 }]);
    await q("update public.baustellen set deleted_at = now() where id = $1", [B1]);
    expect(await fakten("plan")).toEqual([]);
    // remise à l'état : le trigger updated_at date la ligne de l'horloge réelle, hors de la fenêtre du monde (01.12) ;
    // on rend aussi la date d'origine, triggers suspendus le temps de cette seule ligne (fiche rouges-1202).
    await db.exec(`begin; set local session_replication_role = replica;
      update public.baustellen set deleted_at = null, updated_at = '2026-11-28T10:00:00Z' where id = '${B1}'; commit;`);
    expect(await fakten("plan")).toEqual([{ typ: "plan:baustelle_abgeschlossen", objekt: B1 }]);
  });

  it("type et id seulement : ni montant, ni client, ni nom, ni texte", async () => {
    const roh = JSON.stringify(await Promise.all(Object.keys(GRUPPEN).map(fakten)));
    expect(roh).not.toContain(GEHEIM);
    expect(roh).not.toMatch(/4711|999|netto|brutto|kunde|name|nummer/);
  });

  it("état illisible ou d'une autre forme : [] (jamais d'erreur)", async () => {
    for (const [k, g] of [["state:rechnreg", "rechnung"], ["state:kaskade_journal", "verwaltung"], ["state:projektierung_index", "projektierung"]]) {
      await state(k, "pas du json");
      expect(await fakten(g), g).toEqual([]);
      await state(k, { rows: 3 });
      expect(await fakten(g), g).toEqual([]);
    }
    await state("state:rechnreg", REG); await state("state:kaskade_journal", JOURNAL); await state("state:projektierung_index", PINDEX);
  });

  it("passage complet avec le vrai noyau : S43, S44, S13, S88, S31 proposés ; B08 seulement si la Verfolgung tourne", async () => {
    const antworten = [];
    for (const g of ["fuhrpark", ...Object.keys(GRUPPEN), "antrag"]) {
      try { antworten.push({ gruppe: g, data: await fakten(g) }); } catch { antworten.push({ gruppe: g, data: null, error: true }); }
    }
    const gesammelt = ereignisseSammeln(antworten);
    expect(gesammelt.zaehler).toMatchObject({ gruppen: 5, fehlt: 0, verworfen: 0 });   // « antrag » n'est plus un groupe (G2) : ignoré, pas compté   // fuhrpark posée (clés AUS → []), antrag absente
    const lage = (dossiers) => ({ heute: "2026-12-01", feiertage: [], funktionen: [{ id: "f", name: "f" }], aufgaben: [],
      ablaeufe: ["rechnung_verfolgung", "storno_ausgangsrechnung", "austritt", "mietmaterial", "baustellenende"]
        .map((id) => ({ id, name: id, schritte: [{ nr: 1, funktion_id: "f", titel: `${id} 1`, frist_werktage: 1 }] })),
      entscheidungen: Object.entries(ENTSCHEIDUNGEN.entscheidungen).map(([draht_id, e]) => ({ draht_id, ...e })),
      glocken: [], dossiers, ereignisse: gesammelt.ereignisse });
    const lauf = (d) => netzLauf({ lage: lage(d), register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE }).zeilen
      .filter((z) => z.quelle.startsWith("ereignis:")).map((z) => `${z.tun}:${z.draht_id}:${z.anlass}`).sort();
    expect(lauf([])).toEqual([
      `starten:S13:verwaltung:austritt:ma-7`,
      `starten:S31:plan:baustelle_abgeschlossen:${B1}`,
      "starten:S43:rechnung:ausgang_ueberfaellig:RE-2026-101",
      "starten:S43:rechnung:ausgang_ueberfaellig:RE_2026_102",
      "starten:S44:rechnung:storno:RE-2026-104",
      "starten:S88:projektierung:geprueft:p1",
      "starten:S88:projektierung:geprueft:p2",
    ]);
    // convention : le dossier ouvert depuis la proposition prend l'id d'objet pour Anlass
    const laufend = [{ id: "funktion_folge:rechnung_verfolgung:re_2026_103", modell: "rechnung_verfolgung",
      anlass: "re_2026_103", schritte: [{ nr: 1, stand: "offen" }] }];
    const mit = lauf(laufend);
    expect(mit).toContain("beenden:B08:rechnung:bezahlt:RE-2026-103");
    // une clé d'Anlass complet coupée à 40 signes ne fait pas passer RE-2026-101 / 102 pour « en cours »
    const lang = [{ ...laufend[0], anlass: "rechnung_ausgang_ueberfaellig_re_2026_10" }];
    expect(lauf(lang).filter((z) => z.startsWith("starten:S43"))).toHaveLength(2);
  });

  it("droits : service_role seul ; definer + search_path ; rejouable ; inverse ; ni paie, ni DELETE, ni droit sur table", async () => {
    for (const [g, { ver }] of Object.entries(GRUPPEN)) {
      const sig = `public.tagesbericht_netz_ereignisse_${g}()`;
      const f = (r) => q(`select has_function_privilege($1, '${sig}', 'execute') x`, [r]).then((x) => x[0].x);
      expect(await f("service_role"), g).toBe(true);
      expect(await f("authenticated"), g).toBe(false);
      expect(await f("anon"), g).toBe(false);
      expect((await q(`select prosecdef d, proconfig c from pg_proc where oid = '${sig}'::regprocedure`))[0], g).toEqual({ d: true, c: ["search_path=\"\""] });
      const MIG = datei("supabase/migrations", `${ver}_netz_d2_${g}.sql`);
      const INV = datei("supabase/rollback", `${ver}_netz_d2_${g}_inverse.sql`);
      await db.exec(MIG);
      await db.exec(INV);
      expect((await q(`select to_regprocedure('${sig}') f`))[0].f, g).toBeNull();
      await db.exec(MIG);
      const code = MIG.replace(/^--.*$/gm, "");
      expect(code, g).not.toMatch(/\bdelete\s+from\b|\bdrop\s+|cron\.schedule|\bgrant\s+[a-z, ]+\s+on\s+(table\s+)?public\./i);
      expect(code, g).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel|stammdaten|netto|brutto|kunde|'offen'|details|'wer'|nummer/i);
      for (const k of GRUPPEN[g].keys) expect(MIG, g).toContain(`'${k}'`);
    }
  });
});
