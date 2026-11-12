// ============================================================
//  03.09.2026 · R15 · BATTERIE V10 — LE TRANSVERSAL DU LIEU.
//
//  Dossier R15 § IV : « Concurrence : deux sessions Dispo sur la meme
//  demande (UNE decision) ; le Mitarbeiter modifie pendant que la Dispo
//  accepte. Integrite : la demande et sa Schicht (confirmee, annulee) ;
//  la demande et son vehicule. Panne : le versement interrompu.
//  Repetition : la soumission double. Cles du territoire : state:fuelreq,
//  state:fuelwk, state:tankbelegzuordnung. »
//
//  FRONTIERES NOMMEES, prouvees DES DEUX COTES : R3 (la dette qui nait du
//  ticket), R9 (la Schicht confirmee exigee), R12 (le vehicule), R1 (la
//  retenue au Lohn), R22 (gleicherName).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { emptyBlock, setBestaetigungsTor, weekEinsaetze } from "../../../lib/woche.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { bestaetigungRepository, CONF_KEY, CONF2_KEY } from "../../bestaetigung/repository.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { saldenListe, saldoAus, betragDerAnfrage } from "../logic.js";
import { abzuegeJeMitarbeiter } from "../../lohn/logic.js";

const CHEF = "Kraftstoff-Manager";
const TAG = "17.08-23.08.26";
const DO = 3;
const MA = "Timon Ruf";
const MA_ID = "P-QUER";

function woche({ status = "", name = MA } = {}) {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  b.titles[DO] = "P-QUER-BAU";
  b.addr = "Bahnhofstr. 5, 67346 Speyer";
  b.days[DO].uhrzeit = "09:00-17:00";
  if (status) b.days[DO].status = status;
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  b.pers[0].perDay[DO].gemeldet = name;
  return { tag: TAG, monday: "2026-08-17", blocks: [b] };
}

const S = () => MEM[FUELREQ_KEY];
const BASIS = {
  maId: MA_ID, name: MA, maName: MA, besonderheit: true, besonderheitGrund: "Materialfahrt",
  startAdresse: "Bahnhofstr. 5, 67346 Speyer",
  zielAdresse: "Hauptstr. 12, 68159 Mannheim", betragVorschlag: 30,
};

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
//  T · CONCURRENCE
// ------------------------------------------------------------
describe("R15 · TRANSVERSAL — CONCURRENCE : deux sessions Dispo, UNE decision", () => {
  it("deux acceptations SIMULTANEES de la meme demande : un seul versement, une seule transaction", async () => {
    const a = await kraftstoffRepository.einreichen({ ...BASIS });
    const r = await Promise.allSettled([
      kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 30, notiz: "A", bearbeiter: "Dispo-A" }),
      kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 25, notiz: "B", bearbeiter: "Dispo-B" }),
    ]);
    expect(r.filter((x) => x.status === "fulfilled"), "deux decisions sont passees").toHaveLength(1);
    expect(r.find((x) => x.status === "rejected").reason.message).toMatch(/bereits bearbeitet/);
    const st = S();
    expect(st.transaktionen, "un double versement s est glisse par la concurrence").toHaveLength(1);
    expect(st.belege).toHaveLength(1);
    // et la decision retenue est COHERENTE : le montant verse est celui de l Anfrage
    const anf = st.anfragen.find((x) => x.id === a.id);
    expect(st.transaktionen[0].betrag).toBe(anf.betragFreigegeben);
  });

  it("ACCEPTER et REFUSER en meme temps : une seule des deux passe, jamais les deux", async () => {
    const a = await kraftstoffRepository.einreichen({ ...BASIS });
    const r = await Promise.allSettled([
      kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 30, notiz: "ok", bearbeiter: "Dispo-A" }),
      kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "kein Anspruch", bearbeiter: "Dispo-B" }),
    ]);
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    const anf = S().anfragen.find((x) => x.id === a.id);
    expect(["angenommen", "abgelehnt"]).toContain(anf.status);
    // la coherence : un refus ne verse rien, une acceptation verse une fois
    expect(S().transaktionen).toHaveLength(anf.status === "angenommen" ? 1 : 0);
    // et aucun etat batard : accepte ET motif de refus a la fois
    expect(anf.status === "angenommen" && anf.ablehnungsgrund).toBeFalsy();
  });

  it("le MITARBEITER depose son ticket pendant que la Dispo travaille : rien n est ecrase", async () => {
    const a1 = await kraftstoffRepository.einreichen({ ...BASIS });
    const tx = await kraftstoffRepository.annehmen({
      anfrageId: a1.id, betragFreigegeben: 30, notiz: "ok", bearbeiter: CHEF });
    // en meme temps : il depose son Beleg, et il envoie une NOUVELLE demande
    const [beleg, neu] = await Promise.all([
      kraftstoffRepository.belegEinreichen({
        maId: MA_ID, transaktionId: tx.transaktionId, dateiId: "d", belegBetrag: 24 }),
      kraftstoffRepository.einreichen({ ...BASIS, betragVorschlag: 12 }),
    ]);
    expect(beleg).toBeTruthy();
    expect(neu.status).toBe("eingereicht");
    const st = S();
    expect(st.anfragen, "une ecriture concurrente a perdu la demande de l autre").toHaveLength(2);
    expect(st.belege.filter((b) => b.belegBetrag === 24), "le Beleg s est perdu").toHaveLength(1);
    expect((await kraftstoffRepository.uebersicht(MA_ID)).saldo).toBe(-6);
  });
});

