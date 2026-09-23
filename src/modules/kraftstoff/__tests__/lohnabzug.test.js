// ============================================================
//  LA COUPURE SUR SALAIRE — Wortlaut 25.07 (24)
//
//  « le montant de differenz peu etre zurucksezbar lorsquon coupe ca sur le
//    salaire ou lorsqua la prochaine demande la difference est couper..le
//    montant abweichung doit pouvoir remonter dans le lohn de la personne..si
//    c est confirmer comme Coupure par le lohn manager le montant e
//    zurucksztezen »
//
//  Une dette d'argent ne se solde pas sur parole. Ce fichier vérifie les deux
//  seules sorties possibles — l'Aufrechnung à la demande suivante, et la
//  coupure sur salaire confirmée par la Lohnbuchhaltung — et surtout tout ce
//  qui ne doit PAS pouvoir arriver : solder deux fois, solder plus que dû,
//  solder sans le Lohn-Manager.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { saldoAus, istZuordnungFreigegeben, zuordnungZieleFreigegeben, offeneZuordnungen } from "../logic.js";
import { lnManagementRepository } from "../../ln/managementRepository.js";

const ANNA = { id: "ma-anna", name: "Anna Muster" };
const txt = (n) => (n.titel || "") + " " + (n.text || "");

/** Le chemin réel jusqu'à la dette : demande → acceptation 50 € → Beleg 40 €. */
async function macheSchuld({ freigegeben = 50, beleg = 40 } = {}) {
  const a = await kraftstoffRepository.einreichen({
    maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", km: 120, betragGeschaetzt: freigegeben });
  await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: freigegeben, notiz: "ok", bearbeiter: "Kraftstoff" });
  const u = await kraftstoffRepository.uebersicht(ANNA.id);
  const tx = u.anfragen.find((x) => x.id === a.id).transaktion;
  await kraftstoffRepository.belegEinreichen({
    maId: ANNA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: beleg });
  return a;
}

const saldo = async () => (await kraftstoffRepository.uebersicht(ANNA.id)).saldo;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

describe("La dette naît, et elle se voit", () => {
  it("un Beleg inférieur au montant versé crée la dette, et le Mitarbeiter la voit", async () => {
    await macheSchuld();
    expect(await saldo(), "10 € de trop versés = 10 € de dette").toBe(-10);
    const u = await kraftstoffRepository.uebersicht(ANNA.id);
    expect(u.bewegungen.some((b) => b.grund === "tankbeleg_differenz"),
      "…et le mouvement porte son motif").toBe(true);
  });
});

