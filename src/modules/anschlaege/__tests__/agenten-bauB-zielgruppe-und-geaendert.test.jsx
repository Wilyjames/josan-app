// ============================================================
//  RONDE ABC · CONSTRUCTION — « ✎ CHANGE AUSSI LA ZIELGRUPPE » et
//  « ✎ GEÄNDERT AM … CÔTÉ MITARBEITER » (liste B).
//
//  CE QUI ÉTAIT MESURÉ.
//   ① Le panneau ✎ de la ronde 7 corrigeait le titre, le texte et la date, et
//     laissait la CIBLE gravée. Un avis parti à « alle » au lieu de « sakra »
//     ne pouvait se restreindre que par ✕ + republication — c'est-à-dire en
//     jetant les accusés de lecture déjà donnés, précisément le tort que ✎
//     avait été construit pour réparer. La porte du repository, elle, acceptait
//     déjà `zielgruppe` (repository.js l.111) et le traçait
//     (`zielgruppeVorher` / `zielgruppeNachher`) : le champ manquait à
//     L'ÉCRAN, donc la valeur n'avait aucun producteur.
//   ② La marque « ✎ Geändert am … » n'existait que côté Disposition. Elle
//     manquait exactement là où elle compte : chez celui qui a signé. Un homme
//     ayant coché « gelesen & verstanden » sur « … am Freitag » lisait
//     « … am Samstag » sans qu'une ligne lui dise que le texte avait bougé
//     APRÈS sa signature — et sa signature, elle, était toujours là.
//
//  DOCTRINE TENUE : les signatures de ceux qui SORTENT de la cible sont
//  GARDÉES. Une signature date un fait — cet homme a lu cet avis ce jour-là —
//  et un fait ne s'efface pas parce que la cible a changé.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { anschlaegeRepository, LESUNGEN_KEY } from "../repository.js";
import { anschlaegeFuer, leserTokens, hatGelesen } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setVerlaufAkteur({ name: "Chefin", rolle: "chefin" });
});

const eintraege = async (aktion) =>
  (await verlaufListe("anschlaege")).filter((e) => e.aktion === aktion);

async function aushangFuerAlle() {
  const r = await anschlaegeRepository.erstellen({
    titel: "Sicherheitsunterweisung", text: "PSA-Pflicht ab Montag",
    zielgruppe: "alle", von: "Chefin", vonRolle: "chefin",
  });
  const id = r.anschlag.id;
  await anschlaegeRepository.alsGelesen({ id, leserId: "dorian-hellmann" });
  await anschlaegeRepository.alsGelesen({ id, leserId: "erika-bauer" });
  return id;
}

