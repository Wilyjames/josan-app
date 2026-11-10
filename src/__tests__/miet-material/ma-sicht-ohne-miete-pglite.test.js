// ============================================================
//  10.11.2026 · MIETMATERIAL (relecture) — LE MITARBEITER NE REÇOIT PAS LE
//  TIROIR « miete » DE state:material.
//  Migration 20261110110100_ma_material_sicht_ohne_miete.sql.
//
//  AUFBAU. PGlite, TOUTES les migrations SAUF celle-ci ; state:material porte
//  ce qu'un Lager porte, plus deux locations (prix, Kaution, coût final).
//  On mesure AVANT (le tiroir arrive au MA : le rouge), on pose la migration
//  (deux fois : rejouable), on mesure APRÈS, dans la MÊME base :
//   ① avant : la part du Mitarbeiter porte « miete » — c'est la fuite ;
//   ② après : « miete » n'arrive plus, ni par la part (app_state_eigen_lesen),
//     ni par la porte des tables (kv_tabellen_lesen, sa mémoire comprise) ;
//   ③ LE RESTE EST INCHANGÉ : pour chaque valeur d'essai, nouvelle part =
//     ancienne part − « miete », clé pour clé ;
//   ④ la fonction garde signature, langage, volatilité, SECURITY, search_path,
//     propriétaire et droits (ACL) ;
//   ⑤ une écriture du Mitarbeiter (sa Rückgabe) ne vide pas les locations ;
//   ⑥ qui lit la ligne entière (Materialwirtschaft) lit toujours « miete ».
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIGRATION = "20261110110100_ma_material_sicht_ohne_miete.sql";
const SIG = "public.app_state_ma_material_sicht(jsonb, text, text)";
const KEY = "state:material";
const MA1 = "00000000-0000-4000-8000-0000a1e7e001";
const LAGER = "00000000-0000-4000-8000-0000a1e7e002";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

const MIETE = [
  { id: "mi-1", bezeichnung: "Minibagger 1,7 t", menge: 1, vermieter: { name: "Muster-Verleih", kontakt: "0000 111" }, baustelle: "BS-014 Nordring",
    beginn: "2026-11-01", rueckgabeGeplant: "2026-11-20", preisArt: "tag", preis: 45.67, nebenkosten: [{ id: "k", art: "kaution", betrag: 512.34 }],
    vertragNr: "MS-GEHEIM-0042", status: "im_einsatz", angelegtVon: "Mona Lager" },
  { id: "mi-2", bezeichnung: "Stromaggregat", menge: 2, vermieter: { name: "Beispiel Mietpark" }, baustelle: "BS-021 Hafenblock",
    beginn: "2026-10-20", rueckgabeGeplant: "2026-10-30", rueckgabeIst: "2026-10-31", rueckgabeVon: "Mona Lager", preisArt: "pauschal", preis: 321.09,
    endkosten: 321.09, nebenkosten: [], status: "zurueckgegeben" }];
const ZEUGEN = ["Muster-Verleih", "Beispiel Mietpark", "MS-GEHEIM-0042", "45.67", "512.34", "321.09", "Minibagger"];
const WERT = () => ({
  inventar: [{ id: "i1", name: "Absperrgitter", preis: 10 }],
  bewegungen: [
    { id: "b1", artikelId: "i1", typ: "ausgabe", menge: 2, baustelle: "BS-014 Nordring", empfaenger: "Anna Muster", empfaengerId: "m-1", wer: "Lager" },
    { id: "b2", artikelId: "i1", typ: "ausgabe", menge: 3, baustelle: "BS-021 Hafenblock", empfaenger: "Bert Beispiel", empfaengerId: "m-2", wer: "Lager" }],
  rueckgaben: [{ id: "r1", artikelId: "i1", baustelle: "BS-014 Nordring", menge: 1, maId: "m-1", maName: "Anna Muster", status: "offen" },
    { id: "r2", artikelId: "i1", baustelle: "BS-021 Hafenblock", menge: 1, maId: "m-2", maName: "Bert Beispiel", status: "offen" }],
  verbrauch: [{ id: "v1", artikelId: "i1", name: "Absperrgitter", menge: 1, einheit: "Stück", akteur: "Anna Muster", schicht: { sid: "s1", baustelle: "BS-014 Nordring", tag: "2026-11-09", notiz: "x" } }],
  nichtErhalten: [{ id: "n1", gemeldetVon: "Bert Beispiel", person: "Bert Beispiel" }],
  audit: [{ id: "a1", aktion: "ausgabe_gebucht", wer: "Anna Muster", maId: "m-1" }, { id: "a2", aktion: "miete_angelegt", wer: "Mona Lager", nachher: { preis: 45.67 } }],
  vorschlagEntscheidungen: { "i1|nachbestellen": { status: "abgelehnt" } },
  qrEinzelKategorien: { absperrung: true },
  miete: MIETE,
});
/** Les valeurs d'essai de ③ : avec et sans tiroir, tiroir vide, listes absentes, pas un objet. */
const PROBEN = () => [WERT(), { ...WERT(), miete: [] }, (() => { const w = WERT(); delete w.miete; return w; })(), { miete: MIETE }, {}, { inventar: [] },
  { miete: MIETE, bewegungen: "kaputt", audit: null }, [1, 2], "text", 7, null];