describe("Sortie n° 1 — la coupure sur salaire", () => {
  it("proposée par le Kraftstoff, confirmée par le Lohn : le compte revient à ZÉRO", async () => {
    await macheSchuld();

    // ① le gestionnaire fait remonter la dette dans la paie du mois
    _resetDemo();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: "2026-07", bearbeiter: "Kraftstoff-Manager" });
    expect(vor.betrag, "① le montant proposé est exactement la dette").toBe(10);
    expect(vor.status).toBe("vorgeschlagen");
    expect(vor.vorgeschlagenVon, "…avec le nom de qui propose").toBe("Kraftstoff-Manager");
    expect(vor.vorgeschlagenAm, "…et la date").toBeTruthy();

    // ② proposer ne coupe RIEN : la dette est intacte tant que la paie n'a pas tranché
    expect(await saldo(), "② rien n'est soldé sur une simple proposition").toBe(-10);

    // ③ la Lohnbuchhaltung est prévenue — dans SA file, pas en diffusion générale
    const nLohn = await notificationsRepository.list({ art: "dispo", drole: "lohn" });
    expect(nLohn.some((n) => /Lohnabzug/i.test(txt(n))), "③ la paie est saisie").toBe(true);
    const nKf = await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" });
    expect(nKf.some((n) => /Lohnabzug prüfen/i.test(txt(n))),
      "…et le Kraftstoff ne se prévient pas lui-même").toBe(false);

    // ④ le Mitarbeiter l'apprend AVANT que ça tombe sur sa fiche
    const nMa = await notificationsRepository.list({ art: "ma", id: ANNA.id });
    expect(nMa.some((n) => /vorgeschlagen/i.test(txt(n))), "④ prévenu à l'avance").toBe(true);

    // ⑤ LA CONFIRMATION DU LOHN-MANAGER — et le compte revient à zéro
    _resetDemo();
    const res = await kraftstoffRepository.lohnabzugBestaetigen({
      id: vor.id, bearbeiter: "Lohnbuchhaltung" });
    expect(res.saldo, "⑤ zurückgesetzt : le compte est soldé").toBe(0);
    expect(await saldo(), "…et l'aperçu du Mitarbeiter le confirme").toBe(0);

    // ⑥ la trace : qui a coupé, quand, et pour quel mois
    const u = await kraftstoffRepository.uebersicht(ANNA.id);
    const ausgleich = u.bewegungen.find((b) => b.grund === "lohnabzug");
    expect(ausgleich, "⑥ le mouvement compensatoire existe").toBeTruthy();
    expect(ausgleich.betrag, "…du montant exact").toBe(10);
    expect(ausgleich.zugeordnetVon, "…signé par la paie").toBe("Lohnbuchhaltung");
    expect(ausgleich.notiz, "…et il dit sur quel mois").toContain("2026-07");
    expect(u.lohnabzuege[0].bestaetigtVon, "…la coupure aussi").toBe("Lohnbuchhaltung");

    // ⑦ les deux camps sont informés du fait accompli
    const nMa2 = await notificationsRepository.list({ art: "ma", id: ANNA.id });
    expect(nMa2.some((n) => /abgezogen/i.test(txt(n))), "⑦ le Mitarbeiter").toBe(true);
    const nKf2 = await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" });
    expect(nKf2.some((n) => /bestätigt/i.test(txt(n))), "…et le Kraftstoff").toBe(true);
  });

  it("la paie peut REFUSER — et la dette reste entière", async () => {
    await macheSchuld();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, bearbeiter: "Kraftstoff-Manager" });
    _resetDemo();
    const abg = await kraftstoffRepository.lohnabzugAblehnen({
      id: vor.id, grund: "Erst mit dem Mitarbeiter klären", bearbeiter: "Lohnbuchhaltung" });
    expect(abg.status).toBe("abgelehnt");
    expect(await saldo(), "un refus n'efface rien").toBe(-10);
    const u = await kraftstoffRepository.uebersicht(ANNA.id);
    expect(u.bewegungen.some((b) => b.grund === "lohnabzug"),
      "…et n'écrit aucun mouvement").toBe(false);
    const nKf = await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" });
    expect(nKf.some((n) => /abgelehnt/i.test(txt(n))), "le Kraftstoff apprend le refus").toBe(true);
    expect(nKf.some((n) => /klären/i.test(txt(n))), "…avec le motif").toBe(true);
  });
});

describe("Sortie n° 2 — l'Aufrechnung sur la demande suivante", () => {
  it("la différence est coupée sur le versement suivant, et le compte revient à zéro", async () => {
    await macheSchuld();
    expect(await saldo()).toBe(-10);

    // Sans Freischaltung, on ne touche pas au versement suivant.
    const a2 = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Homburg", km: 80, betragGeschaetzt: 40 });
    const r1 = await kraftstoffRepository.annehmen({
      anfrageId: a2.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: "Kraftstoff" });
    expect(r1.aufrechnung, "① rien n'est retenu tant que ce n'est pas débloqué").toBe(0);
    expect(await saldo(), "…la dette reste").toBe(-10);

    // Débloqué : la retenue tombe sur le versement d'après.
    await kraftstoffRepository.aufrechnungFreischalten({ maId: ANNA.id, an: true });
    const a3 = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Landau", km: 90, betragGeschaetzt: 45 });
    const r2 = await kraftstoffRepository.annehmen({
      anfrageId: a3.id, betragFreigegeben: 45, notiz: "ok", bearbeiter: "Kraftstoff" });
    expect(r2.aufrechnung, "② 10 € retenus").toBe(10);
    expect(r2.auszahlung, "…donc 35 € versés au lieu de 45").toBe(35);
    expect(await saldo(), "③ et le compte revient à zéro").toBe(0);
  });
});

