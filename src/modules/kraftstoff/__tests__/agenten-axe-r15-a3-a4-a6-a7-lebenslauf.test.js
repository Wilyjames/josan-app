// ============================================================
//  03.09.2026 · R15 · BATTERIE V10 — A3 (le cycle de vie), A4 (les
//  declencheurs), A6 (la repetition) et A7 (la panne).
//
//  A3 : « une demande : creee, acceptee ou refusee (motif), versee,
//  justifiee, soldee ; ce qu un refus laisse (rien d ouvert en silence) ».
//  A4 : « la demande exige une Schicht confirmee (n243 : le refus se
//  montre) ; la relance du justificatif manquant ».
//  A6 : « la double soumission du Stepper (UNE demande) ; le double
//  versement interdit ; F5 en plein depot de ticket ».
//  A7 : « le depot de ticket interrompu ; rien ne se verse deux fois ».
//
//  Tout se joue par les portes REELLES : le plan (planungRepository), la
//  porte des confirmations (bestaetigungRepository) et le magasin des
//  demandes (kraftstoffRepository), sur le magasin en memoire.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { weekEinsaetze, setBestaetigungsTor, emptyBlock } from "../../../lib/woche.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { bestaetigungRepository, CONF_KEY, CONF2_KEY } from "../../bestaetigung/repository.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { transaktionsPhase, nachPhasen, PHASEN, belegFehlt, belegFehltSeitTagen, MAHN_STUFEN } from "../logic.js";

const TAG = "17.08-23.08.26";
const MONDAY = "2026-08-17";
const MA = "R15-AXE-MA";
const MA_ID = "P-R15-AXE";
const CHEF = "Kraftstoff-Manager";
const DO = 3, SO = 6;

function woche() {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  b.titles[DO] = "P-R15-BAU";
  b.titles[SO] = "P-R15-BAU";
  b.addr = "Bahnhofstr. 5, 67346 Speyer";
  for (const d of [DO, SO]) b.days[d].uhrzeit = "09:00-17:00";
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  for (const d of [DO, SO]) b.pers[0].perDay[d].gemeldet = MA;
  return { tag: TAG, monday: MONDAY, blocks: [b] };
}

const einsaetzeMitTor = async () => {
  await bestaetigungRepository.list(TAG);
  return weekEinsaetze(await planungRepository.readWeek(TAG));
};
const amTag = async (d) => (await einsaetzeMitTor()).filter((e) => e.name === MA).find((e) => e.tag === d);
const bestaetige = async (e) => bestaetigungRepository.antwort({
  tag: TAG, name: MA, schichtKey: `b${e.block}:t${e.tag}:p${e.pi}`,
  status: "bestaetigt", snap: null, quelle: "app" });

const S = () => MEM[FUELREQ_KEY];

const alsAnfrage = (e, extra = {}) => ({
  maId: MA_ID, name: MA, schichtId: e.id,
  baustellen: [{ schichtId: e.id, baustelle: e.baustelle, primaer: true }],
  startAdresse: "Bahnhofstr. 5, 67346 Speyer",
  zielAdresse: "Hauptstr. 12, 68159 Mannheim",
  betragVorschlag: 8.62, ...extra,
});

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
  setBestaetigungsTor(null);
  await planungRepository.writeWeek(TAG, woche());
  MEM[CONF_KEY] = {};
  MEM[CONF2_KEY] = {};
});

