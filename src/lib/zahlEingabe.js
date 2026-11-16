// ============================================================
//  zahlEingabe — LIRE ET MONTRER UN NOMBRE DÉCIMAL COMME UN CLAVIER ALLEMAND.
//
//  04.11.2026 · Business-Audit, AUD-D10-301 / AUD-D09-301 (S1).
//  Mesuré dans Chromium, locale de-DE : un `<input type="number">` tapé
//  « 7,5 » rendait `value` = « 75 », « 380,50 » rendait « 38050 » — LA
//  VIRGULE TOMBAIT SANS UN MOT. En base : un Verbrauch de 75 l/100 km, une
//  panne à 38 050 €, une Warnweste à 750 € au lieu de 7,50 €. Le navigateur
//  ne localise pas le champ numérique ; la maison écrit à la virgule.
//
//  Ce module est la SEULE lecture des champs décimaux (composant `ZahlFeld`) :
//   · il lit « 7,5 », « 7.5 », « 380,50 », « 1.234,56 », « 1234.56 » ;
//   · il REFUSE avec un motif tout le reste (deux virgules, lettres, « 7, »)
//     au lieu d'inventer un nombre ;
//   · il refuse plus de `nachkomma` décimales (2 par défaut). C'est aussi ce
//     qui rend la chaîne émise SANS AMBIGUÏTÉ : l'écran reçoit « 1.5 »,
//     jamais « 1.234 » qu'un lecteur allemand prendrait pour mille deux cent
//     trente-quatre ;
//   · il MONTRE « 1.234,56 » (Intl de-DE, séparateur de milliers).
//
//  La règle de lecture est celle de la maison (`eingabeUrteil.deZahl`) : un
//  point suivi d'exactement trois chiffres est un millier (« 1.500 » = 1500),
//  sinon point et virgule sont la décimale.
// ============================================================
import { deZahl } from "./eingabeUrteil.js";

const JS_ZAHL = /^[+-]?\d+(?:\.\d+)?$/;

/** Ce que l'écran a dans son état (nombre, ou chaîne que ce champ a émise
 *  — forme JavaScript « 7.5 ») → nombre, ou null pour « vide ». Une chaîne
 *  qui n'est pas de forme JavaScript est lue à l'allemande. */
export function zahlAusWert(v) {
  if (v == null || v === "") return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const s = String(v).trim();
  if (!s) return null;
  if (JS_ZAHL.test(s)) return Number(s);
  const n = deZahl(s);
  return Number.isFinite(n) ? n : null;
}

/** Le texte tapé → { wert, fehler }.
 *  wert : nombre, "" (vide) ou null (illisible) ; fehler : "" ou le motif. */
export function zahlEingabeLesen(text, opt = {}) {
  const { nachkomma = 2, min = null, max = null, punktIstDezimal = false } = opt;
  let t = String(text == null ? "" : text).replace(/[\s\u00a0\u20ac]/g, "").replace(/[\u2212\u2013]/g, "-");
  // 04.11.2026 · Business-Audit (lot perf-transverse, décision coordination) —
  // `punktIstDezimal` : pour les petites grandeurs (l/100 km, €/l, €/h, heures),
  // « , » ET « . » sont la décimale, aucun millier n'y est attendu : « 1.789 » €/l
  // = 1,789 (et non 1789). Un seul point, sans virgule, devient la virgule ;
  // tout le reste suit la règle de la maison. Sans l'option : inchangé.
  if (punktIstDezimal && !t.includes(",") && (t.match(/\./g) || []).length === 1) t = t.replace(".", ",");
  if (!t) return { wert: "", fehler: "" };
  const n = deZahl(t);
  if (!Number.isFinite(n)) return { wert: null, fehler: "Keine gültige Zahl (z. B. 7,5 oder 1.234,56)" };
  // Nombre de décimales réellement TAPÉES (après la décimale, pas un millier).
  const dez = (() => {
    const komma = t.lastIndexOf(",");
    if (komma >= 0) return t.length - komma - 1;
    if (/^[+-]?[1-9]\d{0,2}(?:\.\d{3})+$/.test(t)) return 0;
    const p = t.lastIndexOf(".");
    return p >= 0 ? t.length - p - 1 : 0;
  })();
  if (dez > nachkomma) return { wert: null, fehler: nachkomma === 0 ? "Bitte eine ganze Zahl eingeben" : `Höchstens ${nachkomma} Nachkommastellen` };
  if (min != null && n < min) return { wert: null, fehler: `Mindestens ${zahlAnzeige(min, { nachkomma })}` };
  if (max != null && n > max) return { wert: null, fehler: `Höchstens ${zahlAnzeige(max, { nachkomma })}` };
  return { wert: n, fehler: "" };
}

/** Nombre → texte allemand : 1234.56 → « 1.234,56 », 7.5 → « 7,5 ».
 *  `geld` : toujours deux décimales (« 380,50 »). Vide reste vide. */
export function zahlAnzeige(v, opt = {}) {
  const { nachkomma = 2, geld = false, punktIstDezimal = false } = opt;
  const n = zahlAusWert(v);
  if (n == null) return "";
  return new Intl.NumberFormat("de-DE", {
    minimumFractionDigits: geld ? Math.min(2, nachkomma) : 0,
    maximumFractionDigits: nachkomma,
    useGrouping: !punktIstDezimal,   // `punktIstDezimal` : sans millier affiché, le texte relu au focus reste sans ambiguïté
  }).format(n).replace(/^-(0(?:,0+)?)$/, "$1");   // audit 11.11 (mod-lib K2) : jamais « -0 »
}

/** Le texte tapé → la chaîne qu'émettait le champ numérique (« 7.5 »),
 *  "" pour vide, null si illisible (rien à émettre). */
export function zahlPunktText(text, opt = {}) {
  const { wert } = zahlEingabeLesen(text, opt);
  if (wert === "") return "";
  return wert == null ? null : String(wert);
}