describe("Ce qui ne doit JAMAIS arriver", () => {
  it("on ne solde pas deux fois la même dette", async () => {
    await macheSchuld();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, bearbeiter: "K" });
    await kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "Lohn" });
    await expect(kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "Lohn" }),
      "une seconde confirmation est refusée").rejects.toThrow(/bereits bearbeitet/);
    expect(await saldo(), "…et le compte ne devient pas positif").toBe(0);
  });

  it("on ne propose pas deux coupures en parallèle pour la même personne", async () => {
    await macheSchuld();
    await kraftstoffRepository.lohnabzugVorschlagen({ maId: ANNA.id, maName: ANNA.name, bearbeiter: "K" });
    await expect(kraftstoffRepository.lohnabzugVorschlagen({ maId: ANNA.id, maName: ANNA.name, bearbeiter: "K" }),
      "…sinon la même dette serait coupée deux fois sur la paie").rejects.toThrow(/bereits vorgeschlagen/);
  });

  it("on ne propose rien quand il n'y a rien à couper", async () => {
    await expect(kraftstoffRepository.lohnabzugVorschlagen({ maId: ANNA.id, maName: ANNA.name, bearbeiter: "K" }),
      "un compte à zéro ne se coupe pas").rejects.toThrow(/Keine offene Differenz/);
  });

  it("la confirmation ne rembourse JAMAIS plus que la dette du moment", async () => {
    // Le piège : le Kraftstoff propose 10 €, puis une Aufrechnung passe et
    // solde déjà la dette. Si la confirmation créditait quand même 10 €, le
    // Mitarbeiter se retrouverait avec 10 € de crédit — la dette deviendrait
    // un cadeau.
    await macheSchuld();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, bearbeiter: "K" });
    await kraftstoffRepository.aufrechnungFreischalten({ maId: ANNA.id, an: true });
    const a2 = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Landau", km: 90, betragGeschaetzt: 45 });
    await kraftstoffRepository.annehmen({
      anfrageId: a2.id, betragFreigegeben: 45, notiz: "ok", bearbeiter: "Kraftstoff" });
    expect(await saldo(), "l'Aufrechnung a déjà tout soldé").toBe(0);

    await expect(kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "Lohn" }),
      "confirmer une coupure sans dette est refusé").rejects.toThrow(/Keine offene Differenz mehr/);
    expect(await saldo(), "…et le compte reste à zéro, pas en positif").toBe(0);
  });

  it("une dette PARTIELLEMENT soldée entre-temps n'est coupée que pour le reste", async () => {
    await macheSchuld({ freigegeben: 100, beleg: 70 }); // 30 € de dette
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, bearbeiter: "K" });
    expect(vor.betrag).toBe(30);

    // Une Aufrechnung de 20 € passe (le versement suivant ne couvre pas tout).
    await kraftstoffRepository.aufrechnungFreischalten({ maId: ANNA.id, an: true });
    const a2 = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Landau", km: 40, betragGeschaetzt: 20 });
    await kraftstoffRepository.annehmen({
      anfrageId: a2.id, betragFreigegeben: 20, notiz: "ok", bearbeiter: "Kraftstoff" });
    expect(await saldo(), "il reste 10 € dus").toBe(-10);

    const res = await kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "Lohn" });
    expect(res.lohnabzug.betrag, "on ne coupe que le reste").toBe(10);
    expect(res.lohnabzug.gekuerzt, "…et on garde trace du montant d'origine").toBe(30);
    expect(res.saldo, "compte soldé, pas surpayé").toBe(0);
  });

  it("le Lohn-Manager ne peut pas confirmer une coupure qui n'existe pas", async () => {
    await expect(kraftstoffRepository.lohnabzugBestaetigen({ id: "erfunden", bearbeiter: "Lohn" }))
      .rejects.toThrow(/nicht gefunden/);
  });

  it("deux confirmations lancées EN MÊME TEMPS ne créditent qu'une fois", async () => {
    await macheSchuld();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, bearbeiter: "K" });
    const r = await Promise.allSettled([
      kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "Lohn A" }),
      kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "Lohn B" }),
    ]);
    expect(r.filter((x) => x.status === "fulfilled"), "une seule passe").toHaveLength(1);
    const S = await sGet(FUELREQ_KEY, {});
    expect(S.bewegungen.filter((b) => b.grund === "lohnabzug"),
      "…et un seul mouvement compensatoire").toHaveLength(1);
    expect(saldoAus(S.bewegungen.filter((b) => b.maId === ANNA.id)),
      "…le compte est à zéro, jamais à +10").toBe(0);
  });
});

