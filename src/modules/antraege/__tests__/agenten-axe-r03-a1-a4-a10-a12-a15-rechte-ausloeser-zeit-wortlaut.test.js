// ============================================================
//  AGENT R03 · 03.09.2026 — LA BATTERIE EN MACHINE, RUBRIQUES A1 / A4 / A10 /
//  A12 / A15 (et la part JOUABLE de A8).
//
//  DOSSIER : docs/AUTOPILOT/V10/DOSSIERS/R03.md.
//
//  A1 · LES DROITS DU LIEU : « qui accorde un Vorschuss, qui reconnait une
//  perte, qui solde une difference : chaque profil aux quatre verbes […] ; le
//  Mitarbeiter voit SA dette, jamais celle d'un autre ».
//
//  A4 · LES DECLENCHEURS : « la coupe au 15 (entree 115) a son declencheur
//  date ; la relance d'une dette a le sien ».
//
//  A10 · ORPHELINS ET CASCADES : « supprimer un Mitarbeiter endette ; que
//  devient la dette, qui est prevenu, ou va la trace ».
//
//  A12 · LE TEMPS : « le 15 du mois (entree 115) ; la dette a cheval sur deux
//  mois ».
//
//  A15 · SES CLAUSES DU WORTLAUT, VERBATIM (docs/ANFORDERUNGEN-WORTLAUT.md) :
//    (115) l.1662-1671 : « LE VORSCHUSS SE COUPE AU SALAIRE DU 15. […] accordé
//      jusqu'au 15 inclus → coupé au salaire du 15 de CE mois ; accordé après
//      le 15 → au 15 du mois SUIVANT. Le circuit gagne l'étape « abgezogen » :
//      le Lohn-Manager clique « ✂ am 15. abgezogen » (seul un genehmigt peut
//      l'être), l'acte entre au Verlauf, le Mitarbeiter est notifié. Un
//      genehmigt dont le 15 est passé sans coupe s'affiche ÜBERFÄLLIG en
//      rouge ; l'en-tête totalise ce qui est à couper à la prochaine paie. »
//    (24) l.309-320 : la difference du Tankbeleg se solde, la dette revient a
//      zero, « et la trace dit qui a confirmé et quand ».
//    (25) l.324-329 : « LA CONVERSATION AUTOUR DU TANKBELEG DOIT ÊTRE VISIBLE
//      ET RÉPONDABLE CÔTÉ MITARBEITER. […] Le fil de la transaction doit
//      s'afficher chez lui, sous la demande concernée, avec un champ de
//      réponse ; sa réponse repart vers le Kraftstoff-Manager. »
//
//  ETALON n221 — « le vorschuss tombait sans un mot » : un refus porte son
//  motif PARTOUT, y compris jusqu'a la cloche du demandeur.
// ============================================================
import { describe, it, expect, beforeEach, beforeAll, afterAll, vi } from "vitest";

// 16.09.2026 — CE BANC LISAIT L'HORLOGE RÉELLE PAR LE DÉPÔT (`jetzt()`) et
// supposait un « aujourd'hui » d'avant le 15.09 : au 16.09, un Vorschuss décidé
// « maintenant » devenait « fällig erst im Lohn 2026-10 », et la coupe de
// septembre était refusée pour une raison que le banc n'attendait pas. Sept
// bancs du module figent déjà leur date ; celui-ci le fait désormais, au
// dernier jour où la suite entière était verte. Seule `Date` est figée.
beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-09-13T09:00:00.000Z")); });
afterAll(() => { vi.useRealTimers(); });
import { MEM, setDemo } from "../../../lib/storage.js";
import { sonstigeAntraegeRepository } from "../repository.js";
import { abzugFaelligkeit, naechsteFaelligkeit, abzugStand, zustaendigFuer,
  kannBearbeiten, sichtbarTyp, antraegeFuer, antraegeVon } from "../logic.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { kraftstoffRepository } from "../../kraftstoff/repository.js";

