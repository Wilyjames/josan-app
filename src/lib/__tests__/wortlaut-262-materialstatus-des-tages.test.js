// ============================================================
//  Wortlaut 262 (30.09.2026) — LE STATUT DU MATÉRIEL SE SAISIT DANS LE PANNEAU
//  DE PLANIFICATION ET RESSORT DANS LE LEISTUNGSNACHWEIS.
//
//  le propriétaire : « le statut des materiel est ce dans le schicht detail? ( abbau ,
//  aufbau ,vorhalten) usw... la precision du statut c est pour les FA( Feste
//  absperrung) , ATWS, sh2 Scheiben , Lf signae , EL6 , TD( Technische
//  Detektion) ..du coup dans le pannel du wochen plannung lorsqu on programme
//  ces materiaux on doit pouvoir mettre le statut du materiel et cela doit
//  ressortir dans les LN ».
//
//  DEUX ÉTAGES. UNIT : le normaliseur (`statusProTagLesen`, `materialZeile-
//  Normalisieren`), le setter (`materialStatusSetzen`) et la règle du jour
//  (`materialStatusAmTag`) : le statut POSÉ prime, la déduction des manuels
//  reste quand rien n'est posé, rien ne s'invente. KETTE : une commande dans le
//  Kasten, un statut posé, le round-trip pack/unpack de la semaine, et la
//  remarque de la ligne de la Sakra telle que le moteur l'écrira.
//  Fixtures inventées, aucune donnée personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { MATERIAL_STATUS, MATERIAL_STATI, MATERIAL_STATUS_MAX, statusVon, statusProTagLesen, bestellungLesen, materialStatusAmTag, bemerkungBefund } from "../lnwMaterial.js";
import { materialZeileNormalisieren, materialSetzen, materialStatusSetzen, nachweisNormalisieren, vorschauStatusAmTag, feldErklaerung } from "../nachweis.js";
import { packWeek, unpackWeek } from "../woche.js";

const bestellung = () => ({ artikel: "sh2", menge: 2, von: "2026-10-05", bis: "2026-10-07", modus: "aufenthalt" });

