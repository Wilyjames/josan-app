// ============================================================
//  03.09.2026 · R15 · BATTERIE V10 — A2 (un chiffre suivi de bout en bout),
//  A11 (l argent) et A13 (la trace).
//
//  CE QUI SE JOUE. Le dossier R15 (III · A2) demande UNE avance suivie :
//  « la demande, le montant accorde, le versement, le ticket lu, la
//  difference, la dette (frontiere R3), la retenue au Lohn (frontiere R1) ;
//  au centime sur toute la chaine ». A11 ajoute : « la porte d ici n encaisse
//  JAMAIS sans ligne ». A13 : « qui a demande, qui a accepte, qui a verse,
//  qui a lu le ticket ».
//
//  On joue la chaine ENTIERE par les portes reelles du magasin en memoire
//  (kraftstoffRepository), sans mocker ni le journal (lib/verlauf) ni les
//  notifications — chaque etape est mesuree sur le meme euro.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { betragDerAnfrage, freigabeAbweichung, saldoAus, belegDifferenz } from "../logic.js";
import { kraftstoffPrognose } from "../plausibilitaet.js";

const MA = { id: "P-A2", name: "Timon Ruf" };
const CHEF = "Kraftstoff-Manager";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

const journal = () => verlaufListe("kraftstoff");
const zeile = async (aktion) => (await journal()).find((e) => e.aktion === aktion) || null;
const S = async () => MEM[FUELREQ_KEY];

/** La demande neuve : pas de schichtId → aucune porte Schicht a franchir ici
 *  (le declencheur Schicht est joue en A4, banc agenten-axe-r15-a3-a4-a6-a7). */
const ANFRAGE = {
  maId: MA.id, name: MA.name, maName: MA.name,
  besonderheit: true, besonderheitGrund: "Sonderfahrt Speyer",
  startAdresse: "Bahnhofstr. 5, 67346 Speyer",
  zielAdresse: "Hauptstr. 12, 68159 Mannheim",
  kmBerechnet: 42.4, betragVorschlag: 61.63,
  fahrzeugId: "DA-AB 1100",
};