// ------------------------------------------------------------
//  ① LA CIBLE SE CORRIGE — SANS PERDRE UNE SEULE SIGNATURE
// ------------------------------------------------------------
describe("ANSCHLÄGE · ABC ① — ✎ change la Zielgruppe", () => {
  it("MESURE DU TORT : restreindre la cible voulait dire republier, donc zéro signature", async () => {
    const id = await aushangFuerAlle();
    await anschlaegeRepository.loeschen({ id, von: "Chefin", grund: "Aushang ist veraltet" });
    const neu = await anschlaegeRepository.erstellen({ titel: "Sicherheitsunterweisung",
      zielgruppe: ["sakra"], von: "Chefin" });
    const les = await sGet(LESUNGEN_KEY, {});
    expect(Object.keys(les[neu.anschlag.id] || {}).length,
      "voilà ce que coûtait une cible mal cochée").toBe(0);
  });

  it("LA PORTE change la cible et garde l'id — donc les accusés", async () => {
    const id = await aushangFuerAlle();
    const r = await anschlaegeRepository.aendern({ id, zielgruppe: ["sakra"],
      von: "Chefin", vonRolle: "chefin", grund: "Betrifft nur die Sakras" });
    expect(r.anschlag.zielgruppe).toEqual(["sakra"]);
    expect(r.anschlag.id).toBe(id);
    expect(r.anschlag.titel, "le titre ne bouge pas quand on ne le touche pas")
      .toBe("Sicherheitsunterweisung");
    const les = await sGet(LESUNGEN_KEY, {});
    expect(Object.keys(les[id]).length, "deux signatures avant, deux après").toBe(2);
  });

  it("CELUI QUI SORT DE LA CIBLE GARDE SA SIGNATURE — elle date un fait", async () => {
    const id = await aushangFuerAlle();
    await anschlaegeRepository.aendern({ id, zielgruppe: ["sakra"],
      von: "Chefin", vonRolle: "chefin", grund: "Betrifft nur die Sakras" });
    const store = await anschlaegeRepository.list();
    const les = await sGet(LESUNGEN_KEY, {});
    // Dorian n'est pas Sakra : l'avis quitte son écran…
    const fuerDaniel = anschlaegeFuer(store, leserTokens({ istSakra: false }));
    expect(fuerDaniel.map((a) => a.id)).not.toContain(id);
    // …et sa lecture du 4 septembre reste vraie, et lisible.
    expect(hatGelesen(les, id, "dorian-hellmann"),
      "on n'efface pas la preuve qu'un homme a lu").toBe(true);
    // Le Sakra, lui, le voit toujours.
    expect(anschlaegeFuer(store, leserTokens({ istSakra: true })).map((a) => a.id)).toContain(id);
  });

  it("LA TRACE (n°158) porte la cible AVANT → APRÈS, le motif et le rôle", async () => {
    const id = await aushangFuerAlle();
    await anschlaegeRepository.aendern({ id, zielgruppe: ["sakra"],
      von: "Chefin", vonRolle: "chefin", grund: "Betrifft nur die Sakras" });
    const [e] = await eintraege("anschlag_geaendert");
    expect(e.ref).toBe(id);
    expect(e.grund).toBe("Betrifft nur die Sakras");
    expect(e.rolle).toBe("chefin");
    expect(e.details.zielgruppeVorher).toBe("alle");
    expect(e.details.zielgruppeNachher).toEqual(["sakra"]);
    expect(e.details.unterschriften).toBe(2);
    expect(e.details.signaturenBehalten).toBe(true);
  });

  it("LE MOTIF EST PFLICHT — un refus ne change NI la cible NI rien d'autre", async () => {
    const id = await aushangFuerAlle();
    await expect(anschlaegeRepository.aendern({ id, zielgruppe: ["sakra"], grund: "  " }))
      .rejects.toThrow(/Begründung/);
    const store = await anschlaegeRepository.list();
    expect(store.items.find((a) => a.id === id).zielgruppe).toBe("alle");
    expect(await eintraege("anschlag_geaendert")).toEqual([]);
  });

  it("NE PAS TOUCHER À LA CIBLE la laisse telle quelle (`undefined` n'est pas « alle »)", async () => {
    const id = await aushangFuerAlle();
    await anschlaegeRepository.aendern({ id, zielgruppe: ["sakra"], grund: "erst einschränken" });
    const r = await anschlaegeRepository.aendern({ id, titel: "Sicherheitsunterweisung II",
      grund: "nur der Titel" });
    expect(r.anschlag.zielgruppe, "une correction de titre n'élargit pas la cible")
      .toEqual(["sakra"]);
  });
});

// ------------------------------------------------------------
//  L'ÉCRAN DE LA DISPOSITION — le champ existe DANS le panneau ✎
// ------------------------------------------------------------
describe("ANSCHLÄGE · ABC — le panneau ✎ offre la Zielgruppe", () => {
  const quelle = readFileSync(new URL("../components/SchwarzesBrett.jsx", import.meta.url), "utf8");
  const panneau = quelle.slice(quelle.indexOf("an-form no-print an-bearb"),
    quelle.indexOf("Änderung speichern"));

  it("le <select> de la correction est lié à `bearb.zielgruppe`", () => {
    expect(panneau).toContain("bearb.zielgruppe");
    expect(panneau).toContain("ZIELGRUPPEN.map");
  });

  it("c'est LA MÊME liste que la création — jamais deux listes de cibles", () => {
    // Deux `<select>` bâtis sur la même constante : celui de la publication,
    // celui de la correction.
    expect(quelle.match(/ZIELGRUPPEN\.map/g) || []).toHaveLength(2);
  });
});

