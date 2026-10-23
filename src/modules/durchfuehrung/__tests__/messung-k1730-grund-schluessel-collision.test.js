// ============================================================
//  03.09.2026 (soir) · MESURE K-1730 — LA CLEF « Grund » EST PRISE PAR
//  « Base » : LA CLOCHE DU CONSTAT NÉGATIF RESTE BILINGUE.
//
//  DOCTRINE DU MESUREUR : ce banc ne répare rien (poser une clef
//  désambiguïsée est un geste du catalogue, src/i18n*.js, hors ma
//  propriété). Il REJOUE la cloche réelle
//  (`durchfuehrungRepository.setzen(status:"nicht_durchgefuehrt")`,
//  exactement le chemin de production) et mesure DEUX faits, tous deux vrais
//  en même temps :
//
//   (a) la collision au catalogue existe bel et bien — `ttFor(l,"Grund")`
//       rend « Base »/« Base » (fr/en), jamais « raison » — pour les cinq
//       langues ;
//   (b) EN CONSÉQUENCE, la cloche que reçoit un salarié non-germanophone
//       porte AUJOURD'HUI un mot allemand nu (« Grund: … ») au milieu d'une
//       phrase par ailleurs entièrement traduite — et poser naïvement
//       `tt("Grund")` à cet endroit dirait « Base : Krank gemeldet », un
//       contresens.
//
//  Le test ⑤ de `agenten-finition-i18n-glocke-nicht-durchgefuehrt.test.js`
//  (hors propriété) a déjà NOMMÉ cette dette comme volontaire ; ce banc-ci
//  mesure le fait visible qui en résulte à l'écran, pas la décision de
//  l'avoir laissée ainsi.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { durchfuehrungRepository } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { grundLabel } from "../logic.js";
import { setActiveLang, ttFor } from "../../../i18n.js";
import KATALOG from "../../../i18n.auto.js";

const TAG = "31.08-06.09.26";
const SCHICHT = "b0:t3:p0-k1730";
const MA = "MA-K1730";
const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];

const glocke = async () =>
  ((await notificationsRepository.list({ art: "ma", id: MA })) || [])
    .find((n) => n && n.id === `durchfuehrung:${TAG}:${SCHICHT}`);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});
afterEach(() => setActiveLang("de"));

describe("K-1730 — « Grund » collisionne avec « Base » au catalogue", () => {
  it("(a) LE FAIT AU CATALOGUE : pour fr et en, « Grund » traduit rend « Base », jamais « raison/reason »", () => {
    expect(ttFor("fr", "Grund")).toBe("Base");
    expect(ttFor("en", "Grund")).toBe("Base");
    // tr/pl/ro portent bien « raison », eux : la collision est LOCALISÉE à
    // fr/en, pas une propriété générale de la clef.
    expect(ttFor("tr", "Grund")).not.toBe("Grund");
    expect(ttFor("tr", "Grund")).not.toBe("Base");
  });

  it("(b) LE FAIT À L'ÉCRAN : la cloche réelle du constat négatif, lue en français, porte un mot allemand nu — et le corriger à la main dirait un contresens", async () => {
    await durchfuehrungRepository.setzen({
      tag: TAG, name: "Marek Kowal", maId: MA, schichtKey: SCHICHT,
      akteur: "Einsatzleitung", baustelle: "BAU-K1730", datumLabel: "Do 03.09.26",
      schichtDatum: "2026-09-03", status: "nicht_durchgefuehrt", grundId: "krank",
    });
    const g = await glocke();
    setActiveLang("fr");

    // Le mot allemand vit AUJOURD'HUI, nu, dans le texte écrit — la cloche
    // est composée UNE FOIS à l'écriture (tt() y est déjà appliqué pour les
    // quatre autres segments, cf. le test ② du fichier voisin) ; « Grund »
    // reste le seul fragment allemand qui survivrait à une relecture fr.
    expect(g.text).toContain("Grund: " + grundLabel("krank"));
    expect(g.text.includes("Raison") || g.text.includes("raison"),
      "un salarié fr lit un mélange de deux langues dans la MÊME phrase — « Grund » n'est traduit nulle part ici")
      .toBe(false);

    // LE CONTRESENS que la « réparation évidente » (poser tt("Grund") au
    // point d'écriture) produirait AUJOURD'HUI, tant que la clef reste
    // partagée avec « Base » :
    const texteSiOnTraduisaitNaivement = g.text.replace(
      "Grund: ", ttFor("fr", "Grund") + ": ",
    );
    expect(texteSiOnTraduisaitNaivement, "« Base : Krank gemeldet » — un contresens, pas une traduction")
      .toContain("Base: " + grundLabel("krank"));
  });

  it("(c) 04.09.2026 : la clef désambiguïsée « Grund: » existe dans les cinq langues, et ne collisionne plus avec « Grund » (Base)", () => {
    for (const l of SPRACHEN) {
      // 16.10.2026 — CORRECTIF DE L12, pose ici par L10 (ce banc est dans
      // le perimetre `durchfuehrung`) et credite a son auteur : le diagnostic
      // et le remplacement sont de lui, mot pour mot.
      //
      // CETTE CLAUSE DISAIT « la candidate ECARTEE ne rend rien », en le
      // mesurant par `ttFor(l, "Grund (Meldung)")`. Elle ne tenait que parce
      // que `ttFor` faisait une recherche EXACTE, la ou `tt` resolvait deja
      // par la tete : les deux ont ete unifies sur `ausWoerterbuch` (S010-6),
      // et « Grund (Meldung) » se resout desormais par sa tete en
      // « Base (Meldung) » — comme `tt` le faisait DEJA sur la base.
      // Rien n'a change a l'ecran (aucun ecran ne rend cette chaine : elle
      // n'existe que dans ce banc et au registre K-1730, ou elle etait la
      // SECONDE candidate, non retenue). On mesure donc ce que la clause
      // voulait dire, et qu'aucune strategie de resolution ne peut casser :
      // la candidate ecartee n'est PAS au catalogue.
      for (const d of [KATALOG[l] || {}])
        expect(Object.prototype.hasOwnProperty.call(d, "Grund (Meldung)"),
          `${l} : la candidate ecartee ne doit pas etre au catalogue`).toBe(false);
      expect(ttFor(l, "Grund:"), `${l} : la clef porte sa traduction`).not.toBe("Grund:");
      expect(ttFor(l, "Grund:"), `${l} : jamais le contresens « Base »`).not.toMatch(/^Base/);
    }
  });
});
