// ============================================================
//  29.08 · DÉFAUT n°391 — LA BOÎTE QUI EFFACE UN ARTICLE NE DISAIT PAS
//  LEQUEL, NI CE QU'IL EMPORTAIT.
//
//  MESURÉ EN PRODUCTION (K-0075, tick de mesure du 28.08, profil
//  Administrator, LECTURE SEULE — `Abbrechen`, jamais `OK`) :
//  Material → Bestand & Radar → « INVENTAR – LAGERBESTAND (25) », corbeille
//  de la ligne `P-TEST40-Kegel`. La modale rendait EXACTEMENT :
//
//      titre : « Artikel wirklich aus dem Inventar entfernen? »
//      texte : —            détail : —            saisie : —
//      boutons : « Abbrechen »  ·  « OK, löschen »
//
//  Vingt-cinq lignes, vingt-cinq corbeilles identiques, et rien dans la boîte
//  pour dire LAQUELLE. Ni le nom, ni le stock, ni ce qui part avec.
//
//  CAUSE AU CODE — `App.jsx#invLoeschen` n'appelait `frage()` qu'avec un
//  `titel`. Le composant `Bestaetigen` porte `text` et `details` depuis le
//  premier jour : la boîte ne POUVAIT pas nommer sa cible, quel que soit
//  l'écran qui l'ouvre.
//
//  CE QUE LE GESTE EMPORTE VRAIMENT (`repository.inventarLoeschen`) :
//  l'article, TOUTES ses `bewegungen`, TOUTES ses `rueckgaben` — et, pour un
//  article de Stammdaten, une pierre tombale qui l'empêche d'être re-semé.
//  Rien de tout cela n'était annoncé.
//
//  SOURCE DU SOLL — jamais l'implémentation mesurée :
//    · `components/Bestaetigen.jsx`, en-tête : la boîte de la maison existe
//      pour « nommer l'objet » et « lister ce qui disparaît » ;
//    · n°261 (18.08) : « la portée d'un geste destructeur se calcule et
//      s'annonce AVANT la confirmation » — payé sur le storno d'une position,
//      jamais sur cette porte-ci ;
//    · la convention est déjà écrite ailleurs dans le MÊME écran : la
//      suppression d'une position de plan nomme l'article ET la Baustelle
//      (`Position entfernen?` → `${v.name} · ${v.baustelle}`), celle d'une
//      Baustelle nomme sa cible et énumère sa cascade.
//
//  REFUS MOTIVÉ — la boîte ne réclame PAS de mot à taper (`wort`). Ce qui a
//  été mesuré, c'est une boîte MUETTE, pas une garde trop faible : durcir le
//  geste au passage renchérirait une opération d'entrepôt courante sans
//  qu'aucune mesure ne le demande. La boîte parle ; la force de la garde
//  reste ce qu'elle était.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { artikelLoeschreichweite } from "../logic.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";

const A = "a-kegel";
const KEGEL = { id: A, name: "P-TEST40-Kegel", bestand: 10, mindest: 2,
  einheit: "Stk", kategorie: "absperrung", preis: 12 };

const AUS = (id, menge, baustelle, empfaenger, ts) => ({ id, artikelId: A, typ: "ausgabe",
  menge, baustelle, empfaenger, ts });

