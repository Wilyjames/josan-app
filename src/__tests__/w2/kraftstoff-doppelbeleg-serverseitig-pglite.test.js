// ============================================================
//  27.10.2026 — ORDRE DU INHABER (R3.2), SERVERSEITIG. Migration
//  20261027120000 : un Tankbeleg certainement déjà envoyé est refusé par la
//  base elle-même, même quand l'écriture de 'state:fuelreq' contourne le
//  client — et seule une libération posée par qui tient
//  `kraftstoff.doppelbeleg_freigeben` laisse passer un vrai second Beleg.
//  Ce banc joue toutes les migrations sur PGlite, pose des Belege dans
//  'state:fuelreq', puis écrit comme le client (upsert).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { createHash } from "node:crypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const BILD = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const ANDERS = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const sha = (d) => createHash("sha256").update(Buffer.from(d.split(",")[1], "base64")).digest("hex");
const KM = "00000000-0000-4000-8000-00000000d0b1";
const MA = "00000000-0000-4000-8000-00000000d0b2";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setze = (key, wert) => q(`insert into public.app_state (key, value) values ($1, $2)
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
const fuel = async () => JSON.parse((await q("select value from public.app_state where key = 'state:fuelreq'"))[0]?.value || "{}");
const als = (sub) => q("select set_config('request.jwt.claims', $1, false)", [sub ? JSON.stringify({ sub, role: "authenticated" }) : ""]);
async function fehler(p) { try { await p; } catch (e) { return e; } return null; }

const ticket = (x = {}) => ({ datum: "2026-10-20", station: "Shell Speyer", betrag: 62.4, menge: 35.2, ticketNr: "R-1", unsicher: [], ...x });
const B1 = { id: "b1", transaktionId: "tx1", dateiId: "f-1", dateien: ["f-1"], dateienSha256: [sha(BILD)], belegBetrag: 62.4,
  ocrTickets: [ticket()], kmStand: 12000, status: "eingereicht", createdAt: "2026-10-20T08:00:00.000Z" };
const neu = (x) => ({ id: "b2", transaktionId: "tx2", dateiId: "f-2", dateien: ["f-2"], belegBetrag: 40, ocrTickets: [], kmStand: null,
  status: "eingereicht", createdAt: "2026-10-27T08:00:00.000Z", ...x });

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.exec(`
    insert into auth.users (id, email) values ('${KM}', 'km@beispiel.de'), ('${MA}', 'ma@beispiel.de') on conflict do nothing;
    insert into public.profiles (id, email, role, drole, droles, aktiv) values
      ('${KM}', 'km@beispiel.de', 'disposition', 'kraftstoff', '{}', true),
      ('${MA}', 'ma@beispiel.de', 'mitarbeiter', null, '{}', true) on conflict (id) do nothing;
    update public.profiles set mitarbeiter_id = 'ma-1' where id = '${MA}';`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

beforeEach(async () => {
  await als(null);
  await q("delete from public.app_state where key = 'state:fuelreq' or key like 'file:%'");
  await setze("file:f-1", { name: "a.png", data: BILD });
  await setze("file:f-2", { name: "b.png", data: BILD });
  await setze("file:f-3", { name: "c.png", data: ANDERS });
  await setze("state:fuelreq", { anfragen: [{ id: "a1", maId: "ma-0" }, { id: "a2", maId: "ma-1" }],
    transaktionen: [{ id: "tx1", anfrageId: "a1" }, { id: "tx2", anfrageId: "a2" }],
    belege: [B1, { id: "b-fehlt", transaktionId: "tx2", status: "fehlt" }] });
});

describe("trg_11_tankbeleg_doppel — der Server lässt keinen Beleg zweimal herein", () => {
  it("das Recht ist geseedet, für die Rollen, die Kraftstoff bearbeiten", async () => {
    const r = (await q("select rolle::text from public.role_permissions where permission = 'kraftstoff.doppelbeleg_freigeben' order by 1")).map((x) => x.rolle);
    const b = (await q("select rolle::text from public.role_permissions where permission = 'kraftstoff.bearbeiten' order by 1")).map((x) => x.rolle);
    expect(r).toEqual(b);
    expect(r).toContain("kraftstoff");
  });

  it("dieselben Bytes unter neuer Datei, ohne Client-Empreinte : 23514 — der Server rechnet selbst", async () => {
    const S = await fuel();
    const e = await fehler(setze("state:fuelreq", { ...S, belege: [B1, neu()] }));
    expect(e && e.code).toBe("23514");
    expect(String(e.message)).toMatch(/bereits eingereicht/);
    expect(String(e.detail)).toMatch(/b2 → b1 \(datei\)/);
    expect((await fuel()).belege.map((b) => b.id), "nichts geschrieben").toEqual(["b1", "b-fehlt"]);
  });

  it("die leere Kachel « fehlt » bekommt ihren Beleg : sie wird beurteilt", async () => {
    const S = await fuel();
    const e = await fehler(setze("state:fuelreq", { ...S, belege: [B1, neu({ id: "b-fehlt" })] }));
    expect(e && e.code).toBe("23514");
  });

  it("andere Bytes gehen durch", async () => {
    const S = await fuel();
    await setze("state:fuelreq", { ...S, belege: [B1, neu({ dateiId: "f-3", dateien: ["f-3"] })] });
    expect((await fuel()).belege).toHaveLength(2);
  });

  it("gleiches Ticket, gleicher Einkauf (OCR-Rundung), gleicher Kilometerstand : 23514 ; andere Uhrzeit : durch", async () => {
    const S = await fuel();
    const ohne = { dateiId: "f-3", dateien: ["f-3"] };
    for (const [x, rang] of [
      [{ ocrTickets: [ticket({ datum: "2026-10-21" })] }, "ticket"],
      [{ ocrTickets: [ticket({ ticketNr: null, betrag: 62.41, menge: 35.19 })] }, "einkauf"],
      [{ kmStand: 12000, belegBetrag: 62.4 }, "kmstand"],
    ]) {
      const e = await fehler(setze("state:fuelreq", { ...S, belege: [B1, neu({ ...ohne, ...x })] }));
      expect(e && e.code, rang).toBe("23514");
      expect(String(e.detail)).toContain(`(${rang})`);
    }
    await q("delete from public.app_state where key = 'state:fuelreq'");   // ein frischer Speicher : B1 mit gelesener Uhrzeit
    await setze("state:fuelreq", { ...S, belege: [{ ...B1, ocrTickets: [ticket({ ticketNr: null, uhrzeit: "08:12" })] }] });
    const S2 = await fuel();
    await setze("state:fuelreq", { ...S2, belege: [...S2.belege, neu({ ...ohne, ocrTickets: [ticket({ ticketNr: null, uhrzeit: "17:40" })] })] });
    expect((await fuel()).belege).toHaveLength(2);
  });

  it("Nachreichen : eine Seite mit den Bytes eines anderen Belegs, oder eine schon beigelegte Seite : 23514", async () => {
    const S = await fuel();
    await setze("state:fuelreq", { ...S, belege: [B1, neu({ dateiId: "f-3", dateien: ["f-3"] })] });
    const S2 = await fuel();
    const b2 = S2.belege.find((b) => b.id === "b2");
    let e = await fehler(setze("state:fuelreq", { ...S2, belege: S2.belege.map((b) => (b.id === "b2" ? { ...b2, dateien: ["f-3", "f-2"] } : b)) }));
    expect(e && e.code, "die Bytes von b1").toBe("23514");
    await setze("file:f-4", { name: "d.png", data: ANDERS });
    e = await fehler(setze("state:fuelreq", { ...S2, belege: S2.belege.map((b) => (b.id === "b2" ? { ...b2, dateien: ["f-3", "f-4"] } : b)) }));
    expect(e && e.code, "die eigene Seite noch einmal").toBe("23514");
  });

  it("Altlasten blockieren nicht : ein unveränderter Doppel und die Prüfung eines Doppels gehen durch", async () => {
    await q("alter table public.app_state disable trigger trg_11_tankbeleg_doppel");
    const S = await fuel();
    await setze("state:fuelreq", { ...S, belege: [B1, neu()] });
    await q("alter table public.app_state enable trigger trg_11_tankbeleg_doppel");
    const S2 = await fuel();
    await setze("state:fuelreq", { ...S2, bewegungen: [{ id: "x", betrag: -1 }] });
    await setze("state:fuelreq", { ...S2, belege: S2.belege.map((b) => (b.id === "b2" ? { ...b, status: "geprueft", betragFinal: 40 } : b)) });
    await setze("state:fuelreq", { ...S2, belege: S2.belege.map((b) => (b.id === "b2" ? { ...b, geloescht: true } : b)) });
    const S3 = await fuel();
    await setze("state:fuelreq", { ...S3, belege: S3.belege.map((b) => (b.id === "b2" ? { ...b, geloescht: false } : b)) });
    expect((await fuel()).belege.find((b) => b.id === "b2").geloescht, "aus dem Papierkorb zurück").toBe(false);
  });

  it("die Freigabe : der Mitarbeiter kann sie nicht setzen ; der Kraftstoff-Manager schon ; verbraucht wird sie vom Absender", async () => {
    const S = await fuel();
    const f = { id: "fr-1", schluessel: "tx:tx2", transaktionId: "tx2", gegenBelegId: "b1", grund: "zwei Tankungen", verbrauchtVon: null };
    await als(MA);
    const kachel = neu({ id: "b-fehlt" });
    let e = await fehler(setze("state:fuelreq", { ...S, doppelFreigaben: [{ ...f, verbrauchtVon: "b-fehlt" }], belege: [B1, kachel] }));
    expect(e && e.code).toBe("42501");
    await als(KM);
    await setze("state:fuelreq", { ...S, doppelFreigaben: [f] });
    await als(MA);
    const S2 = await fuel();
    e = await fehler(setze("state:fuelreq", { ...S2, doppelFreigaben: [{ ...f, grund: "anders" }] }));
    expect(e && e.code, "den Grund ändern ist ein Freigabe-Akt").toBe("42501");
    e = await fehler(setze("state:fuelreq", { ...S2, belege: [B1, kachel] }));
    expect(e && e.code, "ohne Verbrauch kein Durchlass").toBe("23514");
    await setze("state:fuelreq", { ...S2, doppelFreigaben: [{ ...f, verbrauchtVon: "b-fehlt", verbrauchtAm: "2026-10-27T09:00:00.000Z" }], belege: [B1, kachel],
      doppelVersuche: [{ id: "dv:tx:tx2:b1", transaktionId: "tx2", status: "offen" }] });
    expect((await fuel()).belege.map((b) => b.status)).toEqual(["eingereicht", "eingereicht"]);
    const S3 = await fuel();
    e = await fehler(setze("state:fuelreq", { ...S3, doppelFreigaben: [{ ...f, verbrauchtVon: "b9" }] }));
    expect(e && e.code, "eine verbrauchte Freigabe wandert nicht weiter").toBe("42501");
    e = await fehler(setze("state:fuelreq", { ...S3, doppelVersuche: [{ id: "dv:tx:tx1:b2", transaktionId: "tx1", status: "offen" }] }));
    expect(e && e.code, "der Versuch einer fremden Transaktion").toBe("42501");
  });

  it("ohne Konto (Dienst, Migration) wird keine Freigabe verlangt — und ein leerer Speicher nimmt alles", async () => {
    await q("delete from public.app_state where key = 'state:fuelreq'");
    await setze("state:fuelreq", { belege: [B1, neu()] });
    expect((await fuel()).belege).toHaveLength(2);
  });
});