describe("Wortlaut 262 · UNIT — un statut posé, ou rien", () => {
  // 01.10.2026, le propriétaire : « dans le schicht detail nous devons pouvoir ajouter
  // nous meme les statuts que nous voulons..pas seulement choisir parmis une
  // liste predefinie ». Cette lecture disait l'inverse, et elle avait raison
  // jusqu'a cette phrase : elle est reecrite, pas supprimee.
  it("statusVon garde les quatre des manuels ET accepte un statut ecrit par la maison", () => {
    for (const s of MATERIAL_STATI) expect(statusVon(s)).toBe(s);
    expect(MATERIAL_STATI, "les quatre des manuels ne bougent pas")
      .toEqual(["Aufbau", "Vorhaltung", "Abbau", "Aufbau und Abbau"]);

    // la casse se replie SUR LES QUATRE : qui tape « aufbau » veut dire « Aufbau »,
    // et la liste de l'ecran ne doit pas finir par proposer les deux.
    expect(statusVon("aufbau")).toBe("Aufbau");
    expect(statusVon("  AUFBAU UND ABBAU  ")).toBe("Aufbau und Abbau");

    // un statut de la maison garde EXACTEMENT son ecriture
    expect(statusVon("Vorhalten")).toBe("Vorhalten");
    expect(statusVon("Lager")).toBe("Lager");
    expect(statusVon("Teilabbau Gleis 3")).toBe("Teilabbau Gleis 3");

    // les espaces interieurs se replient : « Auf  bau » et « Auf bau » sont le
    // meme statut, sinon la liste en porterait deux qui se ressemblent.
    expect(statusVon("Auf  bau")).toBe("Auf bau");

    // ce que PERSONNE n'a ecrit reste vide : la porte n'est pas tombee, elle a
    // change de critere. Ce n'est plus « est-ce l'un des quatre », c'est
    // « quelqu'un l'a-t-il ecrit ».
    for (const s of ["", "   ", null, undefined]) expect(statusVon(s)).toBe("");

    // la longueur est bornee : un statut part dans une colonne de formulaire.
    expect(statusVon("x".repeat(80))).toHaveLength(MATERIAL_STATUS_MAX);
  });

  it("statusProTagLesen garde un jour valide et un statut valide, et rend null quand rien ne tient", () => {
    expect(statusProTagLesen({ "2026-10-05": "Aufbau", "2026-10-06": "Vorhaltung" }))
      .toEqual({ "2026-10-05": "Aufbau", "2026-10-06": "Vorhaltung" });
    // un jour qui n'existe pas, un statut que personne n'a ecrit, une cle vide :
    // il ne reste rien, donc `null` et non `{}`.
    expect(statusProTagLesen({ "2026-13-05": "Aufbau", "2026-10-06": "   ", "": "Abbau" })).toBeNull();
    // et un statut de la maison passe, comme n'importe quel statut ecrit
    expect(statusProTagLesen({ "2026-10-06": "Vorhalten" })).toEqual({ "2026-10-06": "Vorhalten" });
    expect(statusProTagLesen(null)).toBeNull();
    expect(statusProTagLesen(["Aufbau"])).toBeNull();
    expect(statusProTagLesen({})).toBeNull();
  });

  it("la ligne normalisée porte le statut posé, et rien d'autre", () => {
    const z = materialZeileNormalisieren({ ...bestellung(), statusProTag: { "2026-10-06": "Abbau", "x": "Aufbau" } });
    expect(z.statusProTag).toEqual({ "2026-10-06": "Abbau" });
    expect(materialZeileNormalisieren(bestellung()).statusProTag).toBeUndefined();
    expect(bestellungLesen({ ...bestellung(), statusProTag: { "2026-10-06": "Abbau" } }).statusProTag).toEqual({ "2026-10-06": "Abbau" });
  });

  it("le statut posé prime sur la déduction ; sans statut posé, la déduction des manuels reste", () => {
    const b = bestellung();
    expect(materialStatusAmTag(b, "2026-10-05")).toBe(MATERIAL_STATUS.AUFBAU);
    expect(materialStatusAmTag(b, "2026-10-06")).toBe(MATERIAL_STATUS.VORHALTUNG);
    expect(materialStatusAmTag(b, "2026-10-07")).toBe(MATERIAL_STATUS.ABBAU);
    const gesetzt = { ...b, statusProTag: { "2026-10-05": "Vorhaltung", "2026-10-06": "Abbau" } };
    expect(materialStatusAmTag(gesetzt, "2026-10-05"), "posé sur le premier jour").toBe(MATERIAL_STATUS.VORHALTUNG);
    expect(materialStatusAmTag(gesetzt, "2026-10-06"), "posé au milieu").toBe(MATERIAL_STATUS.ABBAU);
    expect(materialStatusAmTag(gesetzt, "2026-10-07"), "rien posé : déduction").toBe(MATERIAL_STATUS.ABBAU);
  });

  it("un statut posé vaut même hors de la période et même sans mode : l'Einsatzleitung a parlé", () => {
    const b = { artikel: "fa", menge: 1, meter: 350, statusProTag: { "2026-10-09": "Aufbau und Abbau" } };
    expect(materialStatusAmTag(b, "2026-10-09")).toBe(MATERIAL_STATUS.AUFBAU_UND_ABBAU);
    expect(materialStatusAmTag(b, "2026-10-10"), "un autre jour, sans période : rien").toBeNull();
  });

  it("materialStatusSetzen pose, remplace et retire ; il refuse un jour ou un statut qui n'existe pas", () => {
    const n = materialSetzen(null, -1, bestellung());
    const n2 = materialStatusSetzen(n, 0, "2026-10-05", "Vorhaltung");
    expect(n2.material[0].statusProTag).toEqual({ "2026-10-05": "Vorhaltung" });
    const n3 = materialStatusSetzen(n2, 0, "2026-10-05", "Abbau");
    expect(n3.material[0].statusProTag).toEqual({ "2026-10-05": "Abbau" });
    const n4 = materialStatusSetzen(n3, 0, "2026-10-05", "");
    expect(n4.material[0].statusProTag).toBeUndefined();
    expect(vorschauStatusAmTag(n4.material[0], "2026-10-05"), "retiré : la déduction revient").toBe("Aufbau");
    expect(() => materialStatusSetzen(n, 0, "2026-13-40", "Aufbau")).toThrow(/Datum/);
    // « Lager » n'est plus refuse : c'est un statut que la maison ecrit.
    const nL = materialStatusSetzen(n, 0, "2026-10-05", "Lager");
    expect(nL.material[0].statusProTag).toEqual({ "2026-10-05": "Lager" });
    // ce qui reste refuse, c'est un statut que personne n'a ecrit
    expect(() => materialStatusSetzen(n, 0, "2026-10-05", "   ")).toThrow(/Materialstatus/);
    expect(() => materialStatusSetzen(n, 4, "2026-10-05", "Aufbau")).toThrow(/Materialzeile/);
    expect(n.material[0].statusProTag, "l'entrée n'est jamais modifiée").toBeUndefined();
  });

  it("le champ a son explication : à quoi il sert, où il atterrit", () => {
    const e = feldErklaerung("status");
    expect(e && e.wozu).toMatch(/Aufbau, Vorhaltung, Abbau/);
    expect(e && e.landet).toMatch(/LNW Bemerkung/);
  });
});

describe("Wortlaut 262 · KETTE — du Kasten au Nachweis", () => {
  const kasten = () => ({
    id: "k1", titles: Array(7).fill("Zzz-Test-Baustelle"), rechnr: "", addr: "",
    pers: [{ perDay: Array(7).fill(null).map(() => ({ funktion: "150 SA", gemeldet: "Zzz Qqq", abgerechnet: "", auto: "" })) }],
    nachweis: materialStatusSetzen(materialSetzen(null, -1, bestellung()), 0, "2026-10-05", "Vorhaltung"),
  });

  it("le statut posé survit au round-trip pack/unpack de la semaine", () => {
    const week = { tag: "2026-10-05", monday: "2026-10-05", blocks: [kasten()] };
    const zurueck = unpackWeek(packWeek(week));
    const nw = nachweisNormalisieren(zurueck.blocks[0].nachweis);
    expect(nw.material[0].statusProTag).toEqual({ "2026-10-05": "Vorhaltung" });
  });

  it("la remarque de la ligne de la Sakra écrit le statut posé, pas le statut déduit", () => {
    const material = kasten().nachweis.material;
    const tag = "2026-10-05";
    const bem = bemerkungBefund({ vorlage: "FWD", material, tag });
    expect(bem.text, "premier jour, mais « Vorhaltung » est posé").toMatch(/Vorhaltung/);
    expect(bem.text).not.toMatch(/Aufbau/);
    const ohne = bemerkungBefund({ vorlage: "FWD", material: [bestellung()], tag });
    expect(ohne.text, "sans statut posé : la déduction, Aufbau le premier jour").toMatch(/Aufbau/);
  });
});
