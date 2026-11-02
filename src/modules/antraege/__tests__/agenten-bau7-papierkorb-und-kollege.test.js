// ============================================================
//  04.09.2026 (ronde 7) — LA DEMANDE DÉTRUITE, ET LA PAROLE FIGÉE.
//
//  Entrée de ronde (ronde-6-offen.md, [kraftstoff+antraege] 6 et 7) :
//
//  ① `antragLoeschen` (rang 4 de l'audit) était un HARD DELETE — un `filter`
//     sec. Un Antrag de Vorschuss porte un MONTANT et le motif d'un homme ;
//     un Schichttausch porte l'accord écrit d'un collègue. Le Verlauf gardait
//     le fait ; la pièce, elle — montant, motif, document joint, réponse du
//     collègue — n'existait plus nulle part, et aucune main ne pouvait
//     défaire un clic. DOCTRINE DE LA MAISON : « une suppression = corbeille
//     (geloescht:true / deletedAt) + Papierkorb + wiederherstellen, jamais un
//     filter sec sur une pièce qui porte de l'argent ou une preuve. »
//
//  ② `tauschKollegeAntwortZuruecknehmen` (audit §2, « RÉVISABLE SANS ÉCRAN ») :
//     le refus du collègue ferme l'Antrag et la Dispo pouvait déjà le rouvrir
//     — mais `kollegeAntwort`/`kollegeGrund` restaient GRAVÉS sur la ligne.
//     Le collègue qui avait cliqué « nein » par erreur, ou qui s'était libéré
//     depuis, ne revenait jamais dessus : l'échange redémarrait avec sa
//     vieille absence à l'écran.
//
//  Portes réelles empruntées : le magasin `sonstigeAntraegeRepository` sur
//  MEM/DEMO, `notificationsRepository` pour les cloches, `verlaufListe` pour
//  la trace, et `SonstigeAntraegeBereich` RENDU par react-dom/server.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { sonstigeAntraegeRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import SonstigeAntraegeBereich from "../components/SonstigeAntraegeBereich.jsx";

const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BEN = { id: "ma-ben", name: "Ben Kollege" };
const MOTIF = "Falsch geklickt — die Schicht passt mir doch";

const txt = (n) => (n.titel || "") + " " + (n.text || "");
const beiMa = async (id) => notificationsRepository.list({ art: "ma", id });
const spur = async (aktion) => (await verlaufListe("antraege")).find((x) => x.aktion === aktion);
/** Les DEUX portes de lecture : le modèle courant (« deux collections, pas
 *  une de plus » — banc R18/A7) et la corbeille, qui a la sienne. */
const liste = async () => ({
  ...(await sonstigeAntraegeRepository.uebersicht()),
  papierkorb: await sonstigeAntraegeRepository.papierkorb() });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

const vorschuss = () => sonstigeAntraegeRepository.antragStellen({
  typ: "vorschuss", mitarbeiterId: ANNA.id, name: ANNA.name, betrag: 300,
  grund: "Kaution für die Wohnung" });

const tausch = () => sonstigeAntraegeRepository.antragStellen({
  typ: "tausch", mitarbeiterId: ANNA.id, name: ANNA.name,
  zielMitarbeiterId: BEN.id, grund: "Arzttermin",
  schichtRef: { weekTag: "2026-W36", block: 3, tag: 2 } });

