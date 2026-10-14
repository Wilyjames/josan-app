// ============================================================
//  VT2609 · LES 28 SOIRS, JUGÉS UN PAR UN — `ORAKEL_SOIR=28`
//
//  Le §2 du concept veut l'oracle fermé 28 soirs sur 28. La mesure officielle
//  est celle de `bilan.mjs`, et elle dépend de ce que les gestes du Drehbuch
//  CITENT : 21 des 28 soirs ne citent rien, donc ils ne sont ni fermés ni
//  ouverts, et aucun travail sur l'oracle ne peut les fermer seul.
//
//  CE QUE CET INSTRUMENT ÉTABLIT, ET CE QU'IL N'ÉTABLIT PAS. Il joue
//  `abendUrteilMessen` sur les 28 jours, contre le monde DU SOL rejoué jusqu'à
//  chacun : il prouve donc que l'oracle du soir est complet et juste pour les
//  28 soirs, et que le jour où le joueur du banc appellera cette fonction avec
//  SON monde, rien du côté de l'oracle ne retiendra la fermeture. Il ne dit
//  RIEN du banc, et il ne remplace pas la mesure de `bilan.mjs` : un soir n'est
//  « fermé » au sens du concept que lorsque le monde JOUÉ est jugé.
//
//  Il ne tourne pas dans la suite : sans `ORAKEL_SOIR=28` il se saute, parce
//  qu'il rejoue 28 mondes et que ce coût n'a pas à être payé par tous.
//
//    ORAKEL_SOIR=28 TZ=Europe/Berlin npx vitest run src/__tests__/vt2609/welt/_orakel-soir-28.test.js
// ============================================================
import process from "node:process";
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { abendUrteilMessen } from "./messung.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const ORAKEL = JSON.parse(readFileSync(join(ICI, "orakel.json"), "utf8"));
const AN = process.env.ORAKEL_SOIR === "28";

/** Les 28 soirs, lus à l'oracle lui-même : jamais une liste écrite en dur. */
const SOIRS = [...new Set([
  ...Object.keys((ORAKEL.tagesJalon && ORAKEL.tagesJalon.tage) || {}),
  ...Object.keys((ORAKEL.winterJalon && ORAKEL.winterJalon.tage) || {}),
])].sort();

describe.skipIf(!AN)("VT2609 · les 28 soirs de l'oracle, jugés un par un", () => {
  it("l'oracle porte un jalon pour chacun des 28 soirs, et pas un de plus", () => {
    expect(SOIRS.length, "vingt et un jours du lauf plus les sept jours d'hiver").toBe(28);
    expect(SOIRS[0]).toBe("2026-11-26");
    expect(SOIRS[SOIRS.length - 1]).toBe("2027-01-07");
  });

  it("chacun des 28 soirs est FERMÉ sur le monde du sol, et nomme ses écarts s'il y en a", async () => {
    const urteile = [];
    for (const tag of SOIRS) urteile.push(await abendUrteilMessen(tag, ORAKEL));
    // Le verdict d'abord dans sa forme la plus parlante : les écarts, nommés. Si un soir
    // ouvrait, le message dirait QUEL compteur et de combien, et non « 27 sur 28 ».
    const offen = urteile.filter((u) => u.geschlossen !== true);
    expect(offen.map((u) => `${u.tag} : ${u.abweichungen.map((a) => `${a.zaehler} soll ${a.soll} ist ${a.ist}`).join(", ") || u.grund}`),
      "aucun soir ne doit rester ouvert sur le monde du sol").toEqual([]);
    expect(urteile.filter((u) => u.geschlossen === true).length, "les 28 soirs sont fermés").toBe(28);
    // Et chaque soir a bien jugé quelque chose : un soir « fermé » sans compteur mesuré
    // serait un faux vert, exactement le piège du « rien à juger » de `bilan.mjs`.
    for (const u of urteile) expect(u.geprueft, `${u.tag} : le soir juge ses compteurs`).toBeGreaterThan(0);
  }, 900000);
});
