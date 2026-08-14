// ============================================================
//  14.08 · DÉFAUT n°144 — UN REFUS S'ANNONÇAIT COMME UNE CONFIRMATION.
//
//  MESURÉ EN PRODUCTION, TEST 44, à l'écran, dans les deux profils :
//
//    Terrain      4 `P-TEST40-Kegel` déposés sur `T12-C` au nom d'Alex
//                 Nguefack, en attente (uebergabeArt "depot").
//    Avant        Bestand & Radar : GESAMT 10 · DRAUSSEN 4 · VERFÜGBAR 6.
//    Geste        vue Mitarbeiter → « ✗ Ablehnen », Grund « Material defekt ».
//    Après        NOCH BEI MIR (0) · GESAMT 10 · DRAUSSEN 0 · VERFÜGBAR 10.
//                 Le stock, l'audit et le Verlauf : justes, tous les trois.
//
//    CE QUE LE LAGER A LU, et c'est le seul message qui lui parvient :
//
//        INFOS · « Material-Uebergabe bestaetigt »
//                 Alex Nguefack: P-TEST40-Kegel · 4 · T12-C · Zustand:
//                 einsatzbereit.
//
//  Il a reçu ZÉRO. Le « 4 » est ce qu'il a REFUSÉ. Le motif obligatoire —
//  « Material defekt » — n'apparaît pas. Le Materialwirtschaft lisait donc
//  l'exact contraire du fait, en priorité « info », et n'avait aucune raison
//  d'aller voir. Le matériel dort au Lager, réputé en service sur T12-C.
//
//  CAUSE, famille (ii) — UNE VALEUR QUE PERSONNE NE LIT.
//  `uebergabeBestaetigen` calcule pourtant tout juste : `erhalten = 0`,
//  `zurueck = 4`, `statusNachher = "abgelehnt"`, `empfangNotiz` = le motif.
//  Ces quatre valeurs existent, à trois lignes de l'appel — et le seul canal
//  qu'un humain regarde n'en lisait AUCUNE :
//      · le titre affirmait « bestaetigt » sans jamais consulter l'issue ;
//      · `menge: erhalten || alt.menge` — le `||` avale le 0 porteur de sens
//        et le remplace par la quantité totale. C'est le 0 qui EST le fait.
//
//  BALAYAGE DE FAMILLE. Le motif cherché : « un constructeur de notification
//  appelé sur plusieurs issues exclusives, à qui on ne dit pas laquelle. »
//  Le module en portait UNE occurrence — celle-ci. Ses deux frères,
//  `materialVorschlagEntschiedenNotif` et `materialRueckgabeEntschiedenNotif`,
//  reçoivent `status` et branchent titre, priorité ET motif depuis toujours.
//  Le correctif aligne le troisième sur eux ; les tests ⑦–⑨ verrouillent
//  la famille entière, pas seulement le cas réparé.
//
//  POURQUOI AUCUN BANC NE L'AVAIT VU : la suite de `repository.test.js`
//  vérifiait le stock (« tout est revenu » → 10), l'audit
//  (`uebergabe_abgelehnt`), les Mängel, la photo, l'état du retour. Cinq
//  assertions justes sur ce que la base ENREGISTRE, zéro sur ce qu'un humain
//  LIT. Le défaut vivait précisément entre le calcul et l'écran.
//
//  SOURCE DU SOLL : Wortlaut TEST 44 — « Le Mitarbeiter refuse. Il doit
//  obligatoirement fournir un Grund. Teste par exemple : Material defekt.
//  Vérifie l'état du stock et du matériel. » — et Bloc 4.1 : « acceptation
//  totale, refus, ou réception partielle documentée ». TROIS issues : une
//  notification qui n'en distingue qu'une ne documente rien.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import auto from "../../../i18n.auto.js";
import {
  materialUebergabeAnnahmeNotif,
  materialRueckgabeEntschiedenNotif,
  materialVorschlagEntschiedenNotif,
} from "../../notifications/ereignisse.js";

const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");

/** Le cas mesuré en production, aux chiffres près. */
const REFUS = () => materialUebergabeAnnahmeNotif({
  artikel: "P-TEST40-Kegel", annahme: "abgelehnt",
  menge: 0, mengeAbgelehnt: 4, baustelle: "T12-C",
  maName: "Alex Nguefack", zustand: "einsatzbereit", notiz: "Material defekt",
});

