// ============================================================
//  n°246 — LE CONDUCTEUR PAYÉ MANQUAIT AU RÉCAPITULATIF
//
//  Wortlaut (16.07, clause « Kraftstoff ») : « il doit aussi avoir acces a un
//  recapitulatif de TOUT les mitarbeiter qui ont la voirture pour aller au
//  schicht. il peut filtrer par jour par semaine et par moi..et chaque afrage
//  accepter doit avoir son tankbeleg. »
//
//  Mesuré à l'écran le 18.08 (TEST 57), profil Kraftstoff, KW 34 — DEUX
//  panneaux du MÊME écran se contredisaient sur le MÊME homme :
//
//    · Wochen-Tabelle : « Do · T14-MA-B · Hauptstr. 12, 67059 Ludwigshafen
//      +1 UMWEG(E) → Bahnhofstr. 5, 67346 Speyer · 53,9 ⛽ AUS ANFRAGE ·
//      4.3 L · 7,00 € »
//    · Récapitulatif juste en dessous : « 🚗 0 Einsätze mit Auto ·
//      ✓ 0 mit freigegebener Anfrage · 0,00 € »
//
//  L'homme a une Anfrage LIBÉRÉE à 7,00 €, nommant sa Schicht (Do 20.08.26,
//  P-TEST17-STORNO) et son véhicule (DA-AB 1100, Opel Astra). Il a bien la
//  voiture pour aller au Schicht — mais la case « mit Auto » du plan n'est pas
//  cochée, et le récapitulatif ne regardait QUE cette case.
//
//  CAUSE — FAMILLE (ii), UNE VALEUR QUE PERSONNE NE LIT. `mitAutoRecap`
//  construisait ses lignes depuis `fahrten` seul, filtré `f.auto` ; les
//  `anfragen` n'y servaient QUE de décoration (une jointure par schichtId sur
//  des lignes déjà produites par le plan). Le `schichtId` d'une Anfrage
//  genehmigt n'était donc jamais lu comme SOURCE de ligne.
//
//  La preuve que ce n'est pas une lecture personnelle du Wortlaut : le module
//  voisin `wocheDynamisch`, dans CE MÊME fichier, le fait déjà et le dit —
//  « une Anfrage genehmigt sur une Schicht sans ligne auto AJOUTE sa propre
//  ligne (le tableau suit la réalité) ». Une seule des deux fonctions suivait
//  la réalité.
//
//  CE QUE LE CORRECTIF NE FAIT PAS, volontairement :
//   · les BESONDERHEITEN (Anfrage sans `schichtId`) restent dehors — le
//     récapitulatif parle d'aller « au schicht », et le Wortlaut leur donne
//     leur propre volet (« BESONDERE FAHRTEN (OHNE SCHICHT) ») ;
//   · une Anfrage seulement `eingereicht` n'ouvre aucune ligne — c'est la
//     DÉCISION de libérer qui établit qu'il a la voiture, pas la demande ;
//   · le garde `zaehlt !== false` n'est pas touché — le changer serait une
//     autre question, non mesurée ce tick.
//
//  DEUX ÉTAGES :
//    UNIT  — `mitAutoRecap`, la règle propre du module par sa surface
//            exportée : qui ouvre une ligne, qui n'en ouvre pas, et les Σ.
//    KETTE — les VRAIS modules voisins, dans les deux sens :
//            AMONT  `planungRepository` (le plan réel) + `lib/woche`
//                   `weekEinsaetze` + le VRAI magasin `kraftstoffRepository`
//                   (`einreichen` puis `annehmen`, la décision qui libère
//                   l'argent) → le récapitulatif ;
//            AVAL   le récapitulatif ↔ `wocheDynamisch`, les DEUX panneaux
//                   que l'écran montre l'un sous l'autre : ils doivent nommer
//                   le même homme et le même euro.
//
//  Les valeurs attendues viennent du Wortlaut, du plan réel et de la décision
//  de libération — jamais de l'implémentation mesurée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { weekEinsaetze, setBestaetigungsTor, emptyBlock } from "../../../lib/woche.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { mitAutoRecap, wocheDynamisch, istGenehmigt } from "../logic.js";
import { kraftstoffRepository } from "../repository.js";
import { bestaetigungRepository, CONF_KEY, CONF2_KEY } from "../../bestaetigung/repository.js";
import { alleSchichtenVon } from "../../bestaetigung/logic.js";

