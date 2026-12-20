// ============================================================
//  AUTO-GELD (14.12.2026) — LE SENS « PFLICHTEN-DECKUNG » (concept #133, clé concept:lv_waechter_1214, AUS : null).
//  Relit les lignes que PflichtenDeckung calcule DÉJÀ (deckungenVon) pour UN objet (le Mitarbeiter du dossier) et en
//  fait UN constat agrégé : le nombre d'obligations non couvertes (Nachweis fehlt / abgelaufen / abgelehnt), la plus
//  proche Frist, « sperrend » si l'une bloque. Ni nom, ni type de pièce, ni pièce médicale (ni pièce sans catégorie,
//  jugée au serveur) : seul le nombre part. Une obligation « nicht bewertet » n'est pas un manque (jamais un faux rouge).
//  Un émetteur PAR OBJET (`pflichten_<hash>`) : le serveur ferme les faits d'un émetteur absents du passage ;
//  ouvrir le dossier d'un autre Mitarbeiter ne ferme donc pas le constat du premier.
// ============================================================
import { kurzHash } from "../zwillingZustand/kurzHash.js";
import { conceptLvWaechterAn } from "../zwillingZustand/conceptLvWaechter1214.js";
import { DECKUNG } from "../../lib/pflichten/deckung.js";
import { PFLICHT_ART } from "../../lib/pflichten/registre.js";

const OFFEN = [DECKUNG.FEHLT, DECKUNG.ABGELAUFEN, DECKUNG.ABGELEHNT];
const RANG = { [DECKUNG.FEHLT]: 1, [DECKUNG.ABGELAUFEN]: 2, [DECKUNG.ABGELEHNT]: 3 };
const iso = (v) => (/^\d{4}-\d{2}-\d{2}/.test(String(v || "")) ? String(v).slice(0, 10) : null);

/** Le nom de l'émetteur pour un objet : « pflichten_<hash> » (null sans objet). */
export function pflichtenSinnName(objekt) {
  return objekt && objekt.id != null && String(objekt.id) !== "" ? `pflichten_${kurzHash(`${objekt.art || "person"}:${objekt.id}`)}` : "pflichten_ohne";
}

const verdeckt = (p) => !!p && p.art === PFLICHT_ART.DOKUMENT && (!p.nachweisVerlangt
  || !String(p.nachweisVerlangt.kategorie || "").trim() || p.nachweisVerlangt.kategorie === "medizinisch");

/** `quelle` = { objekt, liste } (liste = deckungenVon(...).liste). Rien mesuré (liste null) → null. */
export function pflichtenDeckungKonstate(quelle) {
  if (!conceptLvWaechterAn() || !quelle || !quelle.objekt || quelle.objekt.id == null || !Array.isArray(quelle.liste)) return null;
  const offen = quelle.liste.filter((x) => x && x.pflicht && x.deckung && OFFEN.includes(x.deckung.ergebnis) && !verdeckt(x.pflicht));
  if (!offen.length) return [];
  const n = offen.length;
  const sperrend = offen.some((x) => x.deckung.blockierend === true || x.pflicht.blockierend === true);
  const schlimmst = offen.reduce((a, x) => (RANG[x.deckung.ergebnis] > RANG[a] ? x.deckung.ergebnis : a), DECKUNG.FEHLT);
  const frist = offen.map((x) => iso(x.pflicht.frist && x.pflicht.frist.am)).filter(Boolean).sort()[0] || null;
  const art = String(quelle.objekt.art || "person");
  const ref = kurzHash(`${art}:${quelle.objekt.id}`);
  return [{
    id: `${art === "person" ? "person" : "objekt"}:${ref}`, regel: "pflichten_deckung",
    objekt_art: art === "person" ? "person" : null, objekt_ref: ref, katalog_id: "7e81e79718",
    titel: `Pflichten-Deckung · ${n} ${n === 1 ? "Pflicht" : "Pflichten"} nicht gedeckt${sperrend ? " · sperrend" : ""}`,
    frist, schwere: sperrend ? "rot" : "orange", inhaber: ["verwaltung"],
    daten: { text: "Nachweis fehlt, abgelaufen oder abgelehnt", anzahl: n, stand: schlimmst },
  }];
}
