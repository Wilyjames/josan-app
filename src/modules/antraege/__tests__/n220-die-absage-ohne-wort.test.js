// ============================================================
//  n°220 — L'ABSAGE QUI MOURAIT EN SILENCE.
//
//  MESURÉ EN PRODUCTION le 17.08.2026 (TEST 40, Tausch `d4edc96a`,
//  T14-MA-B → T4-MA-STORNO) : la boîte du collègue disait
//  « Bemerkung (optional) », le bouton « Absage senden » restait ACTIF à
//  champ vide — clic : AUCUN toast, état inchangé (statut `kollege`,
//  antwort null). Le magasin refusait proprement (« Eine Absage braucht
//  einen Grund — sonst weiss niemand, was zu suchen ist »), mais l'écran
//  n'arrivait jamais jusqu'à lui : le cas vide se perdait dans un
//  `return` muet, et l'étiquette mentait.
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT : la règle du magasin
//  (grund obligatoire) existait, l'écran ne la portait pas. Le frère
//  correct est à trois écrans : le dialogue n°214 (« Grund der Ablehnung
//  … * », bouton verrouillé) et la leçon n°19 gravée dans Bestaetigen :
//  « un motif que l'on peut sauter n'est pas un motif ».
//  BALAYAGE (motif `frage({...eingabe` de refus sans `pflicht`) : une
//  seule occurrence vivante — celle-ci. Les `window.prompt` d'Unterkunft/
//  FgVorschlaege sont une dette SÉPARÉE, déjà nommée aux APP_TRAPS.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { sonstigeAntraegeRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// 06.09.2026 · decision 37 — la case est NOMMEE (weekTag, block, tag) : depuis
// que le depot l'exige, un `label` seul ne designe plus rien de deposable.
const ANFRAGE = { mitarbeiterId: "ma-b", name: "T14-MA-B", typ: "tausch",
  zielMitarbeiterId: "ma-storno", grund: "privater Termin",
  schichtRef: { weekTag: "17.08-23.08.26", block: 0, tag: 3,
    label: "20.08.26 · P-TEST17-STORNO" } };

// ---------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la règle du magasin, par sa surface exportée.
// ---------------------------------------------------------------
describe("n220 · UNIT — le magasin exige le Grund, et le dit", () => {

  it("une Absage sans Grund est refusée avec sa phrase", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen(ANFRAGE);
    await expect(sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: a.id, mitarbeiterId: "ma-storno", antwort: "nein" }))
      .rejects.toThrow(/Eine Absage braucht einen Grund/);
    const u = await sonstigeAntraegeRepository.uebersicht();
    expect(u.antraege.find((x) => x.id === a.id).status,
      "rien n a bouge — le refus muet ne detruit pas l attente").toBe("kollege");
  });

  it("une Absage AVEC Grund ferme l Antrag et garde le mot", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen(ANFRAGE);
    const r = await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: a.id, mitarbeiterId: "ma-storno", antwort: "nein",
      grund: "Ich bin an dem Tag selbst eingeplant" });
    expect(r.status).toBe("abgelehnt");
    expect(r.kollegeGrund).toBe("Ich bin an dem Tag selbst eingeplant");
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — KETTE : l'écran porte enfin la règle du magasin, et la
//  réponse traverse jusqu'au demandeur avec SON libellé propre.
// ---------------------------------------------------------------
// Seules les lignes-commentaires tombent : le strip des blocs /* */ mange
// la moitié d'un fichier JSX dès qu'une chaîne contient une étoile-slash.
const ohneKommentare = (p) => readFileSync(p, "utf8")
  .replace(/^\s*\/\/.*$/gm, "");

describe("n220 · KETTE — la boîte verrouille, le demandeur apprend", () => {

  it("la boîte du collègue passe pflicht — le bouton ne promet plus à vide", () => {
    const src = ohneKommentare("src/modules/antraege/components/MaSonstigeAntraege.jsx");
    const i = src.indexOf("Warum geht es nicht?");
    expect(i, "la boîte existe").toBeGreaterThan(0);
    const bloc = src.slice(i, src.indexOf("})", i) + 2);
    expect(bloc, "le motif est Pflicht — leçon n°19").toMatch(/pflicht:\s*true/);
    expect(bloc, "et l étiquette dit ce qu elle est").toMatch(/label:\s*"Grund"/);
  });

  it("l erreur du magasin, si elle passe, se DIT — jamais avalée", () => {
    const src = ohneKommentare("src/modules/antraege/components/MaSonstigeAntraege.jsx");
    const i = src.indexOf("tauschKollegeAntwort({ id: a.id");
    const bloc = src.slice(i, src.indexOf('"err")', i) + 6);
    expect(bloc).toMatch(/catch \(e\) \{ toast && toast\(tt\(e\.message\), "err"\)/);
  });

  it("l Absage traverse : le demandeur reçoit « Dein Kollege sagt ab » + Begründung", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen(ANFRAGE);
    await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: a.id, mitarbeiterId: "ma-storno", antwort: "nein", grund: "Zu weit weg" });
    const { notificationsRepository } = await import("../../notifications/repository.js");
    // Le magasin demo des notifications vit hors MEM et s accumule entre les
    // tests — on vise donc LA notification de CET antrag (id deduplique).
    const an = await notificationsRepository.list({ art: "ma", id: "ma-b" });
    const n = an.find((x) => x.id === "tausch-kollege:" + a.id);
    expect(n, "le demandeur est prevenu").toBeTruthy();
    expect(n.titel, "le libelle PROPRE de l absage").toBe("Dein Kollege sagt ab");
    expect(n.text).toContain("Zu weit weg");
    expect(n.prioritaet, "une absage est wichtig — la planification presse").toBe("wichtig");
  });
});
