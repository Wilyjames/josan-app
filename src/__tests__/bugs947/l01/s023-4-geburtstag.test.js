// ============================================================
//  BUGS-947 · L01 · S023-4 / S023-5 / S023-6 / S023-7
//
//  QUATRE DEFAUTS DANS DOUZE LIGNES, AUTOUR DU MEME VOEU.
//
//  S023-4 : `new Date("1988-02-29")` est lu comme MINUIT UTC, mais
//           getDate()/getMonth() rendent le jour LOCAL. A l'ouest de
//           l'UTC la date stockee devient la VEILLE.
//  S023-5 : un 29 fevrier n'existe pas trois annees sur quatre. L'homme
//           ne le 29.02 ne recevait AUCUN voeu pendant trois ans.
//  S023-6 : `setMsgs([...msgs, …])` depuis un effet ecrase ce qui est
//           arrive entre le rendu et l'effet (le miroir ecrit la valeur).
//  S023-7 : les deps `[!!bd]` : le voeu ne renaissait pas si la boite
//           arrivait APRES l'effet (chargement reseau), parce que
//           `!!bd` n'avait pas bouge.
//
//  Les bancs de la maison lisent App.jsx comme une CHAINE : le fichier
//  ne s'importe pas (src/supabase.js touche `window` au chargement).
//  Les deux premiers defauts se mesurent donc sur la regle elle-meme,
//  les deux derniers sur le texte du site.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { geburtstagHeute, monatTagVon, istSchaltjahr } from "../../../lib/bugs947/geburtstag.js";

/** L'ANCIENNE regle, recopiee telle qu'elle etait avant la correction. */
function ancienBd(g, t) {
  if (!g) return null;
  const b = new Date(g);
  if (isNaN(b)) return null;
  return (t.getDate() === b.getDate() && t.getMonth() === b.getMonth())
    ? { age: t.getFullYear() - b.getFullYear() } : null;
}

const jour = (a, m, j) => new Date(a, m - 1, j, 12, 0, 0);

describe("S023-5 — un 29 fevrier a un anniversaire", () => {
  it("fete le 28.02 quand l'annee n'est pas bissextile", () => {
    expect(istSchaltjahr(2026)).toBe(false);
    const heute = jour(2026, 2, 28);
    expect(geburtstagHeute("1988-02-29", heute)).toEqual({ age: 38 });
    // L'ancienne regle ne le fetait AUCUN des 365 jours de 2026 — la ou le
    // fuseau ne decale pas la date stockee, c'est-a-dire en production
    // (Europe/Berlin) et dans le conteneur (UTC). A l'ouest de l'UTC elle
    // tombait par accident sur le 28.02, non pas en sachant compter les
    // annees bissextiles mais parce que le defaut S023-4 reculait la date
    // d'un jour : les deux defauts se masquaient l'un l'autre.
    const ref = new Date("1988-02-29T00:00:00Z");
    const decale = ref.getUTCDate() !== ref.getDate();
    if (!decale) {
      let fetes = 0;
      for (let m = 1; m <= 12; m++) {
        for (let j = 1; j <= 31; j++) {
          const d = new Date(2026, m - 1, j, 12);
          if (d.getMonth() !== m - 1) continue;
          if (ancienBd("1988-02-29", d)) fetes++;
        }
      }
      expect(fetes).toBe(0);
    } else {
      // Sous un fuseau decale, elle fete bien un jour, mais le MAUVAIS pour
      // qui n'est pas ne un 29 fevrier (mesure dans le cas S023-4) :
      expect(ancienBd("1990-07-01", jour(2026, 7, 1))).toBe(null);
    }
  });

  it("fete le 29.02 quand l'annee EST bissextile, et pas le 28", () => {
    expect(istSchaltjahr(2028)).toBe(true);
    expect(geburtstagHeute("1988-02-29", jour(2028, 2, 29))).toEqual({ age: 40 });
    expect(geburtstagHeute("1988-02-29", jour(2028, 2, 28))).toBe(null);
  });

  it("ne deplace aucun autre jour", () => {
    expect(geburtstagHeute("1990-07-01", jour(2026, 7, 1))).toEqual({ age: 36 });
    expect(geburtstagHeute("1990-07-01", jour(2026, 7, 2))).toBe(null);
    expect(geburtstagHeute("1990-07-01", jour(2026, 6, 30))).toBe(null);
  });
});

