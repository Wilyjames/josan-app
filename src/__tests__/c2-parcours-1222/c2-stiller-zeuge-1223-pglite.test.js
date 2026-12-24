// ============================================================
//  C2-BAUSTELLE-GANZ (23.12.2026) · 20261223146000_zwilling_stiller_zeuge_1223 (PGlite, arbre entier). DONNÉES INVENTÉES.
//   Un cas du Kompass réglé et retiré par qui l'a vu ne reste pas ouvert au nom d'un compte fermé depuis des heures.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261223146000_zwilling_stiller_zeuge_1223.sql");
const INV = lies("supabase/rollback/20261223146000_zwilling_stiller_zeuge_1223_inverse.sql");
const MIG2 = lies("supabase/migrations/20261223146100_zwilling_stiller_zeuge_assistent_1223.sql");
const INV2 = lies("supabase/rollback/20261223146100_zwilling_stiller_zeuge_assistent_1223_inverse.sql");
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const id = (drole) => KONTEN.find((k) => k.drole === drole).id;
const melden = async (drole, fakten, quelle = "kompass") => {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: id(drole), role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await q("select public.zwilling_fakten_melden($1, array['nachweis_laeuft_ab'], $2::jsonb) r", [quelle, JSON.stringify(fakten)]))[0].r; } finally { await db.exec("reset role"); }
};
const FALL = (n = 1) => ({ id: `nachweis_laeuft_ab:p-${n}`, herkunft: "nachweis_laeuft_ab", regel: "nachweis_laeuft_ab", titel: "Nachweis läuft ab", daten: { text: "x" }, schwere: "orange", inhaber: ["verwaltung", "chefin"] });
const offen = async (n = 1, quelle = "kompass") => (await q("select offen, cardinality(melder) m from public.zwilling_fakten where id = $1", [`${quelle}:nachweis_laeuft_ab:p-${n}`]))[0];
const stumm = (drole, minuten) => q("update public.zwilling_zeuge set zuletzt = now() - make_interval(mins => $2) where profil_id = $1", [id(drole), minuten]);
const faelle = async () => {
  // ① die GF meldet morgens und schliesst ; die Verwaltung sieht den Fall, erledigt ihn, meldet ihn nicht mehr
  await melden("chefin", [FALL(1), FALL(2)]); await melden("verwaltung", [FALL(1), FALL(2)]);
};

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ "zwilling:ein_zustand_1213": "an", "concept:v2_ueberwachung_1218": "an" })]);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261223146000 : ein stiller Zeuge hält keinen erledigten Fall offen", () => {
  it("erledigt und seit 46 Minuten stumm : zu ; der andere Fall bleibt offen", async () => {
    await faelle(); await stumm("chefin", 46);
    await melden("verwaltung", [FALL(2)]);
    expect(await offen(1)).toEqual({ offen: false, m: 0 });
    expect(await offen(2)).toEqual({ offen: true, m: 2 });
  });
  it("kommt die GF zurück und sieht den Fall noch : wieder offen", async () => {
    await melden("chefin", [FALL(1), FALL(2)]);
    expect(await offen(1)).toEqual({ offen: true, m: 1 });
  });
  it("ein Zeuge, der noch spricht (44 Minuten), hält den Fall offen", async () => {
    await faelle(); await stumm("chefin", 44);
    await melden("verwaltung", []);
    expect(await offen(1)).toEqual({ offen: true, m: 1 });
  });
  it("die GF hatte eben erst geschlossen : der Rückzug wird später geschlossen, auch durch ein anderes Konto", async () => {
    // Stand aus dem Test davor : die Verwaltung hat zurückgezogen, die GF war vor 44 Minuten da
    await stumm("chefin", 46); await stumm("einsatzleiter", 5);
    await melden("einsatzleiter", []);
    expect(await offen(1)).toEqual({ offen: false, m: 0 });
  });
  it("sagt ihn die GF nach dem Rückzug noch einmal, bleibt er offen", async () => {
    await faelle(); await melden("verwaltung", []); await melden("chefin", [FALL(1)]);
    await stumm("chefin", 600); await stumm("einsatzleiter", 5); await melden("einsatzleiter", []);
    expect(await offen(1)).toEqual({ offen: true, m: 1 });
  });
  it("wer den Fall nie gemeldet hat, schliesst nichts", async () => {
    await melden("verwaltung", []); await stumm("chefin", 600);
    await melden("verwaltung", []);
    expect(await offen(1)).toEqual({ offen: true, m: 1 });
  });
  it("146100 : derselbe Weg für die Assistenten ; ein Fall des Netzes bleibt, wie er war", async () => {
    const beide = async (quelle) => { await melden("chefin", [FALL(7)], quelle); await melden("verwaltung", [FALL(7)], quelle); await stumm("chefin", 46); await melden("verwaltung", [], quelle); return (await offen(7, quelle)); };
    expect(await beide("assistent")).toEqual({ offen: false, m: 0 });
    await db.exec(INV2);
    expect(await beide("assistent"), "ohne 146100 : der Rest von gestern").toEqual({ offen: true, m: 1 });
    await db.exec(MIG2); await db.exec(MIG2);
    expect(await offen(7, "assistent"), "die Pose schliesst nichts").toEqual({ offen: true, m: 1 });
    expect(await beide("assistent")).toEqual({ offen: false, m: 0 });
  });
  it("die Tabelle bleibt zu ; Rückbau und zweite Pose", async () => {
    await db.exec("set role authenticated"); await expect(q("select * from public.zwilling_zeuge")).rejects.toThrow(/permission denied/); await db.exec("reset role");
    await db.exec(lies("supabase/rollback/20261224004700_fakten_still_1224_inverse.sql"));   // 20261224004700 lit la table des retraits : il se retire d'abord
    await db.exec(INV); await faelle(); await melden("verwaltung", []);
    expect(await offen(1)).toEqual({ offen: true, m: 1 });
    await expect(db.exec(MIG2), "146100 ohne 146000").rejects.toThrow(/zuerst 20261223146000/); await db.exec("rollback").catch(() => {});
    await db.exec(MIG); await db.exec(MIG); await db.exec(MIG2);
    // die Pose schliesst nichts : die bekannten Zeugen gelten als eben gesehen
    await faelle(); await melden("verwaltung", []);
    expect(await offen(1)).toEqual({ offen: true, m: 1 });
  });
});
