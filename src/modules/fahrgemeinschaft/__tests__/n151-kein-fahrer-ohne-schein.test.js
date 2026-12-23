// ============================================================
//  14.08 · DÉFAUT n°151 — UN CONDUCTEUR SANS PERMIS, ACCEPTÉ SANS UN MOT.
//
//  MESURÉ EN PRODUCTION, TEST 52. Fahrgemeinschaft créée à la main :
//  Ziel T10-BAU-CONFIRM, 07:00, Fahrzeug DA-AB 1100,
//  **Fahrer T4-MA-STORNO** → « Fahrt angelegt ✓ ».
//
//  Puis, dans le Fuhrpark, écran « Auto ↔ Mitarbeiter », la même personne :
//
//      T4-MA-STORNO   —   —   —   FÜHRERSCHEIN FEHLT   —   ✎
//
//  Le Fuhrpark le sait. L'Einsatzplanung l'a laissé conduire.
//
//  CAUSE, famille (iii) — LE DÉCLENCHEUR MANQUANT.
//  La règle existe, complète, et elle est testée sous le nom que le module
//  lui donne lui-même : « Règle 7 : sans Führerschein VALIDE, personne ne
//  conduit » (konzept-logik.test.js). `fuehrerscheinStatus` rend
//  `fahrbereit: false` pour un permis absent ou périmé. `fgAktualitaet`
//  (§14) la vérifie. `planVorschlaege` l'applique aux candidats conducteurs.
//  TROIS lectures — et aucune ne gardait la porte de la CRÉATION :
//
//      const anlegen = async () => {
//        await fahrgemeinschaftRepository.anlegen({ ...form, datum,
//          fahrerName: maName(form.fahrerId) || form.fahrerId, fahrzeuge }, akteur);
//        //                                    ^ pas de fuehrerscheine, pas de contrôle
//
//  C'est exactement la clause que le Wortlaut du TEST 52 vise en dernier —
//  « Vérifie la synchronisation entre Einsatzplanung et Fuhrpark ». Le
//  Fuhrpark détient le permis ; l'Einsatzplanung désigne le conducteur ; le
//  point où les deux devaient se parler était muet.
//
//  OÙ LE CORRECTIF VIT, ET POURQUOI LÀ. Pas dans l'écran : le repository
//  porte déjà les autres règles du même geste (`fahrtFehler`,
//  `fahrzeugPruefen`, le Grund obligatoire d'un second véhicule). En le
//  mettant là, TOUT chemin passe — la création manuelle comme la reprise
//  d'un Vorschlag — et la règle n'est écrite qu'une fois (leçon du n°149 :
//  deux calculs pour un même objet finissent par ne plus dire pareil).
//
//  CE CORRECTIF A ÉTÉ FAUX AVANT D'ÊTRE JUSTE, et le dire vaut mieux que
//  le taire. Première version : tout Fahrer non `fahrbereit` était refusé —
//  c'est-à-dire l'absent COMME le périmé. Mesuré aussitôt en production : la
//  liste des Fahrer est indexée par slug (`pezun-kufof`) tandis que la
//  table des permis ne portait qu'UNE entrée, sous un autre id. Donc
//  `fuehrerscheine[fahrerId]` valait `undefined` pour tout le monde, et le
//  geste devenait impossible. Une règle juste qui interdit tout n'est plus
//  une règle : c'est une panne — et je l'aurais déployée.
//
//  LA DISTINCTION QUI MANQUAIT, et que le Fuhrpark portait déjà :
//    `abgelaufen` — on SAIT que le permis n'est plus valable. Fait établi,
//                   aucun cas légitime : on REFUSE.
//    `fehlt`      — on ne sait RIEN. C'est une lacune de dossier, pas un
//                   conducteur sans permis. On le DIT, au moment du geste,
//                   avec l'endroit où saisir la donnée — et on laisse
//                   décider. C'est la doctrine du n°149 : nommer ≠ condamner.
//  Le permis qui EXPIRE bientôt reste `fahrbereit: true` : jamais bloqué.
//
//  Le défaut d'origine n'était donc PAS « on laisse conduire » — c'était
//  « on ne dit rien ». C'est le silence qui est corrigé.
//
//  SOURCE DU SOLL : Wortlaut TEST 52 (« Vérifie la synchronisation entre
//  Einsatzplanung et Fuhrpark ») et la règle 7 que le module s'était déjà
//  donnée et qu'il n'appliquait pas à ce geste.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fuehrerscheinPruefen, fahrbereitAm } from "../logic.js";

const SRC = path.resolve(process.cwd(), "src");
const REPO = fs.readFileSync(path.join(SRC, "modules/fahrgemeinschaft/repository.js"), "utf8");
const VUE = fs.readFileSync(path.join(SRC, "modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx"), "utf8");

const JOUR = "2026-08-16";
/** Le cas mesuré : aucun numéro de permis → « Führerschein fehlt ». */
const SANS = { "ma-storno": {} };
const PERIME = { "ma-x": { nummer: "B-100", gueltigBis: "2026-01-01" } };
const BIENTOT = { "ma-y": { nummer: "B-200", gueltigBis: "2026-09-15" } };
const VALIDE = { "ma-z": { nummer: "B-300", gueltigBis: "2030-01-01" } };

