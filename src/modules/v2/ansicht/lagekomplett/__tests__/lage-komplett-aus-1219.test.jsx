// K-LAGE (compte 3, 19.12) · K-EMPREINTES-2 — concept:v2_lage_komplett_1219 AUS = la Lage complète À L'OCTET de l'AVANT.
// L'« avant » est CALCULÉ au moment du banc : l'arbre TESTÉ (HEAD : train, essai ou branche) moins les blocs du lot (liste fermée
// _lageKomplettLot.js), rendu dans un worktree jetable (src/__tests__/_avantLot1219.js). Aucun sha de base, aucune empreinte ni fixture
// de rendu figée. Un bloc changé, ôté ou doublé, une réf ou un fichier absent → « NON PROUVÉ » : ROUGE, jamais vert.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { avantRendern, vorherLot, kopf } from "../../../../../__tests__/_avantLot1219.js";
import { LOT_DATEIEN } from "./_lageKomplettLot.js";
import { SZENEN, BASIS, SCHLUESSEL, rendern } from "./_lageKomplettSzenen.jsx";

afterEach(() => schalterLeserSetzen(null));
const WURZEL = process.cwd();
const KLEIN = "src/modules/v2/ansicht/lagekomplett/__tests__";
const OPT = { wurzel: WURZEL, lot: LOT_DATEIEN, kopieren: [`${KLEIN}/_lageKomplettSzenen.jsx`], dump: `${KLEIN}/_lageKomplettDump.jsx` };
const NAMEN = Object.keys(SZENEN);

describe("concept:v2_lage_komplett_1219 AUS = octet de l'AVANT (HEAD moins le lot, CALCULÉ)", () => {
  let AVANT;
  beforeAll(() => { AVANT = avantRendern(OPT); }, 900000);   // réf, fichier ou bloc introuvable → NON PROUVÉ (rouge)
  it("l'avant est calculé sur l'arbre testé (aucun sha dans le banc) et rend les 5 scénarios", () => {
    expect(AVANT.sha).toMatch(/^[0-9a-f]{40}$/);
    expect(AVANT.sha).toBe(kopf(WURZEL));
    expect(Object.keys(AVANT.daten).sort()).toEqual([...NAMEN].sort());
  });
  for (const [titel, karte] of [["clé absente", BASIS], ["clé « aus »", { ...BASIS, [SCHLUESSEL]: "aus" }], ["autre valeur", { ...BASIS, [SCHLUESSEL]: "ja" }]]) {
    it(`AUS · ${titel} : les 5 scénarios identiques à l'avant`, () => {
      const jetzt = rendern(karte);
      for (const n of NAMEN) expect(jetzt[n], n).toBe(AVANT.daten[n]);
    });
  }
  it("AUS · carte illisible : identique à l'avant", () => {
    const jetzt = rendern(() => { throw new Error("illisible"); });
    for (const n of NAMEN) expect(jetzt[n], n).toBe(AVANT.daten[n]);
  });
  it("contre-épreuve : la clé AN change le rendu (les scénarios avec des Einsätze et la Lage non lue)", () => {
    const an = rendern({ ...BASIS, [SCHLUESSEL]: "an" });
    for (const n of ["kopie-prognose", "kopie-festgestellt", "kopie-einsaetze", "echt-ungelesen"]) expect(an[n], n).not.toBe(AVANT.daten[n]);
  });
  it("contre-épreuve : un écart injecté dans le code de l'avant (V2LageVoll.jsx du worktree) → la comparaison est ROUGE", () => {
    const M = avantRendern({ ...OPT, mutation: (dir) => {
      const f = path.join(dir, "src/modules/v2/ansicht/lage/V2LageVoll.jsx"); const alt = fs.readFileSync(f, "utf8");
      const satz = 'aria-label={tt("Lage")}';
      if (alt.split(satz).length - 1 !== 1) throw new Error("NON PROUVÉ : phrase de repère absente de l'avant");
      fs.writeFileSync(f, alt.replace(satz, () => `${satz} data-mutation="1"`));
    } });
    const jetzt = rendern(BASIS);
    for (const n of NAMEN) { expect(M.daten[n], n).not.toBe(jetzt[n]); expect(jetzt[n], n).toBe(AVANT.daten[n]); }
  }, 900000);
});

describe("NON PROUVÉ : réf, fichier ou bloc introuvable → ROUGE ; le lot retiré bloc par bloc", () => {
  it("réf absente → NON PROUVÉ (jamais un vert)", () => {
    expect(() => avantRendern({ ...OPT, ref: "origin/reprise/gibt-es-nicht-1219" })).toThrow(/^NON PROUVÉ/);
  }, 900000);
  it("fichier « créé par le lot » ou fichier du lot absent de l'arbre testé → NON PROUVÉ", () => {
    expect(() => avantRendern({ ...OPT, lot: { "src/modules/v2/ansicht/lagekomplett/gibtEsNicht1219.js": null } })).toThrow(/^NON PROUVÉ/);
    expect(() => avantRendern({ ...OPT, lot: { "src/modules/v2/ansicht/lage/gibtEsNicht1219.jsx": [["x", ""]] } })).toThrow(/^NON PROUVÉ/);
  }, 900000);
  it("une ligne du lot changée, ôtée ou doublée → bloc introuvable → ROUGE ; témoin : l'arbre testé passe", () => {
    let bloecke = 0;
    for (const [f, liste] of Object.entries(LOT_DATEIEN)) {
      if (liste === null) { expect(fs.existsSync(path.join(WURZEL, f)), f).toBe(true); continue; }
      const heute = fs.readFileSync(path.join(WURZEL, f), "utf8");
      const vor = vorherLot(heute, liste, f);   // témoin : chaque bloc exactement une fois
      expect(vor, f).not.toBe(heute);
      expect(vor, f).not.toMatch(/lagekomplett|komplett(Stil|Zeile|Volet)Dazu|kennungAttr/);   // plus rien du lot dans le code d'avant
      for (const [neu] of liste) {
        bloecke++;
        const ns = Array.isArray(neu) ? neu : [neu];
        const da = ns.find((n) => heute.includes(n));   // la variante présente dans l'arbre testé
        const mitte = Math.floor(da.length / 2);
        expect(() => vorherLot(heute.replace(da, () => `${da.slice(0, mitte)}X${da.slice(mitte)}`), liste, f), `${f} changé`).toThrow(/^NON PROUVÉ/);
        expect(() => vorherLot(heute.replace(da, () => ""), liste, f), `${f} ôté`).toThrow(/^NON PROUVÉ/);
        expect(() => vorherLot(heute.replace(da, () => da + da), liste, f), `${f} doublé`).toThrow(/^NON PROUVÉ/);
      }
    }
    expect(bloecke).toBe(6);
  });
});
