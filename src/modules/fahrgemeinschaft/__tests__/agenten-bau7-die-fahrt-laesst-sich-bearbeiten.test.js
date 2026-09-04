// ============================================================
//  04.09.2026 · CONSTRUCTEUR R7 — UNE PORTE GARDÉE QUE PERSONNE NE POUVAIT
//  OUVRIR : LE ✎ D'UNE FAHRT.
//
//  CE QUI A FAIT NAÎTRE CE FICHIER — deux relevés du 04.09.2026 qui disent
//  la même chose, verbatim :
//
//  · la garde G8 (« écriture sans appelant d'écran »), porte ROUGE :
//      « fahrgemeinschaft/fahrgemeinschaftRepository.aendern —
//        src/modules/fahrgemeinschaft/repository.js:110 »
//
//  · ronde-6-offen.md, [material+fuhrpark+unterkunft+fahrgemeinschaft] n°19 :
//      « le « ✎ Fahrt bearbeiten » de la Fahrt (pas de la FG) : `_roh.aendern`
//        (repository.js:91) porte deja la garde permis ecrite pour ce geste et
//        n a AUCUN appelant d ecran ; le champ Fahrer n existe qu a la
//        creation (FahrgemeinschaftBereich.jsx:311). »
//
//  CE QUE ÇA COÛTAIT : changer de conducteur en cours de semaine — le cas du
//  TEST 78 — exigeait de SUPPRIMER la Fahrt (donc ses passagers, donc son
//  fil au Verlauf) et de tout ressaisir. Et la garde du permis, écrite pour
//  ce geste exact, ne protégeait rien puisque le geste n'existait pas.
//
//  CE QUE MESURE CE BANC — la porte RÉELLE jouée sur le magasin en mémoire
//  (MEM/DEMO), les trois refus qu'elle oppose, la ligne de Verlauf, et
//  l'écran RENDU par react-dom/server (bouton présent pour le rôle qui
//  écrit, absent pour l'autre).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fahrgemeinschaftRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { heuteIso } from "../../../lib/dates.js";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import FahrgemeinschaftBereich from "../components/FahrgemeinschaftBereich.jsx";

const AKTEUR = "P-R7-FG";
const TAG = "2026-09-07";
const SCHEINE = {
  "ma-anna": { nummer: "B-1", klasse: "B", gueltigBis: "2030-01-01" },
  "ma-bruno": { nummer: "B-2", klasse: "B", gueltigBis: "2030-01-01" },
  // périmé AVANT le jour de la Fahrt — la seule date qui compte est celle
  // où la voiture roule (§ fahrbereitAm).
  "ma-carl": { nummer: "B-9", klasse: "B", gueltigBis: "2026-08-01" },
};
const FAHRZEUGE = [
  { id: "fz-1", kennzeichen: "SP-JO 100", typ: "auto", status: "aktiv" },
  { id: "fz-2", kennzeichen: "SP-JO 200", typ: "auto", status: "aktiv" },
];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Fahrgemeinschaft" });
});

async function eineFahrt() {
  return fahrgemeinschaftRepository.anlegen({
    datum: TAG, baustelle: "Speyer Bf", abfahrtZeit: "05:30", abfahrtOrt: "Lager",
    fahrerId: "ma-anna", fahrerName: "Anna", fahrzeugId: "fz-1", plaetze: 4,
    fahrzeuge: FAHRZEUGE, fuehrerscheine: SCHEINE }, AKTEUR);
}
const gelesen = async (id) => (await fahrgemeinschaftRepository.liste()).find((x) => x.id === id);

describe("R7 · ① la Fahrt se corrige — sans être détruite et ressaisie", () => {
  it("le conducteur change, les passagers restent, le Verlauf nomme les champs touchés", async () => {
    const f = await eineFahrt();
    await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-dora", name: "Dora" }, AKTEUR);
    const neu = await fahrgemeinschaftRepository.aendern(f.id,
      { fahrerId: "ma-bruno", fahrerName: "Bruno", fahrzeugId: "fz-2",
        fahrzeuge: FAHRZEUGE, fuehrerscheine: SCHEINE }, AKTEUR);
    expect(neu.fahrerName).toBe("Bruno");
    expect(neu.fahrzeugId).toBe("fz-2");
    expect((await gelesen(f.id)).mitfahrer, "les passagers ne tombent pas avec le conducteur")
      .toHaveLength(1);
    const e = (await verlaufListe("fahrgemeinschaft")).find((x) => x.aktion === "fahrt_geaendert");
    expect(e, "le geste porte son nom au Verlauf").toBeTruthy();
    expect(e.ref).toBe(f.id);
    expect(e.details.felder.join(","), "les champs touchés sont nommés").toMatch(/fahrerId/);
  });

  it("la table des permis et la flotte sont des PARAMÈTRES — elles ne s'écrivent pas sur la Fahrt", async () => {
    const f = await eineFahrt();
    const neu = await fahrgemeinschaftRepository.aendern(f.id,
      { abfahrtZeit: "06:00", fahrzeuge: FAHRZEUGE, fuehrerscheine: SCHEINE }, AKTEUR);
    expect(neu.fuehrerscheine, "aucun permis recopié sur la pièce").toBeUndefined();
    expect(neu.fahrzeuge, "aucune flotte recopiée sur la pièce").toBeUndefined();
    expect(neu.abfahrtZeit).toBe("06:00");
  });
});

