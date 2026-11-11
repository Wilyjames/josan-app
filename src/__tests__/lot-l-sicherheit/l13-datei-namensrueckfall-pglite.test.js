// ============================================================
//  LOT L · 14 (11.11.2026) — une pièce LN / Antrag sans maId est jugée « la
//  mienne » par le NOM : deux Mitarbeiter homonymes lisaient les pièces l'un de
//  l'autre. 20261111111940 : le repli par nom ne vaut que si le nom est unique
//  — derrière l'interrupteur read_from.datei_name_eindeutig (AUS par défaut).
//  `LOTL_OHNE=1` : sans la migration, ② est rouge.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, als, KONTEN, MA } from "./_welt.js";

const MIGRATION = "20261111111940_lot_l_datei_namensrueckfall_nur_eindeutig.sql";
let db;
const sieht = async (wer, key) => (await als(db, wer, () => db.query("select count(*)::int n from public.app_state where key = $1", [key]))).rows[0].n === 1;
const schalter = (an) => db.query(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"datei_name_eindeutig": "ein"}') on conflict (key) do update set value = public.app_config.value || excluded.value`
  : "update public.app_config set value = value - 'datei_name_eindeutig' where key = 'read_from'");
const setzen = (key, wert) => db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(wert)]);
/** Le nom de Ben, sur sa fiche table ET sur sa fiche de app:stammdaten (d'où app_state_ma_akte tire le nom). */
const benHeisst = async (name) => {
  await db.query("update public.mitarbeiter set name = $1 where id = $2", [name, MA.ben]);
  await setzen("app:stammdaten", { mitarbeiter: [{ id: "anna-a", name: KONTEN.anna.name }, { id: "ben-b", name }] });
};

beforeAll(async () => {
  db = await welt([MIGRATION]);
  const anna = KONTEN.anna.name;
  await setzen("state:ln", { k1: { fileId: "ln-anna", wer: anna } });
  await setzen("state:antraege", [
    { id: "a1", fileId: "an-anna", name: anna, typ: "urlaub" },
    { id: "a2", fileId: "an-anna-id", name: anna, maId: MA.anna, typ: "urlaub" },
  ]);
  for (const f of ["ln-anna", "an-anna", "an-anna-id"]) await setzen("file:" + f, { name: f + ".pdf", type: "application/pdf", data: "data:application/pdf;base64,AAAA" });
  await benHeisst(anna);   // Ben porte désormais le même nom qu'Anna
}, 600000);
afterAll(async () => { await db?.close(); });

describe("lot L 14 · pièce jugée par le nom — seulement si le nom est unique", () => {
  it("① interrupteur AUS (défaut) : comme avant — l'homonyme lit les pièces d'Anna", async () => {
    expect(await sieht("ben", "file:ln-anna")).toBe(true);
    expect(await sieht("ben", "file:an-anna")).toBe(true);
    expect(await sieht("anna", "file:ln-anna")).toBe(true);
  });

  it("② EIN : l'homonyme ne lit plus le LN ni l'Antrag d'Anna", async () => {
    await schalter(true);
    expect(await sieht("ben", "file:ln-anna")).toBe(false);
    expect(await sieht("ben", "file:an-anna")).toBe(false);
  });

  it("③ EIN : la pièce qui porte un maId reste à son Mitarbeiter, et à lui seul", async () => {
    expect(await sieht("anna", "file:an-anna-id")).toBe(true);
    expect(await sieht("ben", "file:an-anna-id")).toBe(false);
  });

  it("④ EIN : sans homonyme, le repli par nom joue comme avant (rien ne se retire)", async () => {
    await benHeisst(KONTEN.ben.name);
    expect(await sieht("anna", "file:ln-anna")).toBe(true);
    expect(await sieht("anna", "file:an-anna")).toBe(true);
    expect(await sieht("ben", "file:ln-anna")).toBe(false);
  });

  it("⑤ bascule arrière : AUS rend la lecture d'avant", async () => {
    await benHeisst(KONTEN.anna.name);
    await schalter(false);
    expect(await sieht("ben", "file:ln-anna")).toBe(true);
  });

  // RELECTURE (M1.lot-l2, 11.11.2026) — la règle d'unicité est celle de ma_von_name (n°159) : « un seul
  // homme VIVANT porte ce nom ». Une fiche à la corbeille (deleted_at) ne compte pas : le doublon supprimé
  // d'une même personne ne lui ferme pas ses pièces. LIMITE écrite au rapport de relecture : un nouvel
  // homonyme d'une fiche supprimée lit encore, par le nom, les pièces sans maId de l'ancienne.
  it("⑥ EIN : deux fiches vivantes = fermé ; l'homonyme à la corbeille ne compte plus (règle de ma_von_name)", async () => {
    await schalter(true);
    expect(await sieht("anna", "file:ln-anna"), "deux vivants : même Anna attend la réparation r7IstMaId").toBe(false);
    await db.query("update public.mitarbeiter set deleted_at = now() where id = $1", [MA.ben]);
    expect(await sieht("anna", "file:ln-anna")).toBe(true);
    expect(await sieht("anna", "file:an-anna")).toBe(true);
    await db.query("update public.mitarbeiter set deleted_at = null where id = $1", [MA.ben]);
    await schalter(false);
  });
});
