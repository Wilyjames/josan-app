// ============================================================
//  AGENT R03 · 03.09.2026 — LA BATTERIE EN MACHINE, RUBRIQUES A3 / A5 / A6.
//
//  DOSSIER : docs/AUTOPILOT/V10/DOSSIERS/R03.md.
//
//  A3 · LE CYCLE DE VIE : « une dette : nait, s'affiche, se conteste, se
//  retient au 15, se solde ; ce qu'un remboursement tardif ou un ticket
//  retrouve changent, et ce qu'ils ne changent plus apres cloture ».
//
//  A5 · LES BORDS : « dette a zero, dette negative interdite, double
//  reconnaissance de la meme perte, difference d'un centime, tres grande
//  avance ».
//
//  A6 · LA REPETITION : « double acceptation d'un Vorschuss (une seule
//  dette), double solde, F5 en pleine reconnaissance de perte ».
//
//  Le lieu joue est celui de la NAISSANCE de l'avance (module antraege,
//  moitie Vorschuss) : `antragStellen` → `antragBearbeiten` →
//  `vorschussAbziehen`, par le repository REEL sur le magasin en memoire.
//  La porte DATEV 2000 (frontiere R1) est LUE en fin de chaine.
// ============================================================
import { describe, it, expect, beforeEach, beforeAll, afterAll, vi } from "vitest";

// 16.09.2026 — CE BANC LISAIT L'HORLOGE RÉELLE PAR LE DÉPÔT (`jetzt()`) : au
// 16.09, un Vorschuss décidé « maintenant » devenait « fällig erst im Lohn
// 2026-10 » et onze assertions tombaient d'un coup, sans qu'une seule règle
// ait changé. Sept bancs du module figent déjà leur date ; celui-ci le fait
// désormais, au dernier jour où la suite entière était verte. Seule `Date`
// est figée : les minuteries restent réelles (mitWiederholung).
beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-09-13T09:00:00.000Z")); });
afterAll(() => { vi.useRealTimers(); });
import { MEM, setDemo } from "../../../lib/storage.js";
import { sonstigeAntraegeRepository } from "../repository.js";
import { abzugStand } from "../logic.js";
import { vorschussRest, vorschussAbzugFehler, abzugKappung, antragTimeline } from "../timeline.js";
import { _resetDemo } from "../../notifications/repository.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
// FRONTIERE R1 — la porte de sortie. Lue, jamais ecrite ici.
import { abzuegeJeMitarbeiter } from "../../lohn/logic.js";

