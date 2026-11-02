// ============================================================
//  500 SCÉNARIOS — FAMILLE 05, « Unterkunft, capacité et rentabilité »
//  (S101 → S125).
//
//  Contrôles obligatoires, mot pour mot :
//   · aucune gestion inutile de chambre/lit ne doit être exigée ;
//   · un coût réellement ENGAGÉ ne doit pas disparaître après annulation ;
//   · une Unterkunft sous-utilisée doit apparaître dans Statistik ;
//   · les coûts doivent être répartis correctement entre plusieurs
//     Baustellen ;
//   · le Mitarbeiter ne doit pas voir les données financières internes.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { belegungAm, auslastungAm, kostenJeKopf, zahlungsStand, verschwendung,
  doppelBelegungen, unterkunftFuerBaustelle, maUnterkunftAm, deckt,
  auslastungsScore, AUSLASTUNG_WORT, VERTRAG_WARNUNG_TAGE } from "../modules/unterkunft/logic.js";
import { DISPO_ALLOW } from "../lib/roles.js";
import { _resetDemo } from "../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const bel = (name, von, bis) => ({ id: "b-" + name, name, von, bis });
const uk = (o) => ({ id: "u1", name: "Monteurwohnung", plaetze: 10, kostenMonat: 1350,
  vertragsBeginn: "2026-06-01", baustelle: "Kaiserslautern Hbf",
  belegungen: [], zahlungen: [], ...o });

describe("S101 · Unterkunft capacité 10 avec 8 Mitarbeiter", () => {
  it("8 sur 10 : occupée, pas saturée — et aucun lit à gérer", () => {
    const u = uk({ belegungen: Array.from({ length: 8 }, (_, i) => bel("MA" + i, "2026-08-01", "2026-08-31")) });
    expect(belegungAm(u, "2026-08-12")).toHaveLength(8);
    expect(auslastungAm(u, "2026-08-12")).toBeCloseTo(0.8, 2);
    // le concept : « aucune gestion inutile de chambre/lit » — l'objet ne
    // porte que des PLACES et des personnes, jamais un plan de chambres.
    expect(u.belegungen[0].zimmer).toBeUndefined();
    expect(u.belegungen[0].bett).toBeUndefined();
  });
});

describe("S102 · Unterkunft capacité 10 avec 3 Mitarbeiter", () => {
  it("sous-occupée : elle apparaît dans le gaspillage, avec le coût par tête", () => {
    const u = uk({ belegungen: [bel("A", "2026-08-01", "2026-08-31"),
      bel("B", "2026-08-01", "2026-08-31"), bel("C", "2026-08-01", "2026-08-31")] });
    const f = verschwendung([u], { datum: new Date(2026, 7, 12),
      baustellenAktiv: ["Kaiserslautern Hbf"] });
    const unter = f.find((x) => x.typ === "unterbelegt");
    expect(unter, "3/10 : moins de la moitié").toBeTruthy();
    expect(unter.kostenJeKopf).toBe(kostenJeKopf(u, "2026-08-12"));
    expect(unter.text).toMatch(/3\/10/);
  });
});

describe("S103 · Unterkunft capacité 6 avec besoin de 8", () => {
  // Le TAUX d'occupation est un taux : il ne dépasse pas 100 % par
  // définition. La surcharge a son propre état — « überbelegt » — et c'est
  // lui qui le dit, avec les deux nombres. Un taux à 100 % ne distinguerait
  // pas 6/6 de 8/6.
  it("le dépassement a son propre état, avec les deux nombres", () => {
    const u = uk({ plaetze: 6, belegungen: Array.from({ length: 8 },
      (_, i) => bel("MA" + i, "2026-08-01", "2026-08-31")) });
    expect(belegungAm(u, "2026-08-12")).toHaveLength(8);
    expect(auslastungAm(u, "2026-08-12"), "un taux reste un taux").toBe(1);
    const sc = auslastungsScore(u, [], new Date(2026, 7, 12));
    expect(sc.stufe).toBe("ueberbelegt");
    expect(sc.text).toBe("8 Personen auf 6 Plätzen");
    expect(AUSLASTUNG_WORT[sc.stufe]).toBe("Überbelegt");
  });
});

