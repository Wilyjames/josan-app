// ============================================================
//  30.10.2026 · K3-FIX W1-e (Audit 18-H2, 02-H2, 02-K3, 18-H3) — WER EINEN
//  URLAUB ENTSCHEIDET, SIEHT VORHER, WAS ER MIT DEM KONTO MACHT.
//
//  18-H2 : Die Antragskarte zeigte weder Rest noch Überziehung; die Rückfrage
//  sagte nur „Tage werden abgezogen“. Hier steht, rein und für die Bank, was
//  `urlaubVerbuchen` (verwaltung/repository.js) gleich tun WIRD: dieselben
//  Werktage, dieselben schon gebuchten Tage, dieselben Feiertage, dieselbe
//  Jahresgrenze. Es wird nichts geschrieben.
//
//  02-K3 : Die Rückfrage nannte den Abzug auch bei Unbezahlt, Fortbildung und
//  Sonstiges. Der Text folgt jetzt `istUrlaubAnrechenbar(art)`.
//
//  02-H2 : „Sonstiges“ und „Fortbildung“ zählen nicht aufs Konto, der Nachweis
//  bezahlt sie aber als Urlaub. Ob das so bleibt, entscheidet der Inhaber —
//  bis dahin sagt ein Warnschild es dem Entscheider, mehr nicht.
// ============================================================
import { istUrlaubAnrechenbar, neueUrlaubstage, jahreVonTagen, urlaubRestAnzeige } from "../verwaltung/logic.js";
import { urlaubUnbezahlt } from "./regeln.js";

const tag = (x) => String(x || "").slice(0, 10);

/** Bezahlt (Nachweis „Urlaub“), aber nicht vom Konto (`istUrlaubAnrechenbar`):
 *  heute Sonstiges und Fortbildung. Unbezahlt frei ist weder noch. */
export function bezahltNichtVomKonto(a) {
  return !!(a && a.typ === "urlaub" && !istUrlaubAnrechenbar(a.art) && !urlaubUnbezahlt(a));
}

/** Was die Genehmigung mit dem Urlaubskonto macht.
 *  `konto` : der Eintrag aus `urlaubKonto[maId]` (`null` = keiner gefunden),
 *  `belegtDurch` : `belegteTageAusFakten(...)` — der Rest wie im Urlaub-Schirm (n°235, effektiv),
 *  `standard` : `urlaubsAnspruchStandard(ma)`, `feiertage` : ISO-Tage im Zeitraum.
 *  Rend { art, tage, folgejahr, vorher, nachher, insMinus, unbekannt, schonGebucht }. */
export function urlaubGenehmigungVorschau({ antrag, konto, standard = null, feiertage = [], belegtDurch = null, now = new Date() } = {}) {
  const a = antrag || {};
  if (a.typ !== "urlaub") return null;
  if (!istUrlaubAnrechenbar(a.art))
    return { art: urlaubUnbezahlt(a) ? "unbezahlt" : "bezahltNichtVomKonto", tage: 0 };
  if (!konto) return { art: "ohneKonto", tage: null };
  const gebucht = konto.gebuchteAntraege || {};
  const rest = urlaubRestAnzeige(konto, now, standard, belegtDurch);
  const vorher = rest.unbekannt ? null : rest.wert;
  if (a.id && gebucht[a.id]) return { art: "schonGebucht", tage: 0, vorher, nachher: vorher, unbekannt: rest.unbekannt };
  const ferien = new Set((feiertage || []).map(tag));
  const liste = neueUrlaubstage(gebucht, a.von, a.bis || a.von).filter((t) => !ferien.has(t));
  const jahr = +konto.jahr || (now instanceof Date ? now : new Date(now)).getFullYear();
  const jeJahr = jahreVonTagen(liste);
  const tage = jeJahr[String(jahr)] || 0;
  const folgejahr = liste.length - tage;
  const nachher = vorher == null ? null : vorher - tage;
  return { art: "anrechenbar", tage, folgejahr, jahr, vorher, nachher,
    insMinus: nachher != null && nachher < 0, unbekannt: rest.unbekannt };
}

/** Eine Zeile für Karte und Rückfrage — Deutsch, ohne Übersetzungsschlüssel im Ternär. */
export function vorschauZeile(v) {
  if (!v) return "";
  if (v.art === "unbezahlt") return "Unbezahlt frei · nicht vom Urlaubskonto";
  if (v.art === "bezahltNichtVomKonto") return "⚠ Sonstiges/Fortbildung = bezahlt, nicht vom Urlaubskonto";
  if (v.art === "ohneKonto") return "Kein Urlaubskonto — die Tage werden gezählt, ein Konto ohne Anspruch wird angelegt";   // BA06-B5 : ce que urlaubVerbuchen fait vraiment
  if (v.art === "schonGebucht") return "Bereits vom Konto abgezogen";
  const folge = v.folgejahr > 0 ? ` (+${v.folgejahr} außerhalb ${v.jahr || "des Kontojahres"})` : "";
  if (v.vorher == null) return `${v.tage} Urlaubstag(e)${folge} · Rest unbekannt (kein Anspruch hinterlegt)`;
  return `Rest ${v.vorher} → ${v.nachher} (−${v.tage} Tag(e))${folge}${v.insMinus ? " · ⚠ Konto geht ins Minus" : ""}`;
}

/** 02-K3 : der Text der Rückfrage „Antrag genehmigen?“. */
export function genehmigungDetails(a, v) {
  if (!a || a.typ !== "urlaub") return "Der Antrag wird genehmigt. Der Mitarbeiter wird benachrichtigt.";
  if (!istUrlaubAnrechenbar(a.art))
    return (bezahltNichtVomKonto(a)
      ? "Diese Tage werden bezahlt, aber NICHT vom Urlaubskonto abgezogen."
      : "Unbezahlte Freistellung — nichts wird vom Urlaubskonto abgezogen.") + " Der Mitarbeiter wird benachrichtigt.";
  const zeile = vorschauZeile(v);
  if (v && v.art === "ohneKonto") return zeile + ". Der Mitarbeiter wird benachrichtigt.";   // BA06-B5 : pas « vom Urlaubskonto abgezogen » sans compte
  return "Die beantragten Tage werden vom Urlaubskonto abgezogen." + (zeile ? " " + zeile + "." : "") + " Der Mitarbeiter wird benachrichtigt.";
}

/** Der Text der Rückfrage „Genehmigten Antrag stornieren?“ — derselbe Fehler wie 02-K3. */
export function stornoDetails(a) {
  if (a && a.typ === "urlaub" && istUrlaubAnrechenbar(a.art))
    return "Die Urlaubstage werden dem Konto wieder gutgeschrieben. Der Mitarbeiter wird benachrichtigt.";
  return "Der genehmigte Antrag wird zurückgenommen. Der Mitarbeiter wird benachrichtigt.";
}

/** 18-H3 : das Ziel der Glocke „Urlaubskonto prüfen“ für EINE Rolle — der
 *  Schirm „Urlaub“, wenn die Rolle ihn im (Live-)Menü hat, sonst die
 *  Abwesenheiten, sonst nichts. `ansichten` = `ansichtenVon(rolle)`. */
export function urlaubKontoZiel(ansichten) {
  const v = Array.isArray(ansichten) ? ansichten : [];
  if (v.includes("urlaubverw")) return { view: "urlaubverw" };
  if (v.includes("abwesenheiten")) return { view: "abwesenheiten" };
  return null;
}
