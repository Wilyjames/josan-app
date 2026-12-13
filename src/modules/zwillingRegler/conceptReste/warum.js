// ============================================================
//  Z1 · C16 (13.12.2026) — « WARUM? » VIVANT (concept ch. 5 capacité 2 et geste 4 : « la chaîne des causes, jusqu'au
//  premier événement » ; clé zwilling:concept_reste_1213).
//
//  Hier, « Warum? » récitait la description de la règle. Ici, la chaîne est REBÂTIE à chaque ouverture depuis les
//  données réelles du moment, chaque maillon avec son heure et son âge relatif à « maintenant » :
//   · le constat, et depuis quand il existe (premier passage dans la file du serveur, ou l'heure portée par la source) ;
//   · l'échéance, dépassée depuis / dans combien de jours ;
//   · ce qu'il touche, mesuré sur le plan : combien de Schichten, combien d'heures, à partir de quel jour ;
//   · l'état vécu de la Schicht touchée : confirmée ou non, Durchführung constatée (quand, par qui), LN reçu, LN contrôlé ;
//   · les événements de la file du serveur sur le même objet (Planänderung, LN abgelehnt, Nachweis…), datés ;
//   · la règle et la ligne du catalogue, en dernier (le « pourquoi » écrit, pas le vécu).
//  Le maillon daté le plus ancien est marqué « erstes Ereignis ». Rien de daté : on le dit, on n'invente pas.
//  Écran de paie : le constat, l'échéance et la règle seulement. Aucun fait protégé (santé, paie) n'est cité.
// ============================================================
import { clean } from "../../../lib/format.js";
import { REGEL_AUSLOESER } from "../etape5/regelAusloeser.js";
import { ohneCode } from "../etape5/gesten.js";
import { GESCHUETZT } from "../../zwillingZustand/zustand.js";
import { schichtenDesFakts } from "./effekt.js";

const txt = (v) => clean(v == null ? "" : String(v));
const ms = (x) => { const t = Date.parse(String(x || "")); return Number.isFinite(t) ? t : null; };
const tagMs = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(String(iso || "")) ? Date.parse(`${iso}T12:00:00Z`) : ms(iso));
const technisch = (s) => /\.js\b|\b[a-z]+_[a-z_]+\b|\b[a-z]+[A-Z][A-Za-z0-9]+\b|^Quelle\b|^Regel\b/.test(String(s || ""));

/** L'âge (ou l'avance) d'un instant par rapport à maintenant, en allemand simple. */
export function alterText(zeit, jetzt = new Date()) {
  const t = ms(zeit) ?? tagMs(zeit);
  const j = jetzt instanceof Date ? jetzt.getTime() : ms(jetzt);
  if (t == null || j == null) return "";
  const min = Math.round((j - t) / 60000);
  const a = Math.abs(min);
  const zuk = min < 0;
  let s;
  if (a < 2) return "gerade eben";
  if (a < 60) s = `${a} Min.`;
  else if (a < 48 * 60) s = `${Math.round(a / 60)} Std.`;
  else s = `${Math.round(a / 1440)} Tagen`;
  return zuk ? `in ${s}` : `vor ${s}`;
}

const tagDe = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
const zeitDe = (iso) => { try { return new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }); } catch { return ""; } };

/** Les faits du serveur qui portent sur le même objet que `e` (jamais un fait protégé). */
export function ereignisseZumObjekt(e, fakten = []) {
  const refs = new Set([txt(e && e.sid), txt(e && e.baustelle), txt(e && e.person)].filter(Boolean).map((x) => x.toLowerCase()));
  if (!refs.size) return [];
  return (Array.isArray(fakten) ? fakten : []).filter((f) => f && !f.geschuetzt && !GESCHUETZT.includes(f.regel)
    && txt(f.objekt_ref) && refs.has(txt(f.objekt_ref).toLowerCase()) && txt(f.id) !== txt(e.id));
}

/** Le premier passage connu du constat dans la file du serveur (même règle, même objet), ou l'heure de sa source. */
function seitWann(e, fakten) {
  const kand = [];
  if (e && e.beleg && e.beleg.zeit) kand.push(String(e.beleg.zeit));
  const refs = [txt(e && e.sid), txt(e && e.baustelle), txt(e && e.person)].filter(Boolean).map((x) => x.toLowerCase());
  for (const f of Array.isArray(fakten) ? fakten : []) {
    if (!f || f.regel !== e.regel || !f.erste_am) continue;
    if (txt(f.id) === txt(e.id) || (txt(f.objekt_ref) && refs.includes(txt(f.objekt_ref).toLowerCase()))) kand.push(String(f.erste_am));
  }
  const ok = kand.filter((x) => ms(x) != null).sort((a, b) => ms(a) - ms(b));
  return ok[0] || null;
}

/**
 * @param e    un fait de la file (entscheidungenFuer / Kompass)
 * @param ctx  { schichten (planSchichten), fakten (file du serveur), jetzt, heute, schutz }
 * @returns [{ art, text, zeit?, alter?, erstes?, zahl? }] — le constat d'abord, puis le vécu daté (récent → ancien),
 *          puis le contexte non daté, puis la règle.
 */