const BERTIL = { id: "ma-bertil", name: "Bertil Bornemann" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

const alle = async () => (await sonstigeAntraegeRepository.uebersicht()).antraege;
const lies = async (id) => (await alle()).find((a) => a.id === id);

/** Une avance DEMANDEE, par la vraie porte du module. */
async function beantragt(betrag = 500, id = "va-1") {
  return sonstigeAntraegeRepository.antragStellen({
    id, mitarbeiterId: BERTIL.id, name: BERTIL.name, typ: "vorschuss",
    betrag, grund: "Vorschuss auf den naechsten Lohn" });
}

/** …et ACCORDEE par celui qui en a le droit. */
async function genehmigt(betrag = 500, id = "va-1") {
  await beantragt(betrag, id);
  return sonstigeAntraegeRepository.antragBearbeiten({
    id, status: "genehmigt", notiz: "ok", bearbeitetVon: "Chefin", darfEntscheiden: true });
}

// ------------------------------------------------------------
//  A3 — LE CYCLE DE VIE D'UNE DETTE
// ------------------------------------------------------------
describe("R03 · A3 — la dette naît, s'affiche, se retient au 15, se solde", () => {
  it("naissance : la demande naît « beantragt » et ne porte encore aucune echeance", async () => {
    const a = await beantragt(500);
    expect(a.status).toBe("beantragt");
    expect(a.betrag).toBe(500);
    expect(a.abzugFaellig, "une demande non accordee ne doit rien devoir").toBeUndefined();
    expect(abzugStand(a), "rien a couper tant que rien n'est accorde").toBeNull();
  });

  it("l'accord pose AUSSITOT l'echeance de la coupe (entree 115) et le stand s'affiche", async () => {
    const a = await genehmigt(500);
    expect(a.status).toBe("genehmigt");
    expect(a.abzugFaellig, "l'accord n'a pas pose la date du 15").toMatch(/^\d{4}-\d{2}-15$/);
    const st = abzugStand(a, new Date("2026-01-01T09:00:00.000Z"));
    expect(st.soll).toBe(500);
    expect(st.bereits).toBe(0);
    expect(st.rest).toBe(500);
    expect(st.stufe).toBe("offen");
  });

  it("coupe partielle : le statut RESTE genehmigt, le reste redevient du au 15 SUIVANT",
    async () => {
      await genehmigt(500);
      // Le mois ne porte que 300,00 EUR : la regle ecrête et reporte.
      const nach = await sonstigeAntraegeRepository.vorschussAbziehen({
        id: "va-1", abgezogenVon: "Lohn-Manager", monat: "2026-09", verfuegbar: 300 });
      expect(nach.status, "une coupe partielle ne solde pas l'engagement").toBe("genehmigt");
      expect(nach.abzugBetrag).toBe(300);
      expect(nach.abzuege).toHaveLength(1);
      expect(nach.abzuege[0].gekappt).toBe(true);
      expect(nach.abzugFaellig, "le reste doit redevenir du le 15 du mois SUIVANT")
        .toBe("2026-10-15");
      const st = abzugStand(nach, new Date("2026-09-20T09:00:00.000Z"));
      expect(st.rest).toBe(200);
      expect(st.teilweise).toBe(true);
    });

  it("solde : la seconde tranche ferme le circuit — statut « abgezogen », rien ne reste",
    async () => {
      await genehmigt(500);
      await sonstigeAntraegeRepository.vorschussAbziehen({
        id: "va-1", abgezogenVon: "Lohn-Manager", monat: "2026-09", verfuegbar: 300 });
      const nach = await sonstigeAntraegeRepository.vorschussAbziehen({
        id: "va-1", abgezogenVon: "Lohn-Manager", monat: "2026-10" });
      expect(nach.status).toBe("abgezogen");
      expect(nach.abzuege).toHaveLength(2);
      const rest = vorschussRest(nach, nach.abzuege.map((z) => ({ antragId: "va-1", betrag: z.betrag })));
      expect(rest.rest, "l'engagement doit etre solde").toBe(0);
      expect(rest.vollstaendig).toBe(true);
      // Le circuit est CLOS : la timeline du Vorschuss le dit.
      const t = antragTimeline(nach);
      expect(t.find((x) => x.schritt === "abgezogen").zustand).toBe("aktuell");
    });

  it("apres cloture du circuit, plus rien ne bouge : « abgezogen » est un terminus", async () => {
    await genehmigt(500);
    await sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-1", abgezogenVon: "Lohn-Manager", monat: "2026-09" });
    // Un troisieme mois de paie ne peut plus rien prendre.
    await expect(sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-1", abgezogenVon: "Lohn-Manager", monat: "2026-11" }))
      .rejects.toThrow(/bereits im Lohn .* abgezogen/);   // décision M1 13:10Z, PR-lohn-c-01
    // …et le chemin des statuts est ferme lui aussi.
    await expect(sonstigeAntraegeRepository.antragBearbeiten({
      id: "va-1", status: "genehmigt", notiz: "encore", bearbeitetVon: "Chefin",
      darfEntscheiden: true })).rejects.toThrow(/nicht vorgesehen/);
  });

  it("A2 · les deux tranches arrivent a la paie DANS LEUR MOIS, jamais dans l'autre", async () => {
    await genehmigt(500);
    await sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-1", abgezogenVon: "Lohn-Manager", monat: "2026-09", verfuegbar: 300 });
    await sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-1", abgezogenVon: "Lohn-Manager", monat: "2026-10" });
    const antraege = await alle();
    expect(abzuegeJeMitarbeiter({ antraege, kraftstoff: [], monat: "2026-09" })
      .get(BERTIL.name), "septembre doit porter 300,00 EUR").toBe(300);
    expect(abzuegeJeMitarbeiter({ antraege, kraftstoff: [], monat: "2026-10" })
      .get(BERTIL.name), "octobre doit porter les 200,00 EUR restants").toBe(200);
  });
});

// ------------------------------------------------------------
//  A5 — LES BORDS
// ------------------------------------------------------------
describe("R03 · A5 — les bords de l'avance et de la dette", () => {
  it("le bord bas : une avance de 0,00 EUR n'entre pas dans la chaine de l'argent", async () => {
    await expect(sonstigeAntraegeRepository.antragStellen({
      id: "va-0", mitarbeiterId: BERTIL.id, name: BERTIL.name, typ: "vorschuss",
      betrag: 0, grund: "nichts" })).rejects.toThrow(/Betrag angeben/);
  });

  it("dette NEGATIVE interdite : une avance negative est refusee a la porte", async () => {
    await expect(sonstigeAntraegeRepository.antragStellen({
      id: "va-neg", mitarbeiterId: BERTIL.id, name: BERTIL.name, typ: "vorschuss",
      betrag: -150, grund: "coupe a l'envers" })).rejects.toThrow(/Betrag angeben/);
  });

  it("une COUPE negative est refusee elle aussi — on ne verse pas sous la Lohnart des retenues",
    async () => {
      await genehmigt(500);
      await expect(sonstigeAntraegeRepository.vorschussAbziehen({
        id: "va-1", abgezogenVon: "Lohn-Manager", monat: "2026-09", betrag: -150,
        aenderungsGrund: "Korrektur" })).rejects.toThrow(/größer als 0/);
      expect((await lies("va-1")).abzuege, "rien ne doit avoir ete ecrit").toBeUndefined();
    });

  it("la difference d'UN CENTIME se coupe et se solde exactement", async () => {
    await genehmigt(0.01, "va-cent");
    const nach = await sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-cent", abgezogenVon: "Lohn-Manager", monat: "2026-09" });
    expect(nach.abzugBetrag).toBe(0.01);
    expect(nach.status).toBe("abgezogen");
    expect(abzuegeJeMitarbeiter({ antraege: await alle(), kraftstoff: [], monat: "2026-09" })
      .get(BERTIL.name), "un centime doit arriver entier a la paie").toBe(0.01);
  });

  it("TRES GRANDE avance : elle s'etale, elle ne met jamais un mois a decouvert", async () => {
    await genehmigt(999999.99, "va-gross");
    const nach = await sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-gross", abgezogenVon: "Lohn-Manager", monat: "2026-09", verfuegbar: 1000 });
    expect(nach.abzugBetrag, "le mois ne porte que ce qu'il produit").toBe(1000);
    expect(nach.status).toBe("genehmigt");
    const st = abzugStand(nach, new Date("2026-09-20T09:00:00.000Z"));
    expect(st.rest).toBe(998999.99);
  });

  it("un mois qui ne porte RIEN refuse la coupe au lieu d'ecrire un « 0,00 EUR abgezogen »",
    async () => {
      await genehmigt(500);
      await expect(sonstigeAntraegeRepository.vorschussAbziehen({
        id: "va-1", abgezogenVon: "Lohn-Manager", monat: "2026-09", verfuegbar: 0 }))
        .rejects.toThrow(/reicht nicht/);
      expect((await lies("va-1")).abzuege, "aucune coupe fantome").toBeUndefined();
      // La regle pure dit la meme chose, avec son report.
      const k = abzugKappung({ rest: 500, verfuegbar: 0 });
      expect(k.betrag).toBe(0);
      expect(k.gekappt).toBe(true);
      expect(k.uebertrag).toBe(500);
    });

  it("prendre PLUS que le reste est refuse, et un montant different exige son motif", async () => {
    await genehmigt(500);
    await expect(sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-1", abgezogenVon: "L", monat: "2026-09", betrag: 900,
      aenderungsGrund: "Aufschlag" })).rejects.toThrow(/mehr abziehen als offen/);
    await expect(sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-1", abgezogenVon: "L", monat: "2026-09", betrag: 200 }))
      .rejects.toThrow(/Grund ist Pflicht/);
  });

  it("interdit ① : rien ne se coupe sans approbation", async () => {
    await beantragt(500);
    await expect(sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-1", abgezogenVon: "Lohn-Manager", monat: "2026-09" }))
      .rejects.toThrow(/ohne Genehmigung wird nichts abgezogen/);
    expect(vorschussAbzugFehler({ antrag: { id: "x", typ: "vorschuss", status: "abgelehnt", betrag: 100 },
      monat: "2026-09" })).toMatch(/ohne Genehmigung/);
  });
});

// ------------------------------------------------------------
//  A6 — LA REPETITION
// ------------------------------------------------------------
describe("R03 · A6 — le rejeu ne fabrique ni seconde dette, ni second solde", () => {
  it("double DEPOT de la meme demande : UNE seule ligne, la seconde rend la premiere", async () => {
    const a = await beantragt(500, "va-rejeu");
    const b = await beantragt(500, "va-rejeu");
    expect(b.id).toBe(a.id);
    expect((await alle()).filter((x) => x.id === "va-rejeu"), "deux lignes pour un depot")
      .toHaveLength(1);
  });

  it("double ACCORD : une seule dette, et l'echeance de la coupe NE BOUGE PAS", async () => {
    const a = await genehmigt(500);
    const b = await sonstigeAntraegeRepository.antragBearbeiten({
      id: "va-1", status: "genehmigt", notiz: "re-signe", bearbeitetVon: "Teamleiter",
      darfEntscheiden: true });
    expect(b.abzugFaellig, "le second accord a deplace l'echeance").toBe(a.abzugFaellig);
    expect(b.bearbeitetVon, "la PREMIERE decision fait foi").toBe("Chefin");
    expect(b.bearbeitungNotiz).toBe("ok");
    // …et la dette reste unique.
    const antraege = await alle();
    expect(antraege.filter((x) => x.typ === "vorschuss")).toHaveLength(1);
  });

  it("double SOLDE dans le meme mois : le second appel est refuse, jamais applique", async () => {
    await genehmigt(500);
    await sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-1", abgezogenVon: "Lohn-Manager", monat: "2026-09", verfuegbar: 300 });
    await expect(sonstigeAntraegeRepository.vorschussAbziehen({
      id: "va-1", abgezogenVon: "Lohn-Manager", monat: "2026-09" }))
      .rejects.toThrow(/bereits im Lohn 2026-09 abgezogen/);
    expect((await lies("va-1")).abzuege, "une seconde tranche s'est glissee dans le mois")
      .toHaveLength(1);
  });

  it("F5 EN PLEIN SOLDE : deux coupes lancees ENSEMBLE ne prennent jamais 1 000,00 EUR",
    async () => {
      await genehmigt(500);
      const r = await Promise.allSettled([
        sonstigeAntraegeRepository.vorschussAbziehen({
          id: "va-1", abgezogenVon: "L1", monat: "2026-09" }),
        sonstigeAntraegeRepository.vorschussAbziehen({
          id: "va-1", abgezogenVon: "L2", monat: "2026-09" }),
      ]);
      expect(r.filter((x) => x.status === "fulfilled"), "les deux coupes sont passees")
        .toHaveLength(1);
      const a = await lies("va-1");
      expect(a.abzuege).toHaveLength(1);
      expect(a.abzuege[0].betrag).toBe(500);
      // Ce que la paie retiendra du mois : 500,00 EUR, pas 1 000,00 EUR.
      expect(abzuegeJeMitarbeiter({ antraege: await alle(), kraftstoff: [], monat: "2026-09" })
        .get(BERTIL.name)).toBe(500);
    });
});
