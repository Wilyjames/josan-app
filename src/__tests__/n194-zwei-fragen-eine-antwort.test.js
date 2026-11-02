// ============================================================
//  16.08 · TEST 28 · DÉFAUT n°194 — « DURCHFÜHRUNG NICHT BESTÄTIGT »
//  LISAIT LE STATUT DU JOUR.
//
//  Le TEST 28 : « … le feu (vert / orange / rouge) avant et après · ce qui
//  doit être prêt avant, complet après … »
//
//  Mesuré en production, KW 32. Les QUATRE lignes terminées étaient
//  constatées — l'écran l'affichait deux fois :
//
//      4 BEENDET · 0 NOCH OFFEN · 2 DURCHGEFÜHRT · 2 NICHT DURCHGEFÜHRT
//      📋 BEENDETE SCHICHTEN (0) — « alle beendeten Schichten sind erfasst »
//
//  Et l'ABSCHLUSS, juste au-dessus, réclamait quand même :
//
//      ABSCHLUSS — 0 % vollständig · 2 NICHT ABSCHLIESSBAR
//        2× Durchführung nicht bestätigt
//        2× kein Status gesetzt (Erfolgreich / Problem / Ausfall …)
//
//  Toujours le MÊME nombre de part et d'autre — en KW 33 : 1× et 1×.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. `schichtAmpeln`
//  passait `durchgefuehrt: !!clean(D.status)` ET `statusGesetzt:
//  !!clean(D.status)` : **la même donnée pour deux questions qui n'ont rien à
//  voir**. « La Durchführung est-elle constatée ? » et « le statut du jour
//  est-il posé ? » sont deux faits distincts, et l'app leur donne deux textes
//  distincts — mais une seule source. Le premier point était donc FAUX dès que
//  le statut manquait, même quand chaque personne avait été constatée.
//
//  La donnée existait : `df.liste` porte l'état de constat de CHAQUE ligne
//  (`durchgefuehrt` / `nicht_durchgefuehrt` / `offen`). Personne ne la lisait
//  ici. **Douzième défaut d'adressage** de cette campagne (n°177, 180, 182,
//  183, 185, 186, 188, 189, 190, 192, 193).
//
//  Ironie utile : la section porte le texte « wenn derselbe Punkt immer
//  wiederkehrt, ist es kein Vergessen, sondern eine Lücke im Ablauf » — et le
//  point qui revenait toujours était un défaut de l'application elle-même.
//
//  DECISION — on ne touche PAS à `abschlussAmpel`, qui fait exactement son
//  travail (rouge = ce sans quoi la paie serait fausse). On corrige ce qu'on
//  lui donne à lire : `durchgefuehrt` répond désormais à SA question — reste-
//  t-il une ligne non constatée ? — et `statusGesetzt` garde la sienne.
//  Même leçon qu'au n°193 : quand un module pur se trompe, suspecter d'abord
//  son entrée.
// ============================================================
import { describe, it, expect } from "vitest";
import { abschlussDatenJeSchicht, abschlussAmpel,
  abschlussUebersicht } from "../modules/durchfuehrung/abschluss.js";

/** Une ligne de la Durchführung : une personne, un jour. */
const Z = (name, status, extra = {}) => ({ name, status, block: 0, tag: 3,
  von: "07:00", bis: "15:00", id: name + "-" + (extra.tag ?? 3), ...extra });
/** Le statut du JOUR — la seconde donnée, celle qui n'a rien à voir. */
const SANS_STATUS = () => "";
const MIT_STATUS = () => "Erfolgreich";
/* 02.09 — décision Q21 : les heures du PLAN ne comptent plus comme réel. Le vert
   exige donc une saisie Ist, que cette table fournit (clé = id de la ligne). */
const IST = (liste) => Object.fromEntries(liste.map((z) => [z.id, { von: "07:05", bis: "15:10" }]));

