// ROUGE VOULU : le monde de banc (boot-bank) date les semaines après le passage à l'heure d'hiver d'un DIMANCHE (« 08.11-14.11.26 » au lieu de « 09.11-15.11.26 ») — à verdir par la correction dans scripts/r33/boot-bank/welt.mjs (l. 103)
// ============================================================
//  PARCOURS 092 (11.11.2026) — FAUTE DU BANC, PAS DE L'APP.
//
//  MESURÉ : `weltBauen()` lancé sur le poste (fuseau Europe/Berlin, celui de
//  la maison) ; l'écran Leistungsnachweise du master montrait « KW 45 ·
//  08.11-14.11.26 » et une box « 08.11.26 – 14.11.26 » dont les puces
//  disaient « Mo Di Do So » : la semaine du banc commençait un dimanche.
//  Cause : l. 103, `new Date(start.getTime() + i * 7 * 86400000)` — une
//  semaine n'a pas toujours 7 × 86 400 000 ms. Le 25.10.2026 en compte une
//  heure de plus : le « lundi 00:00 » devient « dimanche 23:00 », et
//  `wochenTag` (getDate local) écrit le dimanche. Toutes les semaines après
//  le 25.10 (10 sur 25) sont mal nommées, ce qui fausse tout parcours joué
//  sur novembre-décembre sans `TZ=UTC`.
//
//  CORRECTION PROPOSÉE (même ligne, une pour une) :
//    const montag = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i * 7);
//  (le calendrier local, jamais les millisecondes — comme lib/woche.js).
//  Domaine : scripts/r33 (monde de banc), pas un module de src/modules.
// ============================================================
import { describe, it, expect } from "vitest";
import process from "node:process";

describe("PARCOURS 092 · le monde de banc nomme ses semaines par leur lundi", () => {
  it("à Berlin, chaque clé plan:week:<tag> commence un lundi, avant ET après le 25.10.2026", async () => {
    const altTz = process.env.TZ;
    process.env.TZ = "Europe/Berlin";
    let tags;
    let db = null;
    try {
      const { weltBauen } = await import("../../../scripts/r33/boot-bank/welt.mjs");
      ({ db, tags } = await weltBauen({}));
    } finally {
      if (db) await db.close();
      if (altTz === undefined) delete process.env.TZ; else process.env.TZ = altTz;
    }
    // Le tag « JJ.MM-JJ.MM.AA » : son premier jour doit être un lundi.
    const keinMontag = tags.filter((t) => {
      const m = /^(\d{2})\.(\d{2})-\d{2}\.\d{2}\.(\d{2})$/.exec(t);
      if (!m) return true;
      // l'année du premier jour : celle du dimanche final, sauf passage d'année (décembre → janvier)
      let jahr = 2000 + Number(m[3]);
      if (Number(m[2]) === 12 && /-\d{2}\.01\./.test(t)) jahr -= 1;
      return new Date(Date.UTC(jahr, Number(m[2]) - 1, Number(m[1]))).getUTCDay() !== 1;
    });
    expect(tags.length).toBeGreaterThanOrEqual(25);   // M8 nuit 1121 : fenêtre glissante après le 03.01.2027
    expect(keinMontag, "semaines dont le premier jour n'est pas un lundi").toEqual([]);
  }, 300000);
});
