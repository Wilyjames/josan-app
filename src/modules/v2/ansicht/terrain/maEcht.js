// ============================================================
//  V2-TERRAIN · maEcht.js — les Schichten RÉELLES du Mitarbeiter pour maModell, depuis le circuit de confirmation existant
//  (bestaetigung : alleSchichtenVon, statusVon de useBestaetigung, selbstAntwortErlaubt), PASSÉ EN PORTE par l'écran
//  (V2TerrainMa.jsx) : ce fichier n'importe pas bestaetigung/logic.js, dont la chaîne atteint la paie (banc keine-paie).
//  Lecture seule : rien n'est écrit ;
//  l'action ouvre la Schicht dans le Plan (q.onSchicht), où les boutons existants confirment.
// ============================================================
import { dayDate, isoDay } from "../../../../lib/dates.js";
import { beginnText } from "./zeitText.js";
import { abwesendAm } from "../../anschluss/juges/richter.js";

const FELD = { Datum: "Datum", Uhrzeit: "Uhrzeit", Baustelle: "Baustelle", Treffpunkt: "Treffpunkt", Funktion: "Funktion", "wichtige Bedingung": "wichtige Bedingung" };

/** Les semaines utiles : celle d'aujourd'hui et la suivante (lundi ≤ jour < lundi + 7), dans l'ordre. */
export function wochenUmHeute(weeks, jetzt = new Date()) {
  const liste = Array.isArray(weeks) ? weeks : [];
  const tagMs = (d) => (d instanceof Date && !isNaN(d) ? new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() : NaN);
  const heute = tagMs(jetzt);
  const i = liste.findIndex((w) => { const m = tagMs(dayDate(w && w.monday, 0)); return Number.isFinite(m) && m <= heute && heute < m + 7 * 864e5 + 36e5; });
  return i < 0 ? [null, null] : [liste[i] || null, liste[i + 1] || null];
}

/** La porte réelle (bestaetigung alleSchichtenVon) rend { schichtKey: "b<block>:t<tag>:p<pi>", snap: { d, u, b } } et
 *  NON l'Einsatz (constat V2-TERRAIN 19.12 : « am — », toutes « offen ») → l'Einsatz utile est relu : id = `${weekTag}_${block}_${tag}_${pi}`
 *  (la clé de statusVon), uhrzeit = snap.u, baustelle = snap.b, jour = snap.d. Un Einsatz déjà complet passe tel quel. */
export function einsatzAusPorte(x, week) {
  if (!x || typeof x !== "object") return null;
  if (x.id != null || !x.schichtKey) return x;
  const m = /^b(-?\d+):t(\d+):p(\d+)$/.exec(String(x.schichtKey));
  if (!m) return null;
  const snap = x.snap && typeof x.snap === "object" ? x.snap : {};
  const tag = +m[2], block = +m[1];
  return { id: `${week.tag}_${block}_${tag}_${+m[3]}`, block, tag, pi: +m[3], uhrzeit: typeof snap.u === "string" ? snap.u : "",
    baustelle: typeof snap.b === "string" ? snap.b : "", tagIso: /^\d{4}-\d{2}-\d{2}$/.test(String(snap.d || "")) ? String(snap.d) : "" };
}

/** Une semaine + le statut de chaque Schicht → les Schichten du Mitarbeiter (liste blanche dans maModell). */
export function schichtenAusWoche(week, name, statusVon, { maId = null, jetzt = new Date(), porte = null } = {}) {
  if (!week || !name || typeof statusVon !== "function" || !porte || typeof porte.alleSchichtenVon !== "function") return [];
  const { alleSchichtenVon, selbstAntwortErlaubt } = porte;
  let eigene = [];
  try { eigene = (alleSchichtenVon(week, name, maId) || []).map((x) => einsatzAusPorte(x, week)).filter(Boolean); } catch { return []; }
  return eigene.map((e) => {
    const st = statusVon(e) || { st: "offen" };
    const d = dayDate(week.monday, e.tag) || (e.tagIso ? dayDate(e.tagIso, 0) : null);
    const b = beginnText(e.uhrzeit);
    const beginn = d && b ? new Date(d.getFullYear(), d.getMonth(), d.getDate(), +b.slice(0, 2), +b.slice(3)).getTime() : null;
    let darf = true; try { darf = typeof selbstAntwortErlaubt === "function" ? selbstAntwortErlaubt(e, week.monday, jetzt) !== false : true; } catch { darf = true; }
    return {
      id: String(e.id), datum: d ? isoDay(d) : "", uhrzeit: e.uhrzeit || "", baustelle: e.baustelle || "", status: st.st,
      neueVersion: st.neueVersion === true, uhrzeitAlt: st.uhrzeitAlt || "", uhrzeitNeu: st.uhrzeitNeu || "",
      aenderungen: (Array.isArray(st.aenderungen) ? st.aenderungen : []).map((a) => ({ feld: FELD[a && a.feld] || "", alt: a && a.alt, neu: a && a.neu })),
      beginnMs: beginn, darfAntworten: darf, ziel: { weekTag: week.tag, block: e.block ?? null, tag: e.tag ?? null },
    };
  });
}

/** Une réponse de confirmation attend-elle dans la file du téléphone ? (clé …state:conf2 / …state:conf, préfixe de compte toléré) */
export function antwortWartet(ausstehend) {
  return (Array.isArray(ausstehend) ? ausstehend : []).some((x) => x && /(^|:)conf2?$/.test(String(x.key || "")));
}

/**
 * LOT 2 — un jour d'absence ACCORDÉE n'attend aucune réponse (même règle que Heute, A2-ma-15) : ces Schichten sortent.
 * Juge `abwesendAm` de V2-RACCORD (sans paie, jamais le motif). Anträge non lus (« nicht gelesen ») : rien n'est retiré.
 */
export function ohneAbwesenheit(schichten, person, antraege, juge = abwesendAm) {
  const liste = Array.isArray(schichten) ? schichten : [];
  if (!Array.isArray(antraege)) return liste;
  return liste.filter((s) => { try { return juge(person, antraege, s && s.datum) !== true; } catch { return true; } });
}
