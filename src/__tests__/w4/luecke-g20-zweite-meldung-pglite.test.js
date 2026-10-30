// ============================================================
//  LÜCKE G20 (Audit 24 #1) · DIE ZWEITE MELDUNG ERGÄNZT DEN FALL — AUCH AM
//  SERVER.
//
//  `nichtkonformitaeten.js` (erfassen, herkunft „meldung“, Zwilling offen)
//  hängt an einen FREMDEN Eintrag `ergaenzungen: [...alt, { von, rolle, am,
//  beschreibung, ref }]` an (Inhaber R3.3, Punkt 5). Keine Teilregel
//  (`nichtkonformitaet*`) und nicht die MA-Regel erlaubten diesen Teil: nur
//  `sicherung` (config.write) kam durch. Die Migration
//  20261031110100 erlaubt NUR das Anhängen: nichts entfernen, nichts ändern,
//  der neue Eintrag trägt `von` und `am` (beim Mitarbeiter: den EIGENEN Namen).
//  Kein Recht wird vergeben oder entzogen; die Regel gilt für die Halter von
//  `nichtkonformitaet_melden`, wie das Erfassen.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, aendern as restAendern, eigenAendern, U } from "./_ma-schreiben.js";

const aendern = async (db, wer, key, fn) => {
  const r = await restAendern(db, wer, key, fn);
  return r.code === "0ROWS" ? eigenAendern(db, wer, key, fn) : r;
};
const K = "state:nichtkonformitaeten";
const PROFILE = ["qm", "einsatzleiter", "fuhrpark", "chefin"];
let db;
const ok = (r, wer) => expect(r, `${wer} : ${r.message}`).toMatchObject({ ok: true });
const nein = (r, wer) => { expect(r.ok, `${wer} hätte abgelehnt werden müssen`).toBe(false); expect(r.code).toBe("42501"); };

const NK = () => [{ id: "NK-1", titel: "Kabel offen", erfasstVon: "Lili Lang", erfasstRolle: "mitarbeiter",
  herkunft: { art: "meldung", ref: null }, ziel: { art: "baustelle", id: "A-1" }, beschreibung: "Kabel liegt offen",
  bewertung: null, ursache: null, abschluss: null, massnahmen: [],
  ergaenzungen: [{ von: "Otto Ost", rolle: "einsatzleiter", am: "2026-10-30T08:00:00Z", beschreibung: "auch am Tor", ref: null }] }];
const ergaenzt = (e) => (l) => l.map((n) => (n.id === "NK-1" ? { ...n, ergaenzungen: [...(n.ergaenzungen || []), e] } : n));
const E = (von, rolle) => ({ von, rolle, am: "2026-10-30T09:00:00Z", beschreibung: "Absperrung fehlt", ref: null });

beforeAll(async () => {
  db = await baseAufbauen();
  let i = 10;
  for (const d of PROFILE) {
    const id = `00000000-0000-4000-8000-0000000c2c${i++}`;
    U[d] = id;
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${d}@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3)", [id, `${d}@test`, d]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("G20 · Dispo-Profile mit nichtkonformitaet_melden", () => {
  for (const wer of ["qm", "einsatzleiter", "fuhrpark"]) {
    it(`${wer} hängt eine Ergänzung an einen fremden Fall an → passt`, async () => {
      await setzen(db, K, NK());
      ok(await aendern(db, wer, K, ergaenzt(E("Pia Prüf", wer))), wer);
      const v = (await lesen(db, K)).value;
      expect(v[0].ergaenzungen.map((e) => e.von)).toEqual(["Otto Ost", "Pia Prüf"]);
    });
  }
  it("nur anhängen: ändern, entfernen, ohne `von`, oder zugleich die Beschreibung → abgelehnt", async () => {
    await setzen(db, K, NK());
    nein(await aendern(db, "einsatzleiter", K, (l) => l.map((n) => ({ ...n, ergaenzungen: [{ ...n.ergaenzungen[0], beschreibung: "anders" }] }))), "ändern");
    nein(await aendern(db, "einsatzleiter", K, (l) => l.map((n) => ({ ...n, ergaenzungen: [] }))), "entfernen");
    nein(await aendern(db, "einsatzleiter", K, ergaenzt({ am: "t", beschreibung: "anonym" })), "ohne von");
    nein(await aendern(db, "einsatzleiter", K, (l) => ergaenzt(E("Pia Prüf", "einsatzleiter"))(l).map((n) => ({ ...n, beschreibung: "überschrieben" }))), "Beschreibung");
    nein(await aendern(db, "fuhrpark", K, (l) => l.map((n) => ({ ...n, bewertung: "gering" }))), "bewerten bleibt QM");
    expect((await lesen(db, K)).value).toEqual(NK());
  });
  it("Sicherung (config.write) unverändert frei", async () => {
    await setzen(db, K, NK());
    ok(await aendern(db, "chefin", K, () => []), "chefin");
  });
});

describe("G20 · Mitarbeiter (Regel trg_15)", () => {
  it("die eigene Ergänzung → passt; im Namen eines anderen → abgelehnt; fremde ändern → abgelehnt", async () => {
    await setzen(db, K, NK());
    ok(await aendern(db, "anna", K, ergaenzt(E("Anna Arndt", "mitarbeiter"))), "anna");
    nein(await aendern(db, "anna", K, ergaenzt(E("Bert Brandt", "mitarbeiter"))), "anna als bert");
    nein(await aendern(db, "anna", K, (l) => l.map((n) => ({ ...n, ergaenzungen: n.ergaenzungen.slice(1) }))), "anna entfernt");
    nein(await aendern(db, "anna", K, ergaenzt({ rolle: "mitarbeiter", am: "t", beschreibung: "anonym" })), "anna ohne von");   // Prüfer LDOK : name:von allein ließ ein fehlendes `von` durch
    const v = (await lesen(db, K)).value;
    expect(v[0].ergaenzungen.map((e) => e.von)).toEqual(["Otto Ost", "Anna Arndt"]);
  });
});
