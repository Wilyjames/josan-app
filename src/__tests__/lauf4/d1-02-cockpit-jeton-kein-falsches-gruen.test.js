// ============================================================
//  LAUF 4 · LOT D1 · DÉFAUT ①, MOITIÉ ⑤ — LE JETON QUI DIT VERT POUR TOUT.
//
//  LE DÉFAUT, TEL QUE M4 L'A MESURÉ (constat ④, moitié ⑤ ; banc de constat
//  `befunde-04-fahrtstatus-als-praesenz.test.js`, bloc ⑤) : le jeton du
//  Cockpit « HEUTE IM EINSATZ » (`src/legacy/App.jsx`) rend
//  `<span className="wchip green">` SANS CONDITION, et nomme « 🏁 Feierabend »
//  tout ce qui n'est ni `vorort` ni `unterwegs`. Par la table de vérité de ce
//  ternaire, un `abwesend` CONSTATÉ — une absence qualifiée, avec son motif —
//  s'affiche en VERT sous le mot « Feierabend ».
//
//  LE JETON App.jsx A ÉTÉ ACCORDÉ (14.10.2026). Le banc couvre donc les DEUX
//  moitiés : la logique pure du jeton (`modules/zeitbefund/logic.js`, blocs ①
//  à ⑥), posée d'abord parce qu'elle se corrige dehors, et le CÂBLAGE dans
//  `src/legacy/App.jsx` (bloc ⑦), lu à la source comme le fait le bloc ⑤ de
//  M4 — App.jsx ne monte pas dans un banc, et c'est dit.
//
//  CE QUE LE BANC EXIGE DE LA LOGIQUE PURE :
//   ① aucun mot ne devient vert par défaut — le vert se mérite ;
//   ② « Feierabend » ne nomme que `feierabend`, jamais un constat de présence
//      ni un mot inconnu ;
//   ③ les deux constats de présence portent la MÊME teinte que la pastille de
//      la Zeiterfassung : deux écrans sur la même case ne la peignent pas de
//      deux couleurs ;
//   ④ l'ancienne forme NUE (une chaîne au lieu d'un objet) passe la même
//      porte — c'est par elle que `a.st` valait `undefined`, donc
//      « Feierabend », donc vert ;
//   ⑤ la table couvre EXACTEMENT les deux listes, et pas un mot de plus :
//      elle est DÉRIVÉE d'elles, et un quatrième état de trajet ajouté demain
//      fera rougir ce banc au lieu de passer sans pastille ;
//   ⑥ aucune chaîne neuve au dictionnaire, et aucune teinte inventée ;
//   ⑦ et le jeton du Cockpit APPELLE cette logique au lieu d'en tenir une
//      seconde en ligne : c'est le câblage, et c'est lui que le défaut portait.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ANWESEN_JETON, anwesenJeton, praesenzMeta,
  PRAESENZ_STATUS, FAHRT_STATUS } from "../../modules/zeitbefund/logic.js";

import AUTO from "../../i18n.auto.js";