const BERTIL = { id: "ma-bertil", name: "Bertil Bornemann" };
const FABIAN = { id: "ma-fabian", name: "Fabian Nack" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

const alle = async () => (await sonstigeAntraegeRepository.uebersicht()).antraege;
/** Les cloches d'un destinataire, tel que l'ecran les demande. */
const glocken = (wer) => notificationsRepository.list(
  wer.startsWith("ma:") ? { art: "ma", id: wer.slice(3) }
    : { art: "dispo", drole: wer.slice(6) });

async function beantragt(who = BERTIL, betrag = 300, id = "va-1") {
  return sonstigeAntraegeRepository.antragStellen({
    id, mitarbeiterId: who.id, name: who.name, typ: "vorschuss",
    betrag, grund: "Vorschuss auf den naechsten Lohn" });
}

// ------------------------------------------------------------
//  A1 — LES DROITS DU LIEU
// ------------------------------------------------------------
describe("R03 · A1 — qui accorde une avance, qui reconnait une perte", () => {
  // 27.10.2026 — Inhaber (§6.17 ①) : l'avance se décide chez la GF et le Lohn ;
  // le Teamleiter la VOIT sans la décider (remplace n°96 pour le Vorschuss).
  it("l'avance se decide chez la Chefin ou le Lohn — le Teamleiter la VOIT sans la decider",
    () => {
      expect(zustaendigFuer("vorschuss")).toEqual(["chefin", "lohn"]);
      for (const r of ["chefin", "lohn", "master"])
        expect(kannBearbeiten(r, "vorschuss"), `${r} doit pouvoir decider`).toBe(true);
      for (const r of ["teamleiter", "verwaltung", "einsatzleiter", "mitarbeiter"])
        expect(kannBearbeiten(r, "vorschuss"), `${r} ne decide PAS une avance`).toBe(false);
      // …mais la voit (n°96) : la visibilite est plus large que la decision.
      for (const r of ["teamleiter", "lohn", "verwaltung", "einsatzleiter"])
        expect(sichtbarTyp(r, "vorschuss"), `${r} doit VOIR l'avance`).toBe(true);
      expect(sichtbarTyp("mitarbeiter", "vorschuss")).toBe(false);
    });

  it("le magasin REFUSE l'accord de qui n'a pas le droit — le bouton n'est pas la seule serrure",
    async () => {
      await beantragt();
      await expect(sonstigeAntraegeRepository.antragBearbeiten({
        id: "va-1", status: "genehmigt", notiz: "ok", bearbeitetVon: "Lohn",
        darfEntscheiden: false }))
        .rejects.toThrow(/nur die zuständige Stelle entscheidet/);
      expect((await alle())[0].status, "l'avance a ete accordee sans droit").toBe("beantragt");
    });

  it("le Mitarbeiter voit SA dette, jamais celle d'un autre", async () => {
    await beantragt(BERTIL, 300, "va-b");
    await beantragt(FABIAN, 800, "va-f");
    const antraege = await alle();
    const meine = antraegeVon(antraege, BERTIL.id);
    expect(meine).toHaveLength(1);
    expect(meine[0].betrag).toBe(300);
    expect(meine.some((a) => a.mitarbeiterId === FABIAN.id),
      "la dette d'un collegue apparait chez lui").toBe(false);
    // Le decideur, lui, voit les deux.
    expect(antraegeFuer(antraege, "chefin")).toHaveLength(2);
  });

  it("la perte de justificatif ne se reconnait QUE par le Tank-Manager (TEST 58)", async () => {
    const anfrage = await kraftstoffRepository.einreichen({
      maId: BERTIL.id, name: BERTIL.name, zielAdresse: "Speyer", betragVorschlag: 50 });
    await kraftstoffRepository.annehmen({
      anfrageId: anfrage.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "KM" });
    const u = await kraftstoffRepository.uebersicht(BERTIL.id);
    const tx = u.anfragen.find((x) => x.id === anfrage.id).transaktion;
    await expect(kraftstoffRepository.belegverlustErfassen(
      { transaktionId: tx.id, grund: "Bon verloren" }, "Lohn", "lohn"))
      .rejects.toThrow();
    const v = await kraftstoffRepository.belegverlustErfassen(
      { transaktionId: tx.id, grund: "Bon verloren" }, "le propriétaire", "kraftstoff");
    expect(v.id).toBeTruthy();
  });

  it("l'argent manquant ne se porte au debit QUE par le Kraftstoff-Manager", async () => {
    const anfrage = await kraftstoffRepository.einreichen({
      maId: BERTIL.id, name: BERTIL.name, zielAdresse: "Speyer", betragVorschlag: 50 });
    await kraftstoffRepository.annehmen({
      anfrageId: anfrage.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "KM" });
    const u = await kraftstoffRepository.uebersicht(BERTIL.id);
    const tx = u.anfragen.find((x) => x.id === anfrage.id).transaktion;
    await expect(kraftstoffRepository.vorschussFehlend(
      { transaktionId: tx.id, grund: "Schicht entfallen" }, "Lohn", "lohn"))
      .rejects.toThrow(/NUR der Kraftstoff-Manager/);
  });
});

// ------------------------------------------------------------
//  A4 — LES DECLENCHEURS
// ------------------------------------------------------------
describe("R03 · A4 — chaque fait de ce territoire declenche ce qu'il doit", () => {
  it("la demande d'avance sonne chez la Verwaltung ET chez le Lohn (n°114)", async () => {
    await beantragt();
    const verw = await glocken("dispo:verwaltung");
    const lohn = await glocken("dispo:lohn");
    expect(verw.some((m) => m.id === "antrag:va-1"), "la Verwaltung n'a rien recu").toBe(true);
    expect(lohn.some((m) => m.id === "antrag:va-1:lohn"), "le Lohn n'a rien recu").toBe(true);
  });

  it("ENTREE 115 · l'accord declenche « vom Lohn abziehen » chez le Lohn, AVEC sa Faelligkeit",
    async () => {
      await beantragt();
      const a = await sonstigeAntraegeRepository.antragBearbeiten({
        id: "va-1", status: "genehmigt", notiz: "ok", bearbeitetVon: "Chefin",
        darfEntscheiden: true });
      const lohn = await glocken("dispo:lohn");
      const m = lohn.find((x) => x.id === "antrag-lohn:va-1");
      expect(m, "l'accord ne mene nulle part chez le Lohn").toBeTruthy();
      expect(m.titel).toContain("vom Lohn abziehen");
      expect(m.text, "la cloche doit dire l'echeance du 15 (11.11.2026, P065-G2 : au format de l'ecran)").toContain("fällig " + a.abzugFaellig.slice(8, 10) + "." + a.abzugFaellig.slice(5, 7) + "." + a.abzugFaellig.slice(0, 4)); expect(a.abzugFaellig).toMatch(/^\d{4}-\d{2}-15$/); expect(m.text).not.toContain(a.abzugFaellig);
    });

  it("ETALON n221 · le refus porte son motif — et sans motif il est REFUSE", async () => {
    await beantragt();
    await expect(sonstigeAntraegeRepository.antragBearbeiten({
      id: "va-1", status: "abgelehnt", notiz: "", bearbeitetVon: "Chefin",
      darfEntscheiden: true })).rejects.toThrow(/Ablehnung braucht einen Grund/);
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: "va-1", status: "abgelehnt", notiz: "Kasse zu knapp diesen Monat",
      bearbeitetVon: "Chefin", darfEntscheiden: true });
    const meine = await glocken("ma:" + BERTIL.id);
    const m = meine.find((x) => x.id === "antrag-entscheid:va-1");
    expect(m, "le demandeur n'apprend pas le refus").toBeTruthy();
    expect(m.text, "le vorschuss tombe encore sans un mot")
      .toContain("Kasse zu knapp diesen Monat");
  });

  it("ENTREE 115 · la coupe faite entre au Verlauf ET notifie le Mitarbeiter, avec le RESTE",
    async () => {
      await beantragt(BERTIL, 500);
      await sonstigeAntraegeRepository.antragBearbeiten({
        id: "va-1", status: "genehmigt", notiz: "ok", bearbeitetVon: "Chefin",
        darfEntscheiden: true });
      await sonstigeAntraegeRepository.vorschussAbziehen({
        id: "va-1", abgezogenVon: "Lohn-Manager", monat: "2026-09", verfuegbar: 300 });
      const spuren = await verlaufListe("antraege");
      const e = spuren.find((x) => x.aktion === "vorschuss_abgezogen");
      expect(e, "« l'acte entre au Verlauf » — il n'y est pas").toBeTruthy();
      expect(e.ref.abgezogen).toBe(300);
      expect(e.grund).toContain("Gehalt 2026-09-15");
      const m = (await glocken("ma:" + BERTIL.id)).find((x) => x.id === "vorschuss-abzug:va-1");
      expect(m, "« le Mitarbeiter est notifié » — il ne l'est pas").toBeTruthy();
      expect(m.text, "ce qu'il RESTE est son argent : il doit le lire").toMatch(/Offen bleiben/);
    });

  it("la cloche « abziehen » RESTE tant qu'il reste a couper, et se retire au solde", async () => {
    await beantragt(BERTIL, 500);
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: "va-1", status: "genehmigt", notiz: "ok", bearbeitetVon: "Chefin", darfEntscheiden: true });
    await sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-1", abgezogenVon: "L", monat: "2026-09", verfuegbar: 300 });
    expect((await glocken("dispo:lohn")).some((x) => x.id === "antrag-lohn:va-1"),
      "le fait n'est PAS regle : la cloche doit rester").toBe(true);
    await sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-1", abgezogenVon: "L", monat: "2026-10" });
    expect((await glocken("dispo:lohn")).some((x) => x.id === "antrag-lohn:va-1"),
      "le fait est regle : la cloche doit se taire").toBe(false);
  });
});

