// ============================================================
//  n°237 — LE REFUS N'ARRIVAIT JAMAIS JUSQU'À L'HOMME
//
//  Wortlaut 25.07 (24) : la différence du Tankbeleg peut remonter dans le Lohn
//  de la personne, et c'est la Lohnbuchhaltung qui tranche.
//
//  En PROPOSANT, l'app écrit elle-même au Mitarbeiter :
//      « Die Lohnbuchhaltung prüft; du wirst informiert. »
//
//  Mesuré à l'écran le 18.08 (TEST 52) : la paie a refusé la coupure avec un
//  motif écrit, le motif est parti chez le Kraftstoff-Manager — et sept
//  minutes plus tard la cloche du Mitarbeiter annonçait toujours une coupure
//  « en cours d'examen ». La promesse était écrite par l'app, l'échéance est
//  arrivée, personne n'a ouvert la porte.
//
//  FAMILLE (iii) — LE DÉCLENCHEUR MANQUANT. Les deux soeurs de cette fonction
//  parlent à l'homme (`lohnabzugVorschlagen`, `lohnabzugBestaetigen`), et la
//  voisine `ablehnen` des demandes de carburant aussi. Seul ce refus-là
//  l'oubliait.
//
//  DEUX ÉTAGES :
//    UNIT   — la règle propre du module par sa surface exportée.
//    KETTE  — les VRAIS modules voisins, dans les deux sens :
//             Lohn (la décision, et le mois qui n'en porte rien) → Kraftstoff,
//             puis Kraftstoff → Notifications → la cloche du Mitarbeiter.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { abzuegeJeMitarbeiter } from "../../lohn/logic.js";

const ANNA = { id: "ma-anna", name: "Anna Muster" };
const txt = (n) => (n.titel || "") + " " + (n.text || "");
const MOTIF = "Beleg wurde nachgereicht, Differenz wird geprüft";

/** Le chemin réel jusqu'à la dette : demande → 50 € versés → Beleg de 40 €. */
async function macheSchuld() {
  const a = await kraftstoffRepository.einreichen({
    maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", km: 120, betragGeschaetzt: 50 });
  await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
  const u = await kraftstoffRepository.uebersicht(ANNA.id);
  const tx = u.anfragen.find((x) => x.id === a.id).transaktion;
  await kraftstoffRepository.belegEinreichen({
    maId: ANNA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
}

/** Ce que la cloche du Mitarbeiter dit de CETTE coupure — rien d'autre. */
const beimMa = async () =>
  (await notificationsRepository.list({ art: "ma", id: ANNA.id }))
    .filter((n) => /Lohn/i.test(txt(n)));

const saldo = async () => (await kraftstoffRepository.uebersicht(ANNA.id)).saldo;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ------------------------------------------------------------------
//  UNIT — la règle propre du module
// ------------------------------------------------------------------
describe("UNIT — un refus se dit à celui dont on parlait de couper le salaire", () => {
  it("le refus part vers le Mitarbeiter, avec son motif et le sort de la dette", async () => {
    await macheSchuld();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: "2026-08", bearbeiter: "Kraftstoff-Manager" });

    await kraftstoffRepository.lohnabzugAblehnen({
      id: vor.id, grund: MOTIF, bearbeiter: "Lohnbuchhaltung" });

    const n = await beimMa();
    expect(n.some((x) => /Kein Abzug vom Lohn/i.test(txt(x))),
      "l'homme apprend que rien ne sera coupé").toBe(true);
    expect(n.some((x) => txt(x).includes(MOTIF)),
      "…et POURQUOI — un refus exige son motif").toBe(true);
    expect(n.some((x) => /bleibt offen/i.test(txt(x))),
      "…et que la dette, elle, reste due").toBe(true);
    expect(n.some((x) => txt(x).includes("10,00")),
      "…pour le montant exact qui était en jeu").toBe(true);
  });

  it("l'annonce est REMPLACÉE, jamais doublée : un seul euro, un seul message",
    async () => {
      await macheSchuld();
      const vor = await kraftstoffRepository.lohnabzugVorschlagen({
        maId: ANNA.id, maName: ANNA.name, monat: "2026-08", bearbeiter: "K" });
      expect(await beimMa(), "la proposition a fait UNE annonce").toHaveLength(1);

      await kraftstoffRepository.lohnabzugAblehnen({
        id: vor.id, grund: MOTIF, bearbeiter: "Lohn" });

      const n = await beimMa();
      expect(n, "le refus n'en ajoute pas une seconde — il remplace la première")
        .toHaveLength(1);
      expect(n.some((x) => /wirst informiert/i.test(txt(x))),
        "la promesse « du wirst informiert » ne traîne plus après son échéance")
        .toBe(false);
    });

  it("un refus sans motif écrit dit quand même que rien ne sera coupé", async () => {
    // Le motif est exigé par l'écran ; le magasin, lui, ne doit pas se taire
    // pour autant — l'homme a droit à l'issue même si le mot manque.
    await macheSchuld();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: "2026-08", bearbeiter: "K" });
    await kraftstoffRepository.lohnabzugAblehnen({ id: vor.id, bearbeiter: "Lohn" });
    const n = await beimMa();
    expect(n.some((x) => /Kein Abzug vom Lohn/i.test(txt(x)))).toBe(true);
    expect(n.some((x) => /bleibt offen/i.test(txt(x)))).toBe(true);
  });

  it("un refus impossible ne raconte rien à personne", async () => {
    await macheSchuld();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: "2026-08", bearbeiter: "K" });
    await kraftstoffRepository.lohnabzugAblehnen({ id: vor.id, grund: MOTIF, bearbeiter: "Lohn" });
    _resetDemo();
    await expect(kraftstoffRepository.lohnabzugAblehnen({
      id: vor.id, grund: "encore", bearbeiter: "Lohn" }),
    "on ne refuse pas deux fois").rejects.toThrow(/bereits bearbeitet/);
    expect(await beimMa(), "…et la cloche ne s'en émeut pas").toHaveLength(0);
  });
});

