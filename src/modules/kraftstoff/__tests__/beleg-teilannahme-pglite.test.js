// ============================================================
//  M3 · 28.11.2026 — Banc PGlite de la décision « ce qui n'est pas comblé doit être comblé »
//  (clé kraftstoff:beleg_teilannahme_1128, AUS). Monde des droits de PRODUCTION (_welt.js), clés de prod :
//  kraftstoff:beleg_stellvertretend = an, kraftstoff:geld_einsatzleitung_maske = an.
//  « ersetzen » par le manager : la porte serveur (20261127150000) juge et protocole ; l'écriture est celle du
//  client sous la clé (belegTeilannahme.js `ersetzenAnwenden`) : le montant saisi devient celui du Beleg, l'écart
//  se calcule sur le non-couvert, le delta part en « korrektur ». Les gardes serveur (trg_13 stellvertretend,
//  trg_17 compte) acceptent cette écriture pour les rôles admis ; les autres n'arrivent pas à la porte.
//  Le Mitarbeiter lit le reste non couvert dans SA part ; l'Einsatzleitung n'en lit aucun montant. Données fictives.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createHash } from "node:crypto";
import { weltAufbauen, KONTEN, als } from "../../../__tests__/m2-s-droits/_welt.js";
import { fehlendeEintraege } from "../../../lib/schrumpfRefus.js";
import { ersetzenAnwenden, nichtGedeckt, offenOhneBeleg } from "../belegTeilannahme.js";
import { saldoAus } from "../logic.js";

const FK = "state:fuelreq";
const MAID = KONTEN.ma.maId;
const T0 = "2026-11-21T09:00:00.000Z";
const BYTES = Buffer.from("%PDF-1.4 banc teilannahme " + "z".repeat(70));
const DATEN = "data:application/pdf;base64," + BYTES.toString("base64");
const SHA = createHash("sha256").update(BYTES).digest("hex");
const W = () => ({
  anfragen: [{ id: "an-a", maId: MAID, name: "Probe A", status: "beleg_erhalten", betragFreigegeben: 40, createdAt: "2026-11-20T07:00:00.000Z" }],
  transaktionen: [{ id: "tx-a", anfrageId: "an-a", maId: MAID, betrag: 40, gesendetAm: "2026-11-20T08:00:00.000Z", createdAt: "2026-11-20T08:00:00.000Z" }],
  belege: [{ id: "b-a", transaktionId: "tx-a", dateiId: "d-1", dateien: ["d-1"], dateienSha256: [], belegBetrag: 30, betragGesendet: 40, betragAusgezahlt: 40,
    status: "eingereicht", createdAt: T0, verbuchtDifferenz: -10, ocrTickets: [], baustellen: [] }],
  bewegungen: [{ id: "bw-1", maId: MAID, betrag: -10, grund: "tankbeleg_differenz", refId: "b-a", createdAt: T0 }],
  konten: {}, chats: [], lohnabzuege: [], rueckzahlungen: [], belegverluste: [], doppelFreigaben: [], doppelVersuche: [],
});

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const versuch = async (wer, fn) => { try { return { ok: await als(db, wer, fn) }; } catch (e) { return { fehler: e.code, text: e.message }; } };
async function readFrom(k, w) {
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (w == null) await q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  else await q("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [k, w]);
}
async function stand(w) {
  await db.exec("set session_replication_role = replica");
  try {
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [FK, JSON.stringify(w)]);
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", ["file:d-2", JSON.stringify({ name: "d-2.pdf", type: "application/pdf", data: DATEN, sha256: SHA })]);
  } finally { await db.exec("set session_replication_role = origin"); }
}
const lesen = async () => { const r = (await q("select value, version from public.app_state where key = $1", [FK]))[0]; return { value: JSON.parse(r.value), version: Number(r.version) }; };
const rpcErsetzen = (wer, betrag) => versuch(wer, async () => (await q(
  "select public.kraftstoff_beleg_stellvertretend_protokollieren($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) as r",
  ["ersetzen", "tx-a", "d-2", "email-beleg.pdf", BYTES.length, SHA, "email", "Lesbare Kopie per E-Mail erhalten", null, "2026-11-20", betrag, null,
    "Der Mitarbeiter hatte einen falschen Betrag eingetragen"]))[0].r);