// ------------------------------------------------------------
//  A10 — ORPHELINS ET CASCADES
// ------------------------------------------------------------
describe("R03 · A10 — la dette supprimee, ses cloches et sa trace", () => {
  it("supprimer l'avance retire TOUTES ses cloches, previent l'homme, et garde la trace",
    async () => {
      await beantragt(BERTIL, 500);
      await sonstigeAntraegeRepository.antragBearbeiten({
        id: "va-1", status: "genehmigt", notiz: "ok", bearbeitetVon: "Chefin",
        darfEntscheiden: true });
      expect((await glocken("dispo:lohn")).some((x) => x.id === "antrag-lohn:va-1")).toBe(true);

      await sonstigeAntraegeRepository.antragLoeschen("va-1", "Antrag hat sich erledigt");

      expect(await alle(), "la ligne doit avoir disparu").toHaveLength(0);
      // Aucune cloche ne survit a la dette qu'elle annonce.
      for (const id of ["antrag:va-1", "antrag:va-1:lohn", "antrag-lohn:va-1"])
        expect((await glocken("dispo:lohn")).some((x) => x.id === id)
          || (await glocken("dispo:verwaltung")).some((x) => x.id === id),
        `la cloche ${id} sonne pour une dette qui n'existe plus`).toBe(false);
      // Le demandeur l'apprend — rien ne meurt en silence (famille du n°220).
      expect((await glocken("ma:" + BERTIL.id)).some((x) => x.id === "antrag-geloescht:va-1"),
        "l'avance disparait sans un mot chez celui qu'elle concernait").toBe(true);
      // …et la trace SURVIT a l'objet.
      const e = (await verlaufListe("antraege")).find((x) => x.aktion === "antrag_geloescht");
      expect(e, "la suppression d'une dette n'a pas de ligne").toBeTruthy();
      expect(e.vorher).toBe("genehmigt");
      expect(e.nachher).toBe("geloescht");
    });

  it("la paie ne retient plus rien pour une avance supprimee — pas d'orphelin au DATEV",
    async () => {
      await beantragt(BERTIL, 500);
      await sonstigeAntraegeRepository.antragBearbeiten({
        id: "va-1", status: "genehmigt", notiz: "ok", bearbeitetVon: "Chefin",
        darfEntscheiden: true });
      await sonstigeAntraegeRepository.vorschussAbziehen({
        id: "va-1", abgezogenVon: "L", monat: "2026-09" });
      await sonstigeAntraegeRepository.antragLoeschen("va-1", "Antrag hat sich erledigt");
      expect(await alle()).toHaveLength(0);
    });
});

