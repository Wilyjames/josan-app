// ============================================================
//  M2.chef-serveur-2 11.11.2026 — AUDIT-1111 Flotte W-04, Migration 20261111429400.
//  Schalter read_from["kraftstoff.beleg_geldfelder_fest"] (AUS = heute).
//  Der Mitarbeiter (Anna) schreibt über seine Part (app_state_eigen_schreiben),
//  wie der Client ; der Kraftstoff-Manager (Konto « km », drole kraftstoff)
//  schreibt den ganzen Wert. PGlite, alle Migrationen.
//  DATEN ERFUNDEN.
// ============================================================
import { it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, aendern, eigenAendern, U } from "../w4/_ma-schreiben.js";

const K = "state:fuelreq";
const SCHALTER = "kraftstoff.beleg_geldfelder_fest";
let db;

const schalter = async (an) => {
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
  await db.query(an ? `update public.app_config set value = value || jsonb_build_object($1::text, 'ein') where key = 'read_from'`
    : `update public.app_config set value = value - $1::text where key = 'read_from'`, [SCHALTER]);
};
const START = () => ({
  anfragen: [
    { id: "an-a", maId: "anna-a", name: "Anna Arndt", status: "beleg_erhalten", betragFreigegeben: 50 },
    { id: "an-b", maId: "anna-a", name: "Anna Arndt", status: "angenommen", betragFreigegeben: 40 },
    { id: "an-c", maId: "bert-b", name: "Bert Brandt", status: "beleg_erhalten", betragFreigegeben: 30 },
  ],
  transaktionen: [{ id: "tx-a", anfrageId: "an-a", betrag: 50 }, { id: "tx-b", anfrageId: "an-b", betrag: 40 }, { id: "tx-c", anfrageId: "an-c", betrag: 30 }],
  belege: [
    { id: "bl-a", transaktionId: "tx-a", status: "eingereicht", dateiId: "f1", dateien: ["f1"], belegBetrag: 30,
      betragGesendet: 50, betragAusgezahlt: 50, verbuchtDifferenz: -20, createdAt: "2026-11-10T08:00:00Z" },
    { id: "bl-b", transaktionId: "tx-b", dateiId: null, belegBetrag: null, betragGesendet: 40, betragAusgezahlt: 40,
      status: "fehlt", erinnerungsStufe: 2, letzteErinnerungAm: "2026-11-10T09:00:00Z", createdAt: "2026-11-09T08:00:00Z", verbuchtDifferenz: 0 },
    { id: "bl-c", transaktionId: "tx-c", status: "eingereicht", dateiId: "f3", dateien: ["f3"], belegBetrag: 30,
      betragGesendet: 30, betragAusgezahlt: 30, verbuchtDifferenz: 0 },
  ],
  bewegungen: [{ id: "bw-1", maId: "anna-a", betrag: -20, grund: "tankbeleg_differenz", refId: "bl-a" }],
  konten: {}, chats: [], rueckzahlungen: [], belegverluste: [], lohnabzuege: [], doppelVersuche: [], doppelFreigaben: [],
});
const beleg = async (id) => (await lesen(db, K)).value.belege.find((b) => b.id === id);
const mapBeleg = (s, id, f) => ({ ...s, belege: s.belege.map((b) => (b.id === id ? f(b) : b)) });
/** Le dépôt du client (belegEinreichen, repository.js:727-768) sur la case « fehlt » bl-b. */
const einreichen = (s, { betrag = 35, ueber = {}, bw = null } = {}) => {
  const basis = 40; const diff = Math.round((betrag - basis) * 100) / 100;
  const b = { id: "bl-b", transaktionId: "tx-b", dateiId: "f9", dateien: ["f9"], belegBetrag: betrag, betragGesendet: 40, betragAusgezahlt: basis,
    ocrBetrag: null, ocrStatus: null, ocrTickets: [], ocrNichtGelesen: [], status: "eingereicht", createdAt: "2026-11-11T08:00:00Z",
    dateienSha256: [], clientRequestId: null, doppelFreigabeId: null, verbuchtDifferenz: Math.min(diff, 0),
    baustellen: [], trajektReal: "", kmStand: null, tankstelle: "", ...ueber };
  return { ...s,
    belege: [...s.belege.filter((x) => x.transaktionId !== "tx-b"), b],
    anfragen: s.anfragen.map((a) => (a.id === "an-b" ? { ...a, status: "beleg_erhalten" } : a)),
    bewegungen: diff < 0 ? [...s.bewegungen, { id: "bw-b", maId: "anna-a", betrag: bw == null ? diff : bw, grund: "tankbeleg_differenz", refId: "bl-b", notiz: null, createdAt: "2026-11-11T08:00:00Z" }] : s.bewegungen };
};

