// ============================================================
//  AUDIT PAIE (06.11.2026) · volet RESTE ② — un rôle SANS lohn.betraege_lesen
//  lit-il des € par personne dans state:bueroabschluss ou par state:dokumentationen ?
//  Règle : QCM C3 b (Inhaber 30.10) + 20261027040400 : le € par personne ne se
//  lit que par lohn.betraege_lesen (master, chefin, lohn) ; le MA ne voit aucun €.
//  ① bueroabschluss : la photo écrite par buero.js#bueroSchnappschuss porte
//    jeMitarbeiter[].ausgleich (€, LN-ABGLEICH) ; la projection (QCM C3,
//    20261031138200) ne retire que betrag et brutto.
//  ② dokumentationen : la pièce archivée d'une Mitarbeiter-Chronik AVEC montants
//    (Brutto de la personne, buecher/mitarbeiter.js:52) ; app_state_datei_urteil
//    ne garde que abteilungId = 'lohn'.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base, PROFILE } from "../../../../__tests__/w4/_r32.js";
import { setzen, U } from "../../../../__tests__/w4/_ma-schreiben.js";
import { bueroSchnappschuss } from "../../buero.js";

const MONAT = "2026-10";
const SD = { mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bert-b", name: "Bert Brandt" }] };
const foto = bueroSchnappschuss({ "anna-a": { stunden: 160, betrag: 3111.11, ausgleich: 345.67 }, "bert-b": { stunden: 80, betrag: 1222.22 } }, SD, MONAT);
const BUERO = { [MONAT]: { monat: MONAT, status: "geschlossen", von: "Lohnbüro", ts: "2026-11-02T10:00:00Z", schnappschuss: foto } };
const PRO_PERSON = /3111\.11|1222\.22|345\.67/g;

const DOK_ID = "doku-audit-chronik-1";
const DOKU = { eintraege: [{ id: "e1", nummer: "DOK-2026-MA-0001", version: 1, abteilungId: "mitarbeiter", fokus: "Anna Arndt", variante: "",
  betraege: true, dateiId: DOK_ID, dateiName: "Chronik.pdf", erstelltAm: "2026-11-02T10:00:00Z", erstelltVon: { name: "GF", rolle: "Geschäftsführung" } },
  { id: "e2", nummer: "DOK-2026-UN-0001", version: 1, abteilungId: "unternehmen", variante: "", betraege: true, dateiId: "doku-audit-unternehmen-1", dateiName: "Unternehmensbuch.pdf", erstelltAm: "2026-11-02T10:00:00Z" },
  { id: "e3", nummer: "DOK-2026-LO-0001", version: 1, abteilungId: "lohn", variante: "", betraege: true, dateiId: "doku-audit-lohn-1", dateiName: "Lohnbuch.pdf", erstelltAm: "2026-11-02T10:00:00Z" }], zaehler: {} };
const DATEI = { name: "Chronik.pdf", type: "application/pdf", data: "data:application/pdf;base64,QnJ1dHRvIDMxMTEsMTEg4oKs", inhalt: "Brutto 3111,11 €" };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const liest = (sub, rolle, key) => als(sub, rolle, async () => {
  const z = await q("select value from public.app_state where key = $1", [key]);
  if (z.length) return String(z[0].value);
  try { const p = (await q("select public.app_state_eigen_lesen($1) r", [key]))[0].r; return p ? String(p.value) : ""; } catch { return ""; }
});
const BETRAEGE = ["master", "chefin", "lohn"];

beforeAll(async () => {
  db = await r32Base();
  await setzen(db, "state:bueroabschluss", BUERO);
  await setzen(db, "state:dokumentationen", DOKU);
  await setzen(db, "file:" + DOK_ID, DATEI);
  await setzen(db, "file:doku-audit-unternehmen-1", DATEI);
  await setzen(db, "file:doku-audit-lohn-1", DATEI);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUDIT reste ② · € par personne hors lohn.betraege_lesen", () => {
  it("témoin : la photo Büro porte ausgleich par personne", () => {
    expect(foto.lohn.jeMitarbeiter.find((j) => j.maId === "anna-a").ausgleich).toBe(345.67);
  });
  it("① state:bueroabschluss : aucun profil sans lohn.betraege_lesen ne lit un € par personne", async () => {
    const gesehen = {};
    for (const p of [...PROFILE.filter((x) => !BETRAEGE.includes(x)), "anna"]) {
      const v = await liest(U[p], p === "anna" ? "mitarbeiter" : p, "state:bueroabschluss");
      const m = v.match(PRO_PERSON) || [];
      if (m.length) gesehen[p] = m;
    }
    expect(gesehen).toEqual({});
  }, 120000);
  it("② file:doku- d'une Mitarbeiter-Chronik avec montants : illisible sans lohn.betraege_lesen", async () => {
    const gesehen = {};
    for (const p of [...PROFILE.filter((x) => !BETRAEGE.includes(x)), "anna"]) {
      const idx = await liest(U[p], p === "anna" ? "mitarbeiter" : p, "state:dokumentationen");
      const v = await liest(U[p], p === "anna" ? "mitarbeiter" : p, "file:" + DOK_ID);
      if (/3111/.test(v)) gesehen[p] = { index: idx.includes(DOK_ID) };
    }
    expect(gesehen).toEqual({});
  }, 120000);
  it("②b file:doku- de l'Unternehmensbuch avec montants : illisible pour l'EL et le TL", async () => {
    const r = {};
    for (const p of ["einsatzleiter", "teamleiter"]) r[p] = /3111/.test(await liest(U[p], p, "file:doku-audit-unternehmen-1"));
    expect(r).toEqual({ einsatzleiter: false, teamleiter: false });
  }, 120000);
  it("témoin : le Lohnbuch (abteilungId lohn) est bien fermé à l'EL et au TL", async () => {
    for (const p of ["einsatzleiter", "teamleiter"]) expect(await liest(U[p], p, "file:doku-audit-lohn-1"), p).not.toMatch(/3111/);
  }, 120000);
  it("témoin : lohn lit les deux", async () => {
    expect(await liest(U.lohn, "lohn", "state:bueroabschluss")).toMatch(/345\.67/);
    expect(await liest(U.lohn, "lohn", "file:" + DOK_ID)).toMatch(/3111/);
  }, 120000);
});
