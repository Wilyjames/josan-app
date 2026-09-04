// ============================================================
//  SCÉNARIO TERRAIN S29 — « Der Tausch, der entfällt : die Schicht wird
//  storniert, während man prüft ». Banc du correcteur, 05.09.2026.
//
//  CE QUE LE MESUREUR A RENDU (04.09, ROUGE). Deux rouges :
//   ① l'écran de travail du Mitarbeiter restait sur « Lädt … » après la
//     connexion du compte `p-rolle-mitarbeiter` — l'acte d'origine (Yusuf
//     dépose son Tausch en turc) n'a donc jamais pu se jouer. Ce défaut-là
//     est celui de S26/S28 : il est réparé dans `App.jsx` (repli
//     `maOhneAkte`, « Kein Mitarbeiter-Datensatz » + Abmelden), et ce banc
//     ne le rejoue pas — on ne réécrit pas la réparation d'un voisin.
//   ② LE CŒUR DU SCÉNARIO — « le storno tombe pendant que la demande est en
//     prüfung » — n'a PAS été rejoué : aucun Wochenplan n'avait été semé
//     dans le temps du lot. Rien n'a donc été mesuré. C'est CE chaînon que
//     ce banc joue, de bout en bout, par les portes réelles.
//
//  CE QUE LES VOISINS PROUVENT DÉJÀ, ET QU'ON NE RÉÉCRIT PAS :
//   · `agenten-reparatur-r18-entfallen-und-idempotenz` : la chute d'un
//     Tausch **genehmigt** sur une Schicht annulée ;
//   · `agenten-fix-k1724-storno-kaskade` : l'écriture réelle du plan
//     déclenche la cascade ;
//   · `n244` : une Schicht annulée ne s'offre plus au dépôt.
//  ICI, ET SEULEMENT ICI : la demande est en **prüfung** (l'état exact du
//  scénario — le collègue a dit oui, l'Einsatzleitung examine), c'est la
//  CHEFIN qui annule AVEC SON PROPRE MOTIF (« Kundenabsage Fwd »), et l'on
//  suit ce motif jusqu'au texte des deux cloches ; puis les deux bords du
//  scénario : la répétition (« genehmigen » à 16 h 32, après la chute) et le
//  F5 sur le badge.
//
//  TOUT PAR LES PORTES RÉELLES : magasin en mémoire (MEM/DEMO), vrai plan
//  (`planungRepository`), vrai journal (`lib/verlauf.js`). Seules les cloches
//  sont enveloppées — pour les COMPTER, pas pour changer une règle.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const GESENDET = [];
const ZURUECK = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; },
    zurueckziehen: async (id) => { ZURUECK.push(id); } } };
});

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { sonstigeAntraegeRepository: repo, ENTFALLEN_SCHICHT_STORNIERT } =
  await import("../repository.js");
const { planungRepository } = await import("../../../data/repositories/planung.js");
const { antragOffen, offeneAnzahl } = await import("../logic.js");

// KW39 — la semaine du scénario ; le Do = le 24.09.2026.
const TAG = "21.09-27.09.26";
const DO = 3;
const YUSUF = "p-kette-s29-ma5", GRZEGORZ = "p-kette-s29-ma2";
const GRUND_CHEFIN = "Kundenabsage Fwd";
const refDo = { weekTag: TAG, block: 0, tag: DO, label: "Do" };

function woche(status = "") {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  b.titles[DO] = "P-KETTE-S29";
  b.days[DO].uhrzeit = "08:00-16:00";
  b.days[DO].kunde = "Fwd";
  b.days[DO].status = status;
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  b.pers[0].perDay[DO].gemeldet = "P-KETTE YUSUF";
  return { tag: TAG, monday: "2026-09-21", blocks: [b] };
}

beforeEach(async () => {
  setDemo(true); GESENDET.length = 0; ZURUECK.length = 0;
  for (const k of Object.keys(MEM)) delete MEM[k];
  await planungRepository.writeWeek(TAG, woche(""));
});

const cloches = (an) => GESENDET.filter((n) => n.an === an);
const spuren = async (aktion) =>
  (await verlaufListe("antraege")).filter((e) => e.aktion === aktion);

/** L'état exact du scénario au mardi 22.09 à 16 h 29 : le Tausch est déposé,
 *  le collègue a dit oui, l'Einsatzleitung l'a mis en examen. */
async function tauschInPruefung() {
  const a = await repo.antragStellen({ mitarbeiterId: YUSUF, name: "P-KETTE Yusuf",
    typ: "tausch", zielMitarbeiterId: GRZEGORZ, grund: "Tausch KW39", schichtRef: refDo });
  await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: GRZEGORZ, antwort: "ja" });
  return repo.antragBearbeiten({ id: a.id, status: "pruefung",
    bearbeitetVon: "P-A2-EL", darfEntscheiden: true });
}

