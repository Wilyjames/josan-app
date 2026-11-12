// ============================================================
//  AGENT R03 · 03.09.2026 — LA BATTERIE EN MACHINE, RUBRIQUES A7 / A14, ET LE
//  TRANSVERSAL DU LIEU.
//
//  DOSSIER : docs/AUTOPILOT/V10/DOSSIERS/R03.md.
//
//  A7 · LA PANNE : « la retenue pendant une coupure ; le 401 au moment du
//  solde ; rien ne se retient deux fois au retour ».
//
//  A14 · LE POIDS : « soixante neuf dettes vivantes ; l'ecran de la Verwaltung
//  sous charge ».
//
//  TRANSVERSAL (section IV du dossier) :
//   · CONCURRENCE — « deux sessions sur la meme dette, une qui solde pendant
//     que l'autre retient » ;
//   · INTEGRITE ET CASCADES — « la dette et son Mitarbeiter supprime ; la
//     dette et son ticket retrouve » ;
//   · PANNE — « la retenue interrompue » ;
//   · REPETITION — « le solde double » ;
//   · FRONTIERES NOMMEES — R15 (le flux Kraftstoff qui fabrique la
//     difference), R18 (l'Antrag qui nait ailleurs), R1 (la porte DATEV 2000
//     qui lit), R5 (la cloture qui fige). Chacune se prouve DE CE COTE.
//
//  La coupure est jouee par un magasin qui REFUSE d'ecrire — pas par un mock
//  du module : les portes reelles restent celles du repository.
// ============================================================
import { describe, it, expect, beforeEach, beforeAll, afterAll, vi } from "vitest";

// 16.09.2026 — CE BANC LISAIT L'HORLOGE RÉELLE PAR LE DÉPÔT : le permis du
// monde de test expire le 15.09.2026, et au 16.09 `zuordnen` refusait à bon
// droit (« Führerschein abgelaufen seit 15.09.2026 ») un chauffeur que le banc
// croyait valide — six assertions rouges sans qu'une règle ait changé. Il
// fige désormais sa date au dernier jour où la suite entière était verte.
// Seule `Date` est figée : les minuteries restent réelles (mitWiederholung).
beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-09-13T09:00:00.000Z")); });
afterAll(() => { vi.useRealTimers(); });

// La coupure est un DRAPEAU, hoiste pour que le mock d'import le voie.
const panne = vi.hoisted(() => ({ an: false }));
vi.mock("../../../lib/storage.js", async (importOriginal) => {
  const echt = await importOriginal();
  return {
    ...echt,
    sSet: async (key, val) => {
      if (panne.an && String(key).includes("fuelreq"))
        throw new Error("Netzwerk nicht erreichbar");
      if (panne.an && String(key).includes("sonstige_antraege"))
        throw new Error("401 — Sitzung abgelaufen");
      return echt.sSet(key, val);
    },
  };
});

import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository } from "../repository.js";
import { saldoAus, saldenListe } from "../logic.js";
import { sonstigeAntraegeRepository } from "../../antraege/repository.js";
import { abzugStand } from "../../antraege/logic.js";
import { vorschussRest } from "../../antraege/timeline.js";
import { _resetDemo } from "../../notifications/repository.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
// FRONTIERE R1 — la porte DATEV, LUE.
import { abzuegeJeMitarbeiter } from "../../lohn/logic.js";

const ANNA = { id: "ma-anna", name: "Anna Muster" };

