// ============================================================
//  BUGS-947 · L07 · S133-2 (HIGH)
//
//  `fahrgemeinschaftEmpfehlung` groupait par le DOMICILE (`m.start`) tout
//  court. Ses deux soeurs, `planVorschlaege` et `fgAnalyse`, passent toutes
//  deux par `startpunktVon` avec les `unterkuenfte` — c est-a-dire par le
//  point de depart REEL, ou l Unterkunft active prime sur le domicile (§5C).
//
//  Consequence exacte : deux hommes loges dans la MEME Unterkunft a cote du
//  chantier, mais domicilies a deux bouts du pays, n etaient jamais proposes
//  ensemble ; et un homme loge sur place etait regroupe avec ses voisins de
//  domicile, a trois cents kilometres de la voiture qu on lui proposait.
//
//  Le banc verifie les deux sens, et la compatibilite : sans `unterkuenfte`,
//  la recommandation est exactement celle d avant.
// ============================================================
import { describe, it, expect } from "vitest";
import { fahrgemeinschaftEmpfehlung } from "../../../modules/fahrgemeinschaft/logic.js";

const LUNDI = "2026-08-03";

// Deux domiciles tres eloignes, une seule Unterkunft commune pres du chantier.
const MITARBEITER = [
  { id: "ma-nord", name: "Nils Nordmann", start: "Hafenstr. 1, 24103 Kiel" },
  { id: "ma-sued", name: "Simon Suedlich", start: "Alpenweg 9, 87561 Oberstdorf" },
];

const FAHRZEUGE = [
  { id: "fz-caddy", kennzeichen: "GG-JS 214", typ: "auto", status: "verfuegbar", tuevBis: "2027-06-01" },
];

const SCHEINE = Object.fromEntries(MITARBEITER.map((m, i) =>
  [m.id, { nummer: "FS-" + i, gueltigBis: "2033-12-31" }]));

const UNTERKUENFTE = [{
  id: "uk-kl", name: "Pension Kaiserslautern", adresse: "Hauptstr. 3, 67655 Kaiserslautern",
  plaetze: 4,
  belegungen: [
    { maId: "ma-nord", name: "Nils Nordmann", von: "2026-08-01", bis: "2026-08-31" },
    { maId: "ma-sued", name: "Simon Suedlich", von: "2026-08-01", bis: "2026-08-31" },
  ],
}];

/** Une semaine : un bloc par personne, tous le lundi sur le meme chantier. */
function woche(leute, baustelle = "Kaiserslautern Hbf") {
  const leer = () => Array.from({ length: 7 }, () => ({ uhrzeit: "", kunde: "", anr: "", status: "" }));
  const blocks = leute.map((l) => {
    const days = leer();
    days[0] = { uhrzeit: (l.von || "06:00") + "-15:00", kunde: "InfraGo", anr: "A-1", status: "" };
    const titles = Array.from({ length: 7 }, () => "");
    titles[0] = l.baustelle || baustelle;
    return { titles, days, mat: [],
      pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 0
        ? { gemeldet: l.name, abgerechnet: "", funktion: "100 SI" }
        : { gemeldet: "", abgerechnet: "", funktion: "" })) }] };
  });
  return [{ tag: "KW32", monday: new Date(LUNDI + "T00:00:00").toISOString(), blocks }];
}

const BASE = {
  mitarbeiter: MITARBEITER, fahrzeuge: FAHRZEUGE, datumIso: LUNDI,
  baustelle: "Kaiserslautern Hbf", fuehrerscheine: SCHEINE,
  weeks: woche([{ name: "Nils Nordmann" }, { name: "Simon Suedlich" }]),
};

const namen = (r) => r.vorschlaege.flatMap((v) => v.mitglieder.map((m) => m.name)).sort();

describe("S133-2 — la recommandation part du point de depart REEL", () => {
  it("sans Unterkunft, deux domiciles opposes ne covoiturent pas", () => {
    const r = fahrgemeinschaftEmpfehlung(BASE);
    expect(r.vorschlaege, "Kiel et Oberstdorf, rien a partager").toHaveLength(0);
  });

  it("loges dans la MEME Unterkunft, ils sont proposes ensemble", () => {
    const r = fahrgemeinschaftEmpfehlung({ ...BASE, unterkuenfte: UNTERKUENFTE });
    expect(r.vorschlaege.length, "une Unterkunft commune = un covoiturage").toBeGreaterThan(0);
    expect(namen(r)).toEqual(["Nils Nordmann", "Simon Suedlich"]);
  });

  it("le point de depart annonce est celui de l Unterkunft, pas le domicile", () => {
    const r = fahrgemeinschaftEmpfehlung({ ...BASE, unterkuenfte: UNTERKUENFTE });
    const alle = r.vorschlaege.flatMap((v) => v.mitglieder);
    expect(alle.length, "il faut des membres pour parler de leur depart").toBeGreaterThan(0);
    for (const m of alle) {
      expect(m.start, m.name + " part de son lit, pas de chez lui").toMatch(/Kaiserslautern/);
    }
  });

  it("une Unterkunft qui ne couvre pas le jour ne change rien", () => {
    const vorbei = [{ ...UNTERKUENFTE[0],
      belegungen: UNTERKUENFTE[0].belegungen.map((b) => ({ ...b, von: "2026-07-01", bis: "2026-07-31" })) }];
    const r = fahrgemeinschaftEmpfehlung({ ...BASE, unterkuenfte: vorbei });
    expect(r.vorschlaege, "le sejour est fini : on repart des domiciles").toHaveLength(0);
  });
});
