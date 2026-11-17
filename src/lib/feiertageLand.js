// ============================================================
//  T44 · FÉRIÉ DU LIEU DE TRAVAIL (M5, 16.11.2026) — interrupteur
//  `lohn:feiertag_arbeitsort`, AUS par défaut.
//
//  Le Feiertagszuschlag (FZ, Lohnart 8102) suit le jour férié du LAND OÙ L'ON
//  TRAVAILLE, pas celui du siège. L'entreprise est en Hesse ; des chantiers
//  sont dans d'autres Länder. Aujourd'hui, toute la paie lit UNE liste
//  (Lohn › Konditionen › FEIERTAGE, `sd.zuschlaege.feiertage`).
//
//  AUS (défaut) : rien ne change — `feiertageArbeitsort` rend null et
//  `zuschlaegeFuer` (lib/lohn.js) garde sa liste.
//  AN : pour une Schicht dont le chantier porte un Land saisi (Stammdaten ›
//  Baustellen-Adressen, champ « Bundesland », rangé dans
//  `sd.baustellenAdrFelder[<chantier>].bundesland`) ET différent du Land de
//  l'entreprise (réglage A12 `feiertage.bundesland`, standard « HE ») : le FZ
//  se calcule sur les fériés LÉGAUX de ce Land (calcul ci-dessous). Sinon
//  (pas de Land saisi, ou même Land que l'entreprise) : la liste de la maison,
//  comme AUS. Un carnet sans Land = 0 écart.
//
//  Ce module ne touche QUE le FZ (option A, décidée par M6 le 16.11 16:28Z).
//  Le jour férié payé non travaillé (nachweis.js, Lohnart 1004) reste sur la
//  liste de la maison : lot suivant (B).
//
//  Fériés partiels (Mariä Himmelfahrt en Bavière, Fronleichnam dans une partie
//  de la Saxe et de la Thuringe, Augsburger Friedensfest) : non comptés — ils
//  dépendent de la commune, pas du Land.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { adressSchluessel } from "./baustellen-adresse.js";
import { lohnEinstellungWert } from "./lohnEinstellungenWirkung.js";

