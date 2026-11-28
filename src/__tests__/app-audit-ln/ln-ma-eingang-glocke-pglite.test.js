// ============================================================
//  AUDIT APP · LOT LN (28.11.2026) — LE DÉPÔT DU MITARBEITER SONNE CHEZ LE LN-MANAGEMENT.
//  Circuit : écran MA (MaPlan.upLn / « digital erfasst ») → state:ln (rec quelle « mitarbeiter »)
//  → cloche « ln-eingereicht:<clé> » à dispo:lnb. Avant : aucune (le chemin MA ne passe pas par
//  lnRepository.einreichen) ; mesuré en prod : 0 ln_eingereicht depuis le 30.10, 8+ dépôts MA.
//  Migration 20261128210000 (trg_97_ln_ma_eingang_glocke), sous read_from["ln:ma_eingang_glocke_1128"] = "an".
//  Rouge avant : sans la migration, « clé AN » ne trouve aucune cloche.
//  PGlite + toutes les migrations (w4/_ma-schreiben.js). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, aendern, lesen } from "../w4/_ma-schreiben.js";

const LNB = "00000000-0000-4000-8000-0000000a4a09";
const zelle = (name, id) => ["Sakra", name, "", "", id, ""];
const leer = () => ["", "", "", ""];
const WOCHE = {
  tag: "KW47", monday: "2026-11-16T00:00:00.000Z",
  blocks: [{ a: "Baustelle A", rn: "", t: ["", "A", "A", "A", "", "", ""], d: [], m: [],
    p: [[leer(), zelle("Anna Arndt", "anna-a"), zelle("Anna Arndt", "anna-a"), zelle("Anna Arndt", "anna-a"), leer(), leer(), leer()]] }],
};
const K = "state:ln";
const meta = (ts, fileId = "f-1") => ({ st: "hochgeladen", fileId, fname: "ln.pdf", wer: "Anna Arndt", quelle: "mitarbeiter", baustelle: "A", von: "2026-11-17", bis: "2026-11-18", tage: [1, 2], ts });

async function welt() {
  const db = await baseAufbauen();
  await db.query("insert into auth.users (id, email) values ($1, 'lnb@test')", [LNB]);
  await db.query("insert into public.profiles (id, email, role, drole, aktiv) values ($1, 'lnb@test', 'disposition', 'lnb', true)", [LNB]);
  await setzen(db, "plan:week:KW47", WOCHE);
  await setzen(db, K, {});
  return db;
}
const schalter = (db, wert) => db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value",
  [JSON.stringify({ "ln:ma_eingang_glocke_1128": wert })]);
const glocken = async (db) => (await db.query("select quelle_id, typ, titel, text, ziel from public.notifications where empfaenger_id = $1 and quelle_id like 'ln-eingereicht:%' order by quelle_id", [LNB])).rows;

let db;
beforeAll(async () => { db = await welt(); }, 1200000);
afterAll(async () => { if (db) await db.close(); });

describe("dépôt MA → cloche du LN-Management", () => {
  it("clé AUS : rien ne sonne (comportement d'aujourd'hui)", async () => {
    const r = await aendern(db, "anna", K, (m) => ({ ...(m || {}), "KW47|0|3": { st: "digital", wer: "Anna Arndt", quelle: "mitarbeiter", ts: "2026-11-19T20:00:00Z" } }), {});
    expect(r.ok, JSON.stringify(r)).toBe(true);
    expect(await glocken(db)).toEqual([]);
  });
  it("clé AN : un dépôt de deux jours = UNE cloche, sur le premier jour, avec le chantier et la date", async () => {
    await schalter(db, "an");
    const r = await aendern(db, "anna", K, (m) => ({ ...(m || {}), "KW47|0|1": meta("2026-11-17T18:00:00Z"), "KW47|0|2": meta("2026-11-17T18:00:00Z") }), {});
    expect(r.ok, JSON.stringify(r)).toBe(true);
    const g = await glocken(db);
    expect(g.map((x) => x.quelle_id)).toEqual(["ln-eingereicht:KW47|0|1"]);
    expect(g[0].typ).toBe("ln_eingereicht");
    expect(g[0].text).toContain("A · 17.11.2026");
    expect(g[0].ziel).toMatchObject({ view: "ln", weekTag: "KW47", bi: 0, tag: 1, lnKey: "KW47|0|1" });
    expect((await lesen(db, K)).value["KW47|0|1"].st).toBe("hochgeladen");
  });
  it("clé AN : la même écriture rejouée (rien de neuf) ne sonne pas une seconde fois", async () => {
    const vor = await db.query("select created_at from public.notifications where quelle_id = 'ln-eingereicht:KW47|0|1'");
    const r = await aendern(db, "anna", K, (m) => ({ ...(m || {}), "KW47|0|3": { st: "digital", wer: "Anna Arndt", quelle: "mitarbeiter", ts: "2026-11-19T20:00:00Z" } }), {});
    expect(r.ok).toBe(true);
    const nach = await db.query("select created_at from public.notifications where quelle_id = 'ln-eingereicht:KW47|0|1'");
    expect(nach.rows).toEqual(vor.rows);
  });
  it("clé AN : la correction après refus sonne « korrigiert — 2. Prüfung »", async () => {
    await setzen(db, K, { ...(await lesen(db, K)).value, "KW47|0|2": { st: "abgelehnt", wer: "Anna Arndt", quelle: "mitarbeiter", fileId: "f-1", anzahlAblehnungen: 1, pruefer: "LNB", pruefTs: "2026-11-18T08:00:00Z" } });
    const r = await aendern(db, "anna", K, (m) => ({ ...(m || {}), "KW47|0|2": { ...meta("2026-11-18T19:00:00Z", "f-2"), tage: [2] } }), {});
    expect(r.ok, JSON.stringify(r)).toBe(true);
    const g = (await glocken(db)).find((x) => x.quelle_id === "ln-eingereicht:KW47|0|2");
    expect(g && g.typ).toBe("ln_korrigiert");
    expect(g.titel).toBe("Leistungsnachweis korrigiert — 2. Prüfung");
  });
  it("une écriture hors session (service) ne sonne pas", async () => {
    await setzen(db, K, { ...(await lesen(db, K)).value, "KW47|0|5": meta("2026-11-21T10:00:00Z", "f-9") });
    expect((await glocken(db)).some((x) => x.quelle_id === "ln-eingereicht:KW47|0|5")).toBe(false);
  });
});