describe("R7 · ② les gardes déjà écrites protègent enfin quelque chose", () => {
  it("un conducteur SANS permis valable au jour de la Fahrt est refusé", async () => {
    const f = await eineFahrt();
    await expect(fahrgemeinschaftRepository.aendern(f.id,
      { fahrerId: "ma-carl", fahrerName: "Carl", fahrzeuge: FAHRZEUGE, fuehrerscheine: SCHEINE },
      AKTEUR)).rejects.toThrow();
    expect((await gelesen(f.id)).fahrerName, "la Fahrt garde son conducteur").toBe("Anna");
  });

  it("un véhicule inconnu de la flotte est refusé", async () => {
    const f = await eineFahrt();
    await expect(fahrgemeinschaftRepository.aendern(f.id,
      { fahrzeugId: "fz-fantome", fahrzeuge: FAHRZEUGE, fuehrerscheine: SCHEINE },
      AKTEUR)).rejects.toThrow();
    expect((await gelesen(f.id)).fahrzeugId).toBe("fz-1");
  });

  it("déplacer la Fahrt sur un chantier DÉJÀ desservi exige le motif du 2e véhicule", async () => {
    await eineFahrt();
    const zweite = await fahrgemeinschaftRepository.anlegen({
      datum: TAG, baustelle: "Karlsruhe Gbf", abfahrtZeit: "05:00", abfahrtOrt: "Lager",
      fahrerId: "ma-bruno", fahrerName: "Bruno", fahrzeugId: "fz-2", plaetze: 4,
      fahrzeuge: FAHRZEUGE, fuehrerscheine: SCHEINE }, AKTEUR);
    await expect(fahrgemeinschaftRepository.aendern(zweite.id,
      { baustelle: "Speyer Bf", fahrzeuge: FAHRZEUGE, fuehrerscheine: SCHEINE },
      AKTEUR)).rejects.toThrow();
    const nach = await gelesen(zweite.id);
    expect(nach.baustelle, "rien n'a bougé").toBe("Karlsruhe Gbf");
  });
});

describe("R7 · ③ l'écran RENDU : le ✎ existe enfin, et le droit décide", () => {
  // L'écran lit ses six clés par `useQuery` : on les SÈME dans le cache que
  // les repositories invalident déjà (data/queryClient.js), et le rendu
  // serveur les relit sans réseau ni magasin.
  // L'écran ouvre sur le JOUR COURANT : la Fahrt rendue porte donc la date
  // d'aujourd'hui, comme celle qu'un planificateur voit en arrivant.
  const fahrt = { id: "f1", datum: heuteIso(), baustelle: "Speyer Bf", abfahrtZeit: "05:30",
    abfahrtOrt: "Lager", fahrerId: "ma-anna", fahrerName: "Anna", fahrzeugId: "fz-1",
    plaetze: 4, mitfahrer: [{ maId: "ma-dora", name: "Dora" }] };

  const rendern = (drole) => {
    queryClient.setQueryData(["fahrgemeinschaft"], [fahrt]);
    queryClient.setQueryData(["fahrgemeinschaft", "vorschlaege"], []);
    queryClient.setQueryData(["fahrgemeinschaft", "bestaetigt"], []);
    queryClient.setQueryData(["fahrgemeinschaft", "regeln"], {});
    queryClient.setQueryData(["fahrgemeinschaft", "probleme"], []);
    queryClient.setQueryData(["fahrgemeinschaft", "fuelanfragen"], []);
    queryClient.setQueryData(["unterkunft"], []);
    return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
      createElement(FahrgemeinschaftBereich, {
        mitarbeiter: [{ id: "ma-anna", name: "Anna" }, { id: "ma-bruno", name: "Bruno" }],
        baustellen: ["Speyer Bf"], weeks: [], baustellenAdr: {},
        toast: () => {}, akteur: AKTEUR, drole, startSeg: "fahrten" })));
  };

  it("einsatzleiter voit « Fahrt bearbeiten » ; teamleiter (menu ouvert, main liée) ne le voit pas", () => {
    const mit = rendern("einsatzleiter");
    const ohne = rendern("teamleiter");
    expect(mit, "la porte a enfin son bouton — G8 ④").toMatch(/Fahrt bearbeiten/);
    expect(ohne).not.toMatch(/Fahrt bearbeiten/);
    // LA LECTURE NE CHANGE PAS : la Fahrt, son conducteur et ses passagers
    // restent lisibles pour qui a le menu.
    expect(ohne).toMatch(/Anna/);
    expect(ohne).toMatch(/Dora/);
  });
});