describe("S023-4 — la lecture ne passe plus par new Date", () => {
  it("lit le mois et le jour de l'ISO, sans fuseau", () => {
    expect(monatTagVon("1990-07-01")).toEqual({ monat: 7, tag: 1 });
    expect(monatTagVon("1990-07-01T23:00:00Z")).toEqual({ monat: 7, tag: 1 });
    expect(monatTagVon("")).toBe(null);
    expect(monatTagVon(null)).toBe(null);
    expect(monatTagVon("pas une date")).toBe(null);
    expect(monatTagVon("1990-13-01")).toBe(null);
  });

  it("le 1er du mois ne glisse pas dans le mois precedent a l'ouest de l'UTC", () => {
    // Minuit UTC le 01.07 est encore le 30.06 a Los Angeles. L'ancienne
    // regle comparait donc le 30/06 de la naissance au jour local.
    const ouest = new Date("1990-07-01T00:00:00Z");
    const localDecale = ouest.getUTCDate() !== ouest.getDate()
      || ouest.getUTCMonth() !== ouest.getMonth();
    // Sous un fuseau a l'est (Berlin) ou en UTC, rien ne glisse : la regle
    // neuve doit etre juste DANS LES DEUX CAS, c'est tout ce qu'on exige.
    expect(geburtstagHeute("1990-07-01", jour(2026, 7, 1))).toEqual({ age: 36 });
    if (localDecale) expect(ancienBd("1990-07-01", jour(2026, 7, 1))).toBe(null);
  });

  it("ne rend rien pour un jour invalide", () => {
    expect(geburtstagHeute("1990-07-01", new Date("x"))).toBe(null);
    expect(geburtstagHeute("1990-07-01", "aujourd'hui")).toBe(null);
  });
});

const SRC = fs.readFileSync(
  new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S023-6 / S023-7 — le voeu au site de l'ecran emprunte", () => {
  const site = SRC.slice(SRC.indexOf('const bd=geburtstagHeute'));
  const bloc = site.slice(0, site.indexOf("return(<div className=\"maapp\">"));

  it("S023-6 : l'ecriture resout l'etat frais, elle n'ecrase plus la boite", () => {
    expect(bloc).toMatch(/setMsgs\(\s*p\s*=>/);
    expect(bloc).not.toMatch(/setMsgs\(\s*\[\s*\.\.\.\s*msgs/);
  });

  it("S023-6 : la garde d'idempotence est DANS l'ecriture, pas avant", () => {
    // `msgs.some(...)` lu au rendu est perime au moment de l'effet.
    expect(bloc).toMatch(/setMsgs\(p=>\{const a=p\|\|\[\];const b=\(!bdMsg\|\|a\.some\(m=>m\.id===idb\)\)\?a:\[\.\.\.a,bdMsg\];/);
  });

  it("S023-7 → R3.4 : plus d'effet du tout — le vœu s'affiche, et naît au premier geste", () => {
    // R3.4 (27.10.2026, coordination) : « nie im Mount-useEffect ». Les deps
    // de l'effet (S023-7) n'ont plus d'objet : la boîte arrivée en retard
    // recalcule `bdNeu` au rendu, et le vœu affiché suit.
    expect(bloc).not.toMatch(/useEffect\(/);
    expect(bloc).toMatch(/const msgsSicht=bdMsg\?\[\.\.\.\(msgs\|\|\[\]\),bdMsg\]:msgs;/);
    expect(bloc).toContain("bdNeu");
    expect(bloc).toContain("nurLesen");
  });

  it("la regle est appelee, elle n'est pas recopiee sur place", () => {
    expect(bloc).not.toMatch(/new Date\(g\)/);
    expect(SRC).toMatch(/import \{ geburtstagHeute \} from "\.\.\/lib\/bugs947\/geburtstag\.js";/);
  });
});
