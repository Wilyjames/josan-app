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
import { uebertragNachDezember } from "../verwaltung/urlaubJahresregeln.js"; import { kontoFolgtPerson } from "../verwaltung/urlaubEinheit.js"; import { urlaubMaKonto } from "../verwaltung/urlaubMaAnzeige.js";
import { urlaubUnbezahlt } from "./regeln.js";
import { schalterAn } from "../../lib/schalterKarte.js";   // T44 P103 : interrupteur du panneau, AUS par défaut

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
 *  `ma` : die Person (24.12) — Tage in der Einheit des Kontos, und im Januar vor dem Jahreswechsel der Rest des neuen Jahres, wie im Urlaub-Schirm.
 *  Rend { art, tage, folgejahr, vorher, nachher, insMinus, unbekannt, schonGebucht }. */
export function urlaubGenehmigungVorschau({ antrag, konto, standard = null, feiertage = [], belegtDurch = null, ma = null, now = new Date() } = {}) {
  const a = antrag || {};
  if (a.typ !== "urlaub") return null;
  if (!istUrlaubAnrechenbar(a.art))
    return { art: urlaubUnbezahlt(a) ? "unbezahlt" : "bezahltNichtVomKonto", tage: 0 };
  if (!konto) return { art: "ohneKonto", tage: null };
  const gebucht = konto.gebuchteAntraege || {};
  const heute = now instanceof Date ? now : new Date(now);
  const stand = (k) => { const g = ma ? urlaubMaKonto(k, heute, { standard, belegt: belegtDurch, ma }) : { konto: k, std: standard }; return { ...urlaubRestAnzeige(g.konto, heute, g.std, belegtDurch), jahr: +g.konto.jahr }; };
  const rest = stand(konto);
  const vorher = rest.unbekannt ? null : rest.wert;
  if (a.id && gebucht[a.id]) return { art: "schonGebucht", tage: 0, vorher, nachher: vorher, unbekannt: rest.unbekannt };
  const ferien = new Set((feiertage || []).map(tag));
  const liste = neueUrlaubstage(gebucht, a.von, a.bis || a.von, ma && kontoFolgtPerson(konto) ? ma : null).filter((t) => !ferien.has(t));
  const kontoJahr = +konto.jahr || heute.getFullYear(), jahr = (ma && rest.jahr) || kontoJahr;   // `jahr` = das gezeigte ; `kontoJahr` = das gespeicherte, seine Tage mindern den Übertrag
  const jeJahr = jahreVonTagen(liste), imRest = new Set([kontoJahr, jahr]);
  const tage = [...imRest].reduce((n, j) => n + (jeJahr[String(j)] || 0), 0);
  const folgejahr = liste.length - tage;
  const nachher = vorher == null ? null : jahr === kontoJahr ? vorher - tage : stand(nachBuchung(konto, liste, kontoJahr)).wert;
  const andere = Object.keys(jeJahr).filter((j) => !imRest.has(+j)).sort().join(" und ");   // A3 23.12 : die Zeile nennt das Jahr, dessen Konto die Tage trägt
  return { art: "anrechenbar", tage, folgejahr, jahr, ...(folgejahr > 0 ? { andereJahre: andere } : {}), vorher, nachher,
    insMinus: nachher != null && nachher < 0, unbekannt: rest.unbekannt };
}

/** Das Konto, wie `urlaubVerbuchen` es schreiben wird : die Tage des Kontojahres auf `genommen`, die anderen auf ihr Jahr. */
function nachBuchung(konto, liste, kontoJahr) {
  const jeJahr = jahreVonTagen(liste), { [String(kontoJahr)]: eigene = 0, ...andere } = jeJahr, genommenJahre = { ...(konto.genommenJahre || {}) };
  for (const [j, n] of Object.entries(andere)) genommenJahre[j] = (+genommenJahre[j] || 0) + n;
  return { ...konto, jahr: kontoJahr, genommen: (+konto.genommen || 0) + eigene, genommenJahre, ...uebertragNachDezember(konto, liste, -1, 1) };
}

