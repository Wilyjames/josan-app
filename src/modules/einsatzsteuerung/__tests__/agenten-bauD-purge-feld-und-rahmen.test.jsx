// ============================================================
//  RONDE DES AUDITS · 04.09.2026 — CONSTRUCTION D (einsatzsteuerung).
//
//  A1-30 (`audit-bestaetigung-kacheln-2026-09-04.md`) :
//    `SaatPanel.jsx:159` — « Purgieren » lançait, sur un seul clic, une
//    cascade de destructions : `unterkunftRepository.loeschen`,
//    `baustelleSidecarsLoeschen` (photos, LN, factures, statuts,
//    Bestätigungen, Durchführung), `fuhrparkRepository.loeschen`,
//    `faelleRepository.entfernenWo`, `distanzenPurgieren`, les Scheine, les
//    Mitarbeiter et leurs Stundensätze. AUCUNE de ces portes n'a de corbeille
//    (§0.3 : `unterkunftRepository.loeschen` et `fp.loeschen` détruisent pour
//    de bon). Le panneau est atténué — `?saat=1`, bordure rouge, préfixe de
//    test — mais son propre en-tête dit qu'il écrit dans la base de
//    PRODUCTION. L'audit conclut : « À garder quand même :
//    `frage({gefahr:true, wort:"PURGIEREN"})` avec le compte d'objets
//    touchés. »
//
//  Audit des champs, territoire 6 :
//    `BaremEditor.jsx:86-88` — `className="inp num w-menge"` à la place de
//    `style={{width:70}}` : l'alignement à droite évite qu'un signe « − »
//    saute d'une ligne à l'autre, et la largeur nommée ne déborde plus sous
//    390 px.
//    `DistanzKorrektur.jsx:96` — le motif de correction de distance (Pflicht)
//    n'avait que son placeholder pour étiquette. Le dimensionnement, lui, est
//    juste : on n'y touche pas.
//
//  Audit des cadres, points 5 et 6 :
//    `AdressenErfassen.jsx:168` et `:185` — 190 px FIXES sur un nom de
//    chantier / de personne, dans un `<label>` flex SANS repli.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import BaremEditor from "../components/BaremEditor.jsx";
import AdressenErfassen from "../components/AdressenErfassen.jsx";
import DistanzKorrektur from "../components/DistanzKorrektur.jsx";
import { distanzSchluessel, LAGE } from "../logic.js";

const lies = (rel) => fs.readFileSync(
  path.resolve(process.cwd(), "src/modules/einsatzsteuerung/components", rel), "utf8");
const SAAT = lies("SaatPanel.jsx");
const DK = lies("DistanzKorrektur.jsx");

const tt = (s) => s;

