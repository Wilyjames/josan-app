// ============================================================
//  LAUF 3 · AUCUN POSEUR DE CHAMP NE REMPLIT UNE LISTE DE LA MAISON (08.10).
//
//  LE DÉFAUT QUE CE BANC FERME, et c'est le plus dangereux des deux. Vingt
//  lots de la campagne portent leur propre poseur de champ, de la même
//  forme :
//
//      const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
//        : HTMLInputElement.prototype;
//      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v);
//
//  Depuis la clause 459, une liste de choix de l'app est un BOUTON
//  (`.jw-knopf`), et l'ancre (`data-anker`, `data-testid`) est posée SUR CE
//  BOUTON. Dès qu'un de ces poseurs vise une ancre, il ramène donc le bouton :
//  `tagName` n'est pas "SELECT", la branche `HTMLInputElement` est prise, le
//  setter pose une propriété `value` sur un `<button>` que personne ne lit, et
//  le poseur rend VRAI. Un oui pour un geste qui n'a rien fait
//  ([[un-pass-qui-commente-le-desastre]]) : la recette serait verte et l'écran
//  n'aurait pas bougé.
//
//  LA LOI QUE CE BANC TIENT : tout endroit du dossier des sondes qui choisit
//  son prototype de setter sur `el.tagName === "SELECT"` doit être PRÉCÉDÉ
//  d'une garde qui refuse une JosanWahl. La garde lève, avec un motif qui
//  nomme la clause et le bon outil : une recette sort alors BLOCKED en DISANT
//  pourquoi.
//
//  POURQUOI AU BANC, ET PAS DANS UN NAVIGATEUR. C'est une loi sur le CODE des
//  sondes, et les sondes ne se jouent qu'avec Chrome et un staging. Un banc
//  qui lit la source la tient le jour même, sur les vingt fichiers à la fois,
//  et il rougit le jour où un vingt-et-unième copie le poseur sans sa garde
//  ([[un-plafond-vit-a-deux-endroits]] : la garde vit dans le code ET ici).
//
//  ET IL PORTE SON TÉMOIN NÉGATIF : un poseur fabriqué SANS sa garde doit
//  être détecté. Sans lui, une recherche cassée rendrait tout vert.
// ============================================================
import { describe, test, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..", "..");
const PROBEN = join(RACINE, "scripts", "v10", "schirm", "proben");

/** Tous les `.mjs` du dossier des sondes, sauf les archives d'anciens laufs
 *  (`_archiv-*`) : elles ne se rejouent pas, et les figer ne prouverait rien. */
function alleSonden(wurzel = PROBEN, aus = []) {
  for (const e of readdirSync(wurzel)) {
    const p = join(wurzel, e);
    if (statSync(p).isDirectory()) {
      if (e.startsWith("_archiv-")) continue;
      alleSonden(p, aus);
    } else if (e.endsWith(".mjs")) aus.push(p);
  }
  return aus;
}

/** Les endroits où un fichier choisit son prototype de setter sur la BALISE,
 *  avec le morceau de source qui PRÉCÈDE chacun (400 caractères : la garde y
 *  tient quatre fois). */
const POSEUR = /const proto = el\.tagName === "SELECT" \? (?:window\.)?HTMLSelectElement\.prototype/g;

function poseurStellen(src) {
  const aus = [];
  let m;
  POSEUR.lastIndex = 0;
  while ((m = POSEUR.exec(src))) {
    aus.push({ index: m.index, davor: src.slice(Math.max(0, m.index - 600), m.index) });
  }
  return aus;
}

/** La garde se reconnaît à ce qu'elle FAIT, pas à son commentaire : elle lit
 *  les deux classes de la maison, et elle interrompt (`throw`) ou rend un code
 *  (`return`) avant que le setter ne soit choisi. */
const gardeDa = (davor) =>
  /jw-knopf/.test(davor)
  && /classList/.test(davor)
  && /(throw new Error|return \{ code: "hauswahl")/.test(davor);

const SONDEN = alleSonden();

describe("① le dossier des sondes est bien celui qu'on croit", () => {
  test("il porte des dizaines de sondes, et les archives sont écartées", () => {
    expect(SONDEN.length).toBeGreaterThan(100);
    expect(SONDEN.some((p) => p.includes("_archiv-"))).toBe(false);
  });

  test("le poseur générique existe vraiment, et dans plusieurs lots — sinon ce banc ne garderait rien", () => {
    const mit = SONDEN.filter((p) => poseurStellen(readFileSync(p, "utf8")).length > 0);
    expect(mit.length).toBeGreaterThanOrEqual(15);
  });
});

describe("② AUCUN poseur de champ ne remplit une liste de la maison", () => {
  test("témoin POSITIF — chaque poseur du dossier est précédé de sa garde", () => {
    const ohne = [];
    for (const p of SONDEN) {
      const src = readFileSync(p, "utf8");
      poseurStellen(src).forEach((st, i) => {
        if (!gardeDa(st.davor)) {
          ohne.push(`${relative(RACINE, p).split("\\").join("/")} (poseur n° ${i + 1}, caractère ${st.index})`);
        }
      });
    }
    // Le message PORTE la liste : un rouge doit dire QUOI corriger, pas
    // seulement qu'il y a quelque chose à corriger.
    expect(ohne, `poseur(s) de champ sans garde JosanWahl :\n  ${ohne.join("\n  ")}`).toEqual([]);
  });

  test("témoin NÉGATIF — un poseur fabriqué SANS sa garde est bien DÉTECTÉ", () => {
    const faux = `
      const el = document.querySelector(s);
      el.scrollIntoView({ block: "center", behavior: "instant" });
      const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
    `;
    const st = poseurStellen(faux);
    expect(st).toHaveLength(1);
    expect(gardeDa(st[0].davor)).toBe(false);
  });

  test("témoin NÉGATIF — un COMMENTAIRE qui parle de la clause ne tient pas lieu de garde", () => {
    const faux = `
      // CLAUSE 459 : attention, ceci peut être une JosanWahl (.jw-knopf).
      const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    `;
    expect(gardeDa(poseurStellen(faux)[0].davor)).toBe(false);
  });

  test("témoin POSITIF — la garde telle qu'elle est posée est bien reconnue, sous ses DEUX formes", () => {
    const quiLeve = `
      if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
        throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison.");
      }
      const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    `;
    const quiRend = `
      if (el.classList.contains("jw-knopf") || el.classList.contains("jw") || el.querySelector(".jw-knopf")) {
        return { code: "hauswahl" };
      }
      const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    `;
    expect(gardeDa(poseurStellen(quiLeve)[0].davor)).toBe(true);
    expect(gardeDa(poseurStellen(quiRend)[0].davor)).toBe(true);
  });
});

describe("③ le sélecteur partagé existe, et il est la seule loi", () => {
  test("témoin POSITIF — `_hauswahl.mjs` exporte le geste, la lecture et la reconnaissance", () => {
    const src = readFileSync(join(PROBEN, "_hauswahl.mjs"), "utf8");
    for (const nom of ["waehlen", "lireWahl", "wahlFinden", "wahlOptionenLesen", "treffer",
      "wocheLesen", "wocheSetzen", "WOCHE_WAHL"]) {
      expect(src, `_hauswahl.mjs doit exporter ${nom}`).toMatch(new RegExp(`export (async function|function|const) ${nom}\\b`));
    }
  });

  test("témoin POSITIF — `_josan-wahl.mjs` n'est plus qu'une porte : il ne porte plus de loi à lui", () => {
    const src = readFileSync(join(PROBEN, "_josan-wahl.mjs"), "utf8");
    expect(src).toMatch(/from "\.\/_hauswahl\.mjs"/);
    // Deux signes d'une loi recopiée : le sommeil fixe, et la feuille cherchée
    // par `.jw-blatt` tout court.
    expect(src).not.toMatch(/setTimeout/);
    expect(src).not.toMatch(/querySelectorAll\(["'`]\.jw-blatt/);
  });

  test("témoin POSITIF — la feuille se cherche par son ANCRE, et la voie employée est NOMMÉE", () => {
    const src = readFileSync(join(PROBEN, "_hauswahl.mjs"), "utf8");
    expect(src).toMatch(/\.blatt/);
    expect(src).toMatch(/blattWegArt/);
    for (const voie of ["anker", "aria-controls", "noch-unbenannt"]) {
      expect(src, `la voie « ${voie} » doit être nommée`).toContain(`"${voie}"`);
    }
  });
});