describe("La liste que voit la Lohnbuchhaltung", () => {
  it("elle est filtrable par mois et n'oublie personne", async () => {
    await macheSchuld();
    await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: "2026-07", bearbeiter: "K" });
    expect(await kraftstoffRepository.lohnabzuege("2026-07"), "le mois demandé").toHaveLength(1);
    expect(await kraftstoffRepository.lohnabzuege("2026-08"), "un autre mois : rien").toHaveLength(0);
    expect(await kraftstoffRepository.lohnabzuege(), "sans filtre : tout").toHaveLength(1);
  });

  it("le Mitarbeiter ne voit QUE ses propres coupures", async () => {
    await macheSchuld();
    await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, bearbeiter: "K" });
    const bernd = await kraftstoffRepository.uebersicht("ma-bernd");
    expect(bernd.lohnabzuege, "la coupure d'Anna n'apparaît pas chez Bernd").toHaveLength(0);
    const anna = await kraftstoffRepository.uebersicht(ANNA.id);
    expect(anna.lohnabzuege, "…et Anna voit la sienne").toHaveLength(1);
  });
});

describe("Le fil de discussion du Beleg — Wortlaut 25.07 (25)", () => {
  it("le Mitarbeiter reçoit le message ENTIER, et peut répondre", async () => {
    await macheSchuld();
    const u0 = await kraftstoffRepository.uebersicht(ANNA.id);
    const tx = u0.anfragen[0].transaktion;

    // ① le gestionnaire écrit un message LONG — plus que les 120 caractères
    //    que porte la cloche.
    const lang = "Dein Beleg zeigt 40 €, überwiesen wurden 50 €. " +
      "Bitte prüfe, ob du noch einen zweiten Beleg hast oder ob du an der Kasse " +
      "etwas anderes mitgenommen hast. Melde dich bitte bis Freitag, sonst " +
      "verrechnen wir die Differenz mit dem Lohn.";
    await kraftstoffRepository.chatSenden({
      transaktionId: tx.id, von: "kraftstoff", name: "Leo", text: lang });

    const u1 = await kraftstoffRepository.uebersicht(ANNA.id);
    expect(u1.chats, "① le fil arrive jusqu'à lui").toHaveLength(1);
    expect(u1.chats[0].text, "…et le message est ENTIER, pas tronqué").toBe(lang);
    expect(u1.chats[0].text.length, "…il fait bien plus de 120 caractères").toBeGreaterThan(120);

    // ② il répond — et la réponse repart vers la file du gestionnaire
    _resetDemo();
    await kraftstoffRepository.chatSenden({
      transaktionId: tx.id, von: "ma", name: ANNA.name, text: "Ich hatte noch Öl gekauft, Beleg kommt." });
    const u2 = await kraftstoffRepository.uebersicht(ANNA.id);
    expect(u2.chats, "② les deux messages sont dans le fil").toHaveLength(2);
    const nKf = await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" });
    expect(nKf.some((n) => /Antwort zum Tankbeleg/i.test(txt(n))),
      "…et le gestionnaire est prévenu de la réponse").toBe(true);

    // ③ le fil reste privé : le voisin n'y a pas accès
    const bernd = await kraftstoffRepository.uebersicht("ma-bernd");
    expect(bernd.chats, "③ Bernd ne lit pas la conversation d'Anna").toHaveLength(0);
  });
});

