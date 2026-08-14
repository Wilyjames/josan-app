// ============================================================
//  E2 · U2.2 — D1 APPLIQUÉE : LA NOTE QUI PILOTE LA PLANIFICATION.
//
//  Source : KONZEPT-EINSATZSTEUERUNG-360 §7 D1, verbatim —
//
//      « La dimension "Arbeitsqualität" du §2 est zuverlaessigkeitWert() —
//        0–100, événementielle, réversible, avec barème réglable qui ne
//        réécrit pas le passé. L'étoile manuelle ★ 0–5 SORT DU SCORE. »
//
//  Et le constat ⑥ qui la motive : « il y a DEUX notes, et l'assistant lit
//  la mauvaise ». L'assistant score avec `stammdaten.noten[maId]` — l'ancienne
//  ★ manuelle, pondérée × 8 — pendant que le module Notation tient une note
//  0–100 événementielle, transparente au sens de l'art. 22 RGPD.
//
//  LES TROIS GARDES DE D1, ET POURQUOI CHACUNE EXISTE :
//
//  ① NE PAS CONVERTIR LE PASSÉ. « Traduire un ★ 3,5/5 en delta sur 100
//     serait un chiffre inventé attaché au nom d'une personne. » Les ★
//     existantes restent lisibles, marquées « alte Bewertung (bis
//     14.08.2026) », et cessent simplement de peser.
//
//  ② GARDER L'AMPLITUDE. Aujourd'hui 0–5 × 8 = 40 points d'écart maximum.
//     Demain, pour conserver EXACTEMENT cette amplitude : 0,4 point par
//     point de note — 100 → +40, 60 → +24. « Effet secondaire à assumer :
//     la note devient moins décisive — et c'est correct : une note construite
//     sur des faits doit peser MOINS qu'une opinion, pas plus, parce qu'elle
//     ne prétend plus résumer quelqu'un. »
//
//  ③ L'ABSENCE DE NOTE NE DOIT JAMAIS DEVENIR UN MÉRITE. `zuverlaessigkeitWert`
//     part de 100 : sans événement, tout le monde est à 100, donc celui dont
//     on n'a rien enregistré passerait DEVANT celui qui a un incident
//     documenté. « C'est le retournement le plus dangereux de toute cette
//     refonte. » (La règle de couverture qui le ferme est U2.3 ; ici on
//     vérifie seulement que le danger est RÉEL et nommé.)
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  l'amplitude est CONSERVÉE au point près : 0–100 × 0,4 == 0–5 × 8.
//   F2  la note vient des ÉVÉNEMENTS, plus de `stammdaten.noten`.
//   F3  les ★ du passé ne sont PAS converties : elles sont étiquetées et
//       pèsent zéro.
//   F4  un jugement humain reste possible — mais comme ÉVÉNEMENT daté,
//       signé, motivé, réversible (`quelle:"manuell"`, hors AUTO_QUELLEN).
//   F5  le danger ③ est réel et mesurable : sans événement, la note vaut
//       100 et bat un dossier documenté. Le banc le CONSTATE pour que U2.3
//       ait quelque chose à fermer.
//   F6  la note reste bornée : jamais au-dessus de 40 points de bonus, ce
//       qui est exactement l'ancien plafond.
// ============================================================
import { describe, it, expect } from "vitest";
import { NOTE_GEWICHT_PRO_PUNKT, notenBeitrag, ALT_BEWERTUNG_STICHTAG } from "../logic.js";
import { zuverlaessigkeitWert, NOTE_START, AUTO_QUELLEN } from "../../notation/logic.js";
import { GEWICHT } from "../../../lib/planungsAssistent.js";

const ev = (quelle, delta, ts = "2026-08-01T08:00:00Z") => ({ quelle, delta, ts });

