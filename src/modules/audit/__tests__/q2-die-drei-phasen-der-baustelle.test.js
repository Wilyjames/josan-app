// ============================================================
//  07.10.2026 · Q2 — LES TROIS PHASES DU CHANTIER.
//
//  ORDRE DE LE PROPRIÉTAIRE : « Pour le controle qualité son profil devrait etre
//  orienté en trois phase...preparation avant le baustelle ..le travail fait
//  pendant le baustelle et ce qui vient apres le baustelle. »
//
//  CE QUE CE BANC GARDE, et c'est la seule chose qui compte vraiment ici :
//  que la SECONDE lecture ne soit pas un SECOND COMPTAGE. Les six espaces du
//  §8 et les trois phases rangent les mêmes faits ; la somme doit donc être
//  la même des deux côtés, à l'unité près, sur un monde réel. Un écran qui
//  montrerait « 14 ouverts » en haut et trois colonnes de 5, 6 et 5 en
//  dessous ne serait pas deux fois juste, il serait faux une fois.
//
//  ET QUE LA PHASE SOIT LUE CHEZ SON PRODUCTEUR. Le champ `schicht` d'une
//  règle existe depuis la provenance (`HERKUNFT_SCHICHTEN`) : la maison n'a
//  pas de seconde table à tenir, et le jour où une règle neuve arriverait
//  sans couche, le fait irait dans `ohnePhase` au lieu d'être rangé au
//  hasard dans « avant ».
// ============================================================
import { describe, it, expect } from "vitest";
import { ENTSCHEIDUNG_REGELN, regelVon } from "../../../lib/entscheidungen.js";
import { HERKUNFT_SCHICHTEN } from "../../../lib/herkunft.js";
import { QM_PHASEN, QM_RAEUME, phaseVonRegel, qmLage } from "../qmLage.js";

describe("Q2 · les trois phases sont celles de la maison, pas une table de plus", () => {
  it("leurs codes SONT les trois couches de la provenance, dans le même ordre", () => {
    expect(QM_PHASEN.map((p) => p.code)).toEqual([...HERKUNFT_SCHICHTEN]);
    expect(QM_PHASEN).toHaveLength(3);
  });

  it("chacune porte un mot et une phrase : une colonne sans titre ne guide personne", () => {
    for (const p of QM_PHASEN) {
      expect(p.wort, `la phase « ${p.code} » doit porter son mot`).toBeTruthy();
      expect(p.satz.length, `la phase « ${p.code} » doit dire ce qu'on y fait`).toBeGreaterThan(40);
    }
  });

  it("la phase se LIT sur la règle, elle ne se devine pas", () => {
    // Deux cas pris chez le producteur, un de chaque bout de la chaîne.
    expect(phaseVonRegel("schicht_unbestaetigt")).toBe(regelVon("schicht_unbestaetigt").schicht);
    expect(phaseVonRegel("ln_fehlt")).toBe(regelVon("ln_fehlt").schicht);
    // Et ce qui n'est pas une règle n'a pas de phase : null, jamais « plan ».
    expect(phaseVonRegel("regel_die_es_nicht_gibt")).toBe(null);
    expect(phaseVonRegel("")).toBe(null);
    expect(phaseVonRegel(null)).toBe(null);
  });

  it("TOUTES les règles des six espaces portent aujourd'hui leur couche", () => {
    // Si ce contrôle tombe un jour, ce n'est pas lui qu'il faut corriger :
    // c'est la règle neuve qui doit dire à quel moment du chantier elle vit.
    const sans = [];
    for (const r of QM_RAEUME)
      for (const regel of r.regeln)
        if (!phaseVonRegel(regel)) sans.push(`${r.code}/${regel}`);
    expect(sans, `règle(s) sans couche : ${sans.join(", ")}`).toEqual([]);
  });

  it("aucune règle de la file entière ne porte une couche inconnue", () => {
    for (const r of ENTSCHEIDUNG_REGELN) {
      if (!r.schicht) continue;
      expect(HERKUNFT_SCHICHTEN, `« ${r.regel} » porte « ${r.schicht} »`).toContain(r.schicht);
    }
  });
});

describe("Q2 · la seconde lecture ne compte jamais deux fois", () => {
  // Un monde vide est un monde : la file rend alors ses faits « non mesurés »,
  // et c'est exactement le cas où un écran bavard inventerait des zéros.
  const welt = {};

  it("sans monde lu, il n'y a pas de Lage du tout — et surtout pas des zéros", () => {
    expect(qmLage(null, { profil: "qm" })).toBe(null);
    expect(qmLage("", { profil: "qm" })).toBe(null);
  });

  it("la somme des phases égale la somme des espaces, sur le même monde", () => {
    const l = qmLage(welt, { profil: "qm" });
    expect(l).not.toBe(null);
    const parPhase = l.phasen.reduce((n, p) => n + p.offen, 0);
    const parRaum = l.raeume.reduce((n, r) => n + r.offen, 0);
    expect(parPhase + l.ohnePhase.length).toBe(parRaum);
    expect(parRaum).toBe(l.offen);
  });

  it("les sources muettes ne sont RANGÉES dans aucune phase", () => {
    const l = qmLage(welt, { profil: "qm" });
    // « non mesuré » n'est pas une tâche : lui donner une phase le ferait
    // passer pour du travail qui attend.
    const faktenDerPhasen = l.phasen.flatMap((p) => p.raeume.flatMap((r) => r.fakten));
    for (const e of faktenDerPhasen) expect(e.nichtGemessen).toBeFalsy();
  });

  it("les six espaces ne bougent pas d'une ligne : la phase est une LECTURE de plus", () => {
    const l = qmLage(welt, { profil: "qm" });
    expect(l.raeume.map((r) => r.code)).toEqual(QM_RAEUME.map((r) => r.code));
    // Chaque espace nommé dans une phase existe bien parmi les six.
    const codes = new Set(QM_RAEUME.map((r) => r.code));
    for (const p of l.phasen)
      for (const r of p.raeume) expect(codes).toContain(r.code);
  });

  it("une phase vide ne porte pas de fait urgent inventé", () => {
    const l = qmLage(welt, { profil: "qm" });
    for (const p of l.phasen) {
      if (p.offen === 0) expect(p.dringend).toBe(null);
      else expect(p.dringend).toBeTruthy();
    }
  });
});
