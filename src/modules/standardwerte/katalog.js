// ============================================================
//  C2-EINSTELLEN W8 (23.12.2026) — LES VALEURS STANDARD : quand un prix manque, l'app calcule avec elles et le dit (« Standardwert »).
//  Clé `standardwerte:rechnen_1223` (fiche docs/schalter/standardwerte-rechnen-1223.md), AUS : personne ne lit ce fichier, le calcul d'hier.
//  UNE liste, une seule : valeur, unité, source, effet. La Leitung remplace une valeur en un geste (table standardwerte, 20261223150400) ;
//  sinon la valeur d'ici vaut. Une valeur propre (prix payé, prix de l'article, prix du projet) passe TOUJOURS devant.
//  JAMAIS dans une facture, un Nachtrag, une retenue pour perte, ni la paie : ce sont des estimations.  PUR : ni réseau, ni React.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js"; import { euro } from "../../lib/format.js";

export const STANDARD_SCHALTER = "standardwerte:rechnen_1223";
export function standardAn() { try { return schalterAn(STANDARD_SCHALTER) === true; } catch { return false; } }
export const STANDARD_WORT = "Standardwert";

const e = (key, name, wert, einheit, quelle, wirkung, max) => Object.freeze({ key, name, wert, einheit, quelle, wirkung, max });
export const STANDARDWERTE = Object.freeze([
  e("nacht", "Preis einer Nacht je Person", 35, "€", "Monteurzimmer: üblich sind 15 bis 35 € je Person und Nacht (bau.de)", "Vergleich „Unterkunft oder Fahrt“ und Mehrkosten im Digitalen Zwilling", 500),
  e("kilometer", "Kosten je Kilometer", 0.3, "€", "Bundesreisekostengesetz § 5: 30 Cent je Kilometer", "Fahrtkosten, wenn Verbrauch oder Literpreis fehlt", 5),
  e("fahrzeug", "Ersatzfahrzeug je Tag", 85, "€", "Kleinbus zur Miete: im Schnitt etwa 85 € je Tag (MietwagenCheck)", "Mehrkosten, wenn eine Schicht ein anderes Fahrzeug braucht", 2000),
  e("material", "Material ohne Preis, je Stück", 25, "€", "Schätzung der App, kein Marktpreis", "Wert des Lagers und Materialkosten einer Baustelle", 100000),
  e("mindest", "Mindestbestand ohne eigenen Wert", 1, "Stück", "Schätzung der App: ein Stück bleibt immer im Lager", "Hinweis „Nachbestellen“ bei Artikeln ohne Mindestbestand", 10000),
]);
const NACH = new Map(STANDARDWERTE.map((x) => [x.key, x]));

/** Une saisie allemande « 1.234,5 » → nombre admis pour cette valeur, sinon null. */
export function standardLesen(key, text) {
  const d = NACH.get(key), t = String(text ?? "").trim();
  if (!d || !/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/.test(t)) return null;
  const n = Number(t.replace(/\./g, "").replace(",", "."));
  return n > 0 && n <= d.max && (key !== "mindest" || Number.isInteger(n)) ? n : null;
}

/** Ce qui vaut aujourd'hui : { nacht: { wert, eigen, quelle }, … }. `zeilen` = [{ schluessel, wert }] choisis par la Leitung, ou rien. */
export function standardSatz(zeilen = null) {
  const eigen = new Map((Array.isArray(zeilen) ? zeilen : []).map((z) => [z.schluessel, Number(z.wert)]));
  return Object.fromEntries(STANDARDWERTE.map((d) => {
    const w = eigen.get(d.key);
    return [d.key, w > 0 ? { wert: w, eigen: true, quelle: `${STANDARD_WORT}, von der Leitung festgelegt` } : { wert: d.wert, eigen: false, quelle: `${STANDARD_WORT}, ${d.quelle}` }];
  }));
}

// ---- les trois règles qui s'appliquent hors d'ici ----
const plus = (v) => (v != null && v !== "" && Number(v) > 0 ? Number(v) : null);

/** Prix indicatif d'un article du catalogue de l'app (material/logic.js#MATERIAL_STAMMDATEN), par son nom ; sinon le prix général. */
const ARTIKEL = Object.freeze({ "erdungsgarnitur": 850, "atws zollner": 3200, "atws zollner td": 3600, "atws se": 2900, "atws se td": 3300, "fa normal": 180, "fa magnet": 240, "fa weiche": 280,
  "gleismagnet bis 1000 hz": 75, "el6 signal": 95, "sh2 scheibe": 65, "set lf-signalisierung": 420, "gmsr": 1200, "mehrklangsignalhorn": 85, "box": 45 });
/** Le prix qui sert au CALCUL d'un article : le sien, sinon le standard. → { preis, standard, quelle } ; `satz` null (clé éteinte) = le sien ou 0. */
export function artikelPreis(artikel, satz) {
  const eigen = plus(artikel && artikel.preis);
  if (eigen != null || !satz) return { preis: eigen ?? 0, standard: false, quelle: null };
  const k = ARTIKEL[String((artikel && artikel.name) || "").trim().toLowerCase().replace(/\s+/g, " ")];
  return k ? { preis: k, standard: true, quelle: `${STANDARD_WORT}, Richtpreis dieses Artikels in der App` } : { preis: satz.material.wert, standard: true, quelle: satz.material.quelle };
}

/** La règle de trajet : complète, elle reste telle quelle ; incomplète (Verbrauch, prix du litre ou taux absent), le prix standard au kilomètre. */
export function fahrtMitStandard(regeln, satz) {
  if (!regeln || !satz) return regeln;
  const r = String(regeln.fahrtRegel || "").trim();
  if (r === "km_satz" ? plus(regeln.kmSatzEuro) != null : r === "tankgeld" && plus(regeln.verbrauchL100) != null && plus(regeln.preisEurL) != null) return regeln;
  return { ...regeln, fahrtRegel: "km_satz", kmSatzEuro: satz.kilometer.wert, regelQuelle: "standard" };
}

/** Le prix d'une heure pour une fonction que le projet ne chiffre pas : la moyenne de ses propres prix. Aucun prix du tout : null, rien n'est inventé. */
export function funktionStandard(projekt) {
  const p = Object.values((projekt && projekt.preise) || {}).map(plus).filter((x) => x != null);
  return p.length ? Math.round((p.reduce((s, x) => s + x, 0) / p.length) * 100) / 100 : null;
}
/** La phrase d'un budget qui contient des heures chiffrées au Standardwert (projekte/logic.js#budgetStand). */
export function standardSatzText(s) {
  const z = (x) => Number(x).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `Davon ${euro(s.betrag)} mit ${STANDARD_WORT}: ${z(s.stunden)} Std. ohne eigenen Preis × ${euro(s.preis)} (Durchschnitt der Preise in diesem Projekt). Den Preis im Projekt eintragen ersetzt ihn.`;
}

/** Le budget carburant d'un mois quand la Leitung n'en a posé aucun : la moyenne des trois mois précédents qui ont des chiffres, plus 10 %. */
export function budgetStandard(monatsSumme, monat) {
  if (!standardAn() || !/^\d{4}-\d{2}$/.test(String(monat || ""))) return 0;
  const [j, m] = String(monat).split("-").map(Number), e = [];
  for (let i = 1; i <= 3; i++) { const d = new Date(Date.UTC(j, m - 1 - i, 1)), s = monatsSumme(d.toISOString().slice(0, 7)); if (s && s.eur > 0) e.push(s.eur); }
  return e.length ? Math.round((e.reduce((a, b) => a + b, 0) / e.length) * 1.1) : 0;
}