const STYLES = readFileSync(new URL("../../styles.js", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

// ------------------------------------------------------------
//  ① LE VERT SE MÉRITE
// ------------------------------------------------------------
describe("① Aucun mot ne devient vert par défaut", () => {
  it("seuls `vorort` et `anwesend` sont verts — deux mots, pas « tout le reste »", () => {
    const verts = Object.keys(ANWESEN_JETON).filter((k) => ANWESEN_JETON[k].chip === "green");
    expect(verts.sort()).toEqual(["anwesend", "vorort"]);
  });

  it("`abwesend` est ROUGE, et `unterwegs` n'est pas vert", () => {
    expect(anwesenJeton({ st: "abwesend" }).chip).toBe("red");
    expect(anwesenJeton({ st: "unterwegs" }).chip).toBe("amber");
    expect(anwesenJeton({ st: "feierabend" }).chip).toBe("slate");
  });

  it("muet, `offen` ou mot inconnu : AUCUNE pastille, donc aucune couleur à se tromper", () => {
    expect(anwesenJeton(null)).toBeNull();
    expect(anwesenJeton(undefined)).toBeNull();
    expect(anwesenJeton({})).toBeNull();
    expect(anwesenJeton({ st: "" })).toBeNull();
    expect(anwesenJeton({ st: "offen" })).toBeNull();
    expect(anwesenJeton({ st: "rollt_noch" })).toBeNull();
    expect(anwesenJeton("")).toBeNull();
  });
});

// ------------------------------------------------------------
//  ② « FEIERABEND » NE NOMME QUE `feierabend`
// ------------------------------------------------------------
describe("② Le mot « Feierabend » ne couvre plus les autres", () => {
  it("un seul état le porte", () => {
    const porteurs = Object.keys(ANWESEN_JETON)
      .filter((k) => ANWESEN_JETON[k].wort.includes("Feierabend"));
    expect(porteurs).toEqual(["feierabend"]);
  });

  it("LA TABLE DE VÉRITÉ D'HIER, REPRISE MOT POUR MOT — et chaque ligne corrigée", () => {
    // Le ternaire d'hier : vorort → « vor Ort », unterwegs → « unterwegs »,
    // TOUT LE RESTE → « Feierabend », et le tout en vert.
    const hier = (st) => ({
      wort: st === "vorort" ? "🟢 vor Ort" : st === "unterwegs" ? "🚗 unterwegs" : "🏁 Feierabend",
      chip: "green" });
    for (const st of ["abwesend", "anwesend", "offen", "rollt_noch", undefined]) {
      expect(hier(st).wort, "hier · " + st).toBe("🏁 Feierabend");
      expect(hier(st).chip, "hier · " + st).toBe("green");
    }
    // Aujourd'hui : plus un seul de ces cinq ne dit « Feierabend » en vert.
    for (const st of ["abwesend", "anwesend", "offen", "rollt_noch", undefined]) {
      const j = anwesenJeton(st === undefined ? {} : { st });
      if (j) {
        expect(j.wort, "heute · " + st).not.toContain("Feierabend");
      } else {
        expect(j, "heute · " + st).toBeNull();
      }
    }
    // TÉMOINS CONTRAIRES : les deux états que le ternaire nommait JUSTE sont
    // nommés pareil aujourd'hui — on n'a pas cassé ce qui marchait.
    expect(anwesenJeton({ st: "vorort" }).wort).toBe("🟢 vor Ort");
    expect(anwesenJeton({ st: "unterwegs" }).wort).toBe("🚗 unterwegs");
    expect(anwesenJeton({ st: "feierabend" }).wort).toBe("🏁 Feierabend");
  });
});

// ------------------------------------------------------------
//  ③ DEUX ÉCRANS, UNE SEULE COULEUR POUR LA MÊME CASE
// ------------------------------------------------------------
describe("③ Le jeton et la pastille de la Zeiterfassung s'accordent", () => {
  it("les deux constats de présence portent la teinte de `PRAESENZ_META`", () => {
    for (const st of ["anwesend", "abwesend"]) {
      expect(anwesenJeton({ st }).chip, st).toBe(praesenzMeta(st).chip);
      expect(anwesenJeton({ st }).wort, st).toBe(praesenzMeta(st).wort);
    }
  });

  it("et `offen` est muet des deux côtés : la pastille dit « noch offen », le jeton se tait", () => {
    expect(praesenzMeta("offen").wort).toBe("noch offen");
    expect(anwesenJeton({ st: "offen" })).toBeNull();
  });
});

// ------------------------------------------------------------
//  ④ L'ANCIENNE FORME NUE — LA PORTE PAR OÙ LE FAUX VERT ENTRAIT
// ------------------------------------------------------------
describe("④ La chaîne nue passe la même porte", () => {
  it("elle est lue par sa valeur, pas par un `.st` absent", () => {
    for (const st of [...FAHRT_STATUS, "anwesend", "abwesend"]) {
      expect(anwesenJeton(st), st).toEqual(anwesenJeton({ st }));
    }
  });

  it("et une chaîne nue inconnue ne devient pas « Feierabend » vert", () => {
    expect(anwesenJeton("rollt_noch")).toBeNull();
    expect(anwesenJeton("offen")).toBeNull();
  });
});

// ------------------------------------------------------------
//  ⑤ LA TABLE EST DÉRIVÉE DES DEUX LISTES, PAS ÉCRITE À CÔTÉ
// ------------------------------------------------------------
describe("⑤ Une seule liste par fait (doctrine S-072)", () => {
  it("la table couvre les trois états de trajet et les deux constats, exactement", () => {
    const attendu = [...FAHRT_STATUS, "anwesend", "abwesend"].sort();
    expect(Object.keys(ANWESEN_JETON).sort()).toEqual(attendu);
  });

  it("`offen` n'y est PAS : il n'a rien à montrer d'un coup d'œil", () => {
    expect(PRAESENZ_STATUS).toContain("offen");
    expect(Object.keys(ANWESEN_JETON)).not.toContain("offen");
  });

  it("`FAHRT_STATUS` reste joignable par les deux chemins, et c'est LA MÊME liste", async () => {
    const e = await import("../../modules/zeitbefund/einbindung.js");
    const i = await import("../../modules/zeitbefund/index.js");
    expect(e.FAHRT_STATUS).toBe(FAHRT_STATUS);
    expect(i.FAHRT_STATUS).toBe(FAHRT_STATUS);
  });
});

// ------------------------------------------------------------
//  ⑥ RIEN D'INVENTÉ : NI TEINTE, NI CHAÎNE
// ------------------------------------------------------------
describe("⑥ Aucune teinte et aucune chaîne inventées", () => {
  it("chaque teinte employée existe dans la feuille de la maison", () => {
    for (const k of Object.keys(ANWESEN_JETON)) {
      const chip = ANWESEN_JETON[k].chip;
      expect(STYLES, ".wchip." + chip + " (" + k + ")").toContain(".wchip." + chip);
    }
  });

  it("les deux mots ajoutés au jeton sont DÉJÀ au dictionnaire, dans les 5 langues", () => {
    // Les trois libellés de trajet sont ceux d'hier, au caractère près : ce
    // banc n'ajoute rien à traduire. `anwesend` et `abwesend` entrent dans le
    // jeton, et le dictionnaire les porte déjà — vérifié, pas supposé.
    //
    // LU PAR L'IMPORT, PAS PAR LE TEXTE DU FICHIER. `src/i18n.auto.js` est
    // écrit par D2 (i18n) : une clause qui grepperait sa MISE EN FORME
    // rougirait au premier passage d'un autre lot sur un fichier qui n'est
    // pas le mien, et pour rien. C'est la TABLE qu'on interroge.
    const langues = Object.keys(AUTO);
    expect(langues.length, "les langues du dictionnaire").toBeGreaterThanOrEqual(4);
    for (const mot of ["anwesend", "abwesend"]) {
      for (const l of langues) {
        expect(AUTO[l], l + " · " + mot).toHaveProperty(mot);
        expect(String(AUTO[l][mot] || "").length, l + " · " + mot).toBeGreaterThan(0);
      }
    }
  });
});

// ------------------------------------------------------------
//  ⑦ LE CÂBLAGE DU COCKPIT — LU À LA SOURCE
//
//  App.jsx fait plus de 20 000 lignes et ne monte pas dans un banc : ce bloc
//  LIT le fichier, comme le bloc ⑤ du banc de constat de M4. L'extrait est
//  borné au jeton EXACTEMENT — le jeton « kritisch » qui suit porte un
//  `wchip red` qui n'a rien à voir avec la présence, et un extrait trop large
//  ferait dire au banc le contraire du vrai.
// ------------------------------------------------------------
describe("⑦ Le jeton du Cockpit appelle la logique au lieu de la refaire", () => {
  // L'extrait se calcule DANS chaque clause, pas à la collecte : une
  // recherche qui échoue au corps du `describe` ferait tomber le fichier
  // entier avec « no tests », et les quinze autres clauses ne diraient plus
  // rien. Un banc doit nommer ce qui manque, pas se taire.
  const bloc = () => {
    const i = APP.indexOf("{(()=>{const j=anwesenJeton(");
    expect(i, "le bloc du jeton de présence, câblé sur `anwesenJeton`").toBeGreaterThan(0);
    const j = APP.indexOf("})()}", i);
    expect(j).toBeGreaterThan(i);
    return APP.slice(i, j + 5);
  };

  it("`anwesenJeton` est importée du module, pas recopiée dans le fichier", () => {
    expect(APP).toMatch(/import \{[^}]*anwesenJeton[^}]*\} from "\.\.\/modules\/zeitbefund\/logic\.js"/s);
  });

  it("il lit `state:anwesen` par la clé de l'Einsatz, comme l'adapter", () => {
    expect(bloc()).toContain("anwesenJeton((anwesen||{})[e.id])");
  });

  it("LA TEINTE VIENT DE L'ÉTAT : plus un seul `wchip green` en dur", () => {
    expect(bloc()).toMatch(/className=\{"wchip "\+j\.chip\}/);
    // AVANT LA CORRECTION, cette clause mesurait l'inverse : le bloc portait
    // `return<span className="wchip green">{tt(l)}</span>` — un vert SANS
    // CONDITION sur l'état.
    expect(bloc(), "aucune teinte en dur dans le jeton").not.toMatch(/wchip (green|red|slate|amber|gold|blue)/);
  });

  it("LE MOT VIENT DE L'ÉTAT : plus de ternaire qui nomme « Feierabend » par défaut", () => {
    expect(bloc()).toContain("{tt(j.wort)}");
    // Le ternaire d'hier, dont la dernière branche attrapait tout.
    expect(bloc()).not.toContain('"🏁 Feierabend"');
    expect(bloc()).not.toMatch(/a\.st===/);
  });

  it("une case muette ne montre toujours RIEN — le garde-fou d'hier est gardé", () => {
    expect(bloc()).toContain("if(!j)return null;");
  });

  it("et la logique appelée est bien celle que les blocs ① à ⑥ mesurent", () => {
    // Le câblage ne vaut que si les deux bouts sont le même : la fonction que
    // le bloc nomme est celle que ce banc a jouée, pas une homonyme.
    expect(typeof anwesenJeton).toBe("function");
    expect(anwesenJeton({ st: "abwesend" })).toEqual({ wort: "abwesend", chip: "red" });
  });
});