describe("R15 · A2 — UN CHIFFRE SUIVI DE BOUT EN BOUT (au centime)", () => {
  it("la demande, la freigabe rognee, le versement, le ticket, la dette : le meme euro a chaque etape", async () => {
    const a = await kraftstoffRepository.einreichen({ ...ANFRAGE });
    expect(a.status).toBe("eingereicht");
    // ① la demande porte le Vorschlag, JAMAIS un montant accorde
    expect(a.betragVorschlag).toBe(61.63);
    expect(a.betragFreigegeben).toBe(null);

    // ② le manager rogne : 55,00 € accordes sur 61,63 € demandes
    const r = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 55, notiz: "Nur Hinfahrt bezahlt", bearbeiter: CHEF });
    expect(r.betragFreigegeben).toBe(55);
    expect(r.auszahlung, "sans Aufrechnung, le verse EST l accorde").toBe(55);

    const st1 = await S();
    const anf1 = st1.anfragen.find((x) => x.id === a.id);
    expect(anf1.status).toBe("angenommen");
    // ③ l autorite du module et l ecart au Vorschlag disent la meme chose
    expect(betragDerAnfrage(anf1)).toBe(55);
    expect(freigabeAbweichung(anf1)).toBe(-6.63);

    // ④ le versement : UNE transaction, du montant EXACT
    const tx = st1.transaktionen.find((t) => t.anfrageId === a.id);
    expect(st1.transaktionen.filter((t) => t.anfrageId === a.id)).toHaveLength(1);
    expect(tx.betrag).toBe(55);

    // ⑤ le ticket : le MA a depense 48,90 € — il rend 6,10 € de moins
    await kraftstoffRepository.belegEinreichen({
      maId: MA.id, transaktionId: tx.id, dateiId: "d-1", belegBetrag: 48.9, ocrBetrag: 48.9 });
    const st2 = await S();
    const bel = st2.belege.find((b) => b.transaktionId === tx.id);
    expect(bel.belegBetrag).toBe(48.9);
    expect(bel.betragGesendet).toBe(55);
    expect(belegDifferenz(48.9, 55), "la difference au centime").toBe(-6.1);

    // ⑥ LA DETTE (frontiere R3) : elle est NEE ici, au compte du MA
    const bew = st2.bewegungen.filter((b) => b.maId === MA.id);
    expect(bew.length, "aucune ecriture muette : la dette a sa ligne").toBeGreaterThan(0);
    const uebersicht = await kraftstoffRepository.uebersicht(MA.id);
    expect(uebersicht.saldo, "le solde du MA, au centime").toBe(-6.1);
    expect(saldoAus(uebersicht.bewegungen)).toBe(-6.1);

    // ⑦ la Pruefung tranche : le manager corrige a 50,00 € — la dette RETRECIT
    const p = await kraftstoffRepository.belegPruefen({
      belegId: bel.id, betragFinal: 50, ocrUebernommen: false, bearbeiter: CHEF });
    expect(p.betragFinal).toBe(50);
    expect(p.differenz).toBe(-5);
    expect(p.korrektur, "seul le DELTA passe au compte").toBe(1.1);
    const u2 = await kraftstoffRepository.uebersicht(MA.id);
    expect(u2.saldo, "5,00 € de dette, pas 11,10 € (aucun double comptage)").toBe(-5);

    // ⑧ la retenue au Lohn (frontiere R1) part du MEME chiffre
    const lohn = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: MA.id, maName: MA.name, monat: "2026-09", bearbeiter: CHEF, grund: "Tankbeleg unter Vorschuss" });
    expect(lohn.betrag, "la retenue proposee = la dette exacte").toBe(5);
  });

  it("l argent d une demande CLOSE ne bouge plus : la Pruefung est le dernier mot", async () => {
    const a = await kraftstoffRepository.einreichen({ ...ANFRAGE });
    const tx0 = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 20, notiz: "ok", bearbeiter: CHEF });
    await kraftstoffRepository.belegEinreichen({
      maId: MA.id, transaktionId: tx0.transaktionId, dateiId: "d", belegBetrag: 18 });
    const bel = (await S()).belege.find((b) => b.transaktionId === tx0.transaktionId);
    await kraftstoffRepository.belegPruefen({ belegId: bel.id, betragFinal: 18, bearbeiter: CHEF });
    const saldoNach = (await kraftstoffRepository.uebersicht(MA.id)).saldo;
    // deuxieme Pruefung : refusee — le montant est tranche
    await expect(kraftstoffRepository.belegPruefen({ belegId: bel.id, betragFinal: 1, bearbeiter: CHEF }))
      .rejects.toThrow(/nicht prüfbar/i);
    expect((await kraftstoffRepository.uebersicht(MA.id)).saldo).toBe(saldoNach);
  });
});

describe("R15 · A11 — L ARGENT : aucune porte n encaisse sans ligne", () => {
  it("chaque mouvement de compte porte un motif, une reference et une date", async () => {
    const a = await kraftstoffRepository.einreichen({ ...ANFRAGE });
    const tx = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 30, notiz: "ok", bearbeiter: CHEF });
    await kraftstoffRepository.belegEinreichen({
      maId: MA.id, transaktionId: tx.transaktionId, dateiId: "d", belegBetrag: 21.55 });
    const st = await S();
    for (const b of st.bewegungen) {
      expect(b.id, "une ecriture sans identite").toBeTruthy();
      expect(b.maId, "une ecriture sans destinataire").toBeTruthy();
      expect(b.grund, "une ecriture sans motif — le n278 vaut pour toutes les portes").toBeTruthy();
      expect(b.refId, "une ecriture sans reference a l acte").toBeTruthy();
      expect(String(b.createdAt)).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(Number.isFinite(+b.betrag)).toBe(true);
    }
  });

  it("ZERO accorde vaut zero partout — la prevision n annonce pas un argent jamais verse", async () => {
    const a = await kraftstoffRepository.einreichen({ ...ANFRAGE });
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 0, notiz: "Fahrgemeinschaft — kein eigener Tank", bearbeiter: CHEF });
    const anf = (await S()).anfragen.find((x) => x.id === a.id);
    expect(anf.status).toBe("angenommen");
    expect(anf.betragFreigegeben).toBe(0);
    expect(betragDerAnfrage(anf), "l autorite du module").toBe(0);
    expect(kraftstoffPrognose([anf], { budget: 0 }).bisher,
      "la prevision du mois ne remonte pas au Vorschlag").toBe(0);
  });

  it("un montant NEGATIF ne sort jamais de la porte", async () => {
    const a = await kraftstoffRepository.einreichen({ ...ANFRAGE });
    await expect(kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: -1, notiz: "x", bearbeiter: CHEF }))
      .rejects.toThrow(/negativ/i);
    expect((await S()).transaktionen, "rien n a ete verse").toHaveLength(0);
  });

  it("le centime tient sur une chaine de trois tickets (aucune derive flottante)", async () => {
    const ids = [];
    for (const v of [0.1, 0.2, 0.3]) {
      const a = await kraftstoffRepository.einreichen({ ...ANFRAGE, betragVorschlag: v });
      const t = await kraftstoffRepository.annehmen({
        anfrageId: a.id, betragFreigegeben: v, notiz: "ok", bearbeiter: CHEF });
      ids.push(t.transaktionId);
    }
    const st = await S();
    const summe = st.transaktionen.filter((t) => ids.includes(t.id))
      .reduce((s, t) => s + Math.round(t.betrag * 100), 0) / 100;
    expect(summe).toBe(0.6);
  });
});

