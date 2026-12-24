// A1 (23.12.2026) — les Schichten qu'une personne absente tient encore, à partir d'aujourd'hui. Pur.
import { clean, gleicherName, namensSchluessel } from "../../lib/format.js";
import { dayDate, isoDay, heuteIso } from "../../lib/dates.js";
import { geplanteSchicht } from "../../lib/woche.js";
import { schalterAn } from "../../lib/schalterKarte.js";

/** La ligne de la personne dans la Schicht (la Ersatzkette la demande) ; null si elle n'est pas sûre. */
const zeile = (w, e, name) => { const l = ((w && w.blocks && w.blocks[e.block] && w.blocks[e.block].pers) || []).map((p, i) => (p && p.perDay && p.perDay[e.tag] && gleicherName(p.perDay[e.tag].gemeldet, name) ? i : -1)).filter((i) => i >= 0); return l.length === 1 ? l[0] : null; };

/** 24.12.2026 — les Schichten planifiées, rangées une fois par nom : chaque demande relisait toute la liste (70 demandes, la page figée). */
const NACH_NAME = new WeakMap();
function jeName(einsaetze) {
  let m = NACH_NAME.get(einsaetze); if (m) return m;
  m = new Map(); for (const e of einsaetze) { if (!e || !geplanteSchicht(e)) continue; const k = namensSchluessel(e.name); (m.get(k) || m.set(k, []).get(k)).push(e); }
  NACH_NAME.set(einsaetze, m); return m;
}

export function offeneErsatzSchichten({ antrag, einsaetze = [], wochen = [], heute = heuteIso() }) {
  const von = clean(antrag && antrag.von).slice(0, 10), bis = clean((antrag && (antrag.bis || antrag.von)) || "").slice(0, 10);
  if (!von || !bis || bis < heute) return [];
  return (jeName(einsaetze).get(namensSchluessel(antrag.name)) || [])
    .map((e) => ({ datum: isoDay(dayDate(e.monday, e.tag)) || "", tag: e.tag, bi: e.block, pi: zeile(wochen[e.wi], e, antrag.name), weekTag: (wochen[e.wi] || {}).tag || null, baustelle: clean(e.baustelle), uhrzeit: clean(e.uhrzeit) }))
    .filter((s) => s.datum >= von && s.datum <= bis && s.datum >= heute && s.weekTag)
    .sort((a, b) => a.datum.localeCompare(b.datum) || a.uhrzeit.localeCompare(b.uhrzeit));
}

// Z5 (23.12.2026) — joué à 05:15 : après « Ja, bestätigen », la ligne à remplacer passait tout en bas, sous « Genehmigt », et
// « Ersatz suchen » n'ouvrait que la Baustelle. Clé `antraege:ersatz_oben_1223` (AUS sinon) : heute und morgen zuerst, ganz oben.
export const ERSATZ_OBEN_SCHALTER = "antraege:ersatz_oben_1223";
export const ersatzObenAn = () => { try { return schalterAn(ERSATZ_OBEN_SCHALTER) === true; } catch { return false; } };
/** Où mène « Ersatz suchen ». Clé AN et absence confirmée : la Ersatzkette de cette Schicht ; sinon la Baustelle, comme hier (la Kette refuse une absence pas confirmée). */
export const ersatzZiel = (antrag, s) => ({ view: "plan", weekTag: s.weekTag, bi: s.bi, ...(s.pi != null && antrag && antrag.status === "genehmigt" && ersatzObenAn() ? { ersatz: { d: s.tag, pi: s.pi } } : {}) });
/** Les Schichten d'aujourd'hui et de demain qu'un absent confirmé tient encore, la première d'abord : [{ antrag, ...schicht }]. */
export function ersatzDringend({ antraege, einsaetze = [], wochen = [], heute = heuteIso(), typen = ["krank", "urlaub"], staende = ["genehmigt"] }) {
  const m = new Date(`${heute}T12:00:00`); m.setDate(m.getDate() + 1); const morgen = isoDay(m), vu = new Set();
  return (Array.isArray(antraege) ? antraege : []).filter((a) => a && typen.includes(a.typ) && staende.includes(a.status))
    .flatMap((antrag) => offeneErsatzSchichten({ antrag, einsaetze, wochen, heute }).filter((s) => s.datum <= morgen).map((s) => ({ ...s, antrag })))
    .filter((s) => { const k = `${s.weekTag}|${s.bi}|${s.tag}|${s.pi}|${s.antrag.name}`; return vu.has(k) ? false : vu.add(k); })
    .sort((a, b) => a.datum.localeCompare(b.datum) || a.uhrzeit.localeCompare(b.uhrzeit));
}

// A1 (24.12.2026) — joué à 05:32, krank gemeldet à 05:30 pour une Schicht à 06:00 : la ligne était la dernière des demandes ouvertes, et rien en haut ne la nommait.
// Clé `antraege:krank_zuerst_1224` (AUS sinon) : une Krankmeldung qui touche une Schicht d'aujourd'hui ou de demain passe en premier, par heure de début.
export const KRANK_ZUERST_SCHALTER = "antraege:krank_zuerst_1224";
export const krankZuerstAn = () => { try { return schalterAn(KRANK_ZUERST_SCHALTER) === true; } catch { return false; } };
export const KRANK_WARTET = Object.freeze(["eingereicht", "in_pruefung", "rueckfrage"]);
/** Les Schichten d'aujourd'hui et de demain d'une Krankmeldung pas encore bestätigt : [{ antrag, ...schicht }], la première d'abord. */
export const krankWartet = (x) => ersatzDringend({ ...x, typen: ["krank"], staende: KRANK_WARTET });
/** La même liste, ces demandes d'abord ; le reste garde son ordre. Clé AUS : la liste telle quelle. */
export function krankZuerst(liste, x) {
  if (!krankZuerstAn() || liste.length < 2 || !liste.some((a) => a && a.typ === "krank" && KRANK_WARTET.includes(a.status))) return liste;
  const vorn = [...new Set(krankWartet({ ...x, antraege: liste }).map((s) => s.antrag))];
  return vorn.length ? [...vorn, ...liste.filter((a) => !vorn.includes(a))] : liste;
}
/** Pour « Jetzt erledigen » (Lage) : les mêmes Schichten que le haut des « Anträge », en une ligne ; la maladie n'est pas nommée. Clé AUS, ou rien à remplacer : null. */
export function ersatzLage({ antraege, einsaetze, wochen, heute = heuteIso() }) {
  if (!krankZuerstAn() || !(antraege || []).some((a) => a && (a.typ === "krank" || a.typ === "urlaub"))) return null;
  const x = { antraege, einsaetze: typeof einsaetze === "function" ? einsaetze() : einsaetze, wochen, heute };
  const l = [...krankWartet(x), ...ersatzDringend(x)].sort((a, b) => a.datum.localeCompare(b.datum) || a.uhrzeit.localeCompare(b.uhrzeit)), s = l[0];
  return s ? { zahl: l.length, wann: `${s.datum === heute ? "heute" : "morgen"}${s.uhrzeit ? `, ${s.uhrzeit.split(/\s*[-–]/)[0]}` : ""}`, wo: s.baustelle, wer: clean(s.antrag.name) } : null;
}
