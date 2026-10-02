// ============================================================
//  DÉMONSTRATION · LE SEMIS DU DATENCENTER, JOUÉ DEUX FOIS.
//
//  Ce que ce banc garde, et c'est la seule chose qui compte pour un semis :
//  REJOUÉ, IL NE DOUBLE RIEN. Une démonstration qu'on relance ne doit pas
//  montrer deux fois la même pièce ; et la maison a déjà payé ce prix une
//  fois, le 16.09, quand un passage « à blanc » écrivait quand même.
//
//  IL GARDE AUSSI CE QUE LE SEMIS DIT QUAND IL NE SÈME PAS. Trois états :
//  le registre pas lu, le registre lu et vide, le registre déjà rempli. Les
//  trois rendent une phrase DIFFÉRENTE, parce qu'un semis qui répond « rien
//  semé » sans dire pourquoi laisse chercher.
//
//  HORS LIGNE : les vrais magasins de mémoire, aucune porte réseau, aucune
//  date écrite à la main dans le semis.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sSet } from "../../storage.js";
import { seede } from "../datencenter.demodata.js";
import { registerRepository } from "../../../modules/datencenter/registerRepository.js";
import { weeks, quellen } from "../../dokument/__tests__/_k0-welt.js";

/** Le monde de K0, posé dans les VRAIS magasins que la porte du centre lit. */
async function weltLegen() {
  await sSet("state:ln", quellen.lnState);
  await sSet("state:fuelreq", quellen.fuelreq);
  await sSet("state:verwaltung", { maDokumente: quellen.verwaltung.maDokumente, dokumentTypen: [] });
  await sSet("state:antraege", []);
  await sSet("state:qualis", []);
  await sSet("state:lohn", []);
  await sSet("state:baustellenfotos", {});
  await sSet("state:rechnungzuordnung", {});
  await sSet("state:anschlaege", { items: [] });
  await sSet("state:koordination", { berichte: [] });
  await sSet("state:lohnexporte", []);
  await sSet("state:dateien_archiv", quellen.archivierte);
  await sSet("state:dokumentationen", []);
  await sSet("state:dokumente", quellen.ausgangsdokumente);
  await sSet("app:stammdaten", { mitarbeiter: quellen.mitarbeiter });
}

/** La « lage » que `seedeDemoOktober` passe à chaque semis. */
const lage = () => ({ ma: [], w0: weeks[0], w1: weeks[1], w2: weeks[2], data: { weeks } });

afterEach(() => { vi.restoreAllMocks(); });
beforeEach(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  await weltLegen();
});

describe("le semis du Datencenter, joué deux fois", () => {
  it("le premier passage sème, et le dit en une phrase courte", async () => {
    const phrase = await seede(lage());
    expect(typeof phrase).toBe("string");
    expect(phrase.length, "une phrase de semis n'est pas un rapport").toBeLessThan(140);
    expect(phrase).toMatch(/Registereintrag/);
    const liste = await registerRepository.liste();
    expect(Array.isArray(liste)).toBe(true);
    expect(liste.length, "le premier passage n'a rien posé").toBeGreaterThan(0);
  });

  it("LE SECOND PASSAGE NE DOUBLE RIEN, et il dit pourquoi", async () => {
    await seede(lage());
    const apresUn = await registerRepository.liste();
    const phrase = await seede(lage());
    const apresDeux = await registerRepository.liste();
    expect(apresDeux.length, "le semis a doublé au second passage").toBe(apresUn.length);
    expect(phrase, "le second passage ne dit pas qu'il n'a rien semé").toMatch(/schon vorhanden/);
  });

  it("et un TROISIÈME passage ne bouge pas davantage", async () => {
    await seede(lage());
    await seede(lage());
    const avant = await registerRepository.liste();
    await seede(lage());
    expect((await registerRepository.liste()).length).toBe(avant.length);
  });
});

describe("ce que le semis dit quand il ne sème pas", () => {
  it("sans semaine de démonstration, il ne sème pas et le nomme", async () => {
    const phrase = await seede({ ma: [], data: {} });
    expect(phrase).toMatch(/Keine Demo-Wochen/);
    const liste = await registerRepository.liste();
    expect(liste.length, "il a semé sans semaine").toBe(0);
  });

  it("les trois réponses sont DIFFÉRENTES : vide, déjà rempli, sans semaine", async () => {
    const sansSemaine = await seede({ ma: [], data: {} });
    const premier = await seede(lage());
    const second = await seede(lage());
    const trois = new Set([sansSemaine, premier, second]);
    expect(trois.size, "deux situations rendent la même phrase").toBe(3);
  });
});

describe("ce que le semis ne fait pas", () => {
  it("il n'invente aucune pièce : tout ce qu'il relève vient des sources", async () => {
    await seede(lage());
    const liste = await registerRepository.liste();
    // Chaque fiche porte une racine calculée à partir d'une source lue ; une
    // fiche sans racine serait une pièce inventée par le semis.
    for (const f of liste) {
      expect(f.wurzel, "une fiche du registre sans racine : elle vient d'où ?").toBeTruthy();
    }
  });

  // CE CONTRÔLE A ÉTÉ RETIRÉ AVANT D'ÊTRE JOUÉ, et c'est volontaire. J'avais
  // écrit « il signe du nom de la démonstration » en lisant `f.von` sur chaque
  // fiche. Une fiche de registre ne PORTE PAS ce champ : la signature va au
  // Verlauf, pas à la fiche. La boucle n'aurait donc jamais tourné et le
  // contrôle aurait été vert sans rien regarder — un vert creux vaut moins que
  // pas de contrôle du tout, parce qu'il se compte dans un total.
  // Ce qui se vérifie ici, c'est ce que la fiche porte VRAIMENT.
  it("chaque fiche porte son identité calculée, et une seule par racine", async () => {
    await seede(lage());
    const liste = await registerRepository.liste();
    const racines = liste.map((f) => f && f.wurzel);
    expect(new Set(racines).size, "deux fiches pour la même racine").toBe(racines.length);
    for (const f of liste) {
      expect(f.aktuelleVersionId, "une fiche sans version courante ne se lit pas").toBeTruthy();
    }
  });
});
