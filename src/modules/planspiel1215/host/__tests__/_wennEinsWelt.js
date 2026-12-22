// Banc WENN-EINS (22.12.2026) — une semaine INVENTÉE (KW 51/2026), assez petite pour tout vérifier à la main :
//
//   Baustelle | Schicht                    | postes       | plan             | autre
//   Nord      | Di 15.12. 22:00–06:00      | 1 SI + 1 SA  | SI-1 + SA-1      |
//   Süd       | Di 15.12. 22:00–06:00      | 1 SI + 1 SA  | SI-2 + SA-2      | véhicule F1 (Zuordnung SI-2), maison U1 (2 lits)
//   Ost       | Di 15.12. 22:00–06:00      | 1 SI         | SI-3             |
//   West      | Do 17.12. 08:00–16:00      | 1 SI + 1 SA  | SI-3 + SA-3      |
//   Heures : 16 + 16 + 8 + 16 = 56 Std. ; SI : 3 personnes, toutes prises la nuit du 15 ; SA : 3 personnes, SA-3 libre cette nuit.
//   Véhicules : F1 (Süd) et F2 (libre). Chaque personne ne tient que sa fonction (l'autre est fermée au dossier du serveur).
export const H = "2026-12-15";
export const P = Object.freeze({ SI1: "p01", SI2: "p02", SI3: "p03", SA1: "p11", SA2: "p12", SA3: "p13" });
const NAMEN = { SI1: "Bernd SI-1", SI2: "Cem SI-2", SI3: "Detlef SI-3", SA1: "Anna SA-1", SA2: "Britta SA-2", SA3: "Carla SA-3" };
const F = { SI: "SIPO", SA: "SAKRA" };
const kasten = (titel, tag, uhr, leute) => ({
  titles: Array.from({ length: 7 }, (_, i) => (i === tag ? titel : "")), days: Array.from({ length: 7 }, (_, i) => (i === tag ? { uhrzeit: uhr } : {})),
  soll: [...new Set(leute.map((k) => k.slice(0, 2)))].map((f) => ({ funktion: F[f], anzahl: leute.filter((k) => k.startsWith(f)).length })),
  pers: leute.map((k) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === tag ? { gemeldet: k, maId: P[k], funktion: F[k.slice(0, 2)] } : {})) })),
});
export function weltStand(extra = {}) {
  const week = { tag: "KW51-2026", monday: "2026-12-13T23:00:00.000Z", blocks: [
    kasten("Nord", 1, "22:00-06:00", ["SI1", "SA1"]), kasten("Süd", 1, "22:00-06:00", ["SI2", "SA2"]), kasten("Ost", 1, "22:00-06:00", ["SI3"]), kasten("West", 3, "08:00-16:00", ["SI3", "SA3"])] };
  const K = Object.keys(P), tage = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"];
  return {
    weeks: [week], week,
    sd: { mitarbeiter: K.map((k) => ({ id: P[k], name: NAMEN[k], kuerzel: `K-${k}`, gesperrteFunktionen: [k.startsWith("SI") ? "150" : "100"] })) },
    verf: Object.fromEntries(K.map((k) => [P[k], Object.fromEntries(tage.map((t) => [t, "ja"]))])),
    antraege: [], qualis: K.map((k) => ({ maId: P[k], name: `Prüfungsschein ${F[k.slice(0, 2)]}`, ablauf: "2027-06-30" })),
    fuhrpark: { fahrzeuge: [{ id: "F1", kennzeichen: "XX-1", status: "verfuegbar", sitze: 5 }, { id: "F2", kennzeichen: "XX-2", status: "verfuegbar", sitze: 5 }],
      zuordnungen: [{ id: "z1", fahrzeugId: "F1", mitarbeiterId: P.SI2, von: "2026-12-15", bis: "2026-12-16" }] },
    unterkuenfte: [{ id: "U1", name: "Haus Süd", baustelle: "Süd", status: "Aktiv", plaetze: 2, belegungen: [{ id: "b1", maId: P.SI2, bett: "B1", von: "2026-12-14", bis: "2026-12-18" }, { id: "b2", maId: P.SA2, bett: "B2", von: "2026-12-14", bis: "2026-12-18" }] }],
    ...extra,
  };
}

/** Un lecteur qui a tous les droits de la V2 (forme de anschluss/sicht.js `leserAus`) ; `ohne` : les domaines fermés. */
export const leserMit = (ohne = []) => Object.freeze({ profil: "chefin", gelesen: true, darf: Object.freeze(Object.fromEntries(["plan", "antraege", "verwaltung", "personalakte", "fuhrpark", "unterkunft", "material"].map((d) => [d, !ohne.includes(d)]))) });
export const LESER = leserMit();