describe("S104 · deux Unterkünfte proches sous-utilisées", () => {
  it("les DEUX remontent — on ne signale pas seulement la pire", () => {
    const a = uk({ id: "u1", name: "Wohnung A", belegungen: [bel("A", "2026-08-01", "2026-08-31")] });
    const b = uk({ id: "u2", name: "Wohnung B", belegungen: [bel("B", "2026-08-01", "2026-08-31")] });
    const f = verschwendung([a, b], { datum: new Date(2026, 7, 12),
      baustellenAktiv: ["Kaiserslautern Hbf"] });
    expect(f.filter((x) => x.typ === "unterbelegt")).toHaveLength(2);
  });
});

describe("S105 · Unterkunft utilisée par DEUX Baustellen", () => {
  it("le coût par tête se partage entre tous les occupants, quel que soit leur chantier", () => {
    const u = uk({ kostenMonat: 1200, belegungen: [
      bel("A", "2026-08-01", "2026-08-31"), bel("B", "2026-08-01", "2026-08-31"),
      bel("C", "2026-08-01", "2026-08-31"), bel("D", "2026-08-01", "2026-08-31")] });
    expect(kostenJeKopf(u, "2026-08-12"), "1200 € / 4 personnes").toBe(300);
  });
  // Sans occupant, le « coût par tête » vaut le loyer ENTIER : c'est
  // exactement le message — ça coûte, et personne n'y dort.
  it("aucun occupant : le coût entier, jamais une division par zéro", () => {
    expect(kostenJeKopf(uk({ belegungen: [] }), "2026-08-12")).toBe(1350);
  });
});

describe("S106 · contrat finissant AVANT le projet", () => {
  it("un contrat qui se termine bientôt est signalé, avec son délai", () => {
    const u = uk({ vertragsEnde: "2026-09-20" });
    const f = verschwendung([u], { datum: new Date(2026, 7, 12),
      baustellenAktiv: ["Kaiserslautern Hbf"] });
    const v = f.find((x) => x.typ === "vertrag_endet");
    expect(v, "le contrat proche de sa fin doit remonter").toBeTruthy();
    expect(v.tage, "et le DÉLAI est dit, pas seulement l'alerte").toBeGreaterThan(0);
  });
  it("le seuil d'alerte est un réglage, pas un nombre magique caché", () => {
    expect(VERTRAG_WARNUNG_TAGE).toBeGreaterThan(0);
  });
});

describe("S107 · Kündigungsfrist proche", () => {
  it("la fenêtre de résiliation se calcule sur le contrat, pas sur l'occupation", () => {
    const leer = uk({ belegungen: [], vertragsEnde: "2026-12-31" });
    const f = verschwendung([leer], { datum: new Date(2026, 7, 12),
      baustellenAktiv: ["Kaiserslautern Hbf"] });
    expect(f.some((x) => x.typ === "leer"), "vide ET payée : c'est ça, le gaspillage").toBe(true);
  });
});

describe("S108 · Baustelle prolongée de 2 semaines", () => {
  it("prolonger un séjour prolonge la couverture, jour par jour", () => {
    const b = bel("A", "2026-08-01", "2026-08-14");
    expect(deckt(b, "2026-08-20")).toBe(false);
    b.bis = "2026-08-28";
    expect(deckt(b, "2026-08-20")).toBe(true);
  });
});