// ------------------------------------------------------------------
//  KETTE — les vrais voisins, dans les deux sens
// ------------------------------------------------------------------
describe("KETTE — Lohn → Kraftstoff → Notifications → la cloche de l'homme", () => {
  it("la décision prise à la porte du Lohn traverse jusqu'à la cloche, et le mois n'en porte rien",
    async () => {
      await macheSchuld();
      expect(await saldo(), "la dette est née : 10 € de trop versés").toBe(-10);

      // ① AMONT — le Kraftstoff propose ; la file du Lohn le reçoit.
      const vor = await kraftstoffRepository.lohnabzugVorschlagen({
        maId: ANNA.id, maName: ANNA.name, monat: "2026-08", bearbeiter: "Kraftstoff-Manager" });
      const listeLohn = await kraftstoffRepository.lohnabzuege("2026-08");
      expect(listeLohn.map((l) => l.betrag),
        "① l'écran du Lohn voit exactement le montant proposé").toEqual([10]);

      // ② CALLER → MODULE : le geste de la Lohnbuchhaltung, tel que son écran
      //    l'envoie — un id et un motif.
      await kraftstoffRepository.lohnabzugAblehnen({
        id: vor.id, grund: MOTIF, bearbeiter: "Lohnbuchhaltung" });
      const nach = await kraftstoffRepository.lohnabzuege("2026-08");
      expect(nach[0].status, "② la décision est arrivée dans le magasin du Kraftstoff")
        .toBe("abgelehnt");
      expect(nach[0].abgelehntGrund, "…avec le mot de celui qui a tranché").toBe(MOTIF);
      expect(nach[0].bestaetigtVon, "…et son nom").toBe("Lohnbuchhaltung");

      // ③ MODULE → CONSOMMATEUR (argent) : le VRAI calcul du Lohn ne retient
      //    rien. Un refus ne coupe pas un centime.
      const retenues = abzuegeJeMitarbeiter({
        antraege: [], kraftstoff: nach, monat: "2026-08" });
      expect(retenues.get(ANNA.name), "③ le mois ne porte aucune retenue").toBeUndefined();
      expect(await saldo(), "…et la dette reste entière chez le Kraftstoff").toBe(-10);

      // ④ MODULE → CONSOMMATEUR (parole) : la cloche du Mitarbeiter dit l'issue.
      const n = await beimMa();
      expect(n, "④ un seul message pour cette coupure").toHaveLength(1);
      expect(txt(n[0]), "…et il dit que rien n'est coupé").toMatch(/Kein Abzug vom Lohn/i);
      expect(txt(n[0]), "…avec le motif de la paie").toContain(MOTIF);

      // ⑤ le Kraftstoff-Manager reste informé, comme avant — on n'a rien pris
      //    à personne en donnant la parole à l'homme.
      const nKf = await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" });
      expect(nKf.some((x) => /abgelehnt/i.test(txt(x))), "⑤ le proposant l'apprend").toBe(true);
      expect(nKf.some((x) => txt(x).includes(MOTIF)), "…avec le motif").toBe(true);
    });

  it("le voisin qui passait déjà : une coupure CONFIRMÉE coupe toujours le mois",
    async () => {
      // Le cas qui marchait avant n°237 doit continuer de marcher : c'est la
      // clause « effet sur le mois » du TEST 52.
      await macheSchuld();
      const vor = await kraftstoffRepository.lohnabzugVorschlagen({
        maId: ANNA.id, maName: ANNA.name, monat: "2026-08", bearbeiter: "K" });
      await kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "Lohnbuchhaltung" });

      const liste = await kraftstoffRepository.lohnabzuege("2026-08");
      const retenues = abzuegeJeMitarbeiter({
        antraege: [], kraftstoff: liste, monat: "2026-08" });
      expect(retenues.get(ANNA.name), "le mois retient les 10 €").toBe(10);
      expect(await saldo(), "…et le compte carburant est remis à zéro").toBe(0);

      const n = await beimMa();
      expect(n, "une seule annonce, elle aussi").toHaveLength(1);
      expect(txt(n[0]), "…qui dit le fait accompli").toMatch(/Vom Lohn abgezogen/i);
    });

  it("le mois d'à côté ne bouge pas : un refus d'août ne touche pas septembre", async () => {
    await macheSchuld();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: "2026-08", bearbeiter: "K" });
    await kraftstoffRepository.lohnabzugAblehnen({ id: vor.id, grund: MOTIF, bearbeiter: "Lohn" });
    const tout = await kraftstoffRepository.lohnabzuege();
    expect(abzuegeJeMitarbeiter({ antraege: [], kraftstoff: tout, monat: "2026-09" }).size,
      "septembre ne retient rien").toBe(0);
    expect(abzuegeJeMitarbeiter({ antraege: [], kraftstoff: tout, monat: "2026-08" }).size,
      "…et août non plus, puisque c'est refusé").toBe(0);
  });
});