export const FEIERTAG_ARBEITSORT_SCHALTER = "lohn:feiertag_arbeitsort";
let ZWANG;   // undefined = la carte app_config ; true/false = forcé par un banc
/** L'interrupteur, lu À CHAQUE CALCUL. Absent, autre valeur, carte illisible : AUS. */
export function feiertagArbeitsortAn() {
  if (ZWANG !== undefined) return ZWANG;
  try { return schalterAn(FEIERTAG_ARBEITSORT_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : true/false force, null rend la main à la carte. */
export function feiertagArbeitsortSetzen(an) { ZWANG = an == null ? undefined : !!an; }

/** Les 16 Länder (sigles officiels). */
export const LAENDER = ["BW", "BY", "BE", "BB", "HB", "HH", "HE", "MV", "NI", "NW", "RP", "SL", "SN", "ST", "SH", "TH"];
/** Le Land de l'entreprise quand le réglage A12 n'est pas lu. */
export const FIRMEN_LAND_STANDARD = "HE";

const TAG = 86400000;
function osternUtc(j) {   // Meeus/Jones/Butcher — même calcul que lib/lohn.js (osterSonntagUtc), recopié pour ne pas créer de boucle d'import
  const a = j % 19, b = Math.floor(j / 100), c = j % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const monat = Math.floor((h + l - 7 * m + 114) / 31), tag = ((h + l - 7 * m + 114) % 31) + 1;
  return Date.UTC(j, monat - 1, tag);
}
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const IN = (land, ...liste) => liste.includes(land);

const MERK = new Map();
/** Les jours fériés LÉGAUX d'un Land pour une année, « AAAA-MM-JJ », triés.
 *  Land inconnu → [] (l'appelant retombe sur la liste de la maison). */
export function feiertageLand(jahr, land) {
  const j = Number(jahr), L = String(land || "").trim().toUpperCase();
  if (!Number.isInteger(j) || j < 1900 || j > 2200 || !LAENDER.includes(L)) return [];
  const mk = j + "|" + L;
  if (MERK.has(mk)) return MERK.get(mk).slice();
  const o = osternUtc(j);
  const d = (m, t) => iso(Date.UTC(j, m - 1, t));
  const liste = [
    d(1, 1), iso(o - 2 * TAG), iso(o + TAG), d(5, 1), iso(o + 39 * TAG), iso(o + 50 * TAG),
    d(10, 3), d(12, 25), d(12, 26),
  ];
  if (IN(L, "BW", "BY", "ST")) liste.push(d(1, 6));                                   // Heilige Drei Könige
  if ((L === "BE" && j >= 2019) || (L === "MV" && j >= 2023)) liste.push(d(3, 8));     // Internationaler Frauentag
  if (L === "BB") liste.push(iso(o), iso(o + 49 * TAG));                              // Ostersonntag, Pfingstsonntag
  if (IN(L, "BW", "BY", "HE", "NW", "RP", "SL")) liste.push(iso(o + 60 * TAG));        // Fronleichnam
  if (L === "SL") liste.push(d(8, 15));                                               // Mariä Himmelfahrt
  if (L === "TH" && j >= 2019) liste.push(d(9, 20));                                  // Weltkindertag
  if (IN(L, "BB", "MV", "SN", "ST", "TH") || (IN(L, "HB", "HH", "NI", "SH") && j >= 2018)) liste.push(d(10, 31));   // Reformationstag
  if (IN(L, "BW", "BY", "NW", "RP", "SL")) liste.push(d(11, 1));                       // Allerheiligen
  if (j === 2017) liste.push(d(10, 31));                                             // Reformationstag 2017 : férié UNIQUE dans tous les Länder (500 ans)
  if (L === "BE" && (j === 2020 || j === 2025)) liste.push(d(5, 8));                  // Tag der Befreiung : férié UNIQUE à Berlin (75 et 80 ans)
  if (L === "SN") { const t = Date.UTC(j, 10, 22), wd = new Date(t).getUTCDay(); liste.push(iso(t - ((wd - 3 + 7) % 7) * TAG)); }   // Buß- und Bettag : le mercredi avant le 23.11
  const sortiert = [...new Set(liste)].sort();
  if (MERK.size >= 500) MERK.clear();
  MERK.set(mk, sortiert);
  return sortiert.slice();
}

/** Le jour local « AAAA-MM-JJ » d'une Date. */
const isoLokal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** Le premier jour du mois en cours : la date d'effet par défaut d'une saisie
 *  (paiea39-r s80h, réserve 1) — un mois PASSÉ, clos ou déjà en DATEV, ne
 *  change jamais parce qu'on saisit un Land aujourd'hui. */
export const bundeslandAbStandard = (heute = new Date()) => `${heute.getFullYear()}-${String(heute.getMonth() + 1).padStart(2, "0")}-01`;

/** Le Land d'un chantier ("" si aucun). Avec `datumIso` : le Land EN VIGUEUR ce
 *  jour-là, lu dans `bundeslandVerlauf` ([{ab, land}], trié ; land "" = effacé). */
export function baustellenBundesland(sd, baustelle, datumIso) {
  const k = adressSchluessel(sd, baustelle);
  const f = k && sd && sd.baustellenAdrFelder && sd.baustellenAdrFelder[k];
  if (!f) return "";
  let v = f.bundesland;
  if (datumIso && Array.isArray(f.bundeslandVerlauf) && f.bundeslandVerlauf.length) {
    v = "";
    for (const x of f.bundeslandVerlauf) if (x && String(x.ab || "") <= datumIso) v = x.land;
  }
  v = String(v || "").trim().toUpperCase();
  return LAENDER.includes(v) ? v : "";
}

/** ÉCRIRE le Land d'un chantier, à côté de son adresse (même groupe de droits
 *  que l'adresse : `baustellenAdrFelder`). Pur. "" efface. Le texte de
 *  l'adresse (`baustellenAdr`) ne bouge pas. Chaque saisie est DATÉE (`ab`,
 *  défaut : le 1er du mois en cours) et s'ajoute au `bundeslandVerlauf` : les
 *  Schichten d'avant gardent le Land d'avant (ou la liste de la maison). */
export function mitBaustellenBundesland(sd, baustelle, land, ab = bundeslandAbStandard()) {
  const k = adressSchluessel(sd, baustelle);
  if (!k || !/^\d{4}-\d{2}-\d{2}$/.test(String(ab || ""))) return sd;
  const roh = String(land || "").trim().toUpperCase();
  const v = LAENDER.includes(roh) ? roh : "";
  const fb = { ...((sd && sd.baustellenAdrFelder) || {}) };
  const alt = fb[k] || null;
  if (v === baustellenBundesland(sd, baustelle)) return sd;
  const verlauf = [...((alt && Array.isArray(alt.bundeslandVerlauf)) ? alt.bundeslandVerlauf : [])].filter((x) => x && x.ab !== ab);
  verlauf.push({ ab, land: v });
  verlauf.sort((a, b) => String(a.ab).localeCompare(String(b.ab)));
  const neu = { ...(alt || {}), bundeslandVerlauf: verlauf };
  if (v) neu.bundesland = v; else delete neu.bundesland;
  fb[k] = neu;
  return { ...(sd || {}), baustellenAdrFelder: fb };
}

/** Le Land de l'entreprise à une date : réglage A12 (`feiertage.bundesland`,
 *  Lohn › Einstellungen) quand les réglages agissent, sinon « HE ». */
export function firmenLand(datum) {
  let v = FIRMEN_LAND_STANDARD;
  try { v = lohnEinstellungWert("feiertage.bundesland", datum, FIRMEN_LAND_STANDARD); } catch { /* AUS */ }
  v = String(v || "").trim().toUpperCase();
  return LAENDER.includes(v) ? v : FIRMEN_LAND_STANDARD;
}

/** Le Set des fériés du LIEU DE TRAVAIL pour une Schicht, ou null = « garde la
 *  liste de la maison ». null quand : interrupteur AUS, pas de chantier, pas de
 *  Land en vigueur au jour de la Schicht, ou Land = celui de l'entreprise.
 *  Le Set = les fériés LÉGAUX du Land + les jours que la MAISON a AJOUTÉS à sa
 *  liste (ceux qui ne sont pas des fériés légaux du Land de l'entreprise) : un
 *  jour offert par la maison l'est partout. Un jour que la maison a RETIRÉ de sa
 *  liste ne retire rien à la loi d'un autre Land (s80h, réserve 3 — DÉCIDÉ M5).
 *  @param {object} sd Stammdaten · @param {object} e l'Einsatz (`e.baustelle`)
 *  @param {Date|null} base le jour de début · @param {Set<string>} [haus] la liste de la maison (années j et j+1) */
export function feiertageArbeitsort(sd, e, base, haus) {
  if (!feiertagArbeitsortAn()) return null;
  if (!e || !e.baustelle || !(base instanceof Date) || isNaN(base)) return null;
  const land = baustellenBundesland(sd, e.baustelle, isoLokal(base));
  const firma = firmenLand(base);
  if (!land || land === firma) return null;
  const j = base.getFullYear();
  const gesetzFirma = new Set([...feiertageLand(j, firma), ...feiertageLand(j + 1, firma)]);
  const extra = [...(haus || [])].filter((d) => !gesetzFirma.has(d));
  return new Set([...feiertageLand(j, land), ...feiertageLand(j + 1, land), ...extra]);
}