describe("n°144 · un refus se présente comme un refus", () => {
  it("① le titre ne peut plus affirmer une confirmation", () => {
    const n = REFUS();
    expect(n.titel, "le mot du fait").toMatch(/abgelehnt/i);
    expect(n.titel, "le mot du contraire").not.toMatch(/bestätigt|bestaetigt|übernommen/i);
  });

  it("② le type porte l'issue — les filtres et le routage doivent pouvoir trier", () => {
    expect(REFUS().typ).toBe("material_uebergabe_abgelehnt");
    expect(materialUebergabeAnnahmeNotif({ annahme: "teilweise", menge: 2, mengeAbgelehnt: 2 }).typ)
      .toBe("material_uebergabe_teilweise");
  });

  it("③ un refus n'est pas une information de confort", () => {
    expect(REFUS().prioritaet, "il appelle une décision").toBe("wichtig");
    expect(materialUebergabeAnnahmeNotif({ annahme: "voll", menge: 4 }).prioritaet).toBe("info");
  });

  it("④ la quantité annoncée est celle qui REVIENT, jamais celle qu'on croit reçue", () => {
    const t = REFUS().text;
    expect(t, "4 repartent au Lager").toContain("4 zurück ins Lager");
    expect(t, "rien n'a été reçu").not.toMatch(/·\s4\s·/);
  });

  it("⑤ le 0 survit au trajet — c'est lui, le fait", () => {
    // Le piège d'origine : `erhalten || gesamt`. Toute quantité d'une issue
    // doit traverser sans repli, sinon 0 redevient « tout ».
    expect(REPO, "plus de repli sur la quantité totale")
      .not.toMatch(/menge: erhalten \|\| alt\.menge/);
    expect(REPO, "les deux quantités partent, telles quelles")
      .toMatch(/menge: erhalten, mengeAbgelehnt: zurueck/);
  });

  it("⑥ le motif obligatoire à l'entrée voyage jusqu'à la sortie", () => {
    // Exiger un Grund puis le perdre en route, c'est ne pas l'avoir exigé.
    expect(REFUS().text).toContain("Material defekt");
    expect(REPO).toMatch(/notiz: annahme === "voll" \? null : neu\.empfangNotiz/);
    expect(REPO, "l'issue elle-même est transmise").toMatch(/materialUebergabeAnnahmeNotif\(\{[\s\S]{0,120}annahme,/);
  });
});

describe("n°144 · la famille — une décision se notifie AVEC son issue", () => {
  // Trois constructeurs, trois décisions à deux issues au moins. Aucun ne peut
  // annoncer le refus avec les mots de l'acceptation.
  const COUPLES = [
    ["Übergabe",
      materialUebergabeAnnahmeNotif({ artikel: "X", annahme: "voll", menge: 4 }),
      materialUebergabeAnnahmeNotif({ artikel: "X", annahme: "abgelehnt", mengeAbgelehnt: 4, notiz: "defekt" })],
    ["Rückgabe",
      materialRueckgabeEntschiedenNotif("ma-1", { artikel: "X", status: "akzeptiert" }),
      materialRueckgabeEntschiedenNotif("ma-1", { artikel: "X", status: "abgelehnt", notiz: "unvollständig" })],
    ["Vorschlag",
      materialVorschlagEntschiedenNotif({ titel: "X", status: "akzeptiert" }),
      materialVorschlagEntschiedenNotif({ titel: "X", status: "abgelehnt", notiz: "nicht nötig" })],
  ];

  it("⑦ oui et non ne portent jamais le même titre", () => {
    for (const [nom, oui, non] of COUPLES)
      expect(non.titel, nom).not.toBe(oui.titel);
  });

  it("⑧ le titre d'un refus se lit comme un refus", () => {
    for (const [nom, , non] of COUPLES) {
      expect(non.titel, `${nom} : le mot du fait`).toMatch(/abgelehnt|nicht akzeptiert/i);
      expect(non.titel, `${nom} : le mot du contraire`)
        .not.toMatch(/\b(bestätigt|bestaetigt|übernommen)\b/i);
    }
  });

  it("⑨ un refus dit POURQUOI — le motif accompagne toujours le non", () => {
    for (const [nom, , non] of COUPLES)
      expect(non.text, `${nom} : sans le motif, le refus est muet`)
        .toMatch(/defekt|unvollständig|nicht nötig/);
  });
});

describe("n°144 · ce qui marchait déjà, et qui ne bouge pas", () => {
  it("⑩ une acceptation totale garde son type et son texte d'origine", () => {
    const n = materialUebergabeAnnahmeNotif({ artikel: "GMSR", maName: "Daniel", menge: 4, baustelle: "Hamburg" });
    expect(n.typ, "les écrans qui filtrent dessus ne bougent pas").toBe("material_uebergabe_bestaetigt");
    expect(n.an).toBe("dispo:material");
    expect(n.ziel).toEqual({ view: "material" });
    expect(n.text).toBe("Daniel: GMSR · 4 · Hamburg.");
  });

  it("⑪ sans quantité, aucun « ? » ne s'invite dans une acceptation", () => {
    expect(materialUebergabeAnnahmeNotif({ artikel: "GMSR", maName: "Daniel" }).text)
      .toBe("Daniel: GMSR.");
  });

  it("⑫ une réception partielle nomme les DEUX quantités", () => {
    const t = materialUebergabeAnnahmeNotif({ artikel: "X", annahme: "teilweise",
      menge: 2, mengeAbgelehnt: 2, notiz: "eine Palette fehlt" }).text;
    expect(t).toContain("2 angenommen, 2 zurück ins Lager");
    expect(t).toContain("eine Palette fehlt");
  });

  it("⑬ le titre allemand s'écrit en allemand — plus de translittération ASCII", () => {
    for (const annahme of ["voll", "teilweise", "abgelehnt"])
      expect(materialUebergabeAnnahmeNotif({ annahme, menge: 1, mengeAbgelehnt: 1 }).titel)
        .toContain("Material-Übergabe");
  });

  it("⑭ les trois titres se lisent dans les cinq langues", () => {
    // `NotificationCenter` rend `tt(n.titel)` : un titre sans traduction reste
    // en allemand chez les cinq autres. L'ancien — « Material-Uebergabe
    // bestaetigt » — n'était dans aucune des cinq.
    for (const annahme of ["voll", "teilweise", "abgelehnt"]) {
      const titel = materialUebergabeAnnahmeNotif({ annahme, menge: 1, mengeAbgelehnt: 1 }).titel;
      for (const lg of ["fr", "en", "tr", "pl", "ro"])
        expect(auto[lg], `${lg} · ${titel}`).toHaveProperty(titel);
    }
  });
});
