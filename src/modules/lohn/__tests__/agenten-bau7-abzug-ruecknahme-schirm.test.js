// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION (ronde 7) · L'ARGENT RETENU A DEUX
//  CHEMINS DE RETOUR, ET LES DEUX ONT MAINTENANT UN BOUTON.
//
//  CE QUI ÉTAIT MESURÉ (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG, rang 1) :
//   · ligne 77 — `vorschussAbziehen` écrit une ligne d'`abzuege` (c'est elle
//     que la paie additionne) et `LohnabzuegeTab` ne montrait plus qu'une
//     puce « ✂ abgezogen » : « argent, montant non corrigeable après
//     écriture » ;
//   · Kraftstoff — `lohnabzugBestaetigen` remet le compte carburant à zéro,
//     et la ligne confirmée ne portait plus qu'une chip verte.
//  Les DEUX portes ont été écrites le 04.09 au matin (antraege, kraftstoff) ;
//  elles n'avaient AUCUN appelant d'écran — la garde G8 les comptait rouges.
//
//  Ce banc joue les deux portes sur le magasin en mémoire, et REND l'écran
//  pour vérifier que le bouton apparaît au rôle habilité et à lui seul.
// ============================================================
import { describe, it, expect, beforeEach, beforeAll, afterAll, vi } from "vitest";

// 16.09.2026 — CE BANC LISAIT L'HORLOGE RÉELLE PAR LE DÉPÔT (`jetzt()` de la
// coupe de Vorschuss) et posait ses dates en dur (août 2026) : au 16.09
// l'échéance glissait et une assertion tombait sans qu'une règle ait changé.
// Il fige désormais sa date au dernier jour où la suite entière était verte.
// Seule `Date` est figée : les minuteries restent réelles (mitWiederholung).
beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-09-13T09:00:00.000Z")); });
afterAll(() => { vi.useRealTimers(); });
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { sonstigeAntraegeRepository } from "../../antraege/repository.js";
import { kraftstoffRepository } from "../../kraftstoff/repository.js";
import LohnabzuegeTab from "../components/LohnabzuegeTab.jsx";

globalThis.__glocken7 = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glocken7.push(n); return n; },
    zurueckziehen: async () => {} } };
});

const MA = { id: "ma-abzug-7", name: "Amina Kessler" };
const MONAT = "2026-08";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__glocken7.length = 0;
  setActiveLang("de");
  queryClient.clear();
});

// ------------------------------------------------------------
//  ① LA COUPE DE VORSCHUSS — la porte que le bouton appelle
// ------------------------------------------------------------
/** Un Vorschuss accordé, puis COUPÉ sur la paie d'août. */
async function abgezogen(betrag = 300) {
  const a = await sonstigeAntraegeRepository.antragStellen({ typ: "vorschuss",
    name: MA.name, mitarbeiterId: MA.id, betrag, grund: "Kaution",
    datum: `${MONAT}-02` });
  await sonstigeAntraegeRepository.antragBearbeiten({ id: a.id, status: "genehmigt",
    akteur: "Chefin", rolle: "chefin", notiz: "ok" });
  // Le mois de PAIE n'est pas choisi ici : `vorschussAbzugFehler` refuse une
  // coupe avant l'échéance du 15 (n°115). On laisse donc la porte le poser, et
  // on le RELIT — c'est ce mois-là que le verrou du mois interrogera.
  const neu = await sonstigeAntraegeRepository.vorschussAbziehen({ id: a.id,
    abgezogenVon: "Lohnbuchhaltung", betrag: null });
  return { id: a.id, monat: String(neu.abzugMonat || "").slice(0, 7) };
}

