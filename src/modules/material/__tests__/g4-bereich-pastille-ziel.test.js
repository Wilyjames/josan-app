// ============================================================
//  TRAIN 42 · G4 (P100) — « LA PASTILLE D'UN BEREICH OUVRE L'ONGLET QUI
//  PORTE LE COMPTE », côté Material : les DEUX appelants de C7.
//  La porte et la clé `ui:bereich_pastille_ziel` sont portées par RAPPELS
//  (src/modules/gemeinsam/ModulBereiche.jsx) ; moi je porte les appelants.
//
//  DEUX PARTS. « AUS » : les comptes des pastilles sont EXACTEMENT ceux
//  d'aujourd'hui et le clic ouvre toujours le premier onglet du Bereich.
//  « AN » (forme fixée par M4 le 14.11) : les appelants déclarent
//  `zahlReiter = { [bereichId]: [ { seg, n }, … ] }`, une liste ORDONNÉE ;
//  la pastille dit la somme des n et le clic ouvre le premier seg qui a
//  n > 0. La porte qui lit cette prop est à RAPPELS : ici on mesure ce que
//  les DEUX appelants de C7 lui donnent, et qu'ils ne changent rien sous AUS.
//
//  LE POINT DUR, écrit ici pour qu'il ne se perde pas : les deux pastilles
//  qui comptent vraiment ADDITIONNENT deux onglets.
//   · « planung » = Engpässe (onglet `woche`) + Rückgaben zu prüfen (`ar`) ;
//   · « pruefen » = Rückgaben zu prüfen + Vorschläge, deux onglets aussi.
//  « L'onglet qui porte le compte » n'a donc pas de réponse unique tant que
//  la somme reste une somme. (Question posée à M5 le 14.11, …39mz.)
//  Données inventées.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { MAT_BEREICHE, MATQR_BEREICHE } from "../matBereiche.js";
import { ersterReiterIn } from "../../gemeinsam/modulBereiche.js";

const KOPF = readFileSync(new URL("../components/MaterialModulKopf.jsx", import.meta.url), "utf8");
const VERF = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
const BEREICHE = readFileSync(new URL("../../gemeinsam/ModulBereiche.jsx", import.meta.url), "utf8");

/** Le contenu de l'objet passé à `zahlen={{ … }}`, sans rien supposer des AUTRES props :
 *  un `zahlReiter` voisin, le jour où il existera, ne doit pas casser cette mesure. */
const zahlenObjekt = (src) => {
  const i = src.indexOf("zahlen={{");
  expect(i, "l'appelant passe bien un objet `zahlen`").toBeGreaterThan(-1);
  const j = src.indexOf("}}", i);
  return src.slice(i + "zahlen={{".length, j);
};

describe("G4 · AUS — les comptes des pastilles de Material ne bougent pas", () => {
  it("MaterialModulKopf : planung = Engpässe + Rückgaben zu prüfen, lager = unter Mindest, miete = fällig", () => {
    const z = zahlenObjekt(KOPF);
    expect(z).toContain("planung: knapp + pruef");
    expect(z).toContain("lager: unterMindest");
    expect(z).toContain("miete: mieteFaellig");
  });

  it("MaterialVerfolgung (QR-Zentrale) : pruefen = Prüfungen + Vorschläge, ueberblick = überfällig", () => {
    const z = zahlenObjekt(VERF);
    expect(z).toContain("pruefen: offenePruefungen.length + vorschlaege.length");
    expect(z).toContain("ueberblick: kz.ueberfaellig || 0");
  });
});

describe("G4 · AUS — le clic ouvre toujours le premier onglet du Bereich", () => {
  it("la porte d'aujourd'hui ouvre `ersterReiterIn`, sans regarder la pastille", () => {
    expect(BEREICHE).toContain("onWahl(bereichZiel(bereiche, b.id, da, zahlReiter))");   // reprise 19.11 : en prod la porte passe par bereichZiel (sans zahlReiter = ersterReiterIn)
  });
  it("Material : planung → woche, lager → bestand, miete → miete", () => {
    expect(ersterReiterIn(MAT_BEREICHE, "planung", () => true)).toBe("woche");
    expect(ersterReiterIn(MAT_BEREICHE, "lager", () => true)).toBe("bestand");
    expect(ersterReiterIn(MAT_BEREICHE, "miete", () => true)).toBe("miete");
  });
  it("Material-QR : le premier onglet de chaque Bereich, tel qu'il est aujourd'hui", () => {
    for (const b of MATQR_BEREICHE) {
      expect(ersterReiterIn(MATQR_BEREICHE, b.id, () => true)).toBe(b.segs[0]);
    }
  });
});

