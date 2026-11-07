// ============================================================
//  T2-f (B.t2droits, 07.11.2026) — LE FIL « EINGÄNGE VON MITARBEITERN »
//  ET L'EMPFANGSBESTÄTIGUNG, sous un vrai Postgres (PGlite) :
//  migrations 20261108202000 + 20261108202100.
//   ① le MA dépose POUR LUI : Abteilung tirée du routage v16 (jamais du
//     client), accusé automatique, rejeu = même entrée ; une art inconnue,
//     un compte Dispo, un MA sorti, un compte de test → refus.
//   ② D7 : TOUTE la Disposition lit TOUS les Eingänge (les 15 profils) ;
//     le MA ne lit que les siens (« Gesendet ») ; le MA sorti et le compte
//     de test → null.
//   ③ données : jamais d'e-mail, jamais d'uuid, jamais de contenu ; une id
//     d'autrui ne se lit ni ne s'écrase.
//  T2_ROT=1 : sans le lot → rouge. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, eins } from "./_welt.js";
import { DROLES } from "../droits-fuites/_basis.js";

let db;
beforeAll(async () => { db = await weltAufbauen(); }, 600000);
afterAll(async () => { await db?.close(); });

const melden = (name, id, art, ref = null) => als(db, name, async () => (await eins(db, "select public.team_eingang_melden($1, $2, $3) as r", [id, art, ref])).r);
const lesen = (name) => als(db, name, async () => (await eins(db, "select public.team_eingaenge_lesen() as r")).r);

describe("T2-f ① le MA dépose, pour lui seul", () => {
  it("Anna dépose un Krank : Abteilung Verwaltung (v16), accusé automatique", async () => {
    const r = await melden("ma", "e-anna-1", "krank", "abw:anna-a:2026-11-09");
    expect(r).toMatchObject({ id: "e-anna-1", neu: true, abteilung: "verwaltung" });
    expect(r.bestaetigt_am).toBeTruthy();
  });
  it("Bert dépose un Tankbeleg → Kraftstoff ; un LN → LN-Management", async () => {
    expect((await melden("ma2", "e-bert-1", "tankbeleg", "fuelreq:fr-7")).abteilung).toBe("kraftstoff");
    expect((await melden("ma2", "e-bert-2", "ln", "ln:bert-b:kw45")).abteilung).toBe("ln");
  });
  it("rejeu : même id → la même entrée, pas une seconde", async () => {
    expect(await melden("ma", "e-anna-1", "krank", "abw:anna-a:2026-11-09")).toMatchObject({ neu: false, abteilung: "verwaltung" });
    expect((await db.query("select count(*)::int n from public.team_eingaenge where id = 'e-anna-1'")).rows[0].n).toBe(1);
  });
  it("une id d'autrui : refus, rien n'est révélé ni écrasé", async () => {
    expect(await als(db, "ma", () => code(db.query("select public.team_eingang_melden('e-bert-1', 'urlaub', null)")))).toBe("42501");
    expect((await eins(db, "select art, von from public.team_eingaenge where id = 'e-bert-1'"))).toEqual({ art: "tankbeleg", von: "00000000-0000-4000-8000-000007110841" });
  });
  it("art inconnue (Kraftstoff-Anfrage : hors Team, 64mu) → 22023 ; ref hors forme → refus", async () => {
    expect(await als(db, "ma", () => code(db.query("select public.team_eingang_melden('e-x', 'kraftstoff_anfrage', null)")))).toBe("22023");
    expect(await als(db, "ma", () => code(db.query("select public.team_eingang_melden('e-y', 'urlaub', 'Text mit Leerzeichen')")))).toBe("23514");
  });
  it("Dispo, MA sorti, compte de test, MA de test : refus 42501", async () => {
    for (const n of ["einsatzleiter", "master", "ma_weg", "test", "ma_test"])
      expect(await als(db, n, () => code(db.query("select public.team_eingang_melden($1, 'urlaub', null)", ["e-" + n])))).toBe("42501");
  });
  it("la table est fermée en direct : pas d'insert, pas de lecture", async () => {
    expect(await als(db, "ma", () => code(db.query("insert into public.team_eingaenge (id, von, art, abteilung) values ('e-z', $1, 'urlaub', 'lohn')", ["00000000-0000-4000-8000-000007110841"])))).toBe("42501");
    expect(await als(db, "master", async () => (await db.query("select * from public.team_eingaenge")).rows)).toEqual([]);
  });
});

describe("T2-f ② D7 : toute la Disposition lit tout ; le MA, les siens", () => {
  it.each(DROLES)("le profil %s lit les 3 Eingänge", async (d) => {
    const r = await lesen(d);
    expect(r.map((e) => e.id).sort()).toEqual(["e-anna-1", "e-bert-1", "e-bert-2"]);
  });
  it("FUITE : Anna ne lit que le sien ; Bert les siens", async () => {
    expect((await lesen("ma")).map((e) => e.id)).toEqual(["e-anna-1"]);
    expect((await lesen("ma2")).map((e) => e.id).sort()).toEqual(["e-bert-1", "e-bert-2"]);
    expect((await lesen("ma")).every((e) => e.mein)).toBe(true);
  });
  it("MA sorti, compte de test, MA de test → null", async () => {
    for (const n of ["ma_weg", "test", "ma_test"]) expect(await lesen(n)).toBe(null);
  });
  it("données : prénom, art, Abteilung, ref, heures — jamais d'e-mail ni d'uuid", async () => {
    const r = await lesen("lohn");
    const anna = r.find((e) => e.id === "e-anna-1");
    expect(Object.keys(anna).sort()).toEqual(["abteilung", "art", "bestaetigt_am", "id", "mein", "ref", "ts", "wer"]);
    expect(anna.wer).toBe("Anna");
    expect(JSON.stringify(r)).not.toMatch(/@|[0-9a-f]{8}-[0-9a-f]{4}-/);
  });
});