/** Eine Zeile für Karte und Rückfrage — Deutsch, ohne Übersetzungsschlüssel im Ternär. */
export function vorschauZeile(v) {
  if (!v) return "";
  if (v.art === "unbezahlt") return "Unbezahlt frei · nicht vom Urlaubskonto";
  if (v.art === "bezahltNichtVomKonto") return "⚠ Sonstiges/Fortbildung = bezahlt, nicht vom Urlaubskonto";
  if (v.art === "ohneKonto") return "Kein Urlaubskonto — die Tage werden gezählt, ein Konto ohne Anspruch wird angelegt";   // BA06-B5 : ce que urlaubVerbuchen fait vraiment
  if (v.art === "schonGebucht") return "Bereits vom Konto abgezogen";
  if (v.art === "nichtGelesen") return "Rest nicht gelesen — die Bürotage konnten nicht geladen werden";   // N4 (13.12) : useUrlaubVorschau, lecture de state:buero tombée
  // A3 23.12 : « Rest 28 → 28 (−0 Tage) (+5 außerhalb 2026) » verstand niemand. Welches Jahr zahlt, steht jetzt da.
  const n = v.folgejahr > 0 ? `${v.folgejahr} ${v.folgejahr === 1 ? "Urlaubstag" : "Urlaubstage"}` : "", wo = v.andereJahre ? `vom Konto ${v.andereJahre}` : "von einem anderen Kontojahr";
  if (n && !v.tage) return `${n} ${wo} · Konto ${v.jahr} bleibt gleich${v.vorher == null ? "" : ` (Rest ${v.vorher})`}`;
  const folge = n ? ` · dazu ${n} ${wo}` : "";
  if (v.vorher == null) return `${v.tage} ${v.tage === 1 ? "Urlaubstag" : "Urlaubstage"}${folge} · Rest unbekannt (kein Anspruch hinterlegt)`;
  return `Rest ${v.vorher} → ${v.nachher} (−${v.tage} ${v.tage === 1 ? "Tag" : "Tage"})${folge}${v.insMinus ? " · ⚠ Konto geht ins Minus" : ""}`;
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

/** P3 P103 (train 42) — LE PANNEAU « AUSWIRKUNGEN », AUSSI SUR UN CONGÉ.
 *
 *  Une Krankmeldung se confirme depuis le 04.11 dans une boîte qui NOMME ce
 *  que la décision touche (`krankIstDetails`, AUD-D06-G2-009). Un congé
 *  accordé déplace pourtant les mêmes choses — des Schichten, un covoiturage,
 *  un véhicule, du matériel, un logement — et sa boîte ne disait que le
 *  compte de congés. Qui accorde ne voyait pas qu'il vidait un chantier.
 *
 *  Même source que la maladie (`abwesenheitsImpakt`), même mot, même ordre :
 *  les conséquences d'abord, le compte ensuite. Sans conséquence, le texte
 *  est exactement celui d'avant — la boîte ne grossit que lorsqu'il y a
 *  quelque chose à dire.
 *  `auswirkungen` : les textes déjà traduits de `impakt.betroffen`.
 */
export const AUSWIRKUNGEN_URLAUB_SCHALTER = "abwesenheit:auswirkungen_urlaub";
/** T44 (reprise du lot 42 P103) — le panneau change CE QUE VOIT celui qui accorde,
 *  donc il passe derrière une clé et il est livré ÉTEINT. AUS = le texte d'avant,
 *  mot pour mot. Si le lecteur de la carte jette, on reste AUS : la boîte ne
 *  tombe jamais à cause de l'interrupteur.
 *  Fiche : docs/schalter/abwesenheit-auswirkungen-urlaub.md */
export function auswirkungenUrlaubAn() { try { return schalterAn(AUSWIRKUNGEN_URLAUB_SCHALTER) === true; } catch { return false; } }

export function genehmigungDetailsMitImpakt(a, v, { auswirkungen = [] } = {}) {
  const satz = genehmigungDetails(a, v);
  if (!auswirkungenUrlaubAn()) return satz;          //  AUS : exactement genehmigungDetails, au bit près
  const liste = (auswirkungen || []).map((x) => String(x == null ? "" : x).trim()).filter(Boolean);
  if (!liste.length) return satz;
  return "⚠ Auswirkungen: " + liste.join(" · ") + "\n\n" + satz;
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
