// 06.11.2026 · lot lohn-buero (L-B4) — migration 20261107155000 : `mitarbeiter[].vertragVerlauf`
// s'écrit avec le droit de `vertrag` (lohn.write, E1). Rouge sans la migration (LOHNBUERO_OHNE=1) :
// lohn change le contrat ET sa date d'une fiche chantier → la date est écartée. Les autres profils :
// comme `vertrag` (r32 : master, chefin, lohn). MA-Konto (anna) : refusé.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen, aendern } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE, ok, abgewiesen } from "../w4/_r32.js";

const MIGRATION = "20261107155000_lohn_buero_vertrag_verlauf_recht.sql";
const OHNE = globalThis.process?.env?.LOHNBUERO_OHNE === "1";
const SD = () => ({
  firma: "Josan", schreibrechte: {},
  mitarbeiter: [
    { id: "anna-a", name: "Anna  Arndt", email: "anna@test", tel: "1", vertrag: "werkstudent_80" },
    { id: "bert-b", name: "Bert Brandt", email: "bert@test", tel: "2", vertrag: "werkstudent_80" },
  ],
  austritte: {},
});
const WECHSEL = (s) => ({ ...s, mitarbeiter: s.mitarbeiter.map((m) => (m.id === "bert-b"
  ? { ...m, vertrag: "vollzeit_168", vertragVerlauf: [{ bis: "2026-10-31", vertrag: "werkstudent_80" }] } : m)) });
const HALTEN = ["master", "chefin", "lohn"];

let db;
beforeAll(async () => { db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe(`app:stammdaten · Vertragsart datée${OHNE ? " (OHNE Migration)" : ""}`, () => {
  for (const p of [...PROFILE, "anna"]) {
    const soll = HALTEN.includes(p);
    it(`${p} · Vertragswechsel mit Datum → ${soll ? "passe, Verlauf compris" : "refusé"}`, async () => {
      await setzen(db, "app:stammdaten", SD());
      const r = await aendern(db, p, "app:stammdaten", WECHSEL);
      if (!soll) {
        if (r.ok) expect((await lesen(db, "app:stammdaten")).value).toEqual(SD());
        else abgewiesen(r, p);
        expect((await lesen(db, "app:stammdaten")).value).toEqual(SD());
        return;
      }
      ok(r, p);
      expect((await lesen(db, "app:stammdaten")).value).toEqual(WECHSEL(SD()));
    });
  }
});
