// ============================================================
//  08.11.2026 · B.k5 · lot ma-heute-srv (B, 250400 « manques serveur Tank/Material » de B3,
//  claude/ma-design-b3 @ 81c8c7786e) — CE QUE LE MITARBEITER LIT DÉJÀ, mesuré par le
//  vrai chemin de lecture (app_state sous RLS, sinon app_state_eigen_lesen, comme
//  supabase.js#get), toutes les migrations. DONNÉES INVENTÉES.
//   ① Tank (state:fuelreq) : SA demande arrive ENTIÈRE — le motif de Freigabe
//     (bearbeitungNotiz), le motif d'une Besonderheit (besonderheitGrund, p. ex.
//     « Inspektion FZ-07 nach Schichtende »), le refus (ablehnungsgrund) ;
//     la demande d'un AUTRE MA : absente
//   ② Fuhrpark (state:fuhrpark) : le nom et le kennzeichen d'un véhicule ; ni
//     conducteur ni notiz d'un véhicule qui n'est pas le sien
//   ③ Material (state:material) : SES mouvements portent la Baustelle ; ceux des
//     autres, sans personne
//   ④ le numéro KA (« nummer ») n'existe dans aucune donnée du serveur : rien à lire
//  Contre-preuve : B3TANK_MUTANT=1 ôte la règle « eigen » de state:fuelreq → ① tombe
//  (la demande de l'autre arrive).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MA1 = "00000000-0000-4000-8000-0000000b3001";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const WERTE = {
  "state:fuelreq": {
    anfragen: [
      { id: "ka-eigen", maId: "m-1", name: "Anna Muster", status: "angenommen", betragVorschlag: 42.5, betragFreigegeben: 40,
        bearbeitungNotiz: "Strecke geprüft, Umweg Werkstatt anerkannt", besonderheit: true,
        besonderheitGrund: "Inspektion FZ-07 nach Schichtende", fahrzeugId: "f2" },
      { id: "ka-abgelehnt", maId: "m-1", name: "Anna Muster", status: "abgelehnt", ablehnungsgrund: "Beleg fehlt" },
      { id: "ka-fremd", maId: "m-2", name: "Bert Beispiel", status: "angenommen", bearbeitungNotiz: "für Bert", betragFreigegeben: 99 }],
    transaktionen: [], belege: [], chats: [], bewegungen: [], lohnabzuege: [], rueckzahlungen: [], konten: {}, verbrauchRegeln: {} },
  "state:fuhrpark": {
    fahrzeuge: [
      { id: "f1", kennzeichen: "B-JO 1", name: "Crafter FZ-01", typ: "auto", mitarbeiterId: "m-2", mitarbeiterName: "Bert Beispiel", notiz: "Bert fährt" },
      { id: "f2", kennzeichen: "B-JO 7", name: "Caddy FZ-07", typ: "auto", mitarbeiterId: "m-1", mitarbeiterName: "Anna Muster" }],
    zuordnungen: [], protokolle: [], einstellungen: {} },
  "state:material": {
    inventar: [{ id: "i1", name: "Absperrgitter", preis: 10 }],
    bewegungen: [
      { id: "b1", artikelId: "i1", typ: "ausgabe", menge: 2, baustelle: "BS-014 Nordring", empfaenger: "Anna Muster", empfaengerId: "m-1", wer: "Lager" },
      { id: "b2", artikelId: "i1", typ: "ausgabe", menge: 3, baustelle: "BS-021 Hafenblock", empfaenger: "Bert Beispiel", empfaengerId: "m-2", wer: "Lager" }],
    rueckgaben: [], verbrauch: [], nichtErhalten: [], audit: [], vorschlagEntscheidungen: {} },
};
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** Was das Konto von `key` liest : die Zeile, sonst die Part (wie supabase.js#get). */
const liest = (sub, key) => als(sub, async () => {
  const z = await q("select value from public.app_state where key = $1", [key]);
  if (z.length) return JSON.parse(z[0].value);
  const [{ r }] = await q("select public.app_state_eigen_lesen($1) r", [key]);
  return r && r.value != null ? JSON.parse(r.value) : null;
});

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'anna@b3.test')", [MA1]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@b3.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA1]);
  for (const [k, v] of Object.entries(WERTE))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(v)]);
  if (process.env.B3TANK_MUTANT === "1")   // ROUGE prouvé : sans la règle « eigen » des anfragen, la demande de Bert arrive
    await q(`update public.app_state_eigen_spec set spec = jsonb_set(spec, '{teile}', (select jsonb_agg(case when t ->> 'feld' = 'anfragen' then t - 'eigen' else t end order by n)
               from jsonb_array_elements(spec -> 'teile') with ordinality x(t, n))) where grundschluessel = 'state:fuelreq'`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("B3 · ce que le Mitarbeiter lit déjà (Tank, Fuhrpark, Material)", () => {
  it("① Tank : sa demande entière (Freigabe, Besonderheit, refus) ; celle d'un autre, absente", async () => {
    const w = await liest(MA1, "state:fuelreq");
    expect(w, "la part MA de state:fuelreq").toBeTruthy();
    const ids = (w.anfragen || []).map((a) => a.id).sort();
    expect(ids).toEqual(["ka-abgelehnt", "ka-eigen"]);
    const a = w.anfragen.find((x) => x.id === "ka-eigen");
    expect(a).toMatchObject({ bearbeitungNotiz: "Strecke geprüft, Umweg Werkstatt anerkannt", besonderheitGrund: "Inspektion FZ-07 nach Schichtende", betragFreigegeben: 40, fahrzeugId: "f2" });
    expect(w.anfragen.find((x) => x.id === "ka-abgelehnt").ablehnungsgrund).toBe("Beleg fehlt");
    expect(JSON.stringify(w)).not.toContain("Bert");
  });

  it("② Fuhrpark : nom et kennzeichen ; ni conducteur ni notiz d'un véhicule d'autrui", async () => {
    const w = await liest(MA1, "state:fuhrpark");
    const f1 = w.fahrzeuge.find((x) => x.id === "f1"), f2 = w.fahrzeuge.find((x) => x.id === "f2");
    expect(f2).toMatchObject({ name: "Caddy FZ-07", kennzeichen: "B-JO 7" });
    expect(f1).toMatchObject({ name: "Crafter FZ-01", kennzeichen: "B-JO 1" });
    expect(f1).not.toHaveProperty("mitarbeiterName");
    expect(f1).not.toHaveProperty("notiz");
  });

  it("③ Material : ses mouvements portent la Baustelle ; ceux des autres, sans personne", async () => {
    const w = await liest(MA1, "state:material");
    expect(w.bewegungen.find((x) => x.id === "b1")).toMatchObject({ baustelle: "BS-014 Nordring", empfaengerId: "m-1" });
    const b2 = w.bewegungen.find((x) => x.id === "b2");
    expect(b2.baustelle).toBe("BS-021 Hafenblock");
    expect(b2).not.toHaveProperty("empfaenger");
  });

  it("④ le numéro KA n'existe dans aucune donnée du serveur", async () => {
    const spalten = (await q("select column_name from information_schema.columns where table_schema = 'public' and table_name = 'kraftstoff_anfragen'")).map((r) => r.column_name);
    expect(spalten.length).toBeGreaterThan(5);
    expect(spalten.filter((c) => /nummer|nr$/.test(c))).toEqual([]);
  });
});
