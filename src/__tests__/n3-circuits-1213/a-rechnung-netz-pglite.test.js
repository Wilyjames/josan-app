// ============================================================
//  Z1 · LOT N3 (13.12.2026) — HAUT 4 et HAUT 5 côté serveur : tagesbericht_netz_ereignisse_rechnung (20261213200100).
//  PGlite, toutes les migrations. DONNÉES INVENTÉES.
//   ① clés N3 AUS : les faits d'hier (borne 60 jours, statut du registre seul)
//   ② fix:rechnung_bezahlt_eine_quelle_1213 + rechnung:bezahlt_1130 : la Zuordnung payée → « bezahlt » (daté du paiement),
//      plus « überfällig » ; une stornée le reste ; une Zuordnung non confirmée ne compte pas
//   ③ business:rechnung_ueberfaellig_1213 : plus de borne de 60 jours
//   ④ parité avec le client (rechnungUeberfaelligListe) ; droits ; inverse = corps d'hier
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";
import { rechnungUeberfaelligListe } from "../../modules/ln/rechnungKreis1213.js";

const HEUTE = "2026-12-13";
const REG = { rows: [
  { nr: "U-12", status: "offen", faellig: "2026-12-01" },          // 12 jours
  { nr: "U-100", status: "offen", faellig: "2026-09-04" },         // 100 jours : sortait du signal
  { nr: "U-BEZ-Z", status: "offen", faellig: "2026-12-05" },       // payée par la Zuordnung
  { nr: "U-ST", status: "storniert", faellig: "2026-12-05", datum: "2026-12-10" },
  { nr: "U-NB", status: "offen", faellig: "2026-12-06" },          // Zuordnung payée mais NON confirmée
] };
const ZUO = {
  "48|0|box": { nr: "U-BEZ-Z", bestaetigt: true, bezahltAm: "2026-12-11" },
  "48|1|box": { nr: "U-ST", bestaetigt: true, bezahltAm: "2026-12-11" },
  "48|2|box": { nr: "U-NB", bestaetigt: false, bezahltAm: "2026-12-11" },
};
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
const schalter = async (obj) => { await q("update public.app_config set value = '{}'::jsonb where key = 'read_from'"); await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify(obj)]); };
const fakten = async () => (await q("select public.tagesbericht_netz_ereignisse_rechnung() r"))[0].r;
const von = (r, typ) => r.filter((f) => f.typ === typ).map((f) => f.objekt).sort();
const BASIS = { "tagesbericht:netz": "an", "tagesbericht:netz_rechnung_ueberfaellig": "an", "tagesbericht:netz_rechnung_storno": "an", "tagesbericht:netz_rechnung_bezahlt": "an" };

beforeAll(async () => {
  db = await basisAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await setzen("state:rechnreg", REG);
  await setzen("state:rechnungzuordnung", ZUO);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("N3 · Rechnung réseau · ① clés N3 AUS : hier", () => {
  it("überfällig : 1 à 60 jours, statut du registre seul ; la Zuordnung payée n'est pas lue", async () => {
    await schalter(BASIS);
    const r = await fakten();
    expect(von(r, "rechnung:ausgang_ueberfaellig")).toEqual(["U-12", "U-BEZ-Z", "U-NB"]);
    expect(von(r, "rechnung:bezahlt")).toEqual([]);
    expect(von(r, "rechnung:storno")).toEqual(["U-ST"]);
    // la clé N3 sans rechnung:bezahlt_1130 : rien ne change
    await schalter({ ...BASIS, "fix:rechnung_bezahlt_eine_quelle_1213": "an" });
    expect(await fakten()).toEqual(r);
  });
});

describe("N3 · Rechnung réseau · ② une seule source « payée »", () => {
  it("Zuordnung confirmée payée → « bezahlt », plus « überfällig » ; stornée reste stornée ; non confirmée ne compte pas", async () => {
    await schalter({ ...BASIS, "fix:rechnung_bezahlt_eine_quelle_1213": "an", "rechnung:bezahlt_1130": "an" });
    const r = await fakten();
    expect(von(r, "rechnung:ausgang_ueberfaellig")).toEqual(["U-12", "U-NB"]);
    expect(von(r, "rechnung:bezahlt")).toEqual(["U-BEZ-Z"]);
    expect(von(r, "rechnung:storno")).toEqual(["U-ST"]);
  });
});

describe("N3 · Rechnung réseau · ③ relance tant que ni payée ni stornée", () => {
  it("business:rechnung_ueberfaellig_1213 : la facture à 100 jours reste un fait ; parité avec le client", async () => {
    await schalter({ ...BASIS, "fix:rechnung_bezahlt_eine_quelle_1213": "an", "rechnung:bezahlt_1130": "an", "business:rechnung_ueberfaellig_1213": "an" });
    const r = await fakten();
    expect(von(r, "rechnung:ausgang_ueberfaellig")).toEqual(["U-100", "U-12", "U-NB"]);
    expect(rechnungUeberfaelligListe(REG, ZUO, HEUTE).map((x) => x.id).sort()).toEqual(["U-100", "U-12", "U-NB"]);
  });
});

describe("N3 · Rechnung réseau · ④ droits, inverse", () => {
  it("service_role seul ; l'inverse remet le corps d'hier (la clé N3 n'a plus d'effet)", async () => {
    for (const k of ["chefin", "statistiker", "ma"]) expect(await als(db, k, () => code(db.query("select public.tagesbericht_netz_ereignisse_rechnung()")))).toBe("42501");
    await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261213200100_netz_n3_rechnung_eine_quelle_inverse.sql"), "utf8")));
    const r = await fakten();
    expect(von(r, "rechnung:ausgang_ueberfaellig")).toEqual(["U-12", "U-BEZ-Z", "U-NB"]);
    const src = (await q("select prosrc from pg_proc where oid = 'public.tagesbericht_netz_ereignisse_rechnung()'::regprocedure"))[0].prosrc;
    const alt = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261129900900_netz_ziffern_rechnung.sql"), "utf8");
    expect(alt.includes(src)).toBe(true);
  });
});