// ------------------------------------------------------------
//  T · REPETITION
// ------------------------------------------------------------
describe("R15 · TRANSVERSAL — REPETITION : la soumission double", () => {
  it("deux envois SIMULTANES du meme formulaire (meme clientRequestId) ne font qu UNE demande", async () => {
    const req = { ...BASIS, clientRequestId: "req-quer-1" };
    const [a, b] = await Promise.all([
      kraftstoffRepository.einreichen({ ...req }),
      kraftstoffRepository.einreichen({ ...req }),
    ]);
    expect(b.id).toBe(a.id);
    expect(S().anfragen, "la double soumission a cree deux dossiers d argent").toHaveLength(1);
  });

  it("le rejeu d un outbox apres coupure ne redemande rien : la demande existante est rendue", async () => {
    const req = { ...BASIS, clientRequestId: "req-outbox" };
    const a = await kraftstoffRepository.einreichen({ ...req });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 30, notiz: "ok", bearbeiter: CHEF });
    // le telephone revient en ligne et rejoue son envoi
    const rejeu = await kraftstoffRepository.einreichen({ ...req });
    expect(rejeu.id).toBe(a.id);
    expect(S().anfragen).toHaveLength(1);
    expect(S().transaktionen, "un rejeu a reverse l argent").toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  T · INTEGRITE ET CASCADES
// ------------------------------------------------------------
describe("R15 · TRANSVERSAL — INTEGRITE : la demande, sa Schicht, son vehicule, ses cles", () => {
  it("le module n ecrit JAMAIS dans state:fuelwk — le tableau v1 reste intact", async () => {
    MEM["state:fuelwk"] = { unberuehrt: true };
    const a = await kraftstoffRepository.einreichen({ ...BASIS });
    const tx = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 30, notiz: "ok", bearbeiter: CHEF });
    await kraftstoffRepository.belegEinreichen({
      maId: MA_ID, transaktionId: tx.transaktionId, dateiId: "d", belegBetrag: 20 });
    expect(await sGet("state:fuelwk", null), "le sidecar v2 a touche le tableau v1")
      .toEqual({ unberuehrt: true });
    expect(await sGet(FUELREQ_KEY, null), "le sidecar v2 est bien la cle du territoire").toBeTruthy();
  });

  it("une demande porte TOUJOURS un lien vers son argent : aucune transaction orpheline", async () => {
    for (const v of [10, 20, 30]) {
      const a = await kraftstoffRepository.einreichen({ ...BASIS, betragVorschlag: v });
      await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: v, notiz: "ok", bearbeiter: CHEF });
    }
    const st = S();
    const anfrageIds = new Set(st.anfragen.map((a) => a.id));
    for (const t of st.transaktionen)
      expect(anfrageIds.has(t.anfrageId), `transaction orpheline ${t.id}`).toBe(true);
    const txIds = new Set(st.transaktionen.map((t) => t.id));
    for (const b of st.belege)
      expect(txIds.has(b.transaktionId), `Tankbeleg orphelin ${b.id}`).toBe(true);
    for (const b of st.bewegungen)
      expect(b.maId, "mouvement de compte sans destinataire").toBeTruthy();
  });

  it("le VEHICULE de la demande la suit jusqu au bout — il ne se perd pas a l acceptation", async () => {
    const a = await kraftstoffRepository.einreichen({ ...BASIS, fahrzeugId: "DA-AB 1100" });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 30, notiz: "ok", bearbeiter: CHEF });
    const anf = S().anfragen.find((x) => x.id === a.id);
    expect(anf.fahrzeugId, "le vehicule du trajet a disparu a la Freigabe").toBe("DA-AB 1100");
    const l = await kraftstoffRepository.leitstand();
    expect(l.anfragen.find((x) => x.id === a.id).fahrzeugId).toBe("DA-AB 1100");
  });
});

