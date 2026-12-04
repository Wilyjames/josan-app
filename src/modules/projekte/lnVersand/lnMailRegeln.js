// ============================================================
//  M12 (04.12) OF-2 — LES RÈGLES PURES de l'envoi des LN (clé ln:mail_ms_1203, AUS), lues par l'écran ET par l'edge.
//  Sorties de supabase/functions/ln-mail/kern.js sans un octet changé : src/ ne doit atteindre aucun fichier hors de
//  src/ (perf-0511/diagnose-register-projektion-lecteurs ②). L'edge les importe d'ici (comme lnNummerKern.js de M9)
//  et kern.js les ré-exporte : son API ne change pas. Aucun import, aucun réseau.
// ============================================================
export const FUNKTION_VERSION = "ln-mail 2026-12-03.3";   // revue M3 : /sendMail + marque, pas de brouillon (Mail.ReadWrite non accordé)
export const SCHALTER = "ln:mail_ms_1203";
export const ZEITZONE = "Europe/Berlin";
/** Graph /sendMail : une requête JSON reste sous 4 Mo. Pièces regroupées en parties de ≤ 2,9 Mo de base64 ; un PDF
 *  seul au-delà ne peut pas partir par /sendMail (il faudrait une session d'upload, donc Mail.ReadWrite). */
export const TEIL_MAX_B64 = 2_900_000;
export const ANHANG_MAX_BYTES = Math.floor(TEIL_MAX_B64 * 3 / 4);
/** Le texte d'un envoi (standard ou ponctuel) : 8000 caractères au plus (client ET serveur). */
export const TEXT_MAX = 8000;
export const VARIABLEN = Object.freeze(["Baustelle", "A-Nummer", "Projekt", "Zeitraum", "KW", "Firma"]);
export const STANDARD_BETREFF = "Leistungsnachweise {Projekt} · {Zeitraum}";
export const STANDARD_TEXT = "Sehr geehrte Damen und Herren,\n\nanbei erhalten Sie die Leistungsnachweise für {Projekt} ({Baustelle}, {A-Nummer}) für den Zeitraum {Zeitraum} (KW {KW}).\nBitte unterschreiben Sie die Leistungsnachweise und senden Sie sie als Antwort auf diese E-Mail zurück.\n\nMit freundlichen Grüßen\n{Firma}";

const EMAIL_RE = /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;
const txt = (v) => (v == null ? "" : String(v).trim());

// ---------------------------------------------------------------- adresses
/** Une adresse e-mail plausible (forme seule ; jamais devinée). */
export function emailGueltig(a) {
  const s = txt(a);
  return s.length <= 254 && EMAIL_RE.test(s);
}
/** Liste d'adresses (tableau ou texte séparé par , ; espace) → { ok, liste (minuscules, sans doublon), falsch }. */
export function adressenLesen(roh) {
  const teile = Array.isArray(roh) ? roh : txt(roh).split(/[\s,;]+/);
  const liste = []; const falsch = [];
  for (const t of teile) {
    const s = txt(t).toLowerCase();
    if (!s) continue;
    if (!emailGueltig(s)) { falsch.push(s); continue; }
    if (!liste.includes(s)) liste.push(s);
  }
  return { ok: falsch.length === 0, liste, falsch };
}

// ---------------------------------------------------------------- Standardnachricht
/** Remplit {Variable} ; une variable inconnue reste telle quelle ; `einzeilig` retire les retours (objet). */
export function variablenFuellen(vorlage, werte, { einzeilig = false } = {}) {
  const w = werte && typeof werte === "object" ? werte : {};
  const LEER = "\u0000";   // M10-C5 D-C3-6 : une variable VIDE emporte son séparateur dans la parenthèse (« (, G0115…) » → « (G0115…) »)
  const s = String(vorlage == null ? "" : vorlage).replace(/\{([A-Za-z-]+)\}/g, (m, k) =>
    VARIABLEN.includes(k) ? (txt(w[k]) || LEER) : m)
    .replace(/\(\s*\u0000\s*,\s*/g, "(").replace(/\s*,\s*\u0000\s*\)/g, ")").replace(/\s*\(\s*\u0000\s*\)/g, "").split(LEER).join("");
  return einzeilig ? s.replace(/[\r\n]+/g, " ").replace(/\s{2,}/g, " ").trim() : s;
}

/** L'objet : le modèle rempli + les étiquettes « [LN F-2026-0001] » (lnMailBetreff de M9) de chaque LN.
 *  Au-delà de 200 caractères d'étiquettes : la première + « (+n) » (la conversationId fait foi au retour). */
export function betreffBauen(vorlage, werte, nummern, betreffFn) {
  const kopf = variablenFuellen(vorlage || STANDARD_BETREFF, werte, { einzeilig: true });
  const tags = (Array.isArray(nummern) ? nummern : []).map((n) => (typeof betreffFn === "function" ? betreffFn(n) : "")).filter(Boolean);
  let t = tags.join(" ");
  if (t.length > 200) t = `${tags[0]} (+${tags.length - 1})`;
  return [kopf, t].filter(Boolean).join(" ");
}