beforeAll(async () => {
  db = await baseAufbauen();
  U.km = "00000000-0000-4000-8000-0000000a7f90";   // Kraftstoff-Manager (drole kraftstoff : schreiben.kraftstoff, kraftstoff.bearbeiten)
  await db.query("insert into auth.users (id, email) values ($1, 'km-w04@test')", [U.km]);
  await db.query("insert into public.profiles (id, email, role, drole) values ($1, 'km-w04@test', 'disposition', 'kraftstoff')", [U.km]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

it("AUS (heute, rouge de l'audit) : Anna réécrit verbuchtDifferenz / betragAusgezahlt de son Beleg — accepté", async () => {
  await schalter(false); await setzen(db, K, START());
  const r = await eigenAendern(db, "anna", K, (s) => mapBeleg(s, "bl-a", (b) => ({ ...b, verbuchtDifferenz: -40, betragAusgezahlt: 70 })));
  expect(r.ok).toBe(true);
  const b = await beleg("bl-a");
  expect([b.verbuchtDifferenz, b.betragAusgezahlt]).toEqual([-40, 70]);
});

it("EIN : la même réécriture est refusée (42501), rien n'est écrit", async () => {
  await schalter(true); await setzen(db, K, START());
  const r = await eigenAendern(db, "anna", K, (s) => mapBeleg(s, "bl-a", (b) => ({ ...b, verbuchtDifferenz: -40, betragAusgezahlt: 70 })));
  expect(r.ok).toBe(false); expect(r.code).toBe("42501");
  const b = await beleg("bl-a");
  expect([b.verbuchtDifferenz, b.betragAusgezahlt]).toEqual([-20, 50]);
});

it("EIN : chaque champ du Kraftstoff-Manager seul est refusé (verbucht, ausgezahlt, gesendet, geprueftAm, erinnerungsStufe, statut d'un Beleg geprüft)", async () => {
  await schalter(true);
  const faelle = [
    (b) => ({ ...b, verbuchtDifferenz: -40 }),
    (b) => ({ ...b, betragAusgezahlt: 70 }),
    (b) => ({ ...b, betragGesendet: 70 }),
    (b) => ({ ...b, geprueftAm: "2026-11-11T10:00:00Z", geprueftVon: "Anna" }),
    (b) => ({ ...b, erinnerungsStufe: 1 }),
    (b) => { const x = { ...b }; delete x.betragAusgezahlt; return x; },
  ];
  for (const f of faelle) {
    await setzen(db, K, START());
    const r = await eigenAendern(db, "anna", K, (s) => mapBeleg(s, "bl-a", f));
    expect(r.code).toBe("42501");
  }
  const st = START(); st.belege[0] = { ...st.belege[0], status: "geprueft", geprueftVon: "KM", geprueftAm: "2026-11-10T12:00:00Z" };
  await setzen(db, K, st);
  const r = await eigenAendern(db, "anna", K, (s) => mapBeleg(s, "bl-a", (b) => ({ ...b, status: "eingereicht", geprueftVon: null, geprueftAm: null })));
  expect(r.code).toBe("42501");
  expect((await beleg("bl-a")).status).toBe("geprueft");
});

it("EIN · témoin : dépôt normal d'Anna sur la case « fehlt » (Beleg 35 € pour 40 € envoyés, dette −5 €) — accepté", async () => {
  await schalter(true); await setzen(db, K, START());
  const r = await eigenAendern(db, "anna", K, (s) => einreichen(s));
  expect(r).toEqual({ ok: true });
  const w = (await lesen(db, K)).value;
  const b = w.belege.find((x) => x.id === "bl-b");
  expect([b.status, b.belegBetrag, b.verbuchtDifferenz, b.betragAusgezahlt]).toEqual(["eingereicht", 35, -5, 40]);
  expect(w.bewegungen.find((x) => x.id === "bw-b").betrag).toBe(-5);
});

it("EIN · témoin : dépôt sans écart (Beleg 45 € ≥ 40 €) et dépôt « gesperrt » (verbucht 0, sans mouvement) — acceptés", async () => {
  await schalter(true);
  await setzen(db, K, START());
  expect(await eigenAendern(db, "anna", K, (s) => einreichen(s, { betrag: 45 }))).toEqual({ ok: true });
  await setzen(db, K, START());
  const r = await eigenAendern(db, "anna", K, (s) => {
    const x = einreichen(s, { betrag: 35, ueber: { verbuchtDifferenz: 0, differenzGesperrt: "rueckzahlung_offen" } });
    return { ...x, bewegungen: s.bewegungen };
  });
  expect(r).toEqual({ ok: true });
});

it("EIN : un dépôt qui porte de faux montants est refusé (verbucht −20 pour une dette posée de −5 ; ausgezahlt 30 ; gesendet 99 ; mouvement −1 pour verbucht −5)", async () => {
  await schalter(true);
  const faelle = [
    { ueber: { verbuchtDifferenz: -20 } },
    { ueber: { betragAusgezahlt: 30, verbuchtDifferenz: -5 } },
    { ueber: { betragGesendet: 99 } },
    { bw: -1 },
    { ueber: { geprueftVon: "Anna" } },
  ];
  for (const f of faelle) {
    await setzen(db, K, START());
    const r = await eigenAendern(db, "anna", K, (s) => einreichen(s, f));
    expect(r.code).toBe("42501");
    expect((await beleg("bl-b")).status).toBe("fehlt");
  }
});

it("EIN · témoin : Nachreichen d'Anna (un fichier de plus, +15 € : verbucht −20 → −5, korrektur +15) — accepté", async () => {
  await schalter(true); await setzen(db, K, START());
  const r = await eigenAendern(db, "anna", K, (s) => ({
    ...mapBeleg(s, "bl-a", (b) => ({ ...b, dateien: ["f1", "f2"], belegBetrag: 45, verbuchtDifferenz: -5 })),
    bewegungen: [...s.bewegungen, { id: "bw-k", maId: "anna-a", betrag: 15, grund: "korrektur", refId: "bl-a", notiz: "Beleg nachgereicht: 45,00 €" }] }));
  expect(r).toEqual({ ok: true });
  const b = await beleg("bl-a");
  expect([b.belegBetrag, b.verbuchtDifferenz, b.betragAusgezahlt]).toEqual([45, -5, 50]);
});

it("EIN : Nachreichen qui « baisse » verbucht (−20 → −30) est refusé", async () => {
  await schalter(true); await setzen(db, K, START());
  const r = await eigenAendern(db, "anna", K, (s) => mapBeleg(s, "bl-a", (b) => ({ ...b, dateien: ["f1", "f2"], belegBetrag: 20, verbuchtDifferenz: -30 })));
  expect(r.code).toBe("42501");
});

it("EIN · témoin : la Prüfung par le Kraftstoff-Manager fixe 25 € et rebooke −5 — acceptée", async () => {
  await schalter(true); await setzen(db, K, START());
  const r = await aendern(db, "km", K, (s) => ({ ...s,
    belege: s.belege.map((b) => (b.id === "bl-a" ? { ...b, belegBetrag: 25, status: "geprueft", geprueftVon: "KM", geprueftAm: "2026-11-11T11:00:00Z", verbuchtDifferenz: -25 } : b)),
    anfragen: s.anfragen.map((a) => (a.id === "an-a" ? { ...a, status: "abgeschlossen" } : a)),
    bewegungen: [...s.bewegungen, { id: "bw-p", maId: "anna-a", betrag: -5, grund: "korrektur", refId: "bl-a", notiz: "Prüfung: Beleg 25,00 €" }] }));
  expect(r).toEqual({ ok: true });
  const b = await beleg("bl-a");
  expect([b.status, b.verbuchtDifferenz]).toEqual(["geprueft", -25]);
});

it("ROLLBACK : le Schalter retiré, la réécriture repasse (comportement d'avant)", async () => {
  await schalter(false); await setzen(db, K, START());
  const r = await eigenAendern(db, "anna", K, (s) => mapBeleg(s, "bl-a", (b) => ({ ...b, betragAusgezahlt: 70 })));
  expect(r.ok).toBe(true);
});
