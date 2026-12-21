// ============================================================
//  M3 · 28.11.2026 — audit KV. LA CORRECTION DE MONTANT QUE LE SERVEUR JETTE.
//  Sous read_from["kraftstoff:geld_einsatzleitung_maske"] = "an" (valeur de prod), la part de l'Einsatzleitung
//  (app_state_eigen_lesen) n'a aucun montant de state:fuelreq, et app_state_eigen_schreiben les REMET depuis la
//  valeur du serveur (20261111422100). L'Einsatzleitung a schreiben.kraftstoff : elle voit les boutons de la Prüfung.
//  ① mesuré, monde des droits de PRODUCTION : sa Prüfung « Betrag korrigieren » écrit la Prüfung (Anfrage close)
//    AU MONTANT DU MITARBEITER — la correction disparaît, la dette reste ; le Kraftstoff-Manager, lui, corrige.
//  ② la porte (repository.js belegPruefen) refuse donc la correction quand les montants sont verdeckt ;
//    la Prüfung sans correction, et toute correction sur des montants lisibles, passent comme avant.
//  Le calcul joué en ① est celui de belegPruefen (repository.js), recopié pour le monde pglite. Données fictives.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { weltAufbauen, KONTEN, als } from "../../../__tests__/m2-s-droits/_welt.js";
import { fehlendeEintraege } from "../../../lib/schrumpfRefus.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { rund2, belegBasis, belegDifferenz } from "../logic.js";
import { kraftstoffRepository, PRUEFUNG_BETRAG_VERDECKT_TEXT } from "../repository.js";

const FK = "state:fuelreq";
const MAID = KONTEN.ma.maId;
const T0 = "2026-11-21T09:00:00.000Z";
const W = () => ({
  anfragen: [{ id: "an-a", maId: MAID, name: "Probe A", status: "beleg_erhalten", betragFreigegeben: 40, createdAt: "2026-11-20T07:00:00.000Z" }],
  transaktionen: [{ id: "tx-a", anfrageId: "an-a", maId: MAID, betrag: 40, gesendetAm: "2026-11-20T08:00:00.000Z" }],
  belege: [{ id: "b-a", transaktionId: "tx-a", dateiId: "d-1", dateien: ["d-1"], belegBetrag: 30, betragGesendet: 40, betragAusgezahlt: 40,
    status: "eingereicht", createdAt: T0, verbuchtDifferenz: -10 }],
  bewegungen: [{ id: "bw-1", maId: MAID, betrag: -10, grund: "tankbeleg_differenz", refId: "b-a", createdAt: T0 }],
  konten: {}, chats: [], lohnabzuege: [], rueckzahlungen: [], belegverluste: [], doppelFreigaben: [], doppelVersuche: [],
});
/** le calcul de belegPruefen (repository.js), correction manuelle `betragFinal` */
function pruefen(S, belegId, betragFinal, jetzt) {
  const b = S.belege.find((x) => x.id === belegId);
  const final = betragFinal != null ? rund2(betragFinal) : b.belegBetrag;
  const verbucht = b.verbuchtDifferenz != null ? b.verbuchtDifferenz : Math.min(belegDifferenz(b.belegBetrag, belegBasis(b)), 0);
  const neu = Math.min(rund2(final - belegBasis(b)), 0);
  const delta = rund2(neu - verbucht);
  return { ...S,
    belege: S.belege.map((x) => (x.id === belegId ? { ...x, belegBetrag: final, status: "geprueft", geprueftVon: "Probe", geprueftAm: jetzt, verbuchtDifferenz: neu } : x)),
    anfragen: S.anfragen.map((x) => (x.id === "an-a" ? { ...x, status: "abgeschlossen" } : x)),
    bewegungen: delta !== 0 ? [...S.bewegungen, { id: "bw-p", maId: MAID, betrag: delta, grund: "korrektur", refId: belegId, notiz: "Prüfung", createdAt: jetzt }] : S.bewegungen };
}

