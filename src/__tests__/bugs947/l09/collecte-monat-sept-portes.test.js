// ============================================================
//  BUGS-947 · L09 — LES SEPT PORTES QUI ONT GAGNÉ LE VERROU DU MOIS.
//
//  POURQUOI CE BANC EXISTE. La fenêtre de bureau collecte, pour chaque garde
//  de mois clos devenue verte pendant la campagne, un bloc `monat` dans la
//  fiche de faits du Drehbuch (`scripts/v10/lauf4/kontrollen.mjs`, hors de
//  tout périmètre : les lots FOURNISSENT, elle POSE) : quelle entrée essayer,
//  et quel motif EXACT la porte rend — « le banc ⑦ lit chaque motif à sa
//  ligne de source », donc une paraphrase le fait rougir.
//
//  Ce lot en porte sept. Une fiche que personne n'a exercée ne vaut rien :
//  ce banc EXERCE les sept, avec l'entrée exacte livrée à la coordination, et
//  compare le message rendu au texte cité, caractère pour caractère.
//
//  LE MONDE DU DREHBUCH : fenêtre 2026-11-26 → 2026-12-16 (`scripts/v10/
//  lauf4/d0.mjs:53`), novembre clos le 03.12. L'essai se date donc au
//  vendredi 27.11.2026 — clé `23.11-29.11.26|0|4` (lundi 23.11, jour 4).
//
//  ⚠ La clôture est posée dans le magasin et NON par `abschlussRepository.
//  schliessen` : à la date de ce banc, 2026-11 est un mois FUTUR, et cette
//  porte-là refuse à juste titre un mois futur. Dans le Drehbuch, qui tient sa
//  propre horloge, novembre est passé — la différence est dans l'horloge, pas
//  dans la règle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { ABSCHLUSS_KEY } from "../../../modules/abschluss/repository.js";
import { lnManagementRepository } from "../../../modules/ln/managementRepository.js";
import { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY }
  from "../../../modules/ln/rechnungRepository.js";

const WOCHE = "23.11-29.11.26";          // lundi 23.11.2026 → dimanche 29.11.2026
const KEY = `${WOCHE}|0|4`;              // vendredi 27.11.2026
const MONAT = "2026-11";

// Le motif des cinq portes du LN-Management, cité depuis
// `managementRepository.js:206` (`ttFor("de", …)` rend la clé telle quelle).
const MOTIF_LN = `Der Monat ${MONAT} ist geschlossen. Monat wieder öffnen`;
// Celui des deux portes de facture (« Monat … ist geschlossen — die
// Rechnungs-Zuordnung lässt sich nicht mehr ändern. Erst den Monatsabschluss
// öffnen. ») n'existe plus depuis le 28.10.2026 : voir plus bas.

const AKTEUR = "Probe LN-Manager";

// `rejects.toThrow(chaine)` ne cherche qu'une SOUS-CHAINE : un motif tronqué
// ou rallongé y passerait. La collecte exige le texte exact, donc on compare
// le message rendu caractère pour caractère.
const motifVon = async (fn) => {
  try { await fn(); } catch (e) { return String((e && e.message) || e); }
  return "<aucun refus>";
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
  MEM[ABSCHLUSS_KEY] = { [MONAT]: { monat: MONAT, status: "geschlossen",
    geschlossen_am: "2026-12-03T08:00:00.000Z" } };
});