beforeEach(() => {
  panne.an = false;
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

/** FRONTIERE R15 → R03 : le flux Kraftstoff FABRIQUE la difference ; c'est
 *  seulement ici qu'elle devient une DETTE, puis une retenue. */
async function schuldVonZehn() {
  const anfrage = await kraftstoffRepository.einreichen({
    maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer Hbf", betragVorschlag: 61.63 });
  await kraftstoffRepository.annehmen({
    anfrageId: anfrage.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "KM" });
  const u = await kraftstoffRepository.uebersicht(ANNA.id);
  const tx = u.anfragen.find((x) => x.id === anfrage.id).transaktion;
  await kraftstoffRepository.belegEinreichen({
    maId: ANNA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
  return { anfrage, tx };
}

async function konto(maId = ANNA.id) {
  const u = await kraftstoffRepository.uebersicht(maId);
  return saldoAus((u.bewegungen || []).filter((b) => b.maId === maId));
}

async function avance(betrag = 500, id = "va-1") {
  await sonstigeAntraegeRepository.antragStellen({
    id, mitarbeiterId: ANNA.id, name: ANNA.name, typ: "vorschuss", betrag,
    grund: "Vorschuss" });
  return sonstigeAntraegeRepository.antragBearbeiten({
    id, status: "genehmigt", notiz: "ok", bearbeitetVon: "Chefin", darfEntscheiden: true });
}

const antraege = async () => (await sonstigeAntraegeRepository.uebersicht()).antraege;

// ------------------------------------------------------------
//  A7 — LA PANNE
// ------------------------------------------------------------
describe("R03 · A7 — la retenue pendant une coupure, et le retour", () => {
  it("la retenue carburant interrompue n'ecrit RIEN : la dette reste entiere", async () => {
    await schuldVonZehn();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: "2026-09", bearbeiter: "KM", grund: "Differenz" });

    panne.an = true;
    await expect(kraftstoffRepository.lohnabzugBestaetigen({
      id: vor.id, bearbeiter: "Lohn-Manager", monat: "2026-09" }))
      .rejects.toThrow(/Netzwerk nicht erreichbar/);
    panne.an = false;

    expect(await konto(), "la coupure a solde le compte a moitie").toBe(-10);
    const l = (await kraftstoffRepository.lohnabzuege()).find((x) => x.id === vor.id);
    expect(l.status, "le statut a bouge sans que l'ecriture passe").toBe("vorgeschlagen");
    expect(l.ausgleichId).toBeNull();
  });

  it("…et au RETOUR, le meme geste rejoue prend l'argent UNE seule fois", async () => {
    await schuldVonZehn();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: "2026-09", bearbeiter: "KM", grund: "Differenz" });
    panne.an = true;
    await expect(kraftstoffRepository.lohnabzugBestaetigen({
      id: vor.id, bearbeiter: "L", monat: "2026-09" })).rejects.toThrow();
    panne.an = false;

    await kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "L", monat: "2026-09" });
    expect(await konto(), "au retour le compte doit etre a zero").toBe(0);
    // Rien ne se retient DEUX fois : le second rejeu est refuse.
    await expect(kraftstoffRepository.lohnabzugBestaetigen({
      id: vor.id, bearbeiter: "L", monat: "2026-09" })).rejects.toThrow(/bereits bearbeitet/);
    const u = await kraftstoffRepository.uebersicht(ANNA.id);
    expect((u.bewegungen || []).filter((b) => b.grund === "lohnabzug"),
      "deux Ausgleich pour une seule retenue").toHaveLength(1);
  });

  it("le 401 au moment du solde d'une AVANCE : rien n'est coupe, rien n'est trace", async () => {
    await avance(500);
    panne.an = true;
    await expect(sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-1", abgezogenVon: "Lohn-Manager", monat: "2026-09" }))
      .rejects.toThrow(/401/);
    panne.an = false;

    const a = (await antraege()).find((x) => x.id === "va-1");
    expect(a.status, "l'avance s'est declaree coupee sans ecriture").toBe("genehmigt");
    expect(a.abzuege, "une tranche fantome est restee").toBeUndefined();
    expect(abzuegeJeMitarbeiter({ antraege: await antraege(), kraftstoff: [], monat: "2026-09" }).size,
      "la paie retiendrait de l'argent qui n'a jamais ete ecrit").toBe(0);
    const e = (await verlaufListe("antraege")).find((x) => x.aktion === "vorschuss_abgezogen");
    expect(e, "une coupe qui n'a pas eu lieu a laisse une ligne").toBeFalsy();
  });

  it("au retour du 401, la coupe rejouee prend 500,00 EUR — une fois, pas deux", async () => {
    await avance(500);
    panne.an = true;
    await expect(sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-1", abgezogenVon: "L", monat: "2026-09" })).rejects.toThrow();
    panne.an = false;
    await sonstigeAntraegeRepository.vorschussAbziehen({ id: "va-1", abgezogenVon: "L", monat: "2026-09" });
    await expect(sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-1", abgezogenVon: "L", monat: "2026-09" })).rejects.toThrow();
    expect(abzuegeJeMitarbeiter({ antraege: await antraege(), kraftstoff: [], monat: "2026-09" })
      .get(ANNA.name)).toBe(500);
  });
});

// ------------------------------------------------------------
//  TRANSVERSAL — CONCURRENCE
// ------------------------------------------------------------
describe("R03 · TRANSVERSAL/concurrence — deux sessions sur la meme dette", () => {
  it("l'une solde pendant que l'autre retient : le compte ne descend jamais sous zero", async () => {
    await schuldVonZehn();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: "2026-09", bearbeiter: "KM", grund: "Differenz" });
    const r = await Promise.allSettled([
      kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "L1", monat: "2026-09" }),
      kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "L2", monat: "2026-09" }),
    ]);
    expect(r.filter((x) => x.status === "fulfilled"),
      "les deux sessions ont solde la meme dette").toHaveLength(1);
    expect(await konto()).toBe(0);
  });

  it("solder et REFUSER en meme temps : un seul verdict s'inscrit", async () => {
    await schuldVonZehn();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: "2026-09", bearbeiter: "KM", grund: "Differenz" });
    const r = await Promise.allSettled([
      kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "L1", monat: "2026-09" }),
      kraftstoffRepository.lohnabzugAblehnen({ id: vor.id, grund: "spaeter", bearbeiter: "L2" }),
    ]);
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    const l = (await kraftstoffRepository.lohnabzuege()).find((x) => x.id === vor.id);
    expect(["bestaetigt", "abgelehnt"]).toContain(l.status);
    // Un seul des deux etats a laisse sa marque sur le compte.
    expect(l.status === "bestaetigt" ? await konto() : await konto())
      .toBe(l.status === "bestaetigt" ? 0 : -10);
  });

  it("deux PROPOSITIONS lancees ensemble ne creent qu'une retenue en attente", async () => {
    await schuldVonZehn();
    const r = await Promise.allSettled([
      kraftstoffRepository.lohnabzugVorschlagen({ maId: ANNA.id, maName: ANNA.name,
        monat: "2026-09", bearbeiter: "KM1", grund: "Differenz" }),
      kraftstoffRepository.lohnabzugVorschlagen({ maId: ANNA.id, maName: ANNA.name,
        monat: "2026-09", bearbeiter: "KM2", grund: "Differenz" }),
    ]);
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    expect(await kraftstoffRepository.lohnabzuege()).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  TRANSVERSAL — INTEGRITE ET CASCADES
// ------------------------------------------------------------
describe("R03 · TRANSVERSAL/integrite — la dette et ce qui disparait autour d'elle", () => {
  it("le TICKET RETROUVE plus tard allege la dette du delta, jamais du montant entier (n249)",
    async () => {
      const { anfrage } = await schuldVonZehn();
      expect(await konto()).toBe(-10);
      const u = await kraftstoffRepository.uebersicht(ANNA.id);
      const tx = u.anfragen.find((x) => x.id === anfrage.id).transaktion;
      // Le second bon rentre : 6,00 EUR de plus. La dette tombe a 4,00 EUR.
      await kraftstoffRepository.belegErgaenzen(
        { transaktionId: tx.id, dateiId: "f-2", belegBetrag: 6 }, "Kraftstoff");
      expect(await konto(), "le rebooking doit porter le DELTA, pas la somme").toBe(-4);
    });

  it("le ticket retrouve ne peut JAMAIS faire passer le compte au-dessus de zero", async () => {
    const { anfrage } = await schuldVonZehn();
    const u = await kraftstoffRepository.uebersicht(ANNA.id);
    const tx = u.anfragen.find((x) => x.id === anfrage.id).transaktion;
    await kraftstoffRepository.belegErgaenzen(
      { transaktionId: tx.id, dateiId: "f-3", belegBetrag: 100 }, "Kraftstoff");
    expect(await konto(), "un gros bon retrouve fabriquerait un credit").toBe(0);
  });

  it("la dette d'un Mitarbeiter reste rattachee a SON identifiant, jamais a un autre", async () => {
    await schuldVonZehn();
    const u = await kraftstoffRepository.leitstand();
    const liste = saldenListe({ anfragen: u.anfragen, bewegungen: u.bewegungen, konten: u.konten });
    const meine = liste.filter((x) => x.maId === ANNA.id);
    expect(meine, "la dette n'apparait pas dans la liste des soldes").toHaveLength(1);
    expect(meine[0].saldo).toBe(-10);
    expect(liste.filter((x) => x.maId !== ANNA.id && x.saldo < 0),
      "une dette a atterri chez un autre").toHaveLength(0);
  });

  it("l'avance supprimee ne laisse aucune retenue orpheline a la porte DATEV", async () => {
    await avance(500);
    await sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-1", abgezogenVon: "L", monat: "2026-09" });
    expect(abzuegeJeMitarbeiter({ antraege: await antraege(), kraftstoff: [], monat: "2026-09" })
      .get(ANNA.name)).toBe(500);
    await sonstigeAntraegeRepository.antragLoeschen("va-1", "Antrag hat sich erledigt");
    expect(abzuegeJeMitarbeiter({ antraege: await antraege(), kraftstoff: [], monat: "2026-09" }).size,
      "la retenue survit a l'avance supprimee").toBe(0);
  });
});

// ------------------------------------------------------------
//  TRANSVERSAL — REPETITION (le solde double)
// ------------------------------------------------------------
describe("R03 · TRANSVERSAL/repetition — le solde double", () => {
  it("la reclamation d'argent ne se demande pas deux fois pour la meme demande", async () => {
    const { anfrage } = await schuldVonZehn();
    await kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: anfrage.id, maId: ANNA.id,
      maName: ANNA.name, betrag: 50, grund: "Schicht entfallen", bearbeiter: "KM" });
    await expect(kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: anfrage.id,
      maId: ANNA.id, maName: ANNA.name, betrag: 50, grund: "Schicht entfallen", bearbeiter: "KM" }))
      .rejects.toThrow(/bereits angefordert/);
  });

  it("l'argent manquant porte au debit est IDEMPOTENT : deux clics, une seule dette", async () => {
    const { tx } = await schuldVonZehn();
    const a = await kraftstoffRepository.vorschussFehlend(
      { transaktionId: tx.id, grund: "Schicht storniert" }, "le propriétaire", "kraftstoff");
    const b = await kraftstoffRepository.vorschussFehlend(
      { transaktionId: tx.id, grund: "Schicht storniert" }, "le propriétaire", "kraftstoff");
    expect(a.betrag).toBe(-40); // 27.10.2026 (audit défaut 1) : −10 € déjà portés par le Beleg de 40 €, seul le reste s'écrit
    expect(b, "le second clic a fabrique une seconde dette").toBeNull();
    expect(await konto(), "la dette ne doit etre comptee qu'une fois").toBe(-50); // 27.10.2026 (audit défaut 1) : −60 comptait l'écart du Beleg deux fois — 50 € reçus, 50 € dus
  });

  it("F5 en pleine RECONNAISSANCE DE PERTE : la limite du mois tient (TEST 58)", async () => {
    const { tx } = await schuldVonZehn();
    await kraftstoffRepository.belegverlustErfassen(
      { transaktionId: tx.id, grund: "Bon verloren" }, "le propriétaire", "kraftstoff");
    await expect(kraftstoffRepository.belegverlustErfassen(
      { transaktionId: tx.id, grund: "Bon verloren" }, "le propriétaire", "kraftstoff"))
      .rejects.toThrow();
    const u = await kraftstoffRepository.leitstand();
    expect((u.belegverluste || []).filter((v) => v.maId === ANNA.id),
      "la meme perte reconnue deux fois dans le mois").toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  TRANSVERSAL — FRONTIERES NOMMEES, prouvees de CE cote
// ------------------------------------------------------------
describe("R03 · TRANSVERSAL/frontieres — R15, R18, R1, R5", () => {
  it("R15 → R03 : le flux Kraftstoff fabrique la difference, R03 la fait DEVENIR une retenue",
    async () => {
      await schuldVonZehn();
      // Cote R15 : la difference existe sur le Beleg.
      const u = await kraftstoffRepository.uebersicht(ANNA.id);
      const beleg = u.anfragen.map((a) => a.beleg).find(Boolean);
      expect(beleg.betragGesendet - beleg.belegBetrag).toBe(10);
      // Cote R03 : elle devient une dette, puis une retenue nommee.
      const vor = await kraftstoffRepository.lohnabzugVorschlagen({
        maId: ANNA.id, maName: ANNA.name, monat: "2026-09", bearbeiter: "KM", grund: "Differenz" });
      expect(vor.betrag).toBe(10);
    });

  it("R18 → R03 : l'Antrag Vorschuss NAIT ailleurs, l'echeance et la coupe naissent ICI",
    async () => {
      const a = await avance(500);
      // Cote R18 : la demande, son type, son circuit.
      expect(a.typ).toBe("vorschuss");
      expect(a.status).toBe("genehmigt");
      // Cote R03 : l'echeance du 15 et le reste a couper.
      expect(a.abzugFaellig).toMatch(/^\d{4}-\d{2}-15$/);
      expect(abzugStand(a, new Date("2026-01-01T00:00:00.000Z")).rest).toBe(500);
      expect(vorschussRest(a, []).rest).toBe(500);
    });

  it("R03 → R1 : la porte DATEV 2000 ne lit QUE ce qui est ne ici, et rien d'autre", async () => {
    await avance(500);
    await sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-1", abgezogenVon: "L", monat: "2026-09", verfuegbar: 300 });
    await schuldVonZehn();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: "2026-09", bearbeiter: "KM", grund: "Differenz" });
    await kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "L", monat: "2026-09" });

    const jeMa = abzuegeJeMitarbeiter({ antraege: await antraege(),
      kraftstoff: await kraftstoffRepository.lohnabzuege("2026-09"), monat: "2026-09" });
    expect(jeMa.get(ANNA.name), "les DEUX sources du territoire s'additionnent chez le meme homme")
      .toBe(310);
    // Le mois d'apres n'a rien : ce qui n'est pas ne ici n'est pas lu.
    expect(abzuegeJeMitarbeiter({ antraege: await antraege(),
      kraftstoff: await kraftstoffRepository.lohnabzuege("2026-10"), monat: "2026-10" }).size).toBe(0);
  });

  it("R03 → R5 : ce qui est SOLDE est fige — plus aucune tranche ne s'ajoute apres", async () => {
    await avance(500);
    await sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-1", abgezogenVon: "L", monat: "2026-09" });
    const a = (await antraege()).find((x) => x.id === "va-1");
    expect(a.status).toBe("abgezogen");
    await expect(sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-1", abgezogenVon: "L", monat: "2026-10" })).rejects.toThrow();
    expect((await antraege()).find((x) => x.id === "va-1").abzuege).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  A14 — LE POIDS
// ------------------------------------------------------------
describe("R03 · A14 — soixante-neuf dettes vivantes", () => {
  it("69 avances accordees : chacune porte son echeance, la somme du mois est exacte", async () => {
    for (let i = 0; i < 69; i++) {
      await sonstigeAntraegeRepository.antragStellen({
        id: "va-" + i, mitarbeiterId: "ma-" + i, name: "Mitarbeiter " + i,
        typ: "vorschuss", betrag: 100 + i, grund: "Vorschuss" });
      await sonstigeAntraegeRepository.antragBearbeiten({
        id: "va-" + i, status: "genehmigt", notiz: "ok", bearbeitetVon: "Chefin",
        darfEntscheiden: true });
    }
    const liste = await antraege();
    expect(liste, "69 dettes vivantes").toHaveLength(69);
    expect(liste.every((a) => /^\d{4}-\d{2}-15$/.test(a.abzugFaellig || "")),
      "une avance accordee sans echeance du 15").toBe(true);
    // …et chacune se coupe dans son mois, sans se melanger a la voisine.
    for (let i = 0; i < 69; i++)
      await sonstigeAntraegeRepository.vorschussAbziehen({
        id: "va-" + i, abgezogenVon: "L", monat: "2026-09" });
    const jeMa = abzuegeJeMitarbeiter({ antraege: await antraege(), kraftstoff: [], monat: "2026-09" });
    expect(jeMa.size, "69 lignes de retenue attendues").toBe(69);
    const summe = [...jeMa.values()].reduce((s, x) => s + x, 0);
    // 69 avances de 100..168 EUR : 69*100 + (0+…+68) = 6900 + 2346.
    expect(Math.round(summe * 100) / 100, "la somme du mois n'est pas exacte").toBe(9246);
  }, 30000);

  it("69 dettes carburant vivantes : chaque compte garde SA dette, aucune ne fuit", async () => {
    for (let i = 0; i < 69; i++) {
      const a = await kraftstoffRepository.einreichen({
        maId: "ma-" + i, name: "Mitarbeiter " + i, zielAdresse: "Speyer", betragVorschlag: 50 });
      await kraftstoffRepository.annehmen({
        anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "KM" });
      const u = await kraftstoffRepository.uebersicht("ma-" + i);
      const tx = u.anfragen.find((x) => x.id === a.id).transaktion;
      await kraftstoffRepository.belegEinreichen({
        maId: "ma-" + i, transaktionId: tx.id, dateiId: "f-" + i, belegBetrag: 50 - (i % 10) - 1 });
    }
    const u = await kraftstoffRepository.leitstand();
    const liste = saldenListe({ anfragen: u.anfragen, bewegungen: u.bewegungen, konten: u.konten })
      .filter((x) => x.saldo < 0);
    expect(liste, "69 comptes en dette attendus").toHaveLength(69);
    for (let i = 0; i < 69; i++) {
      const z = liste.find((x) => x.maId === "ma-" + i);
      expect(z.saldo, `la dette de ma-${i} a change de compte`).toBe(-((i % 10) + 1));
    }
  }, 30000);
});
