// ============================================================
//  BUGS-947 / L11 · JOSAN-V2-L04 (P1) — « le semis de demonstration ECRASE
//  les Aushaenge existants a chaque appel » (anschlaege/repository.js,
//  seedeDemoAnschlaege : `sGet` n'etait pas attendu).
//
//  CE BANC MESURE LA PROMESSE DE L'EN-TETE DU SEMIS, mot pour mot :
//  « Idempotent (flag `demo` sur les items seedes) ». Une promesse qui ne
//  pouvait pas tenir : sur une PROMESSE, `store.items` vaut `undefined`, donc
//  la garde `.some((a) => a.demo)` ne se declenchait jamais, la copie
//  `{ ...store }` ne copiait rien, et le `sSet` qui suit remplacait le Brett
//  par les deux seules annonces de demonstration.
//
//  CE QUE CELA COUTE EN VRAI : le semis tourne au DEMARRAGE de la session
//  (legacy/App.jsx l.1479). Une annonce vraie publiee avant lui disparait avec
//  les Lesebestaetigungen qui la visaient, et sans un mot au journal.
//
//  ET IL MESURE LA FILE (constat 004 de la partie B, regarde avec celui-ci) :
//  `erstellen` ecrit DANS la file de `ANSCHLAEGE_KEY`, le semis ecrivait A
//  COTE. Une publication glissee entre le `sGet` et le `sSet` du semis etait
//  perdue — la course du constat 004 par une autre porte.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import {
  anschlaegeRepository, seedeDemoAnschlaege, ANSCHLAEGE_KEY, LESUNGEN_KEY,
} from "../../../modules/anschlaege/repository.js";

const VON = { von: "W. Nya", vonRolle: "chefin" };

const publier = (titel, opt = {}) => anschlaegeRepository.erstellen({
  titel, text: "Pflichtlektuere.", zielgruppe: "alle", ...VON, ...opt });

const items = async () => ((await anschlaegeRepository.list()) || {}).items || [];
const titres = async () => (await items()).map((a) => a.titel);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("BUGS-947 L11 · L04 — le semis de demonstration n'efface pas le Brett", () => {
  it("une annonce VRAIE publiee avant le semis survit au semis", async () => {
    await publier("Sicherheitsschuhe Pflicht");
    expect(await titres()).toEqual(["Sicherheitsschuhe Pflicht"]);
    await seedeDemoAnschlaege();
    const t = await titres();
    expect(t, "l'annonce vraie a ete effacee par le semis").toContain("Sicherheitsschuhe Pflicht");
    expect(t, "et les deux annonces de demonstration sont bien la").toHaveLength(3);
  });

  it("et ses Lesebestaetigungen ne deviennent pas orphelines", async () => {
    // Une signature « gelesen und verstanden » designe un id. Si l'annonce
    // part sans que la quittance parte, la quittance ne designe plus rien —
    // exactement ce que R16 A10 interdit au chemin de la retention.
    const r = await publier("Betriebsanweisung Gerueste");
    await anschlaegeRepository.alsGelesen({ id: r.anschlag.id, leserId: "ma-1" });
    await seedeDemoAnschlaege();
    const ids = new Set((await items()).map((a) => a.id));
    const les = (await sGet(LESUNGEN_KEY, {})) || {};
    for (const id of Object.keys(les)) {
      expect(ids.has(id), `quittance orpheline sous ${id}`).toBe(true);
    }
    expect(les[r.anschlag.id], "la quittance de l'annonce vraie est toujours la").toBeTruthy();
  });

  it("le semis est IDEMPOTENT : deux appels ne font pas quatre annonces", async () => {
    await seedeDemoAnschlaege();
    const eins = await items();
    expect(eins).toHaveLength(2);
    await seedeDemoAnschlaege();
    const zwei = await items();
    expect(zwei, "la garde `demo` n'a pas reconnu un Brett deja seme").toHaveLength(2);
    expect(zwei.map((a) => a.id)).toEqual(eins.map((a) => a.id));
  });

  it("trois appels concurrents du semis ne sement qu'une fois", async () => {
    // Hors file, les trois lisaient avant que l'un ecrive. Dans la file, le
    // deuxieme relit ce que le premier a ecrit, et la garde `demo` le renvoie.
    await Promise.all([seedeDemoAnschlaege(), seedeDemoAnschlaege(), seedeDemoAnschlaege()]);
    expect(await items()).toHaveLength(2);
  });

  it("une publication CONCURRENTE du semis n'est pas perdue (file commune)", async () => {
    const [r] = await Promise.all([
      publier("Winterdienst ab Montag"),
      seedeDemoAnschlaege(),
    ]);
    expect(r.anschlag, "la publication a ete refusee").toBeTruthy();
    const t = await titres();
    expect(t, "la publication concurrente a ete avalee par le semis").toContain("Winterdienst ab Montag");
    expect(t).toHaveLength(3);
  });

  it("le semis rend le magasin ECRIT, pas une promesse vide", async () => {
    const neu = await seedeDemoAnschlaege();
    expect(Array.isArray(neu && neu.items), "la valeur rendue n'est pas un magasin").toBe(true);
    expect(neu.items).toHaveLength(2);
    expect(await items()).toHaveLength(2);
  });

  it("il conserve les champs VOISINS du magasin, pas seulement `items`", async () => {
    // `{ ...(store || {}) }` sur une promesse ne copiait rien : tout champ
    // range a cote de `items` partait avec le reste.
    await sSet(ANSCHLAEGE_KEY, { items: [], migriert: true, version: 3 });
    const neu = await seedeDemoAnschlaege();
    expect(neu.migriert, "le drapeau de migration du legacy a ete perdu").toBe(true);
    expect(neu.version).toBe(3);
  });
});