// ------------------------------------------------------------
//  ① LA CORBEILLE
// ------------------------------------------------------------
describe("PORTE — un Antrag supprimé n'est plus détruit : il va au Papierkorb", () => {
  it("il sort des listes, il garde SON MONTANT, et il revient tel quel", async () => {
    const a = await vorschuss();
    await sonstigeAntraegeRepository.antragLoeschen(a.id, "Antrag hat sich erledigt");

    const nach = await liste();
    expect(nach.antraege.find((x) => x.id === a.id),
      "il ne traîne plus dans aucune liste vivante").toBeUndefined();
    expect(nach.papierkorb).toHaveLength(1);
    expect(nach.papierkorb[0].betrag, "l'argent demandé reste lisible : rien n'est détruit").toBe(300);
    expect(nach.papierkorb[0].grund).toBe("Kaution für die Wohnung");
    expect(nach.papierkorb[0].deletedAt, "la corbeille date la suppression").toBeTruthy();

    const zurueck = await sonstigeAntraegeRepository.antragWiederherstellen({
      id: a.id, grund: "versehentlich gelöscht", akteur: "Frau Josan", rolle: "master" });
    expect(zurueck.status, "elle revient DANS L'ÉTAT où le clic l'avait prise").toBe(a.status);
    expect(zurueck.betrag).toBe(300);
    const wieder = await liste();
    expect(wieder.antraege).toHaveLength(1);
    expect(wieder.papierkorb).toHaveLength(0);
  });

  it("SANS DROIT, SANS MOTIF, DEUX FOIS — les trois refus", async () => {
    const a = await vorschuss();
    await sonstigeAntraegeRepository.antragLoeschen(a.id, "Antrag hat sich erledigt");

    await expect(sonstigeAntraegeRepository.antragWiederherstellen({
      id: a.id, grund: "x", akteur: "X", rolle: "mitarbeiter" }))
      .rejects.toThrow(/zust[äa]ndige Stelle/);
    await expect(sonstigeAntraegeRepository.antragWiederherstellen({
      id: a.id, grund: "   ", akteur: "Frau Josan", rolle: "master" }))
      .rejects.toThrow(/Grund/);

    await sonstigeAntraegeRepository.antragWiederherstellen({
      id: a.id, grund: "ok", akteur: "Frau Josan", rolle: "master" });
    await expect(sonstigeAntraegeRepository.antragWiederherstellen({
      id: a.id, grund: "ok", akteur: "Frau Josan", rolle: "master" }),
    "ce qui n'est pas à la corbeille ne se sort pas de la corbeille")
      .rejects.toThrow(/Papierkorb/);
  });

  it("VERLAUF et CLOCHE — la demande revit, le demandeur l'apprend", async () => {
    const a = await vorschuss();
    await sonstigeAntraegeRepository.antragLoeschen(a.id, "Antrag hat sich erledigt");
    await sonstigeAntraegeRepository.antragWiederherstellen({
      id: a.id, grund: MOTIF, akteur: "Frau Josan", rolle: "master" });

    const e = await spur("antrag_wiederhergestellt");
    expect(e, "n°158 — l'ancien, le nouveau, l'auteur et le motif").toBeTruthy();
    expect(e.vorher).toBe("geloescht");
    expect(e.grund).toBe(MOTIF);
    expect((await beiMa(ANNA.id)).some((x) => /wiederhergestellt/i.test(txt(x)))).toBe(true);
  });

  it("la cascade du storno ne va PAS chercher une pièce à la corbeille", async () => {
    const t = await tausch();
    await sonstigeAntraegeRepository.antragLoeschen(t.id, "Antrag hat sich erledigt");
    const getroffen = await sonstigeAntraegeRepository.schichtStorniert({
      tag: "2026-W36", schichtKey: "3_2", akteur: "Dispo", grund: null });
    expect(getroffen, "une pièce supprimée n'est plus une demande ouverte à fermer")
      .toHaveLength(0);
    expect((await liste()).papierkorb[0].status,
      "…et elle reste intacte dans la corbeille").toBe(t.status);
  });
});

// ------------------------------------------------------------
//  ② LA PAROLE DU COLLÈGUE
// ------------------------------------------------------------
describe("PORTE — la réponse du collègue se reprend, avec un motif", () => {
  async function abgesagt() {
    const t = await tausch();
    await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: t.id, mitarbeiterId: BEN.id, antwort: "nein", grund: "Ich bin im Urlaub" });
    return t.id;
  }

  it("l'Antrag retourne EXACTEMENT où il attendait — chez le collègue", async () => {
    const id = await abgesagt();
    const vor = (await liste()).antraege.find((x) => x.id === id);
    expect(vor.status, "un refus ferme l'Antrag").toBe("abgelehnt");

    const neu = await sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen({
      id, grund: MOTIF, mitarbeiterId: BEN.id });
    expect(neu.status).toBe("kollege");
    expect(neu.kollegeAntwort, "la vieille absence ne reste plus à l'écran").toBeNull();
    expect(neu.kollegeGrund).toBeNull();
    expect(neu.kollegeRuecknahmen[0].antwort,
      "…mais elle n'est pas effacée : elle descend dans l'historique de la ligne").toBe("nein");
    expect(neu.kollegeRuecknahmen[0].kollegeGrund).toBe("Ich bin im Urlaub");
    expect(neu.kollegeRuecknahmen[0].grund).toBe(MOTIF);
  });

  it("QUI PEUT — le collègue nommé, ou la stelle qui décide ; personne d'autre", async () => {
    const id = await abgesagt();
    await expect(sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen({
      id, grund: MOTIF, mitarbeiterId: "ma-fremd" }),
    "un tiers ne reprend pas la parole d'un autre")
      .rejects.toThrow(/Kollege oder die zust/);
    await expect(sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen({
      id, grund: MOTIF, akteur: "Lohn", rolle: "lohn" }))
      .rejects.toThrow(/Kollege oder die zust/);
    // …l'Einsatzleitung décide du Tausch : elle est plus haut, elle peut.
    const r = await sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen({
      id, grund: MOTIF, akteur: "Dispo", rolle: "einsatzleiter" });
    expect(r.status).toBe("kollege");
  });

  it("LES REFUS — sans motif, sans réponse, et sur un fait déjà exécuté", async () => {
    const id = await abgesagt();
    await expect(sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen({
      id, grund: "  ", mitarbeiterId: BEN.id })).rejects.toThrow(/Grund/);

    await sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen({
      id, grund: MOTIF, mitarbeiterId: BEN.id });
    await expect(sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen({
      id, grund: MOTIF, mitarbeiterId: BEN.id }),
    "on ne reprend pas une réponse qui n'a pas été donnée")
      .rejects.toThrow(/noch nicht geantwortet/);

    // …et ce que l'Einsatzleitung a déjà tranché n'est plus de son ressort.
    await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id, mitarbeiterId: BEN.id, antwort: "ja" });
    await sonstigeAntraegeRepository.antragBearbeiten({
      id, status: "genehmigt", notiz: "ok", bearbeitetVon: "einsatzleiter" });
    await expect(sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen({
      id, grund: MOTIF, mitarbeiterId: BEN.id }))
      .rejects.toThrow(/Genehmigung/);
  });

  it("VERLAUF et CLOCHES — le demandeur ET le collègue l'apprennent", async () => {
    const id = await abgesagt();
    await sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen({
      id, grund: MOTIF, mitarbeiterId: BEN.id });

    const e = await spur("tausch_kollege_antwort_zurueckgenommen");
    expect(e).toBeTruthy();
    expect(e.vorher).toBe("abgelehnt");
    expect(e.nachher).toBe("kollege");
    expect(e.grund).toBe(MOTIF);
    expect(e.details.antwortAlt).toBe("nein");

    expect((await beiMa(ANNA.id)).some((x) => /zur[üu]ckgenommen/i.test(txt(x))),
      "il avait lu « dein Kollege sagt ab » : sans ce mot, l'échange repartirait sans lui").toBe(true);
    expect((await beiMa(BEN.id)).some((x) => /Zusage fehlt/i.test(txt(x))),
      "…et la question revient au collègue").toBe(true);
  });
});