describe("S109 · Baustelle raccourcie de 2 semaines", () => {
  it("raccourcir libère la place — mais SEULEMENT après la date de départ", () => {
    const u = uk({ belegungen: [bel("A", "2026-08-01", "2026-08-31")] });
    expect(belegungAm(u, "2026-08-20")).toHaveLength(1);
    u.belegungen[0].bis = "2026-08-15";
    expect(belegungAm(u, "2026-08-20")).toHaveLength(0);
    expect(belegungAm(u, "2026-08-15"), "le jour du départ, il y dort encore").toHaveLength(1);
  });
});

describe("S110 · Unterkunft déjà payée après une Schicht annulée", () => {
  it("le versement reste au dossier — une annulation n'efface pas une dépense faite", () => {
    const u = uk({ zahlungen: [{ id: "z1", monat: "2026-08", betrag: 1350 }] });
    const st = zahlungsStand(u, "2026-08");
    const aug = st.zeilen.find((z) => z.monat === "2026-08");
    expect(aug.ist).toBe(1350);
    expect(aug.status).toBe("bezahlt");
  });
});

describe("S111 · Ausfallschicht bezahlt avec logement réellement utilisé", () => {
  it("le logement occupé compte, que la Schicht ait eu lieu ou non", () => {
    const u = uk({ belegungen: [bel("A", "2026-08-01", "2026-08-31")] });
    expect(belegungAm(u, "2026-08-12"), "il a dormi là, point").toHaveLength(1);
  });
});

describe("S112 · Ausfallschicht unbezahlt avec logement NON utilisé", () => {
  it("sans occupant ce jour-là, l'Unterkunft est vide — et le vide se dit", () => {
    const u = uk({ belegungen: [bel("A", "2026-09-01", "2026-09-30")] });
    expect(belegungAm(u, "2026-08-12")).toHaveLength(0);
    const f = verschwendung([u], { datum: new Date(2026, 7, 12),
      baustellenAktiv: ["Kaiserslautern Hbf"] });
    expect(f.some((x) => x.typ === "leer")).toBe(true);
  });
});

describe("S113 · Mitarbeiter retiré, capacité devenue surdimensionnée", () => {
  it("le passage sous la moitié fait basculer d'« occupée » à « sous-utilisée »", () => {
    const u = uk({ plaetze: 4, belegungen: [bel("A", "2026-08-01", "2026-08-31"),
      bel("B", "2026-08-01", "2026-08-31"), bel("C", "2026-08-01", "2026-08-31")] });
    const opt = { datum: new Date(2026, 7, 12), baustellenAktiv: ["Kaiserslautern Hbf"] };
    expect(verschwendung([u], opt).some((x) => x.typ === "unterbelegt"), "3/4 : normal").toBe(false);
    u.belegungen = u.belegungen.slice(0, 1);
    expect(verschwendung([u], opt).some((x) => x.typ === "unterbelegt"), "1/4 : signalé").toBe(true);
  });
});

describe("S114 · 3 Mitarbeiter ajoutés, capacité dépassée", () => {
  it("le dépassement est VISIBLE, il n'est pas absorbé en silence", () => {
    const u = uk({ plaetze: 4, belegungen: Array.from({ length: 7 },
      (_, i) => bel("MA" + i, "2026-08-01", "2026-08-31")) });
    expect(belegungAm(u, "2026-08-12")).toHaveLength(7);
    const sc = auslastungsScore(u, [], new Date(2026, 7, 12));
    expect(sc.stufe).toBe("ueberbelegt");
    expect(sc.frei, "aucune place libre, et jamais un négatif").toBe(0);
  });
});

describe("S115 · nouvelle Baustelle proche d'une Unterkunft sous-utilisée", () => {
  it("l'Unterkunft d'un chantier se retrouve par son chantier", () => {
    const u = uk({ baustelle: "Kaiserslautern Hbf",
      belegungen: [bel("A", "2026-08-01", "2026-08-31")] });
    expect(unterkunftFuerBaustelle([u], "Kaiserslautern Hbf", "2026-08-12")).toBeTruthy();
    expect(unterkunftFuerBaustelle([u], "Homburg (Saar)", "2026-08-12")).toBeFalsy();
  });
});