describe("n°151 · « abgelaufen » et « fehlt » ne se valent pas", () => {
  it("① permis PÉRIMÉ : refusé — on SAIT qu'il n'est plus valable", () => {
    expect(() => fuehrerscheinPruefen("ma-x", PERIME, JOUR))
      .toThrow(/Kein Fahrer mit abgelaufenem Führerschein — Führerschein abgelaufen/);
  });

  it("② permis ABSENT : REFUSÉ comme le périmé — n°347, Wortlaut 170", () => {
    // L'HISTOIRE DE CE CAS, EN TROIS TEMPS. ① Première version : tout
    // refusé — et la table mal indexée rendait le geste impossible pour
    // tous (une règle juste qui interdit tout est une panne). ② La
    // doctrine d'attente : « fehlt : on le dit, on ne condamne pas »,
    // gardée ici jusqu'à la décision. ③ Proprietaire a tranché le 26.08
    // (« Q16)a », Wortlaut 170) : l'absent refuse comme le périmé — et le
    // piège des identifiants est mort (le choix du Fahrer porte m.id, la
    // table est indexée par maId). Ce cas garde la LOI, et le motif
    // nomme la lacune ET l'endroit où compléter.
    expect(() => fuehrerscheinPruefen("ma-storno", SANS, JOUR))
      .toThrow(/ohne Führerschein im Dossier.*Geschäftsführung.*Fuhrpark unter „Führerscheine“ eintragen/s);
  });

  it("③ permis qui EXPIRE bientôt : autorisé — la nuance est gardée", () => {
    // 30 jours avant l'échéance, `fahrbereit` reste true. Refuser ici
    // bloquerait un conducteur parfaitement légal.
    expect(fahrbereitAm(BIENTOT["ma-y"], JOUR).fahrbereit).toBe(true);
    expect(() => fuehrerscheinPruefen("ma-y", BIENTOT, JOUR)).not.toThrow();
  });

  it("④ permis valide : rien ne change", () => {
    expect(() => fuehrerscheinPruefen("ma-z", VALIDE, JOUR)).not.toThrow();
  });

  it("⑤ sans `fuehrerscheine` fourni, on n'invente pas un doute", () => {
    // Compat : les appelants qui ne passent pas la donnée gardent
    // exactement leur comportement d'hier.
    expect(() => fuehrerscheinPruefen("ma-storno", null, JOUR)).not.toThrow();
    expect(fuehrerscheinPruefen("ma-storno", null, JOUR)).toBe(null);
    expect(() => fuehrerscheinPruefen("", SANS, JOUR)).not.toThrow();
  });

  it("⑥bis l'écran DIT la lacune que le repository ne peut pas refuser", () => {
    // Le silence était le défaut : un Fahrer sans permis au dossier était
    // accepté sans un mot. Refuser est impossible (voir ②) ; se taire est
    // ce qu'on corrige.
    expect(VUE).toMatch(/Achtung: für diesen Fahrer ist kein Führerschein hinterlegt/);
    expect(VUE).toMatch(/im Fuhrpark unter Führerscheine nachtragen/);
    expect(VUE, "un avertissement, pas une erreur").toMatch(/hinterlegt[\s\S]{0,160}"warn"/);
  });

  it("⑥ la règle est datée — un permis périmé APRÈS le trajet passe", () => {
    // `gueltigBis 2026-09-15` : valable le 16.08, périmé le 01.10.
    expect(() => fuehrerscheinPruefen("ma-y", BIENTOT, "2026-08-16")).not.toThrow();
    expect(() => fuehrerscheinPruefen("ma-y", BIENTOT, "2026-10-01")).toThrow(/abgelaufen/);
  });
});

describe("n°151 · la porte est au repository, pas à l'écran", () => {
  it("⑦ `anlegen` du repository appelle la garde", () => {
    expect(REPO).toMatch(/fuehrerscheinPruefen\(daten\.fahrerId, daten\.fuehrerscheine, daten\.datum\);/);
  });

  it("⑧ elle est posée AVANT l'écriture", () => {
    const i = REPO.indexOf("fuehrerscheinPruefen(daten.fahrerId");
    const j = REPO.indexOf("await sSet(FAHRG_KEY");
    expect(i, "la garde existe").toBeGreaterThan(0);
    expect(i, "et elle précède l'écriture").toBeLessThan(j);
  });

  it("⑨ LES DEUX chemins de création nourrissent la garde", () => {
    // Une garde qu'un seul appelant alimente laisse l'autre porte ouverte.
    // On découpe chaque appel à `anlegen` par équilibrage d'accolades —
    // compter les occurrences dans tout le fichier attraperait aussi
    // `planVorschlaege`, qui reçoit les permis depuis toujours. Un compteur
    // trop large est un instrument qui ment (leçon des ticks précédents).
    const appels = [];
    const re = /fahrgemeinschaftRepository\.anlegen\(\{/g;
    let m;
    while ((m = re.exec(VUE))) {
      const debut = m.index + m[0].length - 1;
      let p = 0, fin = -1;
      for (let i = debut; i < VUE.length; i++) {
        if (VUE[i] === "{") p++;
        else if (VUE[i] === "}") { p--; if (p === 0) { fin = i + 1; break; } }
      }
      if (fin > 0) appels.push(VUE.slice(debut, fin));
    }
    expect(appels.length, "création manuelle + reprise d'un Vorschlag").toBe(2);
    for (const [i, a] of appels.entries())
      expect(a, `appel ${i + 1} sans les permis`).toMatch(/fuehrerscheine:/);
  });

  it("⑩ l'écran ne réécrit PAS la règle de son côté", () => {
    // Leçon du n°149 : deux calculs pour un même objet finissent toujours
    // par ne plus dire pareil.
    expect(VUE).not.toMatch(/fahrbereitAm\([\s\S]{0,80}form\.fahrerId/);
  });
});
