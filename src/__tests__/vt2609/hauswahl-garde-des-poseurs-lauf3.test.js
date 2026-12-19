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
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readdirSync, readFileSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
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

/** Les endroits où un fichier branche sur la BALISE `el.tagName === "SELECT"`.
 *  Trois écritures existent dans le dossier, et toutes trois mènent au même
 *  danger : `const proto = el.tagName === …`, la même sur deux lignes, et
 *  `if (el.tagName === "SELECT") { … }` suivi du setter d'`input`.
 *
 *  UN RELEVÉ N'EST PAS UN POSEUR, et la loi le distingue. Deux endroits du
 *  dossier lisent `el.tagName === "SELECT" ? [...el.options] : undefined` pour
 *  DÉCRIRE un champ (un diagnostic de formulaire) : rien n'y est écrit, donc
 *  aucun faux « oui » n'y est possible. Le poseur se reconnaît à ce qu'il
 *  FAIT : un setter de prototype posé sur l'élément, tout près. Une loi qui
 *  exigerait la garde sur un relevé ferait rougir du code juste, et un rouge
 *  injuste finit par être désarmé.
 */
const BALISE = /el\.tagName === "SELECT"/g;
const SETZT = /, "value"\)\.set/;

function poseurStellen(src) {
  const aus = [];
  let m;
  BALISE.lastIndex = 0;
  while ((m = BALISE.exec(src))) {
    // Le setter suit le branchement de près : au-delà, c'est un autre geste.
    if (!SETZT.test(src.slice(m.index, m.index + 500))) continue;
    aus.push({ index: m.index, davor: src.slice(Math.max(0, m.index - 900), m.index) });
  }
  return aus;
}

/** UN POSEUR EST SÛR SOUS DEUX FORMES, et toutes deux se reconnaissent à ce
 *  que le CODE fait, jamais à un commentaire.
 *
 *  ① LA GARDE : il lit les deux classes de la maison sur l'élément
 *    (`classList`) et il interrompt (`throw`) ou rend un code (`return`) avant
 *    que le setter ne soit choisi. C'est la forme posée par le lot du 08.10
 *    sur les 80 endroits qui l'ignoraient.
 *
 *  ② LE LOOKUP QUI CONNAÎT DÉJÀ LES DEUX FORMES : l'élément a été cherché par
 *    un sélecteur qui NOMME `.jw-knopf` (`querySelectorAll(".ln-mgmt
 *    .jw-knopf, .ln-mgmt select")`). Un tel code n'a pas besoin de garde : il
 *    n'a jamais cru qu'une liste était un `<select>`. Exiger la garde là
 *    rendrait un rouge injuste, et un rouge injuste finit désarmé
 *    ([[une-garde-se-respecte-elle-ne-se-contourne-pas]] vaut dans les deux
 *    sens : une loi se respecte, et elle ne punit pas ce qu'elle protège).
 */