// ------------------------------------------------------------
//  ② LA MARQUE CÔTÉ MITARBEITER
// ------------------------------------------------------------
const zustand = {
  liste: [], lesungen: {}, ungelesen: 0, leserId: "dorian-hellmann",
};
vi.mock("../hooks.js", () => ({
  useAnschlaege: () => ({
    laedt: false,
    liste: zustand.liste,
    lesungen: zustand.lesungen,
    ungelesen: zustand.ungelesen,
    leserId: zustand.leserId,
    hatGelesen: (id) => !!((zustand.lesungen[id] || {})[zustand.leserId]),
    bilanz: () => ({ gelesen: 0, gesamt: 0 }),
    offeneLeser: () => [],
    erstellen: async () => {}, loeschen: async () => {}, alsGelesen: async () => {},
    aendern: async () => {}, lesungZuruecknehmen: async () => {}, erinnern: async () => {},
  }),
}));
const { default: MaAnschlaege } = await import("../components/MaAnschlaege.jsx");

const avis = (extra = {}) => ({ id: "a1", titel: "Sicherheitsunterweisung",
  text: "PSA-Pflicht ab Montag", von: "Chefin", zielgruppe: "alle", ...extra });

describe("ANSCHLÄGE · ABC ② — « ✎ Geändert am … » chez le Mitarbeiter", () => {
  it("SANS CORRECTION : aucune marque — on n'inquiète personne pour rien", () => {
    zustand.liste = [avis()];
    zustand.lesungen = {};
    const html = renderToStaticMarkup(<MaAnschlaege me={{ id: "dorian-hellmann" }} />);
    expect(html).toContain("Sicherheitsunterweisung");
    expect(html).not.toContain("an-geaendert");
  });

  it("APRÈS CORRECTION : la date, l'auteur ET LE MOTIF, chez celui qui a signé", () => {
    zustand.liste = [avis({ geaendertAm: "2026-09-04T09:12:00.000Z",
      geaendertVon: "Chefin", geaendertGrund: "Falscher Wochentag" })];
    zustand.lesungen = {};
    const html = renderToStaticMarkup(<MaAnschlaege me={{ id: "dorian-hellmann" }} />);
    expect(html).toContain("an-geaendert");
    expect(html).toContain("04.09.2026");
    expect(html).toContain("Chefin");
    expect(html, "le motif répond à la seule question qui vaille").toContain("Falscher Wochentag");
  });

  it("CHANGÉ APRÈS MA SIGNATURE : la marque le DIT, et pas quand c'est faux", () => {
    const a = avis({ geaendertAm: "2026-09-04T09:12:00.000Z", geaendertVon: "Chefin" });
    // ① le texte a bougé APRÈS ma confirmation → l'avis est signalé
    zustand.liste = [a];
    zustand.lesungen = { a1: { "dorian-hellmann": "2026-09-03T08:00:00.000Z" } };
    const nach = renderToStaticMarkup(<MaAnschlaege me={{ id: "dorian-hellmann" }} />);
    expect(nach).toContain("wchip red");
    // ② j'ai signé APRÈS la correction → rien à signaler
    zustand.lesungen = { a1: { "dorian-hellmann": "2026-09-05T08:00:00.000Z" } };
    const vor = renderToStaticMarkup(<MaAnschlaege me={{ id: "dorian-hellmann" }} />);
    expect(vor).toContain("an-geaendert");
    expect(vor, "une alerte fausse est pire que pas d'alerte").not.toContain("wchip red");
  });
});
