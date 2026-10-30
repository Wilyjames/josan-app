// ============================================================
//  n°466 — LA REPRISE D'ANNÉE ÉTAIT UNE PORTE SANS POIGNÉE, ET SA PANNE SE
//  TAISAIT EN MONTRANT LES CHIFFRES DE L'AN DERNIER.
//
//  Trouvé le 12.10.2026 en écrivant les gestes d'écran du lot K8 du LAUF 4
//  (le passage d'année du 04.01.2027), par lecture du code et non en jouant.
//
//  CE QUI SE PASSAIT. `verwaltungRepository.urlaubJahrUebernehmen` ne vivait
//  qu'au dedans d'un `useEffect` de l'écran Urlaub, qui dépend de
//  `[dossierMa, vw.urlaubKonto]`. Deux conséquences, et la seconde est la
//  grave :
//
//    1. AUCUN GESTE HUMAIN n'appelait cette porte d'écriture. Elle partait au
//       premier regard posé sur le dossier d'un salarié. Un essai du mauvais
//       acteur, un double clic, un Rückweg : rien de tout cela n'avait de
//       poignée à saisir, ni pour une personne ni pour une recette d'écran.
//    2. QUAND ELLE ÉCHOUAIT, l'écran se taisait. Le `.catch` posait
//       `uebernahmeFehler[maId]`, ce qui rendait `wartet` faux — et l'écran
//       remontrait alors `Genommen`, `Übertrag` et `Rest` de l'année
//       PRÉCÉDENTE comme s'ils étaient ceux de l'année en cours. Un solde de
//       congés faux, sans un mot, sur l'écran où la Verwaltung décide. Et la
//       marque `uebernahmeGemacht` étant déjà posée, l'effet ne réessayait
//       jamais : l'erreur tenait jusqu'au rechargement de la page.
//
//  LE CORRECTIF. L'appel sort de l'effet dans `uebernehmen(maId, { nochmal })` :
//  l'effet le fait au premier regard (le comportement voulu de la Q22 du
//  03.09.2026, « le passage d'année sans le formulaire », ne change pas), et
//  un bouton le refait quand il a échoué. La panne est nommée à l'écran, avec
//  l'année que portent les chiffres affichés.
//
//  CE BANC. Il lit le source de l'écran : les bancs de rendu de la maison ne
//  montent pas la Verwaltung entière (elle demande tout le magasin), et ce qui
//  est en cause est la FORME du code, pas une valeur calculée.
// ============================================================
import { describe, it, expect } from "vitest";
import { bisMarke, bisNaechsteMethode } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { join } from "node:path";

const RACINE = join(import.meta.dirname, "..", "..");
const SCHIRM = readFileSync(join(RACINE, "src/modules/verwaltung/components/VerwaltungBereich.jsx"), "utf8");
const PORTE = readFileSync(join(RACINE, "src/modules/verwaltung/repository.js"), "utf8");

describe("n°466 · la reprise d'année a une poignée, et sa panne se dit", () => {
  it("① la porte n'est plus appelée que depuis une fonction nommée, jamais au dedans de l'effet", () => {
    expect(SCHIRM).toMatch(/const uebernehmen = \(maId, \{ nochmal = false \} = \{\} \) ?=>|const uebernehmen = \(maId, \{ nochmal = false \} = \{\}\) =>/);
    const appels = [...SCHIRM.matchAll(/vw\.urlaubJahrUebernehmen\(/g)];
    expect(appels.length, "un seul appel d'écriture, dans uebernehmen").toBe(1);
    const corps = SCHIRM.slice(SCHIRM.indexOf("const uebernehmen ="), SCHIRM.indexOf("useEffect(() => {\n    uebernehmen("));
    expect(corps).toContain("vw.urlaubJahrUebernehmen(");
  });

  it("② l'effet ne fait plus que déléguer : le geste se rejoue sans recharger la page", () => {
    expect(SCHIRM).toContain("uebernehmen(dossierMa);");
    // `nochmal` retire la marque : sans cela, un second essai ne partirait pas.
    expect(SCHIRM).toMatch(/if \(nochmal\) uebernahmeGemacht\.current\.delete\(marke\);/);
    expect(SCHIRM).toMatch(/else if \(uebernahmeGemacht\.current\.has\(marke\)\) return;/);
  });

  it("③ la panne est nommée, avec l'année que portent les chiffres affichés, et elle offre son geste", () => {
    expect(SCHIRM).toContain('data-anker="verwaltung-urlaub-jahreswechsel-fehler"');
    expect(SCHIRM).toContain('data-anker="verwaltung-urlaub-jahreswechsel-wieder"');
    expect(SCHIRM).toContain("Jahreswechsel nicht übernommen");
    // La phrase dit l'année du compte, pas seulement « une erreur ».
    const i = SCHIRM.indexOf("Jahreswechsel nicht übernommen");
    expect(bisMarke(SCHIRM, i, "\n")).toContain("{k.jahr}");
    expect(SCHIRM).toContain("uebernehmen(m.id, { nochmal: true })");
  });

  it("④ la poignée du geste existe à l'écran : le dossier se choisit et le compte s'édite par leur ancre", () => {
    expect(SCHIRM).toContain('data-anker="verwaltung-urlaub-dossier-wahl"');
    expect(SCHIRM).toContain('data-anker="verwaltung-urlaubskonto-bearbeiten"');
  });

  it("⑤ la porte reste idempotente et elle trace (K1 : + `opts`, et un compte sans poche passe aussi)", () => {
    // 30.10.2026 · K1 (18-H4) : la porte prend `opts` (droit du contrat, faits) et bascule
    // aussi un compte SANS poche ; elle reste idempotente (rien à faire, rien d'écrit).
    const i = PORTE.indexOf("async urlaubJahrUebernehmen(maId, jahr, akteur, opts = {})");
    expect(i, "la porte existe toujours").toBeGreaterThan(0);
    const corps = bisNaechsteMethode(PORTE, i);
    // 30.10.2026 · K1 : la ligne est écrite par `jahreswechselSpur` (jahreswechsel.js), commune aux portes ;
    // DELTA ROT 6525456155 ① : le code reste écrit EN LITTÉRAL à la porte (relevé k1676 ⑨).
    expect(corps).toContain('await spure({ ...jahreswechselSpur(maId, wer, bisher, k, ueb), aktion: "urlaub_jahreswechsel" })');    // la trace
    expect(readFileSync(join(RACINE, "src/modules/verwaltung/jahreswechsel.js"), "utf8")).toContain('aktion: "urlaub_jahreswechsel"');
    expect(corps).toMatch(/if \(!ueb\.uebernommen && !ueb\.gewechselt\) return \{ uebernommen: 0/); // rien à reporter, rien d'écrit
  });
});