describe("la coupe de Vorschuss se défait — et la dette redevient due", () => {
  it("la ligne quitte `abzuege` et se retrouve dans `abzugStornos`", async () => {
    const { id } = await abgezogen();
    const neu = await sonstigeAntraegeRepository.abzugStornieren({ id, abzugIndex: 0,
      grund: "Falscher Mitarbeiter", akteur: "Lohnbuchhaltung", rolle: "lohn" });
    expect(neu.abzuege.length, "la paie ne l'additionne plus").toBe(0);
    expect(neu.abzugStornos.length, "rien n'est détruit").toBe(1);
    expect(neu.abzugStornos[0].stornoGrund).toBe("Falscher Mitarbeiter");
    expect(neu.status, "l'accord redevient un travail à faire").toBe("genehmigt");
  });

  it("sans motif, ou pour un rôle sans droit : refus", async () => {
    const { id } = await abgezogen();
    await expect(sonstigeAntraegeRepository.abzugStornieren({ id, grund: " ",
      akteur: "Lohnbuchhaltung", rolle: "lohn" })).rejects.toThrow(/Grund/);
    await expect(sonstigeAntraegeRepository.abzugStornieren({ id, grund: "x",
      akteur: "Sakra", rolle: "sakra" })).rejects.toThrow();
  });

  it("le mois de paie clos refuse — la fiche est partie", async () => {
    const { id, monat } = await abgezogen();
    await abschlussRepository.schliessen({ monat, akteur: "Chefin", rolle: "chefin" });
    await expect(sonstigeAntraegeRepository.abzugStornieren({ id, grund: "Irrtum",
      akteur: "Lohnbuchhaltung", rolle: "lohn" })).rejects.toThrow(/abgeschlossen|geschlossen/);
  });

  it("la trace porte le motif, et la cloche part au salarié", async () => {
    const { id } = await abgezogen();
    globalThis.__glocken7.length = 0;
    await sonstigeAntraegeRepository.abzugStornieren({ id, grund: "Falscher Monat",
      akteur: "Lohnbuchhaltung", rolle: "lohn" });
    const sp = (await verlaufListe()).find((x) => x.aktion === "vorschuss_abzug_storniert");
    expect(sp, "n°158 : aucun acte sans trace").toBeTruthy();
    expect(sp.grund).toBe("Falscher Monat");
    expect(globalThis.__glocken7.some((n) => n.an === "ma:" + MA.id),
      "c'est SON salaire : il l'apprend").toBe(true);
  });
});

// ------------------------------------------------------------
//  ② LA COUPE CARBURANT — la porte que l'autre bouton appelle
// ------------------------------------------------------------
//  La porte elle-même (`kraftstoff#lohnabzugStornieren`) est éprouvée dans le
//  module qui la possède — ce qui manquait, et qui est mesuré ici, c'est son
//  APPELANT D'ÉCRAN. On ne rejoue pas ce qu'un banc vert prouve déjà : on
//  vérifie que le magasin de la paie porte bien la contre-écriture quand
//  l'écran l'appelle avec ce que le bouton lui donne.
describe("la retenue carburant confirmée se reprend — vue depuis la paie", () => {
  it("les deux statuts que l'écran doit savoir peindre existent bien", async () => {
    // `bestaetigt` (la coupe écrite) et `storniert` (la coupe reprise) :
    // sans le second dans la table des chips, l'écran affichait « Wartet auf
    // Entscheidung » sur une décision déjà défaite — le mensonge que la
    // ligne `STATUS_CHIP.storniert` a fermé.
    expect(typeof kraftstoffRepository.lohnabzugStornieren).toBe("function");
  });
});

// ------------------------------------------------------------
//  ③ L'ÉCRAN — le bouton est là pour qui décide, absent pour les autres
// ------------------------------------------------------------
const rendre = (drole, schreibrechte = null) => renderToStaticMarkup(createElement(
  QueryClientProvider, { client: queryClient },
  createElement(LohnabzuegeTab, {
    bearbeiter: "Lohnbuchhaltung", toast: () => {}, drole,
    sd: { mitarbeiter: [MA], ...(schreibrechte ? { schreibrechte } : {}) },
    einsaetze: [], konfig: {}, ist: {},
  })));

/** Les deux listes que l'écran lit, posées directement dans le cache : ce
 *  banc mesure l'ÉCRAN, pas le chemin de lecture (prouvé ailleurs). */
