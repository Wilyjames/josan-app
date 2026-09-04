// ============================================================
//  BANC DE SCÉNARIO — S86 « Die Warteschlange gehört dem Konto, nicht dem
//  Telefon » (05.09.2026)
//
//  LE TERRAIN. Le téléphone de chantier passe de main en main. Osman met
//  trois gestes en file hors ligne, se déconnecte ; Ibrahim se connecte sur
//  le MÊME appareil. Les trois entrées d'Osman sont GARÉES (`ausstand:fremd`),
//  invisibles et inenvoyables sous Ibrahim — c'est la règle de `storage.js`,
//  et elle tenait déjà.
//
//  CE QUE LE SCÉNARIO LIT, ET QUI MANQUAIT. Sa première ligne d'impact dit :
//  « Speicher/file → Diagnose → Warteschlange → 3 (Osman) garées, 1 (Ibrahim)
//  active ». Or la carte WARTESCHLANGE ne rendait que deux NOMBRES agrégés
//  (« Fremde Konten : 1 (3) ») : on savait qu'il y avait trois entrées garées,
//  jamais À QUI. Et pire — quand la file d'Ibrahim était vide, la carte
//  affichait « ✓ Warteschlange leer » alors que trois saisies d'Osman
//  dormaient sur l'appareil.
//
//  DEUX DÉFAUTS D'AFFICHAGE, DONC, ET AUCUNE PORTE NOUVELLE :
//  `ausstehendeFremdeKonten()` rend `[{konto, anzahl}]` depuis la ronde 6 — la
//  donnée était là, l'écran ne la montrait pas. Lecture seule : cette carte
//  n'envoie rien, et une entrée garée n'est jamais touchée par un autre compte.
//
//  AUCUN MOCK : le vrai composant, rendu par react-dom/server, nourri par les
//  formes exactes que rendent `ausstehendeSchreibungen` / `ausstehendeFremde-
//  Konten` / `verworfeneSchreibungen`.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Warteschlange } from "../components/SystemLupe.jsx";
import { warteschlangeUebersicht, STUFE } from "../logic.js";

const OSMAN = "p-ma-01-osman@josan-test.invalid";
const IBRAHIM = "p-ma-06-ibrahim@josan-test.invalid";

/** L'écran d'Ibrahim à 06:26 : sa file à lui est vide, les trois d'Osman sont
 *  garées. Les props sont passées explicitement — la carte ne va pas au
 *  localStorage quand on la nourrit. */
const rendern = ({ wartend = [], fremd = [], verworfen = [] } = {}) =>
  renderToStaticMarkup(createElement(Warteschlange, { wartend, fremd, verworfen }));

describe("S86 — le garage de la file se nomme, compte par compte", () => {
  it("06:26 — trois entrées garées au compte d'Osman : le COMPTE et le NOMBRE sont à l'écran", () => {
    const html = rendern({ fremd: [{ konto: OSMAN, anzahl: 3 }] });
    expect(html).toContain(OSMAN);
    expect(html).toMatch(/<b>3<\/b>/);
    // La phrase au pluriel de la maison (déjà traduite dans les 5 langues).
    expect(html).toContain("anderen Konto geparkt");
  });

  it("une seule entrée garée se dit au SINGULIER", () => {
    const html = rendern({ fremd: [{ konto: OSMAN, anzahl: 1 }] });
    expect(html).toContain("Eintrag ist auf einem anderen Konto");
    expect(html).not.toContain("Einträge sind auf einem anderen Konto");
  });

  it("deux comptes garés sur le même téléphone se distinguent, chacun avec son compte", () => {
    const html = rendern({ fremd: [{ konto: OSMAN, anzahl: 3 }, { konto: IBRAHIM, anzahl: 2 }] });
    expect(html).toContain(OSMAN);
    expect(html).toContain(IBRAHIM);
  });

  it("aucun garage : pas de bloc de comptes tiers — la carte ne montre pas une liste vide", () => {
    const html = rendern({ wartend: [{ key: "a", grund: "netz" }] });
    expect(html).not.toContain("anderen Konto geparkt");
  });
});

describe("S86 — « Warteschlange leer » ne se dit pas quand quelque chose est garé", () => {
  it("06:26 — file d'Ibrahim vide, 3 entrées d'Osman garées : la carte NE dit PAS « leer »", () => {
    const html = rendern({ fremd: [{ konto: OSMAN, anzahl: 3 }] });
    expect(html).not.toContain("Warteschlange leer");
  });

  it("06:31 — le réseau revient, l'entrée d'Ibrahim part, les trois restent : toujours pas « leer »", () => {
    const html = rendern({ wartend: [], fremd: [{ konto: OSMAN, anzahl: 3 }], verworfen: [] });
    expect(html).not.toContain("Warteschlange leer");
    expect(html).toContain(OSMAN);
  });

  it("07:40 — Osman revient, le garage est vidé dans SA file : « leer » redevient dicible", () => {
    expect(rendern({})).toContain("Warteschlange leer");
  });

  it("le Papierkorb seul suffisait déjà à retenir le mot « leer » — ce banc ne le désarme pas", () => {
    const html = rendern({ verworfen: [{ key: "z", grund: "faux", verworfenVon: "Osman" }] });
    expect(html).not.toContain("Warteschlange leer");
  });
});

describe("S86 — le calcul derrière la carte reste celui de la ronde ABC", () => {
  it("`warteschlangeUebersicht` compte les comptes ET les entrées garées", () => {
    const u = warteschlangeUebersicht({ fremd: [{ konto: OSMAN, anzahl: 3 }, { konto: IBRAHIM, anzahl: 1 }] });
    expect(u.fremdKonten).toBe(2);
    expect(u.fremdAnzahl).toBe(4);
  });

  it("un garage seul ne fait pas monter le niveau : rien de MOI n'attend", () => {
    // Doctrine de `logic.js` : seul ce qui attend QUELQU'UN mérite le rouge.
    expect(warteschlangeUebersicht({ fremd: [{ konto: OSMAN, anzahl: 3 }] }).stufe).toBe(STUFE.OK);
  });
});
