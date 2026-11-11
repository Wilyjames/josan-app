// (copie sans changement du banc .rouge de origin/a/parcours-025-1111 @2b093eaf31, vert après P025-F4) un Schicht-Tausch « beantragt », « zuständig: Einsatzleitung », n'est compté NI dans la pastille « Anträge » du menu NI dans la ligne « Anträge entscheiden » de la Lage de l'Einsatzleitung (seul l'ancien registre state:antraege est compté) ; sans autre demande, la Lage écrit « Keine Anträge offen » — à verdir par la correction dans src/legacy/App.jsx l.4334 (`openA`, + les demandes de state:sonstige_antraege que ce profil décide).
// ============================================================
//  PARCOURS 025 (11.11.2026) · Einsatzleitung · Anträge.
//
//  JOUÉ EN LOCAL (build de prod, monde de banc PGlite, 1366×768) : semé un
//  Tausch « beantragt » (comme le mode démo, seedeDemoSonstigeAntraege) ;
//  l'écran Anträge le montre « SCHICHT-TAUSCH (1 offen) · ➜ zuständig:
//  Einsatzleitung ». Au même instant : menu « Anträge 2 »,
//  Lage « Anträge entscheiden 2 » — les deux comptent la Krankmeldung ET un
//  Urlaub que ce profil ne décide pas, et PAS le Tausch qu'il est seul à
//  décider. Doctrine n°69 (antraege/logic.js l.85-102, Wilfrid : « c'est une
//  erreur ») : un compteur qui ignore ce qui attend un geste envoie tout le
//  monde se coucher.
//
//  CAUSE : App.jsx l.4334 — `openA` ne lit que `antraege` (state:antraege),
//  filtré par `siehtAltAntrag`, qui exclut `tausch` et `vorschuss` (« ils ont
//  leur propre section », l.4312) ; mais aucune pastille ne compte cette
//  section. `altZaehler.antr = openA` (l.4624) et `dispoErledigen({
//  antraegeOffen: openA })` (l.5683) en héritent.
//
//  LE BANC EXÉCUTE LA LIGNE RÉELLE DE LA COQUE (l'expression de `openA`,
//  lue dans App.jsx, jouée avec les vraies fonctions de la maison) puis la
//  ligne « Jetzt erledigen » de la Lage (`dispoErledigen`). Les identifiants
//  que la correction proposée utilise (useSonstigeAntraege, kannBearbeiten,
//  antragWartetAufEntscheidung, drole) sont fournis : le banc verdit avec la
//  correction exacte du rapport, sans être réécrit.
//  Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { siehtAltAntrag, kannBearbeiten, antragWartetAufEntscheidung, antragOffen } from "../../modules/antraege/logic.js";
import { abwesenheitUnentschieden } from "../../modules/abwesenheit/logic.js";
import { vorStichtag } from "../../modules/notifications/stichtag.js";
import { dispoErledigen } from "../../lib/smart/startTag.js";

const APP = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
const ZEILE = APP.find((l) => /^\s*(const sonstige\w*=[^;]*;\s*)?const openA=/.test(l) || /^\s*const openA=/.test(l));

/** Joue la ligne de la coque qui calcule `openA`, pour ce profil et ce monde. */
function openA(drole, antraege, sonstige) {
  expect(ZEILE, "la ligne `const openA=` de la coque existe").toBeTruthy();
  const code = ZEILE.replace(/\s\/\/.*$/, "");
  const namen = ["antraege", "drole", "seesAntrag", "abwesenheitUnentschieden", "vorStichtag",
    "useSonstigeAntraege", "kannBearbeiten", "antragWartetAufEntscheidung", "antragOffen"];
  const f = new Function(...namen, code + "\nreturn openA;");
  return f(antraege, drole, (a) => siehtAltAntrag(drole, a.typ), abwesenheitUnentschieden, vorStichtag,
    () => ({ antraege: sonstige, checkins: [], papierkorb: [], laedt: false }), kannBearbeiten,
    antragWartetAufEntscheidung, antragOffen);
}

const TAUSCH = { id: "sa-t-erfunden", mitarbeiterId: "ma-1", name: "Erik Beispiel (erfunden)", typ: "tausch",
  zielMitarbeiterId: "ma-2", kollegeAntwort: "ja", grund: "Familientermin", status: "beantragt",
  createdAt: "2026-11-10T08:00:00.000Z", updatedAt: "2026-11-10T08:00:00.000Z" };

describe("P025-F4 · le Tausch qui attend l'Einsatzleitung est compté", () => {
  it("le monde est celui du défaut : l'Einsatzleitung décide le Tausch, l'ancien registre ne le montre pas", () => {
    expect(kannBearbeiten("einsatzleiter", "tausch")).toBe(true);
    expect(siehtAltAntrag("einsatzleiter", "tausch")).toBe(false);
    expect(antragWartetAufEntscheidung(TAUSCH.status)).toBe(true);
    expect(TAUSCH.kollegeAntwort).toBe("ja");   // le collègue a dit oui : seul le geste de l'Einsatzleitung manque
  });

  it("un Tausch en attente, rien d'autre : la pastille « Anträge » vaut 1, pas 0", () => {
    expect(openA("einsatzleiter", [], [TAUSCH])).toBe(1);
  });

  it("la Lage ne dit pas « Keine Anträge offen » à celle qui doit décider le Tausch", () => {
    const z = dispoErledigen({ antraegeOffen: openA("einsatzleiter", [], [TAUSCH]), erlaubt: ["antr"] }).find((x) => x.id === "antr");
    expect(z.verb).toBe("Anträge entscheiden");
    expect(z.zahl).toBe(1);
  });

  it("le Tausch accordé mais pas encore inscrit au plan attend aussi l'Einsatzleitung (n°69) : il compte", () => {
    expect(openA("einsatzleiter", [], [{ ...TAUSCH, status: "genehmigt" }])).toBe(1);
  });

  it("garde : un Tausch inscrit au plan (umgesetzt) ne compte plus", () => {
    expect(openA("einsatzleiter", [], [{ ...TAUSCH, status: "umgesetzt" }])).toBe(0);
  });

  it("garde : un Vorschuss (que l'Einsatzleitung ne décide pas) n'entre pas dans SA pastille", () => {
    const V = { ...TAUSCH, id: "sa-v-erfunden", typ: "vorschuss", betrag: 300 };
    expect(openA("einsatzleiter", [], [V])).toBe(0);
  });
});