describe("collecte `monat` · les cinq portes du LN-Management", () => {
  it("alsErhalten", async () => {
    expect(await motifVon(() => lnManagementRepository.alsErhalten({
      key: KEY, rec: { st: "eingereicht", fileId: "f-27-11", wer: "Sakra" },
      akteur: AKTEUR, baustelle: "B-Nord", wer: "Sakra",
    }))).toBe(MOTIF_LN);
  });

  it("boxAkzeptieren", async () => {
    expect(await motifVon(() => lnManagementRepository.boxAkzeptieren({
      tag: WOCHE, bi: 0, von: "2026-11-23", bis: "2026-11-27", vonD: 0, bisD: 4,
      tage: [0, 1, 2, 3, 4], baustelle: "B-Nord", akteur: AKTEUR, lnId: "ln-1",
    }))).toBe(MOTIF_LN);
  });

  it("boxManuellZuordnen", async () => {
    expect(await motifVon(() => lnManagementRepository.boxManuellZuordnen({
      tag: WOCHE, bi: 0, von: "2026-11-23", bis: "2026-11-27", vonD: 0, bisD: 4,
      tage: [0, 1, 2, 3, 4], baustelle: "B-Nord", baustelleId: "bst-1",
      akteur: AKTEUR, lnId: "ln-1",
    }))).toBe(MOTIF_LN);
  });

  it("lnHochladen", async () => {
    expect(await motifVon(() => lnManagementRepository.lnHochladen({
      key: KEY, fileId: "f-27-11", fname: "LN-27-11.pdf", akteur: AKTEUR,
      baustelle: "B-Nord", von: "2026-11-23", bis: "2026-11-27", tage: [0, 1, 2, 3, 4],
    }))).toBe(MOTIF_LN);
  });

  it("zeitraumAlleZuordnen", async () => {
    expect(await motifVon(() => lnManagementRepository.zeitraumAlleZuordnen({
      tag: WOCHE, von: "2026-11-23", bis: "2026-11-27", boxRecs: [],
      baustellen: ["B-Nord"], anzahlTage: 5, akteur: AKTEUR, anr: null,
    }))).toBe(MOTIF_LN);
  });
});

// 28.10.2026 · EXT-05b — CES DEUX CLAUSES SONT ADAPTÉES, datées. Inhaber-
// Entscheid du 28.10.2026 (Koordinator PR #6) : « Eine Rechnung darf auch
// einem abgeschlossenen Lohnmonat zugeordnet werden, denn die Rechnung ändert
// keinen Lohn. Der Vorgang wird im Verlauf vermerkt. `ablehnen` und
// `aufheben` folgen derselben Regel. » Les portes de facture n'ont donc PLUS
// de motif de mois à livrer : elles écrivent, et la Zuordnung note le mois
// (`details.vermerk`, `details.nachAbschluss`). Le bloc `monat` des cinq
// portes de facture dans la fiche de la coordination
// (`scripts/v10/lauf4/kontrollen.mjs`, hors périmètre) est à retirer à la
// prochaine pose — signalé dans le RENDU d'EXT-05b. Avant : le motif cité plus haut, au caractère près.
describe("collecte `monat` · les deux portes de facture (plus de refus depuis le 28.10.2026)", () => {
  // Les deux portes rendent la main sans rien dire quand l'entrée n'existe
  // pas (« rien à détacher deux fois ») : l'essai doit donc en poser une.
  const seed = () => sSet(RECHNUNG_ZUORDNUNG_KEY, {
    [KEY]: { nr: "R-4711", betrag: "1200.00", bestaetigt: true,
      von: AKTEUR, ts: "2026-11-27T09:00:00.000Z" } });

  const vermerkVon = async (aktion) => ((await verlaufListe("ln")) || [])
    .find((e) => e && e.aktion === aktion && e.ref === KEY);

  it("aufheben", async () => {
    await seed();
    expect(await motifVon(() => rechnungRepository.aufheben({
      key: KEY, akteur: AKTEUR, baustelle: "B-Nord",
      grund: "LAUF 4, essai : attribution detachee apres la cloture",
    }))).toBe("<aucun refus>");
    expect((await vermerkVon("rechnung_zuordnung_aufgehoben")).details)
      .toMatchObject({ nachAbschluss: [MONAT], vermerk: "nach Abschluss aufgehoben" });
  });

  it("vorschlagWiederherstellen", async () => {
    await seed();
    expect(await motifVon(() => rechnungRepository.vorschlagWiederherstellen({
      key: KEY, akteur: AKTEUR, baustelle: "B-Nord",
    }))).toBe("<aucun refus>");
    expect((await vermerkVon("rechnung_vorschlag_wiederhergestellt")).details)
      .toMatchObject({ nachAbschluss: [MONAT], vermerk: "nach Abschluss wiederhergestellt" });
  });
});