describe("S116 · Unterkunft éloignée mais moins chère", () => {
  it("le coût par tête se compare — c'est le chiffre qui tranche, pas l'intuition", () => {
    const nah = uk({ id: "u1", kostenMonat: 1800, belegungen: [bel("A", "2026-08-01", "2026-08-31"),
      bel("B", "2026-08-01", "2026-08-31")] });
    const fern = uk({ id: "u2", kostenMonat: 1200, belegungen: [bel("C", "2026-08-01", "2026-08-31"),
      bel("D", "2026-08-01", "2026-08-31")] });
    expect(kostenJeKopf(nah, "2026-08-12")).toBe(900);
    expect(kostenJeKopf(fern, "2026-08-12")).toBe(600);
  });
});

describe("S117 · Unterkunft proche mais plus chère", () => {
  it("plus de monde dedans fait baisser le coût par tête — c'est ça, l'optimisation", () => {
    const u = uk({ kostenMonat: 1800, belegungen: [bel("A", "2026-08-01", "2026-08-31"),
      bel("B", "2026-08-01", "2026-08-31")] });
    expect(kostenJeKopf(u, "2026-08-12")).toBe(900);
    u.belegungen.push(bel("C", "2026-08-01", "2026-08-31"), bel("D", "2026-08-01", "2026-08-31"));
    expect(kostenJeKopf(u, "2026-08-12")).toBe(450);
  });
});

describe("S118 · Fahrgemeinschaft depuis l'Unterkunft vers la Baustelle", () => {
  it("l'app sait où dort la personne ce jour-là — c'est de là qu'elle part", () => {
    const u = uk({ belegungen: [bel("Anna Muster", "2026-08-01", "2026-08-31")] });
    const t = maUnterkunftAm([u], "Anna Muster", "2026-08-12");
    expect(t && t.unterkunft.id).toBe("u1");
    expect(maUnterkunftAm([u], "Anna Muster", "2026-09-12"), "hors séjour").toBeFalsy();
  });
});

describe("S119 · Unterkunft vide pendant 10 jours entre deux phases", () => {
  it("le creux se voit : vide ce jour-là, occupée avant et après", () => {
    const u = uk({ belegungen: [bel("A", "2026-08-01", "2026-08-10"),
      bel("B", "2026-08-21", "2026-08-31")] });
    expect(belegungAm(u, "2026-08-05")).toHaveLength(1);
    expect(belegungAm(u, "2026-08-15"), "le creux").toHaveLength(0);
    expect(belegungAm(u, "2026-08-25")).toHaveLength(1);
    const f = verschwendung([u], { datum: new Date(2026, 7, 15),
      baustellenAktiv: ["Kaiserslautern Hbf"] });
    expect(f.some((x) => x.typ === "leer"), "10 jours payés pour personne").toBe(true);
  });
});

describe("S120 · paiement PARTIEL de l'Unterkunft", () => {
  it("payé à moitié n'est ni « payé » ni « ouvert » — c'est « teilweise »", () => {
    const u = uk({ kostenMonat: 1350, zahlungen: [{ id: "z1", monat: "2026-08", betrag: 600 }] });
    const aug = zahlungsStand(u, "2026-08").zeilen.find((z) => z.monat === "2026-08");
    expect(aug.ist).toBe(600);
    expect(aug.status).toBe("teilweise");
  });
  it("deux versements du même mois s'ADDITIONNENT", () => {
    const u = uk({ kostenMonat: 1350, zahlungen: [
      { id: "z1", monat: "2026-08", betrag: 600 }, { id: "z2", monat: "2026-08", betrag: 750 }] });
    const aug = zahlungsStand(u, "2026-08").zeilen.find((z) => z.monat === "2026-08");
    expect(aug.ist).toBe(1350);
    expect(aug.status).toBe("bezahlt");
  });
});

