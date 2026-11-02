// ============================================================
//  BUGS-947 · L02 · S187-2 (LOW)
//  UNE CLÉ DE STOCKAGE ABÎMÉE EMPÊCHAIT TOUT RANGEMENT, POUR TOUJOURS.
//
//  LE FAIT. `gruppenSchreiben` relit la clé AVANT d'écrire, pour ne pas
//  écraser ce qu'un autre écran vient d'y mettre — le soin est écrit en tête
//  de la fonction, et il est juste. Mais la lecture vivait sous le MÊME `try`
//  que l'écriture :
//
//      const roh = globalThis.localStorage.getItem(UI_LOKAL_KEY);
//      const frisch = roh ? JSON.parse(roh) : {};
//      …
//      globalThis.localStorage.setItem(…);
//      return true;
//    } catch { return false; }
//
//  Un contenu illisible — une écriture coupée net, un autre outil passé par
//  là, un quota atteint en pleine sérialisation — fait lever `JSON.parse`. La
//  fonction rendait alors `false`, et le repli des groupes n'était PLUS JAMAIS
//  rangé sur cet appareil. Chaque ouverture repartait des 62 entrées
//  dépliées, celles-là même que le repli existe pour ramener à 15, et aucun
//  message ne le disait : la personne replie son menu, ça marche à l'écran,
//  et ça n'est jamais retenu.
//
//  LA RÉPARATION, ET CE QU'ELLE COÛTE. La lecture est isolée : illisible, on
//  repart d'un objet propre. Les autres réglages que portait la clé abîmée ne
//  sont donc pas récupérés — mais ils ne l'étaient pas davantage avant,
//  puisque personne ne pouvait les lire. Pour une clé LISIBLE, qui est le cas
//  de tous les jours, le soin d'origine tient intégralement.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { gruppenSchreiben, gruppenLesen, GRUPPEN_FELD } from "../../../modules/schale/gruppen.js";
import { UI_LOKAL_KEY } from "../../../lib/geraete-schluessel.js";

/** Un localStorage de banc, qu'on peut abîmer et faire échouer. */
function magasin(depart = {}) {
  const m = { ...depart };
  return {
    daten: m,
    getItem: (k) => (Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null),
    setItem: (k, v) => { m[k] = String(v); },
    removeItem: (k) => { delete m[k]; },
  };
}

// La clef et le champ sont LUS de la maison, jamais recopies : un nom en dur
// divergerait au premier renommage, et le banc mesurerait alors un magasin
// que personne n emploie — vert, et faux.
const CLE = UI_LOKAL_KEY;
let ancien;
beforeEach(() => { ancien = globalThis.localStorage; });
afterEach(() => {
  if (ancien === undefined) delete globalThis.localStorage;
  else globalThis.localStorage = ancien;
});
const poser = (s) => { globalThis.localStorage = s; };

describe("① le terrain : sur une clé saine, rien ne change", () => {
  it("le repli se range, et se relit", () => {
    const s = magasin();
    poser(s);
    expect(gruppenSchreiben({ Arbeit: true, Akten: false })).toBe(true);
    expect(gruppenLesen()).toEqual({ Arbeit: true, Akten: false });
  });

  it("⭐ les réglages voisins d'une clé LISIBLE sont préservés — le soin d'origine tient", () => {
    const s = magasin({ [CLE]: JSON.stringify({ schrift: "gross", andereSache: 7 }) });
    poser(s);
    expect(gruppenSchreiben({ Arbeit: true })).toBe(true);
    const relu = JSON.parse(s.daten[CLE]);
    expect(relu.schrift, "la police de l'autre écran n'est pas écrasée").toBe("gross");
    expect(relu.andereSache).toBe(7);
    expect(gruppenLesen()).toEqual({ Arbeit: true });
  });
});