export function warumLebendig(e, { schichten = [], fakten = [], jetzt = new Date(), heute = "", schutz = null } = {}) {
  if (!e) return [];
  const lohn = schutz === "lohn";
  const kopf = [];
  const datiert = [];
  const kontext = [];
  const regel = [];
  const seit = seitWann(e, fakten);
  kopf.push({ art: "fakt", text: txt(e.text), ...(seit ? { zeit: seit, alter: alterText(seit, jetzt) } : {}) });
  if (seit) datiert.push({ art: "aufgetreten", text: "Zum ersten Mal festgestellt", zeit: seit, alter: alterText(seit, jetzt) });
  if (e.nichtGemessen) kontext.push({ art: "ungemessen", text: "Die Quelle hat in diesem Durchlauf nicht geantwortet — nichts wird angenommen." });
  else if (txt(e.ursache)) kontext.push({ art: "ursache", text: txt(e.ursache) });
  const frist = txt(e.frist).slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(frist)) {
    const j = jetzt instanceof Date ? jetzt.getTime() : ms(jetzt);
    const ueber = j != null && tagMs(frist) + 12 * 3600000 < j;
    datiert.push({ art: "frist", text: ueber ? "Frist überschritten" : "Frist läuft", zeit: frist, alter: alterText(`${frist}T23:59:00Z`, jetzt), tag: tagDe(frist) });
  }
  if (!lohn && !e.nichtGemessen) {
    const t = schichtenDesFakts(e, schichten, { heute });
    if (t.length) {
      const h = Math.round(t.reduce((a, s) => a + (s.stunden || 0), 0) * 10) / 10;
      const ab = t.map((s) => s.iso).sort()[0];
      kontext.push({ art: "betroffen", text: t.length === 1 ? "Schicht betroffen" : "Schichten betroffen", zahl: t.length, stunden: h, tag: tagDe(ab) });
      const s = t.slice().sort((a, b) => String(a.iso).localeCompare(String(b.iso)))[0];
      if (s.geplant && !s.bestaetigt) kontext.push({ art: "schicht", text: "Schicht noch nicht bestätigt", tag: tagDe(s.iso) });
      if (s.durchTs) datiert.push({ art: "schicht", text: "Durchführung festgestellt", zeit: s.durchTs, alter: alterText(s.durchTs, jetzt), wer: s.durchAkteur || "" });
      else if (s.ende && ms(s.ende) != null && ms(s.ende) < (jetzt instanceof Date ? jetzt.getTime() : ms(jetzt))) datiert.push({ art: "schicht", text: "Schicht beendet, Durchführung noch nicht festgestellt", zeit: s.ende, alter: alterText(s.ende, jetzt) });
      if (s.ln && s.ln.ts) datiert.push({ art: "ln", text: "Leistungsnachweis eingegangen", zeit: s.ln.ts, alter: alterText(s.ln.ts, jetzt) });
      if (s.ln && s.ln.pruefTs) datiert.push({ art: "ln", text: s.ln.st === "abgelehnt" ? "Leistungsnachweis abgelehnt" : "Leistungsnachweis geprüft", zeit: s.ln.pruefTs, alter: alterText(s.ln.pruefTs, jetzt) });
    }
    for (const f of ereignisseZumObjekt(e, fakten)) {
      if (!f.erste_am) continue;
      datiert.push({ art: "ereignis", text: txt(f.titel), zeit: String(f.erste_am), alter: alterText(f.erste_am, jetzt) });
    }
  }
  const a = REGEL_AUSLOESER[e.regel];
  if (a && a.ausloeser && !technisch(a.ausloeser)) regel.push({ art: "ausloeser", text: a.ausloeser });
  if (a && ohneCode(a.eintrag) && !technisch(ohneCode(a.eintrag))) regel.push({ art: "katalog", text: ohneCode(a.eintrag), eig: a.eig });
  const seen = new Set();
  const sortiert = datiert.filter((x) => ms(x.zeit) != null || tagMs(x.zeit) != null)
    .filter((x) => { const k = `${x.art}|${x.text}|${x.zeit}`; if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((x, y) => (ms(y.zeit) ?? tagMs(y.zeit)) - (ms(x.zeit) ?? tagMs(x.zeit)));
  // Le premier événement : le plus ancien maillon VÉCU (une échéance à venir n'est pas un événement passé).
  const j = jetzt instanceof Date ? jetzt.getTime() : ms(jetzt);
  const vergangen = sortiert.filter((x) => (ms(x.zeit) ?? tagMs(x.zeit)) <= j && x.art !== "frist");
  if (vergangen.length) vergangen[vergangen.length - 1].erstes = true;
  const kette = [...kopf, ...sortiert, ...kontext, ...regel];
  if (!vergangen.length) kette.push({ art: "unbekannt", text: "Erstes Ereignis: die Quellen nennen keine Uhrzeit — nichts wird angenommen." });
  return kette;
}

export { zeitDe, tagDe };
