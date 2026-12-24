// P1 · 24.12.2026 (décision de COORD4 pour le Chef) — « werktags » : lundi à samedi, SANS les jours fériés légaux du Bundesland de la Baustelle.
//  Le Land est celui des Stammdaten › Baustellen-Adressen, en vigueur ce jour-là ; la liste des fériés est celle de l'app (lib/feiertageLand.js).
//  Pas de Land saisi : seuls comptent les fériés des seize Länder. Un férié d'un seul Land ne se devine pas.
import { LAENDER, baustellenBundesland, feiertageLand } from "../../lib/feiertageLand.js";

const LAND_NAME = Object.freeze({ BW: "Baden-Württemberg", BY: "Bayern", BE: "Berlin", BB: "Brandenburg", HB: "Bremen", HH: "Hamburg", HE: "Hessen", MV: "Mecklenburg-Vorpommern",
  NI: "Niedersachsen", NW: "Nordrhein-Westfalen", RP: "Rheinland-Pfalz", SL: "Saarland", SN: "Sachsen", ST: "Sachsen-Anhalt", SH: "Schleswig-Holstein", TH: "Thüringen" });
const imLand = (datum, land) => feiertageLand(Number(String(datum).slice(0, 4)), land).includes(datum);

/** Pourquoi ce jour n'est pas un Werktag : "sonntag", "feiertag" (avec le Land, ou "" : férié partout), ou null = c'en est un.
 *  `namen` : les noms de la Baustelle, dans l'ordre ; le premier qui a un Land décide. */
export function keinWerktag(datum, { stammdaten = null, namen = [] } = {}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(datum || ""))) return null;
  if (new Date(`${datum}T12:00:00Z`).getUTCDay() === 0) return { grund: "sonntag", land: "" };
  let land = "";
  for (const n of namen) { land = n ? baustellenBundesland(stammdaten, n, datum) : ""; if (land) break; }
  if (LAENDER.every((l) => imLand(datum, l))) return { grund: "feiertag", land: "" };
  return land && imLand(datum, land) ? { grund: "feiertag", land: LAND_NAME[land] } : null;
}
