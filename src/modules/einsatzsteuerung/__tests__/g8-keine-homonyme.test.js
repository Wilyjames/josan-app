// ============================================================
//  GARDE G8 — AUCUN HOMONYME ENTRE CE MODULE ET SES VOISINS.
//
//  Le défaut n°152 était un homonyme de PERSONNES : deux « Müller », un seul
//  nom écrit, et l'app choisissait le mauvais avec confiance. U3.3 a montré
//  que la même chose arrive aux FONCTIONS.
//
//  J'avais exporté `istUeberfaellig`. `koordination/logic.js` exporte déjà ce
//  nom — mais la sienne prend un TODO (`istUeberfaellig(t, now)`) là où la
//  mienne prenait une DATE. Importer la mauvaise ne lève rien : elle rend
//  `false` en silence. C'est-à-dire exactement la forme du défaut n°154 que
//  cette même unité venait de fermer.
//
//  Renommée `fristUeberschritten`. Ce banc empêche la prochaine.
//
//  POURQUOI UN BANC ET PAS UNE RELECTURE.
//  Une collision de noms ne se voit pas à la relecture : les deux fichiers
//  sont loin l'un de l'autre, et chacun est correct isolément. Elle se voit
//  MÉCANIQUEMENT, ou pas du tout.
//
//  CE QUE CE BANC N'INTERDIT PAS : réexporter volontairement le même symbole
//  (`export { x } from …`), qui est le contraire d'un homonyme — c'est LA
//  MÊME fonction, source unique. `expiredCerts` en est un cas : elle vit ici
//  et `planungsAssistent` la réexporte. On compare donc les IDENTITÉS, pas
//  seulement les noms.
// ============================================================
import { describe, it, expect } from "vitest";
import * as einsatz from "../logic.js";
import * as koordination from "../../koordination/logic.js";
import * as todo from "../../todo/logic.js";
import * as unterkunft from "../../unterkunft/logic.js";
import * as notation from "../../notation/logic.js";
import * as verwaltung from "../../verwaltung/logic.js";

const VOISINS = [
  ["koordination", koordination],
  ["todo", todo],
  ["unterkunft", unterkunft],
  ["notation", notation],
  ["verwaltung", verwaltung],
];

describe("G8 — pas d'homonyme entre einsatzsteuerung et ses voisins", () => {
  it("aucun nom exporté ne désigne DEUX choses différentes", () => {
    const mien = einsatz;
    const collisions = [];
    for (const [nom, mod] of VOISINS) {
      for (const k of Object.keys(mod)) {
        if (!(k in mien)) continue;
        // Meme nom ET meme identite = reexport volontaire, source unique.
        // C'est le CONTRAIRE d'un homonyme : on le laisse passer.
        if (mien[k] === mod[k]) continue;
        collisions.push(`${nom}.${k}`);
      }
    }
    expect(
      collisions,
      "deux choses differentes sous un meme nom : importer la mauvaise ne "
      + "leve rien, elle rend un resultat faux EN SILENCE (n152 / n154)",
    ).toEqual([]);
  });

  it("le renommage de U3.3 tient : `fristUeberschritten`, pas `istUeberfaellig`", () => {
    expect(einsatz.fristUeberschritten, "la mienne prend une DATE").toBeTypeOf("function");
    expect("istUeberfaellig" in einsatz, "ce nom appartient a koordination").toBe(false);
    expect(koordination.istUeberfaellig, "…et elle y est toujours").toBeTypeOf("function");
  });
});