describe("R15 · A13 — LA TRACE : qui a demande, accepte, verse, lu le ticket", () => {
  it("les quatre actes du cycle laissent chacun leur ligne au Verlauf, avec leur montant", async () => {
    const a = await kraftstoffRepository.einreichen({ ...ANFRAGE });
    const tx = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 55, notiz: "Nur Hinfahrt", bearbeiter: CHEF });
    await kraftstoffRepository.belegEinreichen({
      maId: MA.id, transaktionId: tx.transaktionId, dateiId: "d", belegBetrag: 48.9 });
    const bel = (await S()).belege.find((b) => b.transaktionId === tx.transaktionId);
    await kraftstoffRepository.belegPruefen({ belegId: bel.id, betragFinal: 48.9, bearbeiter: CHEF });

    const eingereicht = await zeile("anfrage_eingereicht");
    const angenommen = await zeile("anfrage_angenommen");
    const belegDa = await zeile("tankbeleg_eingereicht");
    const geprueft = await zeile("tankbeleg_geprueft");

    for (const [nom, e] of [["demande", eingereicht], ["acceptation", angenommen],
      ["depot du ticket", belegDa], ["controle du ticket", geprueft]]) {
      expect(e, `l acte « ${nom} » ne laisse aucune ligne au Verlauf`).toBeTruthy();
      expect(e.domaene).toBe("kraftstoff");
      expect(String(e.ts)).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(e.akteur, `« ${nom} » sans auteur`).toBeTruthy();
      expect(e.ref, `« ${nom} » sans reference`).toBeTruthy();
    }
    // A13 croise A2 : la ligne PORTE le montant, sinon on relit sans savoir de combien.
    expect(JSON.stringify(angenommen.details)).toMatch(/55/);
    expect(JSON.stringify(geprueft.details)).toMatch(/48,90|48\.9/);
    // le refus a aussi sa ligne, avec son motif
    const b = await kraftstoffRepository.einreichen({ ...ANFRAGE });
    await kraftstoffRepository.ablehnen({ anfrageId: b.id, grund: "Kein Anspruch", bearbeiter: CHEF });
    const abgelehnt = await zeile("anfrage_abgelehnt");
    expect(abgelehnt).toBeTruthy();
    expect(JSON.stringify(abgelehnt.details)).toMatch(/Kein Anspruch/);
  });

  it("la conversation du Tankbeleg (entree 25) atteint le Mitarbeiter et LUI SEUL", async () => {
    const a = await kraftstoffRepository.einreichen({ ...ANFRAGE });
    const tx = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 10, notiz: "ok", bearbeiter: CHEF });
    await kraftstoffRepository.chatSenden({
      transaktionId: tx.transaktionId, von: "dispo", name: CHEF, text: "Bitte Beleg nachreichen" });
    const meins = await kraftstoffRepository.uebersicht(MA.id);
    expect(meins.chats.map((c) => c.text)).toContain("Bitte Beleg nachreichen");
    const fremd = await kraftstoffRepository.uebersicht("P-ANDERER");
    expect(fremd.chats, "la cloison entre collegues").toHaveLength(0);
  });
});