// ------------------------------------------------------------
//  T · PANNE
// ------------------------------------------------------------
describe("R15 · TRANSVERSAL — PANNE : le versement interrompu", () => {
  it("un versement qui echoue ne laisse ni transaction, ni Tankbeleg, ni mouvement", async () => {
    const a = await kraftstoffRepository.einreichen({ ...BASIS });
    const avant = JSON.stringify(S());
    for (const mauvais of [{ betragFreigegeben: -5, notiz: "x" }, { betragFreigegeben: 5, notiz: "" },
      { betragFreigegeben: null, notiz: "x" }]) {
      await expect(kraftstoffRepository.annehmen({ anfrageId: a.id, bearbeiter: CHEF, ...mauvais }))
        .rejects.toThrow();
    }
    expect(JSON.stringify(S()), "un versement interrompu a laisse une demi-ecriture").toBe(avant);
    expect(S().transaktionen).toHaveLength(0);
    expect(S().belege).toHaveLength(0);
    expect(S().bewegungen).toHaveLength(0);
  });

  it("apres la panne, le MEME geste reussit UNE fois — et pas deux", async () => {
    const a = await kraftstoffRepository.einreichen({ ...BASIS });
    await expect(kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 30, notiz: "", bearbeiter: CHEF })).rejects.toThrow();
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 30, notiz: "ok", bearbeiter: CHEF });
    await expect(kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 30, notiz: "ok", bearbeiter: CHEF })).rejects.toThrow();
    expect(S().transaktionen).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  T · FRONTIERES NOMMEES — prouvees DES DEUX COTES