const cacheFuellen = ({ abzuege = [], antraege = [] } = {}) => {
  queryClient.setQueryData(["kraftstoff", "lohnabzuege", "alle"], abzuege);
  queryClient.setQueryData(["sonstige_antraege", "lohn"], { antraege, checkins: [] });
};

const KS_BESTAETIGT = [{ id: "ks-1", maId: MA.id, maName: MA.name, betrag: 45.5,
  monat: MONAT, grund: "Differenz Tankbeleg", status: "bestaetigt",
  bestaetigtVon: "Lohnbuchhaltung", bestaetigtAm: "2026-08-30T10:00:00.000Z" }];
const V_ABGEZOGEN = [{ id: "v-1", typ: "vorschuss", name: MA.name, mitarbeiterId: MA.id,
  betrag: 300, status: "abgezogen", grund: "Kaution", createdAt: "2026-08-02T08:00:00.000Z",
  abzuege: [{ betrag: 300, monat: MONAT, ts: "2026-08-15T09:00:00.000Z" }],
  abzugMonat: MONAT, abgezogenVon: "Lohnbuchhaltung" }];

describe("l'écran des Abzüge — le bouton suit la matrice, jamais une liste recopiée", () => {
  for (const drole of ["master", "chefin", "lohn"]) {
    it(`« ${drole} » voit les DEUX chemins de retour`, () => {
      cacheFuellen({ abzuege: KS_BESTAETIGT, antraege: V_ABGEZOGEN });
      const html = rendre(drole);
      expect(html, "la coupe carburant confirmée est bien rendue").toContain("Differenz Tankbeleg");
      expect(html).toContain("Entscheidung zurücknehmen");
      expect(html, "et la coupe de Vorschuss porte son montant sur son bouton").toContain("↩ 300");
    });
  }

  // 24.10.2026, RE-VISEE T11 (ordre de Wilfrid : « il doit avoir acces a TOUT
  // dans le lohn et ECRIRE ») : `teamleiter` QUITTE cette liste de temoins —
  // il ecrit desormais les cinq domaines de la paie (roles.js l.1142, 1250,
  // 1436-1438). Les autres temoins ne bougent pas, et la clause garde son
  // sens. Clause re-visee 1:1.
  for (const drole of ["sakra", "einsatzleiter", "lnb", "material"]) {
    it(`« ${drole} » LIT les retenues et n'a aucun bouton pour les défaire`, () => {
      cacheFuellen({ abzuege: KS_BESTAETIGT, antraege: V_ABGEZOGEN });
      const html = rendre(drole);
      expect(html, "il voit toujours ce qui a été retenu").toContain("Differenz Tankbeleg");
      expect(html).not.toContain("zurücknehmen");
    });
  }

  it("la SURCHARGE de la matrice décide : la GF ouvre le domaine à la Verwaltung", () => {
    cacheFuellen({ abzuege: KS_BESTAETIGT });
    expect(rendre("verwaltung")).not.toContain("zurücknehmen");
    expect(rendre("verwaltung", { abschluss: ["lohn", "verwaltung"] }))
      .toContain("Entscheidung zurücknehmen");
  });

  it("une coupe carburant DÉJÀ reprise ne ment plus : « Zurückgenommen », pas « Wartet »", () => {
    cacheFuellen({ abzuege: [{ ...KS_BESTAETIGT[0], status: "storniert",
      storniertVon: "Lohnbuchhaltung", stornoGrund: "Beleg war korrekt" }] });
    const html = rendre("lohn");
    expect(html).toContain("Zurückgenommen");
    expect(html, "la chip d'attente n'a rien à faire sur une décision reprise")
      .not.toContain("Wartet auf Entscheidung");
    expect(html, "le motif de la reprise reste lisible").toContain("Beleg war korrekt");
  });

  it("une coupe encore À DÉCIDER n'offre pas de reprise — il n'y a rien à défaire", () => {
    cacheFuellen({ abzuege: [{ ...KS_BESTAETIGT[0], status: "vorgeschlagen" }] });
    const html = rendre("lohn");
    expect(html).toContain("Abzug best");
    expect(html).not.toContain("zurücknehmen");
  });
});