// ---------------------------------------------------------------- calendrier Europe/Berlin
const WT = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
/** L'instant → les pièces de l'heure de Berlin { datum "YYYY-MM-DD", wochentag 1..7, minuten (0..1439) }. */
export function berlin(jetzt) {
  const d = jetzt instanceof Date ? jetzt : new Date(jetzt);
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: ZEITZONE, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short" });
  const p = {}; for (const x of f.formatToParts(d)) p[x.type] = x.value;
  return { datum: `${p.year}-${p.month}-${p.day}`, wochentag: WT[p.weekday], minuten: Number(p.hour) * 60 + Number(p.minute) };
}
/** "YYYY-MM-DD" ± n jours (calendrier pur, UTC, sans heure). */
export function tagPlus(datum, n) {
  const d = new Date(`${datum}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function wochentagVon(datum) { const w = new Date(`${datum}T00:00:00Z`).getUTCDay(); return w === 0 ? 7 : w; }
/** KW ISO 8601 { jahr, kw } d'un jour "YYYY-MM-DD". */
export function isoWoche(datum) {
  const donnerstag = tagPlus(datum, 4 - wochentagVon(datum));
  const jahr = Number(donnerstag.slice(0, 4));
  const tag = Math.round((Date.parse(`${donnerstag}T00:00:00Z`) - Date.parse(`${jahr}-01-01T00:00:00Z`)) / 864e5);
  return { jahr, kw: Math.floor(tag / 7) + 1 };
}
const de = (datum) => `${datum.slice(8, 10)}.${datum.slice(5, 7)}.${datum.slice(0, 4)}`;
/** La période rattachée à un jour de Termin (Berlin) : "vorwoche" = lundi→dimanche de la semaine précédente,
 *  "vortag" = la veille. { von, bis, schluessel, kw, zeitraum (texte allemand) }. */
export function periodeFuer(termintag, art = "vorwoche") {
  if (art === "vortag") {
    const t = tagPlus(termintag, -1); const w = isoWoche(t);
    return { art, von: t, bis: t, schluessel: t, kw: w.kw, jahr: w.jahr, zeitraum: de(t) };
  }
  const montag = tagPlus(termintag, -(wochentagVon(termintag) - 1) - 7);
  const sonntag = tagPlus(montag, 6); const w = isoWoche(montag);
  return { art: "vorwoche", von: montag, bis: sonntag, schluessel: `${w.jahr}-W${String(w.kw).padStart(2, "0")}`,
    kw: w.kw, jahr: w.jahr, zeitraum: `${de(montag)} – ${de(sonntag)}` };
}
/** « 2026-W48 » → le lundi « 2026-11-23 » ; « 2026-12-13 » (vortag) → lui-même ; sinon null. */
export function periodeTagAusSchluessel(schluessel) {
  const s = txt(schluessel);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = /^(\d{4})-W(\d{2})$/.exec(s);
  if (!m) return null;
  const jan4 = `${m[1]}-01-04`;
  return tagPlus(tagPlus(jan4, -(wochentagVon(jan4) - 1)), (Number(m[2]) - 1) * 7);
}
/** La période qui CONTIENT un jour d'LN (pour ranger un complément) — même découpe que periodeFuer. */
export function periodeVonTag(tag, art = "vorwoche") {
  return art === "vortag" ? periodeFuer(tagPlus(tag, 1), "vortag") : periodeFuer(tagPlus(tag, 7), "vorwoche");
}
const UHR_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
/** Le Zeitplan normalisé (défaut : hebdo, lundi, 08:00, semaine précédente, actif, complément au prochain Termin). */
export function planNormal(p) {
  const o = p && typeof p === "object" ? p : {};
  const rhythmus = ["woechentlich", "taeglich", "manuell"].includes(o.rhythmus) ? o.rhythmus : "woechentlich";
  const wt = Number(o.wochentag);
  return {
    rhythmus,
    wochentag: Number.isInteger(wt) && wt >= 1 && wt <= 7 ? wt : 1,
    uhrzeit: UHR_RE.test(txt(o.uhrzeit)) ? txt(o.uhrzeit) : "08:00",
    periode: o.periode === "vortag" ? "vortag" : "vorwoche",
    pausiert: o.pausiert === true,
    nachtrag: o.nachtrag === "sofort" ? "sofort" : "naechster_termin",
    erinnerung_tage: Number.isInteger(Number(o.erinnerung_tage)) && Number(o.erinnerung_tage) >= 1 && Number(o.erinnerung_tage) <= 30
      ? Number(o.erinnerung_tage) : 5,
  };
}
/** Le dernier Termin échu (≤ jetzt, heure de Berlin) : { tag "YYYY-MM-DD" } ou null (manuel / pause). */
export function letzterTermin(planRoh, jetzt) {
  const plan = planNormal(planRoh);
  if (plan.pausiert || plan.rhythmus === "manuell") return null;
  const b = berlin(jetzt);
  const [h, m] = plan.uhrzeit.split(":").map(Number);
  const heuteSchon = b.minuten >= h * 60 + m;
  if (plan.rhythmus === "taeglich") return { tag: heuteSchon ? b.datum : tagPlus(b.datum, -1) };
  let zurueck = (b.wochentag - plan.wochentag + 7) % 7;
  if (zurueck === 0 && !heuteSchon) zurueck = 7;
  return { tag: tagPlus(b.datum, -zurueck) };
}
/** Le prochain Termin (affichage « geplant Mo 08:00 ») : { tag, uhrzeit } ou null. */
export function naechsterTermin(planRoh, jetzt) {
  const plan = planNormal(planRoh);
  const l = letzterTermin(plan, jetzt);
  if (!l) return null;
  return { tag: tagPlus(l.tag, plan.rhythmus === "taeglich" ? 1 : 7), uhrzeit: plan.uhrzeit };
}
/** Jours ouvrés (lun–ven) écoulés entre deux jours "YYYY-MM-DD" (exclu → inclus). */
export function werktageZwischen(von, bis) {
  let n = 0; let t = von;
  for (let i = 0; i < 400 && t < bis; i += 1) { t = tagPlus(t, 1); if (wochentagVon(t) <= 5) n += 1; }
  return n;
}
