// ============================================================
//  BUGS-947 · lot L04 — `isoWeek` (defaut route par le lot L05)
//
//  LA MESURE QUI ACCUSE NE PEUT PAS ETRE PRISE DANS CE PROCESSUS. Sous
//  TZ=Europe/Berlin, l'ancien `isoWeek` et le repare rendent le MEME numero
//  pour toutes les entrees : le defaut est que le numero CHANGE DE MACHINE,
//  et l'horloge d'un processus ne se change pas en cours de route (`Intl` et
//  `Date` lisent TZ une seule fois, au demarrage).
//
//  Alors la garde lance trois processus, un par fuseau, et compare. Elle
//  n'epingle aucune phrase du source : elle APPELLE `isoWeek` et lit ce
//  qu'elle rend. Un banc qui recopierait la regle serait un temoin.
//
//  MESURE SUR LE CODE D'AVANT (src/lib/dates.js du socle, `new Date(d)` puis
//  `setHours(0,0,0,0)` et `getDay()`, les champs LOCAUX) :
//      Europe/Berlin       isoWeek("2026-03-30") = 14
//      UTC                 isoWeek("2026-03-30") = 14
//      America/Los_Angeles isoWeek("2026-03-30") = 13   <-- ROUGE
//  Le lundi 30.03.2026 est le premier jour de la KW 14. Relu par `revDate`,
//  le jour nu vaut MINUIT UTC ; a Los Angeles cet instant tombe le dimanche
//  29.03, dernier jour de la KW 13, et le Cockpit d'un poste regle a l'ouest
//  rangeait la semaine entiere sous le numero de la precedente.
//
//  Le lot L05 avait du le contourner chez l'appelant (`lib/dokument/suche.js`
//  l.137 : `new Date(d + "T12:00:00")` — midi, pour que l'ecart de fuseau ne
//  franchisse plus la frontiere du jour). Lecon 21 : quand l'appelant doit
//  compenser, la faute n'est pas chez lui.
// ============================================================
import { spawnSync } from "node:child_process";
import { describe, it, expect } from "vitest";
import { isoWeek } from "../../../lib/dates.js";

const FUSEAUX = ["Europe/Berlin", "UTC", "America/Los_Angeles"];

// Un processus par fuseau. On n'interroge que l'export public.
const isoWeekUnter = (tz, entree) => {
  const proc = globalThis.process;
  const r = spawnSync(proc.execPath, ["--input-type=module", "-e",
    `const m = await import("./src/lib/dates.js");
     process.stdout.write(String(m.isoWeek(${JSON.stringify(entree)})));`],
  { cwd: proc.cwd(), encoding: "utf8", env: { ...proc.env, TZ: tz } });
  if (r.status !== 0) throw new Error(`${tz} : ${r.stderr || "pas de sortie"}`);
  return r.stdout.trim();
};

describe("isoWeek · la semaine se compte a Berlin, pas sur l'horloge du poste", () => {
  it("un jour nu rend LE MEME numero sous Berlin, UTC et Los Angeles", () => {
    const vus = Object.fromEntries(FUSEAUX.map((tz) => [tz, isoWeekUnter(tz, "2026-03-30")]));
    // Le lundi 30.03.2026 ouvre la KW 14. Trois fuseaux, une seule reponse.
    expect(vus).toEqual({ "Europe/Berlin": "14", UTC: "14", "America/Los_Angeles": "14" });
  }, 30000);

  it("et la veille, dimanche 29.03.2026, reste la KW 13 partout", () => {
    const vus = Object.fromEntries(FUSEAUX.map((tz) => [tz, isoWeekUnter(tz, "2026-03-29")]));
    expect(vus).toEqual({ "Europe/Berlin": "13", UTC: "13", "America/Los_Angeles": "13" });
  }, 30000);

  it("le jour nu et la Date de MIDI du meme jour tombent dans la meme semaine", () => {
    // C'etait le contournement du lot L05 : il n'est plus necessaire.
    expect(isoWeek("2026-03-30")).toBe(isoWeek(new Date(2026, 2, 30, 12)));
    expect(isoWeek("2026-10-26")).toBe(isoWeek(new Date(2026, 9, 26, 12)));
  });

  it("la frontiere d'annee ISO ne bouge pas : un dimanche appartient a l'annee d'avant", () => {
    expect(isoWeek("2027-01-03")).toBe(53); // dimanche -> KW 53 de 2026
    expect(isoWeek("2027-01-04")).toBe(1);  // lundi    -> KW 1 de 2027
    expect(isoWeek("2026-01-04")).toBe(1);
  });

  it("une entree illisible rend NaN, et un horodatage en millisecondes reste lu", () => {
    expect(isoWeek("pas une date")).toBeNaN();
    expect(isoWeek(undefined)).toBeNaN();
    // `null` : le socle le lisait comme l'EPOQUE (`new Date(null)` vaut 0) et
    // rendait la KW 1 de 1970. La bizarrerie est conservee telle quelle — la
    // reparer est un autre defaut, et nul ne l'a demande.
    expect(isoWeek(null)).toBe(1);
    // Le socle acceptait un nombre : le repare aussi (il l'enveloppe avant `revDate`).
    expect(isoWeek(Date.UTC(2026, 2, 30, 10))).toBe(14);
  });
});