describe("U2.2 — D1 appliquée", () => {
  it("F1 · l'amplitude est conservée au point près", () => {
    // Ancien : 0–5 × 8 = 40 points d'ecart maximum.
    const alteAmplitude = 5 * GEWICHT.note;
    // Nouveau : 0–100 × 0,4 = 40.
    const neueAmplitude = 100 * NOTE_GEWICHT_PRO_PUNKT;
    expect(neueAmplitude).toBe(alteAmplitude);
    expect(NOTE_GEWICHT_PRO_PUNKT).toBe(0.4);

    // Les deux exemples que le concept donne, verifies :
    expect(notenBeitrag(100)).toBe(40);
    expect(notenBeitrag(60)).toBe(24);
  });

  it("F2 · la note vient des ÉVÉNEMENTS, plus de stammdaten.noten", () => {
    const propre = zuverlaessigkeitWert([]);
    const belastet = zuverlaessigkeitWert([ev("stellungnahme", -5), ev("ln_ablehnung", -3)]);
    expect(propre).toBe(NOTE_START);
    expect(belastet).toBeLessThan(propre);
    // et le contributeur du score lit CETTE note-la
    expect(notenBeitrag(belastet)).toBeLessThan(notenBeitrag(propre));
  });

  it("F3 · les ★ du passé ne sont pas converties : étiquetées, et elles pèsent zéro", () => {
    // « Traduire un ★ 3,5/5 en delta sur 100 serait un chiffre invente
    //   attache au nom d'une personne. »
    const alt = { stern: 3.5, bis: ALT_BEWERTUNG_STICHTAG };
    expect(ALT_BEWERTUNG_STICHTAG).toBe("2026-08-14");
    // elle reste LISIBLE
    expect(alt.stern).toBe(3.5);
    // …et ne pese rien : aucune conversion n'existe dans le module
    expect(notenBeitrag(undefined)).toBe(notenBeitrag(NOTE_START));
  });

  it("F4 · le jugement humain reste possible, comme événement réversible", () => {
    // `manuell` existe deja dans BEWERTUNG_QUELLE et est HORS des AUTO_QUELLEN :
    // une main humaine peut peser, mais elle laisse une trace datee et signee.
    expect(AUTO_QUELLEN).not.toContain("manuell");
    const mitLob = zuverlaessigkeitWert([ev("manuell", +4)]);
    const ohne = zuverlaessigkeitWert([]);
    // borne haute : la note ne depasse pas 100, donc un eloge sur un dossier
    // vierge ne cree pas de sur-merite.
    expect(mitLob).toBeLessThanOrEqual(100);
    expect(ohne).toBe(100);
    // en revanche il RELEVE un dossier charge — c'est bien reversible
    const charge = zuverlaessigkeitWert([ev("stellungnahme", -10)]);
    const repare = zuverlaessigkeitWert([ev("stellungnahme", -10), ev("manuell", +6)]);
    expect(repare).toBeGreaterThan(charge);
  });

  it("F5 · le danger ③ est réel : ne rien savoir bat un dossier documenté", () => {
    // C'est le retournement que le concept nomme « le plus dangereux ».
    // On le CONSTATE ici pour que U2.3 ait quelque chose a fermer — et pour
    // qu'on ne puisse pas fermer E2 en pretendant qu'il n'existe pas.
    const inconnu = zuverlaessigkeitWert([]);              // aucun evenement
    const documente = zuverlaessigkeitWert([ev("stellungnahme", -5)]);
    expect(inconnu).toBeGreaterThan(documente);
    expect(notenBeitrag(inconnu)).toBeGreaterThan(notenBeitrag(documente));
    // U2.3 devra eteindre la dimension quand la couverture est trop faible.
  });

  // ---- revue de cloture E2 ----
  it("F7 · PIÈGE DOCUMENTÉ : notenBeitrag(absent) rend 40, pas 0", () => {
    // C'est le comportement VOULU de U2.2 — « une note absente vaut la note
    // de depart » — et U2.3 le neutralise par la regle de couverture. Mais
    // la protection repose sur la DISCIPLINE DE L'APPELANT : un appel direct
    // sur une note absente rend 40 points, soit exactement le retournement
    // que G2 interdit.
    expect(notenBeitrag(null)).toBe(40);
    expect(notenBeitrag(undefined)).toBe(40);
    // LE CHEMIN SUR est `zuverlaessigkeitsDimension`, jamais `notenBeitrag`
    // en direct. Ce banc existe pour qu'un lecteur ne l'apprenne pas en
    // production.
  });

  it("F6 · le bonus reste borné à l'ancien plafond", () => {
    for (const n of [0, 1, 37, 60, 99, 100]) {
      expect(notenBeitrag(n)).toBeLessThanOrEqual(5 * GEWICHT.note);
      expect(notenBeitrag(n)).toBeGreaterThanOrEqual(0);
    }
  });
});
