// ============================================================
//  BUGS-947 · L02 · S187-3 (LOW)
//  « MEHR » PROMETTAIT CE QUI N'EST DERRIÈRE AUCUNE PORTE, ET COMPTAIT
//  DEUX FOIS LE MÊME FAIT.
//
//  LE FAIT. La pastille de « Mehr » porte « ce qui attend AILLEURS : la
//  somme des faits distincts des écrans que les quatre ne montrent pas ».
//  Elle était calculée ainsi :
//
//      for (const f of file) {
//        rang++;
//        if (!f || typeof f !== "object" || typeof f.ansicht !== "string") continue;
//        if (gezeigt.has(f.ansicht)) continue;
//        vus.add(f.id != null ? String(f.id) : `#ohne-id-${rang}`);
//      }
//
//  Deux trous :
//
//  ① `gezeigt` est le jeu des QUATRE. Tout ce qui n'y est pas était compté —
//     y compris un fait rangé sous un écran ABSENT DU MENU. Or `nav` est déjà
//     filtré par les droits : un écran qui n'y est pas n'existe pas pour
//     cette personne. La pastille annonçait donc une décision que « Mehr » ne
//     peut pas ouvrir. On touche, on cherche, et il n'y a rien. Un compteur
//     qu'aucun geste ne peut vider apprend à ignorer tous les compteurs.
//
//  ② Un MÊME identifiant de fait peut être rangé sous deux écrans — un des
//     quatre, et un autre. Il comptait alors dans la pastille d'un des quatre
//     ET dans « Mehr » : deux fois à l'écran pour une seule décision. Ce que
//     l'en-tête du bloc interdit en propres termes : « un fait compté dans
//     les quatre n'y est pas compté deux fois ».
// ============================================================
import { describe, it, expect } from "vitest";
import { mobbarBauen, mobbarAnsichten, MOBBAR_PLAETZE } from "../../../modules/schale/mobbar.js";

// Un menu de quatre groupes. Les quatre premières entrées du profil forment
// la barre ; les suivantes sont « ailleurs », mais BIEN dans le menu.
const NAV = [
  ["Arbeit", [["plan", "Plan", "p"], ["einsatz", "Einsatz", "e"]]],
  ["Akten", [["dokumente", "Dokumente", "d"], ["material", "Material", "m"]]],
  ["Rest", [["lohn", "Lohn", "l"], ["statistik", "Statistik", "s"]]],
];
const f = (id, ansicht) => ({ id, ansicht });

/** La barre d'un profil quelconque, pour lire `gezeigt` sans le deviner. */
const bauen = (file, drole = "disponent") => mobbarBauen({ drole, nav: NAV, file, view: null });
const vier = (drole = "disponent") => mobbarAnsichten(drole, NAV).ansichten;

describe("① le terrain : la barre porte bien quatre écrans de ce menu", () => {
  it("quatre places, et les quatre sortent du menu donné", () => {
    const quatre = vier();
    expect(quatre.length).toBe(MOBBAR_PLAETZE);
    const tous = NAV.flatMap(([, e]) => e.map((x) => x[0]));
    for (const v of quatre) expect(tous, v).toContain(v);
  });
});

// ------------------------------------------------------------
//  ② LE PREMIER TROU — UN ÉCRAN QUI N'EST PAS AU MENU.
// ------------------------------------------------------------
describe("② ⭐ un fait rangé sous un écran ABSENT du menu ne compte plus", () => {
  it("l'écran inconnu ne gonfle plus « Mehr » — on ne promet pas une porte qui n'existe pas", () => {
    const quatre = vier();
    const ailleurs = NAV.flatMap(([, e]) => e.map((x) => x[0])).find((v) => !quatre.includes(v));
    const file = [
      f("fakt-1", "ein-schirm-der-nicht-im-menue-ist"),
      f("fakt-2", "noch-ein-unbekannter"),
      ...(ailleurs ? [f("fakt-3", ailleurs)] : []),
    ];
    const b = bauen(file);
    expect(b.mehr.zaehler.wert, "seul le fait derrière une porte RÉELLE compte")
      .toBe(ailleurs ? 1 : 0);
  });

  it("TÉMOIN — l'ancien calcul comptait les trois", () => {
    const quatre = new Set(vier());
    const file = [f("fakt-1", "inconnu-a"), f("fakt-2", "inconnu-b"), f("fakt-3", "inconnu-c")];
    const ancien = new Set();
    let rang = 0;
    for (const x of file) { rang++; if (quatre.has(x.ansicht)) continue; ancien.add(String(x.id ?? `#ohne-id-${rang}`)); }
    expect(ancien.size, "trois décisions annoncées, aucune ouvrable").toBe(3);
    expect(bauen(file).mehr.zaehler.wert, "et zéro désormais").toBe(0);
  });

  it("un `ansicht` abîmé est ignoré, comme avant", () => {
    const file = [null, 3, "x", {}, { id: "a" }, { id: "b", ansicht: 7 }];
    expect(bauen(file).mehr.zaehler.wert).toBe(0);
  });
});

