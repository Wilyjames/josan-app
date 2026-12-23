// ============================================================
//  28.08 · DÉFAUT n°378 — UN EXPORT DU LOHN NE LAISSAIT NI QUI NI QUAND.
//
//  MESURÉ EN PRODUCTION (K-0039, sonde SCHIRM lohn-verlauf-temoin, volet 2) :
//  après un clic sur le bouton CSV de LOHN-MONAT — AUTOMATISCH, le Verlauf
//  filtré sur le domaine « lohn » comptait 146 entrées, et pas UNE ne portait
//  un export. Les réglages de paie, eux, tracent depuis le n°226.
//
//  LE SOLL est le Wortlaut de A13, verbatim, qui met les deux gestes sur la
//  même ligne : « Chaque réglage de paie change avec témoin […] ; CHAQUE
//  EXPORT LAISSE QUI ET QUAND ». Un export est justement le geste qui fait
//  SORTIR la paie de l'app, vers le Steuerberater — c'est celui qu'un litige
//  interroge en premier, et c'était le seul que le journal ne voyait pas.
//
//  FAMILLE (iii) — LE DÉCLENCHEUR MANQUANT : la machine du témoin existait
//  (`logEreignis`, et son usage local `journal()`/`spur()` dans le même
//  fichier), elle était juste, elle était lue — rien ne l'appelait quand
//  l'événement « un fichier de paie quitte la maison » arrivait.
//
//  DEUX ASSERTIONS, DEUX ÉTAGES.
//  ① CE QUE LA LIGNE DIRA — l'entrée écrite par une porte d'export se lit
//     à l'écran, sujet compris, par le MÊME `bezugText` que le n°136 : sans
//     lui, la ligne dirait « un export » sans dire lequel ni de quel mois.
//  ② QU'AUCUNE PORTE NE REDEVIENNE MUETTE — c'est le défaut lui-même qui
//     l'exige : il n'est pas né d'une règle fausse mais d'une porte qu'on
//     n'a pas pensé à câbler. La garde compte donc les SEPT sorties du
//     module par leur toast de succès (le seul endroit où un export se
//     déclare réussi) et exige le témoin juste au-dessus de chacune. Une
//     huitième porte ajoutée sans témoin fait rougir ce test.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { bezugText } from "../../../lib/konsequenzen.js";

const SRC = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
const LIGNES = SRC.split(/\r?\n/);

describe("n°378 · chaque export laisse qui et quand", () => {
  it("① la ligne du journal nomme la porte, le mois et le fichier", () => {
    expect(bezugText({
      domaene: "lohn", aktion: "export datev",
      ref: { modul: "Lohn-Monat", monat: "2026-08", datei: "Josan_DATEV_Lohn_2026-08.csv", mitarbeiter: 7 },
    })).toBe("modul: Lohn-Monat · monat: 2026-08 · datei: Josan_DATEV_Lohn_2026-08.csv · mitarbeiter: 7");
  });

  it("② l'export d'UN homme nomme l'homme, pas seulement la période", () => {
    expect(bezugText({
      domaene: "lohn", aktion: "export csv",
      ref: { modul: "Mitarbeiter-Verlauf", mitarbeiter: "P-R01-VOLLZEIT", zeitraum: "2026-08" },
    })).toBe("modul: Mitarbeiter-Verlauf · mitarbeiter: P-R01-VOLLZEIT · zeitraum: 2026-08");
  });

  it("③ le témoin est écrit APRÈS la sortie du fichier, et ne peut pas la retenir", () => {
    const corps = SRC.slice(SRC.indexOf("function exportSpur"), SRC.indexOf("function exportSpur") + 300);
    expect(corps).toMatch(/try\s*\{[^}]*logEreignis\(/);
    expect(corps).toMatch(/catch\s*\{/);          // un journal muet ne bloque jamais un export
    expect(corps).toMatch(/domaene:\s*"lohn"/);   // le filtre « Lohn » de l'écran Verlauf doit la voir
  });

  it("④ LES SEPT PORTES : chaque export qui se déclare réussi a laissé sa trace", () => {
    const portes = LIGNES
      .map((l, i) => ({ i, l }))
      .filter(({ l }) => /(?:toast\(|exportGesagt\(toast, )tt\("[^"]*(exportiert|Export erstellt)"\)[,)]/.test(l));
    expect(portes.length).toBe(7);
    const muettes = portes.filter(({ i }) =>
      !LIGNES.slice(Math.max(0, i - 5), i).some((l) => /exportSpur\(/.test(l)));
    expect(muettes.map(({ i, l }) => `l.${i + 1}: ${l.trim()}`)).toEqual([]);
  });
});
