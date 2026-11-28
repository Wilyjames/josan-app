// ============================================================
//  M3 · 28.11.2026 — R1 (relecture indépendante, bloquant avant d'allumer kraftstoff:beleg_ablehnen).
//  LE MASQUE EINSATZLEITUNG DOIT COUVRIR belege[*].ablehnungen[*].
//  Sous read_from["kraftstoff:geld_einsatzleitung_maske"] = "an" (valeur de prod), la part de l'Einsatzleitung
//  (app_state_eigen_lesen) n'a aucun montant des Belege (20261111422100). Un Beleg refusé garde, dans
//  `ablehnungen[]`, le montant, l'OCR, l'écart et la contre-écriture du dépôt refusé (belegAblehnen.js) :
//  ces montants doivent disparaître de la même façon, pour l'Einsatzleitung, et rester pour les rôles qui
//  voient les montants des Belege. À l'écriture, la porte eigen les REMET depuis la valeur du serveur :
//  la garde du refus (trg_13, « une Ablehnung ne change jamais ») doit rester satisfaite.
//  Monde des droits de PRODUCTION (_welt.js). Données fictives.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, als } from "../../../__tests__/m2-s-droits/_welt.js";
import { fehlendeEintraege } from "../../../lib/schrumpfRefus.js";
import { ablehnungAnwenden } from "../belegAblehnen.js";

const FK = "state:fuelreq";
const MAID = KONTEN.ma.maId;
const T0 = "2026-11-21T09:00:00.000Z";
const ABL = {
  protokollId: "00000000-0000-4000-8000-00000000ab01", grund: "unleserlich", kommentar: "Betrag auf dem Foto nicht lesbar",
  am: "2026-11-22T09:00:00.000Z", von: "Probe KM", rolle: "kraftstoff", eingereichtAm: T0, dateiId: "d-1", dateien: ["d-1"],
  dateienSha256: [], belegBetrag: 30, ocrBetrag: 29.5, ocrTickets: [{ datei: "d-1", betrag: 29.5, station: "Probe" }],
  baustellen: [], trajektReal: "", kmStand: null, tankstelle: "", verbuchtDifferenz: -10, kontoKorrektur: 10,
};
const W = () => ({
  anfragen: [
    { id: "an-a", maId: MAID, name: "Probe A", status: "angenommen", betragFreigegeben: 40, createdAt: "2026-11-20T07:00:00.000Z" },
    { id: "an-g", maId: MAID, name: "Probe A", status: "abgeschlossen", betragFreigegeben: 20, createdAt: "2026-11-10T07:00:00.000Z" },
  ],
  transaktionen: [
    { id: "tx-a", anfrageId: "an-a", maId: MAID, betrag: 40, gesendetAm: "2026-11-20T08:00:00.000Z" },
    { id: "tx-g", anfrageId: "an-g", maId: MAID, betrag: 20, gesendetAm: "2026-11-10T08:00:00.000Z" },
  ],
  belege: [
    { id: "b-a", transaktionId: "tx-a", dateiId: null, dateien: [], dateienSha256: [], belegBetrag: null, betragGesendet: 40, betragAusgezahlt: 40,
      status: "fehlt", createdAt: T0, verbuchtDifferenz: 0, ocrTickets: [], baustellen: [], ablehnungen: [ABL] },
    { id: "b-g", transaktionId: "tx-g", dateiId: "d-g", dateien: ["d-g"], belegBetrag: 20, betragGesendet: 20, betragAusgezahlt: 20, ocrBetrag: 20,
      status: "geprueft", createdAt: "2026-11-11T09:00:00.000Z", verbuchtDifferenz: 0 },
  ],
  bewegungen: [{ id: "bw-1", maId: MAID, betrag: -10, grund: "tankbeleg_differenz", refId: "b-a", createdAt: T0 },
    { id: "bw-2", maId: MAID, betrag: 10, grund: "korrektur", refId: "b-a", createdAt: "2026-11-22T09:00:00.000Z" }],
  konten: {}, chats: [], lohnabzuege: [], rueckzahlungen: [], belegverluste: [], doppelFreigaben: [], doppelVersuche: [],
});
const GELD = ["belegBetrag", "ocrBetrag", "verbuchtDifferenz", "kontoKorrektur"];

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
async function readFrom(k, w) {
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (w == null) await q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  else await q("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [k, w]);
}
async function stand(w) {
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [FK, JSON.stringify(w)]);
}
const eigen = (wer) => als(db, wer, async () => { const r = (await q("select public.app_state_eigen_lesen($1) r", [FK]))[0].r; return r ? JSON.parse(r.value) : null; });
const spiegel = (wer) => als(db, wer, async () => (await q("select eintrag_id, daten from public.kraftstoff_kv_eintraege where quelle = $1 and teil = 'belege' order by eintrag_id", [FK])));
const ablVon = (S) => ((S && S.belege) || []).find((b) => b.id === "b-a");
const geldDa = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k) && o[k] != null;