const TAG = "17.08-23.08.26";
const MONDAY = "2026-08-17";
const DO = 3, FR = 4;
const MA = "T14-MA-B";
const AUTRE = "T4-MA-STORNO";
// L'adresse réellement portée par l'Anfrage jouée en production.
const START = "Hauptstr. 12, 67059 Ludwigshafen";
const ZIEL = "Bahnhofstr. 5, 67346 Speyer";

/** La semaine RÉELLE : deux hommes le Do, AUCUNE case « mit Auto » cochée.
 *  Le Fr porte un homme AVEC la case cochée — le témoin qui ne doit pas
 *  bouger, et qui prouve que l'ancien chemin marche toujours. */
function woche() {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  b.titles[DO] = "P-TEST17-STORNO";
  b.titles[FR] = "P-TEST17-STORNO";
  b.addr = ZIEL;
  b.days[DO].uhrzeit = "07:00-15:00";
  b.days[FR].uhrzeit = "07:00-15:00";
  b.pers = [0, 1].map(() => ({
    perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "", auto: "" })),
  }));
  b.pers[0].perDay[DO].gemeldet = MA;      // planifié, PAS « mit Auto »
  b.pers[1].perDay[DO].gemeldet = AUTRE;   // planifié, PAS « mit Auto », sans Anfrage
  b.pers[0].perDay[FR].gemeldet = MA;
  b.pers[0].perDay[FR].auto = "X";         // témoin : la case du plan, cochée
  return { tag: TAG, monday: MONDAY, blocks: [b] };
}

/** Ce que le composant passe à la logique — SANS pré-filtrer sur `auto`. */
const fahrtenAus = (E) => E.map((e) => ({
  schichtId: e.id, name: e.name, baustelle: e.baustelle, uhrzeit: e.uhrzeit,
  funktion: e.funktion, tag: e.tag, auto: !!e.auto, zaehlt: e.wirk.zaehlt,
  datumIso: e.tag === DO ? "2026-08-20" : "2026-08-21",
}));

// Une fahrt fabriquée à la main, pour l'étage UNIT.
const fahrt = (o = {}) => ({
  schichtId: "s1", name: MA, baustelle: "P-TEST17-STORNO", uhrzeit: "07:00-15:00",
  funktion: "SI", tag: DO, auto: false, zaehlt: true, datumIso: "2026-08-20", ...o,
});
const anfrage = (o = {}) => ({
  id: "a1", schichtId: "s1", name: MA, status: "angenommen",
  betragFreigegeben: 7, createdAt: "2026-08-18T04:00:00.000Z",
  startAdresse: START, zielAdresse: ZIEL, fahrzeugTyp: "auto", ...o,
});
const recap = (fahrten, anfragen) =>
  mitAutoRecap({ fahrten, anfragen, periode: "woche", ankerIso: "2026-08-20" });

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setBestaetigungsTor(null);
  MEM[CONF_KEY] = {};
  MEM[CONF2_KEY] = {};
  await planungRepository.writeWeek(TAG, woche());
});

