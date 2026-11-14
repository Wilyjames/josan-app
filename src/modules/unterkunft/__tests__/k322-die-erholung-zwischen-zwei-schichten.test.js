// ============================================================
//  01.10.2026 — LE TEMPS DE RÉCUPÉRATION, concept §2 et §8.
//
//  PROPRIETAIRE : « il ya bcp de fonction que u n as pas programmer..relis le
//  concept.. corrige ..tu dois tout programmer le concept ».
//
//  LA FONCTION QUI MANQUAIT. Le concept range dans la famille « Conduite et
//  repos » les « horaires laissant peu de temps pour récupérer ». Le document
//  de rapprochement la portait « à compléter » depuis le 30.09 : les jours
//  d'affilée se comptaient, l'INTERVALLE entre la fin d'une Schicht et le
//  début de la suivante ne se mesurait pas.
//
//  ET LA MAISON LE MESURAIT DÉJÀ. `ruheVerstoesse` (lib/woche.js) compte ces
//  heures par personne contre les ONZE de l'ArbZG §5, avec le soin des nuits
//  de changement d'heure, et le Wochenplan en fait une pastille depuis le
//  n°179. Le module Unterkunft ne l'appelait JAMAIS : encore un déclencheur
//  manquant, et aucun seuil neuf à inventer — la loi est déjà écrite.
//
//  LE CAS DE RÉFÉRENCE est celui du n°179, mesuré à l'écran le 16.08 :
//  jeudi 22:00-06:00 puis vendredi 07:00, soit UNE heure de repos.
//
//  Aucune donnée personnelle : noms inventés (« … Muster »).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { pruefungLauf, erholungGrund, faelleAusPlan, UEBERGANGEN_TEXT } from "../pruefung.js";

const PLAN = [{
  tag: "KW40", monday: "2026-09-28T00:00:00.000Z",
  blocks: [{
    titles: { 3: "Musterstadt", 4: "Musterstadt" },
    days: { 3: { uhrzeit: "22:00-06:00" }, 4: { uhrzeit: "07:00-16:00" } },
    pers: [{ perDay: { 3: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" }, 4: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" } } }],
  }],
}];
/** Deux jours réglementaires : lundi et mardi, 07:00-16:00. */
const PLAN_OK = [{
  tag: "KW40", monday: "2026-09-28T00:00:00.000Z",
  blocks: [{
    titles: { 0: "Musterstadt", 1: "Musterstadt" },
    days: { 0: { uhrzeit: "07:00-16:00" }, 1: { uhrzeit: "07:00-16:00" } },
    pers: [{ perDay: { 0: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" }, 1: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" } } }],
  }],
}];
const monde = (weeks, start = "90402 Nürnberg") => ({
  weeks, mitarbeiter: [{ id: "m1", name: "Anton Muster", start }],
  baustellenAdr: { Musterstadt: "68159 Mannheim Hbf" }, unterkuenfte: [], zuordnungen: [],
  tankAnfragen: [], distanzMatrix: {}, regeln: { fahrtRegel: "tankgeld", verbrauchL100: 8, preisEurL: 2 },
  heute: "2026-10-01", kandidaten: [] });

describe("Le repos entre deux Schichten se mesure, et il est lu de la loi", () => {
  it("une heure de repos : le fait est mesuré, avec son nombre", () => {
    const [f] = faelleAusPlan(monde(PLAN));
    expect(f.erholung.gemessen).toBe(true);
    expect(f.erholung.anzahl).toBeGreaterThan(0);
    expect(f.erholung.kleinsteStunden).toBe(1);
  });

  it("deux journées réglementaires : mesuré, et RIEN à signaler", () => {
    const [f] = faelleAusPlan(monde(PLAN_OK));
    expect(f.erholung.gemessen, "mesuré veut dire « j'ai regardé »").toBe(true);
    expect(f.erholung.anzahl).toBe(0);
    expect(f.erholung.kleinsteStunden).toBeNull();
    expect(erholungGrund(f)).toBe("");
  });

  it("plan NON LU : `gemessen: false`, et surtout pas « aucun repos trop court »", () => {
    const f = { erholung: { gemessen: false, anzahl: 0, kleinsteStunden: null } };
    expect(erholungGrund(f)).toBe("");
    // Et la différence se lit dans le champ, pas dans la phrase.
    expect(faelleAusPlan({ ...monde(PLAN), weeks: null })).toEqual([]);
  });

  it("la phrase CITE la loi, et porte le nombre à une décimale", () => {
    const [f] = faelleAusPlan(monde(PLAN));
    expect(erholungGrund(f)).toBe("Ruhezeit zwischen zwei Schichten nur 1 h (ArbZG: 11 h)");
    // La virgule allemande pour une décimale, comme partout dans la maison.
    expect(erholungGrund({ erholung: { gemessen: true, anzahl: 1, kleinsteStunden: 9.5 } }))
      .toMatch(/9,5 h/);
  });
});

describe("Il entre dans le signal du module, et nulle part ailleurs", () => {
  it("le dossier devient « Unterkunft prüfen » et son motif NOMME le repos", () => {
    const r = pruefungLauf(monde(PLAN));
    const d = r.faelle[0];
    expect(d.orientierung).toBe("unterkunft_pruefen");
    expect(d.motiv.join(" ")).toMatch(/Ruhezeit zwischen zwei Schichten nur 1 h/);
    expect(d.signal.familien).toContain("ruhe");
  });

  it("l'homme LOIN est inscrit avec cette raison", () => {
    const r = pruefungLauf(monde(PLAN));
    expect(r.anlegen).toHaveLength(1);
    expect(r.anlegen[0].grund).toMatch(/Ruhezeit/);
  });

  it("l'homme À CÔTÉ voit la même raison à l'écran, et n'est pas inscrit", () => {
    // Un repos trop court est un problème de temps de travail ; pour un homme
    // qui habite à cinq kilomètres, un lit d'hôtel n'y change rien. L'écran
    // informe, la machine n'inscrit pas, et le compte rendu le dit.
    const r = pruefungLauf(monde(PLAN, "68159 Mannheim"));
    expect(r.faelle[0].motiv.join(" ")).toMatch(/Ruhezeit/);
    expect(r.anlegen).toEqual([]);
    // LE MOTIF S'EST AFFINÉ LE 02.10, et l'intention de ce cas n'a pas bougé.
    // Il disait « wohnt_in_der_naehe », qui est vrai mais muet sur ce qu'il
    // faut faire. Le compte rendu nomme maintenant le plan des Schichten,
    // parce que c'est lui qu'il faut reprendre.
    expect(r.bericht[0].grund).toBe("ruhe_aber_nah");
    expect(UEBERGANGEN_TEXT[r.bericht[0].grund]).toContain("Schichtplan");
  });

  it("et `planSignal` n'est PAS touché : la raison vient du module (Q-322)", () => {
    // La fenêtre intégratrice a tranché : le repère du Wochenplan et la
    // Freigabe appellent `planSignal` directement et ne doivent pas changer.
    // La raison du repos entre donc dans `signalFuerFall`, où seuls les deux
    // lecteurs du module passent.
    const src = readFileSync(new URL("../tankgeld.js", import.meta.url), "utf8");
    expect(src, "planSignal ne doit rien savoir du repos entre deux Schichten")
      .not.toMatch(/ruheVerstoesse|erholungGrund|ArbZG/);
  });
});