const LOOKUP_KENNT = /querySelectorAll?\(\s*["'`][^"'`]*\.jw-knopf/;
const gardeDa = (davor) =>
  (/jw-knopf/.test(davor)
    && /classList/.test(davor)
    && /(throw new Error|return \{ code: "hauswahl")/.test(davor))
  || LOOKUP_KENNT.test(davor);

/** CONFIÉ À UN AUTRE LOT, et donc hors de cette loi tant qu'il y travaille :
 *  `l3-rezepte2` tient ces fichiers le 08.10, et deux agents qui écrivent le
 *  même fichier se marchent dessus ([[ne-pas-ecraser-l-autre-fenetre]]). Le
 *  nom est écrit ICI pour que l'exemption soit VISIBLE : une dispense muette
 *  est une dispense qu'on oublie de retirer. */
const ANDEREM_LOS = ["rz-frei-statistiker-defizit.schirm.mjs", "rz-frei-statistiker-erloes.schirm.mjs",
  "rz-frei-master.schirm.mjs", "rz-frei-verwaltung.schirm.mjs"];

const SONDEN = alleSonden();

describe("① le dossier des sondes est bien celui qu'on croit", () => {
  test("il porte des dizaines de sondes, et les archives sont écartées", () => {
    expect(SONDEN.length).toBeGreaterThan(100);
    expect(SONDEN.some((p) => p.includes("_archiv-"))).toBe(false);
  });

  test("le poseur générique existe vraiment, et dans plusieurs dizaines de lots — sinon ce banc ne garderait rien", () => {
    const mit = SONDEN.filter((p) => poseurStellen(readFileSync(p, "utf8")).length > 0);
    expect(mit.length).toBeGreaterThanOrEqual(40);
  });

  test("témoin NÉGATIF — un RELEVÉ qui lit la balise sans rien écrire n'est PAS compté comme un poseur", () => {
    const releve = `
      const champs = [...row.querySelectorAll("input, select, textarea")].map((el) => ({
        tag: el.tagName,
        options: el.tagName === "SELECT" ? [...el.options].map((o) => o.textContent.trim()) : undefined,
      }));
    `;
    expect(poseurStellen(releve)).toEqual([]);
  });
});

describe("② AUCUN poseur de champ ne remplit une liste de la maison", () => {
  test("témoin POSITIF — chaque poseur du dossier est précédé de sa garde", () => {
    const ohne = [];
    for (const p of SONDEN) {
      const src = readFileSync(p, "utf8");
      if (ANDEREM_LOS.some((x) => p.endsWith(x))) continue;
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

  test("témoin NÉGATIF — la SECONDE écriture du poseur est détectée aussi", () => {
    const faux = `
      const el = k.querySelector("select");
      if (el.tagName === "SELECT") {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(el, opt.value);
      }
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(el, String(wert));
    `;
    const st = poseurStellen(faux);
    expect(st).toHaveLength(1);
    expect(gardeDa(st[0].davor)).toBe(false);
  });

  test("témoin NÉGATIF — un COMMENTAIRE qui parle de la clause ne tient pas lieu de garde", () => {
    const faux = `
      // CLAUSE 459 : attention, ceci peut être une JosanWahl (.jw-knopf).
      const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
    `;
    expect(gardeDa(poseurStellen(faux)[0].davor)).toBe(false);
  });

  test("témoin POSITIF — un lookup qui NOMME `.jw-knopf` est sûr sans garde", () => {
    const klug = `
      const el = document.querySelectorAll(".ln-mgmt .jw-knopf, .ln-mgmt select")[idx];
      if (!el) return { ok: false };
      if (el.tagName === "SELECT") {
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, opt.value);
      }
    `;
    const st = poseurStellen(klug);
    expect(st).toHaveLength(1);
    expect(gardeDa(st[0].davor)).toBe(true);
  });

  test("témoin NÉGATIF — un lookup qui ne nomme QUE `select` n'est pas sûr pour autant", () => {
    const naiv = `
      const el = document.querySelectorAll(".ln-mgmt select")[idx];
      if (el.tagName === "SELECT") {
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, opt.value);
      }
    `;
    expect(gardeDa(poseurStellen(naiv)[0].davor)).toBe(false);
  });

  test("l'exemption de l'autre lot est NOMMÉE, et elle est courte", () => {
    expect(ANDEREM_LOS.length).toBeLessThanOrEqual(5);
    for (const x of ANDEREM_LOS) expect(x).toMatch(/^rz-frei-/);
  });

  test("témoin POSITIF — la garde telle qu'elle est posée est bien reconnue, sous ses DEUX formes", () => {
    const quiLeve = `
      if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
        throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison.");
      }
      const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
    `;
    const quiRend = `
      if (el.classList.contains("jw-knopf") || el.classList.contains("jw") || el.querySelector(".jw-knopf")) {
        return { code: "hauswahl" };
      }
      const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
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