// ------------------------------------------------------------
//  A12 / A15 — LE TEMPS, ET L'ENTREE 115 CLAUSE PAR CLAUSE
// ------------------------------------------------------------
describe("R03 · A12 + A15(115) — « accordé jusqu'au 15 inclus → le 15 de CE mois »", () => {
  it("clause « jusqu'au 15 INCLUS » : le 15 lui-meme part au 15 du mois courant", () => {
    expect(abzugFaelligkeit("2026-09-15T09:00:00.000Z")).toBe("2026-09-15");
    expect(abzugFaelligkeit("2026-09-01T09:00:00.000Z")).toBe("2026-09-15");
  });

  it("clause « accordé APRÈS le 15 → le 15 du mois SUIVANT », l'annee comprise", () => {
    expect(abzugFaelligkeit("2026-09-16T09:00:00.000Z")).toBe("2026-10-15");
    expect(abzugFaelligkeit("2026-12-20T09:00:00.000Z")).toBe("2027-01-15");
  });

  it("le jour compare est celui de BERLIN, pas celui de Greenwich (defaut D5, repare)", () => {
    // 16 aout 2026, 00:30 a Berlin (UTC+2) = 15 aout 22:30 UTC.
    expect(abzugFaelligkeit("2026-08-15T22:30:00.000Z")).toBe("2026-09-15");
    // 16 decembre 2026, 00:30 a Berlin (UTC+1) = 15 decembre 23:30 UTC.
    expect(abzugFaelligkeit("2026-12-15T23:30:00.000Z")).toBe("2027-01-15");
  });

  it("clause « ÜBERFÄLLIG » : un genehmigt dont le 15 est passe sans coupe le dit", () => {
    const a = { typ: "vorschuss", status: "genehmigt", betrag: 500, abzugFaellig: "2026-09-15" };
    expect(abzugStand(a, new Date("2026-09-14T09:00:00.000Z")).stufe).toBe("offen");
    expect(abzugStand(a, new Date("2026-09-15T09:00:00.000Z")).stufe,
      "le 15 lui-meme n'est pas encore en retard").toBe("offen");
    expect(abzugStand(a, new Date("2026-09-16T09:00:00.000Z")).stufe).toBe("ueberfaellig");
  });

  it("A12 · la dette A CHEVAL sur deux mois : chaque mois porte SA tranche, la somme est entiere",
    async () => {
      await beantragt(BERTIL, 500);
      await sonstigeAntraegeRepository.antragBearbeiten({
        id: "va-1", status: "genehmigt", notiz: "ok", bearbeitetVon: "Chefin",
        darfEntscheiden: true });
      const t1 = await sonstigeAntraegeRepository.vorschussAbziehen({
        id: "va-1", abgezogenVon: "L", monat: "2026-09", verfuegbar: 300 });
      expect(t1.abzugFaellig, "le reste change d'echeance").toBe("2026-10-15");
      const t2 = await sonstigeAntraegeRepository.vorschussAbziehen({
        id: "va-1", abgezogenVon: "L", monat: "2026-10" });
      const somme = t2.abzuege.reduce((s, z) => s + z.betrag, 0);
      expect(somme, "la maison a pris plus ou moins que l'avance").toBe(500);
      expect(t2.abzuege.map((z) => z.monat)).toEqual(["2026-09", "2026-10"]);
    });

  it("le report d'un reste ecrete passe l'annee lui aussi", () => {
    expect(naechsteFaelligkeit("2026-12")).toBe("2027-01-15");
    expect(naechsteFaelligkeit("kein Monat")).toBeNull();
  });
});

