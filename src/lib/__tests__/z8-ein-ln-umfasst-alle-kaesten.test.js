// ============================================================
//  Z8 · 06.10.2026 — UN LN COUVRE TOUS LES KÄSTEN DE SA BAUSTELLE.
//
//  LE FAIT, mesuré au navigateur sur le monde de la démo. Un LN InfraGO de
//  Karlsruhe Gbf, libéré, apparaissait chez Dorian Hellmann (équipe d'une
//  Schicht sans Sakra) et PAS chez Bertil Bornemann, la Sakra (325 BÜP) qui
//  doit tenir l'appareil du Bauüberwacher.
//
//  LA CAUSE, lue dans la source. Un LN est « ein Nachweis je Baustelle, für
//  den gesamten Leistungszeitraum » : il couvre la grappe entière, plusieurs
//  Kästen, souvent plusieurs semaines. Mais :
//   · la porte `nachfuehren` ne se sert de la liste des Kästen que pour
//     RETROUVER une chaîne ; le document créé ne porte que `baustelle`, UN
//     Kasten (ablage.js, l. 530) ;
//   · `einsaetzeDesDokuments` ne lit que la semaine et le bloc de ce Kasten.
//  La Sakra d'un autre Kasten de la grappe n'est donc ni destinataire dans la
//  Mappe, ni compétente pour sa zone, et le Bauüberwacher ne peut pas signer
//  sur son appareil. C'est le cas NORMAL d'un LN, pas un cas limite.
//
//  CE BANC MESURE D'ABORD, puis tient la correction.
// ============================================================
import { describe, it, expect } from "vitest";
import { demoData } from "../demoData.js";
import { checklisteGrappen, postfachDerGruppe, gruppenKaesten } from "../checkliste.js";
import { einsaetzeDesDokuments } from "../sakra-mappe.js";
import { LNW_VORLAGE_ID } from "../lnwVordruck.js";

const D = demoData();
const weeks = (D.weeks || []).filter(Boolean);
const namen = (liste) => [...new Set((liste || []).map((e) => e && e.name).filter(Boolean))].sort();

// La grappe de Karlsruhe Gbf, telle que le plan la donne. Son nom vit sous
// `baustelle`, pas sous `name` (mesuré : `name` est indéfini sur toutes).
const gruppe = checklisteGrappen({ weeks }).find((g) => /Karlsruhe/i.test(g.baustelle || ""));
const kaesten = gruppe ? gruppenKaesten(weeks, gruppe) : [];
const bund = gruppe ? postfachDerGruppe(weeks, gruppe) : null;

describe("Z8 · mesure — la grappe de Karlsruhe Gbf", () => {
  it("la grappe existe et porte plusieurs Kästen", () => {
    expect(gruppe, "pas de grappe Karlsruhe dans la démo").toBeTruthy();
    expect(kaesten.length, "un seul Kasten : ce banc ne mesurerait rien").toBeGreaterThan(1);
  });

  it("toute la grappe compte Bertil Bornemann, la Sakra", () => {
    expect(namen(bund && bund.einsaetze)).toContain("Bertil Bornemann");
  });

  it("un LN rattaché au PREMIER Kasten voit toute la grappe, Bertil compris", () => {
    const dok = { id: "ln-k", vorlage: LNW_VORLAGE_ID("infrago"), version: 1,
      baustelle: kaesten[0].kasten.key, zeitraum: null, anr: "" };
    const e = einsaetzeDesDokuments(D, dok);
    expect(namen(e), "la Sakra d'un autre Kasten de la grappe manque").toContain("Bertil Bornemann");
  });

  it("TÉMOIN — une sélection de JOURS reste dans son Kasten : Bertil n'y est pas", () => {
    // Ce que la fonction faisait pour TOUT document : une semaine, un bloc. Il
    // est conservé pour une période en jours, qui n'a de sens que dans une
    // semaine. Sans ce témoin, le cas précédent pourrait passer pour une autre
    // raison que l'extension à la grappe.
    const dok = { id: "ln-j", vorlage: LNW_VORLAGE_ID("infrago"), version: 1,
      baustelle: kaesten[0].kasten.key, zeitraum: { tage: [0, 1, 2, 3, 4, 5, 6] }, anr: "" };
    const e = einsaetzeDesDokuments(D, dok);
    expect(namen(e)).toContain("Fabian Nack");
    expect(namen(e), "une sélection de jours a débordé sur l'autre semaine").not.toContain("Bertil Bornemann");
  });

  it("une plage de dates qui s'arrête avant la seconde semaine n'y entre pas", () => {
    const dok = { id: "ln-p", vorlage: LNW_VORLAGE_ID("infrago"), version: 1,
      baustelle: kaesten[0].kasten.key, zeitraum: { von: "2026-09-28", bis: "2026-10-04" }, anr: "" };
    expect(namen(einsaetzeDesDokuments(D, dok)), "la plage n'est pas respectée")
      .not.toContain("Bertil Bornemann");
  });
});