const daten = (liste, statusVon = SANS_STATUS, ist = {}) =>
  abschlussDatenJeSchicht(liste, statusVon, ist)[0];

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : les deux questions, séparées.
// ------------------------------------------------------------
describe("n°194 · UNIT — deux questions, deux données", () => {
  it("① ⭐ le cas mesuré : TOUT est constaté, mais le statut du jour manque", () => {
    const d = daten([Z("A", "durchgefuehrt"), Z("B", "nicht_durchgefuehrt")]);
    expect(d.durchgefuehrt, "aucune ligne ouverte : la Durchführung EST constatée").toBe(true);
    expect(d.statusGesetzt, "et le statut du jour manque bel et bien").toBe(false);
  });

  it("② ⭐ le défaut d'origine, REJOUÉ : une seule source pour deux points", () => {
    // L'ancien calcul : les deux champs lisaient `D.status`.
    const alt = (status) => ({ durchgefuehrt: !!status, statusGesetzt: !!status });
    const a = abschlussAmpel(alt(""));
    const was = a.punkte.map((p) => p.was);
    expect(was, "sans cette reproduction, le banc ne mesurerait rien")
      .toContain("Durchführung nicht bestätigt");
    expect(was).toContain("kein Status gesetzt (Erfolgreich / Problem / Ausfall …)");
    expect(a.punkte, "deux reproches pour un seul fait").toHaveLength(2);
  });

  it("③ ⭐ avec le correctif, un seul reproche subsiste — le vrai", () => {
    const a = abschlussAmpel(daten([Z("A", "durchgefuehrt"), Z("B", "nicht_durchgefuehrt")]));
    const was = a.punkte.map((p) => p.was);
    expect(was).not.toContain("Durchführung nicht bestätigt");
    expect(was).toContain("kein Status gesetzt (Erfolgreich / Problem / Ausfall …)");
  });

  it("④ ⭐ une ligne ENCORE OUVERTE fait bien revenir le reproche", () => {
    // C'est là que « Durchführung nicht bestätigt » a un sens.
    const d = daten([Z("A", "durchgefuehrt"), Z("B", "offen")]);
    expect(d.durchgefuehrt).toBe(false);
    expect(abschlussAmpel(d).punkte.map((p) => p.was))
      .toContain("Durchführung nicht bestätigt");
  });

  it("⑤ ⭐ tout constaté ET statut posé : le feu passe au VERT", () => {
    const lignes = [Z("A", "durchgefuehrt"), Z("B", "durchgefuehrt")];
    const d = daten(lignes, MIT_STATUS, IST(lignes));
    const a = abschlussAmpel(d);
    expect(a.ampel).toBe("gruen");
    expect(a.abschliessbar).toBe(true);
    expect(a.text).toBe("alles vollständig");
  });

  it("⑥ une journée dont AUCUNE ligne n'est constatée n'est pas réclamée", () => {
    // On ne demande rien d'un jour dont personne n'a encore rien dit.
    expect(abschlussDatenJeSchicht([Z("A", "offen"), Z("B", "offen")], SANS_STATUS))
      .toEqual([]);
  });

  it("⑦ les journées ne se mélangent pas — une ligne ouverte AILLEURS "
    + "ne salit pas ce jour-ci", () => {
    const out = abschlussDatenJeSchicht([
      Z("A", "durchgefuehrt"),                 // block 0, tag 3 — complet
      Z("B", "offen", { tag: 4 }),             // autre jour : pas de groupe
      Z("C", "durchgefuehrt", { tag: 5 }), Z("D", "offen", { tag: 5 }),
    ], MIT_STATUS);
    const par = Object.fromEntries(out.map((d) => [d.schluessel, d.durchgefuehrt]));
    expect(par["0:3"], "ce jour-là, tout est constaté").toBe(true);
    expect(par["0:5"], "celui-là garde une ligne ouverte").toBe(false);
    expect(par["0:4"], "aucun constat : pas de groupe du tout").toBeUndefined();
  });

  it("⑧ `zeitenErfasst` et `teamErfasst` gardent LEUR propre donnée", () => {
    const sansZeit = daten([Z("A", "durchgefuehrt", { von: "", bis: "" })], MIT_STATUS);
    expect(sansZeit.teamErfasst).toBe(true);
    expect(sansZeit.zeitenErfasst, "pas d'heures : la Schicht compterait 0 h").toBe(false);
    expect(abschlussAmpel(sansZeit).ampel).toBe("rot");
  });

  it("⑨ une liste vide ou abîmée ne lève jamais", () => {
    for (const l of [null, undefined, [], [null]])
      expect(abschlussDatenJeSchicht(l, SANS_STATUS)).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : le groupement, l'Ampel et la vue d'ensemble.
//  Sens 1 (liste → Ampel)      : ce qu'on donne à lire décide de la couleur.
//  Sens 2 (Ampel → Übersicht)  : le compteur que l'écran affiche découle des
//    mêmes points — et cesse enfin de compter deux fois le même fait.
// ------------------------------------------------------------
describe("n°194 · KETTE — de la liste jusqu'au bandeau ABSCHLUSS", () => {
  /** Le terrain mesuré en KW 32 : deux journées, quatre lignes, toutes
   *  constatées, aucun statut de jour posé. */
  const KW32 = [
    Z("T14-MA-B", "nicht_durchgefuehrt"), Z("T14-MA-C", "nicht_durchgefuehrt"),
    Z("X", "durchgefuehrt", { tag: 2 }), Z("Y", "durchgefuehrt", { tag: 2 }),
  ];

  it("⑩ ⭐ le bandeau ne réclame plus qu'UNE chose par journée, pas deux", () => {
    const u = abschlussUebersicht(
      abschlussDatenJeSchicht(KW32, SANS_STATUS).map(abschlussAmpel));
    const noms = u.haeufigsteGruende.map((g) => g.was);
    expect(noms).toContain("kein Status gesetzt (Erfolgreich / Problem / Ausfall …)");
    expect(noms, "le doublon a disparu").not.toContain("Durchführung nicht bestätigt");
  });

  it("⑪ ⭐ l'ancien calcul donnait DEUX motifs au MÊME nombre — la signature "
    + "du défaut, lisible à l'écran", () => {
    const alt = KW32.reduce((acc, z) => {          // l'ancien : une seule source
      const k = z.block + ":" + z.tag;
      if (!acc.has(k)) acc.set(k, abschlussAmpel({ durchgefuehrt: false,
        statusGesetzt: false, teamErfasst: true, zeitenErfasst: true, lnNoetig: false }));
      return acc;
    }, new Map());
    const u = abschlussUebersicht([...alt.values()]);
    const par = Object.fromEntries(u.haeufigsteGruende.map((g) => [g.was, g.anzahl]));
    expect(par["Durchführung nicht bestätigt"]).toBe(2);
    expect(par["kein Status gesetzt (Erfolgreich / Problem / Ausfall …)"]).toBe(2);
    expect(par["Durchführung nicht bestätigt"],
      "toujours égaux : un seul fait compté deux fois")
      .toBe(par["kein Status gesetzt (Erfolgreich / Problem / Ausfall …)"]);
  });

  it("⑫ ⭐ le feu reste ROUGE tant que le statut manque — on n'a pas "
    + "blanchi la journée, on a retiré un reproche faux", () => {
    const ampeln = abschlussDatenJeSchicht(KW32, SANS_STATUS).map(abschlussAmpel);
    expect(ampeln.every((a) => a.ampel === "rot")).toBe(true);
    expect(abschlussUebersicht(ampeln).rot).toBe(2);
    expect(abschlussUebersicht(ampeln).quote, "0 % vollständig, comme à l'écran").toBe(0);
  });

  it("⑬ ⭐ statut posé partout : 100 % et plus aucun point", () => {
    const ampeln = abschlussDatenJeSchicht(KW32, MIT_STATUS, IST(KW32)).map(abschlussAmpel);
    const u = abschlussUebersicht(ampeln);
    expect(u.gruen).toBe(2);
    expect(u.rot).toBe(0);
    expect(u.quote).toBe(100);
    expect(u.haeufigsteGruende).toEqual([]);
  });
});