// ------------------------------------------------------------
//  A4 · LES DECLENCHEURS
// ------------------------------------------------------------
describe("R15 · A4 — la demande EXIGE une Schicht confirmee, et le refus se MONTRE", () => {
  it("la Schicht non confirmee est REFUSEE par le magasin, avec son motif — pas en silence", async () => {
    const e = await amTag(SO);
    expect(e.unbestaetigt, "la Schicht est bien montree, non confirmee").toBe(true);
    await expect(kraftstoffRepository.einreichen(alsAnfrage(e)))
      .rejects.toThrow(/Erst bestätigen, dann Kraftstoff anfragen/);
    // n245 : la regle vit au MAGASIN — rien n a ete ecrit, meme si l ecran est contourne
    expect((await kraftstoffRepository.uebersicht(MA_ID)).anfragen).toHaveLength(0);
  });

  it("la BAUSTELLE SECONDAIRE non confirmee ferme la porte, meme si la primaire est confirmee", async () => {
    const eDo = await amTag(DO);
    await bestaetige(eDo);
    const eSo = await amTag(SO);       // celle-ci reste non confirmee
    const eDo2 = await amTag(DO);
    await expect(kraftstoffRepository.einreichen({
      ...alsAnfrage(eDo2),
      baustellen: [{ schichtId: eDo2.id, primaer: true }, { schichtId: eSo.id }],
    })).rejects.toThrow(/Erst bestätigen/);
    expect((await kraftstoffRepository.uebersicht(MA_ID)).anfragen).toHaveLength(0);
  });

  it("une fois confirmee, la MEME demande passe — le declencheur est la confirmation, rien d autre", async () => {
    const e0 = await amTag(SO);
    await bestaetige(e0);
    const e = await amTag(SO);
    const neu = await kraftstoffRepository.einreichen(alsAnfrage(e));
    expect(neu.status).toBe("eingereicht");
    expect(neu.schichtId).toBe(e.id);
  });

  it("la relance du justificatif manquant s escalade avec les jours (3 / 7 / 14)", async () => {
    const e0 = await amTag(SO); await bestaetige(e0);
    const e = await amTag(SO);
    const a = await kraftstoffRepository.einreichen(alsAnfrage(e));
    const tx = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 8.62, notiz: "ok", bearbeiter: CHEF });
    const st = S();
    const transaktion = st.transaktionen.find((t) => t.id === tx.transaktionId);
    const beleg = st.belege.find((b) => b.transaktionId === tx.transaktionId);
    const vue = { ...st.anfragen.find((x) => x.id === a.id), transaktion, beleg };
    expect(belegFehlt(vue), "au lendemain de la Freigabe, le ticket MANQUE").toBe(true);
    const ab = Date.parse(transaktion.gesendetAm);
    const jours = [1, 4, 9, 30].map((d) => belegFehltSeitTagen(vue, new Date(ab + d * 86400000)));
    expect(jours, "l age du ticket manquant se compte depuis le VERSEMENT").toEqual([1, 4, 9, 30]);
    // les paliers de relance sont nommes, croissants, et couvrent 3 / 7 / 14 jours
    const stufen = MAHN_STUFEN.map((s) => s.tage);
    expect(stufen).toEqual([3, 7, 14]);
    const atteint = (n) => MAHN_STUFEN.filter((s) => n >= s.tage).length;
    expect(jours.map(atteint), "la relance ne recule jamais avec le temps").toEqual([0, 1, 2, 3]);
    // une fois le ticket depose, la chasse s arrete
    await kraftstoffRepository.belegEinreichen({
      maId: MA_ID, transaktionId: tx.transaktionId, dateiId: "d", belegBetrag: 8.62 });
    const st2 = S();
    expect(belegFehlt({ ...vue, beleg: st2.belege.find((b) => b.transaktionId === tx.transaktionId) })).toBe(false);
  });
});