async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** Ce que le compte lit de la clé : la ligne (RLS), sinon sa part — comme supabase.js#get. */
const liest = (sub) => als(sub, async () => {
  const z = await q("select value from public.app_state where key = $1", [KEY]);
  if (z.length) return { quelle: "zeile", wert: JSON.parse(z[0].value) };
  const [{ r }] = await q("select public.app_state_eigen_lesen($1) r", [KEY]);
  return { quelle: "teil", wert: r && r.value != null ? JSON.parse(r.value) : null };
});
/** La porte des tables (celle que le client lit en Production), sa mémoire comprise. */
const tuer = (sub) => als(sub, async () => {
  const z = await q("select value, quelle from public.kv_tabellen_lesen(array[$1]::text[])", [KEY]);
  return z.length && z[0].value != null ? { quelle: z[0].quelle, wert: JSON.parse(z[0].value) } : { quelle: z[0] && z[0].quelle, wert: null };
});
const sicht = async (wert) => (await q(`select ${SIG.replace("(jsonb, text, text)", "")}($1::jsonb, 'm-1', 'Anna Muster') r`, [JSON.stringify(wert)]))[0].r;
const steckbrief = async () => (await q(`select p.proname, pg_get_function_identity_arguments(p.oid) args, pg_get_function_result(p.oid) ergebnis, l.lanname,
    p.provolatile, p.prosecdef, p.proleakproof, p.proisstrict, p.proparallel, p.proconfig, p.proacl::text acl, p.proowner::regrole::text besitzer,
    has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') authenticated,
    has_function_privilege('service_role', p.oid, 'execute') service_role
  from pg_proc p join pg_language l on l.oid = p.prolang where p.oid = '${SIG}'::regprocedure`))[0];
const ohneMiete = (w) => { if (!w || typeof w !== "object" || Array.isArray(w)) return w; const k = { ...w }; delete k.miete; return k; };