/** le chemin du client sous la clé : la vérité lue par le manager (part entière), ersetzenAnwenden, CAS */
const ersetzenAls = async (wer, betrag) => {
  const p = await rpcErsetzen(wer, betrag);
  if (p.fehler) return p;
  const vor = await lesen();
  const marke = { protokollId: p.ok.id, am: p.ok.am, rolle: p.ok.rolle, eingang: "email", begruendung: "Lesbare Kopie per E-Mail erhalten" };
  const r = ersetzenAnwenden(vor.value, { transaktionId: "tx-a", dateiId: "d-2", sha256: SHA, marke, betrag, bewegungId: "bw-k-" + wer,
    archivEintrag: { am: p.ok.am, grund: "Lesbare Kopie per E-Mail erhalten", protokollId: p.ok.id, aktion: "ersetzen" }, jetzt: "2026-11-28T10:00:00.000Z" });
  return versuch(wer, async () => {
    expect(fehlendeEintraege(FK, vor.value, r.S)).toEqual([]);
    const n = await q("update public.app_state set value = $2, version = $3 where key = $1 and version = $4 returning version", [FK, JSON.stringify(r.S), vor.version + 1, vor.version]);
    if (!n.length) { const e = new Error("0 Zeilen (RLS/Kollision)"); e.code = "0ROWS"; throw e; }
    return { referenz: r.referenz, delta: r.delta };
  });
};

beforeAll(async () => {
  db = await weltAufbauen();
  await readFrom("kraftstoff:beleg_stellvertretend", "an");
  await readFrom("kraftstoff:geld_einsatzleitung_maske", "an");
  await readFrom("kraftstoff:beleg_teilannahme_1128", "an");
}, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("ersetzen : le montant saisi compte, l'écart se calcule sur le non-couvert — par rôle", () => {
  for (const wer of ["kraftstoff", "chefin", "master"]) {
    it(`${wer} : 30 € du MA remplacés par 38 € → Beleg 38, écart −2 (non-couvert 40), korrektur +8, l'ancienne pièce reste`, async () => {
      await stand(W());
      const r = await ersetzenAls(wer, 38);
      expect(r.ok).toEqual({ referenz: 40, delta: 8 });
      const S = (await lesen()).value;
      expect(S.belege[0]).toMatchObject({ belegBetrag: 38, verbuchtDifferenz: -2, dateien: ["d-2"], status: "eingereicht" });
      expect(S.belege[0].ersetzteDateien.map((x) => x.dateiId)).toEqual(["d-1"]);
      expect(saldoAus(S.bewegungen.filter((b) => b.maId === MAID))).toBe(-2);
      const prot = (await q("select beleg_betrag::float8 b, vorher -> 'belegBetrag' alt from public.kraftstoff_beleg_stellvertretend where aktion = 'ersetzen' order by am desc limit 1"))[0];
      expect(prot).toEqual({ b: 38, alt: 30 });   // le montant d'avant reste au protocole serveur
    });
  }
  for (const wer of ["einsatzleiter", "ma", "unterkunft", "ma2"]) {
    it(`${wer} : n'arrive pas à la porte (42501), rien n'est écrit`, async () => {
      await stand(W());
      const vor = JSON.stringify((await lesen()).value);
      const r = await ersetzenAls(wer, 38);
      expect(r.fehler).toBe("42501");
      expect(JSON.stringify((await lesen()).value)).toBe(vor);
    });
  }
  it("plus haut que le non-couvert : aucune dette (écart 0), la dette d'avant est reprise (+10)", async () => {
    await stand(W());
    expect((await ersetzenAls("kraftstoff", 45)).ok).toEqual({ referenz: 40, delta: 10 });
    expect(saldoAus((await lesen()).value.bewegungen.filter((b) => b.maId === MAID))).toBe(0);
  });
  it("plus bas : la nouvelle dette seulement (25 → écart −15, korrektur −5)", async () => {
    await stand(W());
    expect((await ersetzenAls("kraftstoff", 25)).ok).toEqual({ referenz: 40, delta: -5 });
    expect(saldoAus((await lesen()).value.bewegungen.filter((b) => b.maId === MAID))).toBe(-15);
  });
});

describe("ce que chacun lit après l'ersetzen (25 € sur 40 €)", () => {
  beforeAll(async () => { await stand(W()); await ersetzenAls("kraftstoff", 25); });
  const part = (wer) => als(db, wer, async () => JSON.parse((await q("select public.app_state_eigen_lesen($1) r", [FK]))[0].r.value));
  it("le Mitarbeiter : SA part dit le reste non couvert (15 €), à couvrir par Nachreichen", async () => {
    const S = await part("ma");
    const a = { ...S.anfragen[0], transaktion: S.transaktionen[0], beleg: S.belege[0] };
    expect(offenOhneBeleg(a)).toBe(15);
    expect(nichtGedeckt(S, S.transaktionen[0], { ohneBelegId: "b-a" })).toBe(40);
  });
  it("l'Einsatzleitung : aucun montant (ni Beleg, ni reste calculable)", async () => {
    const S = await part("einsatzleiter");
    expect(S.belege[0].belegBetrag).toBeUndefined();
    expect(S.belege[0].betragAusgezahlt).toBeUndefined();
    expect(offenOhneBeleg({ ...S.anfragen[0], transaktion: S.transaktionen[0], beleg: S.belege[0] })).toBeNull();
  });
  it("un autre Mitarbeiter ne voit pas le Beleg", async () => {
    const S = await part("ma2");
    expect((S.belege || []).find((b) => b.id === "b-a")).toBeUndefined();
  });
});