// ------------------------------------------------------------
//  UNIT — la règle propre du module, par sa surface exportée
// ------------------------------------------------------------
describe("n°246 · UNIT — ce qui ouvre une ligne du récapitulatif", () => {
  it("① la case « mit Auto » du plan ouvre une ligne — inchangé", () => {
    const { zeilen, summe } = recap([fahrt({ auto: true })], []);
    expect(zeilen).toHaveLength(1);
    expect(summe.einsaetze).toBe(1);
    expect(zeilen[0].ausAnfrage).toBe(false);
  });

  it("② SANS la case, mais avec une Anfrage LIBÉRÉE : la ligne existe", () => {
    // Le cœur du défaut. L'homme a la voiture — l'argent de sa route est libéré.
    const { zeilen, summe } = recap([fahrt()], [anfrage()]);
    expect(zeilen).toHaveLength(1);
    expect(zeilen[0].name).toBe(MA);
    expect(summe.einsaetze).toBe(1);
    expect(summe.mitAnfrage).toBe(1);
    expect(summe.freigegeben).toBe(7);
  });

  it("③ cette ligne DIT d'où elle vient — elle ne se fait pas passer pour le plan", () => {
    const { zeilen } = recap([fahrt()], [anfrage()]);
    expect(zeilen[0].ausAnfrage).toBe(true);
  });

  it("④ SANS case et SANS Anfrage : aucune ligne — le panneau reste un panneau « mit Auto »", () => {
    expect(recap([fahrt()], []).zeilen).toHaveLength(0);
  });

  it("⑤ une Anfrage seulement DÉPOSÉE n'ouvre aucune ligne", () => {
    // C'est la DÉCISION de libérer qui établit qu'il a la voiture.
    const { zeilen, summe } = recap([fahrt()], [anfrage({ status: "eingereicht" })]);
    expect(zeilen).toHaveLength(0);
    expect(summe.freigegeben).toBe(0);
  });

  it("⑥ une Anfrage REFUSÉE n'ouvre aucune ligne", () => {
    expect(recap([fahrt()], [anfrage({ status: "abgelehnt" })]).zeilen).toHaveLength(0);
  });

  it("⑦ case cochée ET Anfrage libérée : UNE seule ligne, pas deux", () => {
    const { zeilen, summe } = recap([fahrt({ auto: true })], [anfrage()]);
    expect(zeilen).toHaveLength(1);
    expect(summe.einsaetze).toBe(1);
    // Elle vient du plan : la puce « aus Anfrage » mentirait.
    expect(zeilen[0].ausAnfrage).toBe(false);
    expect(summe.freigegeben).toBe(7);
  });

  it("⑧ le garde `zaehlt` tient aussi sur la ligne neuve", () => {
    expect(recap([fahrt({ zaehlt: false })], [anfrage()]).zeilen).toHaveLength(0);
  });

  it("⑨ hors de la période demandée, la ligne neuve ne s'invite pas", () => {
    const { zeilen } = mitAutoRecap({
      fahrten: [fahrt()], anfragen: [anfrage()],
      periode: "woche", ankerIso: "2026-09-15",
    });
    expect(zeilen).toHaveLength(0);
  });

  it("⑩ « chaque anfrage accepter doit avoir son tankbeleg » vaut aussi ici", () => {
    const sans = recap([fahrt()], [anfrage()]);
    expect(sans.zeilen[0].belegFehlt).toBe(true);
    expect(sans.summe.belegFehlt).toBe(1);
    const avec = recap([fahrt()], [anfrage({ beleg: { status: "da" } })]);
    expect(avec.zeilen[0].belegFehlt).toBe(false);
    expect(avec.summe.belegFehlt).toBe(0);
  });

  it("⑪ une Besonderheit (sans Schicht) n'entre PAS dans ce panneau", () => {
    const { zeilen } = recap([fahrt()], [anfrage({ id: "b1", schichtId: null })]);
    expect(zeilen).toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  KETTE — les VRAIS modules voisins, dans les deux sens
// ------------------------------------------------------------
describe("n°246 · KETTE — du plan réel et du vrai magasin jusqu'aux deux panneaux", () => {
  /** AMONT réel : le plan est écrit par `planungRepository`, relu par
   *  `weekEinsaetze` ; l'Anfrage passe par le VRAI magasin et la VRAIE
   *  décision de libération. Rien n'est simulé du métier. */
  async function sol({ betrag = 7 } = {}) {
    const week = await planungRepository.readWeek(TAG);
    // Bloc 17 (n°243/n°245) : pas de Tank-Anfrage sur une Schicht non
    // confirmée. On passe donc par la VRAIE porte de confirmation — c'est
    // aussi ce que la production a fait pour l'homme mesuré.
    const alle = alleSchichtenVon(week, MA);
    await bestaetigungRepository.wocheBestaetigen({
      tag: TAG, name: MA, faellige: alle, alleSchichten: alle,
    });
    await bestaetigungRepository.list(TAG);
    const E = weekEinsaetze(await planungRepository.readWeek(TAG));
    const moi = E.find((e) => e.name === MA && e.tag === DO);
    const a = await kraftstoffRepository.einreichen({
      maId: "t14-ma-b", name: MA, schichtId: moi.id,
      startAdresse: START, zielAdresse: ZIEL, fahrzeugTyp: "auto",
      kmBerechnet: 53.9, betragVorschlag: 8.62,
    });
    if (betrag != null)
      await kraftstoffRepository.annehmen({
        anfrageId: a.id, betragFreigegeben: betrag,
        notiz: "n246 Arbitrage", bearbeiter: "banc",
      });
    const { anfragen } = await kraftstoffRepository.leitstand();
    return { E, moi, anfragen };
  }

  it("① AMONT — le plan ne coche PAS « mit Auto » le Do : le fait mesuré est bien reproduit", async () => {
    const { E, moi } = await sol({ betrag: null });
    expect(moi.auto).toBe(false);
    // et le témoin du Fr, lui, la porte
    expect(E.find((e) => e.name === MA && e.tag === FR).auto).toBe(true);
  });

  it("② AMONT → RÉCAP — l'homme payé apparaît, avec son euro libéré", async () => {
    const { E, anfragen } = await sol();
    expect(anfragen.some((a) => istGenehmigt(a.status))).toBe(true);
    const { zeilen, summe } = mitAutoRecap({
      fahrten: fahrtenAus(E), anfragen, periode: "woche", ankerIso: "2026-08-20",
    });
    const lui = zeilen.find((z) => z.name === MA && z.tag === DO);
    expect(lui).toBeTruthy();
    expect(lui.ausAnfrage).toBe(true);
    expect(lui.anfrage.betragFreigegeben).toBe(7);
    expect(summe.mitAnfrage).toBe(1);
    expect(summe.freigegeben).toBe(7);
    // Le collègue du même jour, sans Anfrage et sans case, reste dehors.
    expect(zeilen.some((z) => z.name === AUTRE)).toBe(false);
  });

  it("③ AVAL — les DEUX panneaux de l'écran nomment le même homme et le même euro", async () => {
    const { E, anfragen } = await sol();
    // Le voisin, exactement comme App.jsx le nourrit (l. 4539/4543).
    const autos = E.filter((e) => e.auto && e.wirk.fuel);
    const tabelle = wocheDynamisch({ autos, anfragen, weekTag: TAG });
    const { zeilen } = mitAutoRecap({
      fahrten: fahrtenAus(E), anfragen, periode: "woche", ankerIso: "2026-08-20",
    });
    const zTab = tabelle.find((z) => z.anfrage && z.anfrage.name === MA);
    const zRec = zeilen.find((z) => z.name === MA && z.tag === DO);
    expect(zTab).toBeTruthy();
    expect(zRec).toBeTruthy();
    // Le même euro des deux côtés — c'est la contradiction mesurée qui tombe.
    expect(zRec.anfrage.betragFreigegeben).toBe(zTab.anfrage.betragFreigegeben);
    // Et les mêmes adresses : une seule autorité derrière les deux panneaux.
    expect(zTab.anfrage.startAdresse).toBe(START);
    expect(zRec.anfrage.zielAdresse).toBe(ZIEL);
  });

  it("④ AVAL — le montant LIBÉRÉ fait foi, pas le Vorschlag", async () => {
    // La décision du gestionnaire (7,00 €) écrase l'estimation (8,62 €).
    const { E, anfragen } = await sol({ betrag: 7 });
    const { summe } = mitAutoRecap({
      fahrten: fahrtenAus(E), anfragen, periode: "woche", ankerIso: "2026-08-20",
    });
    expect(summe.freigegeben).toBe(7);
    expect(summe.freigegeben).not.toBe(8.62);
  });

  it("⑤ AVAL — tant que rien n'est libéré, le récapitulatif reste muet", async () => {
    const { E, anfragen } = await sol({ betrag: null });
    const { zeilen, summe } = mitAutoRecap({
      fahrten: fahrtenAus(E), anfragen, periode: "woche", ankerIso: "2026-08-20",
    });
    // Le Do n'ouvre aucune ligne ; seul le témoin du Fr (case cochée) existe.
    expect(zeilen.some((z) => z.tag === DO)).toBe(false);
    expect(zeilen.some((z) => z.tag === FR && z.name === MA)).toBe(true);
    expect(summe.mitAnfrage).toBe(0);
    expect(summe.freigegeben).toBe(0);
  });

  it("⑥ AVAL — le témoin « case cochée » n'a pas été abîmé par le correctif", async () => {
    const { E, anfragen } = await sol();
    const { zeilen } = mitAutoRecap({
      fahrten: fahrtenAus(E), anfragen, periode: "woche", ankerIso: "2026-08-20",
    });
    const fr = zeilen.find((z) => z.tag === FR && z.name === MA);
    expect(fr).toBeTruthy();
    expect(fr.ausAnfrage).toBe(false);
    expect(fr.anfrage).toBe(null);
  });
});
