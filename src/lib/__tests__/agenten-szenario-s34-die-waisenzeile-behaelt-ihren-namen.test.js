// ============================================================
//  SCÉNARIO S34 — « Der Abgang mitten im Monat : die Waisenzeile, die
//  ihren Namen behält » (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md).
//
//  CE QUE LE TERRAIN A LU (04.09.2026, sonde s34) : le Lohn-Monat est
//  atteint, l'export DATEV est là, les cinq écrans-témoin « inchangé »
//  répondent — et le marqueur « ausgeschieden 21.09.2026 » que le tableau
//  d'impact attend n'existait nulle part. Vérifié : le mot n'avait AUCUNE
//  occurrence dans src/.
//
//  CE QUI MANQUAIT, EXACTEMENT. La ligne de paie d'un homme parti le 21.09
//  survit déjà au mois de septembre, et c'est juste : elle se construit sur
//  les EINSÄTZE, qui portent le nom, pas sur les Stammdaten, qui ne le
//  portent plus. Ce qui manquait, c'est la DATE : `mitarbeiterEntfernen`
//  retirait la fiche et n'écrivait NULLE PART quand l'homme est parti. La
//  comptable du 2 du mois voyait donc « Grzegorz Wójcik · 62,50 h ·
//  1 137,50 € » exactement comme la ligne d'un homme encore en poste.
//
//  LE REGISTRE EST À PART. `sd.austritte` est indexé par l'id qui vient de
//  partir — c'est la seule table qui puisse encore dire le nom ET le jour.
//  Il ne rentre pas dans `loehne` : sinon `verwaisteLohnsaetze` compterait
//  chaque départ comme un salaire orphelin, et l'écran des Stundenlöhne
//  offrirait de « supprimer » l'histoire d'un homme. Le point du tableau
//  d'impact « Stammdaten · verwaisteLohnsaetze() → [] » est mesuré ici.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  mitarbeiterEntfernen, verwaisteLohnsaetze, austritte, austrittsDatum,
} from "../stammdaten.js";
import { quelle } from "../../__tests__/_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();
const LOHN = readFileSync(
  new URL("../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8");

/** Le magasin de S33/S34 : cinq hommes P-A2, Grzegorz en index 1. */
const magazin = () => ({
  mitarbeiter: [
    { id: "p-a2-ma1", name: "Adem Kılıç" },
    { id: "p-a2-ma2", name: "Grzegorz Wójcik" },
    { id: "p-a2-ma3", name: "Ionuț Barbu" },
  ],
  loehne: {
    "p-a2-ma1": { std: 15.5 },
    "p-a2-ma2": { std: 16.2, zusaetze: { "150 SA": 2 } },
    "p-a2-ma3": { std: 14 },
  },
  funktionsZusaetze: { "150 SA": 2 },
});

// ------------------------------------------------------------
describe("S34 ① — le départ inscrit son JOUR, et rien d'autre ne bouge", () => {
  it("le registre porte le nom et la date donnée", () => {
    const neu = mitarbeiterEntfernen(magazin(), 1, "2026-09-21");
    // 05.09.2026 (verificateur) — LE SOLL SUIT LE REGISTRE, IL RESTE EXACT.
    // S34 mesure ce que le depart INSCRIT ; le scenario S15 (« l'homme parti
    // qui valait zero », lib/stammdaten.js) a elargi ce registre le meme jour :
    // il garde desormais aussi ce sans quoi on ne sait pas payer un dernier
    // mois — Personalnummer, Steuerklasse, contrat et taux. La regle de S34 est
    // intacte (le nom et LE JOUR DONNE sont inscrits) ; l'egalite reste STRICTE
    // pour que le moindre champ de plus, demain, refasse rougir ce banc.
    expect(austritte(neu)["p-a2-ma2"]).toEqual({
      name: "Grzegorz Wójcik", datum: "2026-09-21",
      // 28.10.2026 · EXT-06b (Koordinator #23) : le champ de plus est VOULU — le numéro DATEV
      // (`datevPersonalnr`, seul lu par le fichier) part avec l'homme, comme sa Personalnummer.
      personalnr: "", datevPersonalnr: "", steuerklasse: "", vertrag: "",
      satz: { std: 16.2, zusaetze: { "150 SA": 2 } },
    });
  });

  it("un jour NU ne glisse pas d'un fuseau — 21.09 reste le 21.09", () => {
    // `new Date("2026-09-21")` se lit en UTC : à l'ouest de Greenwich, la date
    // de sortie serait rendue au 20. Une date de sortie n'a pas de fuseau.
    const neu = mitarbeiterEntfernen(magazin(), 1, "2026-09-21");
    expect(austrittsDatum(neu, "p-a2-ma2")).toBe("2026-09-21");
  });

  it("sans date donnée, le jour du geste — jamais aucun jour", () => {
    const neu = mitarbeiterEntfernen(magazin(), 1);
    expect(austrittsDatum(neu, "p-a2-ma2")).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("une date illisible retombe sur le jour du geste, elle ne s'écrit pas telle quelle", () => {
    const neu = mitarbeiterEntfernen(magazin(), 1, "irgendwann");
    expect(austrittsDatum(neu, "p-a2-ma2")).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("le magasin qu'on lui donne n'est pas touché", () => {
    const sd = magazin();
    mitarbeiterEntfernen(sd, 1, "2026-09-21");
    expect(sd.austritte).toBeUndefined();
    expect(sd.mitarbeiter).toHaveLength(3);
    expect(sd.loehne["p-a2-ma2"]).toBeTruthy();
  });

  it("un index qui ne désigne personne n'ouvre aucun registre", () => {
    const sd = magazin();
    for (const i of [-1, 3, 99, undefined, null])
      expect(mitarbeiterEntfernen(sd, i)).toBe(sd);
  });
});

// ------------------------------------------------------------
describe("S34 ② — le registre n'est PAS un salaire orphelin", () => {
  it("après le départ, aucun taux sans porteur (case « Stammdaten » du tableau)", () => {
    const neu = mitarbeiterEntfernen(magazin(), 1, "2026-09-21");
    expect(verwaisteLohnsaetze(neu)).toEqual([]);
    expect(neu.loehne["p-a2-ma2"]).toBeUndefined();
  });

  it("le taux des DEUX autres reste intact — un départ n'emporte que le sien", () => {
    const neu = mitarbeiterEntfernen(magazin(), 1, "2026-09-21");
    expect(neu.loehne["p-a2-ma1"]).toEqual({ std: 15.5 });
    expect(neu.loehne["p-a2-ma3"]).toEqual({ std: 14 });
    expect(neu.funktionsZusaetze).toEqual({ "150 SA": 2 });
  });
});

// ------------------------------------------------------------
describe("S34 ③ — la ligne orpheline se retrouve par son NOM", () => {
  const parti = () => mitarbeiterEntfernen(magazin(), 1, "2026-09-21");

  it("le Lohn-Monat n'a plus que le nom, et il suffit", () => {
    expect(austrittsDatum(parti(), "Grzegorz Wójcik")).toBe("2026-09-21");
  });

  it("un homme encore en poste ne porte aucune date", () => {
    expect(austrittsDatum(parti(), "Adem Kılıç")).toBeNull();
    expect(austrittsDatum(parti(), "p-a2-ma1")).toBeNull();
  });

  it("un nom inconnu, un magasin vide, rien du tout : jamais d'exception", () => {
    expect(austrittsDatum(parti(), "Niemand Da")).toBeNull();
    expect(austrittsDatum({}, "Grzegorz Wójcik")).toBeNull();
    expect(austrittsDatum(undefined, "Grzegorz Wójcik")).toBeNull();
    expect(austrittsDatum(parti(), "")).toBeNull();
    expect(austrittsDatum(parti(), null)).toBeNull();
  });

  it("QUI REVIENT N'EST PLUS PARTI : une fiche vivante du même nom éteint le marqueur", () => {
    const nach = parti();
    const wieder = {
      ...nach,
      mitarbeiter: [...nach.mitarbeiter, { id: "p-a2-ma9", name: "Grzegorz Wójcik" }],
    };
    expect(austrittsDatum(wieder, "Grzegorz Wójcik"), "un salarié en poste marqué « ausgeschieden »").toBeNull();
    // …mais l'HISTOIRE reste : le registre n'est pas effacé, l'ancien id la porte.
    expect(austritte(wieder)["p-a2-ma2"].datum).toBe("2026-09-21");
  });
});

// ------------------------------------------------------------
describe("S34 ④ — les deux écrans du Lohn-Monat portent le marqueur", () => {
  it("le Lohn-Monat hérité lit la source et affiche le mot + le jour", () => {
    expect(APP).toMatch(/import \{ austrittsDatum \} from "\.\.\/lib\/stammdaten\.js"/);
    expect(APP).toMatch(/const ausDatum=austrittsDatum\(sd,v\.nom\)/);
    expect(APP).toMatch(/\{tt\("ausgeschieden"\)\} \{berlinDatum\(ausDatum\)\}/);
  });

  it("Lohn (automatisch) le porte aussi — deux écrans, un seul fait", () => {
    expect(LOHN).toMatch(/austritt=\{lohnZeileAustritt\(sd, A\)\}/);   // M3.w11 : la ligne A (AUS = austrittsDatum(sd, A.name), lohnGruppeZeile.js)
    expect(LOHN).toMatch(/tt\("ausgeschieden"\)\} \{berlinDatum\(austritt\)\}/);
  });

  it("le marqueur est DISCRET (une puce), pas une alarme rouge", () => {
    // Le scénario dit « un marqueur discret » : la ligne se lit, s'exporte et
    // se paie une dernière fois. Une puce `red` dirait « ne payez pas ».
    expect(APP).not.toMatch(/wchip red[^>]*>\{tt\("ausgeschieden"\)/);
    expect(LOHN).not.toMatch(/wchip red[^>]*>\s*\{tt\("ausgeschieden"\)/);
  });

  it("le départ laisse son JOUR au Verlauf — la même date que l'écran (n°158)", () => {
    const anker = APP.indexOf("aktion:\"mitarbeiter_entfernt\"");
    expect(anker, "la trace du retrait doit exister").toBeGreaterThan(-1);
    expect(APP.slice(anker, APP.indexOf("});", anker) + 3)).toMatch(/austritt:heuteIso\(\)/);
  });
});