// ------------------------------------------------------------
//  A15 — LES DEUX AUTRES CHARNIERES : (24) LE SOLDE, (25) LA CONVERSATION
// ------------------------------------------------------------
describe("R03 · A15 — entree 25 : la conversation du Tankbeleg, visible et repondable", () => {
  it("le fil est ancre a la transaction, chaque message a SON auteur, et il repart des deux cotes",
    async () => {
      const anfrage = await kraftstoffRepository.einreichen({
        maId: BERTIL.id, name: BERTIL.name, zielAdresse: "Speyer", betragVorschlag: 50 });
      await kraftstoffRepository.annehmen({
        anfrageId: anfrage.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "KM" });
      const u0 = await kraftstoffRepository.uebersicht(BERTIL.id);
      const tx = u0.anfragen.find((x) => x.id === anfrage.id).transaktion;

      await kraftstoffRepository.chatSenden({ transaktionId: tx.id, von: "kraftstoff",
        name: "le propriétaire", text: "Abweichung von 10 EUR — bitte den zweiten Bon nachreichen." });
      // « sa réponse repart vers le Kraftstoff-Manager » — le MA repond.
      await kraftstoffRepository.chatSenden({ transaktionId: tx.id, von: "mitarbeiter",
        name: BERTIL.name, text: "Ich reiche den zweiten Bon morgen nach." });

      const u = await kraftstoffRepository.uebersicht(BERTIL.id);
      const fil = (u.chats || []).filter((c) => c.transaktionId === tx.id);
      expect(fil, "le fil doit porter les DEUX messages").toHaveLength(2);
      expect(fil.map((c) => c.von)).toEqual(["kraftstoff", "mitarbeiter"]);
      expect(fil[0].name).toBe("le propriétaire");
      expect(fil[1].name).toBe(BERTIL.name);
      // Le message ENTIER est lisible — pas seulement 120 caracteres de cloche.
      expect(fil[0].text).toBe("Abweichung von 10 EUR — bitte den zweiten Bon nachreichen.");
    });
});
