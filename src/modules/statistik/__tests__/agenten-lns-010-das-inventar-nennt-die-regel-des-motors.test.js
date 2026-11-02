// ============================================================
//  05.09.2026 · BEFUND LNS-010 — LE KOSTEN-INVENTAR ANNONÇAIT « PAUSCHAL »
//  CE QUE LE MOTEUR METTAIT EN DIRECT.
//
//  Mesuré au banc VT-LNS (docs/AUTOPILOT/VT-LNS/BEFUNDE.jsonl, LNS-010) :
//  4.500,00 € (Kraftstoff 1.800 · Unterkunft 1.700 · Fremdleistung 1.000)
//  annoncés « Pauschal auf alle Baustellen (nach Einsatztagen) » alors que les
//  treize positions, sans exception, partaient en direct et que la
//  Pauschal-Umlage valait 0,00 €. Le compteur prévu pour avertir —
//  `eigeneRegel`, « celles qui portent leur propre règle échappent au modèle :
//  il faut le dire » — ne regardait que `kp.wirkung` et affichait 0.
//
//  Le panneau du Wortlaut (26/27) promet de dire « ce que chaque euro va
//  devenir ». Le n°85 lui a déjà imposé de compter les MÊMES EUROS que le
//  moteur ; il lui manquait de nommer la MÊME RÈGLE — celle que `wirkungFuer`
//  applique, avec sa priorité : « une position qui NOMME sa Baustelle a été
//  rattachée par un humain, le plus précis gagne ».
//
//  Le Statistiker qui réglait une de ces catégories croyait déplacer des
//  milliers d'euros ; rien ne bougeait.
//
//  CE QUE CES BANCS TIENNENT : `wirkung` dit ce qui arrive vraiment aux euros,
//  `modellWirkung` garde le réglage (sinon on ne saurait plus ce qui est réglé),
//  `gemischt` avoue quand la ligne n'est pas unanime, et `eigeneRegel` compte
//  celles qui échappent au réglage — quelle qu'en soit la raison.
// ============================================================
import { describe, it, expect } from "vitest";
import { kostenInventar, wirkungFuer, kostenmodell, rentabilitaetJeBaustelle,
  KOSTENMODELL_STANDARD } from "../logic.js";

const ANKER = new Date("2026-06-15T12:00:00");
const kp = (id, kategorie, betrag, o = {}) => ({ id, kategorie, betrag,
  bezeichnung: id, datum: "2026-03-10", baustelle: "", rhythmus: "einmalig",
  satzModus: "betrag", ...o });

const inv = (kostenPositionen, einstellungen = null) =>
  Object.fromEntries(kostenInventar({ kostenPositionen, einstellungen,
    periode: "jahr", ankerIso: ANKER })
    .filter((z) => z.anzahl > 0).map((z) => [z.kategorie, z]));

