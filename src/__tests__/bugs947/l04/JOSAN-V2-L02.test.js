// ============================================================
//  BUGS-947 · L04 · JOSAN-V2-L02 (C-SUR, P1) — LA FACTURE PAYAIT LE LENDEMAIN.
//
//  La boucle du REGISTRE Rechnungsausgang (`buildGeld`, src/lib/geld.js)
//  bornait le Leistungszeitraum ainsi :
//
//      von = revDate(ov.von)                       // minuit UTC
//      inZ = e.date >= von - 86399000 && e.date <= bis + 86399000
//
//  Deux fautes qui s'additionnent : `revDate` rend minuit UTC — soit 02:00
//  heure de Berlin en ete — et une TOLERANCE d'un jour moins une seconde etait
//  posee par-dessus. Resultat : une Schicht du 18.08 entrait dans la periode
//  « 17.08 → 17.08 » et recevait sa part du chiffre d'affaires. Le jour APRES
//  `bis` (et la veille de `von`) etait credite.
//
//  Le meme piege avait ete nomme le 11.08 et repare dans la boucle MANUELLE
//  (`F.rechnungen`, `tagStart`/`tagEnde`) et dans `kaestenFuerZeitraum` : cette
//  troisieme ecriture etait restee nue, protegee par sa tolerance. « Une regle,
//  une maison. »
//
//  Banc joue en heure de Berlin : en UTC la tolerance rate le jour suivant
//  d'une seconde exactement, et le defaut ne se montre pas.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";

const TZ_VORHER = globalThis.process.env.TZ;
globalThis.process.env.TZ = "Europe/Berlin";

const S = await import("../../../lib/storage.js");
S.setDemo(true);
const { buildGeld } = await import("../../../lib/geld.js");
const { emptyBlock } = await import("../../../lib/woche.js");
const { mitStandardStammdaten } = await import("../../../lib/stammdaten.js");

afterAll(() => {
  if (TZ_VORHER == null) delete globalThis.process.env.TZ; else globalThis.process.env.TZ = TZ_VORHER;
});

const BAUSTELLE = "P-TEST-L02";
const TAG = "17.08-23.08.26";

/** Une semaine vivante avec UNE Schicht comptee, au jour `tagIdx` (0 = lundi). */
function daten(tagIdx) {
  const b = emptyBlock();
  b.titles[tagIdx] = BAUSTELLE;
  b.days[tagIdx] = { ...b.days[tagIdx], uhrzeit: "07:00-15:00", kunde: "DB Infra Go" };
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[tagIdx] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" };
  return {
    stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Anna Weber", funktion: "100 SI" }] }),
    weeks: [{ tag: TAG, monday: new Date(2026, 7, 17).toISOString(), blocks: [b] }],
  };
}

/** Le registre : une facture payee, rattachee par le NOM du chantier, bornee
 *  au seul lundi 17.08. C'est le cas que le formulaire pre-remplit. */
const register = (von, bis) => ({ stand: "19.08.26", rows: [
  { nr: "RK-L02-1", anr: "", baustelle: BAUSTELLE, kunde: "DB Infra Go",
    eingNetto: 1000, brutto: 1190, offen: 0, status: "bez.", von, bis },
] });

const erloes = (tagIdx, von, bis) => {
  const G = buildGeld(daten(tagIdx), {}, { rechnreg: register(von, bis) });
  return Math.round(Object.values(G.erloes).reduce((s, v) => s + v, 0) * 100) / 100;
};
const nichtZugeordnet = (tagIdx, von, bis) =>
  buildGeld(daten(tagIdx), {}, { rechnreg: register(von, bis) }).unmatched.map((r) => r.nr);

describe("JOSAN-V2-L02 · les bornes du Leistungszeitraum sont des jours LOCAUX", () => {
  it("① le banc tourne bien en heure de Berlin", () => {
    expect(new Date(2026, 7, 18).getTimezoneOffset()).toBe(-120);
  });

  it("② la Schicht du mardi 18.08 ne touche RIEN d'une facture bornee au 17.08", () => {
    expect(erloes(1, "2026-08-17", "2026-08-17")).toBe(0);
    // Et la facture est alors dite non rattachee, a voix haute : le chantier
    // est connu du plan, donc l'ecran doit l'alarmer.
    expect(nichtZugeordnet(1, "2026-08-17", "2026-08-17")).toEqual(["RK-L02-1"]);
  });

  it("③ la veille non plus : une Schicht du 16.08 reste dehors", () => {
    // Dimanche 16.08 n'est pas dans la semaine du 17 ; on prend donc le cas
    // symetrique sur la borne `von` : periode du 18.08, Schicht du lundi 17.08.
    expect(erloes(0, "2026-08-18", "2026-08-18")).toBe(0);
  });

  it("④ le jour JUSTE : la Schicht du 17.08 recoit tout le CA", () => {
    expect(erloes(0, "2026-08-17", "2026-08-17")).toBe(1000);
    expect(nichtZugeordnet(0, "2026-08-17", "2026-08-17")).toEqual([]);
  });

  it("⑤ une periode qui englobe le jour marche comme avant", () => {
    expect(erloes(1, "2026-08-17", "2026-08-19")).toBe(1000);
    expect(erloes(1, "2026-08-18", "2026-08-18")).toBe(1000);
  });

  it("⑥ sans periode du tout, la facture n'est plus bornee", () => {
    expect(erloes(1, null, null)).toBe(1000);
  });
});
