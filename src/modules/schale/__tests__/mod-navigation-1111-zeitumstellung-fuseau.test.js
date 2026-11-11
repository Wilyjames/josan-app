// ============================================================
//  MOD-NAVIGATION 11.11.2026 · N1 — LA RÈGLE DU CHANGEMENT D'HEURE EST
//  CELLE DE BERLIN, QUEL QUE SOIT LE FUSEAU DU POSTE.
//
//  LE CAS. `umstellungsNacht` comparait des midis du FUSEAU DU POSTE. Sur
//  un poste réglé en UTC (navigateur durci, poste de bureau mal réglé) ou
//  un téléphone à l'étranger, la semaine 19–25.10.2026 ne disait RIEN :
//  la nuit de 25 h n'existe pas en UTC. Or la phrase parle du repos et de
//  la paie — du droit allemand, donc de l'heure de Berlin.
//
//  AUCUNE HORLOGE TRUQUÉE : chaque cas se joue dans un VRAI processus
//  lancé sous un vrai fuseau (`TZ=…`), sur des semaines réelles.
// ============================================================
import { execFileSync } from "node:child_process";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { describe, it, expect } from "vitest";

const MODUL = pathToFileURL(path.resolve(process.cwd(), "src/modules/schale/zeitumstellung.js")).href;

// Les lundis tels qu'un poste BERLINOIS les range : l'ISO de son minuit.
const OKTOBER = "2026-10-18T22:00:00.000Z";      // lundi 19.10.2026, 00:00 à Berlin (été)
const MAERZ = "2027-03-21T23:00:00.000Z";        // lundi 22.03.2027, 00:00 à Berlin (hiver)
const GEWOEHNLICH = "2026-10-11T22:00:00.000Z";  // lundi 12.10.2026
const DANACH = "2026-10-25T23:00:00.000Z";       // lundi 26.10.2026 : la bascule est PASSÉE
// Le même lundi 19.10, rangé par un poste à l'est (Istanbul, UTC+3), et en date seule.
const OKTOBER_OST = "2026-10-18T21:00:00.000Z";
const OKTOBER_TAG = "2026-10-19";

function unter(tz, eingaben) {
  const code = `const m = await import(${JSON.stringify(MODUL)});`
    + `console.log(JSON.stringify(${JSON.stringify(eingaben)}.map((x) => m.umstellungsNacht(x))));`;
  const aus = execFileSync(process.execPath, ["--input-type=module", "-e", code], {
    env: { ...process.env, TZ: tz }, encoding: "utf8",
  });
  return JSON.parse(aus.trim().split("\n").pop());
}

describe("N1 — la nuit de bascule se lit à l'heure de Berlin sur tout poste", () => {
  for (const tz of ["Europe/Berlin", "UTC", "America/New_York", "Europe/Istanbul", "Pacific/Auckland"]) {
    it(`poste en ${tz} : 25 h en octobre, 23 h fin mars, rien les semaines voisines`, () => {
      expect(unter(tz, [OKTOBER, MAERZ, GEWOEHNLICH, DANACH])).toEqual([
        { stunden: 25, tag: 6 }, { stunden: 23, tag: 6 }, null, null,
      ]);
    });
  }
  it("un lundi rangé par un poste à l'est de Berlin, ou en date seule, désigne la même semaine", () => {
    for (const tz of ["Europe/Berlin", "UTC", "Europe/Istanbul"]) {
      expect(unter(tz, [OKTOBER_OST, OKTOBER_TAG]), tz).toEqual([{ stunden: 25, tag: 6 }, { stunden: 25, tag: 6 }]);
    }
  });
  it("une semaine américaine de bascule (01.11.2026) ne fabrique pas de règle allemande", () => {
    // Lundi 26.10.2026 vu de New York : là-bas l'heure change le dimanche 01.11.
    expect(unter("America/New_York", ["2026-10-26T04:00:00.000Z"])).toEqual([null]);
  });
  it("un lundi illisible ne fabrique toujours rien", () => {
    expect(unter("UTC", [null, "pas une date", ""])).toEqual([null, null, null]);
  });
});