describe("EINSATZSTEUERUNG · A1-30 — la purge demande, dit, et fait taper le mot", () => {
  it("la boîte est posée AVANT la première destruction de la cascade", () => {
    const i = SAAT.indexOf("async function purgieren()");
    expect(i, "purgieren introuvable").toBeGreaterThan(-1);
    const korpus = SAAT.slice(i, SAAT.indexOf("\n  }", i));
    const iFrage = korpus.indexOf("await frage({");
    const iAkt = korpus.indexOf("unterkunftRepository.loeschen(");
    expect(iFrage, "aucune frage() : c'était le relevé A1-30").toBeGreaterThan(-1);
    expect(iAkt).toBeGreaterThan(-1);
    expect(iFrage, "une boîte posée après la première suppression ne garde rien")
      .toBeLessThan(iAkt);
    // Même le drapeau d'occupation ne se lève qu'après la réponse : une purge
    // annulée ne doit pas laisser le panneau en « … ».
    expect(korpus.indexOf('setLaeuft("purge")')).toBeGreaterThan(iFrage);
    expect(korpus, "sans `eingabe`, frage() rend un BOOLÉEN")
      .toMatch(/if\s*\(!await frage\(\{[\s\S]*?\}\)\)\s*return;/);
  });

  it("rouge + MOT À TAPER : « PURGIEREN » — toucher un bouton n'est pas toujours volontaire", () => {
    const arg = SAAT.slice(SAAT.indexOf("await frage({"), SAAT.indexOf("})) return;"));
    expect(arg).toContain("gefahr: true");
    expect(arg).toMatch(/wort:\s*"PURGIEREN"/);
    expect(arg, "n°145 : sans okLabel la boîte annonce « OK, löschen »")
      .toMatch(/okLabel:\s*tt\("Saat purgieren"\)/);
  });

  it("elle DIT l'irréversible — et c'est vrai : aucune de ces portes n'a de corbeille", () => {
    const arg = SAAT.slice(SAAT.indexOf("await frage({"), SAAT.indexOf("})) return;"));
    expect(arg).toContain("Dieser Schritt ist unwiderruflich");
    expect(arg).toContain("es gibt keinen Papierkorb");
  });

  it("elle COMPTE ce qu'elle emporte — le registre, calculé avant l'acte", () => {
    const arg = SAAT.slice(SAAT.indexOf("await frage({"), SAAT.indexOf("})) return;"));
    expect(arg).toContain("reg.mitarbeiter.length");
    expect(arg).toContain("reg.distanzen");
    expect(arg).toContain("reg.baustelle");
    // Et le préfixe de test, pour qu'on voie sur QUOI la purge mord.
    expect(arg).toMatch(/\$\{P\}/);
  });

  it("la boîte de la maison, jamais une fenêtre système", () => {
    expect(SAAT).toMatch(/import \{ frage \} from "\.\.\/\.\.\/\.\.\/lib\/frage\.js"/);
    expect(SAAT).not.toMatch(/window\.confirm|(^|[^.\w])confirm\(/m);
  });
});

describe("EINSATZSTEUERUNG · BaremEditor — le poids du barème, rendu pour de vrai", () => {
  it("LE RENDU porte `inp num w-menge` et plus aucune largeur en px", () => {
    const html = renderToStaticMarkup(
      <BaremEditor tt={tt} wer="master" onSpeichern={() => {}} onAbbrechen={() => {}} />);
    expect(html).toContain('class="inp num w-menge"');
    expect(html, "la largeur en dur de 70 px est partie (elle débordait sous 390 px)")
      .not.toMatch(/width:70px/);
    // Le champ reste un champ décimal : les poids peuvent être négatifs.
    expect(html).toContain('inputMode="decimal"');
  });
});

describe("EINSATZSTEUERUNG · AdressenErfassen — le nom peut déborder de 190 px", () => {
  const props = {
    tt,
    mitarbeiter: [{ id: "m1", name: "Maximilian Schwarzenbergerhausen-Winterfeld" }],
    baustellen: [{ bi: 0, titel: "Bahnhofsvorplatz-Erneuerungsmaßnahme Kaiserslautern" }],
    onSpeichern: () => {}, onSchliessen: () => {},
  };

  it("LE RENDU : la largeur devient un PLAFOND, le mot peut se couper, la ligne se replier", () => {
    const html = renderToStaticMarkup(<AdressenErfassen {...props} />);
    expect(html, "plus de cadre fixe de 190 px").not.toMatch(/width:190px/);
    // Deux blocs — Baustellen sans adresse, Mitarbeiter sans Startadresse —
    // portent la même correction.
    const plafonds = html.match(/flex:0 1 190px/g) || [];
    expect(plafonds.length).toBe(2);
    const coupures = html.match(/overflow-wrap:anywhere/g) || [];
    expect(coupures.length).toBe(2);
    const replis = html.match(/flex-wrap:wrap/g) || [];
    expect(replis.length, "le <label> lui-même doit pouvoir passer à la ligne").toBe(2);
  });

  it("et les deux noms longs sont bien à l'écran, entiers", () => {
    const html = renderToStaticMarkup(<AdressenErfassen {...props} />);
    expect(html).toContain("Bahnhofsvorplatz-Erneuerungsmaßnahme Kaiserslautern");
    expect(html).toContain("Maximilian Schwarzenbergerhausen-Winterfeld");
  });
});

describe("EINSATZSTEUERUNG · DistanzKorrektur — le motif obligatoire a un nom", () => {
  it("l'écran se rend toujours, avec sa porte de correction", () => {
    const matrix = {
      [distanzSchluessel({ art: "ma_bau", von: "Hauptstr 1", nach: "T4 Bau" })]:
        { km: 61.4, quelle: "luftlinie", lage: LAGE.GESCHAETZT },
    };
    const html = renderToStaticMarkup(<DistanzKorrektur matrix={matrix} darfKorrigieren />);
    expect(html).toContain("dist-korr");
  });

  it("le champ « Grund (Pflicht) » porte son étiquette — le placeholder part à la frappe", () => {
    // Le champ n'apparaît qu'après « ✎ Korrigieren » : ce que le rendu initial
    // ne montre pas, la source le dit.
    expect(DK).toMatch(/className="inp dist-korr-g"[\s\S]{0,120}aria-label=\{tt\("Grund \(Pflicht\)"\)\}/);
    expect(DK, "et le dimensionnement n'a PAS bougé — flex:1;min-width:150 est juste")
      .toContain('className="inp dist-korr-g"');
  });
});
