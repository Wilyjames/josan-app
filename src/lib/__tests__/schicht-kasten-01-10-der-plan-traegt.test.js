// ============================================================
//  01.10.2026 · le propriétaire — « le maxi de details doivent etre deja sur le
//  baustelle kaste...et ce n est que les informations complementaire qui
//  doivent figurer dans le schichtdetail ».
//
//  ÉTAGE UNIT : le matériel du Nachweis se lit dans le plan du Kasten, le
//  Kopf prend l'A-Nummer du plan, et le statut posé à la main survit à
//  l'aller-retour du magasin.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  artikelAusName, materialAusPlan, nachweisMaterial, planStatusSetzen,
  kopfMitPlan, nachweisNormalisieren, vorschauStatusAmTag,
} from "../nachweis.js";

const tag = (datum, ...mat) => ({ datum, mat });

describe("le nom planifié retrouve l'article des manuels", () => {
  it("les noms usuels du plan tombent sur leur article, un nom inconnu reste texte", () => {
    expect(artikelAusName("Sh2-Scheiben")).toBe("sh2");
    expect(artikelAusName("Sh 2")).toBe("sh2");
    expect(artikelAusName("GSM-R Funkgerät")).toBe("gsmr");
    expect(artikelAusName("Feste Absperrung")).toBe("fa");
    expect(artikelAusName("Warnsignalgeber")).toBe("wgh");
    expect(artikelAusName("Warngeber")).toBe("warngeber");
    expect(artikelAusName("Handeinschalter")).toBe("handeinschalter");
    expect(artikelAusName("Warnweste"), "un nom hors catalogue n'est pas deviné").toBe("");
    expect(artikelAusName("irgendwas", "eg"), "l'identifiant posé gagne").toBe("eg");
  });
});

describe("la commande du Nachweis est faite des jours du plan", () => {
  it("des jours qui se suivent font UNE commande, sa quantité est la plus grande", () => {
    const z = materialAusPlan([
      tag("2026-09-07", { name: "Sh2", menge: "4" }),
      tag("2026-09-08", { name: "Sh2", menge: "6" }),
      tag("2026-09-09", { name: "Sh2", menge: "5" }),
    ]);
    expect(z).toEqual([{ artikel: "sh2", menge: 6, einheit: "st", von: "2026-09-07", bis: "2026-09-09",
      modus: "aufenthalt", quelle: "plan", name: "Sh2" }]);
    expect(vorschauStatusAmTag(z[0], "2026-09-07")).toBe("Aufbau");
    expect(vorschauStatusAmTag(z[0], "2026-09-08")).toBe("Vorhaltung");
    expect(vorschauStatusAmTag(z[0], "2026-09-09")).toBe("Abbau");
  });

  it("un trou dans les jours ouvre une seconde commande ; un jour seul est « Aufbau und Abbau »", () => {
    const z = materialAusPlan([
      tag("2026-09-07", { name: "Sh2", menge: "4" }),
      tag("2026-09-09", { name: "Sh2", menge: "4" }),
    ]);
    expect(z.map((x) => [x.von, x.bis])).toEqual([["2026-09-07", "2026-09-07"], ["2026-09-09", "2026-09-09"]]);
    expect(vorschauStatusAmTag(z[1], "2026-09-09")).toBe("Aufbau und Abbau");
  });

  it("le dimanche ne coupe pas un chantier qui continue la semaine suivante", () => {
    const z = materialAusPlan([
      tag("2026-09-13", { name: "GSM-R", menge: "2" }),
      tag("2026-09-14", { name: "GSM-R", menge: "2" }),
    ]);
    expect(z).toHaveLength(1);
    expect([z[0].von, z[0].bis]).toEqual(["2026-09-13", "2026-09-14"]);
  });

  it("un article hors catalogue garde son nom, une quantité absente reste absente", () => {
    const z = materialAusPlan([tag("2026-09-07", { name: "Warnweste", menge: "" })]);
    expect(z[0].artikel).toBe("Warnweste");
    expect(z[0].menge, "une quantité inconnue n'est pas zéro").toBeUndefined();
    expect(materialAusPlan([]), "rien de planifié : une liste vide").toEqual([]);
  });
});

describe("la liste imprimée : le plan d'abord, l'ancienne saisie ensuite", () => {
  const plan = materialAusPlan([tag("2026-09-07", { name: "Sh2", menge: "4" }), tag("2026-09-08", { name: "Sh2", menge: "4" })]);
  it("une ligne saisie autrefois pour un article que le plan porte ne se double pas", () => {
    const nw = { material: [{ artikel: "sh2", menge: 9 }, { artikel: "eg", menge: 1 }] };
    const l = nachweisMaterial(nw, plan);
    expect(l.map((x) => [x.artikel, x.quelle])).toEqual([["sh2", "plan"], ["eg", "schicht"]]);
    expect(l[1].index, "l'ancienne ligne garde sa place dans le magasin").toBe(1);
  });

  it("le statut posé au Kasten prime sur la déduction, et survit à la normalisation", () => {
    const nw = planStatusSetzen(null, "sh2", "2026-09-08", "Abbau");
    expect(nachweisNormalisieren(nw)).toEqual({ planStatus: { sh2: { "2026-09-08": "Abbau" } } });
    const l = nachweisMaterial(nw, plan);
    expect(vorschauStatusAmTag(l[0], "2026-09-08")).toBe("Abbau");
    expect(nachweisNormalisieren(planStatusSetzen(nw, "sh2", "2026-09-08", "")), "retiré, rien ne reste").toBeNull();
    expect(() => planStatusSetzen(null, "sh2", "kein-datum", "Abbau")).toThrow();
    // 01.10.2026, le propriétaire : « dans le schicht detail nous devons pouvoir
    // ajouter nous meme les statuts que nous voulons..pas seulement choisir
    // parmis une liste predefinie ». « Irgendwas » n est donc plus refuse :
    // c est un statut que la maison ecrit, et il se pose.
    expect(nachweisNormalisieren(planStatusSetzen(nw, "sh2", "2026-09-08", "Irgendwas")).planStatus["sh2"])
      .toEqual({ "2026-09-08": "Irgendwas" });
    // ce qui reste refuse, c est un statut que PERSONNE n a ecrit
    expect(() => planStatusSetzen(null, "sh2", "2026-09-08", "   ")).toThrow();
  });
});

describe("le Kopf prend l'A-Nummer du plan", () => {
  it("le plan donne l'A-Nummer, le Kasten complète les autres numéros", () => {
    const k = kopfMitPlan({ kopf: { anr: "ALT", sapIh: "123", ort: "Strecke 4010" } }, { anr: "A-2291", ort: "KL Hbf" });
    expect(k).toEqual({ anr: "A-2291", sapIh: "123", ort: "Strecke 4010" });
    expect(kopfMitPlan(null, { anr: "", ort: "KL Hbf" })).toEqual({ ort: "KL Hbf" });
  });
});
