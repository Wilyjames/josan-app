// Repris par rev-zeitbefund 1111 (sans .rouge, VERT après correction) — constat d'origine : une Ist-Zeit se pose et se LIBÈRE (« ok », donc payée) sur une Schicht qui n'a pas encore eu lieu — à verdir par la correction dans src/modules/zeitbefund/repository.js (`istSetzen`, l. 459-472)
// ============================================================
//  PARCOURS 092 (11.11.2026) · Administrator (master) · heures.
//
//  GESTE JOUÉ (build de prod local, monde de banc PGlite, Playwright,
//  1366×768, horloge du poste : mardi 10.11.2026, 23:58 Berlin) :
//  Kommunikation › Durchführung › 🕐 Zeiterfassung › BÜ Wiesloch, vendredi
//  13.11.2026, Bertil Bornemann (Plan 22:00–06:00) : Ist von 22:00, Ist bis
//  06:00 › « Speichern » → « Gespeichert. » › « Freigeben » →
//  « Ist-Zeit freigegeben — der Leistungsnachweis nimmt jetzt die Ist-Zeit. »
//  `state:ist` porte alors { von 22:00, bis 06:00, st: "ok", geprueft:
//  master } pour une Schicht TROIS JOURS dans le futur : le Vorschlag de la
//  ligne passe à « 7 h 30 aus den Ist-Zeiten », la paie (`vorschlagVon`,
//  zeitbefund/abrechnung.js) prend des heures que personne n'a travaillées.
//  Les champs Ist de la Präsenz-Kontrolle (Durchführungs-Board) écrivent par
//  la MÊME porte, sur les groupes futurs aussi (Fr 13.11, Sa 14.11, So 15.11).
//
//  LA MAISON A DÉJÀ LA RÈGLE pour le geste voisin : « Situation bestätigen »
//  refuse avant le début de la Schicht (durchfuehrung/bestaetigenPruefung.js,
//  NOCH_NICHT_BEGONNEN, AUD-D07-G2-007 : « il n'y a encore rien à
//  constater »). La porte de l'Ist ne l'applique pas.
//
//  CORRECTION PROPOSÉE (une ligne, la 472 de repository.js, garde ajoutée en
//  tête du même enregistrement pour ne pas décaler les citations) : avant
//  tout écrit, si le jour de la Schicht (`tag`, AAAA-MM-JJ) est APRÈS le jour
//  de Berlin courant, refuser :
//    throw new Error(tt("Die Schicht hat noch nicht stattgefunden — eine Ist-Zeit lässt sich erst ab dem Schichttag erfassen."));
//  (le jour même reste permis : une Nachtschicht du soir se saisit au matin
//  suivant ; la précision à l'heure du début peut suivre, comme
//  `gruppenBeginnMs`). L'écran n'a rien à changer : `mitLauf` affiche déjà
//  le motif de la porte.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { eKey } from "../../modules/zeitbefund/adapter.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";

const WOCHE = "09.11-15.11.26";
const ORT = { weekTag: WOCHE, bi: 1, d: 4, pi: 0 };   // vendredi 13.11.2026
const K = eKey(WOCHE, 1, 4, 0);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-10T22:58:00.000Z"));   // mardi 10.11.2026, 23:58 à Berlin
});
afterEach(() => { vi.useRealTimers(); });

const freigeben = (tag) => zeitbefundRepository.istSetzen({ sid: "sid-parcours-092", tag,
  person: { name: "Muster, Erika (erfunden)" }, ort: ORT, von: "22:00", bis: "06:00",
  abgleich: "ok", planNetto: 450, akteur: "Master (erfunden)", rolle: "master" });

describe("PARCOURS 092 · pas d'Ist-Zeit libérée pour une Schicht à venir", () => {
  it("vendredi 13.11, vu du mardi 10.11 : la porte refuse et rien n'est payé", async () => {
    await expect(freigeben("2026-11-13")).rejects.toThrow(/noch nicht/i);
    expect((await sGet("state:ist", {}))[K], "aucune heure future dans state:ist").toBeUndefined();
  });

  it("contre-épreuve : la Schicht du jour même (Nachtschicht du soir) se saisit", async () => {
    await freigeben("2026-11-10");
    expect((await sGet("state:ist", {}))[K]).toMatchObject({ von: "22:00", bis: "06:00", st: "ok" });
  });
});
