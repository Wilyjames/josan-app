// ============================================================
//  K3-FIX-BEISEITE · 29.10.2026 — state:notifv2 : die Glocke bietet
//  « ⏰ Erinnerung » genau dort an, wo der Server die Frist annimmt.
//
//  `kv.erinnern` (notifications/repository.js) setzt `deadline` auf DEM
//  Eintrag in state:notifv2. Der Mitarbeiter darf nur seine eigenen Einträge
//  ändern (`gleich:an=ma:{id}`, 20261027035900) — ein Rundruf (ma:*) oder
//  eine Konto-Glocke (konto:) ist für ihn FREMD : 42501, Warteschlange,
//  Papierkorb (Prod 28.10 14:14). Die Bank misst beide Seiten zusammen :
//  angeboten (logic.js) ⇔ angenommen (Server, PGlite).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, aendern, lesen, U } from "../w4/_ma-schreiben.js";
import { aktionenFuer, erinnerungMarkieren } from "../../modules/notifications/logic.js";

let db;
beforeAll(async () => { db = await baseAufbauen(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

const FRIST = "2026-10-29T20:00:00.000Z";
const snooze = (l) => l.map((n) => (n.id === "x-1" ? { ...n, deadline: FRIST } : n));
const FAELLE = [
  { wer: "anna", who: { art: "ma", id: "anna-a", kontoId: U.anna }, an: "ma:anna-a" },
  { wer: "anna", who: { art: "ma", id: "anna-a", kontoId: U.anna }, an: "ma:*" },
  { wer: "anna", who: { art: "ma", id: "anna-a", kontoId: U.anna }, an: `konto:${U.anna}` },
  { wer: "anna", who: { art: "ma", id: "anna-a", kontoId: U.anna }, an: "dispo:plan" },
  { wer: "dispo", who: { art: "dispo", drole: "einsatzleiter" }, an: "dispo:einsatzleiter" },
  { wer: "dispo", who: { art: "dispo", drole: "einsatzleiter" }, an: "dispo" },
];

describe("angeboten ⇔ angenommen", () => {
  for (const f of FAELLE) {
    it(`${f.wer} · Glocke an ${f.an}`, async () => {
      expect(typeof erinnerungMarkieren, "logic.js : erinnerungMarkieren fehlt").toBe("function");
      const n = { id: "x-1", an: f.an, typ: "nachricht", titel: "T" };
      await setzen(db, "state:notifv2", [n]);
      const r = await aendern(db, f.wer, "state:notifv2", snooze);
      const angenommen = !!r.ok;
      if (!angenommen) expect(r.code).toBe("42501");
      const angeboten = aktionenFuer(erinnerungMarkieren([n], f.who)[0]).some((a) => a.kind === "snooze");
      expect(angeboten, `angeboten=${angeboten}, Server=${angenommen} (${r.message || "ok"})`).toBe(angenommen);
      const nachher = (await lesen(db, "state:notifv2")).value.find((x) => x.id === "x-1");
      expect(nachher.deadline || null).toBe(angenommen ? FRIST : null);
    });
  }
});
