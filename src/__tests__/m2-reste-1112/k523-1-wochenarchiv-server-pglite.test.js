// ============================================================
//  M2.reste-non-fait · 12.11.2026 — WORTLAUT 523 ① côté SERVEUR (migration
//  20261112421500, nom provisoire ; interrupteur AUS read_from["kraftstoff:wochen_archiv"]).
//  ① sans la migration : le MA ne voit pas sa semaine archivée (la faute) ;
//  ② avec : le MA lit SES lignes, jamais celles d'un collègue ; il n'en écrit aucune
//    (sa part est « nein » : son changement n'atteint pas la valeur) ;
//  ③ AUS : la Leitung peut encore effacer une semaine archivée (comportement d'hier) ;
//  ④ AN : une semaine archivée effacée ou changée est REMISE ; une neuve passe ;
//    rien n'est refusé. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";

const MIG = "20261112421500_m2_kraftstoff_wochenarchiv.sql";
const KEY = "state:fuelreq";
const E_A = { id: "KW45|anna-a", weekTag: "KW45", maId: "anna-a", name: "Anna Arndt", ausgezahlt: 25, schaetzung: { eur: 30 } };
const E_B = { id: "KW45|bert-b", weekTag: "KW45", maId: "bert-b", name: "Bert Brandt", ausgezahlt: 12, schaetzung: { eur: 12 } };
const FUEL = { anfragen: [], transaktionen: [], belege: [], bewegungen: [], chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [],
  konten: {}, verbrauchRegeln: {}, wochenArchiv: [E_A, E_B] };

async function welt(ohne) {
  const db = await basisAufbauen({ ohne });
  await db.query("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now())", [KEY, JSON.stringify(FUEL)]);
  return db;
}
const schalter = (db, w) => db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object('kraftstoff:wochen_archiv', $1::text)) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object('kraftstoff:wochen_archiv', $1::text)", [w]);
const voll = async (db) => JSON.parse((await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value);
const maLiest = (db) => als(db, "ma", async () => JSON.parse((await db.query("select public.app_state_eigen_lesen($1) w", [KEY])).rows[0].w.value));
const leitungSchreibt = (db, w) => code(als(db, "kraftstoff", () => db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify(w)])));
const zuruecksetzen = (db) => db.query("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify(FUEL)]);

describe("523 ① serveur · l'archive Kraftstoff par semaine", () => {
  let alt, neu;
  beforeAll(async () => { alt = await welt([MIG]); neu = await welt([]); }, 240000);
  afterAll(async () => { await alt?.close(); await neu?.close(); });

  it("① sans la migration : le Mitarbeiter ne voit pas sa semaine archivée (la faute)", async () => {
    const w = await maLiest(alt);
    expect((w.wochenArchiv || []).map((e) => e.id)).not.toContain(E_A.id);
  });

  it("② avec : le Mitarbeiter lit SES lignes seulement", async () => {
    const w = await maLiest(neu);
    expect(w.wochenArchiv.map((e) => e.id)).toEqual([E_A.id]);
    expect(w.wochenArchiv[0]).toMatchObject({ ausgezahlt: 25, schaetzung: { eur: 30 } });
  });

  it("② bis : le Mitarbeiter ne réécrit pas sa ligne archivée (sa part ne l'écrit pas : le serveur garde la valeur)", async () => {
    await code(als(neu, "ma", async () => {
      const t = (await neu.query("select public.app_state_eigen_lesen($1) w", [KEY])).rows[0].w;
      const w = JSON.parse(t.value);
      w.wochenArchiv = [{ ...w.wochenArchiv[0], ausgezahlt: 0 }];
      await neu.query("select public.app_state_eigen_schreiben($1, $2, $3)", [KEY, JSON.stringify(w), t.version]);
    }));
    expect((await voll(neu)).wochenArchiv.find((e) => e.id === E_A.id).ausgezahlt).toBe(25);
  });

  it("③ AUS : la Leitung peut encore effacer une semaine archivée (hier, à l'identique)", async () => {
    expect(await leitungSchreibt(neu, { ...FUEL, wochenArchiv: [E_B] })).toBe("ok");
    expect((await voll(neu)).wochenArchiv.map((e) => e.id)).toEqual([E_B.id]);
    await zuruecksetzen(neu);
  });

  it("④ AN : la semaine archivée effacée ou changée est remise ; une entrée neuve passe ; rien n'est refusé", async () => {
    await schalter(neu, "an");
    const E_C = { id: "KW46|anna-a", weekTag: "KW46", maId: "anna-a", ausgezahlt: 7 };
    expect(await leitungSchreibt(neu, { ...FUEL, wochenArchiv: [{ ...E_B, ausgezahlt: 0 }, E_C] })).toBe("ok");
    const w = await voll(neu);
    expect(w.wochenArchiv).toEqual([E_A, E_B, E_C]);
    // « ein » n'allume pas
    await zuruecksetzen(neu); await schalter(neu, "ein");
    expect(await leitungSchreibt(neu, { ...FUEL, wochenArchiv: [] })).toBe("ok");
    expect((await voll(neu)).wochenArchiv).toEqual([]);
  });
});
