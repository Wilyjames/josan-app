// ============================================================
//  CONCEPT V2 · §14.6, niveau 5 « J'adapte aussi mes seuils » (lot C3 20.12.2026, clé concept:v2_stufe5_messung_1220, AUS).
//  Concept l. 1076 : « Contrôler la disponibilité du niveau, les seuils modifiables et leurs bornes. Garder la version antérieure
//  et mesurer le résultat. Les exclusions métier restent en vigueur. »
//  Clé AUS (absente, illisible ou ≠ "an") : ausfuehren.js ne touche à rien — le niveau 5 reste plafonné à 4, à l'octet.
//  Clé AN, et SEULEMENT quand le niveau réglé est 5 :
//    · disponibilité : le geste peut agir seul (ausfuehren + rueckgaengig, aucun plafond propre), aucun plafond de l'appelant
//      sous 5, un Bereich lu et permis (jamais Projekte, jamais la paie, jamais l'argent : liste FERMÉE), aucun niveau venu
//      d'une Kette (ni héritage, ni déclencheur, ni ligne posée par une Kette) ;
//    · seuils modifiables et bornes : le délai d'Einspruch du geste, borné 1–168 Std. (gesten.js) ;
//    · version antérieure : le niveau, le seuil et la source d'avant, gelés dans le résultat ;
//    · mesure AVANT et APRÈS l'ordre, en LECTURE seule (zwilling_auftraege_lesen, les 200 derniers ordres) ; illisible →
//      « nicht gemessen », jamais 0 inventé.
//  L'ordre envoyé au serveur reste celui du niveau 4 (le serveur n'accepte que 2–4 : migration 20261217120400) : AUCUNE
//  écriture nouvelle. Un seuil ADAPTÉ n'est jamais écrit : le garder exige une table versionnée (migration, non écrite).
//  Fichier PUR sauf la lecture de la carte des clés ; la mesure lit par la porte donnée.
// ============================================================
import { schalterAn } from "../schalterKarte.js";
import { ABLAUF_DOMAENE } from "./domaenen.gen.js";
import { ablaufStufen } from "./leser.js";

export const STUFE5_SCHALTER = "concept:v2_stufe5_messung_1220";
/** Les Bereiche où le niveau 5 peut s'appliquer : liste FERMÉE. Projekte, la paie, l'argent, la centrale : jamais. */
export const STUFE5_BEREICHE = Object.freeze(["plan", "terrain", "ln", "res", "komm", "verw", "netz", "notation"]);
/** Les seuils modifiables d'un geste et leurs bornes (gesten.js : einspruchStunden 1–168). */
export const STUFE5_GRENZEN = Object.freeze({ einspruchStunden: Object.freeze({ min: 1, max: 168 }) });
export const STUFE5_MESSUNG_GRENZE = 200;   // zwilling_auftraege_lesen : « limit 200 »
export const NICHT_GEMESSEN = "nicht gemessen";
export const STUFE5_TEXT = Object.freeze({
  nichtEingestellt: "Stufe 5 nicht eingestellt",
  geste: "Geste begrenzt: höchstens Stufe 4",
  aufrufer: "Aufrufer begrenzt: höchstens Stufe 4",
  projekte: "Projekte: nie automatisch",
  bereichUngelesen: "Bereich nicht gelesen",
  bereich: "Bereich ohne Stufe 5",
  kette: "Kette: keine Stufe 5",
  schwelle: "Schwelle außerhalb der Grenzen",
  schwelleName: "Einspruchsfrist",
  anpassung: "Schwelle unverändert: eine angepasste Schwelle wird nicht gespeichert",
  grundlage: "letzte 200 Aufträge",
  unvollstaendig: "letzte 200 Aufträge, ältere nicht gelesen",
  server: "Auftrag an den Server mit Stufe 4 (Stufe 5 wird dort nicht gespeichert)",
});

/** La clé : seul « an » allume. */
export function stufe5An(an = schalterAn) {
  try { return an(STUFE5_SCHALTER) === true; } catch { return false; }
}

const ganz = (n) => Number.isInteger(n);