// ------------------------------------------------------------
//  ② LE DÉFAUT — UNE CLÉ ILLISIBLE.
// ------------------------------------------------------------
describe("② ⭐ une clé abîmée ne bloque plus le rangement", () => {
  const ABIMES = [
    ["tronquée", '{"grp":{"Arbeit":tr'],
    ["vide-mais-pas-nulle", "{"],
    ["pas du JSON", "ceci n'est pas du JSON"],
    ["un seul crochet", "]"],
    ["octets perdus", '{"a":1,,}'],
  ];

  for (const [nom, contenu] of ABIMES) {
    it(`clé ${nom} : l'écriture réussit quand même, et se relit`, () => {
      const s = magasin({ [CLE]: contenu });
      poser(s);
      expect(gruppenSchreiben({ Arbeit: true, Rest: false }),
        "le repli doit pouvoir se ranger malgré la clé abîmée").toBe(true);
      expect(gruppenLesen(), "et se relire au prochain démarrage")
        .toEqual({ Arbeit: true, Rest: false });
    });

    it(`clé ${nom} : TÉMOIN — l'ancien chemin rendait false`, () => {
      // L'ANCIEN corps, mot pour mot : la lecture sous le même `try`.
      const ancienne = (roh) => {
        try {
          const frisch = roh ? JSON.parse(roh) : {};
          const basis = frisch && typeof frisch === "object" && !Array.isArray(frisch) ? frisch : {};
          JSON.stringify({ ...basis, [GRUPPEN_FELD]: {} });
          return true;
        } catch { return false; }
      };
      expect(ancienne(contenu), "c'est bien là que ça cassait").toBe(false);
      expect(ancienne('{"ok":1}'), "et pas ailleurs").toBe(true);
    });
  }

  it("⭐ la clé abîmée est REMPLACÉE par du JSON valide — l'appareil se répare", () => {
    const s = magasin({ [CLE]: "{{{ illisible" });
    poser(s);
    gruppenSchreiben({ Arbeit: true });
    expect(() => JSON.parse(s.daten[CLE])).not.toThrow();
    // Et le rangement suivant repart donc d'une lecture saine.
    expect(gruppenSchreiben({ Akten: true })).toBe(true);
    expect(gruppenLesen()).toEqual({ Akten: true });
  });

  it("une clé qui porte un TABLEAU, ou autre chose qu'un objet, ne casse rien non plus", () => {
    for (const contenu of ["[1,2,3]", '"une chaine"', "42", "null", "true"]) {
      const s = magasin({ [CLE]: contenu });
      poser(s);
      expect(gruppenSchreiben({ Arbeit: true }), contenu).toBe(true);
      expect(gruppenLesen(), contenu).toEqual({ Arbeit: true });
    }
  });
});

// ------------------------------------------------------------
//  ③ CE QUI DOIT ENCORE RENDRE `false` — le refus du navigateur.
//  La réparation ne doit pas avaler l'autre panne : un magasin qui REFUSE
//  d'écrire (mode privé, quota) doit toujours se dire, sans lever.
// ------------------------------------------------------------
describe("③ un magasin qui refuse d'écrire rend toujours `false`, sans lever", () => {
  it("`setItem` qui jette est rapporté, pas masqué", () => {
    const s = magasin();
    s.setItem = () => { throw new Error("QuotaExceededError"); };
    poser(s);
    expect(gruppenSchreiben({ Arbeit: true })).toBe(false);
  });

  it("`getItem` qui jette est rapporté aussi — la lecture isolée ne couvre QUE le parse", () => {
    const s = magasin();
    s.getItem = () => { throw new Error("SecurityError"); };
    poser(s);
    expect(gruppenSchreiben({ Arbeit: true })).toBe(false);
  });

  it("sans magasin du tout, rien ne lève", () => {
    delete globalThis.localStorage;
    expect(gruppenSchreiben({ Arbeit: true })).toBe(false);
    expect(gruppenLesen()).toEqual({});
  });
});

// ------------------------------------------------------------
//  ④ LA LECTURE, elle, filtrait déjà — on vérifie qu'elle n'a pas bougé.
// ------------------------------------------------------------
describe("④ `gruppenLesen` ne garde que des booléens, comme avant", () => {
  it("une clé abîmée se lit comme vide", () => {
    poser(magasin({ [CLE]: "{{{" }));
    expect(gruppenLesen()).toEqual({});
  });

  it("les valeurs qui ne sont pas des booléens sont écartées", () => {
    poser(magasin({ [CLE]: JSON.stringify({ [GRUPPEN_FELD]: { A: true, B: "oui", C: 1, D: null, E: false } }) }));
    expect(gruppenLesen()).toEqual({ A: true, E: false });
  });

  it("seules des valeurs booléennes sont ÉCRITES", () => {
    const s = magasin();
    poser(s);
    gruppenSchreiben({ A: true, B: "oui", C: 1, D: null, E: false });
    expect(gruppenLesen()).toEqual({ A: true, E: false });
  });
});