// ------------------------------------------------------------
//  ③ LE SECOND TROU — LE MÊME FAIT, DES DEUX CÔTÉS.
// ------------------------------------------------------------
describe("③ ⭐ un fait déjà montré par les quatre n'est plus compté dans « Mehr »", () => {
  const quatre = vier();
  const montre = quatre[0];
  const ailleurs = NAV.flatMap(([, e]) => e.map((x) => x[0])).find((v) => !quatre.includes(v));

  // LE TERRAIN SE PROUVE AVANT DE MESURER. Un `if (!ailleurs) return` dans
  // chaque cas rendrait ces blocs VERTS sans rien mesurer le jour ou la barre
  // changerait de choix — exactement le faux vert que cette campagne chasse.
  it("le menu porte bien un écran que les quatre ne montrent PAS", () => {
    expect(ailleurs, "sans écran caché, ces blocs ne mesureraient rien").toBeTruthy();
    expect(quatre, "et un écran que les quatre montrent").toContain(montre);
  });

  it("le même identifiant sous un écran montré ET un écran caché ne compte qu'en haut", () => {
    const b = bauen([f("meme-fakt", ailleurs), f("meme-fakt", montre)]);
    expect(b.mehr.zaehler.wert, "une seule décision à prendre, une seule fois affichée").toBe(0);
  });

  it("l'ordre ne change rien : montré d'ABORD, puis caché", () => {
    const b = bauen([f("meme-fakt", montre), f("meme-fakt", ailleurs)]);
    expect(b.mehr.zaehler.wert).toBe(0);
  });

  it("TÉMOIN — l'ancien calcul le comptait bien deux fois", () => {
    const file = [f("meme-fakt", ailleurs), f("meme-fakt", montre)];
    const gezeigt = new Set(quatre);
    const ancien = new Set();
    let rang = 0;
    for (const x of file) { rang++; if (gezeigt.has(x.ansicht)) continue; ancien.add(String(x.id ?? `#ohne-id-${rang}`)); }
    expect(ancien.size, "compté dans « Mehr »…").toBe(1);
    // …et il est AUSSI derrière l'écran montré, donc dans la pastille du haut.
    expect(file.some((x) => x.ansicht === montre && x.id === "meme-fakt")).toBe(true);
  });

  it("un fait qui n'attend QU'ailleurs compte bien, lui", () => {
    expect(bauen([f("nur-dort", ailleurs)]).mehr.zaehler.wert).toBe(1);
  });

  it("deux faits DISTINCTS ailleurs comptent pour deux", () => {
    expect(bauen([f("a", ailleurs), f("b", ailleurs)]).mehr.zaehler.wert).toBe(2);
  });

  it("le même identifiant deux fois ailleurs ne compte qu'une — le dédoublonnage d'avant tient", () => {
    expect(bauen([f("a", ailleurs), f("a", ailleurs)]).mehr.zaehler.wert).toBe(1);
  });

  it("deux faits SANS identifiant restent deux : on ne les confond pas", () => {
    const b = bauen([{ ansicht: ailleurs }, { ansicht: ailleurs }]);
    expect(b.mehr.zaehler.wert, "faute d'identité, chacun compte pour lui").toBe(2);
  });
});

// ------------------------------------------------------------
//  ④ CE QUI NE DEVAIT PAS BOUGER.
// ------------------------------------------------------------
describe("④ la file illisible reste illisible, et la barre garde sa forme", () => {
  it("sans file, « Mehr » ne montre AUCUN chiffre et dit pourquoi", () => {
    for (const rien of [null, undefined, "pas une file", 7]) {
      const b = mobbarBauen({ drole: "disponent", nav: NAV, file: rien, view: null });
      expect(b.mehr.zaehler.wert, String(rien)).toBe(null);
      expect(b.mehr.zaehler.grund).toBe("Die Entscheidungsliste konnte nicht gelesen werden.");
    }
  });

  it("une file vide vaut zéro, pas « inconnu »", () => {
    const b = bauen([]);
    expect(b.mehr.zaehler.wert).toBe(0);
    expect(b.mehr.zaehler.grund).toBe(null);
  });

  it("la barre porte toujours ses quatre entrées et son « Mehr »", () => {
    const b = bauen([]);
    expect(b.eintraege.length).toBe(MOBBAR_PLAETZE);
    expect(b.mehr.id).toBe("__mehr");
    expect(b.mehr.label).toBe("Mehr");
    expect(b.quelle.length).toBeGreaterThan(0);
  });

  it("un menu vide ne lève pas", () => {
    for (const rien of [null, undefined, []]) {
      const b = mobbarBauen({ drole: "disponent", nav: rien, file: [f("a", "plan")], view: null });
      expect(b.eintraege).toEqual([]);
      expect(b.mehr.zaehler.wert, "aucun écran au menu : rien n'attend nulle part").toBe(0);
    }
  });
});