/**
 * Le niveau 5 est-il disponible pour ce geste, ici et maintenant ? Pur.
 * @param {{ r: {wirksam:number, quelle:string, stufe:number}, g: object, gesteDeckel: number, extraDeckel: number|null,
 *           ablauf: string|null, ausgeloestVon: string|null, quellen: object|null, kettenStufen?: object|null }} e
 * @returns {{ verfuegbar: boolean, gruende: string[], bereich: string|null, schwellen: object[], vorVersion: object, anpassung: string }}
 */
export function stufe5Pruefen({ r, g, gesteDeckel, extraDeckel = null, ablauf = null, ausgeloestVon = null, quellen = null, kettenStufen = undefined } = {}) {
  const gruende = [];
  const wirksam = r && ganz(r.wirksam) ? r.wirksam : 0;
  if (wirksam < 5) gruende.push(STUFE5_TEXT.nichtEingestellt);
  if (!(ganz(gesteDeckel) && gesteDeckel >= 4) || !g || !g.ausfuehren || !g.rueckgaengig || g.deckel != null) gruende.push(STUFE5_TEXT.geste);
  if (ganz(extraDeckel) && extraDeckel >= 0 && extraDeckel < 5) gruende.push(STUFE5_TEXT.aufrufer);
  const q = quellen || {};
  const bereich = (ablauf && q.ablaufDomaene && typeof q.ablaufDomaene[ablauf] === "string" ? q.ablaufDomaene[ablauf] : null)
    || (ablauf && Object.prototype.hasOwnProperty.call(ABLAUF_DOMAENE, ablauf) ? ABLAUF_DOMAENE[ablauf] : null);
  if (bereich === "projekte") gruende.push(STUFE5_TEXT.projekte);
  else if (!bereich) gruende.push(STUFE5_TEXT.bereichUngelesen);
  else if (!STUFE5_BEREICHE.includes(bereich)) gruende.push(STUFE5_TEXT.bereich);
  const ks = kettenStufen === undefined ? ablaufStufen() : kettenStufen;
  const ausKette = !!ausgeloestVon || (r && r.quelle === "kette") || !!(ablauf && ks && ks[ablauf] && ks[ablauf].quelle === "kette");
  if (ausKette) gruende.push(STUFE5_TEXT.kette);
  const h = g && g.einspruchStunden;
  const b = STUFE5_GRENZEN.einspruchStunden;
  const imRahmen = ganz(h) && h >= b.min && h <= b.max;
  if (!imRahmen) gruende.push(STUFE5_TEXT.schwelle);
  const schwellen = [Object.freeze({ name: STUFE5_TEXT.schwelleName, wert: ganz(h) ? h : null, einheit: "Std.", min: b.min, max: b.max, imRahmen })];
  const vorVersion = Object.freeze({ stufe: 4, einspruchStunden: ganz(h) ? h : null, quelle: r ? r.quelle || null : null });
  return Object.freeze({ verfuegbar: gruende.length === 0, gruende: Object.freeze(gruende), bereich, schwellen: Object.freeze(schwellen), vorVersion, anpassung: STUFE5_TEXT.anpassung });
}

/** Compte les ordres d'un geste, par état, dans une liste lue. Pur. Liste illisible → « nicht gemessen ». */
export function messungZaehlen(liste, gesteId) {
  if (!Array.isArray(liste)) return NICHT_GEMESSEN;
  const id = String(gesteId || "");
  const jeStatus = {};
  let gesamt = 0;
  for (const a of liste) {
    if (!a || typeof a !== "object" || a.geste !== id) continue;
    gesamt += 1;
    const s = typeof a.status === "string" && a.status ? a.status : NICHT_GEMESSEN;
    jeStatus[s] = (jeStatus[s] || 0) + 1;
  }
  const grundlage = liste.length >= STUFE5_MESSUNG_GRENZE ? STUFE5_TEXT.unvollstaendig : STUFE5_TEXT.grundlage;
  return Object.freeze({ gesamt, jeStatus: Object.freeze(jeStatus), grundlage });
}

/** Mesure en LECTURE seule, par la porte `lesen`. Jamais d'exception ; échec → « nicht gemessen ». */
export async function stufe5Messen(porten, gesteId) {
  try {
    if (!porten || typeof porten.lesen !== "function") return NICHT_GEMESSEN;
    const l = await porten.lesen({});
    if (!Array.isArray(l)) return NICHT_GEMESSEN;
    return messungZaehlen(l, gesteId);
  } catch { return NICHT_GEMESSEN; }
}
