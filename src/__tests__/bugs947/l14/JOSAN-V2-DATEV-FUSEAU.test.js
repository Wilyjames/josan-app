// ============================================================
//  BUGS-947 · LOT L14 — `datevDatum` : UN JOUR NU N'EST PLUS UN INSTANT.
//  Constat de L14, tranche par le propriétaire le 16.10.2026, ordre « la date derivee
//  a Berlin, jamais les accesseurs locaux sur un instant UTC ».
//
//  POURQUOI CE BANC LANCE UN AUTRE PROCESSUS. Un defaut de fuseau ne se prouve
//  pas depuis un seul fuseau : `TZ` est lue au demarrage du processus, et
//  vitest joue tout le fichier dans le sien. Un banc qui se contenterait
//  d'appeler `datevDatum("2026-01-01")` serait donc VERT sur le code d'avant
//  des que la machine est a Berlin ou en UTC — c'est-a-dire dans la suite de la
//  campagne, qui tourne sous `TZ=Europe/Berlin`. Il ne mesurerait rien.
//  On demande donc la meme valeur a un node LANCE avec un autre `TZ`.
//  C'est la seule forme qui rougisse sur le code d'avant quel que soit le
//  fuseau de la machine qui joue ce banc.
// ============================================================
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import process from "node:process";
import { datevDatum, datevDatum8 } from "../../../lib/export/datev.js";

const URL_DATEV = new URL("../../../lib/export/datev.js", import.meta.url).href;
/** `datevDatum(entree)` tel que le rend un node dont le fuseau est `tz`. */
function sousFuseau(tz, ausdruck) {
  const code = `import { datevDatum } from ${JSON.stringify(URL_DATEV)};`
    + `process.stdout.write(String(datevDatum(${ausdruck})));`;
  return execFileSync(process.execPath, ["--input-type=module", "-e", code],
    { env: { ...process.env, TZ: tz }, encoding: "utf8" });
}

const FUSEAUX = ["UTC", "Europe/Berlin", "America/New_York", "America/Los_Angeles", "Asia/Tokyo"];

describe("datevDatum · un JOUR ECRIT ne depend plus du fuseau de la machine", () => {
  it("le jour nu ISO rend le MEME JJMMAAAA dans les cinq fuseaux", () => {
    // LE DEFAUT. `new Date("2026-01-01")` est minuit UTC ; `getDate/getMonth/
    // getFullYear` sont locaux. A l'ouest de Greenwich l'instant est encore la
    // veille : la sortie etait `31122025`, et c'est tout le Buchungsstapel qui
    // reculait d'un jour — WJ-Beginn, Datum-vom/bis, chaque Belegdatum.
    for (const tz of FUSEAUX) {
      expect(sousFuseau(tz, '"2026-01-01"'), `jour nu sous ${tz}`).toBe("01012026");
    }
  });

  it("et un jour nu d'ETE aussi : l'heure d'ete ne le fait pas glisser", () => {
    for (const tz of FUSEAUX) {
      expect(sousFuseau(tz, '"2026-08-31"'), `jour nu sous ${tz}`).toBe("31082026");
    }
  });

  it("la date ALLEMANDE, qui etait deja juste partout, l'est restee", () => {
    // La garde de non-regression du 02.09 : ce chemin ne doit pas bouger d'un
    // cheveu. Il ne passe plus par `new Date` du tout, donc il ne PEUT plus
    // dependre du fuseau.
    for (const tz of FUSEAUX) {
      expect(sousFuseau(tz, '"10.08.2026"'), `date allemande sous ${tz}`).toBe("10082026");
    }
  });

  it("une `Date` batie par l'appelant garde le jour qu'il a ecrit", () => {
    // LE CONTRAT QUE JE N'AI PAS TOUCHE, et qui est tenu par trois bancs de la
    // maison (`agenten-r01` l.111, `lib/export/__tests__/datev.test.js` l.10,
    // `agenten-nachspiel-…-datev` l.191) : `new Date(j,m,t)` dit le jour `t`.
    // Le dater a Berlin le casserait a l'est de Berlin — mesure faite — pour
    // reparer un cas que personne ne produit.
    for (const tz of FUSEAUX) {
      expect(sousFuseau(tz, "new Date(2026, 7, 10)"), `Date locale sous ${tz}`).toBe("10082026");
    }
  });

  it("l'en-tete EXTF suit, puisqu'elle lit la meme fonction", () => {
    expect(datevDatum8("2026-01-01")).toBe("20260101");
    expect(datevDatum8("2026-08-31")).toBe("20260831");
  });

  it("un jour HORS CALENDRIER est refuse, jamais deplace", () => {
    // `Date` roule 32.01 sur le 1er fevrier : on refuse plutot que de rendre
    // un AUTRE jour. Le controle se fait maintenant en UTC, donc il ne depend
    // pas davantage du fuseau.
    expect(datevDatum("32.01.2026")).toBe("");
    expect(datevDatum("2026-02-30")).toBe("");
    expect(datevDatum("2026-13-01")).toBe("");
    expect(datevDatum("")).toBe("");
    expect(datevDatum("pas une date")).toBe("");
  });

  it("et les formes que la maison ecrit vraiment traversent juste", () => {
    // La porte des couts range `datum: k.datum || isoDay(new Date())` — un
    // JOUR. C'est donc le chemin ① qui sert en service, et il est sans fuseau.
    for (const [jour, attendu] of [["2026-01-01", "01012026"], ["2026-12-31", "31122026"],
      ["2026-07-24", "24072026"], ["2026-03-29", "29032026"], ["2026-10-25", "25102026"]]) {
      expect(datevDatum(jour), jour).toBe(attendu);
    }
  });
});