beforeAll(async () => {
  db = await weltAufbauen();
  await q("insert into public.app_config (key, value) values ('kv_spiegel', '{\"fuelreq\":\"an\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value");
  await readFrom("kraftstoff:geld_einsatzleitung_maske", "an");
  await readFrom("kraftstoff:beleg_ablehnen", null);
  await stand(W());
}, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("① lecture eigen : les montants d'un refus suivent ceux des Belege, rôle par rôle (masque AN)", () => {
  it("Einsatzleitung : ni le montant des Belege, ni celui des refus (belegBetrag, OCR, écart, contre-écriture, tickets)", async () => {
    const S = await eigen("einsatzleiter");
    const g = S.belege.find((b) => b.id === "b-g");
    expect(geldDa(g, "belegBetrag")).toBe(false);
    const a = ablVon(S).ablehnungen[0];
    expect(a.grund).toBe("unleserlich");             // le refus reste lisible (motif, date, auteur)
    for (const k of GELD) expect([k, geldDa(a, k)]).toEqual([k, false]);
    expect(a.ocrTickets.map((t) => geldDa(t, "betrag"))).toEqual([false]);
    expect(a.ocrTickets[0].station).toBe("Probe");
  });
  for (const wer of ["kraftstoff", "chefin", "master", "ma"]) {
    it(`${wer} : voit les montants des Belege ET ceux du refus`, async () => {
      const S = await eigen(wer);
      expect(geldDa(S.belege.find((b) => b.id === "b-g"), "belegBetrag")).toBe(true);
      const a = ablVon(S).ablehnungen[0];
      for (const k of GELD) expect([k, geldDa(a, k)]).toEqual([k, true]);
      expect(a.ocrTickets[0].betrag).toBe(29.5);
    });
  }
  for (const wer of ["ma2", "unterkunft", "material", "teamleiter", "ohne"]) {
    it(`${wer} : le refus se voit exactement comme le Beleg (même présence des montants)`, async () => {
      const S = await eigen(wer);
      const g = S && (S.belege || []).find((b) => b.id === "b-g");
      const b = ablVon(S);
      if (!b) { expect(g).toBeFalsy(); return; }
      const a = b.ablehnungen[0];
      for (const k of GELD) expect([k, geldDa(a, k)]).toEqual([k, geldDa(g, "belegBetrag")]);
    });
  }
});

describe("② écriture eigen de l'Einsatzleitung, refus ALLUMÉ : les montants du refus sont remis, la garde tient", () => {
  it("elle réécrit sa part (un message au fil) : passe, le refus reste intact avec ses montants", async () => {
    await readFrom("kraftstoff:beleg_ablehnen", "an");
    try {
      await als(db, "einsatzleiter", async () => {
        const vor = (await q("select public.app_state_eigen_lesen($1) r", [FK]))[0].r;
        const alt = JSON.parse(vor.value);
        const wert = { ...alt, chats: [...(alt.chats || []), { id: "c-1", transaktionId: "tx-a", von: "dispo", text: "Bitte neuen Beleg", ts: "2026-11-22T10:00:00.000Z" }] };
        const weg = fehlendeEintraege(FK, alt, wert);
        expect(weg).toEqual([]);
        await q("select public.app_state_eigen_schreiben($1, $2, $3)", [FK, JSON.stringify(wert), Number(vor.version)]);
      });
      const nach = JSON.parse((await q("select value from public.app_state where key = $1", [FK]))[0].value);
      expect(ablVon(nach).ablehnungen).toEqual([ABL]);
      expect(nach.chats.map((c) => c.id)).toEqual(["c-1"]);
    } finally { await readFrom("kraftstoff:beleg_ablehnen", null); await stand(W()); }
  });
});

describe("③ le miroir kraftstoff_kv_eintraege (kv_spiegel.fuelreq = an en prod) : même règle que la part", () => {
  it("Einsatzleitung : la ligne du Beleg refusé n'a pas les montants du refus", async () => {
    expect((await spiegel("kraftstoff")).map((x) => x.eintrag_id)).toEqual(["b-a", "b-g"]);   // le miroir est bien rempli
    const rows = await spiegel("einsatzleiter");
    const r = rows.find((x) => x.eintrag_id === "b-a");
    if (!r) return;   // pas de ligne lisible : rien à masquer
    const a = r.daten.ablehnungen[0];
    for (const k of GELD) expect([k, geldDa(a, k)]).toEqual([k, geldDa(rows.find((x) => x.eintrag_id === "b-g").daten, "belegBetrag")]);
  });
});

describe("④ la contre-écriture du refus : `betrag` est masqué à l'Einsatzleitung, sa note ne redit pas le montant", () => {
  it("ablehnungAnwenden : la note de la korrektur ne porte aucun chiffre", () => {
    const w = W(); w.belege[0] = { ...w.belege[0], status: "eingereicht", belegBetrag: 30, dateiId: "d-1", dateien: ["d-1"], verbuchtDifferenz: -10, ablehnungen: [] };
    const r = ablehnungAnwenden(w, { belegId: "b-a", grund: "unleserlich", kommentar: "Betrag auf dem Foto nicht lesbar",
      prot: { id: "p-1", am: "2026-11-22T09:00:00.000Z", rolle: "kraftstoff" }, bewegungId: "bw-k" });
    const k = r.S.bewegungen.find((b) => b.id === "bw-k");
    expect(k.betrag).toBe(10);
    expect(k.notiz).toContain("Tankbeleg abgelehnt (unleserlich)");
    expect(k.notiz).not.toMatch(/\d/);
  });
});
