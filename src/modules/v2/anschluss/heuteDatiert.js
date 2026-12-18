// ============================================================
//  V2-MZ · LOT C · E (18.12, concept 10.7 « Chargement », E1-396) — « conserver la dernière valeur datée si le contexte est
//  identique ; lors d'un changement de période, ne jamais réétiqueter la valeur précédente comme valeur de la nouvelle ».
//  Pour un écran de « heute » (Mein Zwilling) qui lit les verdicts réels (useV2Verdikte) alors que le Wochenplan peut
//  montrer une AUTRE semaine (stand.week) :
//   · « gleich » : la semaine montrée contient heute → l'état tel quel (rien ne change) ;
//   · « heute »  : l'app a chargé la semaine de heute → le calcul se fait sur elle (jamais les verdicts de l'autre semaine
//                  sous « heute ») ; le résultat est retenu, daté ;
//   · « fehlt »  : la semaine de heute n'est pas chargée → la dernière valeur datée SI le contexte est identique (même jour,
//                  même lundi, même lecteur = mêmes droits), avec « Stand … » et le besoin de relecture ; sinon rien, dit
//                  « nicht gelesen ». Jamais la valeur d'une autre semaine.
//  Mémoire : celle de l'onglet (WeakMap par lecteur, 8 contextes au plus) ; aucun stockage, aucune écriture.
//  Lit echt.js (wocheWaehlen, montagVon) : inscrit dans sicht.js LAUF_LESER ; sa sortie passe par EchtAnsicht.jsx.
//  Clé concept:v2_warum_1218 (lue par l'appelant). PUR hors de la mémoire d'onglet.
// ============================================================
import { wocheWaehlen, montagVon } from "./echt.js";
import { berlinTeile } from "../kern/index.js";

const istTag = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
const plus6 = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d + 6)).toISOString().slice(0, 10); };
const enthaelt = (von, tag) => !!von && von <= tag && tag <= plus6(von);
const ABGELEITET = new WeakMap();   // stand → { week → stand avec la semaine de heute } : même entrée → même objet

/** → { art: "gleich" | "heute" | "fehlt" | "ohne", stand, von } — `von` = le lundi de la semaine de heute quand on le connaît. */
export function heuteStand(stand, heute) {
  if (!stand || !istTag(heute)) return { art: "ohne", stand, von: "" };
  const gezeigt = wocheWaehlen(stand, heute);
  if (enthaelt(gezeigt.von, heute)) return { art: "gleich", stand, von: gezeigt.von };
  const weeks = Array.isArray(stand.weeks) ? stand.weeks : [];
  const w = weeks.find((x) => enthaelt(montagVon(x), heute));
  if (!w) return { art: "fehlt", stand: null, von: "" };
  if (!ABGELEITET.has(stand)) ABGELEITET.set(stand, new Map());
  const m = ABGELEITET.get(stand);
  if (!m.has(w)) m.set(w, Object.freeze({ ...stand, week: w }));
  return { art: "heute", stand: m.get(w), von: montagVon(w) };
}

// --- la dernière valeur datée, par lecteur (droits) et par jour ---------------------------------------------------
const LETZTE = new WeakMap();
const MAX = 8;
const korb = (L) => { if (!LETZTE.has(L)) LETZTE.set(L, new Map()); return LETZTE.get(L); };

/** Retient la valeur calculée pour (lecteur, heute) — `am` : minute de lecture de la source (relais). */
export function merken(L, heute, daten, am) {
  if (!L || typeof L !== "object" || !istTag(heute) || !Array.isArray(daten)) return;
  const k = korb(L);
  k.delete(heute);
  k.set(heute, Object.freeze({ daten, am: Number.isInteger(am) ? am : null }));
  while (k.size > MAX) k.delete(k.keys().next().value);
}
/** La dernière valeur datée pour (lecteur, heute), ou null (autre lecteur, autre jour : rien). */
export const letzter = (L, heute) => (L && typeof L === "object" && LETZTE.has(L) ? LETZTE.get(L).get(heute) || null : null);

const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
/** « Mo 14.12., 21:40 » (heure de Berlin) ; minute inconnue : « Zeit nicht gemessen ». */
export function standText(minute) {
  if (!Number.isInteger(minute)) return "Zeit nicht gemessen";
  const t = berlinTeile(minute);
  const [y, m, d] = t.tag.split("-");
  const wt = WT[new Date(Date.UTC(Number(y), Number(m) - 1, Number(d))).getUTCDay()];
  return `${wt} ${d}.${m}., ${String(t.stunde).padStart(2, "0")}:${String(t.minute).padStart(2, "0")}`;
}

export const FEHLT_TEXT = "Die Woche von heute ist gerade nicht geladen: Aufgaben von heute nicht gelesen. Den Wochenplan dieser Woche öffnen, dann „Erneut prüfen“.";
export const behaltenText = (am) => `Letzter gelesener Stand von heute (${standText(am)}): der Wochenplan zeigt gerade eine andere Woche. Zum Auffrischen die Woche von heute öffnen, dann „Erneut prüfen“.`;

/**
 * La règle entière, pour `useV2Verdikte` : `rechnen(stand)` calcule les verdicts (déjà filtrés par droits) sur un état.
 * → { daten, grund, art } — `grund` non nul = l'écran dit « noch nicht vollständig geprüft » avec ce motif.
 */
export function heuteVerdikte(stand, heute, L, rechnen, { am = null } = {}) {
  const h = heuteStand(stand, heute);
  if (h.art === "ohne") return { daten: rechnen(stand), grund: null, art: h.art };
  if (h.art !== "fehlt") {
    const daten = rechnen(h.stand);
    merken(L, heute, daten, am);
    return { daten, grund: null, art: h.art };
  }
  const alt = letzter(L, heute);
  return alt ? { daten: alt.daten, grund: behaltenText(alt.am), art: "behalten" } : { daten: [], grund: FEHLT_TEXT, art: "fehlt" };
}