describe("① pglite, droits de production : la correction de l'Einsatzleitung sous le masque", () => {
  let db;
  const q = async (s, p) => (await db.query(s, p)).rows;
  const lesen = async () => JSON.parse((await q("select value from public.app_state where key = $1", [FK]))[0].value);
  async function stand(w) {
    await db.exec("set session_replication_role = replica");
    try { await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [FK, JSON.stringify(w)]); }
    finally { await db.exec("set session_replication_role = origin"); }
  }
  async function maske(w) {
    await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
    await q("update public.app_config set value = value || jsonb_build_object('kraftstoff:geld_einsatzleitung_maske', $1::text) where key = 'read_from'", [w]);
  }
  /** le chemin du client : SA part lue, la Prüfung calculée dessus, réécrite par la porte eigen */
  const pruefungAls = (wer, betragFinal) => als(db, wer, async () => {
    const vor = (await q("select public.app_state_eigen_lesen($1) r", [FK]))[0].r;
    const alt = JSON.parse(vor.value);
    const wert = JSON.parse(JSON.stringify(pruefen(alt, "b-a", betragFinal, "2026-11-28T10:00:00.000Z")));
    const weg = fehlendeEintraege(FK, alt, wert);
    if (weg.length) await q("select public.app_state_setzen_mit_entfernen($1, $2, $3, $4) r", [FK, JSON.stringify(wert), Number(vor.version), weg]);
    else await q("select public.app_state_eigen_schreiben($1, $2, $3)", [FK, JSON.stringify(wert), Number(vor.version)]);
    return alt.belege[0];
  });
  beforeAll(async () => { db = await weltAufbauen(); }, 600_000);
  afterAll(async () => { if (db) await db.close(); });

  it("masque AN : la part de l'Einsatzleitung n'a pas les montants du Beleg", async () => {
    await maske("an"); await stand(W());
    const gesehen = await pruefungAls("einsatzleiter", null);
    expect(gesehen.belegBetrag).toBeUndefined();
    expect(gesehen.betragGesendet).toBeUndefined();
    expect(gesehen.betragAusgezahlt).toBeUndefined();
  });
  it("masque AN : sa correction (30 → 38) est jetée — Beleg geprüft à 30, dette −10 inchangée, Anfrage close", async () => {
    await maske("an"); await stand(W());
    await pruefungAls("einsatzleiter", 38);
    const nach = await lesen();
    expect(nach.belege[0]).toMatchObject({ status: "geprueft", belegBetrag: 30, verbuchtDifferenz: -10 });
    expect(nach.anfragen[0].status).toBe("abgeschlossen");
    expect(nach.bewegungen.map((x) => x.grund)).toEqual(["tankbeleg_differenz"]);
  });
  it("référence : le Kraftstoff-Manager corrige (38 → dette −2, korrektur +8)", async () => {
    await maske("an"); await stand(W());
    await pruefungAls("kraftstoff", 38);
    const nach = await lesen();
    expect(nach.belege[0]).toMatchObject({ status: "geprueft", belegBetrag: 38, verbuchtDifferenz: -2 });
    expect(nach.bewegungen.find((x) => x.grund === "korrektur").betrag).toBe(8);
  });
});

describe("② la porte belegPruefen refuse la correction sur des montants verdeckt", () => {
  const verdeckt = () => { const w = W(); const b = w.belege[0]; delete b.belegBetrag; delete b.betragGesendet; delete b.betragAusgezahlt; delete b.verbuchtDifferenz; w.bewegungen = []; return w; };
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

  // la porte juge la DONNÉE lue (montants absents de la part), pas le rôle : le droit d'écrire est donné ici
  it("montants verdeckt + Betrag korrigieren : refusé, rien n'est écrit", async () => {
    MEM[FK] = verdeckt();
    await expect(kraftstoffRepository.belegPruefen({ belegId: "b-a", betragFinal: 38, bearbeiter: "Probe", rolle: "kraftstoff" }))
      .rejects.toThrow(PRUEFUNG_BETRAG_VERDECKT_TEXT);
    expect(MEM[FK].belege[0].status).toBe("eingereicht");
    expect(MEM[FK].anfragen[0].status).toBe("beleg_erhalten");
  });
  it("montants verdeckt, Prüfung SANS correction : passe comme avant", async () => {
    MEM[FK] = verdeckt();
    await kraftstoffRepository.belegPruefen({ belegId: "b-a", bearbeiter: "Probe", rolle: "kraftstoff" });
    expect(MEM[FK].belege[0].status).toBe("geprueft");
  });
  it("montants lisibles : la correction passe comme avant (dette −2, korrektur +8)", async () => {
    MEM[FK] = W();
    const r = await kraftstoffRepository.belegPruefen({ belegId: "b-a", betragFinal: 38, bearbeiter: "Probe", rolle: "kraftstoff" });
    expect(r.korrektur).toBe(8);
    expect(MEM[FK].belege[0]).toMatchObject({ status: "geprueft", belegBetrag: 38, verbuchtDifferenz: -2 });
  });
});