// ============================================================
//  UNIT — la portée se calcule, et elle nomme
// ============================================================
describe("n391 UNIT — la portée d'une suppression d'article d'inventaire", () => {
  it("① elle nomme l'article et son stock — ce que la boîte taisait", () => {
    const r = artikelLoeschreichweite(KEGEL, { bewegungen: [], rueckgaben: [] });
    expect(r.name, "le nom de la ligne cliquée").toBe("P-TEST40-Kegel");
    expect(r.bestand).toBe(10);
    expect(r.einheit).toBe("Stk");
    expect(r.bewegungen).toBe(0);
    expect(r.rueckgaben).toBe(0);
  });

  it("② elle compte les écritures qui partent avec l'article", () => {
    const r = artikelLoeschreichweite(KEGEL, {
      bewegungen: [AUS("b1", 3, "T12-B", "Pezun Kufof", "2026-08-20T08:00:00Z"),
        AUS("b2", 1, "T12-C", "Fafones Sukava", "2026-08-21T08:00:00Z"),
        { id: "b-fremd", artikelId: "autre", typ: "ausgabe", menge: 9, baustelle: "T12-B" }],
      rueckgaben: [{ id: "r1", artikelId: A, status: "pruefung" },
        { id: "r2", artikelId: A, status: "angenommen" },
        { id: "r-fremd", artikelId: "autre", status: "pruefung" }],
    });
    expect(r.bewegungen, "deux mouvements de CET article — jamais celui du voisin").toBe(2);
    expect(r.rueckgaben, "les deux retours de CET article").toBe(2);
    expect(r.offeneRueckgaben, "dont un que la porte de contrôle n'a pas encore tranché").toBe(1);
  });

  it("③ elle dit ce qui est encore DEHORS, et chez quel chantier", () => {
    const r = artikelLoeschreichweite(KEGEL, {
      bewegungen: [AUS("b1", 3, "T12-B", "Pezun Kufof", "2026-08-20T08:00:00Z"),
        AUS("b2", 1, "T12-C", "Fafones Sukava", "2026-08-21T08:00:00Z")],
    });
    expect(r.draussen, "3 + 1 = ce qui n'est pas rentré").toBe(4);
    expect(r.baustellen.map((b) => b.baustelle)).toEqual(["T12-B", "T12-C"]);
    expect(r.baustellen.map((b) => b.menge)).toEqual([3, 1]);
  });

  it("④ un article de Stammdaten annonce sa pierre tombale — il ne reviendra pas", () => {
    expect(artikelLoeschreichweite({ ...KEGEL, id: "std-kegel" }, {}).stammdatum,
      "l'identifiant `std-` suffit, comme au magasin").toBe(true);
    expect(artikelLoeschreichweite({ ...KEGEL, stammdatum: true }, {}).stammdatum).toBe(true);
    expect(artikelLoeschreichweite(KEGEL, {}).stammdatum,
      "un article saisi à la main, lui, peut être re-créé").toBe(false);
  });

  it("⑤ elle ne se casse pas sur un article vide — la boîte doit s'ouvrir quand même", () => {
    const r = artikelLoeschreichweite(null, {});
    expect(r.name).toBe("");
    expect(r.bestand).toBe(0);
    expect(r.bewegungen).toBe(0);
    expect(r.baustellen).toEqual([]);
  });
});