// ------------------------------------------------------------
//  L'ÉCRAN — le Papierkorb et le bouton de reprise
// ------------------------------------------------------------
describe("SCHIRM — la corbeille se voit, et le bouton se cache", () => {
  function rendere({ papierkorb = [], ...daten }, drole) {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(["sonstige_antraege", "uebersicht"], daten);
    qc.setQueryData(["sonstige_antraege", "papierkorb"], papierkorb);
    return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
      createElement(SonstigeAntraegeBereich, { drole, toast: null, mitarbeiter: [ANNA, BEN] })));
  }

  const GELOESCHT = { id: "p1", typ: "vorschuss", status: "beantragt", mitarbeiterId: ANNA.id,
    name: ANNA.name, betrag: 300, grund: "Kaution für die Wohnung",
    geloescht: true, deletedAt: "2026-09-04T02:00:00.000Z", createdAt: "2026-09-01T08:00:00.000Z" };

  const ABGESAGT = { id: "t1", typ: "tausch", status: "abgelehnt", mitarbeiterId: ANNA.id,
    name: ANNA.name, zielMitarbeiterId: BEN.id, kollegeAntwort: "nein",
    kollegeGrund: "Ich bin im Urlaub", createdAt: "2026-09-01T08:00:00.000Z" };

  it("PAPIERKORB — la pièce supprimée se lit encore, avec son montant", () => {
    const html = rendere({ antraege: [], papierkorb: [GELOESCHT], checkins: [] }, "master");
    expect(html).toContain("PAPIERKORB");
    expect(html).toContain("Kaution für die Wohnung");
    expect(html).toContain("Wiederherstellen");
  });

  it("…et rien du tout quand la corbeille est vide", () => {
    expect(rendere({ antraege: [], papierkorb: [], checkins: [] }, "master"))
      .not.toContain("PAPIERKORB");
  });

  it("le bouton « Wiederherstellen » n'est pas offert à qui ne décide pas", () => {
    const html = rendere({ antraege: [], papierkorb: [GELOESCHT], checkins: [] }, "verwaltung");
    expect(html, "n°96 : voir n'est pas décider").not.toContain("Wiederherstellen");
  });

  it("KOLLEGE — « Antwort des Kollegen zurücknehmen » pour l'Einsatzleitung", () => {
    const html = rendere({ antraege: [ABGESAGT], papierkorb: [], checkins: [] }, "einsatzleiter");
    expect(html).toContain("Antwort des Kollegen zurücknehmen");
    expect(html, "…et ce qu'il avait répondu reste sous les yeux").toContain("Ich bin im Urlaub");
  });

  it("…absent pour la paie, qui ne décide pas d'un Schichttausch", () => {
    const html = rendere({ antraege: [ABGESAGT], papierkorb: [], checkins: [] }, "lohn");
    expect(html).not.toContain("Antwort des Kollegen zurücknehmen");
  });
});
