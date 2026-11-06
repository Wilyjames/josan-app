// ============================================================
//  LAUF 4 · lohn-droits (07.11.2026) — TÉMOINS des gardes L-D1…L-D6 :
//  les écrivains et lecteurs LÉGITIMES restent verts (Lohn, Kraftstoff-Manager,
//  Abschluss, le MA qui retire ou complète dans les règles), et les voisins
//  directs des trous fermés restent fermés. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base } from "../../../../__tests__/w4/_r32.js";
import { setzen, lesen, aendern, eigenAendern, U } from "../../../../__tests__/w4/_ma-schreiben.js";
import { schnappschuss } from "../../../abschluss/logic.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function alsRolle(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
beforeAll(async () => {
  db = await r32Base();
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"monatsabschluss":"an"}'::jsonb)
                  on conflict (key) do update set value = public.app_config.value || '{"monatsabschluss":"an"}'::jsonb`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

// ---------- L-D1 / L-D2 ----------
const LOHN_RES = { summe: { mitarbeiter: 1, count: 1, netMin: 600, grund: 100, zuschlagSum: 0, brutto: 5555.55, abzuege: 0, auszahlung: 5555.55 },
  rows: [{ maId: "anna-a", name: "Anna Arndt", netMin: 600, brutto: 1111.11, abzuege: 0, auszahlung: 1111.11, azkAufbauEuro: 22.22, azkAufbauStunden: 1, ausgleich: 33.33 }] };
const erste = schnappschuss({ monat: "2026-09", lohnRes: LOHN_RES });
const FOTO = { "2026-09": { monat: "2026-09", status: "geschlossen", von: "Lohnbüro", geschlossenAm: "2026-10-02T10:00:00Z",
  schnappschuss: schnappschuss({ monat: "2026-09", lohnRes: LOHN_RES, vorher: erste }) } };

describe("témoins L-D1 / L-D2 · photo du mois", () => {
  beforeAll(async () => { await setzen(db, "state:monatsabschluss", FOTO); });
  it("Lohn lit la ligne entière (brut, AZK, Ausgleich, bereitsAusgezahlt par personne)", async () => {
    const v = await alsRolle(U.lohn, async () => (await q("select value from public.app_state where key = 'state:monatsabschluss'"))[0]?.value || "");
    for (const s of ["1111.11", "22.22", "33.33"]) expect(v).toContain(s);
    expect(JSON.parse(v)["2026-09"].schnappschuss.bereitsAusgezahlt.jeMitarbeiter[0].brutto).toBe(1111.11);
  }, 120000);
  it("l'Einsatzleiter garde le statut, les heures par personne et les totaux de la photo", async () => {
    const p = await alsRolle(U.einsatzleiter, async () => (await q("select public.app_state_eigen_lesen('state:monatsabschluss') r"))[0].r);
    const v = JSON.parse(p.value)["2026-09"];
    expect(v.status).toBe("geschlossen");
    expect(v.schnappschuss.lohn.jeMitarbeiter[0]).toMatchObject({ maId: "anna-a", netMin: 600 });
    expect(v.schnappschuss.lohn.brutto).toBe(5555.55);
    expect(v.schnappschuss.bereitsAusgezahlt.jeMitarbeiter).toBeUndefined();
  }, 120000);
  it("re-clôture (UPDATE du miroir) : l'EL ne lit toujours aucun EUR par personne dans monatsabschluesse.daten", async () => {
    const v = (await lesen(db, "state:monatsabschluss")).value;
    await setzen(db, "state:monatsabschluss", { ...v, "2026-09": { ...v["2026-09"], notiz: "wieder geschlossen" } });
    const el = await alsRolle(U.einsatzleiter, () => q("select daten::text d from public.monatsabschluesse where monat = '2026-09'"));
    expect(el[0].d).toContain("wieder geschlossen");
    expect(el[0].d.match(/1111\.11|22\.22|33\.33/g) || []).toEqual([]);
    // un UPDATE direct de la ligne (angleichen, main du service) ne remet pas les montants
    await q("update public.monatsabschluesse set daten = $1::jsonb where monat = '2026-09'", [JSON.stringify(FOTO["2026-09"])]);
    const el2 = await alsRolle(U.einsatzleiter, () => q("select daten::text d from public.monatsabschluesse where monat = '2026-09'"));
    expect(el2[0].d.match(/1111\.11|22\.22|33\.33/g) || []).toEqual([]);
  }, 120000);
  it("miroir : l'EL lit le statut ; Lohn lit l'entrée entière par monatsabschluss_kv_eintraege", async () => {
    const el = await alsRolle(U.einsatzleiter, () => q("select status::text s, daten from public.monatsabschluesse where monat = '2026-09'"));
    expect(el.map((x) => x.s)).toEqual(["geschlossen"]);
    expect(el[0].daten.schnappschuss.lohn.jeMitarbeiter[0].netMin).toBe(600);
    const lohn = await alsRolle(U.lohn, () => q("select daten from public.monatsabschluss_kv_eintraege where eintrag_id = '2026-09'"));
    expect(JSON.stringify(lohn)).toContain("1111.11");
    const elForm = await alsRolle(U.einsatzleiter, () => q("select daten from public.monatsabschluss_kv_eintraege where eintrag_id = '2026-09'"));
    expect(elForm).toEqual([]);
  }, 120000);
});

// ---------- L-D3 ----------
const fuel = (belegStatus) => ({
  anfragen: [{ id: "a1", maId: "anna-a", name: "Anna Arndt", status: "angenommen", betragFreigegeben: 100, createdAt: "2026-11-01T08:00:00Z" }],
  transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 100, betragGesendet: 100, createdAt: "2026-11-01T09:00:00Z" }],
  belege: [{ id: "b1", transaktionId: "t1", status: belegStatus, belegBetrag: 40, betragGesendet: 100, verbuchtDifferenz: -60, dateien: ["f1"] }],
  chats: [], konten: {}, rueckzahlungen: [], lohnabzuege: [], belegverluste: [],
  bewegungen: [{ id: "bw1", maId: "anna-a", betrag: -60, grund: "tankbeleg_differenz", refId: "b1", createdAt: "2026-11-02T08:00:00Z" }],
});
const nachreichen = (zusatz, korr, dateien = ["f1", "f2"]) => (s) => ({ ...s,
  belege: s.belege.map((b) => (b.id === "b1" ? { ...b, belegBetrag: 40 + zusatz, dateien, verbuchtDifferenz: Math.min(40 + zusatz - 100, 0) } : b)),
  bewegungen: [...s.bewegungen, { id: "bw-n", maId: "anna-a", betrag: korr, grund: "korrektur", refId: "b1", createdAt: "2026-11-03T08:00:00Z" }] });
const schuld = async () => 0 - (await lesen(db, "state:fuelreq")).value.bewegungen.filter((b) => b.maId === "anna-a").reduce((s, b) => s + b.betrag, 0) + 0;

describe("témoins L-D3 · Kraftstoff-Konto", () => {
  it("le MA qui NACHREICHT un Beleg eingereicht (+50 €, un fichier de plus) rebooke exactement +50", async () => {
    await setzen(db, "state:fuelreq", fuel("eingereicht"));
    const r = await aendern(db, "anna", "state:fuelreq", nachreichen(50, 50));
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    expect(await schuld()).toBe(10);
  }, 120000);
  it("le MA ne rebooke pas plus que la différence recalculée (+50 de Beleg, +60 au konto)", async () => {
    await setzen(db, "state:fuelreq", fuel("eingereicht"));
    const r = await aendern(db, "anna", "state:fuelreq", nachreichen(50, 60));
    expect(r.ok, JSON.stringify(r)).toBe(false);
    expect(await schuld()).toBe(60);
  }, 120000);
  it("le MA ne rebooke pas sans un fichier de plus", async () => {
    await setzen(db, "state:fuelreq", fuel("eingereicht"));
    const r = await aendern(db, "anna", "state:fuelreq", nachreichen(60, 60, ["f1"]));
    expect(r.ok, JSON.stringify(r)).toBe(false);
  }, 120000);
  it("le MA ne pose pas une « tankbeleg_differenz » positive, même avec un Nachreichen exact", async () => {
    await setzen(db, "state:fuelreq", fuel("eingereicht"));
    const r = await aendern(db, "anna", "state:fuelreq", (s) => {
      const n = nachreichen(50, 50)(s);
      return { ...n, bewegungen: n.bewegungen.map((b) => (b.id === "bw-n" ? { ...b, grund: "tankbeleg_differenz" } : b)) };
    });
    expect(r.ok, JSON.stringify(r)).toBe(false);
    expect(await schuld()).toBe(60);
  }, 120000);
  it("le MA ne NACHREICHT pas sur un Beleg déjà geprüft (rebooking exact, mais trop tard)", async () => {
    await setzen(db, "state:fuelreq", fuel("geprueft"));
    const r = await aendern(db, "anna", "state:fuelreq", nachreichen(50, 50));
    expect(r.ok, JSON.stringify(r)).toBe(false);
    expect(await schuld()).toBe(60);
  }, 120000);
  it("l'Einsatzleiter (schreiben.antraege, sans droit Kraftstoff ni Lohn) ne pose pas de « korrektur » +60", async () => {
    await setzen(db, "state:fuelreq", fuel("geprueft"));
    const r = await aendern(db, "einsatzleiter", "state:fuelreq", (s) => ({ ...s, bewegungen: [...s.bewegungen,
      { id: "bw-e", maId: "anna-a", betrag: 60, grund: "korrektur", refId: "b1", createdAt: "2026-11-03T08:00:00Z" }] }));
    expect(r.ok, JSON.stringify(r)).toBe(false);
    expect(await schuld()).toBe(60);
  }, 120000);
  it("le Kraftstoff-Manager pose une « korrektur » +60 (Prüfung)", async () => {
    await setzen(db, "state:fuelreq", fuel("geprueft"));
    const r = await aendern(db, "kraftstoff", "state:fuelreq", (s) => ({ ...s, bewegungen: [...s.bewegungen,
      { id: "bw-k", maId: "anna-a", betrag: 60, grund: "korrektur", refId: "b1", createdAt: "2026-11-03T08:00:00Z" }] }));
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    expect(await schuld()).toBe(0);
  }, 120000);
});

// ---------- L-D4 / L-D5 ----------
const K = "state:sonstige_antraege";
const V = { id: "v1", mitarbeiterId: "anna-a", name: "Anna Arndt", typ: "vorschuss", status: "genehmigt", betrag: 500, createdAt: "2026-10-03T08:00:00Z" };
const status = async () => (await lesen(db, K)).value.antraege.find((a) => a.id === "v1");
const setze = (st) => setzen(db, K, { antraege: [{ ...V, status: st }], checkins: [] });
const auf = (patch) => (s) => ({ ...s, antraege: s.antraege.map((a) => (a.id === "v1" ? { ...a, ...patch } : a)) });

describe("témoins L-D4 / L-D5 · Vorschuss", () => {
  it("Lohn retient le Vorschuss accordé (genehmigt → abgezogen)", async () => {
    await setze("genehmigt");
    const r = await aendern(db, "lohn", K, auf({ status: "abgezogen" }));
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    expect((await status()).status).toBe("abgezogen");
  }, 120000);
  it("Lohn fait tomber le Vorschuss accordé (genehmigt → entfallen)", async () => {
    await setze("genehmigt");
    const r = await aendern(db, "lohn", K, auf({ status: "entfallen" }));
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
  }, 120000);
  it("le MA retire sa demande AVANT décision (beantragt → entfallen)", async () => {
    await setze("beantragt");
    const r = await eigenAendern(db, "anna", K, auf({ status: "entfallen" }));
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    expect((await status()).status).toBe("entfallen");
  }, 120000);
  for (const wer of ["teamleiter", "verwaltung"]) {
    it(`${wer} ne marque pas le Vorschuss accordé « abgezogen »`, async () => {
      await setze("genehmigt");
      await aendern(db, wer, K, auf({ status: "abgezogen" }));
      expect((await status()).status).toBe("genehmigt");
    }, 120000);
  }
  it("l'Einsatzleiter ne met pas le Vorschuss accordé à la corbeille", async () => {
    await setze("genehmigt");
    await aendern(db, "einsatzleiter", K, auf({ geloescht: true }));
    expect((await status()).geloescht).toBeFalsy();
  }, 120000);
  it("l'Einsatzleiter ne rouvre pas un Vorschuss retenu (abgezogen → entfallen)", async () => {
    await setze("abgezogen");
    await aendern(db, "einsatzleiter", K, auf({ status: "entfallen" }));
    expect((await status()).status).toBe("abgezogen");
  }, 120000);
});

// ---------- L-D6 ----------
describe("témoins L-D6 · Sperre du mois", () => {
  const LA = { id: "la-alt", maId: "anna-a", maName: "Anna Arndt", betrag: 60, monat: "2026-09", status: "vorgeschlagen" };
  beforeAll(async () => {
    await setzen(db, "state:fuelreq", { ...fuel("geprueft"), lohnabzuege: [LA] });
  });
  it("le Kraftstoff-Manager propose une retenue sur un mois OUVERT", async () => {
    const r = await aendern(db, "kraftstoff", "state:fuelreq", (s) => ({ ...s, lohnabzuege: [...s.lohnabzuege,
      { id: "la-neu", maId: "anna-a", maName: "Anna Arndt", betrag: 60, monat: "2026-11", status: "vorgeschlagen" }] }));
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
  }, 120000);
  it("Lohn change le STATUT d'une retenue du mois clos (bestätigen)", async () => {
    const r = await aendern(db, "lohn", "state:fuelreq", (s) => ({ ...s,
      lohnabzuege: s.lohnabzuege.map((l) => (l.id === "la-alt" ? { ...l, status: "bestaetigt" } : l)) }));
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
  }, 120000);
  it("le Kraftstoff-Manager ne change pas le montant d'une retenue du mois clos", async () => {
    const r = await aendern(db, "kraftstoff", "state:fuelreq", (s) => ({ ...s,
      lohnabzuege: s.lohnabzuege.map((l) => (l.id === "la-alt" ? { ...l, betrag: 10 } : l)) }));
    expect(r.ok, JSON.stringify(r)).toBe(false);
  }, 120000);
  it("le Kraftstoff-Manager ne déplace pas une retenue d'un mois ouvert VERS le mois clos", async () => {
    const r = await aendern(db, "kraftstoff", "state:fuelreq", (s) => ({ ...s,
      lohnabzuege: s.lohnabzuege.map((l) => (l.id === "la-neu" ? { ...l, monat: "2026-09" } : l)) }));
    expect(r.ok, JSON.stringify(r)).toBe(false);
  }, 120000);
});