// ------------------------------------------------------------
//  A3 · LE CYCLE DE VIE
// ------------------------------------------------------------
describe("R15 · A3 — creee, acceptee ou refusee, versee, justifiee, soldee", () => {
  const offen = async () => {
    const e0 = await amTag(SO); await bestaetige(e0);
    return kraftstoffRepository.einreichen(alsAnfrage(await amTag(SO)));
  };

  it("le cycle complet parcourt les QUATRE phases nommees, dans l ordre, sans en sauter", async () => {
    const a = await offen();
    const vu = [];
    const lies = () => {
      const st = S();
      const x = st.anfragen.find((y) => y.id === a.id);
      const tx = st.transaktionen.find((t) => t.anfrageId === a.id) || null;
      const beleg = tx ? st.belege.find((b) => b.transaktionId === tx.id) || null : null;
      return { ...x, transaktion: tx, beleg };
    };
    vu.push(transaktionsPhase(lies()));
    const tx = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 8.62, notiz: "ok", bearbeiter: CHEF });
    vu.push(transaktionsPhase(lies()));
    await kraftstoffRepository.belegEinreichen({
      maId: MA_ID, transaktionId: tx.transaktionId, dateiId: "d", belegBetrag: 8.62 });
    vu.push(transaktionsPhase(lies()));
    const bel = S().belege.find((b) => b.transaktionId === tx.transaktionId);
    await kraftstoffRepository.belegPruefen({ belegId: bel.id, betragFinal: 8.62, bearbeiter: CHEF });
    vu.push(transaktionsPhase(lies()));

    expect(vu, "les quatre phases du module, dans l ordre").toEqual(PHASEN);
    expect(S().anfragen.find((x) => x.id === a.id).status).toBe("abgeschlossen");
    // soldee : plus rien au compte
    expect((await kraftstoffRepository.uebersicht(MA_ID)).saldo).toBe(0);
    // et la file de la Dispo ne la garde plus en attente
    const buckets = nachPhasen([{ ...S().anfragen.find((x) => x.id === a.id) }]);
    expect(Object.keys(buckets)).toEqual(expect.arrayContaining(PHASEN));
  });

  it("un REFUS ferme le dossier : motif obligatoire, aucune transaction, rien d ouvert en silence", async () => {
    const a = await offen();
    await expect(kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "  ", bearbeiter: CHEF }))
      .rejects.toThrow(/Ablehnungsgrund ist Pflicht/);
    await kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "Fahrgemeinschaft moeglich", bearbeiter: CHEF });
    const st = S();
    const x = st.anfragen.find((y) => y.id === a.id);
    expect(x.status).toBe("abgelehnt");
    expect(x.ablehnungsgrund).toBe("Fahrgemeinschaft moeglich");
    expect(st.transaktionen.filter((t) => t.anfrageId === a.id), "un refus ne verse rien").toHaveLength(0);
    expect(st.belege, "un refus ne cree aucun Tankbeleg a relancer").toHaveLength(0);
    expect(st.bewegungen, "un refus ne touche pas le compte").toHaveLength(0);
    // et le refus est TERMINAL : on ne le retourne pas en douce en acceptation
    await expect(kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 5, notiz: "doch", bearbeiter: CHEF }))
      .rejects.toThrow(/bereits bearbeitet/);
  });

  it("une acceptation exige sa NOTE : l argent ne sort pas sans documentation", async () => {
    const a = await offen();
    await expect(kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 8.62, notiz: "", bearbeiter: CHEF }))
      .rejects.toThrow(/Notiz ist Pflicht/);
    expect(S().transaktionen).toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  A6 · LA REPETITION
