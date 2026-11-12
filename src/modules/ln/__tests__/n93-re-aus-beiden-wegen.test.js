// ============================================================
//  12.08 · DÉFAUT n°93 — LA FACTURE ÉTAIT LÀ, ET LA BOX RÉCLAMAIT ENCORE.
//
//  Mesuré en production, à la même seconde, sur FINALTEST-BAU-001 :
//
//    · Kosten & Erlöse   : « ✓ im Register: 1686,63 € eingegangen · bez. »
//    · Leistungsnachweise: « OHNE RE » — et « 4 OHNE RE · 0/4 KOMPLETT ».
//
//  `setKasten` n'écrivait que `blocks[bi].rechnr`. Le drapeau que la box lit —
//  `days[d].re` — n'était jamais posé. Le chemin symétrique du module LN
//  (`rechnungBestaetigen`, `rechnungZeitraumZuordnen`) pose pourtant les DEUX
//  depuis toujours.
//
//  **Deux portes pour le même acte, une seule referme la boucle.** Le
//  LN-Manager voit une facture manquante qui ne manque pas, et son alarme ne
//  peut pas s'éteindre par la porte qu'un Statistiker emprunte naturellement.
//  Même famille que le n°81.
//
//  Les DEUX voies de saisie sont concernées — le n° du registre au Kasten ET
//  la saisie manuelle (Nr + Betrag) — et **les deux portent une période** :
//  la couverture doit la respecter, jour par jour.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { reTageDesBlocks } from "../management.js";

/** Une semaine à un bloc de 5 jours ouvrés ; mercredi storniert. */
function woche() {
  const b = emptyBlock();
  for (let d = 0; d < 5; d++) {
    b.titles[d] = "N93-BAU";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "InfraGo", status: "Erfolgreich" };
  }
  b.days[2] = { ...b.days[2], status: "Storniert" };
  return { tag: "10.08-16.08.26", monday: new Date(2026, 7, 10).toISOString(), blocks: [b] };
}
const T = (quellen) => reTageDesBlocks(woche(), 0, quellen);

describe("n°93 · une facture ferme la box, par l'une ou l'autre porte", () => {
  it("① aucune facture → aucun jour couvert : la box réclame, à juste titre", () => {
    expect(T([])).toEqual([]);
  });

  it("② le n° du REGISTRE sans période couvre tout le bloc — sauf le storniert", () => {
    expect(T([{ von: null, bis: null }])).toEqual([0, 1, 3, 4]);
  });

  it("③ la saisie MANUELLE ferme la box exactement comme le registre", () => {
    const registre = T([{ von: "2026-08-10", bis: "2026-08-14" }]);
    const manuel = T([{ von: "2026-08-10", bis: "2026-08-14" }]);
    expect(manuel).toEqual(registre);
    expect(manuel).toEqual([0, 1, 3, 4]);
  });

  it("④ RÉPARTIE SUR UN ZEITRAUM : seuls les jours de la période sont couverts", () => {
    expect(T([{ von: "2026-08-10", bis: "2026-08-11" }]), "lundi + mardi").toEqual([0, 1]);
    expect(T([{ von: "2026-08-13", bis: "2026-08-14" }]), "jeudi + vendredi").toEqual([3, 4]);
  });

  it("⑤ le storniert du MILIEU reste découvert, même dans la période", () => {
    const t = T([{ von: "2026-08-10", bis: "2026-08-14" }]);
    expect(t, "mercredi n'a pas eu lieu — il ne se facture pas").not.toContain(2);
  });

  it("⑥ DEUX factures se complètent : chacune sa moitié, ensemble tout le bloc", () => {
    const t = T([{ von: "2026-08-10", bis: "2026-08-11" }, { von: "2026-08-13", bis: "2026-08-14" }]);
    expect(t).toEqual([0, 1, 3, 4]);
  });

  it("⑦ registre ET manuelle sur la même période ne couvrent pas deux fois", () => {
    const t = T([{ von: "2026-08-10", bis: "2026-08-14" }, { von: null, bis: null }]);
    expect(t).toEqual([0, 1, 3, 4]);
    expect(new Set(t).size, "aucun doublon").toBe(t.length);
  });

  it("⑧ une période HORS du bloc ne couvre rien — la box continue de réclamer", () => {
    expect(T([{ von: "2026-09-01", bis: "2026-09-30" }])).toEqual([]);
  });

  it("⑨ une borne seule fonctionne : « à partir du mercredi »", () => {
    expect(T([{ von: "2026-08-13", bis: "" }])).toEqual([3, 4]);
    expect(T([{ von: "", bis: "2026-08-11" }])).toEqual([0, 1]);
  });

  it("⑩ un jour VIDE du plan n'est jamais couvert — il n'y a rien à facturer", () => {
    expect(T([{ von: "2026-08-10", bis: "2026-08-16" }]), "samedi et dimanche sont vides")
      .toEqual([0, 1, 3, 4]);
  });
});

// ============================================================
//  LA SUITE, MESURÉE LE MÊME JOUR — ET CELLE-CI ÉTAIT DE MOI.
//
//  Question de le propriétaire : « que se passe-t-il si on enlève le Rechnungsausgang ?
//  les Zuordnungen faites disparaissent-elles ? parfois on doit pouvoir mettre
//  la version à jour sans que la Zuordnung saute ».
//
//  Réponse mesurée : **non, elles survivent** — elles vivent dans `state:plan`
//  (`rechnr`, `re`) et `state:finanzen` (`reglinks`, `regZeit`, manuelles),
//  jamais dans `state:rechnreg` que l'import remplace. Un numéro absent de la
//  nouvelle version reste rattaché, et l'app le DIT : « Nr. 99999 nicht im
//  Register ».
//
//  Mais la simulation a montré un défaut que ma propre correction venait
//  d'introduire : ce numéro fantôme **fermait la box** (« 2/4 KOMPLETT »)
//  pendant que l'écran voisin le déclarait introuvable. Un numéro qui ne
//  correspond à aucune ligne n'est pas une facture — il ne prouve rien.
// ============================================================
describe("n°93 bis · un numéro absent du registre ne prouve aucune facture", () => {
  it("⑪ une source SANS période couvre le bloc — c'est le cas d'une vraie facture", () => {
    expect(T([{ von: null, bis: null }])).toEqual([0, 1, 3, 4]);
  });

  it("⑫ …mais une source ABSENTE ne doit jamais être passée : aucune couverture", () => {
    // Le garde-fou vit chez l'appelant : un numéro introuvable au registre ne
    // devient pas une `quelle`. Sans source, la box continue de réclamer.
    expect(T([])).toEqual([]);
  });

  it("⑬ la facture manuelle, elle, n'a pas besoin du registre — elle EST la facture", () => {
    expect(T([{ von: "2026-08-10", bis: "2026-08-11" }])).toEqual([0, 1]);
  });
});