describe("S29 — la demande en prüfung tombe avec la Schicht", () => {
  it("le badge compte 1 tant que l'examen dure", async () => {
    const a = await tauschInPruefung();
    expect(a.status).toBe("pruefung");
    expect(antragOffen(a.status)).toBe(true);
    const { antraege } = await repo.uebersicht();
    expect(offeneAnzahl(antraege, "einsatzleiter")).toBe(1);
  });

  it("le storno de la Chefin fait tomber la demande en entfallen — et le badge redescend à 0", async () => {
    const a = await tauschInPruefung();
    const gefallen = await repo.schichtStorniert({ tag: TAG, schichtRef: refDo,
      akteur: "P-A2-CHEFIN", grund: GRUND_CHEFIN });
    expect(gefallen.map((x) => x.id)).toEqual([a.id]);
    const { antraege } = await repo.uebersicht();
    const nach = antraege.find((x) => x.id === a.id);
    // Ni « genehmigt » qui dort, ni « abgelehnt » qui mentirait sur qui a
    // tranché : personne n'a décidé, la Schicht n'a plus lieu.
    expect(nach.status).toBe("entfallen");
    expect(nach.entfallenGrund).toBe(GRUND_CHEFIN);
    expect(nach.entfallenVon).toBe("P-A2-CHEFIN");
    expect(offeneAnzahl(antraege, "einsatzleiter")).toBe(0);
  });

  it("le motif de la Chefin voyage jusqu'aux deux cloches — demandeur et décideur", async () => {
    await tauschInPruefung();
    GESENDET.length = 0;
    await repo.schichtStorniert({ tag: TAG, schichtRef: refDo,
      akteur: "P-A2-CHEFIN", grund: GRUND_CHEFIN });
    const beimMann = cloches("ma:" + YUSUF).filter((n) => n.typ === "antrag_entfallen");
    const beiDispo = cloches("dispo:einsatzleiter").filter((n) => n.typ === "antrag_entfallen");
    expect(beimMann).toHaveLength(1);
    expect(beiDispo).toHaveLength(1);
    // n°221 : une chute muette est un refus muet déplacé d'un cran.
    expect(beimMann[0].text).toContain(GRUND_CHEFIN);
    expect(beiDispo[0].text).toContain(GRUND_CHEFIN);
  });

  it("sans motif saisi, la maison écrit le sien — jamais un entfallen muet", async () => {
    const a = await tauschInPruefung();
    await repo.schichtStorniert({ tag: TAG, schichtRef: refDo, akteur: "P-A2-CHEFIN" });
    const { antraege } = await repo.uebersicht();
    expect(antraege.find((x) => x.id === a.id).entfallenGrund)
      .toBe(ENTFALLEN_SCHICHT_STORNIERT);
  });

  it("la trace n°158 nomme l'avant, l'après et le motif", async () => {
    const a = await tauschInPruefung();
    await repo.schichtStorniert({ tag: TAG, schichtRef: refDo,
      akteur: "P-A2-CHEFIN", grund: GRUND_CHEFIN });
    const s = (await spuren("antrag_entfallen")).filter((e) => e.ref?.antragId === a.id);
    expect(s).toHaveLength(1);
    expect(s[0].vorher).toBe("pruefung");
    expect(s[0].nachher).toBe("entfallen");
    expect(s[0].grund).toBe(GRUND_CHEFIN);
    expect(s[0].akteur).toBe("P-A2-CHEFIN");
  });

  it("les cloches du cycle qui n'ont plus d'objet sont retirées (§11.1)", async () => {
    const a = await tauschInPruefung();
    ZURUECK.length = 0;
    await repo.schichtStorniert({ tag: TAG, schichtRef: refDo,
      akteur: "P-A2-CHEFIN", grund: GRUND_CHEFIN });
    // celle qui appelait l'Einsatzleitung à trancher, la première de toutes.
    expect(ZURUECK).toContain("tausch-entscheiden:" + a.id);
  });
});

describe("S29 — les deux bords du scénario", () => {
  it("bord (2) — « genehmigen » à 16 h 32, après la chute : refus motivé, l'état est terminal", async () => {
    const a = await tauschInPruefung();
    await repo.schichtStorniert({ tag: TAG, schichtRef: refDo,
      akteur: "P-A2-CHEFIN", grund: GRUND_CHEFIN });
    await expect(repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "P-A2-EL", darfEntscheiden: true }))
      .rejects.toThrow(/Entfallen/i);
    const { antraege } = await repo.uebersicht();
    expect(antraege.find((x) => x.id === a.id).status).toBe("entfallen");
    expect(offeneAnzahl(antraege, "einsatzleiter")).toBe(0);
  });

  it("bord (4) — F5 sur le badge : rejouer la cascade ne rouvre rien et ne resonne pas", async () => {
    await tauschInPruefung();
    await repo.schichtStorniert({ tag: TAG, schichtRef: refDo,
      akteur: "P-A2-CHEFIN", grund: GRUND_CHEFIN });
    GESENDET.length = 0;
    const wieder = await repo.schichtStorniert({ tag: TAG, schichtRef: refDo,
      akteur: "P-A2-CHEFIN", grund: GRUND_CHEFIN });
    expect(wieder).toEqual([]);
    expect(GESENDET.filter((n) => n.typ === "antrag_entfallen")).toHaveLength(0);
    const { antraege } = await repo.uebersicht();
    expect(offeneAnzahl(antraege, "einsatzleiter")).toBe(0);
  });

  it("le passage paresseux (`schichtenAbgleichen`) voit la même vérité que la cascade", async () => {
    // Le plan porte le storno ; la demande, elle, a été déposée avant.
    const a = await tauschInPruefung();
    await planungRepository.writeWeek(TAG, woche("Storniert"));
    const gefallen = await repo.schichtenAbgleichen({ akteur: "P-A2-EL" });
    expect(gefallen.map((x) => x.id)).toEqual([a.id]);
    const { antraege } = await repo.uebersicht();
    expect(antraege.find((x) => x.id === a.id).status).toBe("entfallen");
  });
});