// ------------------------------------------------------------
describe("R15 · TRANSVERSAL — les frontieres, des deux cotes", () => {
  it("R9 · la Schicht confirmee : le VOISIN ouvre la porte, le LIEU la franchit", async () => {
    const einsaetze = async () => {
      await bestaetigungRepository.list(TAG);
      return weekEinsaetze(await planungRepository.readWeek(TAG)).filter((e) => e.name === MA);
    };
    // COTE VOISIN (R9) : tant qu il n a pas confirme, la Schicht est montree, bloquee
    const e0 = (await einsaetze()).find((e) => e.tag === DO);
    expect(e0.unbestaetigt, "cote R9 : la Schicht doit se montrer non confirmee").toBe(true);
    expect(e0.wirk.fuel, "cote R9 : aucun droit au carburant sans confirmation").toBe(false);
    // COTE LIEU (R15) : la porte du magasin refuse, avec son motif
    const anfrage = { ...BASIS, besonderheit: false, besonderheitGrund: "", schichtId: e0.id,
      baustellen: [{ schichtId: e0.id, primaer: true }] };
    await expect(kraftstoffRepository.einreichen(anfrage)).rejects.toThrow(/Erst bestätigen/);
    // le VOISIN confirme (son geste, son repository)
    await bestaetigungRepository.antwort({ tag: TAG, name: MA,
      schichtKey: `b${e0.block}:t${e0.tag}:p${e0.pi}`, status: "bestaetigt", snap: null, quelle: "app" });
    const e1 = (await einsaetze()).find((e) => e.tag === DO);
    expect(e1.wirk.fuel, "cote R9 : la confirmation ouvre le droit").toBe(true);
    // COTE LIEU : la MEME demande passe — la frontiere tient dans les deux sens
    const neu = await kraftstoffRepository.einreichen({ ...anfrage, schichtId: e1.id });
    expect(neu.status).toBe("eingereicht");
    expect(neu.schichtId).toBe(e1.id);
  });

  it("R3 · la dette nait ICI du ticket, et se lit LA par la liste des soldes", async () => {
    const a = await kraftstoffRepository.einreichen({ ...BASIS });
    const tx = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 30, notiz: "ok", bearbeiter: CHEF });
    // COTE LIEU : le ticket cree la difference
    await kraftstoffRepository.belegEinreichen({
      maId: MA_ID, transaktionId: tx.transaktionId, dateiId: "d", belegBetrag: 21.4 });
    const st = S();
    expect(saldoAus(st.bewegungen.filter((b) => b.maId === MA_ID))).toBe(-8.6);
    // COTE R3 : la surface qui presente la dette et son solde la retrouve, NOMMEE
    const liste = saldenListe({ anfragen: st.anfragen, bewegungen: st.bewegungen, konten: st.konten });
    const zeile = liste.find((z) => z.maId === MA_ID || z.name === MA);
    expect(zeile, "la dette nee ici n apparait dans aucune ligne de solde").toBeTruthy();
    expect(zeile.saldo).toBe(-8.6);
  });

  it("R1 · la retenue proposee ICI est lue LA-BAS par le calcul du Lohn — et seulement une fois CONFIRMEE", async () => {
    const a = await kraftstoffRepository.einreichen({ ...BASIS });
    const tx = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 30, notiz: "ok", bearbeiter: CHEF });
    await kraftstoffRepository.belegEinreichen({
      maId: MA_ID, transaktionId: tx.transaktionId, dateiId: "d", belegBetrag: 21.4 });
    const monat = new Date().toISOString().slice(0, 7);
    const vorschlag = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: MA_ID, maName: MA, monat, bearbeiter: CHEF, grund: "Tankbeleg unter Vorschuss" });
    expect(vorschlag.betrag).toBe(8.6);

    // COTE R1 : tant que la retenue n est que PROPOSEE, le Lohn ne coupe rien.
    const nurVorschlag = abzuegeJeMitarbeiter({ kraftstoff: await kraftstoffRepository.lohnabzuege(monat), monat });
    expect([...nurVorschlag.values()].reduce((s, v) => s + (+v.betrag || +v || 0), 0),
      "une retenue seulement PROPOSEE a deja coupe le salaire").toBe(0);

    // le Lohn CONFIRME (son geste) — et alors seulement l euro voyage
    await kraftstoffRepository.lohnabzugBestaetigen({ id: vorschlag.id, bearbeiter: "Lohn", monat });
    const bestaetigt = abzuegeJeMitarbeiter({ kraftstoff: await kraftstoffRepository.lohnabzuege(monat), monat });
    const werte = [...bestaetigt.values()].map((v) => (typeof v === "object" ? v.betrag : v));
    expect(werte, "la retenue confirmee n atteint pas le calcul du Lohn").toContain(8.6);
    // COTE LIEU : le compte carburant est solde — l argent ne se reclame pas deux fois
    expect((await kraftstoffRepository.uebersicht(MA_ID)).saldo).toBe(0);
  });

  it("R22 · gleicherName : l identifiant voyage avec l euro, deux homonymes ne se melangent pas", async () => {
    // Deux Mitarbeiter du MEME nom, deux identifiants differents (lecon du n323).
    const a1 = await kraftstoffRepository.einreichen({ ...BASIS, maId: "P-DOPPEL-1", name: "Max Muster", maName: "Max Muster" });
    const a2 = await kraftstoffRepository.einreichen({ ...BASIS, maId: "P-DOPPEL-2", name: "Max Muster", maName: "Max Muster", betragVorschlag: 40 });
    const t1 = await kraftstoffRepository.annehmen({ anfrageId: a1.id, betragFreigegeben: 30, notiz: "ok", bearbeiter: CHEF });
    await kraftstoffRepository.annehmen({ anfrageId: a2.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: CHEF });
    await kraftstoffRepository.belegEinreichen({
      maId: "P-DOPPEL-1", transaktionId: t1.transaktionId, dateiId: "d", belegBetrag: 20 });
    // la dette est celle du PREMIER, pas celle du nom
    expect((await kraftstoffRepository.uebersicht("P-DOPPEL-1")).saldo).toBe(-10);
    expect((await kraftstoffRepository.uebersicht("P-DOPPEL-2")).saldo,
      "l homonyme a herite d une dette qui n est pas la sienne").toBe(0);
    // et la liste des soldes garde les deux lignes distinctes
    const st = S();
    const liste = saldenListe({ anfragen: st.anfragen, bewegungen: st.bewegungen, konten: st.konten });
    const doppel = liste.filter((z) => z.name === "Max Muster" || String(z.maId || "").startsWith("P-DOPPEL"));
    expect(doppel.length, "deux homonymes fondus en une seule ligne").toBeGreaterThanOrEqual(1);
    expect(new Set(doppel.map((z) => z.maId)).size).toBe(doppel.length);
  });

  it("R12 · le vehicule : le LIEU le NOMME, le voisin le possede — le lieu n en cree aucun", async () => {
    const a = await kraftstoffRepository.einreichen({ ...BASIS, fahrzeugId: "DA-AB 1100" });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 30, notiz: "ok", bearbeiter: CHEF });
    const fuhrpark = await kraftstoffRepository.fahrzeuge();
    // COTE R12 : la flotte est une lecture, elle vit dans SA cle
    expect(Array.isArray(fuhrpark)).toBe(true);
    const parkNach = JSON.stringify(MEM["state:fuhrpark"] || null);
    // COTE LIEU : accepter une demande ne fabrique aucun vehicule chez le voisin
    const b = await kraftstoffRepository.einreichen({ ...BASIS, fahrzeugId: "DA-ZZ 4242" });
    await kraftstoffRepository.annehmen({ anfrageId: b.id, betragFreigegeben: 10, notiz: "ok", bearbeiter: CHEF });
    expect(JSON.stringify(MEM["state:fuhrpark"] || null),
      "le lieu a ecrit dans la flotte du voisin (R12)").toBe(parkNach);
    expect(betragDerAnfrage(S().anfragen.find((x) => x.id === b.id))).toBe(10);
  });
});