describe("Le Tankbeleg approuvé se range tout seul — Wortlaut 25.07 (31)", () => {
  it("l'approbation le classe dans le Baustellenkasten de sa Schicht", async () => {
    // Le classement se faisait au DÉPÔT, d'après ce que le Mitarbeiter
    // déclarait. À 6 h du matin sur un chantier, il ne déclare rien — et le
    // justificatif restait orphelin : approuvé, payé, rangé nulle part.
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", km: 100, betragGeschaetzt: 50,
      schichtId: "20.07-26.07_0_1", schichtInfo: { baustelle: "Speyer Bf" } });
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
    const u = await kraftstoffRepository.uebersicht(ANNA.id);
    const tx = u.anfragen[0].transaktion;
    await kraftstoffRepository.belegEinreichen({
      maId: ANNA.id, transaktionId: tx.id, dateiId: "f", belegBetrag: 48 });

    // Rien de déclaré → rien de rangé, tant que personne n'a approuvé.
    expect(await sGet("state:tankbelegzuordnung", {}),
      "① avant la Prüfung, aucun classement").toEqual({});

    const beleg = (await sGet(FUELREQ_KEY, {})).belege[0];
    const r = await kraftstoffRepository.belegPruefen({
      belegId: beleg.id, betragFinal: 48, ocrUebernommen: false, bearbeiter: "Leo" });

    const z = await sGet("state:tankbelegzuordnung", {});
    expect(z[beleg.id], "② l'approbation a PROPOSÉ un rangement").toBeTruthy();
    expect(z[beleg.id].baustelleKey, "③ dans le bon Kasten").toBe("20.07-26.07|0");
    expect(z[beleg.id].baustelle, "④ nommément").toBe("Speyer Bf");
    expect(z[beleg.id].von, "⑤ et on sait d'où vient la proposition").toBe("Leo");
    expect(z[beleg.id].automatisch, "⑥ marquée automatique").toBe(true);
    expect(r.zugeordnet, "⑦ l'appelant le sait aussi").toBeTruthy();

    // ⑧ Wortlaut (34) : « tout ce qui se fait automatiquement doit tjrs etre
    //    freigegeben par l'homme ». Tant que personne n'a libéré, la
    //    proposition se VOIT mais ne COMPTE pas.
    expect(z[beleg.id].status, "⑧ elle attend une décision").toBe("vorschlag");
    expect(istZuordnungFreigegeben(z[beleg.id]), "…donc elle n'est pas libérée").toBe(false);
    expect(zuordnungZieleFreigegeben(z[beleg.id]),
      "…et elle ne rattache le Beleg à aucun chantier").toEqual([]);
    expect(offeneZuordnungen(z).map((x) => x.belegId),
      "⑨ elle apparaît dans la file de celui qui décide").toEqual([beleg.id]);

    // ⑩ un humain libère → là seulement, l'attribution compte
    const frei = await lnManagementRepository.tankbelegZuordnungFreigeben({
      belegId: beleg.id, akteur: "LN-Management" });
    expect(frei.status).toBe("freigegeben");
    expect(frei.freigegebenVon, "avec le nom de qui a libéré").toBe("LN-Management");
    const z2 = await sGet("state:tankbelegzuordnung", {});
    expect(zuordnungZieleFreigegeben(z2[beleg.id]).map((t) => t.baustelle),
      "⑩ le Beleg est enfin rattaché").toEqual(["Speyer Bf"]);
    expect(offeneZuordnungen(z2), "…et la file est vide").toEqual([]);
  });

  it("refuser la proposition la fait disparaître — le Beleg redevient libre", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", km: 100, betragGeschaetzt: 50,
      schichtId: "20.07-26.07_0_1", schichtInfo: { baustelle: "Speyer Bf" } });
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "K" });
    const tx = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen[0].transaktion;
    await kraftstoffRepository.belegEinreichen({
      maId: ANNA.id, transaktionId: tx.id, dateiId: "f", belegBetrag: 48 });
    const beleg = (await sGet(FUELREQ_KEY, {})).belege[0];
    await kraftstoffRepository.belegPruefen({
      belegId: beleg.id, betragFinal: 48, ocrUebernommen: false, bearbeiter: "Leo" });

    await lnManagementRepository.tankbelegZuordnungVerwerfen({
      belegId: beleg.id, akteur: "LN-Management",
      grund: "Vorschlag passt nicht zur Baustelle" });
    const z = await sGet("state:tankbelegzuordnung", {});
    expect(z[beleg.id], "une proposition rejetée ne traîne pas dans la file").toBeFalsy();
  });

  it("une attribution faite À LA MAIN vaut tout de suite — elle EST la décision", async () => {
    await sSet("state:tankbelegzuordnung", { "b-manuell": {
      baustelleKey: "20.07-26.07|1", baustelle: "Homburg", von: "LN-Management" } });
    const z = await sGet("state:tankbelegzuordnung", {});
    expect(istZuordnungFreigegeben(z["b-manuell"]), "aucune libération à demander").toBe(true);
    expect(offeneZuordnungen(z), "…et rien dans la file").toEqual([]);
  });

  it("une attribution DÉJÀ faite n'est jamais écrasée", async () => {
    // Le LN-Management a pu le ranger ailleurs à la main, en connaissance de
    // cause. Un automatisme ne défait pas une décision humaine.
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", km: 100, betragGeschaetzt: 50,
      schichtId: "20.07-26.07_0_1", schichtInfo: { baustelle: "Speyer Bf" } });
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "K" });
    const tx = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen[0].transaktion;
    await kraftstoffRepository.belegEinreichen({
      maId: ANNA.id, transaktionId: tx.id, dateiId: "f", belegBetrag: 48 });
    const beleg = (await sGet(FUELREQ_KEY, {})).belege[0];
    await sSet("state:tankbelegzuordnung", { [beleg.id]: {
      baustelleKey: "20.07-26.07|3", baustelle: "Landau", von: "LN-Management" } });

    await kraftstoffRepository.belegPruefen({
      belegId: beleg.id, betragFinal: 48, ocrUebernommen: false, bearbeiter: "Leo" });
    const z = await sGet("state:tankbelegzuordnung", {});
    expect(z[beleg.id].baustelle, "le choix humain tient").toBe("Landau");
  });

  it("une Besondere Fahrt ne se range dans aucun chantier", async () => {
    // Elle sert la maison, pas un chantier (Wortlaut §64) : l'y forcer
    // ferait porter à un chantier une dépense qu'il n'a pas engagée.
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Werkstatt", km: 40,
      betragGeschaetzt: 20, besonderheit: true, besonderheitGrund: "Werkstattfahrt" });
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 20, notiz: "ok", bearbeiter: "K" });
    const tx = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen[0].transaktion;
    await kraftstoffRepository.belegEinreichen({
      maId: ANNA.id, transaktionId: tx.id, dateiId: "f", belegBetrag: 19 });
    const beleg = (await sGet(FUELREQ_KEY, {})).belege[0];
    await kraftstoffRepository.belegPruefen({
      belegId: beleg.id, betragFinal: 19, ocrUebernommen: false, bearbeiter: "Leo" });
    expect(await sGet("state:tankbelegzuordnung", {}), "aucun chantier visé").toEqual({});
  });
});