const vorher = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  expect(alle, "la migration est dans le dossier").toContain(MIGRATION);
  for (const f of alle) if (f !== MIGRATION) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'anna@miete.test'), ($2, 'mona@miete.test')", [MA1, LAGER]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@miete.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA1]);
  await q("insert into public.profiles (id, email, role, drole, name) values ($1, 'mona@miete.test', 'material', 'material', 'Mona Lager')", [LAGER]);
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [KEY, JSON.stringify(WERT())]);
  // ---- AVANT ----
  vorher.steckbrief = await steckbrief();
  vorher.proben = [];
  for (const p of PROBEN()) vorher.proben.push(await sicht(p));
  vorher.teil = await liest(MA1);
  vorher.tuer = await tuer(MA1);
  vorher.gemerkt = (await q("select count(*)::int n from public.kv_lese_teil where schluessel = $1", [KEY]))[0].n;
  vorher.lager = await liest(LAGER);
  // ---- LA MIGRATION, deux fois (rejouable) ----
  await spielen(db, MIGRATION);
  await spielen(db, MIGRATION);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Mietmaterial · la part du Mitarbeiter sans le tiroir « miete »", () => {
  it("① AVANT la migration : le tiroir arrivait au Mitarbeiter, avec ses prix (le rouge)", () => {
    expect(vorher.teil.quelle, "le MA lit sa part, pas la ligne").toBe("teil");
    expect(vorher.teil.wert.miete).toEqual(MIETE);
    expect(vorher.tuer.wert.miete).toEqual(MIETE);
    expect(JSON.stringify(vorher.teil.wert)).toContain("MS-GEHEIM-0042");
  });

  it("② APRÈS : « miete » n'arrive plus au Mitarbeiter — ni par sa part, ni par la porte des tables", async () => {
    for (const [name, lesen] of [["part", liest], ["porte", tuer]]) {
      const { wert } = await lesen(MA1);
      expect(wert, name).toBeTruthy();
      expect(wert, name).not.toHaveProperty("miete");
      const text = JSON.stringify({ ...wert, audit: [] });
      for (const z of ZEUGEN) expect(text, `${name} · ${z}`).not.toContain(z);
    }
  });

  it("② la mémoire de la porte (kv_lese_teil) ne rend pas un texte gardé d'avant la migration", async () => {
    // la migration a écarté les textes gardés de state:material ; la lecture suivante en garde un neuf, sans « miete »
    const nach = await tuer(MA1);
    expect(nach.wert).not.toHaveProperty("miete");
    const gemerkt = await q("select wert from public.kv_lese_teil where schluessel = $1", [KEY]);
    for (const g of gemerkt) expect(JSON.parse(g.wert)).not.toHaveProperty("miete");
    expect(vorher.gemerkt, "témoin : avant la migration, la porte avait bien gardé un texte (avec le tiroir)").toBeGreaterThan(0);
  });

  it("③ le reste est inchangé : nouvelle part = ancienne part − « miete », pour chaque valeur d'essai", async () => {
    const proben = PROBEN();
    for (let i = 0; i < proben.length; i++) {
      const neu = await sicht(proben[i]);
      expect(neu, `valeur ${i}`).toEqual(ohneMiete(vorher.proben[i]));
      if (neu && typeof neu === "object" && !Array.isArray(neu)) expect(neu, `valeur ${i}`).not.toHaveProperty("miete");
    }
    // et ce que le MA lisait vraiment : ses lignes, celles des autres sans personne, l'inventaire
    const { wert } = await liest(MA1);
    expect(wert).toEqual(ohneMiete(vorher.teil.wert));
    expect(Object.keys(wert).sort()).toEqual(["audit", "bewegungen", "inventar", "nichtErhalten", "qrEinzelKategorien", "rueckgaben", "verbrauch"]);
    expect(wert.bewegungen.find((b) => b.id === "b1")).toMatchObject({ empfaengerId: "m-1", baustelle: "BS-014 Nordring" });
    expect(wert.bewegungen.find((b) => b.id === "b2")).not.toHaveProperty("empfaenger");
    expect(wert.rueckgaben.map((r) => r.id)).toEqual(["r1"]);
    expect(wert.audit.map((a) => a.id), "le journal des locations (écrit par le Lager) n'arrive pas non plus").toEqual(["a1"]);
    expect(wert).not.toHaveProperty("vorschlagEntscheidungen");
  });

  it("④ la fonction garde signature, langage, volatilité, SECURITY, search_path, propriétaire et droits", async () => {
    const nach = await steckbrief();
    expect(nach).toEqual(vorher.steckbrief);
    expect(nach).toMatchObject({ args: "p_wert jsonb, p_id text, p_name text", ergebnis: "jsonb", lanname: "plpgsql", provolatile: "i", prosecdef: false,
      anon: false });
    expect(nach.proconfig).toEqual(["search_path=public, pg_temp"]);
    expect((await q("select count(*)::int n from pg_proc where proname = 'app_state_ma_material_sicht'"))[0].n, "pas de surcharge").toBe(1);
  });

  it("⑤ une écriture du Mitarbeiter (sa Rückgabe) passe et ne vide pas les locations", async () => {
    const { wert } = await liest(MA1);
    const neu = { ...wert, rueckgaben: [...wert.rueckgaben, { id: "r-neu", artikelId: "i1", baustelle: "BS-014 Nordring", menge: 1, maId: "m-1", maName: "Anna Muster", status: "offen" }] };
    const [{ version }] = await q("select version from public.app_state where key = $1", [KEY]);
    await als(MA1, () => q("select public.app_state_eigen_schreiben($1, $2, $3) r", [KEY, JSON.stringify(neu), version]));
    const server = JSON.parse((await q("select value from public.app_state where key = $1", [KEY]))[0].value);
    expect(server.rueckgaben.map((r) => r.id).sort(), "la Rückgabe du MA est écrite, celle de l'autre reste").toEqual(["r-neu", "r1", "r2"]);
    expect(server.miete, "les locations restent, intactes").toEqual(MIETE);
    expect(server.vorschlagEntscheidungen).toEqual(WERT().vorschlagEntscheidungen);
    expect((await liest(MA1)).wert).not.toHaveProperty("miete");
  });

  it("⑥ qui lit la ligne entière (Materialwirtschaft) lit toujours les locations", async () => {
    expect(vorher.lager.quelle).toBe("zeile");
    const nach = await liest(LAGER);
    expect(nach.quelle).toBe("zeile");
    expect(nach.wert.miete).toEqual(MIETE);
  });
});