// ============================================================
//  KETTE — avec le VRAI magasin : ce qui est annoncé est ce qui disparaît
// ============================================================
describe("n391 KETTE — repository → annonce → repository", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    resetNotifications();
    MEM[MATERIAL_KEY] = {
      inventar: [KEGEL, { id: "a-voisin", name: "P-TEST40-Bake", bestand: 4, kategorie: "absperrung" }],
      bewegungen: [], rueckgaben: [], vorschlagEntscheidungen: {}, audit: [],
    };
  });

  const zweiAusgaben = async () => {
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe", baustelle: "T12-B",
      menge: 3, wer: "Kampagne", empfaenger: "Pezun Kufof", empfaengerGeplant: false,
      abweichungGrund: "P-N391 Kampagnenkontrolle", zustand: "einsatzbereit" });
    await materialRepository.bewegungBuchen({ artikelId: "a-voisin", typ: "ausgabe", baustelle: "T12-B",
      menge: 1, wer: "Kampagne", empfaenger: "Fafones Sukava", empfaengerGeplant: false,
      abweichungGrund: "P-N391 Kampagnenkontrolle", zustand: "einsatzbereit" });
    return materialRepository.uebersicht();
  };

  it("⑥ AMONT — ce que le magasin porte, l'annonce le dit", async () => {
    const u = await zweiAusgaben();
    const r = artikelLoeschreichweite(u.inventar.find((a) => a.id === A),
      { bewegungen: u.bewegungen, rueckgaben: u.rueckgaben });
    expect(r.name).toBe("P-TEST40-Kegel");
    expect(r.bewegungen, "une seule écriture est à lui").toBe(1);
    expect(r.draussen, "et 3 pièces sont chez T12-B").toBe(3);
    expect(r.baustellen).toEqual([{ baustelle: "T12-B", menge: 3 }]);
  });

  it("⑦ AVAL — ce qui est annoncé est EXACTEMENT ce que le magasin efface", async () => {
    const u = await zweiAusgaben();
    const annonce = artikelLoeschreichweite(u.inventar.find((a) => a.id === A),
      { bewegungen: u.bewegungen, rueckgaben: u.rueckgaben });

    await materialRepository.inventarLoeschen(A, "Artikel wird nicht mehr geführt");
    const nach = await materialRepository.uebersicht();

    // (le magasin sème ses Stammdaten à la lecture — on juge NOS deux articles)
    expect(nach.inventar.some((a) => a.id === A), "l'article annoncé part").toBe(false);
    expect(nach.inventar.some((a) => a.id === "a-voisin"), "le voisin reste").toBe(true);
    expect(u.bewegungen.length - nach.bewegungen.length,
      "ni plus, ni moins de mouvements que ce que la boîte annonçait")
      .toBe(annonce.bewegungen);
    expect(nach.bewegungen.every((b) => b.artikelId !== A)).toBe(true);
  });

  it("⑧ CONTRE-ÉPREUVE — l'annonce du voisin ne parle jamais de la cible", async () => {
    const u = await zweiAusgaben();
    const r = artikelLoeschreichweite(u.inventar.find((a) => a.id === "a-voisin"),
      { bewegungen: u.bewegungen, rueckgaben: u.rueckgaben });
    expect(r.name, "deux corbeilles voisines, deux annonces différentes").toBe("P-TEST40-Bake");
    expect(r.bewegungen).toBe(1);
    expect(r.draussen).toBe(1);
  });
});

// ============================================================
//  L'ÉCRAN — la boîte écrit sa cible et sa portée avant le geste
// ============================================================
describe("n391 — ce que la boîte doit écrire avant le geste", () => {
  const SRC = path.resolve(process.cwd(), "src");
  const APP = fs.readFileSync(path.join(SRC, "legacy/App.jsx"), "utf8");

  const HANDLER = (() => {
    const d = APP.indexOf("const invLoeschen=async");
    const suite = APP.indexOf("\n  const ", d + 10);
    return APP.slice(d, suite > 0 ? suite : d + 4000);
  })();

  it("⑨ la portée est calculée AVANT la question, pas après", () => {
    const iPortee = HANDLER.indexOf("artikelLoeschreichweite(");
    const iFrage = HANDLER.indexOf("frage(");
    expect(iPortee, "la règle est appelée").toBeGreaterThan(-1);
    expect(iFrage).toBeGreaterThan(iPortee);
  });

  it("⑩ la boîte NOMME sa cible et son stock", () => {
    expect(HANDLER, "le nom de l'article dans le texte de la boîte").toMatch(/text:[^;]*\.name/);
    expect(HANDLER, "et son stock").toMatch(/\.bestand/);
  });

  it("⑪ elle énumère ce que l'article emporte : mouvements, retours, ce qui est dehors", () => {
    expect(HANDLER).toMatch(/details:/);
    expect(HANDLER, "les mouvements").toMatch(/\.bewegungen/);
    expect(HANDLER, "les retours").toMatch(/\.rueckgaben/);
    expect(HANDLER, "ce qui n'est pas rentré").toMatch(/\.draussen/);
    expect(HANDLER, "l'irréversibilité reste écrite").toMatch(/Backup/);
  });

  it("⑫ la corbeille passe l'ARTICLE, pas un identifiant nu — sinon rien à nommer", () => {
    expect(APP).toMatch(/onClick=\{\(\)=>invLoeschen\(a\)\}/);
  });
});