describe("G4 · le point dur — une pastille, deux onglets", () => {
  it("« planung » couvre woche ET ar : la somme ne désigne pas un onglet", () => {
    const b = MAT_BEREICHE.find((x) => x.id === "planung");
    expect(b.segs).toEqual(["woche", "ar"]);
    expect(zahlenObjekt(KOPF)).toMatch(/planung:\s*knapp\s*\+\s*pruef/);
  });
});

/** Le contenu de l'objet passé à `zahlReiter={{ … }}`, lu sans rien supposer des autres props. */
const reiterObjekt = (src) => {
  const i = src.indexOf("zahlReiter={{");
  expect(i, "l'appelant déclare bien `zahlReiter`").toBeGreaterThan(-1);
  const j = src.indexOf("}}", i);
  return src.slice(i + "zahlReiter={{".length, j + 1);
};
/** Les entrées déclarées : [bereichId, [segs…], [expressions de n…]]. */
const eintraege = (objet) => [...objet.matchAll(/(\w+):\s*\[([^\]]*)\]/g)].map(([, id, corps]) => [id,
  [...corps.matchAll(/seg:\s*"([^"]+)"/g)].map((m) => m[1]),
  [...corps.matchAll(/n:\s*([^},]+)/g)].map((m) => m[1].trim())]);

describe("G4 · AN — ce que les deux appelants de Material donnent à la porte", () => {
  for (const [nom, src, bereiche] of [["MaterialModulKopf", KOPF, MAT_BEREICHE], ["MaterialVerfolgung", VERF, MATQR_BEREICHE]]) {
    it(`${nom} : chaque seg déclaré appartient à son Bereich, et dans l'ordre de la bande`, () => {
      const liste = eintraege(reiterObjekt(src));
      expect(liste.length, "au moins un Bereich déclaré").toBeGreaterThan(0);
      for (const [id, segs] of liste) {
        const b = bereiche.find((x) => x.id === id);
        expect(b, `« ${id} » est un Bereich de cette bande`).toBeTruthy();
        for (const s of segs) expect(b.segs, `« ${s} » est un onglet de « ${id} »`).toContain(s);
        expect(segs, "l'ordre est celui de la bande").toEqual(b.segs.filter((s) => segs.includes(s)));
      }
    });

    it(`${nom} : la somme des n est le compte que la pastille montrait déjà (rien ne change sous AUS)`, () => {
      const z = zahlenObjekt(src);
      for (const [id, , ns] of eintraege(reiterObjekt(src))) {
        const zeile = z.split(",").find((l) => l.trim().startsWith(`${id}:`));
        expect(zeile, `« ${id} » a toujours son compte dans \`zahlen\``).toBeTruthy();
        for (const n of ns) expect(zeile, `le terme « ${n} » est bien dans la somme d'aujourd'hui`).toContain(n);
      }
    });

    it(`${nom} : tout Bereich qui a un compte a aussi sa liste — aucun n'est oublié`, () => {
      const ids = eintraege(reiterObjekt(src)).map(([id]) => id);
      for (const l of zahlenObjekt(src).split(",")) {
        const id = (l.match(/^\s*(\w+):/) || [])[1];
        if (id) expect(ids, `« ${id} » doit aussi déclarer ses onglets`).toContain(id);
      }
    });
  }

  it("« planung » : la liste dit bien woche AVANT ar — les Engpässe d'abord, puis les Rückgaben à prüfen", () => {
    const [[, segs, ns]] = eintraege(reiterObjekt(KOPF)).filter(([id]) => id === "planung");
    expect(segs).toEqual(["woche", "ar"]);
    expect(ns).toEqual(["knapp", "pruef"]);
  });
});