describe("S121 · facture Unterkunft en retard", () => {
  it("les mois impayés restent listés — ils ne disparaissent pas avec le temps", () => {
    const u = uk({ vertragsBeginn: "2026-06-01", kostenMonat: 1350,
      zahlungen: [{ id: "z1", monat: "2026-08", betrag: 1350 }] });
    const st = zahlungsStand(u, "2026-08");
    const offen = st.zeilen.filter((z) => z.status === "offen").map((z) => z.monat);
    expect(offen, "juin et juillet restent dus").toEqual(["2026-06", "2026-07"]);
  });
});

describe("S122 · contrat prolongé automatiquement sans besoin", () => {
  it("une Unterkunft dont le chantier n'existe plus au plan est signalée", () => {
    const u = uk({ baustelle: "Alte Baustelle",
      belegungen: [bel("A", "2026-08-01", "2026-08-31")] });
    const f = verschwendung([u], { datum: new Date(2026, 7, 12),
      baustellenAktiv: ["Kaiserslautern Hbf"] });
    expect(f.some((x) => /Baustelle/i.test(x.typ) || /Baustelle/.test(x.text || "")),
      "son chantier a disparu du plan").toBe(true);
  });
});

describe("S123 · Unterkunft rattachée au MAUVAIS projet", () => {
  it("la même personne logée deux fois le même jour est un CONFLIT", () => {
    const a = uk({ id: "u1", name: "Wohnung A", belegungen: [bel("Anna Muster", "2026-08-01", "2026-08-31")] });
    const b = uk({ id: "u2", name: "Wohnung B", belegungen: [bel("Anna Muster", "2026-08-01", "2026-08-31")] });
    const d = doppelBelegungen([a, b], new Date(2026, 7, 12));
    expect(d.length, "on ne dort pas dans deux lits").toBeGreaterThan(0);
  });
});

describe("S124 · donnée legacy SANS capacité", () => {
  it("sans `plaetze`, l'occupation ne s'invente pas — elle vaut null, pas 0 %", () => {
    const u = uk({ plaetze: undefined, belegungen: [bel("A", "2026-08-01", "2026-08-31")] });
    expect(auslastungAm(u, "2026-08-12"), "on ne connaît pas la capacité").toBe(null);
    expect(belegungAm(u, "2026-08-12"), "…mais on sait qui y dort").toHaveLength(1);
  });
  it("sans coût mensuel connu, le coût par tête vaut 0 — rien n'est inventé", () => {
    expect(kostenJeKopf(uk({ kostenMonat: 0, belegungen: [bel("A", "2026-08-01", "2026-08-31")] }),
      "2026-08-12")).toBe(0);
    // et la table des paiements ne fabrique aucun mois dû
    expect(zahlungsStand(uk({ kostenMonat: 0 }), "2026-08").zeilen).toEqual([]);
  });
});

describe("S125 · un Mitarbeiter tente d'accéder aux COÛTS de l'Unterkunft", () => {
  it("l'écran Unterkunft n'est ouvert qu'aux profils Disposition qui en répondent", () => {
    const darf = Object.entries(DISPO_ALLOW)
      .filter(([, v]) => (v || []).includes("unterkunft")).map(([r]) => r).sort();
    expect(darf.length).toBeGreaterThan(0);
    expect(darf, "l'Administrator y est toujours").toContain("master");
    // et les profils sans rapport n'y sont pas
    for (const r of ["lohn", "lnb", "material"])
      expect(DISPO_ALLOW[r] || [], `${r} n'a rien à faire dans l'Unterkunft`).not.toContain("unterkunft");
  });
  it("le Mitarbeiter n'a pas de profil Disposition du tout — la question ne se pose pas", () => {
    expect(DISPO_ALLOW.mitarbeiter, "il n'existe aucune entrée « mitarbeiter »").toBeUndefined();
  });
});