// ------------------------------------------------------------
describe("R15 · A6 — la repetition ne cree jamais un deuxieme euro", () => {
  const bereit = async () => {
    const e0 = await amTag(SO); await bestaetige(e0);
    return await amTag(SO);
  };

  it("la DOUBLE SOUMISSION du Stepper (meme clientRequestId) ne fait qu UNE demande", async () => {
    const e = await bereit();
    const req = { ...alsAnfrage(e), clientRequestId: "req-stepper-1" };
    const a1 = await kraftstoffRepository.einreichen({ ...req });
    const a2 = await kraftstoffRepository.einreichen({ ...req });
    expect(a2.id).toBe(a1.id);
    expect((await kraftstoffRepository.uebersicht(MA_ID)).anfragen).toHaveLength(1);
  });

  it("le DOUBLE VERSEMENT est interdit : la deuxieme acceptation est refusee, l argent ne double pas", async () => {
    const e = await bereit();
    const a = await kraftstoffRepository.einreichen(alsAnfrage(e));
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 8.62, notiz: "ok", bearbeiter: CHEF });
    await expect(kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 8.62, notiz: "ok", bearbeiter: CHEF }))
      .rejects.toThrow(/bereits bearbeitet/);
    const st = S();
    expect(st.transaktionen.filter((t) => t.anfrageId === a.id)).toHaveLength(1);
    expect(st.belege).toHaveLength(1);
  });

  it("F5 en plein depot de ticket : le deuxieme depot est refuse et le compte n est PAS debite deux fois", async () => {
    const e = await bereit();
    const a = await kraftstoffRepository.einreichen(alsAnfrage(e));
    const tx = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 10, notiz: "ok", bearbeiter: CHEF });
    await kraftstoffRepository.belegEinreichen({
      maId: MA_ID, transaktionId: tx.transaktionId, dateiId: "d1", belegBetrag: 7 });
    const saldo1 = (await kraftstoffRepository.uebersicht(MA_ID)).saldo;
    expect(saldo1).toBe(-3);
    await expect(kraftstoffRepository.belegEinreichen({
      maId: MA_ID, transaktionId: tx.transaktionId, dateiId: "d1", belegBetrag: 7 }))
      .rejects.toThrow(/bereits eingereicht/);
    expect((await kraftstoffRepository.uebersicht(MA_ID)).saldo,
      "F5 aurait double la dette").toBe(-3);
    expect(S().belege.filter((b) => b.transaktionId === tx.transaktionId)).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  A7 · LA PANNE
// ------------------------------------------------------------
describe("R15 · A7 — la panne ne laisse ni demi-ecriture ni double versement", () => {
  const bereit = async () => {
    const e0 = await amTag(SO); await bestaetige(e0);
    return await amTag(SO);
  };

  it("un depot de ticket sur une transaction INEXISTANTE n ecrit rien du tout", async () => {
    const e = await bereit();
    const a = await kraftstoffRepository.einreichen(alsAnfrage(e));
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 10, notiz: "ok", bearbeiter: CHEF });
    const avant = JSON.stringify(S());
    await expect(kraftstoffRepository.belegEinreichen({
      maId: MA_ID, transaktionId: "tx-fantome", dateiId: "d", belegBetrag: 5 }))
      .rejects.toThrow(/Transaktion nicht gefunden/);
    expect(JSON.stringify(S()), "un echec a laisse une trace d ecriture").toBe(avant);
  });

  it("une acceptation qui echoue en cours de route ne verse RIEN, et le retour reussit une seule fois", async () => {
    const e = await bereit();
    const a = await kraftstoffRepository.einreichen(alsAnfrage(e));
    // la panne : le montant n arrive pas (formulaire coupe)
    await expect(kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: null, notiz: "ok", bearbeiter: CHEF }))
      .rejects.toThrow(/fehlt oder ist negativ/);
    expect(S().transaktionen).toHaveLength(0);
    expect(S().anfragen.find((x) => x.id === a.id).status,
      "l Anfrage reste ouverte, elle n est pas coincee a mi-chemin").toBe("eingereicht");
    // le retour de reseau : elle passe, UNE fois
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 8.62, notiz: "ok", bearbeiter: CHEF });
    expect(S().transaktionen).toHaveLength(1);
  });

  it("un magasin CORROMPU ne fait crasher aucune lecture — la panne se lit, elle n explose pas", async () => {
    MEM[FUELREQ_KEY] = { anfragen: null, transaktionen: "x", belege: undefined };
    const u = await kraftstoffRepository.uebersicht(MA_ID);
    expect(u.anfragen).toEqual([]);
    expect(u.saldo).toBe(0);
    const l = await kraftstoffRepository.leitstand();
    expect(l).toBeTruthy();
  });
});