describe("LNS-010 · l'inventaire annonce la règle que le moteur applique", () => {
  it("① une position qui NOMME sa Baustelle est annoncée « direkt », pas « pauschal »", () => {
    const t = inv([kp("k1", "kraftstoff", 1800, { baustelle: "B01" })]);
    expect(t.kraftstoff.wirkung, "ce qui arrive vraiment aux euros").toBe("direkt");
    expect(KOSTENMODELL_STANDARD.kraftstoff, "le réglage, lui, est bien pauschal")
      .toBe("pauschal_tage");
  });

  it("② …et l'A-Nummer vaut le nom : le plus précis gagne des deux façons", () => {
    expect(inv([kp("k1", "unterkunft", 1700, { zielAnr: "A-42" })]).unterkunft.wirkung)
      .toBe("direkt");
  });

  it("③ le RÉGLAGE de la catégorie reste lisible à côté — sinon on ne sait plus ce qui est réglé", () => {
    const t = inv([kp("k1", "fremdleistung", 1000, { baustelle: "B01" })]);
    expect(t.fremdleistung.wirkung).toBe("direkt");
    expect(t.fremdleistung.modellWirkung).toBe("pauschal_tage");
    expect(t.fremdleistung.istStandard, "personne n'a rien réglé ici").toBe(true);
  });

  it("④ `eigeneRegel` compte celles qui échappent au réglage, Baustelle nommée comprise", () => {
    // C'est le compteur qui affichait 0 et laissait croire au Statistiker que
    // son réglage porterait sur tout.
    const t = inv([kp("k1", "fremdleistung", 600, { baustelle: "B01" }),
      kp("k2", "fremdleistung", 400, { baustelle: "B02" })]);
    expect(t.fremdleistung.anzahl).toBe(2);
    expect(t.fremdleistung.eigeneRegel).toBe(2);
  });

  it("⑤ une position qui SUIT le réglage n'échappe à rien : le compteur reste à zéro", () => {
    const t = inv([kp("k1", "fremdleistung", 1000)]);
    expect(t.fremdleistung.wirkung).toBe("pauschal_tage");
    expect(t.fremdleistung.eigeneRegel).toBe(0);
    expect(t.fremdleistung.gemischt).toBe(false);
  });

  it("⑥ une ligne MÊLÉE le dit, et retombe sur la seule chose vraie : le réglage", () => {
    const t = inv([kp("k1", "fremdleistung", 600, { baustelle: "B01" }),
      kp("k2", "fremdleistung", 400)]);
    expect(t.fremdleistung.gemischt, "une des deux part en direct, l'autre non").toBe(true);
    expect(t.fremdleistung.wirkung).toBe("pauschal_tage");
    expect(t.fremdleistung.modellWirkung).toBe("pauschal_tage");
    expect(t.fremdleistung.eigeneRegel, "et celle qui échappe est comptée").toBe(1);
  });

  it("⑦ une règle écrite SUR la position prime toujours — et l'inventaire la nomme", () => {
    const t = inv([kp("k1", "material", 500, { wirkung: "pauschal_umsatz" })]);
    expect(t.material.wirkung).toBe("pauschal_umsatz");
    expect(t.material.modellWirkung, "le modèle disait direkt pour le matériel").toBe("direkt");
    expect(t.material.eigeneRegel).toBe(1);
  });

  it("⑧ un réglage propre du Statistiker se lit dans les deux champs", () => {
    const t = inv([kp("k1", "fremdleistung", 1000)],
      { kostenmodell: { fremdleistung: "pauschal_umsatz" } });
    expect(t.fremdleistung.wirkung).toBe("pauschal_umsatz");
    expect(t.fremdleistung.modellWirkung).toBe("pauschal_umsatz");
    expect(t.fremdleistung.istStandard, "ce n'est plus le standard de la maison").toBe(false);
    expect(t.fremdleistung.eigeneRegel).toBe(0);
  });
});

describe("LNS-010 · le panneau et le moteur comptent les mêmes euros ET nomment la même règle", () => {
  const positionen = [
    kp("k1", "kraftstoff", 1800, { baustelle: "B01" }),
    kp("k2", "unterkunft", 1700, { baustelle: "B01" }),
    kp("k3", "fremdleistung", 1000, { baustelle: "B02" }),
  ];

  it("⑨ aucune catégorie n'est annoncée pauschale quand tout part en direct", () => {
    const t = inv(positionen);
    for (const kat of ["kraftstoff", "unterkunft", "fremdleistung"]) {
      expect(t[kat].wirkung, kat).toBe("direkt");
      expect(t[kat].eigeneRegel, kat).toBe(t[kat].anzahl);
    }
  });

  it("⑩ …et le moteur le confirme : la Pauschal-Umlage vaut 0,00 €", () => {
    const modell = kostenmodell(null);
    for (const p of positionen) expect(wirkungFuer(p, modell), p.id).toBe("direkt");
    const r = rentabilitaetJeBaustelle({
      einsaetze: [{ id: "e1", baustelle: "B01", kunde: "", anr: "",
        date: new Date("2026-03-02T12:00:00"), wi: 0, tag: 2, wirk: { zaehlt: true } },
      { id: "e2", baustelle: "B02", kunde: "", anr: "",
        date: new Date("2026-03-03T12:00:00"), wi: 0, tag: 3, wirk: { zaehlt: true } }],
      lohnBy: {}, fuelBy: {}, erloes: {}, kostenPositionen: positionen, decisions: {},
      periode: "jahr", ankerIso: ANKER });
    expect(r.pauschal.gesamt).toBe(0);
    // n°85 : les mêmes euros des deux côtés, panneau et moteur.
    const t = inv(positionen);
    expect(Object.values(t).reduce((s, z) => s + z.summe, 0)).toBe(4500);
    expect(Math.round((r.summe.kosten - r.summe.lohn) * 100) / 100).toBe(4500);
  });

  it("⑪ le panneau reste juste quand une position est déplacée en pauschal", () => {
    const t = inv([...positionen.slice(0, 2), kp("k3", "fremdleistung", 1000)]);
    expect(t.fremdleistung.wirkung, "plus aucune Baustelle nommée").toBe("pauschal_tage");
    expect(t.fremdleistung.eigeneRegel).toBe(0);
  });
});
